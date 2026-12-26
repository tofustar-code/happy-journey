// 관리자 페이지의 사이트 내용 : 링크, 게시판, 활동 이름, 상담 시간표, 고입 일정을 고쳐 구글 서버에 저장합니다.
// 고친 항목만 서버로 보내므로, 여기서 바꾸지 않은 항목은 화면에 적힌 처음 값을 그대로 씁니다.
function startSite() {
  "use strict";
  const J = Journey, C = window.APP_CONFIG, $ = id => document.getElementById(id), esc = J.esc;
  const URL_HINT = "https://로 시작하는 주소", tell = t => { $("siteTell").textContent = t; };
  let loaded = false, dirty = new Set();

  // 칸 종류 : t 글, u 주소, d 날짜, h 시각, n 숫자, c 체크, p 고르기. 뒤의 w는 넓게, s는 좁게
  const PARTS = [
    { key: "links", name: "수업 링크", about: "띵커벨, 클래스툴, 패들렛, 메타버스 주소", form: [["tinker", "띵커벨 첫 화면", "u"], ["ctool", "클래스툴", "u"], ["padlet", "패들렛", "u"], ["zep", "메타버스 (ZEP)", "u"]], read: () => ({ ...J.LINKS }) },
    { key: "meta", name: "메타버스 안내", about: "첫 화면에 나오는 이름과 설명", form: [["name", "이름", "t", 30], ["desc", "설명", "tw", 120]], read: () => ({ ...J.META }) },
    { key: "boards", name: "반 게시판", about: "학생이 누르면 자기 반으로 바로 가요. 새 학년에는 주소만 바꿔 넣어요.", rows: [["room", "학년-반 (예: 1-3)", "ts", 5], ["tinker", "띵커벨 게시판", "uw"], ["quiz", "퀴즈제작 방", "uw"]], fresh: { room: "", tinker: "", quiz: "" },
      read: () => [...new Set([...Object.keys(J.BOARDS.tinker), ...Object.keys(J.BOARDS.quiz)])].sort((a, b) => a.localeCompare(b, "ko", { numeric: true })).map(room => ({ room, tinker: J.BOARDS.tinker[room] || "", quiz: J.BOARDS.quiz[room] || "" })) },
    { key: "tools", name: "수업 도구", about: "진로 수업과 첫 화면에 나오는 도구", rows: [["name", "이름", "t", 20], ["desc", "설명", "tw", 60], ["href", "주소 (반 게시판은 board:tinker 또는 board:quiz)", "tw", 500]], fresh: { name: "", desc: "", href: "" }, read: () => J.TOOLS.map(t => ({ name: t.name, desc: t.desc, href: t.board ? "board:" + t.board : t.href })) },
    { key: "stops", name: "활동 이름과 순서", about: "이름과 설명을 바꾸거나, 쓰지 않는 활동을 숨겨요. 숨겨도 받은 도장은 남아요.", fixed: true, rows: [["name", "이름", "t", 30], ["desc", "설명", "tw", 80], ["hide", "숨기기", "c"]],
      read: () => { const at = s => { const i = J.STOPS.indexOf(s); return i < 0 ? 99 : i; }; return [...J.EVERY].sort((a, b) => at(a) - at(b)).map(s => ({ id: s.id, name: s.name, desc: s.desc, hide: Boolean(s.hide) })); } },
    { key: "mini", name: "미니 게임", about: "진로 게임 화면 아래쪽의 게임 링크", rows: [["name", "이름", "t", 30], ["desc", "설명", "tw", 80], ["href", "주소 (https://… 또는 game/파일.html)", "tw", 500]], fresh: { name: "", desc: "", href: "" }, read: () => J.MINI.map(m => ({ name: m.name, desc: m.desc, href: m.href })) },
    { key: "classes", name: "모둠 활동의 반 목록", about: "한 줄에 하나씩 적어요. 여러 학년이 쓰면 ‘2학년 1반’처럼 적어요.", lines: true, read: () => J.CLASSES.slice() },
    { key: "groups", name: "모둠 수", about: "우리 모둠 고교 여행사에서 고르는 모둠의 수 (1~10)", form: [["n", "모둠 수", "n"]], read: () => ({ n: J.GROUPS.length }), pack: v => +v.n },
    { key: "plan", name: "충남 고입 일정표", about: "보호자 화면과 교직원 화면에 나와요. 해마다 새 공고가 나오면 바꿔요.", rows: [["when", "보이는 날짜", "t", 40], ["school", "학교", "tw", 80], ["what", "할 일", "tw", 80], ["end", "끝나는 날", "ds"]], fresh: { when: "", school: "", what: "", end: "" }, note: "표 아래 안내와 출처", read: () => { const p = J.site.plan || J.PLAN; return p; } },
    { key: "topics", name: "상담 주제 (학생·보호자)", about: "상담을 신청할 때 고르는 주제. 한 줄에 하나씩 적어요.", lines: true, read: () => C.TOPICS.slice() },
    { key: "staff", name: "상담 주제 (교직원)", about: "교직원이 신청할 때 고르는 주제. 한 줄에 하나씩 적어요.", lines: true, read: () => C.STAFF_TOPICS.slice() },
    { key: "periods", name: "상담 시간표", about: "상담 시간을 열 때 고르는 교시. 이미 열어 둔 시간은 바뀌지 않아요.", rows: [["name", "이름", "t", 20], ["start", "시작", "hs"], ["minutes", "길이(분)", "ns"]], fresh: { name: "", start: "09:00", minutes: 45 }, read: () => C.PERIODS.map(p => ({ ...p })) },
    { key: "schools", name: "학교 이름", about: "AI에게 줄 글에서 ‘본교’로 바꿔 가릴 이름. 한 줄에 하나씩 적어요.", lines: true, read: () => C.SCHOOL_NAMES.slice() }
  ];
  const TYPE = { t: "text", u: "url", d: "date", h: "time", n: "number" };
  const field = ([k, label, type, max], v) => type[0] === "c"
    ? `<label class="tick"><input type="checkbox" data-k="${k}"${v ? " checked" : ""}>${label}</label>`
    : `<label class="${type[1] || ""}">${label}<input class="input" data-k="${k}" type="${TYPE[type[0]]}" value="${esc(v)}"${max ? ` maxlength="${max}"` : ""}${type[0] === "u" ? ` placeholder="${URL_HINT}" maxlength="500"` : ""}></label>`;
  const row = (p, v) => `<li${v.id ? ` data-id="${esc(v.id)}"` : ""}>${p.rows.map(f => field(f, v[f[0]] ?? "")).join("")}<button class="btn" type="button" data-up aria-label="위로">▲</button><button class="btn" type="button" data-down aria-label="아래로">▼</button>${p.fixed ? "" : '<button class="btn" type="button" data-cut>빼기</button>'}</li>`;
  const body = p => {
    const v = p.read();
    if (p.lines) return `<label class="field">${p.about}<textarea class="input" rows="${Math.min(12, v.length + 1)}" data-lines>${esc(v.join("\n"))}</textarea></label>`;
    if (p.form) return `<div class="rows"><li>${p.form.map(f => field(f, v[f[0]] ?? "")).join("")}</li></div>`.replace(/<(\/?)li>/g, "<$1div>").replace('class="rows"><div>', 'class="rows"><div style="display:flex;flex-wrap:wrap;gap:8px">');
    const list = p.key === "plan" ? v.rows : v;
    return `<ul class="rows">${list.map(x => row(p, x)).join("")}</ul>${p.fixed ? "" : '<div><button class="btn" type="button" data-more>한 줄 더하기</button></div>'}${p.note ? `<label class="field">${p.note}<textarea class="input" rows="3" maxlength="400" data-note>${esc(v.note)}</textarea></label>` : ""}`;
  };
  const card = p => `<details class="fold" data-part="${p.key}" style="margin-bottom:14px"><summary><h3>${p.name}</h3><p>${p.lines ? "" : p.about}${J.site[p.key] === undefined ? "" : (p.lines ? "" : " · ") + "고친 내용을 쓰고 있어요"}</p></summary><div>${body(p)}<p role="status" data-say></p><div class="btns"><button class="btn main" type="button" data-save>저장하기</button>${J.site[p.key] === undefined ? "" : '<button class="btn" type="button" data-first>처음 값으로</button>'}</div></div></details>`;

  const pick = el => Object.fromEntries([...el.querySelectorAll("[data-k]")].map(i => [i.dataset.k, i.type === "checkbox" ? i.checked : i.type === "number" ? +i.value : i.value.trim()]));
  function value(p, box) {
    if (p.lines) return box.querySelector("[data-lines]").value.split("\n").map(t => t.trim()).filter(Boolean);
    if (p.form) { const v = pick(box); return p.pack ? p.pack(v) : v; }
    const rows = [...box.querySelectorAll(".rows>li")].map(li => ({ ...(li.dataset.id ? { id: li.dataset.id } : {}), ...pick(li) })).filter(v => p.fixed || p.rows.some(f => f[2][0] !== "n" && f[2][0] !== "h" && v[f[0]]));
    return p.key === "plan" ? { rows, note: box.querySelector("[data-note]").value.trim() } : rows;
  }
  // 저장하기 전에 어느 칸이 잘못됐는지 알려 줌
  function wrong(p, box) {
    const bad = (el, text) => { el.focus(); el.scrollIntoView({ block: "center" }); return text; };
    for (const i of box.querySelectorAll("[data-k]")) {
      const v = i.value.trim(), k = i.dataset.k, li = i.closest("li");
      if (li && !p.fixed && ![...li.querySelectorAll("[data-k]")].some(x => !/number|time/.test(x.type) && x.value.trim())) continue; // 빈 줄은 저장할 때 빠짐
      if (!v && /^(name|room|when|what|end|start)$/.test(k) && p.key !== "meta") return bad(i, "빈칸을 채워 주세요.");
      if (i.type === "url" && v && !/^https:\/\/[^\s"'<>]+$/.test(v)) return bad(i, "주소는 https://로 시작해야 해요.");
      if (k === "href" && !(/^https:\/\/[^\s"'<>]+$/.test(v) || (p.key === "tools" ? /^board:(tinker|quiz)$/ : /^game\/[\w-]+\.html$/).test(v))) return bad(i, "주소를 다시 확인해 주세요.");
      if (k === "room" && !/^[1-3]-([1-9]|1\d|20)$/.test(v)) return bad(i, "학년-반은 1-3처럼 적어 주세요.");
      if (i.type === "number" && !(k === "n" ? +v >= 1 && +v <= 10 : +v >= 5 && +v <= 180)) return bad(i, k === "n" ? "모둠 수는 1에서 10까지예요." : "상담 길이는 5분에서 180분까지예요.");
    }
    if (p.lines) {
      const t = box.querySelector("[data-lines]"), v = value(p, box);
      if (!v.length) return bad(t, "한 줄 이상 적어 주세요.");
      const odd = p.key === "classes" && v.find(x => !/^([1-3]학년 )?([1-9]|1\d|20)반$/.test(x));
      if (odd) return bad(t, `‘${odd}’은 ‘1반’이나 ‘2학년 1반’처럼 적어 주세요.`);
    }
    return "";
  }
  function draw(open) { $("siteBox").innerHTML = PARTS.map(card).join(""); if (open) $("siteBox").querySelector(`[data-part=${open}]`).open = true; }
  const partOf = el => { const box = el.closest("[data-part]"); return [box, PARTS.find(p => p.key === box?.dataset.part)]; };
  async function send(p, box, v) {
    const btns = [...box.querySelectorAll("button")], say = t => { box.querySelector("[data-say]").textContent = t; };
    btns.forEach(b => { b.disabled = true; }); say("저장하고 있어요.");
    try {
      const r = await Teacher.ask("admin/site/save", { patch: { [p.key]: v } });
      dirty.delete(p.key);
      Season.keepSite(r.site);
      // 다른 항목에 쓰던 내용은 그대로 두고 이 항목만 새로 그림
      const tmp = document.createElement("div"); tmp.innerHTML = card(p); const fresh = tmp.firstElementChild; fresh.open = true; box.replaceWith(fresh);
      fresh.querySelector("[data-say]").textContent = v === null ? "처음 값으로 되돌렸어요." : "저장했어요. 학생 기기에는 길어도 10분 안에 나타나요.";
    } catch (e) { btns.forEach(b => { b.disabled = false; }); say(e.message); }
  }
  $("siteBox").oninput = e => { const [, p] = partOf(e.target); if (p) dirty.add(p.key); };
  $("siteBox").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const [box, p] = partOf(b), li = b.closest(".rows>li"), d = b.dataset;
    if ("save" in d) { const t = wrong(p, box); if (t) box.querySelector("[data-say]").textContent = t; else send(p, box, value(p, box)); return; }
    if ("first" in d) { if (confirm(`‘${p.name}’을 처음 값으로 되돌릴까요?\n지금 저장된 내용은 사라져요.`)) send(p, box, null); return; }
    dirty.add(p.key);
    if ("more" in d) { box.querySelector(".rows").insertAdjacentHTML("beforeend", row(p, p.fresh)); box.querySelector(".rows>li:last-child input").focus(); }
    if ("cut" in d) li.remove();
    if ("up" in d && li.previousElementSibling) { li.previousElementSibling.before(li); b.focus(); }
    if ("down" in d && li.nextElementSibling) { li.nextElementSibling.after(li); b.focus(); }
  };
  addEventListener("beforeunload", e => { if (dirty.size) e.preventDefault(); });

  // ---------- 지난 자료 정리 ----------
  const cTell = t => { $("cleanTell").textContent = t; };
  function counts(r, done = "") {
    $("cleanAgency").hidden = !r.agency; $("cleanCounsel").hidden = !(r.slots || r.books);
    $("cleanAgency").textContent = `모둠 활동 ${r.agency}건 지우기`; $("cleanCounsel").textContent = `상담 신청 ${r.books}건과 상담 시간 ${r.slots}개 지우기`;
    cTell(done + (r.agency || r.slots || r.books ? `${r.from} 전의 자료예요.` : "지울 지난 자료가 없어요."));
  }
  async function clean(what, name) {
    if (what && !confirm(`${name}를 할까요?\n구글 시트 사본을 먼저 남겨 주세요. 지운 자료는 되돌릴 수 없어요.`)) return;
    const all = ["cleanLook", "cleanAgency", "cleanCounsel"].map($); all.forEach(b => { b.disabled = true; }); cTell(what ? "지우고 있어요." : "확인하고 있어요.");
    try { counts(await Teacher.ask(what ? "admin/clean/do" : "admin/clean", { what }), what ? "지웠어요. " : ""); } catch (e) { cTell(e.message); } finally { all.forEach(b => { b.disabled = false; }); }
  }
  $("cleanLook").onclick = () => clean();
  $("cleanAgency").onclick = e => clean("agency", e.target.textContent);
  $("cleanCounsel").onclick = e => clean("counsel", e.target.textContent);

  return { async open() {
    if (loaded) return;
    tell("지금 쓰는 내용을 받고 있어요.");
    try { Season.keepSite((await Teacher.ask("admin/site")).site); loaded = true; draw(); tell(""); } catch (e) { tell(e.message); }
  } };
}
