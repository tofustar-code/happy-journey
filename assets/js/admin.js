// 관리자 페이지의 틀 : 로그인, 메뉴, 메뉴마다 필요한 화면과 스크립트를 처음 열 때만 받기
// 비밀번호는 구글 서버가 확인하고, 맞을 때만 내용을 화면에 만듭니다.
(() => {
  "use strict";
  const V = "19", $ = id => document.getElementById(id), say = text => { $("gateTell").textContent = text; }; // V : 관리자 스크립트를 고치면 이 값과 admin/index.html의 ?v= 값을 함께 올림. 관리자 화면을 새로 만들면 TABS에 한 줄 더함
  const TABS = { home: "startHome", map: "startMap", students: "startMembers", town: "startTown", manage: "startManage", site: "startSite", setup: "startSetup" }, FILE = { students: "members" };
  const got = {}, made = {};
  // 스크립트는 한 번만 받음. 실패하면 다음에 다시 받을 수 있게 잊음
  const need = name => got[name] ||= new Promise((ok, no) => {
    document.head.append(Object.assign(document.createElement("script"), { src: `${Journey.BASE}assets/js/${name}.js?v=${V}`, onload: ok, onerror() { this.remove(); delete got[name]; no(new Error("화면을 받지 못했어요. 인터넷 연결을 확인하고 메뉴를 다시 눌러 주세요.")); } }));
  });
  // 하고 싶은 일로 찾기 : 이름, 찾을 때 쓸 낱말, 열 자리. 기능이 늘면 한 줄 더함
  const TASKS = [
    ["활동 켜고 끄기", "활동 게임 숨기기 보이기 숨김 열기 닫기", "#map/steps"], ["활동 이름과 설명 고치기", "활동 제목 이름 설명 수정", "#map/steps"], ["활동에 안내 글 붙이기", "안내 공지 기한 과제 한마디 자료", "#map/steps"], ["활동 순서와 걸음 바꾸기", "순서 걸음 옮기기 배치", "#map/steps"],
    ["새 활동 카드 넣기", "활동 추가 링크 카드 만들기", "#site/act/acts"], ["탭 숨기기", "메뉴 탭 숨김", "#map/tabs"], ["설문지 주소 넣기", "설문 구글 폼 주소 링크 희망직업 만족도 진로검사", "#map/forms"], ["설문 결과와 보고서 보기", "설문 보고서 활동지 엑셀 생기부 결과", "record/index.html"],
    ["반 게시판 주소 넣기", "띵커벨 퀴즈 게시판 반 새 학년", "#site/class/boards"], ["수업도구 넣기와 고치기", "클래스툴 패들렛 도구 링크 메타버스", "#site/class/tools"], ["미니 게임 넣기와 고치기", "게임 추가 링크", "#site/game/mini"], ["미니 게임 기록 지우기", "순위 점수 초기화 명예의 전당", "#manage/games"],
    ["꿈이야기 작품 승인하기", "전시관 작품 전자책 승인", "#manage/works"], ["진진가 문제 관리하기", "진진가 퀴즈 문제", "#manage/jin"], ["모둠 고교 여행사 관리하기", "모둠 여행사 피드백 초기화", "../class/agency/pages/teacher.html"], ["투표 준비하고 시작하기", "투표 선거 후보", "../class/vote/index.html"],
    ["상담 시간 열기", "상담 시간 예약 일정", "../counsel/booking/teacher.html"], ["상담 신청 확인하기", "상담 신청 예약 확정", "../counsel/booking/teacher.html"], ["상담 주제와 시간표 고치기", "상담 주제 교시 시간표", "#site/care"], ["다음 상담 시간 알리기", "상담 안내 언제", "#site/care"],
    ["새 학년 준비하기", "진급 학년 새 반 명단 배정 2월 3월 올리기", "#students/stu"], ["학생 등록하기", "회원 가입 명단 학생 전학 신입생 추가", "#students/stu"], ["핀번호 초기화하기", "비밀번호 핀 잊음 안내장", "#students/stu"], ["보호자 안내장 만들기", "학부모 보호자 가정통신문", "#students/par"], ["담임 등록하기", "담임 교사 등록 번호 교직원", "#students/stf"], ["수업용 번호 바꾸기", "수업 모드 번호", "#students/stf"],
    ["학생 글 확인하고 공개하기", "글 승인 소식 공개", "#town/wait"], ["편지에 답장하기", "편지 답장", "#town/letter"], ["이달의 질문 올리기", "질문 이달", "#town/write-month"], ["진로 정보와 일정 올리기", "소식 정보 일정 공지", "#town/write-info"],
    ["화면 글과 구역 고치기", "문구 제목 구역 화면", "#site/home"], ["이웃 여행지 넣기", "다른 사이트 링크", "#site/game"], ["보호자 화면 고치기", "학부모 보호자 고입", "#site/parent"], ["고입 일정표 바꾸기", "고입 일정 전형", "#site/parent/plan"], ["계절 디자인 바꾸기", "봄 여름 가을 겨울 꾸미기 배경", "#setup/season"], ["지난 자료 정리하기", "삭제 학년말 정리", "#setup/clean"], ["화면 설정 백업하고 되돌리기", "백업 복원 되돌리기 실수", "#map/safe"],
    ["이주의 친구 문제 고르기", "이주의 친구 문제 처음 화면 퀴즈 소개", "#manage/jin"], ["첫 3분 미션 QR 띄우기", "수업 첫 3분 미션 큐알 QR 포스터 두부", "../lesson/index.html"]
  ];
  function finder() {
    const box = $("find"), out = $("findList"), key = t => t.replace(/\s/g, "").toLowerCase();
    const show = () => {
      const words = box.value.trim().split(/\s+/).filter(Boolean).map(key), hit = words.length ? TASKS.filter(([n, k]) => words.every(w => key(n + k).includes(w))) : TASKS.filter((_, i) => [0, 6, 17, 20, 26, 28].includes(i));
      out.hidden = false; out.innerHTML = (words.length ? "" : "<li><small>자주 하는 일</small></li>") + (hit.slice(0, 8).map(([n, , u]) => `<li><a href="${u}">${n}</a></li>`).join("") || "<li>찾는 일이 없어요. ‘설문’이나 ‘숨기기’처럼 짧게 적어 보세요.</li>");
    };
    box.oninput = box.onfocus = show;
    $("finder").onsubmit = e => { e.preventDefault(); if (box.value.trim()) out.querySelector("a")?.click(); };
    out.onclick = e => { if (e.target.closest("a")) { out.hidden = true; box.value = ""; } };
    $("finder").onkeydown = e => { if (e.key === "Escape") out.hidden = true; if (/^Arrow(Down|Up)$/.test(e.key)) { const l = [box, ...out.querySelectorAll("a")], i = l.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1); if (l[i]) { e.preventDefault(); l[i].focus(); } } };
    document.addEventListener("click", e => { if (!e.target.closest("#finder")) out.hidden = true; });
    $("finder").addEventListener("focusout", e => { if (e.relatedTarget && !$("finder").contains(e.relatedTarget)) out.hidden = true; });
  }
  let now = "";
  const past = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b), copy = v => JSON.parse(JSON.stringify(v || {}));
  const Admin = {
    need, past,
    // 화면 설정 저장 : 바꾸기 전의 설정을 이 창에 남겨 '최근에 바꾼 것'에서 되돌릴 수 있게 함
    async saveSite(patch, label = "화면 설정을 저장했어요") {
      const before = copy(Journey.site), r = await Teacher.ask("admin/site/save", { patch });
      Season.keepSite(r.site); past.push({ t: new Date().toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" }), label, before }); if (past.length > 20) past.shift();
      return r;
    },
    // 지금 설정을 to로 바꾸려면 서버에 보낼 것. 없는 칸은 null(처음 값)
    patchTo(to) {
      const now = copy(Journey.site), patch = {}, pages = {};
      for (const k of new Set([...Object.keys(now), ...Object.keys(to)])) if (k !== "pages" && !same(now[k], to[k])) patch[k] = to[k] ?? null;
      for (const k of new Set([...Object.keys(now.pages || {}), ...Object.keys(to.pages || {})])) if (!same(now.pages?.[k], to.pages?.[k])) pages[k] = to.pages?.[k] ?? null;
      return Object.keys(pages).length ? { ...patch, pages } : patch;
    },
    async undo() { const x = past.at(-1); if (!x) return; const patch = this.patchTo(x.before); if (Object.keys(patch).length) Season.keepSite((await Teacher.ask("admin/site/save", { patch })).site); past.pop(); },
    // 메뉴 열기. arg가 있으면 그 안의 자리로 (예: town의 wait)
    async go(id, arg) {
      now = id;
      document.querySelectorAll(".jump a").forEach(a => { a.getAttribute("href") === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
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
    finder();
    // 주소의 #메뉴/자리 로 바로 열 수 있음 (예: #site/survey, #manage/games)
    const turn = () => { const [id, ...arg] = location.hash.slice(1).split("/"); return Admin.go(TABS[id] ? id : "home", TABS[id] ? arg.join("/") || undefined : undefined); };
    turn(); addEventListener("hashchange", () => { scrollTo({ top: 0, behavior: "instant" }); turn(); });
    // 같은 자리를 다시 눌러도 그곳으로 감
    document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href") === location.hash && location.hash.includes("/")) { e.preventDefault(); turn(); } });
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
