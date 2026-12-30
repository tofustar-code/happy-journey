// 관리자 첫 화면 : 지금 확인할 일의 개수와 알아 둘 것
function startHome(Admin) {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc;
  let at = 0;
  function draw(h) {
    at = Date.now();
    const card = (n, name, more, href, go = "") => `<a href="${href}" data-go="${go}"${n && go !== "all" ? ' class="has"' : ""}><span>${name}</span><b>${n}</b><small>${more}</small></a>`;
    const known = h.version !== undefined; // 예전 서버 코드는 개수를 알려 주지 않음
    $("todo").innerHTML = known ? card(h.wait, "확인할 글", "공개해야 모두에게 보여요", "#town", "wait") + card(h.works || 0, "승인할 작품", "꿈이야기 전시관에 낸 작품", "#manage", "works") + card(h.letters, "답장 전 편지", "학생과 선생님만 봐요", "#town", "letter")
      + card(h.quiz || 0, "새 진진가 문제", "하루 사이 학생이 낸 문제", "#manage", "jin") + ((h.reports || []).length ? card(h.reports.length, "화면 오류 신고", "예전에 받은 신고", "#home", "report") : "") + card(h.students, "등록한 회원", h.grads ? `재학생 ${h.students - h.grads}명, 졸업생 ${h.grads}명` : h.first ? `핀번호를 정하기 전 ${h.first}명` : "모두 핀번호를 정했어요", "#students", "all") : "";
    $("talkNew").textContent = h.requested ?? "-"; $("talkDay").textContent = h.today ?? "-"; Admin.talk(h.requested);
    showReports(h.reports || []);
    const memo = [];
    if (h.old) memo.push(['구글 서버 코드가 예전 것이에요. ‘01_구글 서버 바꾸는 순서.txt’를 따라 새 코드를 넣어 주세요. 그때까지 설문조사 화면은 고칠 수 없어요.', 1]);
    if (known) {
      memo.push([h.join ? "학생이 직접 가입할 수 있어요. 모두 가입했다면 회원 관리에서 멈춰 주세요." : "학생이 직접 가입하는 것을 멈춰 두었어요."]);
      if (h.meet) memo.push([`다음 선배와 만남: ${h.meet.at} ‘${h.meet.title}’, 참여 신청 ${h.meet.joined}명`]);
      memo.push([h.month ? "이번 달 질문을 올렸어요." : "이번 달 ‘이달의 질문’을 아직 올리지 않았어요."]);
      if (h.first) memo.push([`핀번호를 아직 정하지 않은 회원이 ${h.first}명이에요. 회원 관리에서 임시 핀번호가 든 안내장을 만들 수 있어요.`]);
      if (h.students > h.max * .9) memo.push([`학생을 ${h.max}명까지 등록할 수 있는데 ${h.students}명이 찼어요. 쓰지 않는 학생을 지워 주세요.`, 1]);
      if (!h.old) memo.push(["구글 서버와 잘 연결됐고, 서버 코드도 최신이에요."]);
    }
    $("memo").innerHTML = memo.map(([t, warn]) => `<li${warn ? ' class="warn"' : ""}>${esc(t)}</li>`).join("");
  }
  let reports = [];
  function showReports(list) {
    reports = list;
    $("reports").hidden = !list.length;
    $("reportRows").innerHTML = list.map(r => `<li><b>${esc(pageName(r.page))}</b><span>${esc(r.device)}, 화면 ${esc(r.screen)}</span><span>${r.count > 1 ? `${r.count}번 신고 · ` : ""}${new Date(r.last_at).toLocaleString("ko-KR", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })}</span><div class="btns"><a class="btn" href="../${esc(r.page)}">화면 열기</a><button class="btn" type="button" data-id="${esc(r.id)}">확인했어요</button></div></li>`).join("");
  }
  // 화면 주소를 알아보기 쉬운 이름으로
  function pageName(page) {
    const p = page || "index.html", s = Journey.EVERY.find(x => x.href === p || x.href.replace(/[^/]*$/, "") === p.replace(/(pages\/)?[^/]*$/, "") && !/^(game|counsel)\/$/.test(x.href.replace(/[^/]*$/, "")));
    return { "index.html": "처음 화면", "join/index.html": "로그인과 가입", "passport/index.html": "나의여권", "town/index.html": "소식마을", "survey/index.html": "설문조사", "survey/job.html": "희망직업 입력하기", "class/index.html": "수업도구", "activity/index.html": "진로활동", "game/index.html": "진로게임", "counsel/index.html": "진로상담", "guest/index.html": "보호자·교직원 입구" }[p] || (s ? s.name : p);
  }
  async function clearReports(ids, b) {
    b.disabled = true;
    try { const r = await Teacher.ask("admin/report/remove", { ids }); if (Teacher.first) Teacher.first.reports = r.reports; draw({ ...Teacher.first, reports: r.reports }); $("homeTell").textContent = "지웠어요."; }
    catch (e) { $("homeTell").textContent = e.message; } finally { b.disabled = false; }
  }
  $("reportRows").onclick = e => { const b = e.target.closest("[data-id]"); if (b) clearReports([b.dataset.id], b); };
  $("reportClear").onclick = e => { if (confirm(`신고 ${reports.length}건을 모두 지울까요?`)) clearReports(reports.map(r => r.id), e.currentTarget); };
  async function load() {
    $("homeLoad").disabled = true; $("homeTell").textContent = "확인하고 있어요.";
    try { draw(await Teacher.home()); $("homeTell").textContent = ""; } catch (e) { $("homeTell").textContent = e.message; } finally { $("homeLoad").disabled = false; }
  }
  $("homeLoad").onclick = load;
  $("todo").onclick = e => { const go = e.target.closest("a")?.dataset.go; if (go === "wait" || go === "letter") { e.preventDefault(); history.pushState(null, "", "#town"); Admin.go("town", go); scrollTo({ top: 0, behavior: "instant" }); } if (go === "jin" || go === "works") { e.preventDefault(); history.pushState(null, "", "#manage"); Admin.go("manage", go); } if (go === "report") { e.preventDefault(); $("reports").scrollIntoView({ behavior: "smooth" }); } };
  // 로그인하며 받은 자료를 먼저 보여 주고, 다른 메뉴에 다녀오면 다시 확인
  return { open() { if (!at && Teacher.first) draw(Teacher.first); else load(); } };
}
