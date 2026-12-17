import React from 'react';
import { Plus } from 'lucide-react';
import { Reservation } from '../types';
import {
  COLOR_THEMES,
  DAY_START_MIN,
  formatDateKey,
  formatMinutes,
  SLOT_STEP_MIN,
  TOTAL_SLOTS,
  WEEKDAY_KO,
} from '../utils/time';

interface WeeklyCalendarProps {
  weekDays: Date[];
  reservations: Reservation[];
  currentUserId: string | null;
  onSelectEmptySlot: (dateKey: string, startMinutes: number) => void;
  onSelectReservation: (reservation: Reservation) => void;
}

const ROW_HEIGHT_PX = 38;

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  weekDays,
  reservations,
  currentUserId,
  onSelectEmptySlot,
  onSelectReservation,
}) => {
  const todayKey = formatDateKey(new Date());
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine =
    nowMinutes >= DAY_START_MIN &&
    nowMinutes <= DAY_START_MIN + TOTAL_SLOTS * SLOT_STEP_MIN;
  const nowTopPx = ((nowMinutes - DAY_START_MIN) / SLOT_STEP_MIN) * ROW_HEIGHT_PX;

  const reservationsByDate = React.useMemo(() => {
    const map = new Map<string, Reservation[]>();
    for (const r of reservations) {
      const list = map.get(r.date) ?? [];
      list.push(r);
      map.set(r.date, list);
    }
    return map;
  }, [reservations]);

  const timeRows = React.useMemo(
    () => Array.from({ length: TOTAL_SLOTS }, (_, i) => DAY_START_MIN + i * SLOT_STEP_MIN),
    []
  );

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <div className="min-w-[820px]">
          {/* Header Row */}
          <div className="grid grid-cols-[72px_repeat(7,minmax(0,1fr))] border-b border-slate-200 bg-slate-50/80 sticky top-0 z-10">
            <div className="px-3 py-3 text-xs font-medium text-slate-500 border-r border-slate-200 flex items-center justify-center">
              시간
            </div>
            {weekDays.map((day) => {
              const dateKey = formatDateKey(day);
              const isToday = dateKey === todayKey;
              const weekdayIdx = day.getDay();
              const isWeekend = weekdayIdx === 0 || weekdayIdx === 6;
              const dayList = reservationsByDate.get(dateKey) ?? [];
              const hasExecutive = dayList.some((r) => r.bookingType === 'executive');

              return (
                <div
                  key={dateKey}
                  className={`px-2.5 py-2.5 border-r last:border-r-0 border-slate-200 flex items-center justify-between gap-1 ${
                    hasExecutive
                      ? 'bg-rose-50/80'
                      : isToday
                        ? 'bg-blue-50/70'
                        : isWeekend
                          ? 'bg-slate-50/60'
                          : ''
                  }`}
                >
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`text-xs font-medium ${
                        hasExecutive
                          ? 'text-rose-700'
                          : isToday
                            ? 'text-blue-700'
                            : weekdayIdx === 0
                              ? 'text-rose-600'
                              : weekdayIdx === 6
                                ? 'text-blue-600'
                                : 'text-slate-500'
                      }`}
                    >
                      {WEEKDAY_KO[weekdayIdx]}
                    </span>
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        hasExecutive
                          ? 'text-rose-900'
                          : isToday
                            ? 'text-blue-700'
                            : 'text-slate-900'
                      }`}
                    >
                      {day.getMonth() + 1}/{day.getDate()}
                    </span>
                  </div>
                  {hasExecutive ? (
                    <span className="text-[11px] font-semibold text-rose-700 whitespace-nowrap">
                      전일정
                    </span>
                  ) : dayList.length > 0 ? (
                    <span className="text-[11px] font-medium text-slate-500 tabular-nums whitespace-nowrap">
                      {dayList.length}건
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Grid Body */}
          <div className="grid grid-cols-[72px_repeat(7,minmax(0,1fr))] relative">
            {/* Time Axis */}
            <div className="border-r border-slate-200 bg-slate-50/40">
              {timeRows.map((min) => {
                const isHour = min % 60 === 0;
                return (
                  <div
                    key={min}
                    style={{ height: `${ROW_HEIGHT_PX}px` }}
                    className={`px-2 flex items-start justify-end border-b ${
                      isHour ? 'border-slate-200' : 'border-slate-100'
                    }`}
                  >
                    {isHour && (
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 -translate-y-2 bg-slate-50 px-1">
                        {formatMinutes(min)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 7 Day Columns */}
            {weekDays.map((day) => {
              const dateKey = formatDateKey(day);
              const isToday = dateKey === todayKey;
              const weekdayIdx = day.getDay();
              const isWeekend = weekdayIdx === 0 || weekdayIdx === 6;
              const dayReservations = reservationsByDate.get(dateKey) ?? [];

              return (
                <div
                  key={dateKey}
                  className={`relative border-r last:border-r-0 border-slate-200 ${
                    isToday ? 'bg-blue-50/20' : isWeekend ? 'bg-slate-50/40' : 'bg-white'
                  }`}
                >
                  {/* Background interactive 30-min cells */}
                  {timeRows.map((min) => {
                    const isHour = min % 60 === 0;
                    const isOccupied = dayReservations.some(
                      (r) => min >= r.startMinutes && min < r.endMinutes
                    );

                    return (
                      <button
                        key={min}
                        type="button"
                        disabled={isOccupied}
                        onClick={() => onSelectEmptySlot(dateKey, min)}
                        style={{ height: `${ROW_HEIGHT_PX}px` }}
                        aria-label={`${dateKey} ${formatMinutes(min)} 회의실 예약하기`}
                        className={`group w-full block text-left border-b transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                          isHour ? 'border-slate-200' : 'border-slate-100'
                        } ${
                          isOccupied
                            ? 'cursor-default'
                            : 'hover:bg-blue-50/70 cursor-pointer'
                        }`}
                      >
                        {!isOccupied && (
                          <span className="h-full px-2 flex items-center gap-1 text-[11px] font-medium text-blue-700 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Plus className="w-3 h-3 shrink-0" />
                            <span className="tabular-nums">{formatMinutes(min)}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {/* Current Time Indicator */}
                  {isToday && showNowLine && (
                    <div
                      style={{ top: `${nowTopPx}px` }}
                      className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
                    >
                      <div className="w-2 h-2 rounded-full bg-rose-600 -ml-1 shrink-0" />
                      <div className="h-[1.5px] w-full bg-rose-600" />
                    </div>
                  )}

                  {/* Reservation Blocks */}
                  {dayReservations.map((res) => {
                    const startOffset = (res.startMinutes - DAY_START_MIN) / SLOT_STEP_MIN;
                    const slotSpan = (res.endMinutes - res.startMinutes) / SLOT_STEP_MIN;
                    const topPx = startOffset * ROW_HEIGHT_PX + 2;
                    const heightPx = Math.max(slotSpan * ROW_HEIGHT_PX - 4, ROW_HEIGHT_PX - 4);
                    const isExecutive = res.bookingType === 'executive';
                    const theme =
                      COLOR_THEMES[isExecutive ? res.colorKey || 'rose' : res.colorKey] ??
                      COLOR_THEMES.blue;
                    const isMine = currentUserId !== null && res.ownerId === currentUserId;
                    const isCompact = slotSpan === 1;

                    return (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => onSelectReservation(res)}
                        style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                        className={`absolute left-1 right-1 z-10 rounded-md border px-2 py-1.5 text-left transition-colors overflow-hidden flex flex-col justify-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${theme.bg} ${theme.hoverBg} ${theme.border} ${theme.text}`}
                      >
                        {isExecutive ? (
                          <div className="flex flex-col gap-1.5 h-full">
                            <div className="flex items-center justify-between gap-1 w-full">
                              <span className={`text-[11px] font-semibold tabular-nums ${theme.subtext}`}>
                                전일정 (08:00–20:00)
                              </span>
                              {isMine && (
                                <span className={`text-[10px] font-semibold shrink-0 ${theme.subtext}`}>
                                  내 등록
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-bold leading-snug">
                              {res.title}
                            </div>
                            <div className="text-xs opacity-90">
                              등록: {res.userName}
                              {res.department ? ` (${res.department})` : ''}
                            </div>
                            {res.notes && (
                              <div className="text-xs opacity-80 line-clamp-4 leading-snug mt-0.5">
                                {res.notes}
                              </div>
                            )}
                          </div>
                        ) : isCompact ? (
                          <div className="flex items-center justify-between gap-1 w-full leading-tight">
                            <span className="text-[11px] font-semibold truncate">
                              {res.userName} · {res.title}
                            </span>
                            <span
                              className={`text-[10px] font-mono tabular-nums shrink-0 ${theme.subtext}`}
                            >
                              {formatMinutes(res.startMinutes)}
                            </span>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between gap-1 w-full">
                              <span
                                className={`text-[11px] font-mono tabular-nums font-medium ${theme.subtext}`}
                              >
                                {formatMinutes(res.startMinutes)}–{formatMinutes(res.endMinutes)}
                              </span>
                              {isMine && (
                                <span className={`text-[10px] font-semibold shrink-0 ${theme.subtext}`}>
                                  내 예약
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 text-xs font-semibold truncate">
                              {res.userName}
                              {res.department ? ` (${res.department})` : ''}
                            </div>
                            <div className="text-xs opacity-90 line-clamp-2 leading-snug">
                              {res.title}
                            </div>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
