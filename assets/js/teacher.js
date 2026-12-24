// 선생님 로그인 : 상담 관리 화면과 같은 비밀번호 하나로 들어갑니다.
// 비밀번호는 구글 Apps Script 서버가 확인하며, 이 파일에는 비밀번호가 없습니다.
// 서버 주소는 counsel/booking/js/config.js 의 SERVER_URL 을 함께 씁니다.
(() => {
  "use strict";
  const KEY = "counseling-admin"; // 상담 관리 화면과 같은 이름이라 한 번 로그인하면 함께 열림
  const get = () => { try { return sessionStorage.getItem(KEY) || ""; } catch { return ""; } };
  const set = v => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch { /* 저장소 차단 */ } };
  const MSG = {
    WRONG_PASSWORD: "비밀번호가 맞지 않아요.",
    TOO_MANY_ATTEMPTS: "여러 번 틀려서 잠시 막혔어요. 15분 뒤에 다시 해 주세요.",
    SETUP_REQUIRED: "구글 스크립트 속성에 관리자 비밀번호(12자 이상)를 먼저 등록해 주세요.",
    AUTH_REQUIRED: "로그인 시간이 지났어요. 다시 로그인해 주세요.",
    INVALID_INPUT: "구글 서버에 이 기능이 아직 없어요. ‘01_구글 서버 바꾸는 순서.txt’를 따라 한 번만 넣어 주세요.",
    CHECK_INPUT: "학년(1~3), 반, 번호, 이름을 다시 확인해 주세요.",
    ALREADY_JOINED: "같은 학년, 반, 번호의 학생이 이미 있어요.",
    STUDENTS_FULL: "학생은 3,000명까지 등록할 수 있어요. 지난 학생을 먼저 지워 주세요.",
    BUSY: "접속이 몰리고 있어요. 잠시 뒤 다시 해 주세요.",
    NETWORK: "서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요."
  };
  let ok = false;

  async function call(action, body) {
    const fail = code => Object.assign(new Error(MSG[code] || "잠시 문제가 생겼어요. 조금 뒤에 다시 해 주세요."), { code });
    let data;
    try {
      const res = await fetch(window.APP_CONFIG.SERVER_URL, {
        method: "POST", body: JSON.stringify({ action, body, admin: get() }), headers: { "Content-Type": "text/plain;charset=utf-8" },
        credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(60000)
      });
      data = await res.json();
    } catch { throw fail("NETWORK"); }
    if (data.error) throw fail(data.error);
    return data;
  }

  window.Teacher = {
    get on() { return ok; },
    get saved() { return Boolean(get()); }, // 이 창에 남아 있는 로그인이 있는지 (유효한지는 check로 확인)
    async login(password) { set((await call("admin/login", { password })).admin); ok = true; },
    async logout() { ok = false; try { await call("admin/logout", {}); } catch { /* 화면에서는 나감 */ } set(""); },
    // 계절 디자인 저장 : 로그인한 선생님만 서버에서 허락됨
    async season(season) { return (await call("admin/season", { season })).season; },
    // 학생 관리 : 학생 명단은 로그인한 선생님에게만 서버가 보내 줌
    students: (what = "", body = {}) => call("admin/students" + (what && "/" + what), body),
    // 저장된 로그인이 아직 유효한지 서버에 확인
    async check() {
      if (!get()) return false;
      try { await call("admin/all", {}); ok = true; }
      catch (e) { ok = false; if (e.code === "AUTH_REQUIRED") set(""); }
      return ok;
    }
  };
})();
