import firebaseConfig from '../../firebase-applet-config.json';

const SHARED_CSS = `
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --ink: #0f172a;
      --muted: #64748b;
      --accent: #1d4ed8;
      --accent-hover: #1e40af;
      --danger: #dc2626;
      --danger-bg: #fef2f2;
      --danger-border: #fecaca;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Noto Sans KR", sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.5;
    }
    .tabular { font-variant-numeric: tabular-nums; }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 17px;
      font-weight: 700;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    nav { display: flex; gap: 20px; align-items: center; }
    nav button {
      background: none; border: none; font-size: 14px; font-weight: 500;
      color: var(--muted); cursor: pointer; padding: 4px 0; white-space: nowrap;
    }
    nav button.active { color: var(--ink); border-bottom: 2px solid var(--accent); }
    .btn-primary {
      background: var(--accent); color: #fff; border: none; border-radius: 8px;
      padding: 8px 16px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap;
    }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-primary:disabled { background: #cbd5e1; cursor: not-allowed; }
    .btn-exec {
      background: #fff1f2; color: #be123c; border: 1px solid #fecdd3; border-radius: 8px;
      padding: 7px 12px; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap;
    }
    .btn-exec:hover { background: #ffe4e6; }
    .btn-secondary {
      background: #fff; color: var(--ink); border: 1px solid var(--border); border-radius: 8px;
      padding: 7px 14px; font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap;
    }
    .btn-secondary:hover { background: #f1f5f9; }
    main { max-width: 1280px; margin: 0 auto; padding: 20px 24px 40px; }
    .login-card {
      max-width: 520px; margin: 48px auto; background: #fff; border: 1px solid var(--border);
      border-radius: 12px; padding: 28px; display: flex; flex-direction: column; gap: 16px;
    }
    .toolbar {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 12px; margin-bottom: 16px;
    }
    .room-meta { font-size: 13px; color: var(--muted); }
    .room-meta strong { color: var(--ink); font-size: 16px; margin-right: 8px; }
    .controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .segmented {
      display: inline-flex; background: #e2e8f0; padding: 3px; border-radius: 8px; gap: 2px;
    }
    .segmented button {
      border: none; background: transparent; padding: 5px 12px; font-size: 12px;
      font-weight: 600; border-radius: 6px; color: #475569; cursor: pointer;
    }
    .segmented button.active { background: #fff; color: var(--ink); box-shadow: 0 1px 2px rgba(0,0,0,0.06); }
    .card {
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;
    }
    .week-scroll { overflow-x: auto; }
    .week-grid-head {
      display: grid; grid-template-columns: 68px repeat(7, minmax(110px, 1fr));
      background: #f8fafc; border-bottom: 1px solid var(--border);
    }
    .week-grid-head div {
      padding: 10px 8px; font-size: 12px; font-weight: 600; border-right: 1px solid var(--border);
    }
    .week-grid-head div:last-child { border-right: none; }
    .week-grid-head div.today { background: #eff6ff; color: var(--accent); }
    .week-grid-head div.exec-day { background: #fff1f2; color: #be123c; }
    .week-body {
      display: grid; grid-template-columns: 68px repeat(7, minmax(110px, 1fr)); position: relative;
    }
    .time-col { border-right: 1px solid var(--border); background: #f8fafc; }
    .time-cell {
      height: 36px; border-bottom: 1px solid #f1f5f9; padding: 0 8px;
      display: flex; justify-content: flex-end; align-items: flex-start;
    }
    .time-cell.hour { border-bottom-color: var(--border); }
    .time-label {
      font-size: 11px; color: var(--muted); font-family: ui-monospace, monospace;
      transform: translateY(-8px); background: #f8fafc; padding: 0 3px;
    }
    .day-col { position: relative; border-right: 1px solid var(--border); }
    .day-col:last-child { border-right: none; }
    .day-col.today { background: #f8fbff; }
    .slot-btn {
      display: block; width: 100%; height: 36px; background: transparent; border: none;
      border-bottom: 1px solid #f1f5f9; cursor: pointer; text-align: left; padding: 0 8px;
      font-size: 11px; color: var(--accent);
    }
    .slot-btn.hour { border-bottom-color: var(--border); }
    .slot-btn:hover { background: #eff6ff; }
    .slot-btn span { opacity: 0; }
    .slot-btn:hover span { opacity: 1; }
    .res-block {
      position: absolute; left: 4px; right: 4px; border-radius: 6px; border: 1px solid;
      padding: 5px 8px; text-align: left; cursor: pointer; overflow: hidden; z-index: 2;
      display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 2px;
    }
    .res-time { font-size: 10px; font-family: ui-monospace, monospace; font-weight: 600; }
    .res-user { font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
    .res-title { font-size: 11px; opacity: 0.9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
    .month-head {
      display: grid; grid-template-columns: repeat(7, 1fr);
      background: #f8fafc; border-bottom: 1px solid var(--border);
    }
    .month-head div { padding: 10px 12px; font-size: 12px; font-weight: 600; border-right: 1px solid var(--border); }
    .month-head div:last-child { border-right: none; }
    .month-grid { display: grid; grid-template-columns: repeat(7, 1fr); }
    .month-cell {
      min-height: 118px; padding: 8px; border-right: 1px solid var(--border);
      border-bottom: 1px solid var(--border); cursor: pointer; display: flex; flex-direction: column; gap: 4px;
    }
    .month-cell:nth-child(7n) { border-right: none; }
    .month-cell:hover { background: #f8fafc; }
    .month-cell.other { background: #f8fafc; color: #94a3b8; }
    .month-cell.today { background: #eff6ff; }
    .month-cell.exec-day { background: #fff1f2; }
    .month-chip {
      font-size: 11px; padding: 3px 6px; border-radius: 4px; border: 1px solid;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; text-align: left;
    }
    .c-blue { background: #eff6ff; border-color: #93c5fd; color: #1e3a8a; }
    .c-emerald { background: #ecfdf5; border-color: #6ee7b7; color: #064e3b; }
    .c-amber { background: #fffbeb; border-color: #fcd34d; color: #78350f; }
    .c-rose { background: #fff1f2; border-color: #fda4af; color: #881337; }
    .c-violet { background: #f5f3ff; border-color: #c4b5fd; color: #4c1d95; }
    .c-slate { background: #f1f5f9; border-color: #cbd5e1; color: #0f172a; }
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45);
      display: none; align-items: center; justify-content: center; padding: 16px; z-index: 50;
    }
    .modal-backdrop.open { display: flex; }
    .modal {
      background: #fff; border: 1px solid var(--border); border-radius: 12px;
      width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto;
    }
    .modal-head {
      padding: 16px 20px; border-bottom: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center;
    }
    .modal-body { padding: 20px; display: flex; flex-direction: column; gap: 14px; }
    .type-switch { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #f1f5f9; padding: 4px; border-radius: 8px; }
    .type-switch button {
      border: none; border-radius: 6px; padding: 7px 10px; font-size: 12px; font-weight: 700; cursor: pointer;
      background: transparent; color: #475569;
    }
    .type-switch button.active-meeting { background: #fff; color: #0f172a; box-shadow: 0 1px 2px rgba(0,0,0,0.06); }
    .type-switch button.active-exec { background: #e11d48; color: #fff; }
    .row-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .row-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    label { display: block; font-size: 12px; font-weight: 600; color: #334155; margin-bottom: 4px; }
    input, select, textarea {
      width: 100%; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 13px;
    }
    .alert-conflict {
      background: var(--danger-bg); border: 1px solid var(--danger-border); color: #7f1d1d;
      padding: 10px 12px; border-radius: 8px; font-size: 12px; display: none;
    }
    .day-summary {
      background: #f8fafc; border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px; font-size: 12px;
    }
    .modal-foot {
      padding-top: 12px; border-top: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
    }
    .btn-danger {
      background: #dc2626; color: #fff; border: none; border-radius: 8px;
      padding: 8px 12px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    @media (max-width: 720px) {
      .row-3, .row-2 { grid-template-columns: 1fr; }
      header { padding: 12px 16px; }
      nav { display: none; }
      main { padding: 16px; }
    }
`;

const LOGO_SVG = `<svg viewBox="0 0 112 32" width="84" height="24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="KT&G">
        <rect x="0" y="4" width="24" height="24" rx="5" fill="#0066B3" />
        <path d="M5 10H19V13.2H13.6V22H10.4V13.2H5V10Z" fill="#FFFFFF" />
        <circle cx="19.5" cy="21.5" r="2.2" fill="#38BDF8" />
        <text x="32" y="22" fill="#0F172A" font-family="sans-serif" font-weight="800" font-size="18">KT</text>
        <text x="56" y="22" fill="#0066B3" font-family="sans-serif" font-weight="800" font-size="18">&amp;</text>
        <text x="69" y="22" fill="#0F172A" font-family="sans-serif" font-weight="800" font-size="18">G</text>
      </svg>`;

const SHARED_MODAL_HTML = `
  <div id="modal-backdrop" class="modal-backdrop">
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head">
        <h2 id="modal-title" style="font-size:16px;font-weight:700;">일정 등록하기</h2>
        <button type="button" id="btn-close-modal" class="btn-secondary" style="padding:4px 10px;">닫기</button>
      </div>
      <form id="booking-form" class="modal-body">
        <div id="type-switch" class="type-switch">
          <button type="button" id="type-meeting" class="active-meeting">일반 회의 예약</button>
          <button type="button" id="type-exec">*본부장님 사용* (전일정)</button>
        </div>
        <div id="day-summary" class="day-summary"></div>
        <div id="conflict-alert" class="alert-conflict"></div>
        <div class="row-3">
          <div>
            <label for="f-date">날짜</label>
            <input id="f-date" type="date" required />
          </div>
          <div id="time-start-wrap">
            <label for="f-start">시작 시간</label>
            <select id="f-start"></select>
          </div>
          <div id="time-end-wrap">
            <label for="f-end">종료 시간</label>
            <select id="f-end"></select>
          </div>
          <div id="time-exec-wrap" style="display:none;grid-column:span 2;">
            <label>적용 시간</label>
            <div style="padding:8px 10px;background:#fff1f2;border:1px solid #fecdd3;border-radius:8px;color:#881337;font-size:13px;font-weight:700;">
              전일정 (08:00–20:00 전체 차단)
            </div>
          </div>
        </div>
        <div class="row-2">
          <div>
            <label for="f-user" id="lbl-user">예약자 이름 *</label>
            <input id="f-user" type="text" maxlength="40" placeholder="예: 김민수" required />
          </div>
          <div>
            <label for="f-dept">소속 팀 / 파트</label>
            <input id="f-dept" type="text" maxlength="40" placeholder="예: 구매팀 / 품질팀" />
          </div>
        </div>
        <div>
          <label for="f-title" id="lbl-title">회의 내용 *</label>
          <input id="f-title" type="text" maxlength="80" placeholder="예: 주간 품질 협의" required />
        </div>
        <div>
          <label for="f-notes">상세 메모</label>
          <input id="f-notes" type="text" maxlength="300" placeholder="참고 사항 (선택)" />
        </div>
        <div>
          <label for="f-color">달력 색상</label>
          <select id="f-color">
            <option value="blue">코발트 블루</option>
            <option value="emerald">에메랄드</option>
            <option value="amber">앰버 골드</option>
            <option value="rose">로즈 코랄</option>
            <option value="violet">인디고 바이올렛</option>
            <option value="slate">슬레이트 그레이</option>
          </select>
        </div>
        <div class="modal-foot">
          <button type="button" id="btn-delete" class="btn-danger" style="display:none;">일정 취소</button>
          <div style="display:flex;gap:8px;margin-left:auto;">
            <button type="button" id="btn-cancel" class="btn-secondary">취소</button>
            <button type="submit" id="btn-submit" class="btn-primary">예약 완료하기</button>
          </div>
        </div>
      </form>
    </div>
  </div>
`;

export function generateFirebaseStandaloneHtml(): string {
  const cfgJson = JSON.stringify({
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
    firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
  }, null, 2);

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KT&G 14층 구매/품질 회의실 예약</title>
  <style>${SHARED_CSS}</style>
</head>
<body>
  <header>
    <div class="brand">
      ${LOGO_SVG}
      <span>14층 구매/품질 회의실 예약</span>
    </div>
    <nav id="top-nav" style="display:none;">
      <button type="button" id="nav-week" class="active">주간 달력</button>
      <button type="button" id="nav-month">월간 달력</button>
    </nav>
    <div style="display:flex;gap:8px;align-items:center;">
      <button type="button" id="btn-login" class="btn-primary">Google 로그인</button>
      <button type="button" id="btn-new" class="btn-primary" style="display:none;">+ 새 예약</button>
    </div>
  </header>

  <main>
    <div id="login-view" class="login-card">
      <h1 style="font-size:20px;font-weight:700;">본부장님실 (회의실 겸용)</h1>
      <p style="font-size:13px;color:#475569;">
        KT&amp;G 14층 구매/품질 부서 공용 회의실 예약 시스템입니다. Google 계정으로 로그인하면 동료들과 실시간으로 일정을 공유하고 *본부장님 사용* 전일정을 등록할 수 있습니다.
      </p>
      <div id="auth-error" class="alert-conflict"></div>
      <div>
        <button type="button" id="btn-login-card" class="btn-primary">Google 계정으로 시작하기</button>
      </div>
    </div>

    <div id="app-view" style="display:none;">
      <div class="toolbar">
        <div class="room-meta">
          <strong>본부장님실 (회의실 겸용)</strong>
          <span id="meta-summary" class="tabular"></span>
          <button type="button" id="btn-logout" style="background:none;border:none;color:#64748b;text-decoration:underline;cursor:pointer;margin-left:8px;font-size:12px;">로그아웃</button>
        </div>
        <div class="controls">
          <button type="button" id="btn-exec" class="btn-exec">*본부장님 사용* 등록</button>
          <button type="button" id="btn-prev" class="btn-secondary">이전</button>
          <button type="button" id="btn-today" class="btn-secondary">오늘</button>
          <button type="button" id="btn-next" class="btn-secondary">다음</button>
          <span id="period-label" class="tabular" style="font-weight:700;font-size:15px;margin:0 6px;"></span>
          <div class="segmented">
            <button type="button" id="seg-week" class="active">주간</button>
            <button type="button" id="seg-month">월간</button>
          </div>
        </div>
      </div>

      <div id="calendar-root" class="card"></div>
    </div>
  </main>

  ${SHARED_MODAL_HTML}

  <script type="module">
    import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
    import {
      getAuth,
      GoogleAuthProvider,
      onAuthStateChanged,
      signInWithPopup,
      signOut,
    } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
    import {
      collection,
      doc,
      getDoc,
      getDocFromServer,
      getFirestore,
      limit,
      onSnapshot,
      query,
      serverTimestamp,
      updateDoc,
      where,
      writeBatch,
    } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

    const firebaseConfig = ${cfgJson};
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    const provider = new GoogleAuthProvider();

    const ROOM_ID = 'floor-main';
    const ADMIN_EMAIL = 'goo.jspark@gmail.com';
    const DAY_START = 480;
    const DAY_END = 1200;
    const STEP = 30;
    const ROW_H = 36;
    const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

    const OperationType = {
      CREATE: 'create',
      UPDATE: 'update',
      DELETE: 'delete',
      LIST: 'list',
      GET: 'get',
      WRITE: 'write',
    };

    function handleFirestoreError(error, operationType, path) {
      const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
          userId: auth.currentUser?.uid,
          email: auth.currentUser?.email,
          emailVerified: auth.currentUser?.emailVerified,
        },
        operationType,
        path,
      };
      console.error('Firestore Error:', JSON.stringify(errInfo));
      throw new Error(JSON.stringify(errInfo));
    }

    (async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (e) {
        if (e instanceof Error && e.message.includes('the client is offline')) {
          console.error('Please check your Firebase configuration.');
        }
      }
    })();

    let currentUser = null;
    let reservations = [];
    let unsubReservations = null;
    let viewMode = 'week';
    let anchorDate = new Date();
    let editingItem = null;
    let bookingType = 'meeting';
    let readOnlyModal = false;

    function pad2(n) { return String(n).padStart(2, '0'); }
    function fmtMin(m) { return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60); }
    function fmtSlotCode(m) { return pad2(Math.floor(m / 60)) + pad2(m % 60); }
    function fmtDate(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
    function addDays(d, n) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
    function getWeekDays(d) {
      const day = d.getDay();
      const mon = addDays(d, day === 0 ? -6 : 1 - day);
      return Array.from({ length: 7 }, (_, i) => addDays(mon, i));
    }
    function getMonthDays(d) {
      const first = new Date(d.getFullYear(), d.getMonth(), 1);
      const start = addDays(first, -first.getDay());
      return Array.from({ length: 42 }, (_, i) => addDays(start, i));
    }
    function buildSlotIds(dateKey, start, end) {
      const ids = [];
      for (let m = start; m < end; m += STEP) ids.push(dateKey + '_' + fmtSlotCode(m));
      return ids;
    }
    function findConflict(dateKey, start, end, excludeId) {
      return reservations.find(r => r.id !== excludeId && r.date === dateKey && start < r.endMinutes && end > r.startMinutes) || null;
    }
    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s]);
    }

    const root = document.getElementById('calendar-root');
    const periodLabel = document.getElementById('period-label');
    const metaSummary = document.getElementById('meta-summary');
    const backdrop = document.getElementById('modal-backdrop');
    const form = document.getElementById('booking-form');
    const fDate = document.getElementById('f-date');
    const fStart = document.getElementById('f-start');
    const fEnd = document.getElementById('f-end');
    const fUser = document.getElementById('f-user');
    const fDept = document.getElementById('f-dept');
    const fTitle = document.getElementById('f-title');
    const fNotes = document.getElementById('f-notes');
    const fColor = document.getElementById('f-color');
    const btnDelete = document.getElementById('btn-delete');
    const btnSubmit = document.getElementById('btn-submit');
    const conflictAlert = document.getElementById('conflict-alert');
    const daySummary = document.getElementById('day-summary');

    async function doLogin() {
      const errBox = document.getElementById('auth-error');
      errBox.style.display = 'none';
      try {
        await signInWithPopup(auth, provider);
      } catch (e) {
        errBox.style.display = 'block';
        errBox.textContent = 'Google 로그인 실패 (GitHub Pages 도메인 사용 시 Firebase Console > Authentication > Authorized domains에 도메인을 추가해 주세요): ' + e.message;
      }
    }

    document.getElementById('btn-login').addEventListener('click', doLogin);
    document.getElementById('btn-login-card').addEventListener('click', doLogin);
    document.getElementById('btn-logout').addEventListener('click', () => signOut(auth));

    onAuthStateChanged(auth, (user) => {
      currentUser = user;
      if (unsubReservations) { unsubReservations(); unsubReservations = null; }
      const loggedIn = Boolean(user);
      document.getElementById('login-view').style.display = loggedIn ? 'none' : 'flex';
      document.getElementById('app-view').style.display = loggedIn ? 'block' : 'none';
      document.getElementById('top-nav').style.display = loggedIn ? 'flex' : 'none';
      document.getElementById('btn-login').style.display = loggedIn ? 'none' : 'inline-block';
      document.getElementById('btn-new').style.display = loggedIn ? 'inline-block' : 'none';

      if (loggedIn) {
        const q = query(collection(db, 'reservations'), where('roomId', '==', ROOM_ID), limit(500));
        unsubReservations = onSnapshot(q, (snap) => {
          reservations = snap.docs.map(d => {
            const data = d.data();
            const titleStr = String(data.title || '');
            return {
              id: d.id,
              roomId: ROOM_ID,
              bookingType: data.bookingType === 'executive' || titleStr.includes('본부장님 사용') ? 'executive' : 'meeting',
              date: String(data.date || ''),
              startMinutes: Number(data.startMinutes || 0),
              endMinutes: Number(data.endMinutes || 0),
              userName: String(data.userName || ''),
              department: String(data.department || ''),
              title: titleStr,
              notes: String(data.notes || ''),
              colorKey: data.colorKey || 'blue',
              slotIds: Array.isArray(data.slotIds) ? data.slotIds.map(String) : [],
              ownerId: String(data.ownerId || ''),
            };
          }).sort((a, b) => a.date !== b.date ? a.date.localeCompare(b.date) : a.startMinutes - b.startMinutes);
          render();
        }, (err) => handleFirestoreError(err, OperationType.LIST, 'reservations'));
      }
    });

    function setModalBookingType(nextType) {
      bookingType = nextType;
      const isExec = nextType === 'executive';
      document.getElementById('type-meeting').className = isExec ? '' : 'active-meeting';
      document.getElementById('type-exec').className = isExec ? 'active-exec' : '';
      document.getElementById('time-start-wrap').style.display = isExec ? 'none' : 'block';
      document.getElementById('time-end-wrap').style.display = isExec ? 'none' : 'block';
      document.getElementById('time-exec-wrap').style.display = isExec ? 'block' : 'none';
      document.getElementById('lbl-user').textContent = isExec ? '일정 등록자 *' : '예약자 이름 *';
      document.getElementById('lbl-title').textContent = isExec ? '표기 문구 *' : '회의 내용 *';
      if (isExec && !fTitle.value.trim()) {
        fTitle.value = '*본부장님 사용*';
        fColor.value = 'rose';
      } else if (!isExec && fTitle.value === '*본부장님 사용*') {
        fTitle.value = '';
        fColor.value = 'blue';
      }
      btnSubmit.textContent = editingItem ? '수정 저장' : (isExec ? '*본부장님 사용* 등록' : '예약 완료하기');
      refreshModalValidation();
    }

    function populateTimeSelects(startVal, endVal) {
      fStart.innerHTML = '';
      for (let m = DAY_START; m < DAY_END; m += STEP) {
        const opt = document.createElement('option');
        opt.value = m; opt.textContent = fmtMin(m);
        fStart.appendChild(opt);
      }
      fStart.value = String(startVal);
      updateEndOptions(startVal, endVal);
    }

    function updateEndOptions(startVal, preferredEnd) {
      fEnd.innerHTML = '';
      for (let m = startVal + STEP; m <= DAY_END; m += STEP) {
        const opt = document.createElement('option');
        opt.value = m; opt.textContent = fmtMin(m);
        fEnd.appendChild(opt);
      }
      const safeEnd = preferredEnd > startVal ? Math.min(preferredEnd, DAY_END) : Math.min(startVal + 60, DAY_END);
      fEnd.value = String(safeEnd);
    }

    function refreshModalValidation() {
      const dateKey = fDate.value;
      const start = bookingType === 'executive' ? DAY_START : Number(fStart.value);
      const end = bookingType === 'executive' ? DAY_END : Number(fEnd.value);
      const dayBookings = reservations.filter(r => r.date === dateKey).sort((a, b) => a.startMinutes - b.startMinutes);
      daySummary.innerHTML = dayBookings.length === 0
        ? dateKey + ' 일정 현황: 아직 등록된 일정이 없습니다.'
        : '<strong>' + dateKey + ' 기존 일정:</strong> ' + dayBookings.map(b =>
            (b.bookingType === 'executive' ? '전일정 ' : fmtMin(b.startMinutes) + '–' + fmtMin(b.endMinutes) + ' ') +
            escapeHtml(b.title) + '(' + escapeHtml(b.userName) + ')'
          ).join(' · ');

      if (readOnlyModal) {
        conflictAlert.style.display = 'none';
        return;
      }
      const conflict = findConflict(dateKey, start, end, editingItem ? editingItem.id : null);
      if (conflict) {
        conflictAlert.style.display = 'block';
        conflictAlert.textContent = conflict.bookingType === 'executive'
          ? '중복 예약 불가: 해당 날짜는 ' + conflict.title + ' 전일정(등록: ' + conflict.userName + ')으로 지정되어 있습니다.'
          : '중복 예약 불가: ' + fmtMin(conflict.startMinutes) + '–' + fmtMin(conflict.endMinutes) +
            ' ' + conflict.userName + ' (' + conflict.title + ') 일정과 겹칩니다.';
        btnSubmit.disabled = true;
      } else {
        conflictAlert.style.display = 'none';
        btnSubmit.disabled = false;
      }
    }

    function openModal(opts) {
      editingItem = opts.reservation || null;
      const canModify = !editingItem || (currentUser && (editingItem.ownerId === currentUser.uid || currentUser.email === ADMIN_EMAIL));
      readOnlyModal = Boolean(editingItem && !canModify);

      document.getElementById('modal-title').textContent = editingItem ? (readOnlyModal ? '일정 상세 정보' : '일정 수정') : '일정 등록하기';
      document.getElementById('type-switch').style.display = readOnlyModal ? 'none' : 'grid';
      btnDelete.style.display = editingItem && !readOnlyModal ? 'inline-block' : 'none';
      btnSubmit.style.display = readOnlyModal ? 'none' : 'inline-block';

      [fDate, fStart, fEnd, fUser, fDept, fTitle, fNotes, fColor].forEach(el => { el.disabled = readOnlyModal; });

      if (editingItem) {
        fDate.value = editingItem.date;
        populateTimeSelects(editingItem.startMinutes, editingItem.endMinutes);
        fUser.value = editingItem.userName;
        fDept.value = editingItem.department || '';
        fTitle.value = editingItem.title;
        fNotes.value = editingItem.notes || '';
        fColor.value = editingItem.colorKey || 'blue';
        setModalBookingType(editingItem.bookingType || 'meeting');
      } else {
        fDate.value = opts.dateKey || fmtDate(new Date());
        const s = opts.startMinutes || 540;
        populateTimeSelects(s, Math.min(s + 60, DAY_END));
        fUser.value = currentUser?.displayName || '';
        fDept.value = '';
        fTitle.value = '';
        fNotes.value = '';
        fColor.value = 'blue';
        setModalBookingType(opts.bookingType || 'meeting');
      }
      backdrop.classList.add('open');
    }

    function closeModal() { backdrop.classList.remove('open'); }

    function setViewMode(mode) {
      viewMode = mode;
      document.getElementById('nav-week').classList.toggle('active', mode === 'week');
      document.getElementById('nav-month').classList.toggle('active', mode === 'month');
      document.getElementById('seg-week').classList.toggle('active', mode === 'week');
      document.getElementById('seg-month').classList.toggle('active', mode === 'month');
      render();
    }

    function render() {
      const todayKey = fmtDate(new Date());
      const todayCount = reservations.filter(r => r.date === todayKey).length;
      metaSummary.textContent = '운영 08:00–20:00 · 오늘 일정 ' + todayCount + '건 · ' + (currentUser?.displayName || currentUser?.email || '');

      if (viewMode === 'week') {
        const days = getWeekDays(anchorDate);
        periodLabel.textContent = days[0].getFullYear() + '.' + pad2(days[0].getMonth() + 1) + '.' + pad2(days[0].getDate()) +
          ' – ' + pad2(days[6].getMonth() + 1) + '.' + pad2(days[6].getDate());

        let html = '<div class="week-scroll"><div style="min-width:820px;">';
        html += '<div class="week-grid-head"><div>시간</div>';
        days.forEach(d => {
          const k = fmtDate(d);
          const hasExec = reservations.some(r => r.date === k && r.bookingType === 'executive');
          const cls = hasExec ? 'exec-day' : (k === todayKey ? 'today' : '');
          html += '<div class="tabular ' + cls + '">' + WEEKDAYS[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate() + (hasExec ? ' · 전일정' : '') + '</div>';
        });
        html += '</div><div class="week-body"><div class="time-col">';
        for (let m = DAY_START; m < DAY_END; m += STEP) {
          const isHour = m % 60 === 0;
          html += '<div class="time-cell ' + (isHour ? 'hour' : '') + '">' + (isHour ? '<span class="time-label">' + fmtMin(m) + '</span>' : '') + '</div>';
        }
        html += '</div>';

        days.forEach(d => {
          const k = fmtDate(d);
          const dayItems = reservations.filter(r => r.date === k);
          html += '<div class="day-col ' + (k === todayKey ? 'today' : '') + '">';
          for (let m = DAY_START; m < DAY_END; m += STEP) {
            const isHour = m % 60 === 0;
            html += '<button type="button" class="slot-btn ' + (isHour ? 'hour' : '') + '" data-date="' + k + '" data-min="' + m + '"><span>+ ' + fmtMin(m) + '</span></button>';
          }
          dayItems.forEach(r => {
            const top = ((r.startMinutes - DAY_START) / STEP) * ROW_H + 2;
            const height = Math.max(((r.endMinutes - r.startMinutes) / STEP) * ROW_H - 4, ROW_H - 4);
            const isExec = r.bookingType === 'executive';
            html += '<button type="button" class="res-block c-' + (r.colorKey || 'blue') + '" data-res-id="' + r.id + '" style="top:' + top + 'px;height:' + height + 'px;">' +
              '<div class="res-time">' + (isExec ? '전일정 (08:00–20:00)' : fmtMin(r.startMinutes) + '–' + fmtMin(r.endMinutes)) + '</div>' +
              '<div class="res-user">' + (isExec ? escapeHtml(r.title) : escapeHtml(r.userName)) + '</div>' +
              '<div class="res-title">' + (isExec ? '등록: ' + escapeHtml(r.userName) : escapeHtml(r.title)) + '</div>' +
              '</button>';
          });
          html += '</div>';
        });
        html += '</div></div></div>';
        root.innerHTML = html;

        root.querySelectorAll('.slot-btn').forEach(btn => {
          btn.addEventListener('click', () => openModal({ dateKey: btn.dataset.date, startMinutes: Number(btn.dataset.min) }));
        });
        root.querySelectorAll('.res-block').forEach(btn => {
          btn.addEventListener('click', () => {
            const found = reservations.find(x => x.id === btn.dataset.resId);
            if (found) openModal({ reservation: found });
          });
        });
      } else {
        periodLabel.textContent = anchorDate.getFullYear() + '년 ' + (anchorDate.getMonth() + 1) + '월';
        const days = getMonthDays(anchorDate);
        const mIdx = anchorDate.getMonth();
        let html = '<div class="month-head">';
        WEEKDAYS.forEach(w => { html += '<div>' + w + '</div>'; });
        html += '</div><div class="month-grid">';
        days.forEach(d => {
          const k = fmtDate(d);
          const items = reservations.filter(r => r.date === k).sort((a, b) => a.startMinutes - b.startMinutes);
          const hasExec = items.some(r => r.bookingType === 'executive');
          const cls = hasExec ? 'exec-day' : (k === todayKey ? 'today' : (d.getMonth() !== mIdx ? 'other' : ''));
          html += '<div class="month-cell ' + cls + '" data-date="' + k + '">';
          html += '<div class="tabular" style="font-size:12px;font-weight:700;">' + d.getDate() + '</div>';
          items.slice(0, 3).forEach(r => {
            const isExec = r.bookingType === 'executive';
            html += '<button type="button" class="month-chip c-' + (r.colorKey || 'blue') + '" data-res-id="' + r.id + '">' +
              (isExec ? '전일정 ' + escapeHtml(r.title) : fmtMin(r.startMinutes) + ' ' + escapeHtml(r.userName) + ' · ' + escapeHtml(r.title)) + '</button>';
          });
          if (items.length > 3) html += '<div style="font-size:11px;color:#64748b;">+ ' + (items.length - 3) + '건 더보기</div>';
          html += '</div>';
        });
        html += '</div>';
        root.innerHTML = html;

        root.querySelectorAll('.month-cell').forEach(cell => {
          cell.addEventListener('click', () => openModal({ dateKey: cell.dataset.date, startMinutes: 540 }));
        });
        root.querySelectorAll('.month-chip').forEach(chip => {
          chip.addEventListener('click', (e) => {
            e.stopPropagation();
            const found = reservations.find(x => x.id === chip.dataset.resId);
            if (found) openModal({ reservation: found });
          });
        });
      }
    }

    document.getElementById('nav-week').addEventListener('click', () => setViewMode('week'));
    document.getElementById('nav-month').addEventListener('click', () => setViewMode('month'));
    document.getElementById('seg-week').addEventListener('click', () => setViewMode('week'));
    document.getElementById('seg-month').addEventListener('click', () => setViewMode('month'));
    document.getElementById('type-meeting').addEventListener('click', () => setModalBookingType('meeting'));
    document.getElementById('type-exec').addEventListener('click', () => setModalBookingType('executive'));
    document.getElementById('btn-prev').addEventListener('click', () => {
      anchorDate = viewMode === 'week' ? addDays(anchorDate, -7) : new Date(anchorDate.getFullYear(), anchorDate.getMonth() - 1, 1);
      render();
    });
    document.getElementById('btn-next').addEventListener('click', () => {
      anchorDate = viewMode === 'week' ? addDays(anchorDate, 7) : new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 1);
      render();
    });
    document.getElementById('btn-today').addEventListener('click', () => { anchorDate = new Date(); render(); });
    document.getElementById('btn-new').addEventListener('click', () => openModal({ dateKey: fmtDate(new Date()), startMinutes: 540, bookingType: 'meeting' }));
    document.getElementById('btn-exec').addEventListener('click', () => openModal({ dateKey: fmtDate(new Date()), startMinutes: DAY_START, bookingType: 'executive' }));
    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
    document.getElementById('btn-cancel').addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
    fDate.addEventListener('change', refreshModalValidation);
    fStart.addEventListener('change', () => { updateEndOptions(Number(fStart.value), Number(fEnd.value)); refreshModalValidation(); });
    fEnd.addEventListener('change', refreshModalValidation);

    btnDelete.addEventListener('click', async () => {
      if (!editingItem || !currentUser) return;
      btnDelete.disabled = true;
      try {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'reservations', editingItem.id));
        editingItem.slotIds.forEach(id => batch.delete(doc(db, 'slotLocks', id)));
        await batch.commit();
        closeModal();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, 'reservations/' + editingItem.id);
      } finally {
        btnDelete.disabled = false;
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser || readOnlyModal) return;
      const dateKey = fDate.value;
      const start = bookingType === 'executive' ? DAY_START : Number(fStart.value);
      const end = bookingType === 'executive' ? DAY_END : Number(fEnd.value);
      if (findConflict(dateKey, start, end, editingItem ? editingItem.id : null)) {
        refreshModalValidation();
        return;
      }

      btnSubmit.disabled = true;
      const slotIds = buildSlotIds(dateKey, start, end);
      const userName = fUser.value.trim().slice(0, 40);
      const department = fDept.value.trim().slice(0, 40);
      const title = (fTitle.value.trim() || (bookingType === 'executive' ? '*본부장님 사용*' : '')).slice(0, 80);
      const notes = fNotes.value.trim().slice(0, 300);
      const colorKey = fColor.value;

      try {
        if (!editingItem) {
          const checks = await Promise.all(slotIds.map(id => getDoc(doc(db, 'slotLocks', id))));
          if (checks.some(s => s.exists())) {
            conflictAlert.style.display = 'block';
            conflictAlert.textContent = '이미 다른 동료가 해당 시간대를 먼저 예약했습니다.';
            return;
          }
          const resId = 'res_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
          const batch = writeBatch(db);
          batch.set(doc(db, 'reservations', resId), {
            roomId: ROOM_ID,
            bookingType,
            date: dateKey,
            startMinutes: start,
            endMinutes: end,
            userName,
            department,
            title,
            notes,
            colorKey,
            slotIds,
            ownerId: currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          slotIds.forEach(id => {
            const p = id.split('_')[1];
            const slotMinutes = Number(p.slice(0, 2)) * 60 + Number(p.slice(2, 4));
            batch.set(doc(db, 'slotLocks', id), {
              roomId: ROOM_ID,
              reservationId: resId,
              date: dateKey,
              slotMinutes,
              ownerId: currentUser.uid,
              createdAt: serverTimestamp(),
            });
          });
          await batch.commit();
        } else {
          const oldIds = editingItem.slotIds;
          const scheduleSame = dateKey === editingItem.date && start === editingItem.startMinutes && end === editingItem.endMinutes;
          if (scheduleSame) {
            await updateDoc(doc(db, 'reservations', editingItem.id), {
              bookingType, userName, department, title, notes, colorKey, updatedAt: serverTimestamp(),
            });
          } else {
            const oldSet = new Set(oldIds);
            const newSet = new Set(slotIds);
            const removed = oldIds.filter(id => !newSet.has(id));
            const added = slotIds.filter(id => !oldSet.has(id));
            const checks = await Promise.all(added.map(id => getDoc(doc(db, 'slotLocks', id))));
            if (checks.some(s => s.exists())) {
              conflictAlert.style.display = 'block';
              conflictAlert.textContent = '변경하려는 시간대에 이미 다른 예약이 있습니다.';
              return;
            }
            const batch = writeBatch(db);
            removed.forEach(id => batch.delete(doc(db, 'slotLocks', id)));
            added.forEach(id => {
              const p = id.split('_')[1];
              const slotMinutes = Number(p.slice(0, 2)) * 60 + Number(p.slice(2, 4));
              batch.set(doc(db, 'slotLocks', id), {
                roomId: ROOM_ID,
                reservationId: editingItem.id,
                date: dateKey,
                slotMinutes,
                ownerId: currentUser.uid,
                createdAt: serverTimestamp(),
              });
            });
            batch.update(doc(db, 'reservations', editingItem.id), {
              bookingType, date: dateKey, startMinutes: start, endMinutes: end, slotIds,
              userName, department, title, notes, colorKey, updatedAt: serverTimestamp(),
            });
            await batch.commit();
          }
        }
        closeModal();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'reservations');
      } finally {
        btnSubmit.disabled = false;
      }
    });
  </script>
</body>
</html>
`;
}

export function generateStandaloneHtml(): string {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KT&G 14층 구매/품질 회의실 예약</title>
  <style>${SHARED_CSS}</style>
</head>
<body>
  <header>
    <div class="brand">
      ${LOGO_SVG}
      <span>14층 구매/품질 회의실 예약</span>
    </div>
    <nav>
      <button type="button" id="nav-week" class="active">주간 달력</button>
      <button type="button" id="nav-month">월간 달력</button>
    </nav>
    <button type="button" id="btn-new" class="btn-primary">+ 새 예약</button>
  </header>

  <main>
    <div class="toolbar">
      <div class="room-meta">
        <strong>본부장님실 (회의실 겸용)</strong>
        <span id="meta-summary" class="tabular"></span>
      </div>
      <div class="controls">
        <button type="button" id="btn-exec" class="btn-exec">*본부장님 사용* 등록</button>
        <button type="button" id="btn-prev" class="btn-secondary">이전</button>
        <button type="button" id="btn-today" class="btn-secondary">오늘</button>
        <button type="button" id="btn-next" class="btn-secondary">다음</button>
        <span id="period-label" class="tabular" style="font-weight:700;font-size:15px;margin:0 6px;"></span>
        <div class="segmented">
          <button type="button" id="seg-week" class="active">주간</button>
          <button type="button" id="seg-month">월간</button>
        </div>
      </div>
    </div>

    <div id="calendar-root" class="card"></div>
  </main>

  ${SHARED_MODAL_HTML}

  <script>
    (function () {
      const STORAGE_KEY = 'ktng_14f_room_reservations_v1';
      const DAY_START = 480;
      const DAY_END = 1200;
      const STEP = 30;
      const ROW_H = 36;
      const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

      let viewMode = 'week';
      let anchorDate = new Date();
      let editingId = null;
      let bookingType = 'meeting';

      function loadAll() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          return raw ? JSON.parse(raw) : [];
        } catch (e) {
          return [];
        }
      }
      function saveAll(list) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
      function pad2(n) { return String(n).padStart(2, '0'); }
      function fmtMin(m) { return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60); }
      function fmtDate(d) {
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
      }
      function addDays(d, n) {
        const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        x.setDate(x.getDate() + n);
        return x;
      }
      function getWeekDays(d) {
        const day = d.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        const mon = addDays(d, diff);
        return Array.from({ length: 7 }, (_, i) => addDays(mon, i));
      }
      function getMonthDays(d) {
        const first = new Date(d.getFullYear(), d.getMonth(), 1);
        const start = addDays(first, -first.getDay());
        return Array.from({ length: 42 }, (_, i) => addDays(start, i));
      }
      function findConflict(list, dateKey, start, end, excludeId) {
        return list.find(r =>
          r.id !== excludeId &&
          r.date === dateKey &&
          start < r.endMinutes &&
          end > r.startMinutes
        ) || null;
      }
      function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, s => ({
          '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[s]);
      }

      const root = document.getElementById('calendar-root');
      const periodLabel = document.getElementById('period-label');
      const metaSummary = document.getElementById('meta-summary');
      const backdrop = document.getElementById('modal-backdrop');
      const form = document.getElementById('booking-form');
      const fDate = document.getElementById('f-date');
      const fStart = document.getElementById('f-start');
      const fEnd = document.getElementById('f-end');
      const fUser = document.getElementById('f-user');
      const fDept = document.getElementById('f-dept');
      const fTitle = document.getElementById('f-title');
      const fNotes = document.getElementById('f-notes');
      const fColor = document.getElementById('f-color');
      const btnDelete = document.getElementById('btn-delete');
      const btnSubmit = document.getElementById('btn-submit');
      const conflictAlert = document.getElementById('conflict-alert');
      const daySummary = document.getElementById('day-summary');

      function setModalBookingType(nextType) {
        bookingType = nextType;
        const isExec = nextType === 'executive';
        document.getElementById('type-meeting').className = isExec ? '' : 'active-meeting';
        document.getElementById('type-exec').className = isExec ? 'active-exec' : '';
        document.getElementById('time-start-wrap').style.display = isExec ? 'none' : 'block';
        document.getElementById('time-end-wrap').style.display = isExec ? 'none' : 'block';
        document.getElementById('time-exec-wrap').style.display = isExec ? 'block' : 'none';
        document.getElementById('lbl-user').textContent = isExec ? '일정 등록자 *' : '예약자 이름 *';
        document.getElementById('lbl-title').textContent = isExec ? '표기 문구 *' : '회의 내용 *';
        if (isExec && !fTitle.value.trim()) {
          fTitle.value = '*본부장님 사용*';
          fColor.value = 'rose';
        } else if (!isExec && fTitle.value === '*본부장님 사용*') {
          fTitle.value = '';
          fColor.value = 'blue';
        }
        btnSubmit.textContent = editingId
          ? '수정 저장'
          : (isExec ? '*본부장님 사용* 등록' : '예약 완료하기');
        refreshModalValidation();
      }

      function populateTimeSelects(startVal, endVal) {
        fStart.innerHTML = '';
        for (let m = DAY_START; m < DAY_END; m += STEP) {
          const opt = document.createElement('option');
          opt.value = m;
          opt.textContent = fmtMin(m);
          fStart.appendChild(opt);
        }
        fStart.value = String(startVal);
        updateEndOptions(startVal, endVal);
      }

      function updateEndOptions(startVal, preferredEnd) {
        fEnd.innerHTML = '';
        for (let m = startVal + STEP; m <= DAY_END; m += STEP) {
          const opt = document.createElement('option');
          opt.value = m;
          opt.textContent = fmtMin(m);
          fEnd.appendChild(opt);
        }
        const safeEnd = preferredEnd > startVal ? Math.min(preferredEnd, DAY_END) : Math.min(startVal + 60, DAY_END);
        fEnd.value = String(safeEnd);
      }

      function refreshModalValidation() {
        const list = loadAll();
        const dateKey = fDate.value;
        const start = bookingType === 'executive' ? DAY_START : Number(fStart.value);
        const end = bookingType === 'executive' ? DAY_END : Number(fEnd.value);

        const dayBookings = list.filter(r => r.date === dateKey).sort((a, b) => a.startMinutes - b.startMinutes);
        if (dayBookings.length === 0) {
          daySummary.textContent = dateKey + ' 일정 현황: 아직 등록된 일정이 없습니다.';
        } else {
          daySummary.innerHTML = '<strong>' + dateKey + ' 기존 일정:</strong> ' +
            dayBookings.map(b =>
              (b.bookingType === 'executive' ? '전일정 ' : fmtMin(b.startMinutes) + '–' + fmtMin(b.endMinutes) + ' ') +
              escapeHtml(b.title) + '(' + escapeHtml(b.userName) + ')'
            ).join(' · ');
        }

        const conflict = findConflict(list, dateKey, start, end, editingId);
        if (conflict) {
          conflictAlert.style.display = 'block';
          conflictAlert.textContent = conflict.bookingType === 'executive'
            ? '중복 예약 불가: 해당 날짜는 ' + conflict.title + ' 전일정(등록: ' + conflict.userName + ')으로 지정되어 있습니다.'
            : '중복 예약 불가: ' + fmtMin(conflict.startMinutes) + '–' + fmtMin(conflict.endMinutes) +
              ' ' + conflict.userName + ' (' + conflict.title + ') 일정과 겹칩니다.';
          btnSubmit.disabled = true;
        } else {
          conflictAlert.style.display = 'none';
          btnSubmit.disabled = false;
        }
      }

      function openModal(opts) {
        editingId = opts.reservation ? opts.reservation.id : null;
        document.getElementById('modal-title').textContent = editingId ? '일정 수정' : '일정 등록하기';
        btnDelete.style.display = editingId ? 'inline-block' : 'none';

        if (opts.reservation) {
          const r = opts.reservation;
          fDate.value = r.date;
          populateTimeSelects(r.startMinutes, r.endMinutes);
          fUser.value = r.userName;
          fDept.value = r.department || '';
          fTitle.value = r.title;
          fNotes.value = r.notes || '';
          fColor.value = r.colorKey || 'blue';
          setModalBookingType(r.bookingType || 'meeting');
        } else {
          fDate.value = opts.dateKey || fmtDate(new Date());
          const s = opts.startMinutes || 540;
          populateTimeSelects(s, Math.min(s + 60, DAY_END));
          fUser.value = '';
          fDept.value = '';
          fTitle.value = '';
          fNotes.value = '';
          fColor.value = 'blue';
          setModalBookingType(opts.bookingType || 'meeting');
        }
        backdrop.classList.add('open');
      }

      function closeModal() {
        backdrop.classList.remove('open');
      }

      function setViewMode(mode) {
        viewMode = mode;
        document.getElementById('nav-week').classList.toggle('active', mode === 'week');
        document.getElementById('nav-month').classList.toggle('active', mode === 'month');
        document.getElementById('seg-week').classList.toggle('active', mode === 'week');
        document.getElementById('seg-month').classList.toggle('active', mode === 'month');
        render();
      }

      function render() {
        const list = loadAll();
        const todayKey = fmtDate(new Date());
        const todayCount = list.filter(r => r.date === todayKey).length;
        metaSummary.textContent = '운영 08:00–20:00 · 오늘 일정 ' + todayCount + '건 · 전체 ' + list.length + '건';

        if (viewMode === 'week') {
          const days = getWeekDays(anchorDate);
          const first = days[0];
          const last = days[6];
          periodLabel.textContent =
            first.getFullYear() + '.' + pad2(first.getMonth() + 1) + '.' + pad2(first.getDate()) +
            ' – ' + pad2(last.getMonth() + 1) + '.' + pad2(last.getDate());

          let html = '<div class="week-scroll"><div style="min-width:820px;">';
          html += '<div class="week-grid-head"><div>시간</div>';
          days.forEach(d => {
            const k = fmtDate(d);
            const hasExec = list.some(r => r.date === k && r.bookingType === 'executive');
            const cls = hasExec ? 'exec-day' : (k === todayKey ? 'today' : '');
            html += '<div class="tabular ' + cls + '">' +
              WEEKDAYS[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate() +
              (hasExec ? ' · 전일정' : '') + '</div>';
          });
          html += '</div><div class="week-body"><div class="time-col">';
          for (let m = DAY_START; m < DAY_END; m += STEP) {
            const isHour = m % 60 === 0;
            html += '<div class="time-cell ' + (isHour ? 'hour' : '') + '">' +
              (isHour ? '<span class="time-label">' + fmtMin(m) + '</span>' : '') + '</div>';
          }
          html += '</div>';

          days.forEach(d => {
            const k = fmtDate(d);
            const dayItems = list.filter(r => r.date === k);
            html += '<div class="day-col ' + (k === todayKey ? 'today' : '') + '">';
            for (let m = DAY_START; m < DAY_END; m += STEP) {
              const isHour = m % 60 === 0;
              html += '<button type="button" class="slot-btn ' + (isHour ? 'hour' : '') +
                '" data-date="' + k + '" data-min="' + m + '"><span>+ ' + fmtMin(m) + '</span></button>';
            }
            dayItems.forEach(r => {
              const top = ((r.startMinutes - DAY_START) / STEP) * ROW_H + 2;
              const height = Math.max(((r.endMinutes - r.startMinutes) / STEP) * ROW_H - 4, ROW_H - 4);
              const isExec = r.bookingType === 'executive';
              html += '<button type="button" class="res-block c-' + (r.colorKey || 'blue') +
                '" data-res-id="' + r.id + '" style="top:' + top + 'px;height:' + height + 'px;">' +
                '<div class="res-time">' + (isExec ? '전일정 (08:00–20:00)' : fmtMin(r.startMinutes) + '–' + fmtMin(r.endMinutes)) + '</div>' +
                '<div class="res-user">' + (isExec ? escapeHtml(r.title) : escapeHtml(r.userName)) + '</div>' +
                '<div class="res-title">' + (isExec ? '등록: ' + escapeHtml(r.userName) : escapeHtml(r.title)) + '</div>' +
                '</button>';
            });
            html += '</div>';
          });
          html += '</div></div></div>';
          root.innerHTML = html;

          root.querySelectorAll('.slot-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              openModal({ dateKey: btn.dataset.date, startMinutes: Number(btn.dataset.min) });
            });
          });
          root.querySelectorAll('.res-block').forEach(btn => {
            btn.addEventListener('click', () => {
              const found = list.find(x => x.id === btn.dataset.resId);
              if (found) openModal({ reservation: found });
            });
          });
        } else {
          periodLabel.textContent = anchorDate.getFullYear() + '년 ' + (anchorDate.getMonth() + 1) + '월';
          const days = getMonthDays(anchorDate);
          const mIdx = anchorDate.getMonth();
          let html = '<div class="month-head">';
          WEEKDAYS.forEach(w => { html += '<div>' + w + '</div>'; });
          html += '</div><div class="month-grid">';
          days.forEach(d => {
            const k = fmtDate(d);
            const items = list.filter(r => r.date === k).sort((a, b) => a.startMinutes - b.startMinutes);
            const hasExec = items.some(r => r.bookingType === 'executive');
            const cls = hasExec ? 'exec-day' : (k === todayKey ? 'today' : (d.getMonth() !== mIdx ? 'other' : ''));
            html += '<div class="month-cell ' + cls + '" data-date="' + k + '">';
            html += '<div class="tabular" style="font-size:12px;font-weight:700;">' + d.getDate() + '</div>';
            items.slice(0, 3).forEach(r => {
              const isExec = r.bookingType === 'executive';
              html += '<button type="button" class="month-chip c-' + (r.colorKey || 'blue') +
                '" data-res-id="' + r.id + '">' +
                (isExec ? '전일정 ' + escapeHtml(r.title) : fmtMin(r.startMinutes) + ' ' + escapeHtml(r.userName) + ' · ' + escapeHtml(r.title)) +
                '</button>';
            });
            if (items.length > 3) {
              html += '<div style="font-size:11px;color:#64748b;">+ ' + (items.length - 3) + '건 더보기</div>';
            }
            html += '</div>';
          });
          html += '</div>';
          root.innerHTML = html;

          root.querySelectorAll('.month-cell').forEach(cell => {
            cell.addEventListener('click', () => {
              openModal({ dateKey: cell.dataset.date, startMinutes: 540 });
            });
          });
          root.querySelectorAll('.month-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
              e.stopPropagation();
              const found = list.find(x => x.id === chip.dataset.resId);
              if (found) openModal({ reservation: found });
            });
          });
        }
      }

      document.getElementById('nav-week').addEventListener('click', () => setViewMode('week'));
      document.getElementById('nav-month').addEventListener('click', () => setViewMode('month'));
      document.getElementById('seg-week').addEventListener('click', () => setViewMode('week'));
      document.getElementById('seg-month').addEventListener('click', () => setViewMode('month'));

      document.getElementById('type-meeting').addEventListener('click', () => setModalBookingType('meeting'));
      document.getElementById('type-exec').addEventListener('click', () => setModalBookingType('executive'));

      document.getElementById('btn-prev').addEventListener('click', () => {
        if (viewMode === 'week') anchorDate = addDays(anchorDate, -7);
        else anchorDate = new Date(anchorDate.getFullYear(), anchorDate.getMonth() - 1, 1);
        render();
      });
      document.getElementById('btn-next').addEventListener('click', () => {
        if (viewMode === 'week') anchorDate = addDays(anchorDate, 7);
        else anchorDate = new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 1);
        render();
      });
      document.getElementById('btn-today').addEventListener('click', () => {
        anchorDate = new Date();
        render();
      });

      document.getElementById('btn-new').addEventListener('click', () => openModal({ dateKey: fmtDate(new Date()), startMinutes: 540, bookingType: 'meeting' }));
      document.getElementById('btn-exec').addEventListener('click', () => openModal({ dateKey: fmtDate(new Date()), startMinutes: DAY_START, bookingType: 'executive' }));
      document.getElementById('btn-close-modal').addEventListener('click', closeModal);
      document.getElementById('btn-cancel').addEventListener('click', closeModal);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });

      fDate.addEventListener('change', refreshModalValidation);
      fStart.addEventListener('change', () => {
        updateEndOptions(Number(fStart.value), Number(fEnd.value));
        refreshModalValidation();
      });
      fEnd.addEventListener('change', refreshModalValidation);

      btnDelete.addEventListener('click', () => {
        if (!editingId) return;
        const list = loadAll().filter(r => r.id !== editingId);
        saveAll(list);
        closeModal();
        render();
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const list = loadAll();
        const dateKey = fDate.value;
        const start = bookingType === 'executive' ? DAY_START : Number(fStart.value);
        const end = bookingType === 'executive' ? DAY_END : Number(fEnd.value);
        if (findConflict(list, dateKey, start, end, editingId)) {
          refreshModalValidation();
          return;
        }
        const entry = {
          id: editingId || ('res_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
          bookingType: bookingType,
          date: dateKey,
          startMinutes: start,
          endMinutes: end,
          userName: fUser.value.trim(),
          department: fDept.value.trim(),
          title: fTitle.value.trim() || (bookingType === 'executive' ? '*본부장님 사용*' : ''),
          notes: fNotes.value.trim(),
          colorKey: fColor.value
        };
        const nextList = editingId
          ? list.map(r => r.id === editingId ? entry : r)
          : [...list, entry];
        saveAll(nextList);
        closeModal();
        render();
      });

      render();
    })();
  </script>
</body>
</html>
`;
}
