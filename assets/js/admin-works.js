// 나의 꿈이야기 전시관 관리 : 작품 승인, 돌려보내기, 고치기, 지우기, 예전 전시관에서 옮기기
// 진로 분야 목록과 표지 가져오기는 class/library/js/data.js를 함께 씁니다.
function startWorks() {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc, box = $("works");
  const TABS = [["wait", "승인 기다림"], ["ok", "전시 중"], ["hide", "내린 작품"]];
  let list = [], tab = "wait", size = 20, first = true;
  async function run(text, what, body, done) {
    const parts = [...box.querySelectorAll("button,input")];
    parts.forEach(el => { el.disabled = true; }); $("workTell").textContent = text;
    try {
      const r = await Teacher.ask("admin/works" + (what && "/" + what), body);
      list = r.works; $("workMove").hidden = r.on; $("workBox").hidden = !r.on;
      if (first && r.on) { first = false; if (!list.some(w => w.status === "wait")) tab = "ok"; }
      if (Teacher.first) Teacher.first.works = list.filter(w => w.status === "wait").length;
      $("workTell").textContent = typeof done === "function" ? done(r) : done;
      return true;
    } catch (e) { $("workTell").textContent = e.message; return e.message; }
    finally { parts.forEach(el => { el.disabled = false; }); draw(); }
  }
  const load = () => run("작품을 받고 있어요.", "", {}, "");
  const kind = w => LEGACY_THEME_MAP[w.theme] || w.theme;
  const seat = w => Student.stage(w.grade) + (w.classNo ? ` ${w.classNo}반` : "");
  function draw() {
    const n = s => list.filter(w => w.status === s).length, key = $("workFind").value.replace(/\s/g, "").toLowerCase();
    $("workTabs").innerHTML = TABS.map(([id, name]) => `<button type="button" data-tab="${id}" aria-pressed="${id === tab}">${name} ${n(id)}</button>`).join("");
    const some = list.filter(w => w.status === tab && (!key || [w.title, w.student, w.real, w.theme, w.description].join("").replace(/\s/g, "").toLowerCase().includes(key)));
    $("workAll").hidden = tab !== "wait" || some.length < 2; $("workAll").textContent = `보이는 ${some.length}편 모두 승인`;
    $("workAll").onclick = () => { if (confirm(`${some.length}편을 모두 승인할까요?\n전자책을 하나씩 열어 본 뒤에 누르는 것이 좋아요.`)) run("승인하고 있어요.", "status", { ids: some.map(w => w.id), status: "ok" }, `${some.length}편을 전시했어요.`); };
    $("workRows").innerHTML = some.slice(0, size).map(w => {
      const url = heyzineURL(w.url), b = (go, name, main) => `<button class="btn${main ? " main" : ""}" type="button" data-do="${go}" data-id="${esc(w.id)}">${name}</button>`;
      return `<li${w.status === "wait" ? ' class="wait"' : ""}><a class="cover" ${url ? `href="${esc(url)}" target="_blank" rel="noopener" data-cover="${esc(url)}"` : ""} aria-label="${esc(w.title)} 전자책 열기">전자책 열기</a><div><small>${esc(kind(w))} · ${new Date(w.at).toLocaleDateString("ko-KR")} · 좋아요 ${w.likes}</small><h4>${esc(w.title)}</h4>${w.description ? `<p>${esc(w.description)}</p>` : ""}<p class="note">전시 이름: ${esc(w.student)}, ${esc(seat(w))}<br>등록한 사람: ${esc(w.real)}${w.note ? "<br>돌려보낸 까닭: " + esc(w.note) : ""}</p><div class="btns">${w.status === "ok" ? b("hide", "전시에서 내리기") : b("ok", w.status === "wait" ? "승인하기" : "다시 전시하기", true)}${w.status === "wait" ? b("hide", "돌려보내기") : ""}${b("fix", "고치기")}${b("remove", "지우기")}</div></div></li>`;
    }).join("") || `<li style="display:block">${key ? "찾는 작품이 없어요." : tab === "wait" ? "승인을 기다리는 작품이 없어요." : tab === "ok" ? "전시 중인 작품이 없어요." : "내린 작품이 없어요."}</li>`;
    $("workMore").hidden = some.length <= size;
    $("workRows").querySelectorAll("[data-cover]").forEach(a => getCover(a.dataset.cover).then(src => {
      if (src) { const img = new Image(); img.alt = ""; img.onload = () => a.replaceChildren(img); img.src = src; }
    }).catch(() => {}));
  }
  // 묻는 창. save가 true를 돌려주면 닫고, 글을 돌려주면 그 글을 창 안에 보여 줌
  function ask(title, inside, go, save) {
    const d = document.createElement("dialog");
    d.className = "stu-edit work-edit"; d.setAttribute("aria-label", title);
    d.innerHTML = `<form><h3>${esc(title)}</h3>${inside}<p role="alert"></p><div class="btns"><button class="btn main">${go}</button><button class="btn" type="button">닫기</button></div></form>`;
    const form = d.querySelector("form"), [yes, no] = d.querySelectorAll(".btns button"), say = d.querySelector("[role=alert]");
    form.onsubmit = async e => {
      e.preventDefault(); yes.disabled = true; say.textContent = "저장하고 있어요.";
      const r = await save(Object.fromEntries(new FormData(form)));
      yes.disabled = false; if (r === true) d.close(); else say.textContent = r;
    };
    no.onclick = () => d.close(); d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  }
  function edit(w) {
    const v = w || { grade: 1, classNo: 1, student: "", theme: "", title: "", description: "", url: "" }, now = w ? kind(w) : "";
    const grades = [...new Set([...Array(11).keys()].slice(1).concat(+v.grade))], themes = now && !THEMES.includes(now) ? [...THEMES, now] : THEMES;
    const line = (name, label, max, more = "") => `<label class="field">${label}<input name="${name}" maxlength="${max}" value="${esc(v[name])}" autocomplete="off" ${more}></label>`;
    ask(w ? "작품 고치기" : "작품 직접 넣기", line("url", "Heyzine 공유 링크", 300, 'type="url" required placeholder="https://heyzine.com/..."') + line("title", "제목", 80, "required")
      + `<label class="field">진로 분야<select class="input" name="theme" required><option value="">고르기</option>${themes.map(t => `<option${t === now ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label><label class="field">소개<textarea class="input" name="description" rows="3" maxlength="300">${esc(v.description)}</textarea></label>`
      + line("student", "전시할 이름이나 별칭", 30, "required")
      + `<div class="row2"><label class="field">학년<select class="input" name="grade">${grades.map(g => `<option value="${g}"${g === +v.grade ? " selected" : ""}>${esc(Student.stage(g))}</option>`).join("")}</select></label><label class="field">반 (중학생만)<input name="classNo" type="number" min="1" max="30" value="${v.classNo || ""}"></label></div>`,
      w ? "저장하기" : "바로 전시하기", o => run("저장하고 있어요.", "save", { ...o, ...(w && { id: w.id }) }, w ? "작품을 고쳤어요." : "작품을 전시했어요."));
  }
  $("workRows").onclick = e => {
    const b = e.target.closest("[data-do]"), w = b && list.find(x => x.id === b.dataset.id); if (!w) return;
    const go = b.dataset.do;
    if (go === "fix") return edit(w);
    if (go === "ok") return run("전시하고 있어요.", "status", { ids: [w.id], status: "ok" }, `‘${w.title}’ 작품을 전시했어요.`);
    if (go === "hide") return ask(w.status === "wait" ? "작품 돌려보내기" : "전시에서 내리기", `<p>‘${esc(w.title)}’ 작품은 전시관에 보이지 않아요. 지우는 것은 아니에요.</p><label class="field">학생에게 알려 줄 까닭 (없으면 비워 두세요)<textarea class="input" name="note" rows="3" maxlength="200" placeholder="예: 표지에 전화번호가 보여요. 지우고 다시 내 주세요."></textarea></label>`,
      w.status === "wait" ? "돌려보내기" : "내리기", o => run("저장하고 있어요.", "status", { ids: [w.id], status: "hide", note: o.note }, "작품을 내렸어요. ‘내린 작품’에서 다시 전시할 수 있어요."));
    if (confirm(`‘${w.title}’ 작품을 지울까요?\n좋아요도 함께 지워지고 되돌릴 수 없어요. 잠시 감추려면 ‘${w.status === "wait" ? "돌려보내기" : "전시에서 내리기"}’를 쓰세요.`)) run("지우고 있어요.", "remove", { ids: [w.id] }, "작품을 지웠어요.");
  };
  $("workTabs").onclick = e => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; size = 20; draw(); } };
  $("workFind").oninput = () => { size = 20; draw(); };
  $("workMore").onclick = () => { size += 40; draw(); };
  $("workLoad").onclick = load;
  $("workNew").onclick = () => edit(null);
  // 예전 전시관의 공개 작품을 받아 플랫폼 서버로 옮김
  $("workGet").onclick = $("workAgain").onclick = async () => {
    $("workTell").textContent = "예전 전시관에서 작품을 받고 있어요."; $("workGet").disabled = $("workAgain").disabled = true;
    let books;
    try {
      const res = await fetch(OLD_API_URL + "?action=list&callback=cb", { credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(30000) });
      const d = JSON.parse((await res.text()).trim().replace(/^[\w$]+\s*\(/, "").replace(/\);?\s*$/, ""));
      if (!d.ok || !Array.isArray(d.books)) throw 0;
      books = d.books;
    } catch { $("workTell").textContent = "예전 전시관에서 작품을 받지 못했어요. 잠시 뒤 다시 눌러 주세요."; return; }
    finally { $("workGet").disabled = $("workAgain").disabled = false; }
    await run("작품을 옮기고 있어요.", "import", { list: books }, r => (r.added ? `작품 ${r.added}편을 옮겼어요.` : "새로 옮길 작품이 없어요.") + (r.bad ? ` ${r.bad}편은 빠진 칸이 있어 옮기지 못했어요. ‘작품 직접 넣기’로 넣어 주세요.` : ""));
  };
  return { load };
}
