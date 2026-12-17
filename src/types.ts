export type ReservationColorKey =
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'violet'
  | 'slate';

export type BookingType = 'meeting' | 'executive';

export type CalendarViewMode = 'week' | 'month';

export type ActiveTab = 'calendar' | 'my-bookings';

export interface Reservation {
  id: string;
  roomId: 'floor-main';
  bookingType: BookingType;
  date: string; // YYYY-MM-DD
  startMinutes: number;
  endMinutes: number;
  userName: string;
  department: string;
  title: string;
  notes: string;
  colorKey: ReservationColorKey;
  slotIds: string[];
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReservationDraft {
  bookingType: BookingType;
  date: string;
  startMinutes: number;
  endMinutes: number;
  userName: string;
  department: string;
  title: string;
  notes: string;
  colorKey: ReservationColorKey;
}
