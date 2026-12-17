import React from 'react';
import { Plus } from 'lucide-react';
import { Reservation } from '../types';
import { COLOR_THEMES, formatDateKey, formatMinutes, WEEKDAY_KO } from '../utils/time';

interface MonthlyCalendarProps {
  monthDays: Date[];
  anchorMonth: number;
  reservations: Reservation[];
  onSelectDate: (dateKey: string) => void;
  onSelectReservation: (reservation: Reservation) => void;
}

export const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  monthDays,
  anchorMonth,
  reservations,
  onSelectDate,
  onSelectReservation,
}) => {
  const todayKey = formatDateKey(new Date());

  const reservationsByDate = React.useMemo(() => {
    const map = new Map<string, Reservation[]>();
    for (const r of reservations) {
      const list = map.get(r.date) ?? [];
      list.push(r);
      map.set(r.date, list);
    }
    return map;
  }, [reservations]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Weekday Header */}
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80">
        {WEEKDAY_KO.map((label, idx) => (
          <div
            key={label}
            className={`px-3 py-2.5 text-xs font-semibold border-r last:border-r-0 border-slate-200 ${
              idx === 0 ? 'text-rose-600' : idx === 6 ? 'text-blue-600' : 'text-slate-600'
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* 6-week Grid */}
      <div className="grid grid-cols-7">
        {monthDays.map((day, index) => {
          const dateKey = formatDateKey(day);
          const isCurrentMonth = day.getMonth() === anchorMonth;
          const isToday = dateKey === todayKey;
          const weekdayIdx = day.getDay();
          const dayItems = reservationsByDate.get(dateKey) ?? [];
          const hasExecutive = dayItems.some((r) => r.bookingType === 'executive');
          const visibleItems = dayItems.slice(0, 3);
          const extraCount = dayItems.length - visibleItems.length;

          return (
            <div
              key={dateKey}
              onClick={() => onSelectDate(dateKey)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDate(dateKey);
                }
              }}
              aria-label={`${dateKey} 회의실 예약하기`}
              className={`group min-h-[124px] p-2 border-r border-b border-slate-200 cursor-pointer transition-colors flex flex-col gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                (index + 1) % 7 === 0 ? 'border-r-0' : ''
              } ${index >= 35 ? 'border-b-0' : ''} ${
                hasExecutive
                  ? 'bg-rose-50/35 hover:bg-rose-50/60'
                  : isToday
                    ? 'bg-blue-50/35 hover:bg-blue-50/60'
                    : isCurrentMonth
                      ? 'bg-white hover:bg-slate-50/80'
                      : 'bg-slate-50/60 hover:bg-slate-100/70'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      isToday
                        ? 'text-blue-700'
                        : !isCurrentMonth
                          ? 'text-slate-400'
                          : weekdayIdx === 0
                            ? 'text-rose-600'
                            : weekdayIdx === 6
                              ? 'text-blue-600'
                              : 'text-slate-800'
                    }`}
                  >
                    {day.getDate()}
                  </span>
                  {isToday && (
                    <span className="text-[11px] font-semibold text-blue-700">오늘</span>
                  )}
                </div>
                {!hasExecutive && (
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[11px] font-medium text-blue-700 inline-flex items-center gap-0.5">
                    <Plus className="w-3 h-3" />
                    예약
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                {visibleItems.map((res) => {
                  const isExecutive = res.bookingType === 'executive';
                  const theme = COLOR_THEMES[res.colorKey] ?? COLOR_THEMES.blue;
                  return (
                    <button
                      key={res.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectReservation(res);
                      }}
                      className={`w-full text-left px-1.5 py-1 rounded border text-[11px] leading-tight transition-colors truncate ${theme.bg} ${theme.hoverBg} ${theme.border} ${theme.text}`}
                    >
                      {isExecutive ? (
                        <>
                          <span className={`font-semibold mr-1 ${theme.subtext}`}>전일정</span>
                          <span className="font-bold">{res.title}</span>
                        </>
                      ) : (
                        <>
                          <span className={`font-mono tabular-nums mr-1 ${theme.subtext}`}>
                            {formatMinutes(res.startMinutes)}
                          </span>
                          <span className="font-semibold">{res.userName}</span>
                          <span className="opacity-80"> · {res.title}</span>
                        </>
                      )}
                    </button>
                  );
                })}
                {extraCount > 0 && (
                  <div className="text-[11px] font-medium text-slate-500 px-1 tabular-nums">
                    + {extraCount}건 더보기
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
