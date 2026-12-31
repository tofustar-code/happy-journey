// 관리자 페이지의 화면 관리 : 탭과 대상(학생, 보호자, 교직원)별로 항목을 넣고, 숨기고, 지웁니다.
// 링크, 게시판, 활동 이름, 상담 시간표, 고입 일정 같은 자료도 쓰이는 탭 아래에서 고칩니다.
// 고친 항목만 서버로 보내므로, 여기서 바꾸지 않은 항목은 화면에 적힌 처음 값을 그대로 씁니다.
function startSite(Admin) {
  "use strict";
  const J = Journey, C = window.APP_CONFIG, $ = id => document.getElementById(id), esc = J.esc;
  const URL_HINT = "https://로 시작하는 주소", tell = t => { $("siteTell").textContent = t; };
  let loaded = false, dirty = new Set();
  Admin.unsaved = () => dirty.size > 0;

  const zoneOf = id => J.EVERY.find(x => x.id === id).zone;
  const allStops = () => { const at = x => { const i = J.STOPS.indexOf(x); return i < 0 ? 99 : i; }; return [...J.EVERY].sort((a, b) => at(a) - at(b)).map(x => ({ id: x.id, name: x.name, desc: x.desc, hide: Boolean(x.hide) })); };
  // 한 탭의 활동만 고쳤을 때 다른 탭의 활동은 제자리에 그대로 둠
  const mixStops = (zone, rows) => { const next = [...rows]; return allStops().map(v => zoneOf(v.id) === zone ? next.shift() : v); };

  // 칸 종류 : t 글, u 주소, d 날짜, h 시각, n 숫자, c 체크, p 고르기. 뒤의 w는 넓게, s는 좁게
  const PARTS = [
    { key: "links", name: "수업 링크", about: "띵커벨, 클래스툴, 패들렛, 메타버스 주소", form: [["tinker", "띵커벨 첫 화면", "u"], ["ctool", "클래스툴", "u"], ["padlet", "패들렛", "u"], ["zep", "메타버스 (ZEP)", "u"]], read: () => ({ ...J.LINKS }) },
    { key: "meta", name: "메타버스 안내", about: "첫 화면에 나오는 이름과 설명", form: [["name", "이름", "t", 30], ["desc", "설명", "tw", 120]], read: () => ({ ...J.META }) },
    { key: "boards", name: "반 게시판", about: "학생이 누르면 자기 반으로 바로 가요. 새 학년에는 주소만 바꿔 넣어요.", rows: [["room", "학년-반 (예: 1-3)", "ts", 5], ["tinker", "띵커벨 게시판", "uw"], ["quiz", "퀴즈 제작 방", "uw"]], fresh: { room: "", tinker: "", quiz: "" },
      read: () => [...new Set([...Object.keys(J.BOARDS.tinker), ...Object.keys(J.BOARDS.quiz)])].sort((a, b) => a.localeCompare(b, "ko", { numeric: true })).map(room => ({ room, tinker: J.BOARDS.tinker[room] || "", quiz: J.BOARDS.quiz[room] || "" })) },
    { key: "tools", name: "수업도구", about: "수업도구 탭과 첫 화면에 나오는 도구", rows: [["name", "이름", "t", 20], ["desc", "설명", "tw", 60], ["href", "주소 (반 게시판은 board:tinker 또는 board:quiz)", "tw", 500], ["hide", "숨기기", "c"]], fresh: { name: "", desc: "", href: "" }, read: () => J.site.tools || J.TOOLS.map(t => ({ name: t.name, desc: t.desc, href: t.board ? "board:" + t.board : t.href })) },
    { key: "acts", name: "활동 카드", about: "카드를 넣고, 고치고, 순서를 바꾸고, 숨기거나 빼요. 도장 활동을 숨기거나 빼면 처음 화면에서도 빠지고, 받은 도장은 남아요.", rows: [["name", "이름", "t", 30], ["desc", "설명", "tw", 80], ["href", "주소 (https://…, 새 창으로 열려요)", "tw", 500], ["hide", "숨기기", "c"]], fresh: { name: "", desc: "", href: "" }, read: () => actRows().filter(v => !v.gone), gone: () => actRows().filter(v => v.gone), used: () => { const o = J.site.pages?.act || {}; return J.site.stops !== undefined || Boolean(o.order?.[ACT] || (o.adds || []).some(x => x.l === ACT) || fixedActs.some(x => o.items?.[x.id])); } },
    ...[["game", "게임 카드"], ["care", "상담 활동"]].map(([zone, name]) => ({ key: "stops", id: "stops-" + zone, zone, name, about: "이름과 설명, 순서를 바꾸거나 숨겨요. 숨기면 첫 화면에서도 빠지고, 받은 도장은 남아요.", fixed: true, rows: [["name", "이름", "t", 30], ["desc", "설명", "tw", 80], ["hide", "숨기기", "c"]], read: () => allStops().filter(v => zoneOf(v.id) === zone) })),
    { key: "mini", name: "미니 게임", about: "진로게임 화면 아래쪽의 게임 링크", rows: [["name", "이름", "t", 30], ["desc", "설명", "tw", 80], ["href", "주소 (https://… 또는 game/파일.html)", "tw", 500], ["hide", "숨기기", "c"]], fresh: { name: "", desc: "", href: "" }, read: () => J.site.mini || J.MINI.map(m => ({ name: m.name, desc: m.desc, href: m.href })) },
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
  const row = (p, v) => `<li${v.id ? ` data-id="${esc(v.id)}"` : ""}${v.own ? " data-own" : ""}>${v.stamp ? '<span class="mark" style="align-self:center">도장 활동</span>' : ""}${p.rows.filter(f => !v.own || f[0] !== "href").map(f => field(f, v[f[0]] ?? "")).join("")}<button class="btn" type="button" data-up aria-label="위로">▲</button><button class="btn" type="button" data-down aria-label="아래로">▼</button>${p.fixed ? "" : '<button class="btn" type="button" data-cut>빼기</button>'}</li>`;
  const body = p => {
    const v = p.read();
    if (p.lines) return `<label class="field">${p.about}<textarea class="input" rows="${Math.min(12, v.length + 1)}" data-lines>${esc(v.join("\n"))}</textarea></label>`;
    if (p.form) return `<div class="rows"><li>${p.form.map(f => field(f, v[f[0]] ?? "")).join("")}</li></div>`.replace(/<(\/?)li>/g, "<$1div>").replace('class="rows"><div>', 'class="rows"><div style="display:flex;flex-wrap:wrap;gap:8px">');
    const list = p.key === "plan" ? v.rows : v;
    return `<ul class="rows">${list.map(x => row(p, x)).join("")}</ul>${p.fixed ? "" : `<div><button class="btn" type="button" data-more>${p.gone ? "+ 카드 넣기" : "한 줄 더하기"}</button></div>`}${p.gone ? `<details class="gone"${p.gone().length ? "" : " hidden"}><summary>뺀 카드</summary><ul class="picks" data-gone>${p.gone().map(goneRow).join("")}</ul></details>` : ""}${p.note ? `<label class="field">${p.note}<textarea class="input" rows="3" maxlength="400" data-note>${esc(v.note)}</textarea></label>` : ""}`;
  };
  const used = p => p.used ? p.used() : J.site[p.key] !== undefined;
  const card = p => `<details class="fold" data-part="${p.id || p.key}" style="margin-bottom:14px"><summary><h3>${p.name}</h3><p>${p.lines ? "" : p.about}${!used(p) ? "" : (p.lines ? "" : " · ") + "고친 내용을 쓰고 있어요"}</p></summary><div>${body(p)}<p role="status" data-say></p><div class="btns"><button class="btn main" type="button" data-save>저장하기</button>${!used(p) ? "" : '<button class="btn" type="button" data-first>처음 값으로</button>'}</div></div></details>`;

  const pick = el => Object.fromEntries([...el.querySelectorAll("[data-k]")].map(i => [i.dataset.k, i.type === "checkbox" ? i.checked : i.type === "number" ? +i.value : i.value.trim()]));
  function value(p, box) {
    if (p.lines) return box.querySelector("[data-lines]").value.split("\n").map(t => t.trim()).filter(Boolean);
    if (p.form) { const v = pick(box); return p.pack ? p.pack(v) : v; }
    const rows = [...box.querySelectorAll(".rows>li")].map(li => ({ ...(li.dataset.id ? { id: li.dataset.id } : {}), ...pick(li) })).filter(v => p.fixed || (p.gone && isOwn(v.id)) || p.rows.some(f => f[2][0] !== "n" && f[2][0] !== "h" && v[f[0]]));
    return p.key === "plan" ? { rows, note: box.querySelector("[data-note]").value.trim() } : rows;
  }
  // 저장하기 전에 어느 칸이 잘못됐는지 알려 줌
  function wrong(p, box) {
    const bad = (el, text) => { el.focus(); el.scrollIntoView({ block: "center" }); return text; };
    for (const i of box.querySelectorAll("[data-k]")) {
      const v = i.value.trim(), k = i.dataset.k, li = i.closest("li");
      if (li && !p.fixed && !("own" in li.dataset) && ![...li.querySelectorAll("[data-k]")].some(x => !/number|time/.test(x.type) && x.value.trim())) continue; // 빈 줄은 저장할 때 빠짐
      if (!v && /^(name|room|when|what|end|start)$/.test(k) && p.key !== "meta") return bad(i, "빈칸을 채워 주세요.");
      if (i.type === "url" && v && !/^https:\/\/[^\s"'<>]+$/.test(v)) return bad(i, "주소는 https://로 시작해야 해요.");
      if (k === "href" && p.gone ? v && !/^https?:\/\/[^\s"'<>]+$/.test(v) : k === "href" && !(/^https:\/\/[^\s"'<>]+$/.test(v) || (p.key === "tools" ? /^board:(tinker|quiz)$/ : /^game\/[\w-]+\.html$/).test(v))) return bad(i, "주소를 다시 확인해 주세요.");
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
  const partOf = el => { const box = el.closest("[data-part]"); return [box, PARTS.find(p => (p.id || p.key) === box?.dataset.part)]; };
  async function send(p, box, v) {
    const reset = v === null, id = p.id || p.key;
    const mine = p.gone && actPatch(v, box);
    if (p.zone) v = mixStops(p.zone, reset ? J.FIRST.STOPS.filter(x => x.zone === p.zone).map(x => ({ id: x.id, name: x.name, desc: x.desc, hide: false })) : v);
    const btns = [...box.querySelectorAll("button")], say = t => { box.querySelector("[data-say]").textContent = t; };
    btns.forEach(b => { b.disabled = true; }); say("저장하고 있어요.");
    try {
      const r = await Admin.saveSite(mine ? mine.patch : { [p.key]: v }, `‘${p.name}’을 저장했어요`);
      dirty.delete(id);
      const pageDirty = dirty.has("page");
      // 같은 화면의 다른 구역을 고치던 중이면 그 내용은 두고 활동 카드 부분만 새 값으로 맞춤
      if (mine && cur === "act" && tree) { if (pageDirty) { const next = actPage(d, mine.live, mine.gone); take(); d = next; bar(); } else { take(); paint(); } }
      // 다른 항목에 쓰던 내용은 그대로 두고 이 항목만 새로 그림
      const tmp = document.createElement("div"); tmp.innerHTML = card(p); const fresh = tmp.firstElementChild; fresh.open = true; box.replaceWith(fresh);
      fresh.querySelector("[data-say]").textContent = reset ? "처음 값으로 되돌렸어요." : "저장했어요. 학생 기기에는 길어도 10분 안에 나타나요.";
    } catch (e) { btns.forEach(b => { b.disabled = false; }); say(e.message); }
  }
  $("dataBox").oninput = e => { const [, p] = partOf(e.target); if (p) dirty.add(p.id || p.key); };
  $("dataBox").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const [box, p] = partOf(b), li = b.closest(".rows>li"), d = b.dataset;
    if ("save" in d) { const t = wrong(p, box); if (t) box.querySelector("[data-say]").textContent = t; else send(p, box, value(p, box)); return; }
    if ("first" in d) { if (confirm(`‘${p.name}’을 처음 값으로 되돌릴까요?\n지금 저장된 내용은 사라져요.`)) send(p, box, null); return; }
    dirty.add(p.id || p.key);
    if ("more" in d) { box.querySelector(".rows").insertAdjacentHTML("beforeend", row(p, p.fresh)); box.querySelector(".rows>li:last-child input").focus(); }
    if ("cut" in d) { if ("own" in li.dataset) { const g = box.querySelector("[data-gone]"); g.insertAdjacentHTML("beforeend", goneRow({ id: li.dataset.id, own: true, stamp: J.EVERY.some(x => x.id === li.dataset.id), ...pick(li) })); g.parentElement.hidden = false; } li.remove(); }
    if ("back" in d) { const g = b.closest("[data-was]"), all = box.querySelector(".rows"), v = JSON.parse(g.dataset.was); all.insertAdjacentHTML("beforeend", row(p, { ...v, hide: false })); g.parentElement.parentElement.hidden = g.parentElement.children.length < 2; g.remove(); all.lastElementChild.querySelector("input").focus(); }
    if ("up" in d && li.previousElementSibling) { li.previousElementSibling.before(li); b.focus(); }
    if ("down" in d && li.nextElementSibling) { li.nextElementSibling.after(li); b.focus(); }
  };
  addEventListener("beforeunload", e => { if (dirty.size) e.preventDefault(); });

  // ---------- 진로활동의 활동 카드 : 도장 활동(stops), 화면 파일에 적힌 카드, 새로 넣은 카드를 한 목록으로 다룸 ----------
  // 도장 활동의 이름, 설명, 숨김은 stops에, 나머지와 전체 순서는 pages.act에 나누어 저장함. 뺀 것은 pages.act.items에 x로 남겨 되살릴 수 있게 함
  const ACT = "act-more";
  let fixedActs = []; // 화면 파일에 적힌 카드 (자기소개서, 공부법). scan이 채움
  function actRows() {
    const o = J.site.pages?.act || {}, items = o.items || {}, order = o.order?.[ACT] || [], at = v => { const i = order.indexOf(v.id); return i < 0 ? 999 : i; };
    return [
      ...allStops().filter(v => zoneOf(v.id) === "act").map(v => ({ ...v, own: true, stamp: true, gone: items[v.id]?.s === "x" })),
      ...fixedActs.map(x => { const e = items[x.id] || {}; return { id: x.id, own: true, name: e.t || x.t, desc: e.b || x.b, hide: e.s === "h", gone: e.s === "x" }; }),
      ...(o.adds || []).filter(x => x.l === ACT).map(x => ({ id: x.id, name: x.t, desc: x.b || "", href: x.h || "", hide: Boolean(x.s) }))
    ].sort((a, b) => at(a) - at(b));
  }
  // base(진로활동 화면 설정)에서 활동 카드 부분만 바꾼 것. live가 null이면 처음 값
  function actPage(base, live, gone) {
    const o = copyOf(base), items = o.items ||= {}, order = o.order ||= {};
    J.EVERY.filter(x => x.zone === "act").concat(fixedActs).forEach(x => { delete items[x.id]; });
    o.adds = (o.adds || []).filter(x => x.l !== ACT); delete order[ACT];
    if (live) {
      fixedActs.forEach(x => { const v = live.find(r => r.id === x.id); if (v) items[x.id] = { t: v.name === x.t ? "" : v.name, b: v.desc === x.b ? "" : v.desc, s: v.hide ? "h" : "" }; });
      gone.forEach(v => { items[v.id] = { s: "x" }; });
      o.adds.push(...live.filter(v => !v.own).map(v => ({ id: v.id, l: ACT, t: v.name, b: v.desc, h: v.href, s: v.hide ? "h" : "" })));
      order[ACT] = [...live, ...gone].map(v => v.id);
    }
    return tidy(o);
  }
  function actPatch(rows, box) {
    const live = rows && rows.map(v => ({ ...v, id: v.id || newId("a"), own: isOwn(v.id) })), gone = rows ? goneOf(box) : [];
    const stops = rows ? [...live, ...gone.map(v => ({ ...v, hide: true }))].filter(v => J.EVERY.some(x => x.id === v.id)) : J.FIRST.STOPS.filter(x => x.zone === "act");
    return { live, gone, patch: { stops: mixStops("act", stops.map(v => ({ id: v.id, name: v.name, desc: v.desc, hide: Boolean(v.hide) }))), pages: { act: actPage(J.site.pages?.act, live, gone) } } };
  }
  const isOwn = id => J.EVERY.some(x => x.id === id) || fixedActs.some(x => x.id === id);
  const goneOf = box => [...box.querySelectorAll("[data-gone]>li")].map(li => JSON.parse(li.dataset.was));
  const goneRow = v => `<li data-was="${esc(JSON.stringify(v))}"><div class="what"><b>${esc(v.name)}</b><span class="mark off">뺌</span></div><button class="btn" type="button" data-back aria-label="${esc(v.name)} 되살리기">되살리기</button></li>`;

  // ---------- 화면 관리 : 고를 화면과 그 화면에 쓰이는 자료 ----------
  const VIEW = {
    home: { file: "index.html", who: "학생", data: ["meta"], tip: "위쪽 동그란 메뉴는 각 탭에서 숨기면 함께 빠져요. ‘지금 뭐가 궁금해?’의 카드는 진로활동, 진로게임, 진로상담 탭에서 고쳐요. ‘이웃 여행지’에 나올 사이트는 진로게임 탭에서 골라요. 고른 곳이 없으면 이 구역은 나오지 않아요. ‘활동 돌아보기’ 설문 단추의 주소는 설문조사 탭의 설문 카드에 넣어요. 주소를 넣은 설문만 나와요." },
    class: { file: "class/index.html", who: "학생", data: ["tools", "boards", "links"] },
    act: { file: "activity/index.html", who: "학생", data: ["acts", "classes", "groups"], tip: "카드를 넣고, 고치고, 숨기고, 빼는 일은 아래 ‘활동 카드’에서 해요. 저장하기도 그 안의 단추를 눌러요." },
    game: { file: "game/index.html", who: "학생", data: ["stops-game", "mini"], open: ["near"], tip: "다른 사이트를 넣으려면 아래 ‘이웃 여행지’에서 ‘+ 사이트 추가’를 눌러요. ‘메인에 보이기’를 누르면 처음 화면에도 나와요. 다 고친 뒤 ‘저장하기’를 눌러야 반영돼요." },
    care: { file: "counsel/index.html", who: "학생", data: ["stops-care", "topics", "periods", "schools"], tip: "다음에 상담 시간을 열 날이 정해지면 ‘다음 상담 시간은 언제 열리나요?’의 설명에 적어요. 예: 1월 5일 월요일 아침 8시에 열어요. 적었을 때만 진로상담과 상담 신청 화면에 나와요. 지난 안내는 지우거나 숨겨요." },
    town: { file: "town/index.html", who: "학생", data: [], tip: "학생이 쓴 글과 이달의 질문은 위쪽 ‘소식 관리’에서 다뤄요. 여기에서는 소식 종류를 숨길 수 있어요.", more: [["kinds", "소식 종류", [["k-news", "소식"], ["k-month", "이달의 질문"], ["k-ask", "선배에게 묻기"], ["k-story", "선배의 길"], ["k-letter", "두부쌤께 편지"]]]] },
    survey: { file: "survey/index.html", who: "학생", data: [], open: ["surveys"], tip: "설문 카드의 ‘고치기’를 눌러 구글 설문지 주소를 넣어요. 희망직업은 끝에 직업명 자리가 붙은 주소를 줄이지 말고 그대로 넣어요. 주소를 넣은 설문만 학생에게 보이고, 처음 화면의 ‘활동 돌아보기’에도 함께 나와요. 새 설문은 ‘+ 항목 넣기’로 더하고, 끝난 설문은 숨겨요." },
    pass: { file: "passport/index.html", who: "학생", data: [], tip: "도장판과 로그아웃은 꼭 필요해서 숨길 수 없어요." },
    guest: { name: "입구", file: "guest/index.html", who: "보호자·교직원", data: [], tip: "진학 일정과 진로 정보의 글은 위쪽 ‘소식 관리’에서 올려요." },
    parent: { name: "보호자", file: "guest/parent.html", who: "보호자·교직원", data: ["plan", "topics"], tip: "‘두부쌤이 알려 드리는 일정’과 ‘두부쌤이 고른 정보’의 글은 위쪽 ‘소식 관리’에서 올려요." },
    staff: { name: "담임·교직원", file: "guest/teacher.html", who: "보호자·교직원", data: ["plan", "staff"], tip: "‘두부쌤이 알려 드리는 일정’과 ‘두부쌤이 고른 정보’의 글은 위쪽 ‘소식 관리’에서 올려요." }
  };
  const nameOf = k => VIEW[k].name || J.MENU.find(m => m[0] === k)[1];
  const copyOf = v => JSON.parse(JSON.stringify(v || {}));
  let cur = "home", tree = null, d = {}, asIs = "", openParts = new Set(), turn = 0;
  const SIGN = { h: "숨김", x: "지움" };

  // 화면 파일을 읽어 이름표가 붙은 덩어리와 항목을 찾음. 화면을 고쳐 항목이 늘어도 여기에 저절로 나옴
  const read = b => ({ t: b.t?.textContent.trim() || "", b: b.b?.textContent.trim() || "", m: b.m?.textContent.trim() || "", h: b.h?.getAttribute("href") || "", can: { t: Boolean(b.t), b: Boolean(b.b), m: Boolean(b.m), h: Boolean(b.h) } });
  async function scan(k) {
    const res = await fetch(J.BASE + VIEW[k].file, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error("화면을 읽지 못했어요. 잠시 뒤 다시 열어 주세요.");
    const doc = new DOMParser().parseFromString(await res.text(), "text/html"), parts = [], by = {};
    J.fillNear(doc);
    const node = el => { const v = read(J.bits(el)); return { id: el.dataset.part, name: el.dataset.name || v.t, ...v, stay: "stay" in el.dataset, lists: [], kids: [] }; };
    doc.querySelectorAll("[data-part]").forEach(el => { const n = by[el.dataset.part] = node(el), up = el.parentElement.closest("[data-part]"); (up ? by[up.dataset.part].kids : parts).push(n); });
    doc.querySelectorAll("[data-list]").forEach(el => {
      if (el.dataset.list === ACT) { fixedActs = [...el.children].filter(x => x.dataset.item).map(x => ({ id: x.dataset.item, ...read(J.bits(x)) })); return; } // 활동 카드는 아래 표에서 관리
      const up = el.closest("[data-part]"), l = { id: el.dataset.list, kind: el.dataset.kind, items: [...el.children].filter(x => x.dataset.item).map(x => ({ id: x.dataset.item, ...read(J.bits(x)) })) };
      if (up) by[up.dataset.part].lists.push(l); else parts.push({ id: "", name: "들어가는 문", can: {}, stay: true, lists: [l], kids: [] });
    });
    (VIEW[k].more || []).forEach(([id, name, items]) => parts.push({ id: "", name, can: {}, stay: true, kids: [], lists: [{ id, kind: "fixed", items: items.map(([i, t]) => ({ id: i, t, b: "", can: {} })) }] }));
    return parts;
  }
  const bag = (name, id) => ((d[name] ||= {})[id] ||= {});
  const seen = (o, x) => ({ ...o, ...Object.fromEntries(Object.entries(x || {}).filter(e => e[1])) });
  // 목록에 지금 들어 있는 항목 : 원래 있던 것과 새로 넣은 것을 정한 순서대로
  function itemsOf(l) {
    const all = [...l.items.map(x => ({ ...seen(x, d.items?.[x.id]), id: x.id, first: x, can: x.can, s: d.items?.[x.id]?.s || "" })), ...(d.adds || []).filter(x => x.l === l.id).map(x => ({ ...x, s: x.s || "", added: true, can: { t: true, b: l.kind !== "talk", h: l.kind !== "talk" } }))];
    const order = [...(d.order?.[l.id] || []), ...l.items.map(x => x.id)], at = x => { const i = order.indexOf(x.id); return i < 0 ? 999 : i; };
    return all.sort((a, b) => at(a) - at(b));
  }
  // 이웃 여행지에서 메인 화면에도 보일 항목. 순서 자료의 한 줄(home-pick)에 번호만 남김
  const NEAR = "near-site", picked = () => d.order?.["home-pick"] || [], pickOff = id => { if (d.order?.["home-pick"]) d.order["home-pick"] = picked().filter(x => x !== id); };
  const btn = (act, key, text, label) => `<button class="btn" type="button" data-do="${act}" data-key="${esc(key)}"${label ? ` aria-label="${esc(label)}"` : ""}>${text}</button>`;
  const badge = v => (v.main ? '<span class="mark">메인에 나옴</span>' : "") + (v.s ? `<span class="mark off">${SIGN[v.s]}</span>` : "") + (v.added ? '<span class="mark">새로 넣음</span>' : v.edited ? '<span class="mark">고침</span>' : "");
  const line = (v, key, tools) => `<li class="${v.s ? "is-off" : ""}"><div class="what"><b>${esc(v.t || v.name)}</b>${badge(v)}${v.b ? `<small>${esc(v.b)}</small>` : ""}</div><div class="do">${tools}</div></li>`;
  function listBox(l) {
    const all = itemsOf(l), live = all.filter(v => v.s !== "x"), dead = all.filter(v => v.s === "x"), fixed = l.kind === "fixed";
    return `<ul class="picks">${live.map((v, i) => { const e = d.items?.[v.id], key = l.id + "/" + v.id; v.edited = !v.added && Boolean(e && (e.t || e.b || e.h)); v.main = l.id === NEAR && !v.s && picked().includes(v.id); return line(v, key, (l.id === NEAR && !v.s ? btn("pick", key, picked().includes(v.id) ? "메인에서 빼기" : "메인에 보이기", `${v.t} ${picked().includes(v.id) ? "메인에서 빼기" : "메인에 보이기"}`) : "") + btn("eye", key, v.s ? "보이기" : "숨기기", `${v.t} ${v.s ? "보이기" : "숨기기"}`) + (fixed ? "" : (v.can.t || v.can.b ? btn("edit", key, "고치기", v.t + " 고치기") : "") + (i ? btn("up", key, "▲", v.t + " 위로") : "") + (i < live.length - 1 ? btn("down", key, "▼", v.t + " 아래로") : "") + btn("cut", key, "지우기", v.t + " 지우기"))); }).join("") || "<li>보여 줄 항목이 없어요.</li>"}</ul>`
      + (fixed ? "" : `<div class="btns">${btn("add", l.id, l.id === NEAR ? "+ 사이트 추가" : "+ 항목 넣기")}</div>`)
      + (dead.length ? `<details class="gone"><summary>지운 항목 ${dead.length}개</summary><ul class="picks">${dead.map(v => line(v, "", btn("back", l.id + "/" + v.id, "되살리기", v.t + " 되살리기"))).join("")}</ul></details>` : "");
  }
  function partBox(p, deep) {
    const e = p.added ? { s: p.s } : d.parts?.[p.id] || {}, v = { ...seen(p, e), s: e.s || "", added: p.added }, key = "#" + p.id;
    v.name = p.can.t ? v.t : p.name; v.t = v.name; v.edited = !p.added && Boolean(e.t || e.b || e.m);
    const n = p.lists.reduce((a, l) => a + itemsOf(l).filter(x => !x.s).length, 0), more = p.lists.length || p.kids.length;
    const tools = p.id ? (p.stay ? "" : btn("eye", key, v.s ? "보이기" : "숨기기", `${v.name} ${v.s ? "보이기" : "숨기기"}`)) + (p.can.t || p.can.b || p.can.m ? btn("edit", key, p.stay ? "글 고치기" : "제목 고치기", v.name + " 고치기") : "") + (p.stay ? "" : v.s === "x" ? btn("back", key, "되살리기", v.name + " 되살리기") : btn("cut", key, "지우기", v.name + " 지우기")) : "";
    if (v.s === "x") return line({ ...v, b: "" }, key, btn("back", key, "되살리기", v.name + " 되살리기")).replace(/^<li/, '<div').replace(/<\/li>$/, "</div>").replace('class="', 'class="lone ');
    const inside = p.lists.map(listBox).join("") + p.kids.map(k => partBox(k, true)).join("");
    return `<section class="piece${deep ? " deep" : ""}${v.s ? " is-off" : ""}"><div class="piece-top"><div class="what"><h4>${esc(v.name)}</h4>${badge(v)}${more && p.lists.length ? `<small>보이는 항목 ${n}개</small>` : ""}</div><div class="do">${tools}</div></div>${more ? `<details data-open="${esc(p.id || p.name)}"${openParts.has(p.id || p.name) ? " open" : ""}><summary>안에 든 항목 보기</summary><div>${inside}</div></details>` : ""}</section>`;
  }
  const added = () => (d.secs || []).map(x => ({ id: x.id, name: x.t, t: x.t, b: x.b || "", s: x.s || "", can: { t: true, b: true }, added: true, lists: [{ id: x.id, kind: "extra", items: [] }], kids: [] }));
  const tidy = v => { // 비어 있는 것은 빼고 보냄
    const o = copyOf(v);
    ["parts", "items", "order"].forEach(k => { for (const i in o[k] || {}) { if (!Array.isArray(o[k][i])) for (const j in o[k][i]) if (!o[k][i][j]) delete o[k][i][j]; if (!Object.keys(o[k][i]).length) delete o[k][i]; } if (o[k] && !Object.keys(o[k]).length) delete o[k]; });
    if (o.menu) { if (!o.menu.name) delete o.menu.name; if (!o.menu.hide) delete o.menu.hide; if (!Object.keys(o.menu).length) delete o.menu; }
    ["adds", "secs"].forEach(k => { if (o[k] && !o[k].length) delete o[k]; });
    return o;
  };
  const changed = () => JSON.stringify(tidy(d)) !== asIs;
  function bar(text) {
    const c = changed(); c ? dirty.add("page") : dirty.delete("page");
    $("pageSave").disabled = $("pageUndo").disabled = !c; $("pageSay").textContent = text || (c ? "아직 저장하지 않았어요." : "");
  }
  function paint(focus, say) {
    const m = J.MENU.find(x => x[0] === cur), keep = cur === "home" || cur === "pass", all = [...tree, ...added()];
    $("pageBox").innerHTML = (m ? `<div class="menu-row"><label class="field">메뉴 이름<input class="input" id="menuName" maxlength="10" value="${esc(d.menu?.name || "")}" placeholder="${esc(m[1])}"></label>${keep ? "<p class=\"note\">이 탭은 꼭 필요해서 숨길 수 없어요.</p>" : `<label class="tick"><input type="checkbox" id="menuHide"${d.menu?.hide ? " checked" : ""}>이 탭을 메뉴에서 숨기기</label>`}</div>` : "")
      + (VIEW[cur].tip ? `<p class="note">${VIEW[cur].tip}</p>` : "") + all.map(p => partBox(p)).join("")
      + `<div class="btns"><button class="btn" type="button" data-do="sec">+ 새 구역 넣기</button></div>`;
    bar(say);
    if (focus) ($("pageBox").querySelector(`[data-do="${focus[0]}"][data-key="${CSS.escape(focus[1])}"]`) || $("pageBox").querySelector(`[data-key="${CSS.escape(focus[1])}"]`))?.focus({ preventScroll: true });
  }
  function data() { const list = PARTS.filter(p => VIEW[cur].data.includes(p.id || p.key)); $("dataHead").hidden = !list.length; $("dataBox").innerHTML = list.map(card).join(""); }
  async function choose(k) {
    if (dirty.size && !confirm("저장하지 않은 내용이 있어요. 저장하지 않고 다른 화면으로 갈까요?")) return;
    const mine = ++turn; dirty.clear(); cur = k; openParts = new Set(VIEW[k].open); tree = null;
    document.querySelectorAll("#viewPick button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === k)));
    $("pageHead").textContent = `${nameOf(k)} 화면`; $("pageSee").href = J.BASE + VIEW[k].file; $("pageBox").innerHTML = "<p>화면을 읽고 있어요.</p>"; $("pageSay").textContent = ""; $("pageSave").disabled = $("pageUndo").disabled = true;
    if (k === "act") { $("dataHead").hidden = true; $("dataBox").innerHTML = ""; } else data();
    try { const t = await scan(k); if (mine !== turn) return; tree = t; take(); paint(); if (k === "act") data(); }
    catch (e) { if (mine === turn) $("pageBox").innerHTML = `<p>${esc(e.message.startsWith("화면을") ? e.message : "화면을 읽지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.")}</p>`; }
  }
  function take() { d = copyOf(J.site.pages?.[cur]); asIs = JSON.stringify(tidy(d)); $("pageFirst").hidden = asIs === "{}"; }
  const newId = c => c + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

  // 항목 하나를 넣거나 고치는 창
  function form({ title, can, v, first, link, tick }, done) {
    const w = document.createElement("dialog"); w.className = "stu-edit"; w.setAttribute("aria-label", title);
    const hint = first && (can.t || can.b) ? '<p class="note">비워 두면 처음 글로 돌아가요.</p>' : "";
    w.innerHTML = `<form><h3>${esc(title)}</h3>${can.m ? `<label class="field">위쪽 작은 글<input class="input" name="m" maxlength="60" value="${esc(v.m)}"></label>` : ""}${can.t ? `<label class="field">제목<input class="input" name="t" maxlength="80" value="${esc(v.t)}"${first ? "" : " required"}></label>` : ""}${can.b ? `<label class="field">설명<textarea class="input" name="b" rows="4" maxlength="600">${esc(v.b)}</textarea></label>` : ""}${can.h ? `<label class="field">주소${link ? "" : " (없으면 비워 두세요)"}<input class="input" name="h" type="url" maxlength="500" placeholder="https://" value="${esc(v.h)}"${link && !first ? " required" : ""}></label>` : ""}${tick ? `<label class="tick"><input type="checkbox" name="main">${tick}</label>` : ""}${hint}<p role="alert"></p><div class="btns"><button class="btn main">확인</button><button class="btn" type="button">닫기</button></div></form>`;
    w.querySelector("form").onsubmit = e => {
      e.preventDefault();
      const o = Object.fromEntries([...new FormData(e.target)].map(([k, x]) => [k, x.trim()]));
      if (!first && can.t && !o.t) { w.querySelector("[role=alert]").textContent = "제목을 적어 주세요."; return; }
      if (o.h && !/^https?:\/\/[^\s"'<>]+$/.test(o.h)) { w.querySelector("[role=alert]").textContent = "주소는 https://로 시작해야 해요."; return; }
      if (first) for (const k in o) if (o[k] === first[k]) o[k] = ""; // 처음 글과 같으면 남기지 않음
      w.close(); done(o);
    };
    w.querySelector("[type=button]").onclick = () => w.close();
    w.onclose = () => w.remove();
    document.body.append(w); w.showModal();
  }
  const flat = ps => ps.flatMap(p => [p, ...flat(p.kids)]);
  const lists = () => [...flat(tree), ...added()].flatMap(p => p.lists);
  function act(what, key) {
    if (what === "sec") return form({ title: "새 구역 넣기", can: { t: true, b: true }, v: { t: "", b: "" } }, o => { const id = newId("s"); (d.secs ||= []).push({ id, ...o }); openParts.add(id); paint(["add", id]); });
    if (what === "add") { const l = lists().find(x => x.id === key), link = l.kind === "link"; return form({ title: key === NEAR ? "사이트 추가" : "항목 넣기", tick: key === NEAR ? "메인 화면에도 보이기" : "", can: { t: true, b: l.kind !== "talk", h: l.kind !== "talk" }, v: { t: "", b: "", h: "" }, link }, ({ main, ...o }) => { const id = newId("a"); (d.adds ||= []).push({ id, l: key, ...o }); if (main) (d.order ||= {})["home-pick"] = [...picked(), id]; paint(["edit", key + "/" + id]); }); }
    if (key[0] === "#") { // 구역
      const id = key.slice(1), sec = (d.secs || []).find(x => x.id === id), p = flat(tree).find(x => x.id === id);
      if (what === "edit") return form({ title: "글 고치기", can: sec ? { t: true, b: true } : p.can, v: sec ? { t: sec.t, b: sec.b || "" } : seen(p, d.parts?.[id]), first: sec ? null : p }, o => { Object.assign(sec || bag("parts", id), o); paint(["edit", key]); });
      if (what === "cut" && sec) { if (!confirm(`‘${sec.t}’ 구역과 안에 든 항목을 지울까요?`)) return; d.secs = d.secs.filter(x => x !== sec); d.adds = (d.adds || []).filter(x => x.l !== id); delete d.parts?.[id]; delete d.order?.[id]; return paint(); }
      const t = sec || bag("parts", id); t.s = what === "cut" ? "x" : what === "back" ? "" : t.s ? "" : "h";
      return paint([what === "cut" ? "back" : "eye", key]);
    }
    const [lid, id] = key.split("/"), l = lists().find(x => x.id === lid), add = (d.adds || []).find(x => x.id === id), base = l.items.find(x => x.id === id);
    if (what === "pick") { if (picked().includes(id)) pickOff(id); else (d.order ||= {})["home-pick"] = [...picked(), id]; return paint(["pick", key]); }
    if (what === "up" || what === "down") {
      const all = itemsOf(l), live = all.filter(v => v.s !== "x"), i = live.findIndex(v => v.id === id), j = i + (what === "up" ? -1 : 1);
      if (!live[j]) return;
      [live[i], live[j]] = [live[j], live[i]];
      const ids = [...live, ...all.filter(v => v.s === "x")].map(v => v.id), own = ids.filter(x => l.items.some(y => y.id === x));
      (d.order ||= {})[lid] = ids.length === own.length && own.every((x, n) => x === l.items[n].id) ? [] : ids;
      return paint([what, key]);
    }
    if (what === "edit") return form({ title: "항목 고치기", can: add ? { t: true, b: l.kind !== "talk", h: l.kind !== "talk" } : base.can, v: add ? { t: add.t, b: add.b || "", h: add.h || "" } : seen(base, d.items?.[id]), first: add ? null : base, link: l.kind === "link" }, o => { Object.assign(add || bag("items", id), o); paint(["edit", key]); });
    if (what === "cut" && add) { if (!confirm(`‘${add.t}’을 지울까요?`)) return; pickOff(id); d.adds = d.adds.filter(x => x !== add); if (d.order?.[lid]) d.order[lid] = d.order[lid].filter(x => x !== id); return paint(["add", lid]); }
    const t = add || bag("items", id); t.s = what === "cut" ? "x" : what === "back" ? "" : t.s ? "" : "h";
    paint([what === "cut" ? "add" : "eye", what === "cut" ? lid : key]);
  }
  async function store(v) {
    const mine = cur, all = [$("pageSave"), $("pageUndo"), $("pageFirst")]; all.forEach(b => { b.disabled = true; }); $("pageSay").textContent = "저장하고 있어요."; $("pageBox").inert = true;
    try {
      const pages = { [mine]: v }, act = J.site.pages?.act;
      // 예전에 진로활동 탭에 넣어 둔 설문 주소는 설문조사 탭으로 옮겨 저장하고 그 자리에서 지움. 두 곳에 남으면 고쳐도 되살아남
      if (mine === "survey" && act?.items) { const rest = Object.fromEntries(Object.entries(act.items).filter(([id]) => !id.startsWith("record-"))); if (Object.keys(rest).length < Object.keys(act.items).length) { const next = tidy({ ...act, items: rest }); pages.act = Object.keys(next).length ? next : null; } }
      const r = await Admin.saveSite({ pages }, `${nameOf(mine)} 화면을 저장했어요`);
      if (mine === cur) { take(); paint(null, v ? "저장했어요. 학생과 보호자 기기에는 길어도 10분 안에 나타나요." : "처음 화면으로 되돌렸어요."); if (mine === "act" && !dirty.has("acts")) data(); }
    } catch (e) { bar(e.code === "CHECK_INPUT" ? "저장하지 못했어요. 서버 코드가 최신인지 ‘오늘 할 일’의 알아 두기에서 확인해 주세요." : e.message); }
    finally { $("pageFirst").disabled = false; $("pageBox").inert = false; }
  }
  $("viewPick").innerHTML = ["학생", "보호자·교직원"].map(who => `<div><h3>${who} 화면</h3><div class="chips" role="group" aria-label="${who} 화면">${Object.keys(VIEW).filter(k => VIEW[k].who === who).map(k => `<button type="button" data-view="${k}" aria-pressed="false">${nameOf(k)}</button>`).join("")}</div></div>`).join("");
  $("viewPick").onclick = e => { const b = e.target.closest("[data-view]"); if (b) choose(b.dataset.view); };
  $("pageBox").onclick = e => { const b = e.target.closest("[data-do]"); if (b) act(b.dataset.do, b.dataset.key || ""); };
  $("pageBox").addEventListener("toggle", e => { const k = e.target.dataset?.open; if (k) e.target.open ? openParts.add(k) : openParts.delete(k); }, true);
  $("pageBox").addEventListener("input", e => { if (e.target.id === "menuName") (d.menu ||= {}).name = e.target.value.trim(); else if (e.target.id === "menuHide") (d.menu ||= {}).hide = e.target.checked; else return; bar(); });
  $("pageSave").onclick = () => store(tidy(d));
  $("pageUndo").onclick = () => { take(); paint(null, "고치던 것을 취소했어요."); };
  $("pageFirst").onclick = () => { if (confirm(`‘${nameOf(cur)}’ 화면을 처음 모습으로 되돌릴까요?\n숨긴 것은 다시 보이고, 새로 넣은 것은 사라져요.`)) store(null); };

  // arg : 화면 이름 뒤에 /자료 이름 (예: class/boards)이나 /구역 이름을 붙이면 그 칸을 펼쳐 보여 줌
  return { async open(arg = "") {
    const [k, part] = arg.split("/");
    if (!loaded) {
      tell("지금 쓰는 내용을 받고 있어요.");
      try { Season.keepSite((await Teacher.ask("admin/site")).site); loaded = true; tell(""); } catch (e) { return tell(e.message); }
      await choose(VIEW[k] ? k : "home");
    } else if (!dirty.size || (VIEW[k] && k !== cur)) await choose(VIEW[k] ? k : cur); // 전체 활동에서 바꾼 것이 있을 수 있어 새로 그림
    if (!part) return;
    const box = document.querySelector(`#dataBox [data-part="${part}"], #pageBox [data-open="${part}"]`); if (box) { box.open = true; setTimeout(() => box.scrollIntoView({ block: "center", behavior: "instant" }), 60); }
  } };
}
