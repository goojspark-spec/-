import { Reservation, ReservationColorKey } from '../types';

export const ROOM_ID = 'floor-main' as const;
export const ROOM_NAME = '본부장님실 (회의실 겸용)';
export const SITE_TITLE = '14층 구매/품질 회의실 예약';
export const EXECUTIVE_DEFAULT_TITLE = '*본부장님 사용*';
export const DAY_START_MIN = 8 * 60; // 08:00
export const DAY_END_MIN = 20 * 60; // 20:00
export const SLOT_STEP_MIN = 30;
export const TOTAL_SLOTS = (DAY_END_MIN - DAY_START_MIN) / SLOT_STEP_MIN; // 24

export const WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'] as const;

export interface ColorTheme {
  label: string;
  bg: string;
  hoverBg: string;
  border: string;
  text: string;
  subtext: string;
  swatch: string;
}

export const COLOR_THEMES: Record<ReservationColorKey, ColorTheme> = {
  blue: {
    label: '코발트 블루',
    bg: 'bg-blue-50',
    hoverBg: 'hover:bg-blue-100',
    border: 'border-blue-300',
    text: 'text-blue-950',
    subtext: 'text-blue-700',
    swatch: 'bg-blue-600',
  },
  emerald: {
    label: '에메랄드',
    bg: 'bg-emerald-50',
    hoverBg: 'hover:bg-emerald-100',
    border: 'border-emerald-300',
    text: 'text-emerald-950',
    subtext: 'text-emerald-700',
    swatch: 'bg-emerald-600',
  },
  amber: {
    label: '앰버 골드',
    bg: 'bg-amber-50',
    hoverBg: 'hover:bg-amber-100',
    border: 'border-amber-300',
    text: 'text-amber-950',
    subtext: 'text-amber-800',
    swatch: 'bg-amber-500',
  },
  rose: {
    label: '로즈 코랄',
    bg: 'bg-rose-50',
    hoverBg: 'hover:bg-rose-100',
    border: 'border-rose-300',
    text: 'text-rose-950',
    subtext: 'text-rose-700',
    swatch: 'bg-rose-600',
  },
  violet: {
    label: '인디고 바이올렛',
    bg: 'bg-violet-50',
    hoverBg: 'hover:bg-violet-100',
    border: 'border-violet-300',
    text: 'text-violet-950',
    subtext: 'text-violet-700',
    swatch: 'bg-violet-600',
  },
  slate: {
    label: '슬레이트 그레이',
    bg: 'bg-slate-100',
    hoverBg: 'hover:bg-slate-200',
    border: 'border-slate-300',
    text: 'text-slate-900',
    subtext: 'text-slate-600',
    swatch: 'bg-slate-600',
  },
};

export function pad2(n: number): string {
  return n.toString().padStart(2, '0');
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

export function formatSlotCode(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${pad2(h)}${pad2(m)}`;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDateKorean(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAY_KO[d.getDay()]})`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  next.setDate(1);
  next.setMonth(next.getMonth() + months);
  return next;
}

/**
 * Returns Monday-Sunday (7 days) containing the given date.
 */
export function getWeekDays(anchor: Date): Date[] {
  const d = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  const day = d.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = addDays(d, diffToMonday);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/**
 * Returns 42 days (6 rows x 7 cols, Sun-Sat) for a monthly calendar grid.
 */
export function getMonthGridDays(anchor: Date): Date[] {
  const firstOfMonth = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const startDayOfWeek = firstOfMonth.getDay(); // 0=Sun
  const gridStart = addDays(firstOfMonth, -startDayOfWeek);
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
}

export function buildSlotIds(dateKey: string, startMinutes: number, endMinutes: number): string[] {
  const ids: string[] = [];
  for (let m = startMinutes; m < endMinutes; m += SLOT_STEP_MIN) {
    ids.push(`${dateKey}_${formatSlotCode(m)}`);
  }
  return ids;
}

export function findConflictingReservation(
  reservations: Reservation[],
  dateKey: string,
  startMinutes: number,
  endMinutes: number,
  excludeReservationId?: string
): Reservation | null {
  for (const r of reservations) {
    if (excludeReservationId && r.id === excludeReservationId) continue;
    if (r.date !== dateKey) continue;
    if (startMinutes < r.endMinutes && endMinutes > r.startMinutes) {
      return r;
    }
  }
  return null;
}

export function getTimeOptions(includeEndBoundary = false): number[] {
  const options: number[] = [];
  const last = includeEndBoundary ? DAY_END_MIN : DAY_END_MIN - SLOT_STEP_MIN;
  for (let m = DAY_START_MIN; m <= last; m += SLOT_STEP_MIN) {
    options.push(m);
  }
  return options;
}

export function suggestEndMinutes(
  reservations: Reservation[],
  dateKey: string,
  startMinutes: number
): number {
  const defaultEnd = Math.min(startMinutes + 60, DAY_END_MIN);
  const sameDayAfter = reservations
    .filter((r) => r.date === dateKey && r.startMinutes > startMinutes)
    .sort((a, b) => a.startMinutes - b.startMinutes);

  if (sameDayAfter.length > 0 && sameDayAfter[0].startMinutes < defaultEnd) {
    return Math.max(startMinutes + SLOT_STEP_MIN, sameDayAfter[0].startMinutes);
  }
  return defaultEnd;
}
