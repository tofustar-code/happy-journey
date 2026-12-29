// 관리자 페이지의 틀 : 로그인, 메뉴, 메뉴마다 필요한 화면과 스크립트를 처음 열 때만 받기
// 비밀번호는 구글 서버가 확인하고, 맞을 때만 내용을 화면에 만듭니다.
(() => {
  "use strict";
  const V = "11", $ = id => document.getElementById(id), say = text => { $("gateTell").textContent = text; }; // V : 관리자 스크립트를 고치면 이 값과 admin/index.html의 ?v= 값을 함께 올림
  const TABS = { home: "startHome", students: "startMembers", town: "startTown", manage: "startManage", site: "startSite", setup: "startSetup" }, FILE = { students: "members" };
  const got = {}, made = {};
  // 스크립트는 한 번만 받음. 실패하면 다음에 다시 받을 수 있게 잊음
  const need = name => got[name] ||= new Promise((ok, no) => {
    document.head.append(Object.assign(document.createElement("script"), { src: `${Journey.BASE}assets/js/${name}.js?v=${V}`, onload: ok, onerror() { this.remove(); delete got[name]; no(new Error("화면을 받지 못했어요. 인터넷 연결을 확인하고 메뉴를 다시 눌러 주세요.")); } }));
  });
  let now = "";
  const Admin = {
    need,
    // 메뉴 열기. arg가 있으면 그 안의 자리로 (예: town의 wait)
    async go(id, arg) {
      now = id;
      document.querySelectorAll(".jump a").forEach(a => { a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
      const show = () => document.querySelectorAll("#main>[data-of]").forEach(s => s.classList.toggle("off", s.dataset.of !== now));
      if (!made[id]) {
        try { await need("admin-" + (FILE[id] || id)); } catch (e) { return Journey.toast(e.message); }
        if (!made[id]) { // 받는 동안 두 번 눌렀을 때 한 번만 만듦
          const part = $("t-" + id).content.cloneNode(true);
          [...part.children].forEach(s => { s.dataset.of = id; }); $("main").append(part);
          made[id] = window[TABS[id]](Admin) || {};
        }
      }
      show();
      if (now === id) made[id].open?.(arg);
    },
    talk(n) { const b = $("talkBadge"); b.hidden = !n; b.textContent = n || ""; b.setAttribute("aria-label", `새 상담 신청 ${n}건`); }
  };
  function open() {
    $("lock").remove(); $("main").append($("menu").content);
    dispatchEvent(new Event("journey:login")); // 상단 메뉴의 이름을 '선생님'으로
    $("leave").onclick = async () => { $("leave").disabled = true; await Teacher.logout(); location.reload(); };
    const turn = () => { const id = location.hash.slice(1); return Admin.go(TABS[id] ? id : "home"); };
    turn(); addEventListener("hashchange", () => { if (location.hash.slice(1) !== now) turn(); scrollTo({ top: 0, behavior: "instant" }); });
  }
  const busy = on => { $("enter").disabled = $("pw").disabled = on; };
  $("gate").onsubmit = async e => {
    e.preventDefault();
    const pw = $("pw").value;
    busy(true); say("비밀번호를 확인하고 있어요.");
    try { await Teacher.login(pw); open(); } // 개수는 화면을 먼저 보여 준 뒤에 받음
    catch (x) { busy(false); say(x.message); $("pw").value = ""; $("pw").focus(); }
  };
  (async () => {
    // 상담 관리 등에서 이미 로그인했다면 비밀번호를 다시 묻지 않음
    if (Teacher.saved) {
      busy(true); say("로그인을 확인하고 있어요.");
      if (await Teacher.check(true)) return open();
      busy(false); say(Teacher.saved ? "서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요." : "로그인 시간이 지났어요. 다시 로그인해 주세요.");
    }
    $("pw").focus({ preventScroll: true });
  })();
  // 다른 화면에서 로그아웃한 뒤 ‘뒤로’ 눌렀을 때 예전 화면이 그대로 보이지 않도록 다시 확인
  addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
})();
