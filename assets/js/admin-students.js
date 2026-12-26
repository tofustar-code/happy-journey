// 관리자 페이지의 학생 관리 : 로그인한 뒤에만 실행되고, 학생 명단은 그때 서버에서 받아옵니다.
function startStudents() {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc;
  let all = [], open = true, editing = "";
  const picked = new Set();
  const tell = text => { $("stuTell").textContent = text; };
  const order = (a, b) => a.grade - b.grade || a.class_no - b.class_no || a.student_no - b.student_no;

  const stage = Student.stage;
  // 학년을 고르면 재학생은 반과 번호를, 졸업생은 졸업한 해를 받음
  const forms = {};
  ["s", "e"].forEach(p => {
    $(p + "Grade").innerHTML = Array.from({ length: 40 }, (_, i) => `<option value="${i + 1}">${stage(i + 1)}</option>`).join("");
    const fit = forms[p] = keep => {
      const g = +$(p + "Grade").value, old = g > 3;
      $(p + "Class").required = $(p + "No").required = !old;
      $(p + "Grad").required = old; $(p + "Grad").closest("label").hidden = !old;
      if (old && !keep) $(p + "Grad").value = Student.schoolYear() + 4 - g;
    };
    $(p + "Grade").onchange = () => fit(); fit();
  });
  const input = p => ({ grade: $(p + "Grade").value, class_no: $(p + "Class").value, student_no: $(p + "No").value, name: $(p + "Name").value.trim(), grad_year: +$(p + "Grade").value > 3 ? $(p + "Grad").value : "" });

  // 서버 작업 : 하는 동안 버튼을 잠그고, 받은 최신 명단으로 다시 그림
  async function run(text, what, body, done) {
    const parts = [...$("students").querySelectorAll("button,input,select,textarea")];
    parts.forEach(el => { el.disabled = true; }); tell(text);
    try {
      const r = await Teacher.students(what, body);
      all = r.students.sort(order); open = r.join;
      const ids = new Set(all.map(s => s.id));
      picked.forEach(id => { if (!ids.has(id)) picked.delete(id); });
      tell(done ? done(r) : "");
      return true;
    } catch (e) {
      tell(e.message);
      return false;
    } finally { parts.forEach(el => { el.disabled = false; }); if (open !== undefined && $("stuBox").dataset.on) draw(); }
  }

  const visible = () => {
    const name = $("fName").value.trim();
    return all.filter(s => (!$("fGrade").value || s.grade === $("fGrade").value) && (!$("fClass").value || s.class_no === $("fClass").value) && s.name.includes(name));
  };
  function options(id, key, unit) {
    const now = $(id).value, list = [...new Set(all.map(s => s[key]).filter(Boolean))].sort((a, b) => a - b);
    $(id).innerHTML = `<option value="">전체</option>` + list.map(v => `<option value="${esc(v)}">${key === "grade" ? stage(v) : esc(v) + unit}</option>`).join("");
    if (list.includes(now)) $(id).value = now;
  }
  function draw() {
    if (!all.length) $("stuNew").open = true;
    options("fGrade", "grade", "학년"); options("fClass", "class_no", "반");
    $("stuBox").hidden = $("stuJoin").hidden = false;
    $("stuJoin").textContent = open ? "학생이 직접 가입: 받는 중 (누르면 멈춤)" : "학생이 직접 가입: 멈춤 (누르면 받기)";
    rows();
  }
  function rows() {
    const list = visible();
    $("stuRows").innerHTML = list.map(s => `<tr><td><input type="checkbox" data-pick="${s.id}" aria-label="${esc(s.name)} 고르기"${picked.has(s.id) ? " checked" : ""}></td><td>${stage(s.grade)}${+s.grade > 3 ? ` <small>(${esc(s.grad_year)} 졸업)</small>` : s.fresh === false ? " <small>(반 확인 전)</small>" : ""}</td><td>${esc(s.class_no)}</td><td>${esc(s.student_no)}</td><td><b>${esc(s.name)}</b></td><td>${s.first_pin ? "초기 번호 0000" : "바꿈"}</td><td>${+s.stamps}</td><td>${s.last_at ? new Date(s.last_at).toLocaleDateString("ko-KR") : "아직 없음"}</td><td><button class="btn" type="button" data-edit="${s.id}">고치기</button></td></tr>`).join("")
      || `<tr><td colspan="9">${all.length ? "조건에 맞는 학생이 없어요." : "아직 등록한 학생이 없어요."}</td></tr>`;
    count();
  }
  // 화면에 보이는 학생만 대상으로 삼아, 가려진 학생을 모르고 지우지 않게 함
  const chosen = () => visible().filter(s => picked.has(s.id));
  function count() {
    const list = visible(), n = chosen().length;
    $("stuCount").textContent = `${list.length}명 가운데 ${n}명 고름`;
    $("stuReset").disabled = $("stuRemove").disabled = !n;
    $("stuAll").checked = n > 0 && n === list.length;
  }
  const names = list => list.slice(0, 5).map(s => s.name).join(", ") + (list.length > 5 ? ` 외 ${list.length - 5}명` : "");

  const start = () => { $("stuBox").dataset.on = "1"; load(); };
  $("stuLoad").onclick = start;
  async function load() { if (!await run("학생 명단을 받고 있어요.", "", {}, () => "") && !all.length) $("stuBox").hidden = $("stuJoin").hidden = true; }
  $("stuJoin").onclick = () => run("바꾸고 있어요.", "open", { open: !open }, r => r.join ? "이제 학생이 직접 가입할 수 있어요." : "가입을 멈췄어요. 이미 가입한 학생은 그대로 쓸 수 있어요.");
  $("fGrade").onchange = $("fClass").onchange = rows; $("fName").oninput = rows;
  $("stuRows").onchange = e => { const id = e.target.dataset.pick; if (!id) return; e.target.checked ? picked.add(id) : picked.delete(id); count(); };
  $("stuAll").onchange = e => { visible().forEach(s => e.target.checked ? picked.add(s.id) : picked.delete(s.id)); rows(); };

  $("stuOne").onsubmit = async e => {
    e.preventDefault();
    const s = input("s"); let got = {};
    if (await run("등록하고 있어요.", "add", { list: [s] }, r => (got = r).twins?.length ? "" : r.added ? `${s.name} 학생을 등록했어요. 처음 핀번호는 0000이에요.` : r.moved ? `지난해부터 있던 ${s.name} 학생의 반과 번호를 고쳤어요.` : "이미 등록한 학생이거나, 이름이 같아 누구인지 가릴 수 없어요.")) { await askTwins(got); $("sName").value = ""; $("sNo").value = ""; $("sNo").focus(); }
  };
  // 같은 학년에 같은 이름이 이미 있을 때 : 반이 바뀐 학생인지 다른 학생인지 선생님께 물음
  async function askTwins(r, tail = "") {
    if (!r.twins?.length) return tail;
    const lines = r.twins.slice(0, 12).map(t => `${t.name}: 지금 ${t.was} → 새 명단 ${t.class_no}반 ${t.student_no}번`).join("\n"), rest = r.twins.length > 12 ? `\n외 ${r.twins.length - 12}명` : "", list = r.twins.map(({ was, ...v }) => v);
    if (confirm(`같은 학년에 같은 이름이 이미 있어요.\n${lines}${rest}\n\n반이나 번호가 바뀐 같은 학생이면 [확인]을 누르세요. 여권은 그대로 두고 자리만 고쳐요.`)) return run("자리를 고치고 있어요.", "add", { list, same: "move" }, x => `${tail} ${x.moved}명은 반과 번호를 고쳤어요.${unsure(x)}`);
    if (confirm("그러면 이름만 같은 다른 학생으로 새로 등록할까요?\n[취소]를 누르면 이 학생들은 등록하지 않아요.")) return run("등록하고 있어요.", "add", { list, same: "new" }, x => `${tail} 이름이 같은 ${x.added}명을 새로 등록했어요.`);
    tell(`${tail} 이름이 같은 ${r.twins.length}명은 등록하지 않았어요.`);
  }
  const unsure = r => r.unsure?.length ? ` 이름이 같은 학생이 여럿이라 넣지 않았어요: ${r.unsure.join(", ")}. 명단에서 직접 고쳐 주세요.` : "";
  const early = list => { const m = new Date().getMonth(); return m > 1 || !list.some(s => +s.grade <= 3) || confirm("학년은 3월 1일에 저절로 한 학년 올라가요.\n지금(2월까지) 새 학년 명단을 넣으면 3월에 한 학년이 더 올라가요.\n\n올해 학년 그대로의 명단이면 [확인]을 누르세요."); };
  $("stuMany").onsubmit = async e => {
    e.preventDefault();
    const list = [], bad = [];
    $("sList").value.split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) return;
      const g = line.trim().match(/^((?:19|20)\d\d)(?:년)?(?:\s*졸업)?[\s,]+(.{1,20})$/), year = Student.schoolYear();
      if (g && +g[1] <= year) return void list.push({ grade: year + 4 - g[1], grad_year: g[1], name: g[2].trim() });
      const m = line.trim().match(/^([1-3])(?:학년)?[\s,]+(\d{1,2})반?[\s,]+(\d{1,2})번?[\s,]+(.{1,20})$/);
      if (m) list.push({ grade: m[1], class_no: m[2], student_no: m[3], name: m[4].trim() }); else bad.push(i + 1);
    });
    if (bad.length) return tell(`${bad.slice(0, 8).join(", ")}번째 줄을 확인해 주세요. ‘학년 반 번호 이름’ 순서로, 졸업생은 ‘졸업한 해 이름’ 순서로 적어요. 아직 아무도 등록하지 않았어요.`);
    if (!list.length) return tell("등록할 학생을 적어 주세요.");
    if (!early(list)) return;
    let got = {}, said = "";
    if (await run(`${list.length}명을 등록하고 있어요.`, "add", { list }, r => (got = r, said = `${r.added}명을 등록했어요.${r.moved ? ` ${r.moved}명은 반과 번호를 고쳤어요.` : ""}${r.skipped ? ` 이미 있는 ${r.skipped}명은 건너뛰었어요.` : ""}${unsure(r)}${r.added ? " 새로 등록한 학생의 처음 핀번호는 0000이에요." : ""}`))) { $("sList").value = ""; await askTwins(got, said); }
  };
  $("stuReset").onclick = () => {
    const list = chosen();
    if (confirm(`${names(list)} 학생의 핀번호를 0000으로 되돌릴까요?\n여권 기록은 그대로 있고, 자동 로그인은 풀려요.`)) run("초기화하고 있어요.", "reset", { ids: list.map(s => s.id) }, () => { picked.clear(); return `${list.length}명의 핀번호를 0000으로 되돌렸어요.`; });
  };
  $("stuRemove").onclick = () => {
    const list = chosen();
    if (confirm(`${names(list)} 학생을 삭제할까요? (모두 ${list.length}명)\n여권 기록과 소식 마을에 쓴 글도 함께 지워지고, 되돌릴 수 없어요.`)) run("삭제하고 있어요.", "remove", { ids: list.map(s => s.id) }, r => `${r.removed}명을 삭제했어요.`);
  };

  $("stuRows").onclick = e => {
    const b = e.target.closest("[data-edit]"), s = b && all.find(x => x.id === b.dataset.edit);
    if (!s) return;
    editing = s.id;
    $("eGrade").value = s.grade; $("eClass").value = s.class_no; $("eNo").value = s.student_no; $("eName").value = s.name; $("eGrad").value = s.grad_year || ""; forms.e(true);
    $("stuEdit").showModal();
  };
  $("eClose").onclick = () => $("stuEdit").close();
  $("stuEditForm").onsubmit = e => {
    e.preventDefault(); $("stuEdit").close();
    run("고치고 있어요.", "edit", { id: editing, ...input("e") }, () => "학생 정보를 고쳤어요.");
  };
  return { open() { if (!all.length) start(); } };
}

// 관리자 페이지의 소식 관리 : 학생과 졸업생의 글을 확인하고 공개합니다.
function startTown() {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc;
  const NAMES = { news: "기쁜 소식", info: "진로·진학 정보", month: "이달의 질문", ask: "선배에게 묻기", meet: "선배와 만남", story: "선배의 길", letter: "두부쌤께 편지", plan: "진학 일정" };
  const TABS = { wait: "확인할 글", letter: "두부쌤께 편지", all: "모든 글" };
  // 이달의 질문을 고르면 그 달의 질문을 미리 적어 둠 (1월부터 12월)
  const MONTHLY = ["올해 꼭 해 보고 싶은 도전은 무엇인가요?", "지난 한 해, 가장 뿌듯했던 순간은 언제인가요?", "새 학년의 나를 한 낱말로 소개한다면?", "요즘 시간 가는 줄 모르고 빠져드는 일은 무엇인가요?", "고마운 어른이나 닮고 싶은 사람은 누구인가요?", "하루만 다른 직업으로 살아 본다면 무엇을 해 볼까요?", "방학에 배워 보고 싶은 것은 무엇인가요?", "실패했지만 배운 것이 있었던 경험을 들려주세요.", "친구가 말해 준 나의 강점은 무엇인가요?", "10년 뒤의 나는 어떤 아침을 보내고 있을까요?", "진로 때문에 고민될 때 나는 어떻게 하나요?", "올해의 나에게 상을 준다면 어떤 상을 줄까요?"];
  let posts = [], more = {}, tab = "wait", size = 30, loaded = false, fixing = "";
  async function run(text, what, body, done) {
    const parts = [...$("town").querySelectorAll("button,input,select,textarea")];
    parts.forEach(el => { el.disabled = true; }); $("townTell").textContent = text;
    try {
      const r = await Teacher.town(what, { ...body, size });
      posts = r.posts; more = r.more; loaded = true; $("townBox").hidden = false; $("townTell").textContent = done; parts.forEach(el => { el.disabled = false; }); draw(); return true;
    } catch (e) { $("townTell").textContent = e.message; parts.forEach(el => { el.disabled = false; }); return false; }
  }
  const title = p => p.parent ? `댓글: ${posts.find(x => x.id === p.parent)?.title || ""}` : p.title;
  // 답장하지 않은 편지 : 마지막 말이 선생님이 아닌 편지
  const unread = () => posts.filter(p => p.kind === "letter" && !p.parent && ![...posts.filter(x => x.parent === p.id)].at(-1)?.teacher).length;
  function draw() {
    const waiting = posts.filter(p => p.status === "wait");
    $("townTabs").innerHTML = Object.entries(TABS).map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${t}${k === "wait" ? ` ${waiting.length}` : k === "letter" && unread() ? ` (답장 전 ${unread()})` : ""}</button>`).join("");
    const list = tab === "wait" ? waiting : posts.filter(p => (tab === "all" ? p.kind !== "letter" : p.kind === "letter") && !p.parent).flatMap(p => [p, ...posts.filter(x => x.parent === p.id)]);
    $("townRows").innerHTML = list.map(p => `<li class="${p.status}"><small>${NAMES[p.kind]}${p.tag ? ` (${esc(p.tag)})` : ""}${p.meet_at ? ` (${esc(p.meet_at)})` : ""} · ${esc(Student.who(p.real || p.who))}${p.teacher ? "" : ` · 화면 이름: ${esc(Student.who(p.who))}`} · ${new Date(p.at).toLocaleDateString("ko-KR")} · ${p.kind === "letter" ? "비밀 편지" : { wait: "확인 전", ok: "공개", hide: "비공개" }[p.status]}</small><b>${esc(title(p))}</b><p>${esc(p.body)}</p>${p.joined?.length ? `<p class="note">참여 신청 ${p.joined.length}명: ${esc(p.joined.map(Student.who).join(", "))}</p>` : ""}${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">${esc(p.link)}</a>` : ""}<div class="btns">${p.kind !== "letter" && p.status !== "ok" ? `<button class="btn main" type="button" data-do="ok" data-id="${p.id}">공개하기</button>` : ""}${p.kind !== "letter" && p.status !== "hide" ? `<button class="btn" type="button" data-do="hide" data-id="${p.id}">비공개로 두기</button>` : ""}${p.parent ? "" : `<button class="btn" type="button" data-do="reply" data-id="${p.id}">${p.kind === "letter" ? "답장 쓰기" : "댓글 쓰기"}</button>`}${p.teacher && !p.parent ? `<button class="btn" type="button" data-do="fix" data-id="${p.id}">고치기</button>` : ""}<button class="btn" type="button" data-do="remove" data-id="${p.id}">지우기</button></div></li>`).join("") || `<li>${tab === "wait" ? "확인할 글이 없어요." : "아직 글이 없어요."}</li>`;
    $("townMore").hidden = tab === "wait" || !(tab === "letter" ? more.letter : Object.keys(more).some(k => k !== "letter"));
  }
  $("townLoad").onclick = () => run("새 글을 받고 있어요.", "", {}, "");
  $("townMore").onclick = () => { size += 100; run("지난 글을 받고 있어요.", "", {}, ""); };
  $("townTabs").onclick = e => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; draw(); } };
  const fit = () => {
    const k = $("tKind").value, meet = k === "meet", plan = k === "plan", q = MONTHLY[new Date().getMonth()];
    $("tWhen").required = meet; $("tWhen").closest("label").hidden = !meet;
    $("tFrom").required = plan; $("tDays").hidden = !plan; $("tGuestBox").hidden = k !== "info";
    $("tLinkText").textContent = meet ? "만남 주소 (줌, 구글 미트 등. 아직 없으면 비워 두고 나중에 고쳐요)" : "관련 주소 (없으면 비워 두세요)";
    if (k === "month" && !$("tTitle").value) { $("tTitle").value = q; $("tBody").value = "짧게 한 줄만 적어도 좋아요. 선배들의 답도 기다려요."; }
    else if (k !== "month" && $("tTitle").value === q) $("tTitle").value = $("tBody").value = "";
  };
  $("tKind").onchange = fit; fit();
  const form = $("townForm");
  // 올린 글 고치기 : 위쪽 글쓰기 칸에 그대로 불러옴. 종류는 바꾸지 않음
  function fix(p) {
    fixing = p ? p.id : ""; form.reset(); delete form.dataset.typed;
    if (p) { $("tKind").value = p.kind; $("tTitle").value = p.title; $("tBody").value = p.body; $("tLink").value = p.link; $("tWhen").value = p.kind === "meet" ? p.meet_at.replace(" ", "T") : ""; $("tGuest").checked = Boolean(p.tag);
      if (p.kind === "plan") [$("tFrom").value, $("tTo").value] = p.meet_at.split("~"); }
    fit();
    $("tKind").closest("label").hidden = Boolean(p); $("tStop").hidden = $("tEdit").hidden = !p;
    $("tEdit").textContent = p ? `‘${p.title}’ 글을 고치고 있어요. 댓글과 참여 신청은 그대로 있어요.` : "";
    $("tGo").textContent = p ? "고친 내용 저장" : "올리기";
    form.closest("details").open = Boolean(p);
    if (p) { form.closest("details").scrollIntoView({ block: "center" }); $("tTitle").focus({ preventScroll: true }); }
  }
  $("tStop").onclick = () => fix(null);
  // 쓰던 글이 있을 때 창을 닫거나 다른 화면으로 가면 한 번 물어봄
  $("townBox").addEventListener("input", e => { const f = e.target.closest("form"); if (f) f.dataset.typed = "1"; });
  addEventListener("beforeunload", e => { if ($("townBox").querySelector("form[data-typed]")) e.preventDefault(); });
  $("townForm").onsubmit = async e => {
    e.preventDefault();
    if (await run(fixing ? "고치고 있어요." : "올리고 있어요.", fixing ? "edit" : "write", { id: fixing, kind: $("tKind").value, title: $("tTitle").value, body: $("tBody").value, link: $("tLink").value, guest: $("tGuest").checked,
      meet_at: $("tKind").value === "plan" ? `${$("tFrom").value}~${$("tTo").value || $("tFrom").value}` : $("tWhen").value.replace("T", " ") },  fixing ? "글을 고쳤어요." : "글을 올렸어요.")) fix(null);
  };
  $("townRows").onclick = e => {
    const b = e.target.closest("[data-do]"); if (!b) return;
    const { do: what, id } = b.dataset, p = posts.find(x => x.id === id);
    if (what === "ok" || what === "hide") return run("바꾸고 있어요.", "status", { id, status: what }, what === "ok" ? "공개했어요." : "비공개로 두었어요. 쓴 사람에게는 보여요.");
    if (what === "fix") return fix(p);
    if (what === "remove") { if (confirm(`‘${title(p)}’ 글을 지울까요?\n댓글도 함께 지워지고, 되돌릴 수 없어요.`)) run("지우고 있어요.", "remove", { id }, "지웠어요."); return; }
    if (b.closest("li").querySelector("form")) return;
    const f = document.createElement("form");
    f.innerHTML = '<textarea class="input" rows="3" maxlength="1500" aria-label="답글" required></textarea><div><button class="btn main">보내기</button></div>';
    f.onsubmit = x => { x.preventDefault(); run("보내고 있어요.", "write", { parent: id, body: f.querySelector("textarea").value }, "보냈어요."); };
    b.closest("li").append(f); f.querySelector("textarea").focus();
  };
  return { open(t) { if (t && TABS[t]) tab = t; if (!loaded) run("새 글을 받고 있어요.", "", {}, ""); else if (t) draw(); } };
}

// 보호자·교직원 입구 : 주소를 복사하거나 가정통신문에 넣을 QR코드 그림을 만듦
function startGate() {
  "use strict";
  const $ = id => document.getElementById(id), url = Student.BASE + "guest/index.html";
  $("gateCopy").onclick = async () => Journey.toast(await Journey.copy(url) ? "입구 주소를 복사했어요." : "복사하지 못했어요.");
  $("gateQr").onclick = () => {
    if (typeof qrcode === "undefined") return Journey.toast("인터넷 연결을 확인하고 다시 해 주세요.");
    const q = qrcode(0, "M"); q.addData(url); q.make();
    const n = q.getModuleCount(), k = Math.floor(900 / (n + 8)), c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = c.height = k * (n + 8); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.width); x.fillStyle = "#000";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + 4) * k, (i + 4) * k, k, k);
    const d = document.createElement("dialog"), png = c.toDataURL();
    d.className = "stu-edit"; d.setAttribute("aria-label", "입구 QR코드");
    d.innerHTML = `<h3>보호자·교직원 입구 QR코드</h3><img src="${png}" alt="보호자·교직원 입구로 가는 QR코드" style="display:block;width:100%"><p class="note">${url}</p><div class="btns"><a class="btn main" href="${png}" download="보호자·교직원 입구 QR코드.png">그림으로 저장</a><button class="btn" type="button">닫기</button></div>`;
    d.querySelector("button").onclick = () => d.close(); d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  };
}

// 담임 등록 : 등록 번호는 만든 직후에 한 번만 보임 (서버에는 원문이 남지 않음)
function startClass() {
  "use strict";
  const $ = id => document.getElementById(id), box = $("homeroom"), STATE = { ok: "사용 중", wait: "등록 번호를 기다리는 중", late: "등록 번호가 지났어요" };
  let list = [], loaded = false;
  async function run(what, body, done) {
    const parts = [...box.querySelectorAll("button,input,select")];
    parts.forEach(x => { x.disabled = true; }); $("clsTell").textContent = "처리하고 있어요.";
    try {
      const r = await Teacher.ask("admin/class" + (what && "/" + what), body || {});
      list = r.classes; loaded = true;
      if (what !== "add" && what !== "code") $("supUrl").value = r.support;
      $("clsTell").textContent = done || "";
      $("clsCode").hidden = !r.code;
      if (r.code) $("clsCode").innerHTML = `<p>${r.grade}학년 ${r.class_no}반 담임께 드릴 등록 번호</p><p class="big">${r.code.slice(0, 4)} ${r.code.slice(4)}</p><p class="note">지금 한 번만 보여요. 7일 안에 담임 선생님께 직접 알려 주세요. 단체방에는 올리지 마세요.</p>`;
    } catch (e) { $("clsTell").textContent = e.message; }
    finally { parts.forEach(x => { x.disabled = false; }); draw(); }
  }
  function draw() {
    $("clsRows").innerHTML = list.map(c => `<li><b>${c.grade}학년 ${c.class_no}반</b><p>${STATE[c.state]}${c.last_at ? ` · 마지막 로그인 ${new Date(c.last_at).toLocaleDateString("ko-KR")}` : ""}</p><div class="btns"><button class="btn" type="button" data-do="code" data-id="${c.id}">새 등록 번호</button><button class="btn" type="button" data-do="remove" data-id="${c.id}">지우기</button></div></li>`).join("") || "<li>등록한 담임이 없어요.</li>";
  }
  box.addEventListener("toggle", () => { if (box.open && !loaded) run(""); });
  $("clsForm").onsubmit = e => { e.preventDefault(); run("add", { grade: $("clsGrade").value, class_no: $("clsNo").value }); };
  $("supForm").onsubmit = e => { e.preventDefault(); run("support", { url: $("supUrl").value.trim() }, "주소를 저장했어요. 5분 안에 화면에 반영돼요."); };
  $("clsRows").onclick = e => {
    const b = e.target.closest("[data-do]"); if (!b) return;
    if (confirm(b.dataset.do === "code" ? "새 등록 번호를 만들까요? 지금 쓰는 핀번호와 로그인은 바로 끊겨요." : "이 반의 담임 등록을 지울까요? 바로 열 수 없게 돼요. 학생 기록은 그대로예요.")) run(b.dataset.do, { id: b.dataset.id }, b.dataset.do === "remove" ? "지웠어요." : "");
  };
}

// 진진가퀴즈방 관리 : 문제를 보고 고치고 지우기, 점수판 새로 시작하기
function startJin() {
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
    $("jinRows").innerHTML = some.slice(0, size).map(q => `<li><small>${esc(q.by)} · ${new Date(q.at).toLocaleDateString("ko-KR")} · ${q.tried}명이 풀고 ${q.fooled}명이 속음</small><p>${q.lines.map((t, i) => (i + 1 === q.lie ? "[가짜] " : "[진짜] ") + esc(t)).join("\n")}</p>${q.why ? `<p class="note">${esc(q.why)}</p>` : ""}<div class="btns"><button class="btn" type="button" data-do="fix" data-id="${q.id}">고치기</button><button class="btn" type="button" data-do="remove" data-id="${q.id}">지우기</button></div></li>`).join("");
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
    if (confirm(`${q.by}의 문제를 지울까요?${q.tried ? "\n이 문제로 얻은 점수도 함께 빠져요." : ""}\n되돌릴 수 없어요.`)) run("지우고 있어요.", "remove", { id: q.id }, "문제를 지웠어요.").then(ok => { if (ok && fixing === q.id) fix(null); });
  };
  box.ontoggle = () => { if (box.open && !loaded) $("jinLoad").onclick(); };
  return { open() { box.open = true; if (loaded) $("jinLoad").onclick(); setTimeout(() => box.scrollIntoView({ block: "start", behavior: "instant" }), 50); } };
}

// 관리자 첫 화면 : 지금 확인할 일의 개수와 알아 둘 것
function startHome(town, jin) {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc, talk = "../counsel/booking/teacher.html";
  let at = 0;
  function draw(h) {
    at = Date.now();
    const card = (n, name, more, href, go = "") => `<a href="${href}" data-go="${go}"${n && go !== "all" ? ' class="has"' : ""}><span>${name}</span><b>${n}</b><small>${more}</small></a>`;
    const known = h.version !== undefined; // 예전 서버 코드는 개수를 알려 주지 않음
    $("todo").innerHTML = known ? card(h.wait, "확인할 글", "공개해야 모두에게 보여요", "#town", "wait") + card(h.letters, "답장 전 편지", "학생과 선생님만 봐요", "#town", "letter")
      + card(h.requested, "새 상담 신청", "확정을 기다려요", talk) + card(h.today, "오늘 상담", "상담 관리에서 봐요", talk) + card(h.quiz || 0, "새 진진가 문제", "하루 사이 학생이 낸 문제", "#manage", "jin") + card((h.reports || []).length, "화면 오류 신고", "어느 기기에서 이상한지 봐요", "#home", "report") + card(h.students, "등록한 학생", h.first ? `핀번호를 정하기 전 ${h.first}명` : "모두 핀번호를 정했어요", "#students", "all") : "";
    showReports(h.reports || []);
    const memo = [];
    if (h.old) memo.push(['구글 서버 코드가 예전 것이에요. ‘01_구글 서버 바꾸는 순서.txt’를 따라 새 코드를 넣어 주세요. 그때까지 소식 마을과 자동 진급은 쓸 수 없어요.', 1]);
    if (known) {
      memo.push([h.join ? "학생이 직접 가입할 수 있어요. 모두 가입했다면 학생 관리에서 멈춰 주세요." : "학생이 직접 가입하는 것을 멈춰 두었어요."]);
      if (h.meet) memo.push([`다음 선배와 만남: ${h.meet.at} ‘${h.meet.title}’, 참여 신청 ${h.meet.joined}명`]);
      memo.push([h.month ? "이번 달 질문을 올렸어요." : "이번 달 ‘이달의 질문’을 아직 올리지 않았어요."]);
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
    return { "index.html": "처음 화면", "join/index.html": "로그인과 가입", "passport/index.html": "나의 여권", "town/index.html": "소식 마을", "class/index.html": "진로 수업", "activity/index.html": "진로 활동", "game/index.html": "진로 게임", "counsel/index.html": "진로 상담", "guest/index.html": "보호자·교직원 입구" }[p] || (s ? s.name : p);
  }
  async function clearReports(ids, b) {
    b.disabled = true;
    try { const r = await Teacher.ask("admin/report/remove", { ids }); if (Teacher.first) Teacher.first.reports = r.reports; draw({ ...Teacher.first, reports: r.reports }); $("homeTell").textContent = "지웠어요."; }
    catch (e) { $("homeTell").textContent = e.message; } finally { b.disabled = false; }
  }
  $("reportRows").onclick = e => { const b = e.target.closest("[data-id]"); if (b) clearReports([b.dataset.id], b); };
  $("reportClear").onclick = e => { if (confirm(`신고 ${reports.length}건을 모두 지울까요?`)) clearReports(reports.map(r => r.id), e.currentTarget); };
  async function load() {
    $("homeLoad").disabled = true; $("homeTell").textContent = "새로 확인하고 있어요.";
    try { draw(await Teacher.home()); $("homeTell").textContent = ""; } catch (e) { $("homeTell").textContent = e.message; } finally { $("homeLoad").disabled = false; }
  }
  $("homeLoad").onclick = load;
  $("todo").onclick = e => { const go = e.target.closest("a")?.dataset.go; if (go === "wait" || go === "letter") town.open(go); if (go === "jin") jin.open(); if (go === "report") { e.preventDefault(); $("reports").scrollIntoView({ behavior: "smooth" }); } };
  // 로그인하며 받은 자료를 먼저 보여 주고, 다른 메뉴에 다녀오면 다시 확인
  return { open() { if (!at && Teacher.first) draw(Teacher.first); else load(); } };
}
