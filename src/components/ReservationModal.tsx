import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calendar, Clock, Trash2, X } from 'lucide-react';
import {
  BookingType,
  Reservation,
  ReservationColorKey,
  ReservationDraft,
} from '../types';
import {
  COLOR_THEMES,
  DAY_END_MIN,
  DAY_START_MIN,
  EXECUTIVE_DEFAULT_TITLE,
  findConflictingReservation,
  formatDateKorean,
  formatMinutes,
  getTimeOptions,
  ROOM_NAME,
  SLOT_STEP_MIN,
} from '../utils/time';

interface ReservationModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit' | 'view';
  initialBookingType: BookingType;
  initialDate: string;
  initialStartMinutes: number;
  initialEndMinutes: number;
  defaultUserName: string;
  existingReservation: Reservation | null;
  allReservations: Reservation[];
  canModify: boolean;
  onClose: () => void;
  onSave: (draft: ReservationDraft, existing: Reservation | null) => Promise<void>;
  onDelete: (existing: Reservation) => Promise<void>;
}

const COLOR_KEYS: ReservationColorKey[] = [
  'blue',
  'emerald',
  'amber',
  'rose',
  'violet',
  'slate',
];

const QUICK_DURATIONS = [
  { label: '30분', minutes: 30 },
  { label: '1시간', minutes: 60 },
  { label: '1시간 30분', minutes: 90 },
  { label: '2시간', minutes: 120 },
];

export const ReservationModal: React.FC<ReservationModalProps> = ({
  isOpen,
  mode,
  initialBookingType,
  initialDate,
  initialStartMinutes,
  initialEndMinutes,
  defaultUserName,
  existingReservation,
  allReservations,
  canModify,
  onClose,
  onSave,
  onDelete,
}) => {
  const [bookingType, setBookingType] = useState<BookingType>(initialBookingType);
  const [date, setDate] = useState(initialDate);
  const [startMinutes, setStartMinutes] = useState(initialStartMinutes);
  const [endMinutes, setEndMinutes] = useState(initialEndMinutes);
  const [userName, setUserName] = useState(defaultUserName);
  const [department, setDepartment] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [colorKey, setColorKey] = useState<ReservationColorKey>('blue');
  const [submitting, setSubmitting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setServerError(null);
    setConfirmingDelete(false);
    setSubmitting(false);

    if (existingReservation) {
      setBookingType(existingReservation.bookingType);
      setDate(existingReservation.date);
      setStartMinutes(existingReservation.startMinutes);
      setEndMinutes(existingReservation.endMinutes);
      setUserName(existingReservation.userName);
      setDepartment(existingReservation.department);
      setTitle(existingReservation.title);
      setNotes(existingReservation.notes);
      setColorKey(existingReservation.colorKey);
    } else {
      setBookingType(initialBookingType);
      setDate(initialDate);
      if (initialBookingType === 'executive') {
        setStartMinutes(DAY_START_MIN);
        setEndMinutes(DAY_END_MIN);
        setTitle(EXECUTIVE_DEFAULT_TITLE);
        setColorKey('rose');
      } else {
        setStartMinutes(initialStartMinutes);
        setEndMinutes(initialEndMinutes);
        setTitle('');
        setColorKey('blue');
      }
      setUserName(defaultUserName);
      setDepartment('');
      setNotes('');
    }
  }, [
    isOpen,
    existingReservation,
    initialBookingType,
    initialDate,
    initialStartMinutes,
    initialEndMinutes,
    defaultUserName,
  ]);

  const effectiveStart = bookingType === 'executive' ? DAY_START_MIN : startMinutes;
  const effectiveEnd = bookingType === 'executive' ? DAY_END_MIN : endMinutes;

  const startOptions = useMemo(() => getTimeOptions(false), []);
  const endOptions = useMemo(
    () => getTimeOptions(true).filter((m) => m > startMinutes),
    [startMinutes]
  );

  const dayReservations = useMemo(() => {
    return allReservations
      .filter((r) => r.date === date)
      .sort((a, b) => a.startMinutes - b.startMinutes);
  }, [allReservations, date]);

  const conflict = useMemo(() => {
    if (mode === 'view') return null;
    return findConflictingReservation(
      allReservations,
      date,
      effectiveStart,
      effectiveEnd,
      existingReservation?.id
    );
  }, [
    allReservations,
    date,
    effectiveStart,
    effectiveEnd,
    existingReservation?.id,
    mode,
  ]);

  if (!isOpen) return null;

  const isReadOnly = mode === 'view' || (existingReservation !== null && !canModify);

  const handleBookingTypeSwitch = (nextType: BookingType) => {
    setBookingType(nextType);
    if (nextType === 'executive') {
      setStartMinutes(DAY_START_MIN);
      setEndMinutes(DAY_END_MIN);
      if (!title.trim() || title === '') {
        setTitle(EXECUTIVE_DEFAULT_TITLE);
      }
      setColorKey('rose');
    } else {
      if (title === EXECUTIVE_DEFAULT_TITLE) {
        setTitle('');
      }
      if (startMinutes === DAY_START_MIN && endMinutes === DAY_END_MIN) {
        setStartMinutes(initialStartMinutes);
        setEndMinutes(initialEndMinutes);
      }
      if (colorKey === 'rose') {
        setColorKey('blue');
      }
    }
  };

  const handleStartChange = (nextStart: number) => {
    setStartMinutes(nextStart);
    const prevDuration = Math.max(SLOT_STEP_MIN, endMinutes - startMinutes);
    const nextEnd = Math.min(nextStart + prevDuration, DAY_END_MIN);
    setEndMinutes(nextEnd);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || conflict) return;

    setServerError(null);
    if (!userName.trim()) {
      setServerError('등록자(예약자) 이름을 입력해 주세요.');
      return;
    }
    const finalTitle =
      bookingType === 'executive' && !title.trim()
        ? EXECUTIVE_DEFAULT_TITLE
        : title.trim();
    if (!finalTitle) {
      setServerError('회의 내용을 입력해 주세요.');
      return;
    }
    if (effectiveEnd <= effectiveStart) {
      setServerError('종료 시간은 시작 시간보다 뒤여야 합니다.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          bookingType,
          date,
          startMinutes: effectiveStart,
          endMinutes: effectiveEnd,
          userName: userName.trim(),
          department: department.trim(),
          title: finalTitle,
          notes: notes.trim(),
          colorKey,
        },
        existingReservation
      );
      onClose();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : '예약 처리 중 오류가 발생했습니다.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!existingReservation) return;
    setSubmitting(true);
    setServerError(null);
    try {
      await onDelete(existingReservation);
      onClose();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : '예약 취소 중 오류가 발생했습니다.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservation-modal-title"
        className="w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="reservation-modal-title" className="text-base font-semibold text-slate-900">
              {existingReservation
                ? isReadOnly
                  ? '일정 상세 정보'
                  : '일정 수정'
                : bookingType === 'executive'
                  ? '본부장님 사용 (전일정) 등록'
                  : '회의실 예약하기'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {ROOM_NAME} · {formatDateKorean(date)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Booking Type Switcher */}
          {!isReadOnly && (
            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-700">일정 유형</span>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => handleBookingTypeSwitch('meeting')}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    bookingType === 'meeting'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  일반 회의 예약
                </button>
                <button
                  type="button"
                  onClick={() => handleBookingTypeSwitch('executive')}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    bookingType === 'executive'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  *본부장님 사용* (전일정)
                </button>
              </div>
              {bookingType === 'executive' && (
                <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  본부장님 방문 계획이 있는 날은 누구든 전일정(08:00–20:00)으로 *본부장님 사용* 표시를 등록해 일반 회의 예약을 막을 수 있습니다.
                </p>
              )}
            </div>
          )}

          {/* Existing Bookings for Selected Date */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                선택 날짜 일정 현황 ({dayReservations.length}건)
              </span>
              <span className="text-slate-500 tabular-nums">운영 08:00–20:00</span>
            </div>
            {dayReservations.length === 0 ? (
              <p className="text-xs text-slate-500">
                아직 등록된 일정이 없습니다. 원하는 시간대를 선택하세요.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {dayReservations.map((r) => {
                  const theme = COLOR_THEMES[r.colorKey] ?? COLOR_THEMES.blue;
                  const isCurrent = existingReservation?.id === r.id;
                  return (
                    <div
                      key={r.id}
                      className={`px-2 py-1 rounded border text-[11px] tabular-nums ${theme.bg} ${theme.border} ${theme.text} ${
                        isCurrent ? 'ring-2 ring-blue-600' : ''
                      }`}
                    >
                      <span className="font-mono font-medium">
                        {r.bookingType === 'executive'
                          ? '전일정'
                          : `${formatMinutes(r.startMinutes)}–${formatMinutes(r.endMinutes)}`}
                      </span>{' '}
                      <span className="font-semibold">{r.title}</span> ({r.userName})
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Conflict Alert */}
          {conflict && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs"
            >
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">중복 예약 불가</div>
                <div className="mt-0.5 tabular-nums">
                  {conflict.bookingType === 'executive' ? (
                    <>
                      해당 날짜는 <span className="font-bold">{conflict.title}</span> 전일정(등록:{' '}
                      {conflict.userName})으로 지정되어 회의실 예약이 불가능합니다.
                    </>
                  ) : (
                    <>
                      선택한 시간이{' '}
                      <span className="font-semibold">
                        {formatMinutes(conflict.startMinutes)}–{formatMinutes(conflict.endMinutes)}{' '}
                        {conflict.userName} ({conflict.title})
                      </span>{' '}
                      일정과 겹칩니다.
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Server / Validation Error */}
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs"
            >
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>{serverError}</div>
            </div>
          )}

          {/* Date & Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="res-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                날짜
              </label>
              <input
                id="res-date"
                type="date"
                value={date}
                disabled={isReadOnly}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            {bookingType === 'executive' ? (
              <div className="sm:col-span-2">
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  적용 시간
                </span>
                <div className="px-3 py-2 text-sm bg-rose-50 border border-rose-200 rounded-lg text-rose-900 font-semibold tabular-nums">
                  전일정 (08:00 – 20:00 전체 차단)
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="res-start" className="block text-xs font-medium text-slate-700 mb-1.5">
                    시작 시간
                  </label>
                  <select
                    id="res-start"
                    value={startMinutes}
                    disabled={isReadOnly}
                    onChange={(e) => handleStartChange(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-600"
                  >
                    {startOptions.map((m) => (
                      <option key={m} value={m}>
                        {formatMinutes(m)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="res-end" className="block text-xs font-medium text-slate-700 mb-1.5">
                    종료 시간
                  </label>
                  <select
                    id="res-end"
                    value={endMinutes}
                    disabled={isReadOnly}
                    onChange={(e) => setEndMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-600"
                  >
                    {endOptions.map((m) => (
                      <option key={m} value={m}>
                        {formatMinutes(m)}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          {/* Quick Duration Presets */}
          {!isReadOnly && bookingType === 'meeting' && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                빠른 시간 선택
              </span>
              {QUICK_DURATIONS.map((preset) => {
                const candidateEnd = startMinutes + preset.minutes;
                if (candidateEnd > DAY_END_MIN) return null;
                const active = endMinutes === candidateEnd;
                return (
                  <button
                    key={preset.minutes}
                    type="button"
                    onClick={() => setEndMinutes(candidateEnd)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* User & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="res-user" className="block text-xs font-medium text-slate-700 mb-1.5">
                {bookingType === 'executive' ? '일정 등록자' : '예약자 이름'}{' '}
                <span className="text-rose-600">*</span>
              </label>
              <input
                id="res-user"
                type="text"
                maxLength={40}
                value={userName}
                disabled={isReadOnly}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="예: 김민수"
                required
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label htmlFor="res-dept" className="block text-xs font-medium text-slate-700 mb-1.5">
                소속 팀 / 파트
              </label>
              <input
                id="res-dept"
                type="text"
                maxLength={40}
                value={department}
                disabled={isReadOnly}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="예: 구매팀 / 품질팀 (선택)"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>
          </div>

          {/* Title & Notes */}
          <div>
            <label htmlFor="res-title" className="block text-xs font-medium text-slate-700 mb-1.5">
              {bookingType === 'executive' ? '표기 문구' : '회의 내용 (제목)'}{' '}
              <span className="text-rose-600">*</span>
            </label>
            <input
              id="res-title"
              type="text"
              maxLength={80}
              value={title}
              disabled={isReadOnly}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                bookingType === 'executive'
                  ? '*본부장님 사용*'
                  : '예: 원재료 구매 협의, 품질 주간 미팅'
              }
              required
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-600"
            />
          </div>

          <div>
            <label htmlFor="res-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
              상세 메모
            </label>
            <textarea
              id="res-notes"
              rows={2}
              maxLength={300}
              value={notes}
              disabled={isReadOnly}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                bookingType === 'executive'
                  ? '방문 사유나 참고 사항이 있다면 남겨주세요. (선택)'
                  : '참석 인원이나 준비 사항이 있다면 간단히 남겨주세요. (선택)'
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-600 resize-none"
            />
          </div>

          {/* Color Selector */}
          {!isReadOnly && (
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                달력 표시 색상
              </span>
              <div className="flex items-center gap-2.5 flex-wrap">
                {COLOR_KEYS.map((key) => {
                  const theme = COLOR_THEMES[key];
                  const selected = colorKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setColorKey(key)}
                      aria-label={theme.label}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                        selected
                          ? `${theme.bg} ${theme.border} ${theme.text} ring-2 ring-blue-600`
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-sm ${theme.swatch}`} />
                      <span>{theme.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3 flex-wrap">
            <div>
              {existingReservation && !isReadOnly && !confirmingDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  일정 취소
                </button>
              )}
              {existingReservation && !isReadOnly && confirmingDelete && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-rose-700">정말 취소할까요?</span>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={submitting}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {submitting ? '취소 중...' : '일정 삭제'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    disabled={submitting}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    유지
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                {isReadOnly ? '닫기' : '취소'}
              </button>
              {!isReadOnly && (
                <button
                  type="submit"
                  disabled={submitting || conflict !== null}
                  className={`px-4 py-2 text-sm font-semibold text-white rounded-lg disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap ${
                    bookingType === 'executive'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-blue-700 hover:bg-blue-800'
                  }`}
                >
                  {submitting
                    ? '저장 중...'
                    : existingReservation
                      ? '수정 저장'
                      : bookingType === 'executive'
                        ? '*본부장님 사용* 등록'
                        : '예약 완료하기'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
