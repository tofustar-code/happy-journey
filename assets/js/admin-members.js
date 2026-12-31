// 관리자 페이지의 회원 관리 : 학생, 졸업생, 보호자, 교직원. 명단은 로그인한 뒤 이 메뉴를 열 때만 서버에서 받아옵니다.
function startMembers(Admin) {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc;
  let all = [], open = true, editing = "", kind = "stu", loaded = false;
  const grad = () => kind === "grad", mine = s => (+s.grade > 3) === grad();
  const picked = new Set();
  const tell = text => { $("stuTell").textContent = text; };
  const order = (a, b) => a.grade - b.grade || (a.grade > 3 ? (a.grad_year - b.grad_year) : 0) || a.class_no - b.class_no || a.student_no - b.student_no;

  const stage = Student.stage;
  // 학년을 고르면 재학생은 반과 번호를, 졸업생은 졸업한 해를 받음
  const forms = {};
  ["s", "e"].forEach(p => {
    const grades = forms[p + "List"] = (from, to) => { $(p + "Grade").innerHTML = Array.from({ length: to - from + 1 }, (_, i) => `<option value="${from + i}">${stage(from + i)}</option>`).join(""); }; grades(1, 40);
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
    const parts = [...$("stuPane").querySelectorAll("button,input,select,textarea"), ...$("kinds").children];
    parts.forEach(el => { el.disabled = true; }); tell(text);
    try {
      const r = await Teacher.students(what, body);
      all = r.students.sort(order); open = r.join; loaded = true; tabs();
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
    return all.filter(s => mine(s) && (!only || s.fresh === false) && (!$("fGrade").value || s.grade === $("fGrade").value) && (!$("fClass").value || String(grad() ? s.grad_year : s.class_no) === $("fClass").value) && s.name.includes(name));
  };
  function options(id, key, unit) {
    const now = $(id).value, list = [...new Set(all.filter(mine).map(s => String(s[key] || "")).filter(Boolean))].sort((a, b) => a - b);
    $(id).innerHTML = `<option value="">전체</option>` + list.map(v => `<option value="${esc(v)}">${key === "grade" ? stage(v) : esc(v) + unit}</option>`).join("");
    if (list.includes(now)) $(id).value = now;
  }
  // 새 학년 준비 : 2월 1일 전에는 다음 진급을 미리 알리고, 그 뒤에는 새 반을 확인하지 않은 학생을 챙김
  let only = false;
  function yearBox() {
    const box = $("stuUp"), kids = all.filter(s => +s.grade <= 3), left = kids.filter(s => s.fresh === false).length, n = g => kids.filter(s => +s.grade === g).length;
    if (!left) only = false;
    box.hidden = grad() || !kids.length; if (box.hidden) return;
    box.innerHTML = left ? `<h3>새 학년 준비: 새 반을 확인할 학생 ${left}명</h3><ol><li>학년은 2월 1일에 저절로 올라갔어요. 3학년은 졸업생으로 옮겨졌어요.</li><li>새 반 배정표가 나오면 ‘새 명단 넣기’에서 학년, 반, 번호, 이름을 한꺼번에 붙여 넣어요. 여권은 그대로 이어져요.</li><li>명단을 넣지 않아도 학생이 로그인하면 새 반과 번호를 물어봐요. 새 반을 모르는 동안에는 지난 학년의 반과 번호로 들어와요.</li></ol><div class="btns"><button class="btn main" type="button" data-up="list">새 명단 넣기</button><button class="btn" type="button" data-up="only" aria-pressed="${only}">${only ? "모든 학생 보기" : "확인할 학생만 보기"}</button></div>`
      : `<h3>다음 진급: ${Student.schoolYear() + 1}년 2월 1일</h3><p>1학년 ${n(1)}명은 2학년, 2학년 ${n(2)}명은 3학년이 되고, 3학년 ${n(3)}명은 졸업생으로 옮겨져요. 새 반 명단은 2월 1일이 지난 뒤에 넣어 주세요.</p>`;
  }
  $("stuUp").onclick = e => {
    const b = e.target.closest("[data-up]"); if (!b) return;
    if (b.dataset.up === "only") { only = !only; picked.clear(); draw(); $("stuUp").querySelector("[data-up=only]").focus({ preventScroll: true }); }
    else { $("stuNew").open = true; $("sList").scrollIntoView({ block: "center" }); $("sList").focus({ preventScroll: true }); }
  };
  function draw() {
    yearBox();
    if (!all.some(mine)) $("stuNew").open = true;
    options("fGrade", "grade", "학년"); options("fClass", grad() ? "grad_year" : "class_no", grad() ? "년" : "반");
    $("stuBox").hidden = false; $("stuJoin").hidden = grad();
    $("stuJoin").textContent = open ? "학생이 직접 가입: 받는 중 (누르면 멈춤)" : "학생이 직접 가입: 멈춤 (누르면 받기)";
    rows();
  }
  function rows() {
    const list = visible();
    const pin = s => !s.first_pin ? "본인이 정함" : s.temp === "ok" ? "임시 번호" : s.temp === "late" ? "임시 번호 기한 지남" : "0000 (처음 번호)";
    $("stuHead").innerHTML = `<tr><th><input type="checkbox" id="stuAll" aria-label="보이는 회원 모두 고르기"></th>${(grad() ? ["졸업한 해", "지금"] : ["학년", "반", "번호"]).concat("이름", "핀번호", "도장", "마지막 기록", "").map(t => `<th>${t}</th>`).join("")}</tr>`;
    $("stuRows").innerHTML = list.map(s => `<tr><td><input type="checkbox" data-pick="${s.id}" aria-label="${esc(s.name)} 고르기"${picked.has(s.id) ? " checked" : ""}></td>${grad() ? `<td>${esc(s.grad_year)}년</td><td>${stage(s.grade)}</td>` : `<td>${stage(s.grade)}${s.fresh === false ? " <small>(반 확인 전)</small>" : ""}</td><td>${esc(s.class_no)}</td><td>${esc(s.student_no)}</td>`}<td><b>${esc(s.name)}</b></td><td>${pin(s)}</td><td>${+s.stamps}</td><td>${s.last_at ? new Date(s.last_at).toLocaleDateString("ko-KR") : "아직 없음"}</td><td><button class="btn" type="button" data-edit="${s.id}">고치기</button></td></tr>`).join("")
      || `<tr><td colspan="9">${all.some(mine) ? "조건에 맞는 사람이 없어요." : grad() ? "아직 등록한 졸업생이 없어요." : "아직 등록한 학생이 없어요."}</td></tr>`;
    count();
  }
  // 화면에 보이는 학생만 대상으로 삼아, 가려진 학생을 모르고 지우지 않게 함
  const chosen = () => visible().filter(s => picked.has(s.id));
  function count() {
    const list = visible(), n = chosen().length;
    $("stuCount").textContent = `${list.length}명 가운데 ${n}명 고름`;
    $("stuReset").disabled = $("stuRemove").disabled = !n; $("stuLetter").disabled = !list.length;
    $("stuLetter").textContent = n ? `안내장 만들기 (고른 ${n}명)` : `안내장 만들기 (보이는 ${list.length}명)`;
    $("stuAll").checked = n > 0 && n === list.length;
  }
  const names = list => list.slice(0, 5).map(s => s.name).join(", ") + (list.length > 5 ? ` 외 ${list.length - 5}명` : "");

  const start = () => { $("stuBox").dataset.on = "1"; load(); };
  $("stuLoad").onclick = start;
  async function load() { if (!await run("학생 명단을 받고 있어요.", "", {}, () => "") && !loaded) $("stuBox").hidden = $("stuJoin").hidden = true; }
  $("stuJoin").onclick = () => run("바꾸고 있어요.", "open", { open: !open }, r => r.join ? "이제 학생이 직접 가입할 수 있어요." : "가입을 멈췄어요. 이미 가입한 학생은 그대로 쓸 수 있어요.");
  $("fGrade").onchange = $("fClass").onchange = rows; $("fName").oninput = rows;
  $("stuRows").onchange = e => { const id = e.target.dataset.pick; if (!id) return; e.target.checked ? picked.add(id) : picked.delete(id); count(); };
  $("stuHead").onchange = e => { visible().forEach(s => e.target.checked ? picked.add(s.id) : picked.delete(s.id)); rows(); };

  $("stuOne").onsubmit = async e => {
    e.preventDefault();
    const s = input("s"); let got = {};
    if (await run("등록하고 있어요.", "add", { list: [s] }, r => (got = r).twins?.length ? "" : r.added ? `${s.name} 님을 등록했어요. 안내장을 만들면 임시 핀번호를 드릴 수 있어요. 그 전에는 0000으로 들어와요.` : r.moved ? `지난해부터 있던 ${s.name} 학생의 반과 번호를 고쳤어요.` : clash(r).trim() || "이미 등록한 학생이거나, 이름이 같아 누구인지 가릴 수 없어요.")) { await askTwins(got); $("sName").value = ""; $("sNo").value = ""; $("sNo").focus(); }
  };
  // 같은 학년에 같은 이름이 이미 있을 때 : 반이 바뀐 학생인지 다른 학생인지 선생님께 물음
  async function askTwins(r, tail = "") {
    if (!r.twins?.length) return tail;
    const held = (r.clash || []).map(({ by, ...v }) => v); // 자리를 옮기고 나면 비는 자리일 수 있어 함께 다시 넣어 봄
    const lines = r.twins.slice(0, 12).map(t => `${t.name}: 지금 ${t.was} → 새 명단 ${t.class_no}반 ${t.student_no}번`).join("\n"), rest = r.twins.length > 12 ? `\n외 ${r.twins.length - 12}명` : "", list = r.twins.map(({ was, ...v }) => v);
    if (confirm(`같은 학년에 같은 이름이 이미 있어요.\n${lines}${rest}\n\n반이나 번호가 바뀐 같은 학생이면 [확인]을 누르세요. 여권은 그대로 두고 자리만 고쳐요.`)) return run("자리를 고치고 있어요.", "add", { list: [...list, ...held], same: "move" }, x => `${tail} ${x.moved}명은 반과 번호를 고쳤어요.${x.added ? ` ${x.added}명을 더 등록했어요.` : ""}${unsure(x)}${clash(x)}`);
    if (confirm("그러면 이름만 같은 다른 학생으로 새로 등록할까요?\n[취소]를 누르면 이 학생들은 등록하지 않아요.")) return run("등록하고 있어요.", "add", { list, same: "new" }, x => `${tail} 이름이 같은 ${x.added}명을 새로 등록했어요.`);
    tell(`${tail} 이름이 같은 ${r.twins.length}명은 등록하지 않았어요.${clash(r)}`);
  }
  const clash = r => r.clash?.length ? ` 다른 학생이 이미 있는 자리라 넣지 않았어요: ${r.clash.slice(0, 8).map(v => `${v.name}(${v.grade}학년 ${v.class_no}반 ${v.student_no}번, 지금 ${v.by})`).join(", ")}${r.clash.length > 8 ? ` 외 ${r.clash.length - 8}명` : ""}. 그 자리 학생의 반과 번호를 먼저 고친 뒤 다시 넣어 주세요.` : "";
  const unsure = r => r.unsure?.length ? ` 이름이 같은 학생이 여럿이라 넣지 않았어요: ${r.unsure.join(", ")}. 명단에서 직접 고쳐 주세요.` : "";
  const early = list => { return new Date().getMonth() + 1 >= Student.UP_MONTH || !list.some(s => +s.grade <= 3) || confirm("학년은 2월 1일에 저절로 한 학년 올라가요.\n지금(1월까지) 새 학년 명단을 넣으면 2월에 한 학년이 더 올라가요.\n\n올해 학년 그대로의 명단이면 [확인]을 누르세요."); };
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
    if (await run(`${list.length}명을 등록하고 있어요.`, "add", { list }, r => (got = r, said = `${r.added}명을 등록했어요.${r.moved ? ` ${r.moved}명은 반과 번호를 고쳤어요.` : ""}${r.skipped ? ` 이미 있는 ${r.skipped}명은 건너뛰었어요.` : ""}${unsure(r)}${r.twins?.length ? "" : clash(r)}${r.added ? " 안내장을 만들면 한 사람씩 임시 핀번호를 드릴 수 있어요. 그 전에는 0000으로 들어와요." : ""}`))) { $("sList").value = ""; await askTwins(got, said); }
  };
  $("stuReset").onclick = () => {
    const list = chosen();
    if (confirm(`${names(list)} 학생의 핀번호를 0000으로 되돌릴까요?\n여권 기록은 그대로 있고, 자동 로그인은 풀려요.`)) run("초기화하고 있어요.", "reset", { ids: list.map(s => s.id) }, () => { picked.clear(); return `${list.length}명의 핀번호를 0000으로 되돌렸어요.`; });
  };
  $("stuRemove").onclick = () => {
    const list = chosen();
    if (confirm(`${names(list)} 학생을 삭제할까요? (모두 ${list.length}명)\n여권 기록, 소식마을에 쓴 글, 전시관 작품도 함께 지워지고, 되돌릴 수 없어요.`)) run("삭제하고 있어요.", "remove", { ids: list.map(s => s.id) }, r => `${r.removed}명을 삭제했어요.`);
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

  // ---------- 안내장 : 받는 사람마다 QR코드와 주소, 필요할 때만 임시 번호를 넣음 ----------
  const BASE = Journey.BASE, day = v => new Date(v).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
  const seat = s => +s.grade > 3 ? `${s.grad_year}년 졸업` : s.fresh === false ? stage(s.grade) : `${s.grade}학년 ${s.class_no}반 ${s.student_no}번`;
  const sort = list => new Set(list.map(s => s.grade + "-" + s.class_no)).size === 1 && +list[0].grade <= 3 ? ` ${list[0].grade}-${list[0].class_no}` : "";
  async function letters(v, tellTo) {
    try { await Promise.all([Admin.need("qr"), Admin.need("letter")]); await Letter.open(v); }
    catch (e) { tellTo(e.message || "안내장을 만들지 못했어요."); }
  }
  // 주소의 # 뒤에는 학년, 반, 번호만 넣음. 이름과 핀번호는 주소와 QR코드에 넣지 않음
  function forStudent(s, pin, until) {
    const old = +s.grade > 3, last = !old && s.fresh === false && +s.was === +s.grade - 1, code = // last : 새 반을 아직 모르는 학생은 지난 학년의 자리로 들어옴
      pin ? { label: "임시 핀번호", value: pin, note: `${day(until)}까지 한 번만 써요` } : s.first_pin && !s.temp ? { label: "처음 핀번호", value: "0000", note: "들어가면 바로 바꿔요" } : null;
    return {
      kind: old ? "졸업생 안내장" : "학생 안내장", seat: seat(s), name: s.name, tail: old ? "선배님께" : "학생에게", once: Boolean(pin), code,
      url: `${BASE}join/index.html${old ? `?mode=grad#${s.grad_year}` : s.fresh === false && !last ? "" : `#${last ? s.was : s.grade}-${s.class_no}-${s.student_no}`}`,
      side: s.temp === "ok" ? "전에 받은 임시 핀번호로 들어와요. 잃어버렸다면 두부쌤께 말씀해 주세요." : "내가 정한 핀번호로 들어와요. 잊었다면 두부쌤께 말씀해 주세요.",
      steps: old ? ["QR코드를 찍고 ‘졸업생’에서 졸업한 해를 골라요.", `이름과 ${code ? "위의 핀번호" : "내 핀번호"}를 적고 들어가요. 반과 번호는 비워 둬요.`, code ? "나만 아는 네 자리 번호로 바꿔요." : "소식마을에서 후배의 질문에 답해 줘요."]
        : [last ? "QR코드를 찍고 지난 학년의 학년, 반, 번호가 맞는지 봐요." : "QR코드를 찍고 학년, 반, 번호가 맞는지 봐요.", `이름과 ${code ? "위의 핀번호" : "내 핀번호"}를 적고 들어가요.`, code ? "나만 아는 네 자리 번호로 바꾸면 여행 시작!" : "하던 활동을 이어서 해요."],
      foot: "핀번호는 친구에게도 알려 주지 않아요. 학교 태블릿에서는 다 쓰고 로그아웃해요."
    };
  }
  const ask = $("pinAsk");
  let who = [];
  $("stuLetter").onclick = () => {
    who = chosen(); if (!who.length) who = visible();
    const a = who.filter(s => s.first_pin), b = who.length - a.length, t = a.filter(s => s.temp === "ok").length;
    $("pinWho").textContent = `${names(who)} (모두 ${who.length}명)`;
    $("pinOpts").innerHTML = (a.length ? `<label><input type="checkbox" name="fresh" checked><span>아직 핀번호를 정하지 않은 ${a.length}명에게 임시 핀번호 만들기<small>한 사람씩 다른 번호이고 30일 동안 쓸 수 있어요.${t ? ` 전에 임시 번호를 받은 ${t}명은 예전 번호를 쓸 수 없게 돼요.` : ""}</small></span></label>` : "")
      + (b ? `<label><input type="checkbox" name="force"><span>이미 핀번호를 정한 ${b}명도 새로 만들기<small>핀번호를 잊었을 때만 골라요. 쓰던 핀번호와 자동 로그인이 풀려요. 여권 기록은 그대로예요.</small></span></label>` : "");
    ask.showModal();
  };
  $("pinClose").onclick = () => ask.close();
  ask.querySelector("form").onsubmit = async e => {
    e.preventDefault(); const f = e.target.elements, fresh = f.fresh?.checked, force = f.force?.checked, ids = who.filter(s => s.first_pin ? fresh : force).map(s => s.id);
    if (ids.length > 1000) return Journey.toast("한 번에 1,000명까지 만들 수 있어요.");
    if (force && !confirm("이미 정한 핀번호도 새로 만들까요?\n그 학생들은 안내장의 임시 핀번호로 다시 들어와야 해요.")) return;
    ask.close();
    let pins = {}, until = "", order = who.map(s => s.id);
    if (ids.length && !await run("임시 핀번호를 만들고 있어요.", "pins", { ids, force: Boolean(force) }, r => { pins = r.pins; until = r.until; return `${Object.keys(r.pins).length}명의 임시 핀번호를 만들었어요.`; })) return;
    const list = order.map(id => all.find(s => s.id === id)).filter(Boolean);
    if (!list.length) return;
    const title = grad() ? "졸업생 안내장" : "학생 안내장";
    letters({ title, file: title + sort(list), list: list.map(s => forStudent(s, pins[s.id], until)) }, tell);
  };

  // ---------- 보호자 ----------
  const pTell = t => { $("parTell").textContent = t; }, many = (id, one) => Array.from({ length: Math.min(200, Math.max(1, Math.floor(+$(id).value) || 1)) }, () => one);
  const parent = s => ({
    kind: "보호자 안내장", seat: s ? seat(s) : "", name: s ? s.name : "보호자님께", tail: s ? "학생 보호자님께" : "", url: `${BASE}guest/parent.html`,
    side: "가입하지 않아도 볼 수 있어요. 핀번호가 필요 없습니다.",
    steps: ["QR코드를 찍으면 보호자 화면이 열려요.", "고등학교 입학 일정과 진로 정보, 자녀와 나눌 대화를 볼 수 있어요.", "‘상담 신청’에서 비어 있는 시간을 골라 신청해 주세요.", "신청할 때 정한 비밀번호는 예약을 확인할 때 쓰니 적어 두세요."],
    foot: "학생의 활동 기록과 상담 내용은 이 화면에 나오지 않습니다."
  });
  const how = () => $("parForm").elements.how.value;
  function rooms() {
    const now = $("parRoom").value, list = [...new Set(all.filter(s => +s.grade <= 3 && s.fresh !== false).map(s => `${s.grade}-${s.class_no}`))];
    $("parRoom").innerHTML = '<option value="">재학생 모두</option>' + list.map(r => `<option value="${esc(r)}">${esc(r.replace("-", "학년 "))}반</option>`).join("");
    if (list.includes(now)) $("parRoom").value = now;
  }
  $("parForm").onchange = async () => { const one = how() === "one"; $("parRoomBox").hidden = !one; $("parCountBox").hidden = one; if (one) { if (!loaded) { pTell("학생 명단을 받고 있어요."); await load(); pTell(loaded ? "" : "명단을 받지 못했어요. 잠시 뒤 다시 해 주세요."); } rooms(); } };
  $("parForm").onsubmit = e => {
    e.preventDefault(); pTell("");
    const room = $("parRoom").value, list = how() === "all" ? many("parCount", parent()) : all.filter(s => +s.grade <= 3 && (!room || `${s.grade}-${s.class_no}` === room)).map(parent);
    if (!list.length) return pTell("등록한 학생이 없어요. 학생을 먼저 등록해 주세요.");
    letters({ title: "보호자 안내장", file: "보호자 안내장" + (room && how() === "one" ? " " + room : ""), list }, pTell);
  };
  $("parCopy").onclick = async () => Journey.toast(await Journey.copy(`${BASE}guest/parent.html`) ? "보호자 화면 주소를 복사했어요." : "복사하지 못했어요.");

  // ---------- 교직원 : 담임교사, 두부쌤, 그 밖의 교직원 ----------
  const STATE = { ok: "사용 중", wait: "등록 번호를 기다리는 중", late: "등록 번호가 지났어요" }, cTell = t => { $("clsTell").textContent = t; };
  let classes = [], staff = false, lesson = {};
  async function crew(what, body, done = "", action = "admin/class" + (what && "/" + what)) {
    const parts = [...$("stfPane").querySelectorAll("button,input,select")];
    parts.forEach(x => { x.disabled = true; }); cTell("처리하고 있어요.");
    try {
      const r = await Teacher.ask(action, body || {});
      classes = r.classes; lesson = r.lesson || {}; staff = true; $("supUrl").value = r.support; cTell(done); tabs(); return r;
    } catch (e) { cTell(e.message); return null; }
    finally { parts.forEach(x => { x.disabled = false; }); crewDraw(); }
  }
  function crewDraw() {
    $("clsRows").innerHTML = classes.map(c => `<li><b>${c.grade}학년 ${c.class_no}반</b><p>${STATE[c.state]}${c.last_at ? ` · 마지막 로그인 ${new Date(c.last_at).toLocaleDateString("ko-KR")}` : ""}</p><div class="btns"><button class="btn" type="button" data-do="letter" data-id="${c.id}">안내장</button><button class="btn" type="button" data-do="code" data-id="${c.id}">새 등록 번호</button><button class="btn" type="button" data-do="remove" data-id="${c.id}">지우기</button></div></li>`).join("") || (staff ? "<li>등록한 담임이 없어요.</li>" : "");
    $("clsLetters").disabled = !classes.length; $("lesOff").hidden = !lesson.on;
    $("lesState").textContent = !staff ? "" : lesson.on ? `수업용 번호를 쓰고 있어요. (${day(lesson.at)}에 정함)` : "아직 수업용 번호를 정하지 않았어요. 먼저 번호를 정해 주세요.";
  }
  const homeroom = (c, code) => ({
    kind: "담임교사 안내장", seat: "", name: `${c.grade}학년 ${c.class_no}반`, tail: "담임 선생님께", once: Boolean(code), url: `${BASE}guest/teacher.html#class-${c.grade}-${c.class_no}${code ? "-new" : ""}`,
    code: code ? { label: "등록 번호", value: `${code.slice(0, 4)} ${code.slice(4)}`, note: "7일 안에 한 번만 쓸 수 있어요" } : null, side: "정하신 여섯 자리 핀번호로 들어오세요. 잊으셨다면 두부쌤에게 말씀해 주세요.",
    steps: code ? ["QR코드를 찍으면 ‘우리 반 화면’이 열려요.", "위의 등록 번호와, 새로 쓰실 여섯 자리 핀번호를 적어 주세요.", "다음부터는 학년, 반, 핀번호만으로 들어올 수 있어요."] : ["QR코드를 찍으면 ‘우리 반 화면’이 열려요.", "여섯 자리 핀번호를 적어 주세요.", "번호별 참여 정도와 조회 시간에 쓸 활동을 볼 수 있어요."],
    foot: "학생의 이름, 쓴 글, 상담 내용은 나오지 않습니다. 이 안내장은 다른 분과 함께 보지 말아 주세요."
  });
  const forClass = (list, codes = []) => letters({ title: "담임교사 안내장", file: "담임교사 안내장", per: list.length > 1 ? 4 : 2, list: list.map(c => homeroom(c, codes.find(x => x.id === c.id)?.code)) }, cTell);
  $("clsForm").onsubmit = async e => {
    e.preventDefault();
    const [from, to = from] = $("clsNo").value.match(/\d+/g).map(Number);
    if (from < 1 || to > 20 || to < from) return cTell("반은 1에서 20까지, 여러 반은 1-6처럼 적어 주세요.");
    const r = await crew("add", { grade: $("clsGrade").value, class_no: from, nos: Array.from({ length: to - from + 1 }, (_, i) => from + i) });
    if (r?.codes) { cTell(`${r.codes.length}개 반을 등록했어요.`); $("clsNo").value = ""; forClass(r.codes, r.codes); }
  };
  // 아직 시작하지 않은 담임은 등록 번호를 새로 만들어 넣음 (예전 번호는 다시 볼 수 없으므로)
  async function classLetters(list) {
    const late = list.filter(c => c.state !== "ok");
    if (late.length && !confirm(`아직 시작하지 않은 담임 ${late.length}명은 등록 번호를 새로 만들어 넣어요.\n전에 드린 등록 번호는 쓸 수 없게 돼요. 만들까요?`)) return;
    const r = late.length ? await crew("code", { ids: late.map(c => c.id) }) : {};
    if (r) forClass(list, r.codes);
  }
  $("clsLetters").onclick = () => classLetters(classes);
  $("clsRows").onclick = async e => {
    const b = e.target.closest("[data-do]"), c = b && classes.find(x => x.id === b.dataset.id); if (!c) return;
    if (b.dataset.do === "letter") return classLetters([c]);
    if (b.dataset.do === "code") { if (!confirm("새 등록 번호를 만들까요? 지금 쓰는 핀번호와 로그인은 바로 끊겨요.")) return; const r = await crew("code", { ids: [c.id] }); if (r?.codes) forClass([c], r.codes); return; }
    if (confirm("이 반의 담임 등록을 지울까요? 바로 열 수 없게 돼요. 학생 기록은 그대로예요.")) crew("remove", { id: c.id }, "지웠어요.");
  };
  $("supForm").onsubmit = e => { e.preventDefault(); crew("support", { url: $("supUrl").value.trim() }, "주소를 저장했어요. 5분 안에 화면에 반영돼요.").then(r => { if (!r) staff = false; }); };
  $("lesForm").onsubmit = async e => {
    e.preventDefault();
    if ($("lesPin").value !== $("lesPin2").value) return cTell("두 번호가 서로 달라요.");
    if (await crew("", { pin: $("lesPin").value }, "수업용 번호를 저장했어요. 열려 있던 수업 모드는 끊겼어요.", "admin/lesson/pin")) e.target.reset();
  };
  $("lesOff").onclick = () => { if (confirm("수업용 번호를 끌까요? 열려 있는 수업 모드도 바로 끊겨요.")) crew("", { off: true }, "수업용 번호를 껐어요.", "admin/lesson/pin"); };
  $("lesLetter").onclick = () => letters({ title: "두부쌤 안내장", file: "두부쌤 수업 모드 안내장", per: 2, list: [{
    kind: "수업 모드 안내장", seat: "", name: "두부쌤", tail: "공용 컴퓨터용", url: `${BASE}lesson/index.html`, side: "수업용 번호는 안전을 위해 적지 않았어요. 여섯 자리 번호를 기억해 두세요.",
    steps: ["교실 컴퓨터에서 위의 주소를 열어요.", "여섯 자리 수업용 번호를 적어요. 관리자 비밀번호는 쓰지 않아요.", "수업이 끝나면 ‘수업 끝내기’를 눌러요."], foot: "관리 기능과 학생 명단은 나오지 않습니다. 세 시간이 지나면 저절로 끝나요." }] }, cTell);
  $("etcForm").onsubmit = e => {
    e.preventDefault();
    letters({ title: "교직원 안내장", file: "교직원 안내장", list: many("etcCount", { kind: "교직원 안내장", seat: "", name: "선생님께", tail: "", url: `${BASE}guest/teacher.html`, side: "가입하지 않아도 볼 수 있어요. 핀번호가 필요 없습니다.",
      steps: ["QR코드를 찍으면 교직원 화면이 열려요.", "고입 지도 흐름과 일정, 조회 시간에 쓸 10분 활동을 볼 수 있어요.", "학생 지도 협의는 ‘협의 신청’에서 시간을 골라 주세요."], foot: "신청 글에는 학생 이름 대신 학년과 반만 적어 주세요." }) }, cTell);
  };
  $("gateCopy").onclick = async () => Journey.toast(await Journey.copy(`${BASE}guest/index.html`) ? "입구 주소를 복사했어요." : "복사하지 못했어요.");

  // ---------- 회원 종류 고르기 ----------
  const ABOUT = { stu: "가입한 학생만 활동을 열 수 있어요. 미리 등록하고 안내장을 나눠 주거나, 학생이 직접 가입하게 할 수 있어요. 학년은 해마다 2월 1일에 저절로 올라가요.", grad: "3학년은 2월 1일에 저절로 졸업생으로 옮겨 와요. 재학생 때 가입하지 않은 졸업생은 선생님이 등록해야 들어올 수 있어요." };
  function tabs() {
    const n = { stu: loaded && all.filter(s => +s.grade <= 3).length, grad: loaded && all.filter(s => +s.grade > 3).length, stf: staff && classes.length + (lesson.on ? 1 : 0) };
    $("kinds").querySelectorAll("button").forEach(b => { const k = b.dataset.kind; b.setAttribute("aria-pressed", String(k === kind)); if (b.querySelector("span")) b.querySelector("span").textContent = n[k] === false ? "" : n[k]; });
  }
  function pick(k) {
    kind = k; only = false; tabs(); picked.clear(); tell("");
    $("stuPane").hidden = k !== "stu" && k !== "grad"; $("parPane").hidden = k !== "par"; $("stfPane").hidden = k !== "stf";
    if (k === "stf") { crewDraw(); if (!staff) crew(""); return; }
    if (k === "par") return void $("parForm").onchange();
    const old = grad();
    $("fGrade").value = $("fClass").value = $("fName").value = "";
    $("stuAbout").textContent = ABOUT[k]; $("fClassName").textContent = old ? "졸업한 해" : "반"; $("stuNewName").textContent = old ? "졸업생 등록하기" : "학생 등록하기"; $("stuNew").open = false;
    forms.sList(old ? 4 : 1, old ? 40 : 3); forms.s(); ["sClass", "sNo"].forEach(id => { $(id).closest("label").hidden = old; });
    $("sHow").textContent = old ? "엑셀에서 졸업한 해, 이름 두 칸을 복사해 붙여 넣으세요" : "엑셀에서 학년, 반, 번호, 이름 네 칸을 복사해 붙여 넣으세요";
    $("sTip").textContent = old ? "한 줄에 한 명씩 적어요." : "2월 1일이 지나 새 반 명단을 넣으면 지난해 학생은 반과 번호만 바뀌고 여권은 그대로예요.";
    $("sList").placeholder = old ? "2025\t정바다\n2024\t한별" : "1\t3\t1\t김하늘\n1\t3\t2\t이바다";
    if (loaded) draw(); else start();
  }
  $("kinds").onclick = e => { const b = e.target.closest("[data-kind]"); if (b && b.dataset.kind !== kind) pick(b.dataset.kind); };
  let begun = false;
  return { open(kind) { if (!begun || kind) { begun = true; pick(/^(stu|grad|par|stf)$/.test(kind) ? kind : "stu"); } } };
}
