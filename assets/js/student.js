// 학생 로그인 : 가입한 학생만 활동 화면을 열 수 있게 하고, 여권 기록을 서버에 쌓습니다.
// 핀번호는 구글 Apps Script 서버가 확인하며, 이 파일과 학생 기기에는 핀번호가 남지 않습니다.
// 각 화면의 <head>에서 불러옵니다. 가입 화면(join)은 data-page="join"을 붙입니다.
(() => {
  "use strict";
  const script = document.currentScript, BASE = new URL("../../", script.src).href, JOIN = script.dataset.page === "join";
  const ME = "happy_journey_student", SYNC = "happy_journey_sync", DATA = "happy_journey_v1";
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const drop = k => { try { localStorage.removeItem(k); } catch { /* 저장소 차단 */ } };
  const signed = () => { const m = get(ME); return m && m.token && m.id ? m : null; };
  const teacher = () => { try { return Boolean(sessionStorage.getItem("counseling-admin")); } catch { return false; } };

  let me = signed();
  const dataKey = () => me ? `${DATA}:${me.id}` : DATA;

  // ---------- 문 지키기 ----------
  function toJoin(why) {
    document.documentElement.style.visibility = "hidden";
    const q = new URLSearchParams({ next: location.href.startsWith(BASE) ? location.href.slice(BASE.length) : "" });
    if (why) q.set("why", why);
    location.replace(`${BASE}join/index.html?${q}`);
  }
  const blocked = !JOIN && !me && !teacher();
  if (blocked) toJoin();
  // 로그아웃한 뒤 ‘뒤로’를 눌렀을 때 예전 화면이 보이지 않게 함
  if (!JOIN) addEventListener("pageshow", e => { if (e.persisted && !signed() && !teacher()) toJoin(); });

  // ---------- 서버 ----------
  const MSG = {
    WRONG_LOGIN: "학년, 반, 번호, 이름, 핀번호를 다시 확인해 주세요. 처음이라면 ‘처음이에요’에서 가입해요.",
    WRONG_PIN: "지금 쓰는 핀번호가 맞지 않아요.",
    WEAK_PIN: "핀번호는 0000이 아닌 숫자 네 자리로 정해 주세요.",
    TOO_MANY_ATTEMPTS: "여러 번 틀려서 잠시 막혔어요. 5분 뒤에 다시 해 주세요.",
    ALREADY_JOINED: "이미 가입된 번호예요. ‘로그인’으로 들어가거나 두부쌤께 말씀드려 주세요.",
    JOIN_CLOSED: "지금은 가입을 받지 않아요. 두부쌤께 말씀드려 주세요.",
    STUDENTS_FULL: "가입할 수 있는 인원이 모두 찼어요. 두부쌤께 말씀드려 주세요.",
    CONSENT_REQUIRED: "개인정보 안내를 읽고 동의해 주세요.",
    CHECK_INPUT: "학년, 반, 번호, 이름을 다시 확인해 주세요.",
    TOO_BIG: "여권이 가득 찼어요. 두부쌤께 말씀드려 주세요.",
    INVALID_INPUT: "학생 가입 기능을 준비하고 있어요. 두부쌤께 말씀드려 주세요.",
    SETUP_REQUIRED: "학생 가입 기능을 준비하고 있어요. 두부쌤께 말씀드려 주세요.",
    BUSY: "접속이 몰리고 있어요. 잠시 뒤 다시 해 주세요.",
    NETWORK: "서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요."
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let config;
  const server = () => config ||= window.APP_CONFIG ? Promise.resolve() : new Promise((ok, no) => {
    document.head.append(Object.assign(document.createElement("script"), { src: BASE + "counsel/booking/js/config.js", onload: ok, onerror: () => { config = null; no(); } }));
  });
  async function call(action, body, again = 2) {
    let data;
    try {
      await server();
      const res = await fetch(window.APP_CONFIG.SERVER_URL, {
        method: "POST", body: JSON.stringify({ action, body }), headers: { "Content-Type": "text/plain;charset=utf-8" },
        credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(60000)
      });
      data = await res.json();
    } catch { data = { error: "NETWORK" }; }
    if (data.error === "BUSY" && again) { await wait(1500 + Math.random() * 3000); return call(action, body, again - 1); }
    if (data.error) throw Object.assign(new Error(MSG[data.error] || "잠시 문제가 생겼어요. 조금 뒤에 다시 해 주세요."), { code: data.error });
    return data;
  }

  // ---------- 여권 기록 맞추기 ----------
  // 이 기기에서 쓴 기록과 서버 기록을 잃지 않게 합칩니다. (a: 이 기기, b: 서버)
  function merge(a, b) {
    const byDate = (x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0;
    const stamps = { ...b.stamps };
    for (const [k, d] of Object.entries(a.stamps || {})) if (!stamps[k] || d < stamps[k]) stamps[k] = d;
    const posts = new Map([...(b.posts || []), ...(a.posts || [])].map(p => [p.q, p]));
    const log = new Map([...(b.log || []), ...(a.log || [])].map(l => [l.k, l]));
    return {
      ...b, ...a, stamps,
      cards: [...new Set([...(b.cards || []), ...(a.cards || [])])],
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
  function touch() { if (me) { mark({ dirty: true }); later(1500); } }
  function push() { return running ||= send().finally(() => { running = null; if (me && state().dirty) later(20000); }); }
  async function send() {
    try {
      for (let i = 0; i < 4 && me && state().dirty; i++) {
        const sent = raw(), r = await call("student/save", { token: me.token, data: JSON.parse(sent), rev: state().rev });
        if (r.conflict) { put(dataKey(), merge(JSON.parse(raw()), r.data || {})); mark({ rev: r.rev }); tellPage(); }
        else mark({ rev: r.rev, dirty: raw() !== sent, t: Date.now() });
      }
    } catch (e) { if (e.code === "AUTH_REQUIRED") expire(); throw e; }
  }
  async function pull() {
    if (!me) return;
    if (state().dirty) return push();
    try {
      const r = await call("student/me", { token: me.token, rev: state().rev });
      me = { ...me, ...r.profile }; put(ME, me);
      if (r.data) put(dataKey(), state().dirty ? merge(JSON.parse(raw()), r.data) : r.data);
      mark({ rev: r.rev, t: Date.now() });
      tellPage();
    } catch (e) { if (e.code === "AUTH_REQUIRED") expire(); throw e; }
  }
  function expire() { drop(ME); me = null; if (!JOIN) toJoin("again"); }

  // ---------- 가입과 로그인 ----------
  // 새 핀번호까지 정해야 이 기기에 로그인이 남습니다.
  function enter(r) {
    if (r.needPin) return { needPin: true, token: r.token, name: r.profile.name };
    const old = get(`${DATA}:${r.profile.id}`), waiting = get(SYNC);
    me = { ...r.profile, token: r.token };
    if (!put(ME, me)) { me = null; throw new Error("이 기기는 로그인을 저장할 수 없어요. 시크릿 창이 아닌지 확인해 주세요."); }
    const unsent = old && waiting?.id === me.id && waiting.dirty; // 보내지 못하고 남은 기록이 있으면 합침
    put(dataKey(), unsent ? merge(old, r.data || {}) : r.data || {});
    put(SYNC, { id: me.id, rev: r.rev || 0, dirty: Boolean(unsent), t: Date.now() });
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
    if (me) drop(dataKey());
    // 함께 쓰는 태블릿에서 다음 학생에게 모둠 로그인이 넘어가지 않게 함께 지움
    [SYNC, ME, "dubu_student_session_v1", "dubu_visited_steps_v1"].forEach(drop);
    me = null;
    return true;
  }

  window.Student = {
    get me() { return me; }, get teacher() { return teacher(); }, get dataKey() { return dataKey(); }, get waiting() { return state().dirty; },
    BASE, touch, push, pull, logout, early, takeEarly,
    join: v => call("student/join", { ...v, consent: true }).then(enter),
    login: v => call("student/login", v).then(enter),
    setPin: (token, pin, old) => call("student/pin", { token, pin, old }).then(enter)
  };

  if (me && !JOIN) {
    // 한 반이 동시에 접속해도 서버에 몰리지 않도록 조금씩 나누어 맞춤
    if (state().dirty) later(500 + Math.random() * 2000);
    else if (Date.now() - state().t > 10 * 60000) setTimeout(() => { pull().catch(() => {}); }, 1000 + Math.random() * 4000);
  }
})();
