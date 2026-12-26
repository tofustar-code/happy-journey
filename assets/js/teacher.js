// 선생님 로그인 : 상담 관리 화면과 같은 비밀번호 하나로 들어갑니다.
// 비밀번호는 구글 Apps Script 서버가 확인하며, 이 파일에는 비밀번호가 없습니다.
// 서버 주소는 counsel/booking/js/config.js 의 SERVER_URL 을 함께 씁니다.
(() => {
  "use strict";
  AbortSignal.timeout ??= ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
  const KEY = "counseling-admin"; // 상담 관리 화면과 같은 이름이라 한 번 로그인하면 함께 열림
  const get = () => { try { return sessionStorage.getItem(KEY) || ""; } catch { return ""; } };
  const set = v => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch { /* 저장소 차단 */ } };
  const MSG = {
    WRONG_PASSWORD: "비밀번호가 맞지 않아요.",
    TOO_MANY_ATTEMPTS: "여러 번 틀려서 잠시 막혔어요. 15분 뒤에 다시 해 주세요.",
    SETUP_REQUIRED: "구글 스크립트 속성에 관리자 비밀번호(12자 이상)를 먼저 등록해 주세요.",
    AUTH_REQUIRED: "로그인 시간이 지났어요. 다시 로그인해 주세요.",
    INVALID_INPUT: "구글 서버에 이 기능이 아직 없어요. ‘01_구글 서버 바꾸는 순서.txt’를 따라 한 번만 넣어 주세요.",
    CLASS_EXISTS: "이미 등록한 반이에요. 핀번호를 잊었다면 ‘새 등록 번호’를 눌러 주세요.",
    WEAK_PIN: "111111이나 123456처럼 쉬운 번호는 쓸 수 없어요. 숫자 여섯 자리로 다시 정해 주세요.",
    CHECK_INPUT: "빠진 칸이나 잘못 적은 칸이 없는지 다시 확인해 주세요.",
    GONE: "이미 지워진 글이에요. 새 글 확인하기를 다시 눌러 주세요.",
    ALREADY_JOINED: "같은 학년, 반, 번호의 학생이 이미 있어요.",
    STUDENTS_FULL: "학생은 3,000명까지 등록할 수 있어요. 지난 학생을 먼저 지워 주세요.",
    NO_CONTACT: "전화번호와 이메일은 적을 수 없어요.",
    WORK_SAME: "같은 링크의 작품이 이미 있어요.",
    WORKS_FULL: "작품은 1,000편까지 넣을 수 있어요. 지난 작품을 먼저 지워 주세요.",
    JIN_FULL: "문제는 1,000개까지 넣을 수 있어요. 지난 문제를 먼저 지워 주세요.",
    TOO_BIG: "내용이 너무 길어요. 조금 줄여 주세요.",
    BUSY: "접속이 몰리고 있어요. 잠시 뒤 다시 해 주세요.",
    NETWORK: "서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요."
  };
  const VERSION = "2026-12-26-5"; // 이 웹페이지에 맞는 서버 코드의 SITE_VERSION
  let ok = false, first = null, asking = null;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // 여러 번 보내도 결과가 같은 요청은 연결이 끊기면 한 번 더 보냄
  const SAFE = /^admin\/(home|ping|site|site\/save|clean|all|students|town|season|jin|class|works|works\/import)$|^(vote|agency)$/;
  async function call(action, body, { ask = true, again = 1 } = {}) {
    const fail = code => Object.assign(new Error(MSG[code] || "잠시 문제가 생겼어요. 조금 뒤에 다시 해 주세요."), { code });
    let data;
    try {
      const res = await fetch(window.APP_CONFIG.SERVER_URL, {
        method: "POST", body: JSON.stringify({ action, body, admin: get() }), headers: { "Content-Type": "text/plain;charset=utf-8" },
        credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(60000)
      });
      data = await res.json();
    } catch { data = { error: "NETWORK" }; }
    if (again && (data.error === "BUSY" || (data.error === "NETWORK" && SAFE.test(action)))) { await wait(1500 + Math.random() * 1500); return call(action, body, { ask, again: again - 1 }); }
    if (data.error === "AUTH_REQUIRED" && ask && await relogin()) return call(action, body, { again });
    if (data.error) throw fail(data.error);
    return data;
  }
  // 로그인 시간이 끝나도 쓰던 글을 잃지 않도록 그 자리에서 다시 로그인하고 하던 일을 이어 감
  function relogin() {
    return asking ||= new Promise(done => {
      const d = document.createElement("dialog");
      let good = false;
      d.className = "stu-edit"; d.setAttribute("aria-label", "다시 로그인");
      d.innerHTML = '<form><h3>다시 로그인해 주세요</h3><p>로그인 시간이 끝났어요. 쓰던 내용은 그대로 있어요.</p><label class="field">관리자 비밀번호<input type="password" autocomplete="current-password" required></label><p role="alert"></p><div class="btns"><button class="btn main">로그인</button><button class="btn" type="button">닫기</button></div></form>';
      const pw = d.querySelector("input"), [go, no] = d.querySelectorAll("button"), say = d.querySelector("[role=alert]");
      d.querySelector("form").onsubmit = async e => {
        e.preventDefault(); go.disabled = true; say.textContent = "확인하고 있어요.";
        try { set((await call("admin/login", { password: pw.value, view: "none" }, { ask: false })).admin); good = true; d.close(); }
        catch (x) { say.textContent = x.message; pw.value = ""; pw.focus(); } finally { go.disabled = false; }
      };
      no.onclick = () => d.close();
      d.onclose = () => { d.remove(); asking = null; done(good); };
      document.body.append(d); d.showModal();
    });
  }
  // 첫 화면에 보일 개수. 예전 서버 코드에는 없으므로 old로 알림
  async function home(ask) {
    try { first = await call("admin/home", {}, { ask }); }
    catch (e) { if (e.code !== "INVALID_INPUT") throw e; await call("admin/all", {}, { ask }); first = { old: true }; }
    first.old ||= first.version !== VERSION;
    return first;
  }

  window.Teacher = {
    get on() { return ok; },
    get saved() { return Boolean(get()); }, // 이 창에 남아 있는 로그인이 있는지 (유효한지는 check로 확인)
    // full : 관리자 페이지처럼 첫 화면의 개수까지 함께 받을 때
    async login(password, full) {
      const r = await call("admin/login", { password, view: full ? "home" : "none" }, { ask: false });
      set(r.admin); ok = true;
      if (full) first = r.home ? { ...r.home, old: r.home.version !== VERSION } : { old: true };
    },
    async logout() { ok = false; try { await call("admin/logout", {}, { ask: false, again: 0 }); } catch { /* 화면에서는 나감 */ } set(""); },
    // 계절 디자인 저장 : 로그인한 선생님만 서버에서 허락됨
    async season(season) { return (await call("admin/season", { season })).season; },
    // 학생 관리 : 학생 명단은 로그인한 선생님에게만 서버가 보내 줌
    students: (what = "", body = {}) => call("admin/students" + (what && "/" + what), body),
    ask: call, // 투표소와 모둠 활동에서 씀 (live.js)
    town: (what = "", body = {}) => call("admin/town" + (what && "/" + what), body),
    home: () => home(true), get first() { return first; },
    // 저장된 로그인이 아직 유효한지 서버에 확인
    async check(full) {
      if (!get()) return false;
      try {
        if (full) await home(false);
        else try { await call("admin/ping", {}, { ask: false }); } catch (e) { if (e.code !== "INVALID_INPUT") throw e; await home(false); }
        ok = true;
      }
      catch (e) { ok = false; if (e.code === "AUTH_REQUIRED") set(""); }
      return ok;
    }
  };
})();
