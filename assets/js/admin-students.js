// 관리자 페이지의 학생 관리 : 로그인한 뒤에만 실행되고, 학생 명단은 그때 서버에서 받아옵니다.
function startStudents() {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc;
  let all = [], open = true, editing = "";
  const picked = new Set();
  const tell = text => { $("stuTell").textContent = text; };
  const order = (a, b) => a.grade - b.grade || a.class_no - b.class_no || a.student_no - b.student_no;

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
      if (e.code === "AUTH_REQUIRED") location.reload();
      tell(e.message);
      return false;
    } finally { parts.forEach(el => { el.disabled = false; }); if (open !== undefined && $("stuBox").dataset.on) draw(); }
  }

  const visible = () => {
    const name = $("fName").value.trim();
    return all.filter(s => (!$("fGrade").value || s.grade === $("fGrade").value) && (!$("fClass").value || s.class_no === $("fClass").value) && s.name.includes(name));
  };
  function options(id, key, unit) {
    const now = $(id).value, list = [...new Set(all.map(s => s[key]))].sort((a, b) => a - b);
    $(id).innerHTML = `<option value="">전체</option>` + list.map(v => `<option value="${esc(v)}">${esc(v)}${unit}</option>`).join("");
    if (list.includes(now)) $(id).value = now;
  }
  function draw() {
    options("fGrade", "grade", "학년"); options("fClass", "class_no", "반");
    $("stuBox").hidden = $("stuJoin").hidden = false;
    $("stuJoin").textContent = open ? "학생이 직접 가입: 받는 중 (누르면 멈춤)" : "학생이 직접 가입: 멈춤 (누르면 받기)";
    rows();
  }
  function rows() {
    const list = visible();
    $("stuRows").innerHTML = list.map(s => `<tr><td><input type="checkbox" data-pick="${s.id}" aria-label="${esc(s.name)} 고르기"${picked.has(s.id) ? " checked" : ""}></td><td>${esc(s.grade)}</td><td>${esc(s.class_no)}</td><td>${esc(s.student_no)}</td><td><b>${esc(s.name)}</b></td><td>${s.first_pin ? "초기 번호 0000" : "바꿈"}</td><td>${+s.stamps}</td><td>${s.last_at ? new Date(s.last_at).toLocaleDateString("ko-KR") : "아직 없음"}</td><td><button class="btn" type="button" data-edit="${s.id}">고치기</button></td></tr>`).join("")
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

  $("stuLoad").onclick = () => { $("stuBox").dataset.on = "1"; load(); };
  async function load() { if (!await run("학생 명단을 받고 있어요.", "", {}, () => "") && !all.length) $("stuBox").hidden = $("stuJoin").hidden = true; }
  $("stuJoin").onclick = () => run("바꾸고 있어요.", "open", { open: !open }, r => r.join ? "이제 학생이 직접 가입할 수 있어요." : "가입을 멈췄어요. 이미 가입한 학생은 그대로 쓸 수 있어요.");
  $("fGrade").onchange = $("fClass").onchange = rows; $("fName").oninput = rows;
  $("stuRows").onchange = e => { const id = e.target.dataset.pick; if (!id) return; e.target.checked ? picked.add(id) : picked.delete(id); count(); };
  $("stuAll").onchange = e => { visible().forEach(s => e.target.checked ? picked.add(s.id) : picked.delete(s.id)); rows(); };

  $("stuOne").onsubmit = async e => {
    e.preventDefault();
    const s = { grade: $("sGrade").value, class_no: $("sClass").value, student_no: $("sNo").value, name: $("sName").value.trim() };
    if (await run("등록하고 있어요.", "add", { list: [s] }, r => r.added ? `${s.name} 학생을 등록했어요. 처음 핀번호는 0000이에요.` : "같은 학년, 반, 번호의 학생이 이미 있어요.")) { $("sName").value = ""; $("sNo").value = ""; $("sNo").focus(); }
  };
  $("stuMany").onsubmit = async e => {
    e.preventDefault();
    const list = [], bad = [];
    $("sList").value.split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) return;
      const m = line.trim().match(/^([1-3])(?:학년)?[\s,]+(\d{1,2})반?[\s,]+(\d{1,2})번?[\s,]+(.{1,20})$/);
      if (m) list.push({ grade: m[1], class_no: m[2], student_no: m[3], name: m[4].trim() }); else bad.push(i + 1);
    });
    if (bad.length) return tell(`${bad.slice(0, 8).join(", ")}번째 줄을 확인해 주세요. ‘학년 반 번호 이름’ 순서로 적어요. 아직 아무도 등록하지 않았어요.`);
    if (!list.length) return tell("등록할 학생을 적어 주세요.");
    if (await run(`${list.length}명을 등록하고 있어요.`, "add", { list }, r => `${r.added}명을 등록했어요.${r.skipped ? ` 이미 있는 번호 ${r.skipped}명은 건너뛰었어요.` : ""} 처음 핀번호는 0000이에요.`)) $("sList").value = "";
  };
  $("stuReset").onclick = () => {
    const list = chosen();
    if (confirm(`${names(list)} 학생의 핀번호를 0000으로 되돌릴까요?\n여권 기록은 그대로 있고, 자동 로그인은 풀려요.`)) run("초기화하고 있어요.", "reset", { ids: list.map(s => s.id) }, () => { picked.clear(); return `${list.length}명의 핀번호를 0000으로 되돌렸어요.`; });
  };
  $("stuRemove").onclick = () => {
    const list = chosen();
    if (confirm(`${names(list)} 학생을 삭제할까요? (모두 ${list.length}명)\n여권 기록도 함께 지워지고, 되돌릴 수 없어요.`)) run("삭제하고 있어요.", "remove", { ids: list.map(s => s.id) }, r => `${r.removed}명을 삭제했어요.`);
  };

  $("stuRows").onclick = e => {
    const b = e.target.closest("[data-edit]"), s = b && all.find(x => x.id === b.dataset.edit);
    if (!s) return;
    editing = s.id;
    $("eGrade").value = s.grade; $("eClass").value = s.class_no; $("eNo").value = s.student_no; $("eName").value = s.name;
    $("stuEdit").showModal();
  };
  $("eClose").onclick = () => $("stuEdit").close();
  $("stuEditForm").onsubmit = e => {
    e.preventDefault(); $("stuEdit").close();
    run("고치고 있어요.", "edit", { id: editing, grade: $("eGrade").value, class_no: $("eClass").value, student_no: $("eNo").value, name: $("eName").value }, () => "학생 정보를 고쳤어요.");
  };
}
