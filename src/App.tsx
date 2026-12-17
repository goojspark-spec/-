import { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { auth, googleProvider } from './firebase';
import {
  createReservation,
  deleteReservation,
  subscribeReservations,
  updateReservation,
} from './services/reservationService';
import {
  ActiveTab,
  BookingType,
  CalendarViewMode,
  Reservation,
  ReservationDraft,
} from './types';
import {
  addDays,
  addMonths,
  DAY_END_MIN,
  DAY_START_MIN,
  formatDateKey,
  getMonthGridDays,
  getWeekDays,
  pad2,
  ROOM_NAME,
  SITE_TITLE,
  suggestEndMinutes,
} from './utils/time';
import { KtngLogo } from './components/KtngLogo';
import { WeeklyCalendar } from './components/WeeklyCalendar';
import { MonthlyCalendar } from './components/MonthlyCalendar';
import { ReservationModal } from './components/ReservationModal';
import { MyBookingsList } from './components/MyBookingsList';
import { HtmlExportModal } from './components/HtmlExportModal';
import { ErrorBoundary } from './components/ErrorBoundary';

const ADMIN_EMAIL = 'goo.jspark@gmail.com';

function AppShell() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar');
  const [viewMode, setViewMode] = useState<CalendarViewMode>('week');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [modalBookingType, setModalBookingType] = useState<BookingType>('meeting');
  const [modalInitialDate, setModalInitialDate] = useState(() => formatDateKey(new Date()));
  const [modalInitialStart, setModalInitialStart] = useState(9 * 60);
  const [modalInitialEnd, setModalInitialEnd] = useState(10 * 60);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setReservations([]);
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    setDataError(null);

    const unsub = subscribeReservations(
      (items) => {
        setReservations(items);
        setLoadingData(false);
      },
      (err) => {
        setDataError(err.message);
        setLoadingData(false);
      }
    );

    return unsub;
  }, [authReady, user?.uid]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? `로그인 중 오류가 발생했습니다: ${err.message}`
          : 'Google 로그인에 실패했습니다.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const weekDays = useMemo(() => getWeekDays(anchorDate), [anchorDate]);
  const monthDays = useMemo(() => getMonthGridDays(anchorDate), [anchorDate]);
  const todayKey = formatDateKey(new Date());

  const todayReservations = useMemo(
    () => reservations.filter((r) => r.date === todayKey),
    [reservations, todayKey]
  );

  const todayIsExecutive = useMemo(
    () => todayReservations.some((r) => r.bookingType === 'executive'),
    [todayReservations]
  );

  const myUpcomingCount = useMemo(
    () =>
      reservations.filter(
        (r) => user !== null && r.ownerId === user.uid && r.date >= todayKey
      ).length,
    [reservations, user, todayKey]
  );

  const periodLabel = useMemo(() => {
    if (viewMode === 'week') {
      const first = weekDays[0];
      const last = weekDays[6];
      return `${first.getFullYear()}.${pad2(first.getMonth() + 1)}.${pad2(first.getDate())} – ${pad2(last.getMonth() + 1)}.${pad2(last.getDate())}`;
    }
    return `${anchorDate.getFullYear()}년 ${anchorDate.getMonth() + 1}월`;
  }, [viewMode, weekDays, anchorDate]);

  const openCreateModal = (
    dateKey: string,
    startMinutes: number,
    bookingType: BookingType = 'meeting'
  ) => {
    setSelectedReservation(null);
    setModalMode('create');
    setModalBookingType(bookingType);
    setModalInitialDate(dateKey);
    if (bookingType === 'executive') {
      setModalInitialStart(DAY_START_MIN);
      setModalInitialEnd(DAY_END_MIN);
    } else {
      setModalInitialStart(startMinutes);
      setModalInitialEnd(
        Math.min(suggestEndMinutes(reservations, dateKey, startMinutes), DAY_END_MIN)
      );
    }
    setModalOpen(true);
  };

  const openReservationModal = (res: Reservation) => {
    const canEdit =
      user !== null &&
      (res.ownerId === user.uid || user.email === ADMIN_EMAIL);
    setSelectedReservation(res);
    setModalBookingType(res.bookingType);
    setModalMode(canEdit ? 'edit' : 'view');
    setModalInitialDate(res.date);
    setModalInitialStart(res.startMinutes);
    setModalInitialEnd(res.endMinutes);
    setModalOpen(true);
  };

  const handleSaveReservation = async (
    draft: ReservationDraft,
    existing: Reservation | null
  ) => {
    if (!user) throw new Error('로그인이 필요합니다.');
    if (existing) {
      await updateReservation(existing, draft, user.uid);
      showToast('일정이 수정되었습니다.');
    } else {
      await createReservation(draft, user.uid);
      showToast(
        draft.bookingType === 'executive'
          ? '*본부장님 사용* 전일정이 등록되었습니다.'
          : '회의실 예약이 완료되었습니다.'
      );
    }
  };

  const handleDeleteReservation = async (existing: Reservation) => {
    await deleteReservation(existing);
    showToast('일정이 취소되었습니다.');
  };

  const handlePrevPeriod = () => {
    if (viewMode === 'week') {
      setAnchorDate((d) => addDays(d, -7));
    } else {
      setAnchorDate((d) => addMonths(d, -1));
    }
  };

  const handleNextPeriod = () => {
    if (viewMode === 'week') {
      setAnchorDate((d) => addDays(d, 7));
    } else {
      setAnchorDate((d) => addMonths(d, 1));
    }
  };

  const handleToday = () => {
    setAnchorDate(new Date());
  };

  const canModifySelected =
    user !== null &&
    selectedReservation !== null &&
    (selectedReservation.ownerId === user.uid || user.email === ADMIN_EMAIL);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand wordmark with KT&G logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('calendar');
            }}
            className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <KtngLogo className="h-6 w-auto shrink-0" />
            <span>{SITE_TITLE}</span>
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => {
                setActiveTab('calendar');
                setViewMode('week');
              }}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-slate-900 ${
                activeTab === 'calendar' && viewMode === 'week'
                  ? 'text-slate-900 border-b-2 border-blue-700'
                  : ''
              }`}
            >
              주간 달력
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('calendar');
                setViewMode('month');
              }}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-slate-900 ${
                activeTab === 'calendar' && viewMode === 'month'
                  ? 'text-slate-900 border-b-2 border-blue-700'
                  : ''
              }`}
            >
              월간 달력
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('my-bookings')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-slate-900 ${
                activeTab === 'my-bookings'
                  ? 'text-slate-900 border-b-2 border-blue-700'
                  : ''
              }`}
            >
              예약 현황
            </button>
            <button
              type="button"
              onClick={() => setExportModalOpen(true)}
              className="whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-slate-900"
            >
              HTML 내보내기
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => openCreateModal(todayKey, 9 * 60, 'meeting')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                새 예약
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Google 로그인
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {!authReady ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
            <div className="h-5 w-48 bg-slate-200 rounded animate-pulse" />
            <div className="h-64 w-full bg-slate-100 rounded-lg animate-pulse" />
          </div>
        ) : !user ? (
          <div className="max-w-xl mx-auto mt-10 bg-white border border-slate-200 rounded-xl p-8 space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-700">
                <CalendarIcon className="w-4 h-4" />
                <span>{ROOM_NAME} · 중복 예약 방지</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {SITE_TITLE}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                본부장님 부재 시 구매/품질 부서 회의실로 공용 사용하는 공간입니다. Google 계정으로 로그인하면 주간·월간 달력에서 빈 시간대를 예약하거나 본부장님 방문 시 전일정(*본부장님 사용*)을 누구나 등록할 수 있습니다.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {authError}
              </div>
            )}

            <div className="flex items-center gap-3 flex-wrap pt-1">
              <button
                type="button"
                onClick={handleSignIn}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
              >
                Google 계정으로 시작하기
              </button>
              <button
                type="button"
                onClick={() => setExportModalOpen(true)}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                GitHub용 단일 HTML 받기
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Workspace Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                    {ROOM_NAME}
                  </h1>
                  {todayIsExecutive && (
                    <span className="text-xs font-bold text-rose-700">
                      · 오늘 *본부장님 사용*
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap tabular-nums">
                  <span>운영시간 08:00–20:00</span>
                  <span aria-hidden="true">·</span>
                  <span>오늘 일정 {todayReservations.length}건</span>
                  <span aria-hidden="true">·</span>
                  <span>내 예정 일정 {myUpcomingCount}건</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-700 font-medium">
                    {user.displayName || user.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 underline ml-1"
                  >
                    <LogOut className="w-3 h-3" />
                    로그아웃
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => openCreateModal(todayKey, DAY_START_MIN, 'executive')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors whitespace-nowrap"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  *본부장님 사용* 등록
                </button>

                {activeTab === 'calendar' && (
                  <>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handlePrevPeriod}
                        aria-label="이전 기간"
                        className="p-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleToday}
                        className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        오늘
                      </button>
                      <button
                        type="button"
                        onClick={handleNextPeriod}
                        aria-label="다음 기간"
                        className="p-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-slate-900 tabular-nums min-w-[140px]">
                      {periodLabel}
                    </span>

                    <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setViewMode('week')}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                          viewMode === 'week'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        주간 보기
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('month')}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                          viewMode === 'month'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        월간 보기
                      </button>
                    </div>
                  </>
                )}

                <div className="flex lg:hidden items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab(activeTab === 'calendar' ? 'my-bookings' : 'calendar')
                    }
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 whitespace-nowrap"
                  >
                    {activeTab === 'calendar' ? '예약 현황' : '달력 보기'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportModalOpen(true)}
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 whitespace-nowrap"
                  >
                    HTML
                  </button>
                </div>
              </div>
            </div>

            {/* Feedback Banner */}
            {toastMessage && (
              <div
                role="status"
                className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center justify-between"
              >
                <span>{toastMessage}</span>
                <button
                  type="button"
                  onClick={() => setToastMessage(null)}
                  className="text-emerald-700 hover:text-emerald-950 font-semibold"
                >
                  닫기
                </button>
              </div>
            )}

            {dataError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs"
              >
                예약 데이터를 불러오는 중 오류가 발생했습니다: {dataError}
              </div>
            )}

            {/* Main Workspace View */}
            {loadingData ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <div className="h-8 bg-slate-100 rounded animate-pulse" />
                <div className="h-8 bg-slate-100 rounded animate-pulse" />
                <div className="h-8 bg-slate-100 rounded animate-pulse" />
                <div className="h-64 bg-slate-50 rounded animate-pulse" />
              </div>
            ) : activeTab === 'calendar' ? (
              viewMode === 'week' ? (
                <WeeklyCalendar
                  weekDays={weekDays}
                  reservations={reservations}
                  currentUserId={user.uid}
                  onSelectEmptySlot={(dateKey, startMin) =>
                    openCreateModal(dateKey, startMin, 'meeting')
                  }
                  onSelectReservation={openReservationModal}
                />
              ) : (
                <MonthlyCalendar
                  monthDays={monthDays}
                  anchorMonth={anchorDate.getMonth()}
                  reservations={reservations}
                  onSelectDate={(dateKey) => openCreateModal(dateKey, 9 * 60, 'meeting')}
                  onSelectReservation={openReservationModal}
                />
              )
            ) : (
              <MyBookingsList
                reservations={reservations}
                currentUserId={user.uid}
                onSelectReservation={openReservationModal}
                onCreateNew={() => openCreateModal(todayKey, 9 * 60, 'meeting')}
              />
            )}
          </>
        )}
      </main>

      {/* Modals */}
      <ReservationModal
        isOpen={modalOpen}
        mode={modalMode}
        initialBookingType={modalBookingType}
        initialDate={modalInitialDate}
        initialStartMinutes={modalInitialStart}
        initialEndMinutes={modalInitialEnd}
        defaultUserName={user?.displayName || ''}
        existingReservation={selectedReservation}
        allReservations={reservations}
        canModify={canModifySelected}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveReservation}
        onDelete={handleDeleteReservation}
      />

      <HtmlExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
