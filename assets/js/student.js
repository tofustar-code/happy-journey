// 학생 로그인 : 가입한 학생만 활동 화면을 열 수 있게 하고, 여권 기록을 서버에 쌓습니다.
// 핀번호는 구글 Apps Script 서버가 확인하며, 이 파일과 학생 기기에는 핀번호가 남지 않습니다.
// 각 화면의 <head>에서 불러옵니다. 가입 화면(join)은 data-page="join", 로그인하지 않아도 되는 화면(보호자·교직원 입구, 상담 신청)은 data-page="open"을 붙입니다.
(() => {
  "use strict";
  AbortSignal.timeout ??= ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; }; // 몇 해 지난 휴대폰
  // 글꼴 : 화면을 막지 않으면서 가장 먼저 받기 시작해, 글자가 나중에 바뀌는 일을 줄임
  document.head.append(Object.assign(document.createElement("link"), { rel: "preconnect", href: "https://cdn.jsdelivr.net", crossOrigin: "" }),
    Object.assign(document.createElement("link"), { id: "journeyFont", rel: "stylesheet", href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css", media: "print", onload() { this.media = "all"; } }));
  const script = document.currentScript, VER = new URL(script.src).search, BASE = new URL("../../", script.src).href, JOIN = script.dataset.page === "join", OPEN = script.dataset.page === "open";
  const ME = "happy_journey_student", SYNC = "happy_journey_sync", DATA = "happy_journey_v1", PHOTO = "happy_journey_photo", LAST = "happy_journey_last";
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const drop = k => { try { localStorage.removeItem(k); } catch { /* 저장소 차단 */ } };
  // 로그인 : ‘이 기기에 저장’을 고르면 localStorage(다음에도 자동 로그인), 고르지 않으면 sessionStorage(창을 닫으면 끝)에 둠
  const tab = { get: () => { try { return JSON.parse(sessionStorage.getItem(ME)); } catch { return null; } }, drop: () => { try { sessionStorage.removeItem(ME); } catch { /* 저장소 차단 */ } } };
  const signed = () => [tab.get(), get(ME)].find(m => m && m.token && m.id) || null;
  const kept = () => !tab.get();
  function keepMe(keep = kept()) {
    if (keep) { tab.drop(); return put(ME, me); }
    drop(ME);
    try { sessionStorage.setItem(ME, JSON.stringify(me)); return true; } catch { return false; }
  }
  const teacher = () => { try { return Boolean(sessionStorage.getItem("counseling-admin")); } catch { return false; } };

  const adminKey = () => { try { return sessionStorage.getItem("counseling-admin") || undefined; } catch { return undefined; } };

  // ---------- 학년 단계 : 1~3 중학교, 4~6 고등학교, 7~10 대학교, 11부터 직업인 1년차 (해마다 2월 1일에 서버가 올려 줌) ----------
  // 고등학교를 졸업하고 바로 직업인이 되는 사람은 여권 기록에 way: "work"를 남기고, 대학교 단계(7~10)가 되면 직업인 단계로 옮김
  const stage = n => (n = +n) <= 3 ? `중학교 ${n}학년` : n <= 6 ? `고등학교 ${n - 3}학년` : n <= 10 ? `대학교 ${n - 6}학년` : `직업인 ${n - 10}년차`;
  const who = t => String(t ?? "").replace(/^성인 (?=\d+년차)/, "직업인 "); // 소식마을의 예전 글에 남은 이름
  const UP_MONTH = 2; // 새 학년이 시작하는 달. 바꾸면 Code.gs의 UP_MONTH도 같은 값으로 고침
  const schoolYear = () => { const d = new Date(); return d.getFullYear() - (d.getMonth() + 1 < UP_MONTH ? 1 : 0); };
  const now = () => { const d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString(); return `${d.slice(0, 10)} ${d.slice(11, 16)}`; }; // 예: 2027-04-01 19:00
  // 화면에 적는 소속. 새 학년이 되어 아직 반을 고치지 않았으면 학년만 적음
  const seatText = () => !me ? "" : +me.grade > 3 ? `${stage(me.grade)}${me.grad_year ? ` · ${me.grad_year}년 졸업` : ""}` : me.fresh === false ? stage(me.grade) : `${me.grade}학년 ${me.class_no}반 ${me.student_no}번`;

  // 두부쌤 수업 모드 : 공용 컴퓨터에서 학생 화면을 보여 주기만 하는 로그인. 이 창에만 남고 세 시간 뒤 끝남 (lesson/index.html)
  const LESSON = "happy_journey_lesson";
  const lesson = () => { try { const v = JSON.parse(sessionStorage.getItem(LESSON)); return v && v.until > Date.now() ? v.key : ""; } catch { return ""; } };
  function setLesson(v) {
    try {
      if (v) return sessionStorage.setItem(LESSON, JSON.stringify(v));
      Object.keys(sessionStorage).filter(k => k.startsWith(LESSON)).forEach(k => sessionStorage.removeItem(k));
      ["dubu_student_session_v1", "dubu_visited_steps_v1"].forEach(drop); // 모둠 활동에서 고른 모둠
    } catch { /* 저장소 차단 */ }
  }
  if (lesson()) document.documentElement.classList.add("lesson");
  if (!teacher()) document.documentElement.classList.add("no-teacher"); // 선생님으로 로그인하지 않은 창에서는 관리 단추를 감춤 (권한은 서버가 따로 확인함)

  let me = lesson() && !JOIN ? null : signed(); // 수업 모드에서는 이 기기에 남은 학생 로그인을 쓰지 않음
  const NEWS = "happy_journey_town_list"; // 소식마을에서 마지막으로 본 글 (편지는 넣지 않음)
  const wipe = id => [`${DATA}:${id}`, `${PHOTO}:${id}`, `${LAST}:${id}`, `${NEWS}:${id}`, `happy_journey_up:${id}`].forEach(drop); // 이 기기에 남은 여권 기록, 사진, 마지막으로 연 활동, 소식 목록
  // 활동을 하며 이 기기에 남은 것 : 모둠 로그인, 포스터 제목, 전시관에서 하트를 누른 표시
  const sweep = () => { ["happy_journey_town", "happy_journey_poster", "dubu_student_session_v1", "dubu_visited_steps_v1", "dream_liked_once_v3", "dream_voter_uid_v1"].forEach(drop); try { Object.keys(localStorage).filter(k => k.startsWith("dubu_step5_title_")).forEach(drop); } catch { /* 저장소 차단 */ } };
  const dataKey = () => me ? `${DATA}:${me.id}` : DATA;

  // ---------- 문 지키기 ----------
  function toJoin(why) {
    document.documentElement.style.visibility = "hidden";
    const q = new URLSearchParams({ next: location.href.startsWith(BASE) ? location.href.slice(BASE.length) : "" });
    if (why) q.set("why", why);
    location.replace(`${BASE}join/index.html?${q}`);
  }
  const blocked = !JOIN && !OPEN && !me && !teacher() && !lesson();
  if (blocked) toJoin();
  // 로그아웃한 뒤 ‘뒤로’를 눌렀을 때 예전 화면이 보이지 않게 함
  if (!JOIN) addEventListener("pageshow", e => { if (!e.persisted) return; if (!OPEN && !signed() && !teacher() && !lesson()) toJoin(); else if (me && signed()?.id !== me.id) location.reload(); });
  // 다른 탭에서 로그아웃하면 이 탭도 함께 닫음. 열어 둔 탭에 이전 학생의 기록이 남거나 다시 저장되지 않게 함
  addEventListener("storage", e => { if (!me || !kept() || e.key !== ME || signed()?.id === me.id) return; me = null; if (JOIN || OPEN) location.reload(); else toJoin(); });

  // ---------- 서버 ----------
  const MSG = {
    WRONG_LOGIN: "적은 내용과 핀번호를 다시 확인해 주세요. 학년은 2월 1일에 하나 올라가요. 새 반을 저장했다면 새 반과 번호를, 아직이면 지난 학년의 반과 번호를 적어요.",
    SAME_NAME: "이름과 핀번호가 같은 친구가 있어요. 전에 쓰던(졸업생은 중3 때) 반과 번호를 적어 주세요.",
    SEAT_TAKEN: "그 반과 번호를 쓰는 친구가 이미 있어요. 다시 확인하고, 맞다면 두부쌤께 말씀드려 주세요.",
    NO_CONTACT: "전화번호와 이메일은 적을 수 없어요. 지우고 다시 보내 주세요.",
    TOO_MANY_POSTS: "하루에 열 개까지 쓸 수 있어요. 내일 또 만나요.",
    GONE: "지워졌거나 볼 수 없는 글이에요. 화면을 새로 열어 주세요.",
    TEMP_OVER: "안내장의 임시 핀번호를 쓸 수 있는 날이 지났어요. 두부쌤께 새 번호를 받아 주세요.",
    SAME_TEMP: "안내장의 임시 핀번호와 다른 번호로 정해 주세요.",
    LESSON_OFF: "아직 수업용 번호를 정하지 않았어요. 관리자 페이지의 회원 관리 → 교직원에서 먼저 정해 주세요.",
    WORK_SAME: "이미 등록된 전자책 링크예요. 내 작품이 맞는지 링크를 다시 확인해 주세요.",
    WORK_DAILY: "작품은 하루에 다섯 편까지 낼 수 있어요. 내일 또 내 주세요.",
    WORKS_FULL: "전시관이 가득 찼어요. 두부쌤께 말씀드려 주세요.",
    STUDENT_ONLY: "학생으로 로그인한 기기에서 할 수 있어요.",
    AUTH_REQUIRED: "로그인 시간이 지났어요. 다시 로그인해 주세요.",
    WRONG_PIN: "지금 쓰는 핀번호가 맞지 않아요.",
    WEAK_PIN: "핀번호는 0000이 아닌 숫자 네 자리로 정해 주세요.",
    TOO_MANY_ATTEMPTS: "여러 번 틀려서 잠시 막혔어요. 5분 뒤에 다시 해 주세요.",
    ALREADY_JOINED: "이미 가입된 번호예요. ‘로그인’으로 들어가거나 두부쌤께 말씀드려 주세요.",
    JOIN_CLOSED: "지금은 가입을 받지 않아요. 두부쌤께 말씀드려 주세요.",
    STUDENTS_FULL: "가입할 수 있는 인원이 모두 찼어요. 두부쌤께 말씀드려 주세요.",
    CONSENT_REQUIRED: "개인정보 안내를 읽고 동의해 주세요.",
    CHECK_INPUT: "빠진 칸이나 잘못 적은 칸이 없는지 다시 확인해 주세요.",
    TOO_BIG: "여권이 가득 찼어요. 두부쌤께 말씀드려 주세요.",
    INVALID_INPUT: "학생 가입 기능을 준비하고 있어요. 두부쌤께 말씀드려 주세요.",
    SETUP_REQUIRED: "학생 가입 기능을 준비하고 있어요. 두부쌤께 말씀드려 주세요.",
    BUSY: "접속이 몰리고 있어요. 잠시 뒤 다시 해 주세요.",
    NETWORK: "서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요."
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let config;
  const server = () => config ||= window.APP_CONFIG ? Promise.resolve() : new Promise((ok, no) => {
    document.head.append(Object.assign(document.createElement("script"), { src: BASE + "counsel/booking/js/config.js" + VER, onload: ok, onerror: () => { config = null; no(); } }));
  });
  // 여러 번 보내도 결과가 같은 요청은 연결이 끊기면 다시 보냄 (한 반이 한꺼번에 접속하면 구글 서버가 일부를 거절할 수 있음)
  const SAFE = new Set(["student/join", "student/login", "student/me", "student/save", "town", "vote", "vote/photos", "town/write", "season", "vote/join", "vote/cast", "agency", "jin", "jin/week", "dubu", "jin/solve", "jin/add", "guest", "works", "works/add", "works/like"]);
  async function call(action, body, again = 3) {
    let data;
    const began = Date.now();
    try {
      await server();
      const text = JSON.stringify({ action, body, admin: me ? undefined : adminKey(), lesson: me ? undefined : lesson() || undefined });
      const res = await fetch(window.APP_CONFIG.SERVER_URL, {
        method: "POST", body: text, keepalive: document.hidden && text.length < 20000, headers: { "Content-Type": "text/plain;charset=utf-8" },
        credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(60000)
      });
      data = await res.json();
    } catch { data = { error: "NETWORK" }; }
    if (again && (data.error === "BUSY" || (data.error === "NETWORK" && SAFE.has(action) && Date.now() - began < 20000 && navigator.onLine !== false))) { await wait((1200 + Math.random() * 2800) * (4 - again)); return call(action, body, again - 1); }
    if (data.error) throw Object.assign(new Error(MSG[data.error] || "잠시 문제가 생겼어요. 조금 뒤에 다시 해 주세요."), { code: data.error });
    return data;
  }

  // ---------- 도장팡팡 : 활동한 날 하루에 하나씩 찍는 출석도장 (stamp/index.html) ----------
  // 여권 기록의 attend = { r: 몇 번째 판, days: [찍은 날], last: 마지막으로 찍은 날, prev: { r, d: 제출일, days } 바로 앞에 완성한 판 }
  // 찍는 때 : ① 활동 기록이나 여권 도장이 남을 때(journey.js) ② 게임 점수, 투표, 작품, 소식마을 글을 보냈을 때 ③ 설문지를 열 때 ④ 활동 화면에서 1분 넘게 직접 활동했을 때
  const FULL = 30;
  const board = () => { const v = get(dataKey())?.attend; return { r: 1, last: "", ...v, days: [...(v?.days || [])] }; };
  // 두 기기의 판 합치기 : 새 판을 시작한 쪽이 먼저. 같은 판이면 찍은 날을 모두 모음
  function joinBoards(a, b) {
    if ((a.r || 1) !== (b.r || 1)) return (a.r || 1) > (b.r || 1) ? a : b;
    return { ...b, ...a, days: [...new Set([...(a.days || []), ...(b.days || [])])].sort().slice(0, FULL), last: [a.last || "", b.last || ""].sort()[1] };
  }
  // 오늘 날짜(한국) : 기기의 날짜를 바꿔 미리 찍지 못하게 사이트가 알려 준 시각으로 셈. 연결이 안 되면 기기의 날짜를 씀
  let gap;
  const clock = () => gap ||= fetch(BASE + "manifest.webmanifest?t=" + Date.now(), { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(6000) })
    .then(r => { const t = Date.parse(r.headers.get("date")); return t ? t - Date.now() : 0; }).catch(() => { gap = null; return 0; });
  const todayOf = async () => { const off = await clock(); return new Date(Date.now() + off + 9 * 3600000).toISOString().slice(0, 10); };
  const putBoard = v => { const ok = put(dataKey(), { ...get(dataKey()), attend: v }); if (ok) { touch(); tellPage(); } return ok; };
  // 즐길 거리(fun.js)가 쓰는 작은 기록 : fun = { m: 미션을 마지막으로 마친 날, mn: 마친 미션 수, c: 포춘쿠키를 마지막으로 연 날, g: 열어 본 선물 수, s: [모은 계절 도장] }
  const fun = () => get(dataKey())?.fun || {};
  const putFun = patch => { if (!me) return false; const ok = put(dataKey(), { ...get(dataKey()), fun: { ...fun(), ...patch } }); if (ok) { touch(); tellPage(); } return ok; };
  function joinFun(a, b) {
    const late = k => [a[k] || "", b[k] || ""].sort()[1], most = k => Math.max(a[k] || 0, b[k] || 0);
    return { ...b, ...a, m: late("m"), mn: most("mn"), c: late("c"), g: most("g"), s: [...new Set([...(b.s || []), ...(a.s || [])])].sort() };
  }
  // 오늘의 3분 미션 : 처음 화면이나 미션 화면에서 본 미션을 이 창에 적어 두고, 그 활동을 하면 마친 것으로 봄
  const GOAL = "happy_journey_mission", hereIs = () => decodeURI(location.href.split(/[?#]/)[0]).slice(BASE.length);
  const goal = v => { try { if (v) sessionStorage.setItem(GOAL, JSON.stringify(v)); return JSON.parse(sessionStorage.getItem(GOAL)); } catch { return null; } };
  function missionDone(t) { const g = goal(); return Boolean(g && g.d === t && g.p === hereIs() && fun().m !== t && putFun({ m: t, mn: (fun().mn || 0) + 1 })); }
  let taps = 0, stamping = null;
  function attend() {
    if (!me || !taps) return Promise.resolve(false); // 화면이 열리며 저절로 남는 기록은 세지 않음
    return stamping ||= (async () => {
      const t = await todayOf(), b = me && board();
      if (!b) return false;
      const did = missionDone(t);
      if (b.days.length >= FULL || b.last === t || b.days.includes(t)) { if (did) cheer("오늘의 3분 미션 성공! 참 잘했어요."); return false; }
      if (!putBoard({ ...b, days: [...b.days, t].sort(), last: t })) return false;
      const n = b.days.length + 1;
      cheer(n >= FULL ? "도장 30개를 모두 모았어요! 도장팡팡에서 완성판을 받아요." : `${did ? "미션 성공! " : ""}${+t.slice(5, 7)}월 ${+t.slice(8)}일 출석도장 쾅! ${n}/${FULL} · ${n === 10 || n === 20 ? "도장팡팡에 깜짝 선물이 왔어요!" : "포춘쿠키가 도착했어요"}`, n % 10 === 0);
      return true;
    })().catch(() => false).finally(() => { stamping = null; });
  }
  // 완성한 판을 그림으로 받은 뒤 새 판 시작. 그림을 잃어버렸을 때 다시 받도록 바로 앞 판만 남겨 둠
  function newBoard(d) { const b = board(); return b.days.length >= FULL && putBoard({ r: b.r + 1, days: [], last: b.last, prev: { r: b.r, d, days: b.days } }); }
  // 도장을 찍었다고 잠깐 알려 줌. 게임을 막지 않도록 눌리지 않게 둠
  function cheer(text, long) {
    const box = document.createElement("div"), img = new Image(), say = document.createElement("span");
    box.setAttribute("role", "status"); img.src = BASE + "assets/img/cheer.webp"; img.alt = "";
    box.style.cssText = "position:fixed;z-index:1000;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:10px;box-sizing:border-box;width:max-content;max-width:92vw;padding:8px 20px 8px 10px;border:3px solid #ff9dba;border-radius:99px;background:#fff5f8;color:#8b2350;box-shadow:0 12px 26px -12px #98275a99;font:700 16px/1.4 'Pretendard Variable',Pretendard,'Malgun Gothic',sans-serif;word-break:keep-all;pointer-events:none";
    img.style.cssText = "flex:none;width:46px;height:46px;border-radius:50%;background:#ffe07a;object-fit:contain";
    say.textContent = text;
    box.append(img, say); document.body.append(box); setTimeout(() => box.remove(), long ? 6500 : 4200);
  }
  // 도장을 따로 주지 않는 활동(미니 게임 등)은 화면에서 직접 활동한 시간으로 셈. 목록 화면과 순위 화면, 상담 예약 화면은 뺌
  const DOING = /^(class\/.+|game\/.+|activity\/.+|survey\/.+)$/, LOOKING = /^[a-z]+\/(index\.html)?$|(hall|board|mbti-school|teacher)\.html$/;
  function watchDoing() {
    const here = hereIs(), doing = DOING.test(here) && !LOOKING.test(here);
    let at = 0, sec = 0;
    const tap = e => { if (!e.isTrusted) return; taps++; at = Date.now(); if (taps === 1 && board().days.length < FULL) clock(); };
    ["pointerdown", "keydown"].forEach(k => addEventListener(k, tap, { capture: true, passive: true }));
    addEventListener("click", e => { if (e.target.closest?.('a[href^="https://docs.google.com/forms/"]')) attend(); });
    if (doing) { const timer = setInterval(() => { if (!document.hidden && Date.now() - at < 30000) sec += 5; if (sec >= 60 && taps >= 5) { clearInterval(timer); attend(); } }, 5000); }
  }
  // 서버에 보낸 것 가운데 활동으로 치는 것
  const DID = new Set(["mini/add", "dojang/add", "jin/add", "jin/solve", "vote/join", "vote/cast", "works/add", "town/write"]);
  const did = (action, r) => { if (DID.has(action)) attend(); return r; };

  // ---------- 여권 기록 맞추기 ----------
  // 이 기기에서 쓴 기록과 서버 기록을 잃지 않게 합칩니다. (a: 이 기기, b: 서버)
  function merge(a, b) {
    const byDate = (x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0;
    const stamps = { ...b.stamps };
    for (const [k, d] of Object.entries(a.stamps || {})) if (!stamps[k] || d < stamps[k]) stamps[k] = d;
    const posts = new Map([...(b.posts || []), ...(a.posts || [])].map(p => [p.q, p]));
    const log = new Map([...(b.log || []), ...(a.log || [])].map(l => [l.k, l]));
    const results = { ...b.results };
    for (const [k, r] of Object.entries(a.results || {})) if (!results[k] || r.d >= results[k].d) results[k] = r;
    const talks = new Map([...(b.talks || []), ...(a.talks || [])].map(t => [t.k, t])), memos = new Map((b.memos || []).map(m => [m.k, m]));
    for (const m of a.memos || []) if (!memos.has(m.k) || (m.u || 0) >= (memos.get(m.k).u || 0)) memos.set(m.k, m);
    const award = [a.award, b.award].filter(Boolean).sort()[0];
    const newer = k => { const l = [a[k], b[k]].filter(Boolean).sort((x, y) => (y.u || 0) - (x.u || 0)); return l[0] ? { [k]: l[0] } : {}; }; // 로드맵과 비교 저울은 나중에 고친 것을 남김
    const attend = a.attend && b.attend ? joinBoards(a.attend, b.attend) : a.attend || b.attend;
    const play = a.fun || b.fun ? { fun: joinFun(a.fun || {}, b.fun || {}) } : {};
    const capsules = new Map([...(b.capsules || []), ...(a.capsules || [])].map(c => [c.y, c]));
    return {
      ...b, ...a, stamps, results, ready: { ...a.ready, ...b.ready }, ...(award ? { award } : {}), ...newer("roadmap"), ...newer("compare"), ...(attend ? { attend } : {}), ...play,
      talks: [...talks.values()].sort(byDate), memos: [...memos.values()].sort(byDate).slice(-5),
      cards: [...new Set([...(b.cards || []), ...(a.cards || [])])],
      capsules: [...capsules.values()].sort((x, y) => x.y - y.y),
      posts: [...posts.values()].sort((x, y) => x.q - y.q),
      log: [...log.values()].sort(byDate).slice(-150)
    };
  }
  const state = () => { const s = get(SYNC); return s && me && s.id === me.id ? s : { rev: 0, dirty: false, t: 0 }; };
  const mark = patch => put(SYNC, { ...state(), ...patch, id: me.id });
  const tellPage = () => dispatchEvent(new Event("journey:data"));
  const raw = () => { try { return localStorage.getItem(dataKey()) || "{}"; } catch { return "{}"; } };

  let timer = 0, running = null;
  const later = ms => { clearTimeout(timer); timer = setTimeout(() => { push().catch(() => {}); }, ms); };
  function touch() { if (me) { mark({ dirty: true }); later(1500 + Math.random() * 2500); } }
  function push() { return running ||= send().finally(() => { running = null; if (me && state().dirty) later(15000 + Math.random() * 15000); }); }
  async function send() {
    try {
      for (let i = 0; i < 4 && me && state().dirty; i++) {
        const sent = raw(), r = await call("student/save", { token: me.token, data: JSON.parse(sent), rev: state().rev });
        if (r.conflict) { put(dataKey(), merge(JSON.parse(raw()), r.data || {})); mark({ rev: r.rev }); tellPage(); }
        else mark({ rev: r.rev, dirty: raw() !== sent, t: Date.now() });
      }
    } catch (e) {
      if (e.code === "AUTH_REQUIRED") expire();
      // 기록이 한 사람의 저장 칸보다 길어지면 오래된 활동 기록부터 줄여 다시 저장 (도장, 글, 카드는 그대로)
      const d = get(dataKey());
      if (e.code === "TOO_BIG" && d?.log?.length > 20) { put(dataKey(), { ...d, log: d.log.slice(-Math.floor(d.log.length / 2)) }); tellPage(); }
      throw e;
    }
  }
  async function pull() {
    if (!me) return;
    if (state().dirty) return push();
    try {
      const r = await call("student/me", { token: me.token, rev: state().rev });
      me = { ...me, ...r.profile }; keepMe();
      if (r.data) put(dataKey(), state().dirty ? merge(JSON.parse(raw()), r.data) : r.data);
      mark({ rev: r.rev, t: Date.now() });
      tellPage();
      toWork();
    } catch (e) { if (e.code === "AUTH_REQUIRED") expire(); throw e; }
  }
  // 바로 직업인이 되기로 한 졸업생 : 대1이 될 차례에 직업인 1년차로
  function toWork() {
    const n = +me?.grade;
    if (n > 6 && n < 11 && get(dataKey())?.way === "work") setProfile({ grade: String(n + 4) }).catch(() => {});
  }
  // 본인이 학년(재학생은 반과 번호까지)을 고침
  async function setProfile(v) { const r = await call("student/profile", { ...v, token: me.token }); me = { ...me, ...r.profile }; keepMe(); tellPage(); }
  function expire() { drop(ME); tab.drop(); me = null; if (!JOIN && !OPEN) toJoin("again"); }

  // ---------- 가입과 로그인 ----------
  // 새 핀번호까지 정해야 이 기기에 로그인이 남습니다.
  function enter(r, keep) {
    if (r.needPin) return { needPin: true, token: r.token, name: r.profile.name };
    const old = get(`${DATA}:${r.profile.id}`), waiting = get(SYNC);
    setLesson(null);
    me = { ...r.profile, token: r.token };
    if (!keepMe(keep)) { me = null; throw new Error("이 기기는 로그인을 저장할 수 없어요. 시크릿 창이 아닌지 확인해 주세요."); }
    if (waiting?.once && waiting.id !== me.id && !waiting.dirty) { wipe(waiting.id); sweep(); }
    const unsent = old && waiting?.id === me.id && waiting.dirty; // 보내지 못하고 남은 기록이 있으면 합침
    put(dataKey(), unsent ? merge(old, r.data || {}) : r.data || {});
    put(SYNC, { id: me.id, rev: r.rev || 0, dirty: Boolean(unsent), t: Date.now(), once: !kept() });
    return { needPin: false, name: me.name };
  }
  // 가입하기 전에 이 기기에 모아 둔 여권 (가입 기능이 생기기 전의 기록)
  const early = () => { const d = get(DATA); return d && (Object.keys(d.stamps || {}).length || d.posts?.length || d.cards?.length) ? d : null; };
  function takeEarly() {
    const { name, ...d } = early() || {};
    put(dataKey(), merge(JSON.parse(raw()), d)); mark({ dirty: true }); drop(DATA);
    return push().catch(() => {});
  }
  async function logout(force) {
    if (me && state().dirty && !force) { try { await push(); } catch { /* 아래에서 확인 */ } if (me && state().dirty) return false; }
    if (me) wipe(me.id);
    // 함께 쓰는 태블릿에서 다음 학생에게 모둠 로그인이 넘어가지 않게 함께 지움
    [SYNC, ME].forEach(drop); sweep();
    tab.drop();
    try { ["happy_journey_bag", GOAL, "happy_journey_fun"].forEach(k => sessionStorage.removeItem(k)); } catch { /* 저장이 막힌 기기 */ } // 상담 가방
    me = null;
    return true;
  }

  window.Student = {
    get me() { return me; }, get teacher() { return teacher(); }, get guest() { return !me && !teacher() && !lesson(); }, get lesson() { return Boolean(!me && lesson()); }, setLesson, // guest : 보호자, 교직원처럼 로그인하지 않은 사람
    get dataKey() { return dataKey(); }, get waiting() { return state().dirty; },
    BASE, stage, who, schoolYear, UP_MONTH, now, seatText, get grad() { return Boolean(me) && +me.grade > 3; },
    touch, push, pull, logout, early, takeEarly, setProfile,
    // 여권 사진 : 이 기기에만 저장. 로그아웃하면 함께 지움
    get photo() { return me && get(`${PHOTO}:${me.id}`) || ""; },
    setPhoto: v => { const k = `${PHOTO}:${me.id}`; return v ? put(k, v) : (drop(k), true); },
    // 소식마을에서 마지막으로 본 글 : 다음에 열 때 기다리지 않고 먼저 보여 줌. 로그아웃하면 함께 지움
    get newsList() { return me && get(`${NEWS}:${me.id}`) || null; }, keepNews: v => me && put(`${NEWS}:${me.id}`, v),
    // 마지막으로 연 활동 : 이 기기에만 저장. 로그아웃하면 함께 지움
    get last() { return me && get(`${LAST}:${me.id}`) || ""; }, setLast: id => me && put(`${LAST}:${me.id}`, id),
    // 가입 : 핀번호까지 정하고 끝냄. 로그인은 하지 않음. 핀번호를 저장하지 못했으면 false (처음 번호 0000으로 로그인하면 이어서 정함)
    async join(v, pin) {
      const r = await call("student/join", { ...v, pin, consent: true });
      if (!r.needPin) return true;
      try { await call("student/pin", { token: r.token, pin }); return true; } catch { return false; }
    },
    login: (v, keep) => call("student/login", v).then(r => enter(r, keep)),
    // 투표소와 모둠 활동에서 씀 (live.js). 학생 로그인 없이 선생님으로 들어왔으면 선생님으로 보냄
    ask: (action, body = {}) => call(action, { ...body, token: me?.token }).then(r => did(action, r)).catch(e => { if (me && e.code === "AUTH_REQUIRED") expire(); throw e; }),
    town: (what = "", body = {}) => call("town" + (what && "/" + what), { ...body, token: me?.token }).then(r => did("town/" + what, r)),
    // 도장팡팡
    FULL, attend, newBoard, todayOf, get board() { return board(); },
    // 즐길 거리 (fun.js)
    get fun() { return fun(); }, putFun, goal,
    setPin: (token, pin, old, keep) => call("student/pin", { token, pin, old }).then(r => enter(r, keep))
  };

  // 저장하지 않고 로그인했던 학생이 창을 닫고 갔으면, 서버에 다 보낸 기록은 세 시간 뒤 이 기기에서 지움 (다른 학생이 로그인하면 바로)
  const last = get(SYNC);
  if (!me && last?.once && !last.dirty && Date.now() - last.t > 3 * 3600000) { wipe(last.id); [SYNC, "happy_journey_town", "happy_journey_poster", "dubu_student_session_v1", "dubu_visited_steps_v1"].forEach(drop); }

  // 저장하지 않고 로그인한 학생은 창을 닫으면 다시 보낼 기회가 없으므로, 화면을 떠날 때 바로 보냄
  if (me && !kept()) {
    server().catch(() => {});
    addEventListener("visibilitychange", () => { if (document.hidden && me && state().dirty) push().catch(() => {}); });
  }

  if (me && !JOIN) {
    watchDoing();
    // 한 반이 동시에 접속해도 서버에 몰리지 않도록 조금씩 나누어 맞춤
    if (state().dirty) later(500 + Math.random() * 2000);
    else if (Date.now() - state().t > 10 * 60000) setTimeout(() => { pull().catch(() => {}); }, 1000 + Math.random() * 4000);
  }
})();
