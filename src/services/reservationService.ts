import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BookingType, Reservation, ReservationDraft } from '../types';
import {
  buildSlotIds,
  DAY_END_MIN,
  DAY_START_MIN,
  EXECUTIVE_DEFAULT_TITLE,
  ROOM_ID,
  SLOT_STEP_MIN,
} from '../utils/time';

export class ReservationConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReservationConflictError';
  }
}

function sanitizeDraft(draft: ReservationDraft) {
  const bookingType: BookingType =
    draft.bookingType === 'executive' ? 'executive' : 'meeting';
  const startMinutes =
    bookingType === 'executive' ? DAY_START_MIN : draft.startMinutes;
  const endMinutes =
    bookingType === 'executive' ? DAY_END_MIN : draft.endMinutes;

  const userName = draft.userName.trim().slice(0, 40);
  const department = draft.department.trim().slice(0, 40);
  const rawTitle =
    bookingType === 'executive' && !draft.title.trim()
      ? EXECUTIVE_DEFAULT_TITLE
      : draft.title.trim();
  const title = rawTitle.slice(0, 80);
  const notes = draft.notes.trim().slice(0, 300);

  if (!userName) {
    throw new Error('등록자(예약자) 이름을 입력해 주세요.');
  }
  if (!title) {
    throw new Error('회의 내용을 입력해 주세요.');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) {
    throw new Error('올바른 날짜 형식이 아닙니다.');
  }
  if (
    startMinutes < DAY_START_MIN ||
    endMinutes > DAY_END_MIN ||
    endMinutes <= startMinutes ||
    startMinutes % SLOT_STEP_MIN !== 0 ||
    endMinutes % SLOT_STEP_MIN !== 0
  ) {
    throw new Error('예약 시간은 08:00~20:00 사이의 30분 단위로만 설정할 수 있습니다.');
  }

  return {
    bookingType,
    date: draft.date,
    startMinutes,
    endMinutes,
    userName,
    department,
    title,
    notes,
    colorKey: draft.colorKey,
  };
}

function generateReservationId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `res_${Date.now()}_${rand}`;
}

export function subscribeReservations(
  onData: (items: Reservation[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'reservations';
  const q = query(collection(db, path), where('roomId', '==', ROOM_ID), limit(500));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: Reservation[] = snapshot.docs.map((d) => {
        const data = d.data();
        const titleStr = String(data.title ?? '');
        const bookingType: BookingType =
          data.bookingType === 'executive' || titleStr.includes('본부장님 사용')
            ? 'executive'
            : 'meeting';
        return {
          id: d.id,
          roomId: 'floor-main',
          bookingType,
          date: String(data.date ?? ''),
          startMinutes: Number(data.startMinutes ?? 0),
          endMinutes: Number(data.endMinutes ?? 0),
          userName: String(data.userName ?? ''),
          department: String(data.department ?? ''),
          title: titleStr,
          notes: String(data.notes ?? ''),
          colorKey: data.colorKey ?? 'blue',
          slotIds: Array.isArray(data.slotIds) ? data.slotIds.map(String) : [],
          ownerId: String(data.ownerId ?? ''),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      list.sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.startMinutes - b.startMinutes;
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

async function ensureSlotsAvailable(slotIds: string[]): Promise<void> {
  const checks = await Promise.all(
    slotIds.map(async (slotId) => {
      try {
        const snap = await getDoc(doc(db, 'slotLocks', slotId));
        return snap.exists();
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `slotLocks/${slotId}`);
      }
    })
  );

  if (checks.some(Boolean)) {
    throw new ReservationConflictError(
      '선택하신 시간대에 이미 다른 예약 또는 본부장님 사용 일정이 등록되어 있습니다.'
    );
  }
}

export async function createReservation(draft: ReservationDraft, uid: string): Promise<string> {
  const clean = sanitizeDraft(draft);
  const slotIds = buildSlotIds(clean.date, clean.startMinutes, clean.endMinutes);

  await ensureSlotsAvailable(slotIds);

  const reservationId = generateReservationId();
  const batch = writeBatch(db);
  const resRef = doc(db, 'reservations', reservationId);

  batch.set(resRef, {
    roomId: ROOM_ID,
    bookingType: clean.bookingType,
    date: clean.date,
    startMinutes: clean.startMinutes,
    endMinutes: clean.endMinutes,
    userName: clean.userName,
    department: clean.department,
    title: clean.title,
    notes: clean.notes,
    colorKey: clean.colorKey,
    slotIds,
    ownerId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  for (const slotId of slotIds) {
    const minutesPart = slotId.split('_')[1] ?? '0800';
    const slotMinutes = Number(minutesPart.slice(0, 2)) * 60 + Number(minutesPart.slice(2, 4));
    batch.set(doc(db, 'slotLocks', slotId), {
      roomId: ROOM_ID,
      reservationId,
      date: clean.date,
      slotMinutes,
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return reservationId;
  } catch (error) {
    try {
      const snaps = await Promise.all(slotIds.map((id) => getDoc(doc(db, 'slotLocks', id))));
      if (snaps.some((s) => s.exists())) {
        throw new ReservationConflictError(
          '방금 다른 동료가 같은 시간대를 먼저 예약했습니다. 다른 날짜나 시간을 선택해 주세요.'
        );
      }
    } catch (recheckErr) {
      if (recheckErr instanceof ReservationConflictError) throw recheckErr;
    }
    handleFirestoreError(error, OperationType.WRITE, `reservations/${reservationId}`);
  }
}

export async function updateReservation(
  existingRes: Reservation,
  draft: ReservationDraft,
  uid: string
): Promise<void> {
  const clean = sanitizeDraft(draft);
  const newSlotIds = buildSlotIds(clean.date, clean.startMinutes, clean.endMinutes);
  const oldSlotIds = existingRes.slotIds;

  const scheduleUnchanged =
    clean.date === existingRes.date &&
    clean.startMinutes === existingRes.startMinutes &&
    clean.endMinutes === existingRes.endMinutes;

  if (scheduleUnchanged) {
    const path = `reservations/${existingRes.id}`;
    try {
      await updateDoc(doc(db, 'reservations', existingRes.id), {
        bookingType: clean.bookingType,
        userName: clean.userName,
        department: clean.department,
        title: clean.title,
        notes: clean.notes,
        colorKey: clean.colorKey,
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  const oldSet = new Set(oldSlotIds);
  const newSet = new Set(newSlotIds);
  const removedIds = oldSlotIds.filter((id) => !newSet.has(id));
  const addedIds = newSlotIds.filter((id) => !oldSet.has(id));

  if (addedIds.length > 0) {
    await ensureSlotsAvailable(addedIds);
  }

  const batch = writeBatch(db);
  for (const id of removedIds) {
    batch.delete(doc(db, 'slotLocks', id));
  }
  for (const id of addedIds) {
    const minutesPart = id.split('_')[1] ?? '0800';
    const slotMinutes = Number(minutesPart.slice(0, 2)) * 60 + Number(minutesPart.slice(2, 4));
    batch.set(doc(db, 'slotLocks', id), {
      roomId: ROOM_ID,
      reservationId: existingRes.id,
      date: clean.date,
      slotMinutes,
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
  }

  batch.update(doc(db, 'reservations', existingRes.id), {
    bookingType: clean.bookingType,
    date: clean.date,
    startMinutes: clean.startMinutes,
    endMinutes: clean.endMinutes,
    slotIds: newSlotIds,
    userName: clean.userName,
    department: clean.department,
    title: clean.title,
    notes: clean.notes,
    colorKey: clean.colorKey,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    if (addedIds.length > 0) {
      try {
        const snaps = await Promise.all(addedIds.map((id) => getDoc(doc(db, 'slotLocks', id))));
        if (snaps.some((s) => s.exists())) {
          throw new ReservationConflictError(
            '변경하려는 시간대에 이미 다른 예약이 등록되어 있습니다.'
          );
        }
      } catch (recheckErr) {
        if (recheckErr instanceof ReservationConflictError) throw recheckErr;
      }
    }
    handleFirestoreError(error, OperationType.UPDATE, `reservations/${existingRes.id}`);
  }
}

export async function deleteReservation(reservation: Reservation): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'reservations', reservation.id));
  for (const slotId of reservation.slotIds) {
    batch.delete(doc(db, 'slotLocks', slotId));
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reservations/${reservation.id}`);
  }
}
