import React, { useMemo, useState } from 'react';
import { Calendar, Search } from 'lucide-react';
import { Reservation } from '../types';
import { COLOR_THEMES, formatDateKey, formatDateKorean, formatMinutes } from '../utils/time';

interface MyBookingsListProps {
  reservations: Reservation[];
  currentUserId: string | null;
  onSelectReservation: (reservation: Reservation) => void;
  onCreateNew: () => void;
}

export const MyBookingsList: React.FC<MyBookingsListProps> = ({
  reservations,
  currentUserId,
  onSelectReservation,
  onCreateNew,
}) => {
  const [filterScope, setFilterScope] = useState<'upcoming' | 'mine' | 'executive' | 'all'>('upcoming');
  const [searchTerm, setSearchTerm] = useState('');
  const todayKey = formatDateKey(new Date());

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return reservations.filter((r) => {
      if (filterScope === 'upcoming' && r.date < todayKey) return false;
      if (filterScope === 'mine' && r.ownerId !== currentUserId) return false;
      if (filterScope === 'executive' && r.bookingType !== 'executive') return false;
      if (q) {
        const hay = `${r.userName} ${r.department} ${r.title} ${r.notes} ${r.date}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reservations, filterScope, searchTerm, todayKey, currentUserId]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit flex-wrap">
          <button
            type="button"
            onClick={() => setFilterScope('upcoming')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filterScope === 'upcoming'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            예정된 전체 일정
          </button>
          <button
            type="button"
            onClick={() => setFilterScope('executive')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filterScope === 'executive'
                ? 'bg-white text-rose-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            본부장님 방문 일정
          </button>
          <button
            type="button"
            onClick={() => setFilterScope('mine')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filterScope === 'mine'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            내 예약만 보기
          </button>
          <button
            type="button"
            onClick={() => setFilterScope('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filterScope === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            전체 기록
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="이름, 부서, 회의 내용 검색"
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="py-14 px-6 text-center space-y-3">
          <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900">조건에 맞는 일정이 없습니다</p>
            <p className="text-xs text-slate-500">
              본부장님실(회의실 겸용) 일정을 등록하면 이곳과 달력에 즉시 반영됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateNew}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            새 일정 등록하기
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap">날짜</th>
                <th className="py-2.5 px-4 whitespace-nowrap">시간</th>
                <th className="py-2.5 px-4 whitespace-nowrap">예약·등록자</th>
                <th className="py-2.5 px-4">일정 / 회의 내용</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.map((res) => {
                const theme = COLOR_THEMES[res.colorKey] ?? COLOR_THEMES.blue;
                const isMine = currentUserId !== null && res.ownerId === currentUserId;
                const isExecutive = res.bookingType === 'executive';
                return (
                  <tr
                    key={res.id}
                    onClick={() => onSelectReservation(res)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 text-slate-900 font-medium tabular-nums whitespace-nowrap">
                      {formatDateKorean(res.date)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {isExecutive ? (
                        <span className="font-semibold text-rose-700">전일정 (08:00–20:00)</span>
                      ) : (
                        `${formatMinutes(res.startMinutes)}–${formatMinutes(res.endMinutes)}`
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-medium text-slate-900">{res.userName}</span>
                      {res.department && (
                        <span className="text-xs text-slate-500 ml-1.5">· {res.department}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 min-w-[180px]">
                        <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${theme.swatch}`} />
                        <span
                          className={`truncate ${
                            isExecutive ? 'font-bold text-rose-900' : 'font-medium text-slate-900'
                          }`}
                        >
                          {res.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <span className="text-xs font-medium text-blue-700 hover:underline">
                        {isMine ? '수정 / 취소' : '상세 보기'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
