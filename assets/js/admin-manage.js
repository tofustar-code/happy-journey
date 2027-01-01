// 활동 관리 : 진진가 퀴즈방 문제를 보고 고치고 지우기, 점수판 새로 시작하기. 전시관 작품 관리는 admin-works.js, 미니게임 기록 관리는 admin-games.js를 펼칠 때 받음
function startManage(Admin) {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc, box = $("jin"), form = $("jinForm"), f = form.elements;
  const SAMPLES = [
    ["수의사가 되려면 국가시험에 합격해야 한다", "간호사가 되려면 국가시험에 합격해야 한다", "약학대학은 4년만 다니면 졸업한다", "약학대학은 6년 과정이에요."],
    ["소방관은 국가직 공무원이다", "판사가 되려면 변호사 자격이 있어야 한다", "변호사가 되려면 반드시 법학과를 졸업해야 한다", "어떤 학과를 졸업해도 법학전문대학원에 지원할 수 있어요."],
    ["비행기 조종사가 되려면 자격증명이 필요하다", "초등학교 교사가 되려면 교원 자격증이 필요하다", "웹툰 작가가 되려면 국가 자격증이 있어야 한다", "웹툰 작가는 자격증 없이 작품으로 도전해요."],
    ["마이스터고는 특수목적고등학교에 들어간다", "특성화고를 졸업해도 대학교에 갈 수 있다", "자율형 사립고는 특수목적고등학교에 들어간다", "자율형 사립고는 자율고예요."]
  ];
  let list = [], fixing = "", loaded = false, size = 30;
  async function run(text, what, body, done) {
    const parts = [...box.querySelectorAll("button,input")];
    parts.forEach(el => { el.disabled = true; }); $("jinTell").textContent = text;
    try {
      const r = await Teacher.ask("admin/jin" + (what && "/" + what), body);
      parts.forEach(el => { el.disabled = false; }); list = r.quizzes; loaded = true; $("jinTell").textContent = done; draw(r.top); return true;
    } catch (e) { parts.forEach(el => { el.disabled = false; }); $("jinTell").textContent = e.message; return false; }
  }
  function draw(top) {
    if (top) $("jinTop").textContent = top.length ? "최고 득점: " + top.slice(0, 5).map(r => `${r.rank}위 ${r.step} ${r.name} ${r.point}점`).join(", ") : "아직 점수를 받은 학생이 없어요.";
    const key = $("jinFind").value.replace(/\s/g, ""), some = list.filter(q => !key || (q.by + q.lines.join("") + q.why).replace(/\s/g, "").includes(key));
    $("jinCount").textContent = `문제 ${some.length}개`;
    $("jinSample").hidden = list.length > 0;
    $("jinRows").innerHTML = some.slice(0, size).map(q => `<li><small>${esc(q.by)} · ${new Date(q.at).toLocaleDateString("ko-KR")} · ${q.tried}명이 풀고 ${q.fooled}명이 속음</small><p>${q.lines.map((t, i) => (i + 1 === q.lie ? "[가짜] " : "[진짜] ") + esc(t)).join("\n")}</p>${q.why ? `<p class="note">${esc(q.why)}</p>` : ""}${q.week ? '<p class="note"><b>이주의 친구 문제로 처음 화면에 나오고 있어요.</b></p>' : ""}<div class="btns"><button class="btn${q.week ? "" : " gold"}" type="button" data-do="week" data-id="${q.id}">${q.week ? "처음 화면에서 내리기" : "이주의 문제로 고르기"}</button><button class="btn" type="button" data-do="fix" data-id="${q.id}">고치기</button><button class="btn" type="button" data-do="remove" data-id="${q.id}">지우기</button></div></li>`).join("");
    $("jinMore").hidden = some.length <= size;
  }
  function fix(q) {
    fixing = q ? q.id : ""; form.reset();
    if (q) { q.lines.forEach((t, i) => { f["j" + (i + 1)].value = t; }); f.jlie.value = q.lie; f.why.value = q.why; }
    $("jinTitle").textContent = q ? `${q.by}의 문제 고치기` : "선생님 문제 내기";
    $("jinGo").textContent = q ? "고친 내용 저장" : "올리기"; $("jinStop").hidden = !q;
    if (q) { form.scrollIntoView({ block: "center" }); f.j1.focus({ preventScroll: true }); }
  }
  form.onsubmit = async e => {
    e.preventDefault();
    const v = { one: f.j1.value, two: f.j2.value, three: f.j3.value, lie: f.jlie.value, why: f.why.value };
    if (await (fixing ? run("고치고 있어요.", "edit", { ...v, id: fixing }, "문제를 고쳤어요. 정답을 바꿨다면 점수도 새로 셈했어요.") : run("올리고 있어요.", "add", { list: [v] }, "문제를 올렸어요."))) fix(null);
  };
  $("jinStop").onclick = () => fix(null);
  $("jinFind").oninput = () => draw();
  $("jinMore").onclick = () => { size += 100; draw(); };
  $("jinLoad").onclick = () => run("문제를 받고 있어요.", "", {}, "");
  $("jinSample").onclick = () => run("넣고 있어요.", "add", { list: SAMPLES.map(([one, two, three, why]) => ({ one, two, three, lie: 3, why })) }, "직업 상식 문제 네 개를 넣었어요.");
  $("jinReset").onclick = () => { if (confirm("모든 학생의 점수와 푼 기록을 지우고 점수판을 새로 시작할까요?\n문제는 그대로 남고, 지운 점수는 되돌릴 수 없어요.")) run("점수판을 비우고 있어요.", "reset", {}, "점수판을 새로 시작했어요. 모든 문제를 다시 풀 수 있어요."); };
  $("jinRows").onclick = e => {
    const b = e.target.closest("[data-do]"), q = b && list.find(x => x.id === b.dataset.id); if (!q) return;
    if (b.dataset.do === "fix") return fix(q);
    if (b.dataset.do === "week") return run("처음 화면에 적용하고 있어요.", "week", { id: q.week ? "" : q.id }, q.week ? "처음 화면에서 내렸어요." : "이주의 친구 문제로 골랐어요. 학생의 처음 화면에는 10분 안에 나와요.");
    if (confirm(`${q.by}의 문제를 지울까요?${q.tried ? "\n이 문제로 얻은 점수도 함께 빠져요." : ""}\n되돌릴 수 없어요.`)) run("지우고 있어요.", "remove", { id: q.id }, "문제를 지웠어요.").then(ok => { if (ok && fixing === q.id) fix(null); });
  };
  box.ontoggle = () => { if (box.open && !loaded) $("jinLoad").onclick(); };
  const works = $("works");
  let room = null;
  const show = async () => {
    if (room) return room.load();
    $("workTell").textContent = "화면을 준비하고 있어요.";
    try { await Admin.need("../../class/library/js/data"); await Admin.need("admin-works"); room ||= startWorks(); room.load(); } catch (e) { $("workTell").textContent = e.message; }
  };
  works.ontoggle = () => { if (works.open) show(); };
  $("workOpen").onclick = () => { works.open = true; works.scrollIntoView({ behavior: "smooth", block: "start" }); };
  // 미니게임 기록 관리도 펼칠 때 admin-games.js를 받음
  const games = $("games");
  let scores = null;
  const play = async () => {
    if (!scores) {
      $("gameTell").textContent = "화면을 준비하고 있어요.";
      try { await Admin.need("admin-games"); scores ||= startGames(); } catch (e) { $("gameTell").textContent = e.message; return; }
    }
    scores.load();
  };
  games.ontoggle = () => { if (games.open) play(); };
  $("gameOpen").onclick = () => { games.open = true; games.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return { open(go) {
    const part = { jin: box, works, games }[go];
    if (!part) return;
    if (part.open) go === "jin" ? $("jinLoad").onclick() : go === "games" ? play() : show(); else part.open = true;
    setTimeout(() => part.scrollIntoView({ block: "start", behavior: "instant" }), 50);
  } };
}
