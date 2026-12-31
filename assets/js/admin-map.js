// 관리자 페이지의 전체 활동 : 모든 탭, 활동, 게임, 설문, 도구를 한 화면에서 켜고 끄고, 걸음을 옮기고, 안내 글을 붙입니다.
// 단추를 누르면 바로 저장하고, 방금 한 일은 되돌릴 수 있습니다. 저장하는 자리는 화면 관리(admin-site.js)와 같습니다.
function startMap(Admin) {
  "use strict";
  const J = Journey, $ = id => document.getElementById(id), esc = J.esc, copy = v => JSON.parse(JSON.stringify(v ?? null));
  const TABS = [["class", "class/index.html"], ["act", "activity/index.html"], ["game", "game/index.html"], ["care", "counsel/index.html"], ["town", "town/index.html"], ["survey", "survey/index.html"]];
  const ZONE = { act: "활동", game: "게임", care: "상담" };
  // 학생 자료를 따로 관리하는 화면이 있는 활동
  const DESK = { library: ["작품 관리", "#manage/works"], agency: ["모둠 관리", "../class/agency/pages/teacher.html"], vote: ["투표 관리", "../class/vote/index.html"], booking: ["상담 관리", "../counsel/booking/teacher.html"] };
  let cards = null, busy = false, loaded = false;
  const page = k => copy(J.site.pages?.[k]) || {}, tell = t => { $("mapTell").textContent = t; };
  // 화면 파일에 적힌 카드(자기소개서, 공부법, 설문)를 읽음
  async function read(file, list) {
    const res = await fetch(J.BASE + file, { signal: AbortSignal.timeout(20000) }); if (!res.ok) throw new Error("화면을 읽지 못했어요. 잠시 뒤 다시 열어 주세요.");
    const doc = new DOMParser().parseFromString(await res.text(), "text/html");
    return [...doc.querySelectorAll(`[data-list="${list}"]>[data-item]`)].map(el => { const b = J.bits(el); return { id: el.dataset.item, name: b.t?.textContent.trim() || "", desc: b.b?.textContent.trim() || "", href: el.querySelector("a")?.getAttribute("href") || "" }; });
  }

  // ---------- 저장 ----------
  const tidy = o => { ["items", "parts", "order"].forEach(k => { for (const i in o[k] || {}) { if (!Array.isArray(o[k][i])) for (const j in o[k][i]) if (!o[k][i][j]) delete o[k][i][j]; if (!Object.keys(o[k][i]).length) delete o[k][i]; } if (o[k] && !Object.keys(o[k]).length) delete o[k]; }); if (o.menu) { for (const j in o.menu) if (!o.menu[j]) delete o.menu[j]; if (!Object.keys(o.menu).length) delete o.menu; } return o; };
  async function save(patch, label, focus) {
    if (busy) return; if (Admin.unsaved?.()) return J.toast("화면 관리에 저장하지 않은 내용이 있어요. 먼저 저장하거나 취소해 주세요.");
    busy = true; $("mapBox").setAttribute("aria-busy", "true"); tell("저장하고 있어요.");
    try { await Admin.saveSite(patch, label); tell(`${label}. 학생 기기에는 길어도 10분 안에 나타나요.`); }
    catch (e) { tell(e.message); }
    busy = false; $("mapBox").removeAttribute("aria-busy"); draw(); if (focus) document.querySelector(focus)?.focus({ preventScroll: true });
  }
  const onPage = (k, id, v) => { const o = page(k), it = (o.items ||= {}); it[id] = { ...it[id], ...v }; const next = tidy(o); return { [k]: Object.keys(next).length ? next : null }; };
  const stops = () => { const at = x => { const i = J.STOPS.indexOf(x); return i < 0 ? 99 : i; }; return [...J.EVERY].sort((a, b) => at(a) - at(b)).map(x => ({ id: x.id, name: x.name, desc: x.desc, hide: Boolean(x.hide) })); };
  const stopIs = (id, v) => stops().map(x => x.id === id ? { ...x, ...v } : x);

  // ---------- 그리기 ----------
  const sw = (kind, id, name, on) => `<button type="button" class="switch" role="switch" aria-checked="${on}" data-sw="${kind}" data-id="${esc(id)}" data-name="${esc(name)}" aria-label="${esc(name)} 학생에게 보이기"><i></i><span>${on ? "보임" : "숨김"}</span></button>`;
  const see = (href, name) => `<a class="btn" href="${esc(/^https?:/.test(href) ? href : "../" + href)}" target="_blank" rel="${/^https?:/.test(href) ? "noopener noreferrer" : "opener"}" aria-label="${esc(name)} 열어 보기">열기</a>`;
  const row = ({ kind, id, name, desc, on, tag, more = "", note }) => `<li class="${on ? "" : "is-off"}" data-row="${esc(id)}">${sw(kind, id, name, on)}<div class="what"><b>${esc(name)}</b>${tag ? `<span class="mark">${tag}</span>` : ""}${desc ? `<small>${esc(desc)}</small>` : ""}${note ? `<small class="memo-is">안내 글: ${esc(note)}</small>` : ""}</div><div class="do">${more}</div></li>`;
  const act = (what, id, text, name) => `<button class="btn" type="button" data-act="${what}" data-id="${esc(id)}" aria-label="${esc(name)} ${text === "▲" ? "위로" : text === "▼" ? "아래로" : text}">${text}</button>`;
  function draw() {
    const items = k => J.site.pages?.[k]?.items || {}, way = J.steps(true), menu = k => J.site.pages?.[k]?.menu || {};
    const nameOf = k => J.MENU.find(m => m[0] === k)?.[1] || k;
    const tabs = TABS.map(([k, f]) => row({ kind: "tab", id: k, name: menu(k).name || nameOf(k), on: !menu(k).hide, more: `${see(f, nameOf(k))}<a class="btn" href="#site/${k}">글과 구역 고치기</a>` })).join("");
    const steps = way.map((p, n) => `<section class="piece${p.off ? " is-off" : ""}"><div class="piece-top"><div class="what"><h4>${n + 1}. ${esc(p.name)}</h4><small>보이는 활동 ${p.stops.filter(s => !s.hide).length}개</small></div><div class="do">${sw("step", p.id, p.name + " 걸음", !p.off)}${act("stepname", p.id, "이름 고치기", p.name)}</div></div><ul class="picks">${p.stops.map((s, i) => row({ kind: "stop", id: s.id, name: s.name, desc: s.desc, on: !s.hide, tag: ZONE[s.zone], note: items("act")["note-" + s.id]?.b,
      more: `${act("edit", s.id, "이름·설명", s.name)}${act("note", s.id, "안내 글", s.name)}${DESK[s.id] ? `<a class="btn" href="${DESK[s.id][1]}">${DESK[s.id][0]}</a>` : ""}${see(s.href, s.name)}${i ? act("up", s.id, "▲", s.name) : ""}${i < p.stops.length - 1 ? act("down", s.id, "▼", s.name) : ""}<label class="move"><span class="sr">${esc(s.name)} 걸음 옮기기</span><select data-move="${s.id}">${way.map(x => `<option value="${x.id}"${x.id === p.id ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>` })).join("") || "<li>이 걸음에는 활동이 없어요. 다른 걸음의 활동을 옮겨 오세요.</li>"}</ul></section>`).join("");
    const plain = cards.act.map(c => { const e = items("act")[c.id] || {}; return row({ kind: "card", id: c.id, name: e.t || c.name, desc: e.b || c.desc, on: !e.s, more: `${see(c.href.replace(/^\.\.\//, ""), c.name)}<a class="btn" href="#site/act/acts">고치기</a>` }); }).join("");
    const minis = (J.site.mini || J.FIRST.MINI).map((m, i) => row({ kind: "mini", id: String(i), name: m.name, desc: m.desc, on: !m.hide, more: see(m.href, m.name) })).join("");
    const forms = cards.survey.map(c => { const e = items("survey")[c.id] || {}, ok = /^https:\/\//.test(e.h || ""); return row({ kind: "form", id: c.id, name: e.t || c.name, desc: ok ? "설문지 주소를 넣었어요." : "주소가 없어서 학생에게 보이지 않아요.", on: !e.s, more: `${act("link", c.id, ok ? "주소 바꾸기" : "주소 넣기", c.name)}${ok ? see(e.h, c.name) : ""}` }); }).join("");
    const tools = (J.site.tools || J.FIRST.TOOLS.map(t => ({ name: t.name, desc: t.desc, href: t.board ? "board:" + t.board : t.href }))).map((t, i) => row({ kind: "tool", id: String(i), name: t.name, desc: t.desc, on: !t.hide, more: t.href.startsWith("board:") ? '<a class="btn" href="#site/class/boards">반 게시판 주소</a>' : see(t.href, t.name) })).join("");
    const box = (id, title, about, inside, more = "") => `<section class="box map-part" id="map-${id}"><div class="head-row"><div><h3>${title}</h3><p>${about}</p></div>${more}</div>${inside}</section>`, open = document.activeElement?.closest?.(".map-part")?.id;
    $("mapBox").innerHTML = box("steps", "다섯 걸음과 활동", "처음 화면과 진로활동에 이 순서로 나와요. 고르기 칸에서 다른 걸음으로 옮길 수 있어요.", steps)
      + box("tabs", "탭", "숨기면 위쪽 메뉴와 처음 화면에서 함께 빠져요. 처음과 나의여권은 꼭 필요해서 숨길 수 없어요.", `<ul class="picks">${tabs}</ul>`)
      + box("forms", "설문조사", "구글 설문지 주소를 넣은 설문만 학생에게 보여요.", `<ul class="picks">${forms}</ul>`, '<a class="btn" href="#site/survey/surveys">설문 더 넣기</a>')
      + box("minis", "미니 게임", "진로게임 화면 아래쪽에 나와요.", `<ul class="picks">${minis}</ul>`, '<div class="btns"><a class="btn" href="#manage/games">기록 관리</a><a class="btn" href="#site/game/mini">게임 넣기와 고치기</a></div>')
      + box("cards", "도장이 없는 활동", "진로활동 화면에 함께 나오는 카드예요.", `<ul class="picks">${plain}</ul>`, '<a class="btn" href="#site/act/acts">활동 카드 넣기</a>')
      + box("tools", "수업도구", "수업도구 탭과 처음 화면에 나와요.", `<ul class="picks">${tools}</ul>`, '<a class="btn" href="#site/class/tools">도구 넣기와 고치기</a>');
    check(way); past();
  }

  // ---------- 상태 점검 ----------
  function check(way) {
    const list = [], add = (text, go, name) => list.push(`<li><span>${esc(text)}</span><a class="btn" href="${go}">${name}</a></li>`), h = Teacher.first || {}, items = J.site.pages?.survey?.items || {};
    if (h.old) add("구글 서버 코드가 예전 것이에요. 새 코드를 배포해야 모든 기능을 쓸 수 있어요.", "#home", "안내 보기");
    const empty = cards.survey.filter(c => !items[c.id]?.s && !/^https:\/\//.test(items[c.id]?.h || "")).map(c => items[c.id]?.t || c.name);
    if (empty.length) add(`주소가 없는 설문이 있어요: ${empty.join(", ")}`, "#map/forms", "주소 넣기");
    const rooms = [...Object.keys(J.BOARDS.tinker), ...Object.keys(J.BOARDS.quiz)], none = ["1", "2", "3"].filter(g => !rooms.some(r => r[0] === g));
    if (none.length) add(`${none.join(", ")}학년은 띵커벨 반 게시판 주소가 없어요. 학생이 누르면 띵커벨 첫 화면이 열려요.`, "#site/class/boards", "주소 넣기");
    if (h.version !== undefined && !h.month) add("이번 달 ‘이달의 질문’을 아직 올리지 않았어요.", "#town/write-month", "질문 올리기");
    const off = J.MENU.filter(m => J.site.pages?.[m[0]]?.menu?.hide).map(m => m[1]); if (off.length) add(`숨겨 둔 탭이 있어요: ${off.join(", ")}`, "#map/tabs", "확인하기");
    way.filter(p => !p.off && !p.stops.some(s => !s.hide)).forEach(p => add(`‘${p.name}’ 걸음에 보이는 활동이 없어요. 활동을 옮겨 오거나 걸음을 숨겨 주세요.`, "#map/steps", "확인하기"));
    $("mapCheck").innerHTML = list.length ? `<h3>확인하면 좋은 것 ${list.length}가지</h3><ul class="fix">${list.join("")}</ul>` : "<h3>모두 잘 되어 있어요</h3><p>주소가 빠진 설문이나 빈 걸음이 없어요.</p>";
  }

  // ---------- 고치는 창 ----------
  function ask(title, fields, done, about = "") {
    const w = document.createElement("dialog"); w.className = "stu-edit"; w.setAttribute("aria-label", title);
    w.innerHTML = `<form><h3>${esc(title)}</h3>${about ? `<p class="note">${about}</p>` : ""}${fields.map(([k, label, v, max, type]) => `<label class="field">${label}${type === "long" ? `<textarea class="input" name="${k}" rows="3" maxlength="${max}">${esc(v)}</textarea>` : `<input class="input" name="${k}" maxlength="${max}" value="${esc(v)}"${type === "url" ? ' type="url" placeholder="https://"' : ""}${type === "must" ? " required" : ""}>`}</label>`).join("")}<p role="alert"></p><div class="btns"><button class="btn main">저장하기</button><button class="btn" type="button">닫기</button></div></form>`;
    w.querySelector("form").onsubmit = e => {
      e.preventDefault(); const o = Object.fromEntries([...new FormData(e.target)].map(([k, x]) => [k, x.trim()])), bad = fields.find(f => f[4] === "url" && o[f[0]] && !/^https:\/\/[^\s"'<>]+$/.test(o[f[0]]));
      if (bad) { w.querySelector("[role=alert]").textContent = "주소는 https://로 시작해야 해요."; return; }
      w.close(); done(o);
    };
    w.querySelector("[type=button]").onclick = () => w.close(); w.onclose = () => w.remove(); document.body.append(w); w.showModal();
  }
  const EDIT = {
    edit(id) { const s = J.stop(id), first = J.FIRST.STOPS.find(x => x.id === id); ask(`${s.name} 고치기`, [["name", "이름", s.name, 30], ["desc", "설명", s.desc, 80]], o => save({ stops: stopIs(id, { name: o.name || first.name, desc: o.desc || first.desc }) }, `‘${o.name || first.name}’의 이름과 설명을 고쳤어요`, `[data-act="edit"][data-id="${id}"]`), "비워 두면 처음 글로 돌아가요."); },
    note(id) { const s = J.stop(id), n = J.site.pages?.act?.items?.["note-" + id] || {}; ask(`${s.name} 안내 글`, [["b", "학생에게 보일 말", n.b || "", 200, "long"], ["h", "함께 볼 자료 주소 (없으면 비워 두세요)", n.h || "", 500, "url"]], o => save({ pages: onPage("act", "note-" + id, { b: o.b, h: o.b ? o.h : "" }) }, o.b ? `‘${s.name}’에 안내 글을 붙였어요` : `‘${s.name}’의 안내 글을 뺐어요`, `[data-act="note"][data-id="${id}"]`), "활동 화면 맨 위에 ‘두부쌤 한마디’로 나와요. 예: 이번 주 금요일까지 해요. 비우면 사라져요."); },
    link(id) { const c = cards.survey.find(x => x.id === id), e = J.site.pages?.survey?.items?.[id] || {}; ask(`${e.t || c.name} 주소`, [["h", "구글 설문지 주소", e.h || "", 500, "url"]], o => save({ pages: onPage("survey", id, { h: o.h }) }, o.h ? "설문지 주소를 저장했어요" : "설문지 주소를 뺐어요", `[data-act="link"][data-id="${id}"]`), "설문지의 ‘보내기’에서 받은 주소를 줄이지 말고 그대로 넣어요. 끝에 붙은 글자까지 모두 있어야 해요."); },
    stepname(id) { const p = J.steps(true).find(x => x.id === id), e = J.site.pages?.home?.items?.[id] || {}; ask("걸음 고치기", [["t", "이름", e.t || p.name, 20], ["b", "설명", e.b || "", 60]], o => save({ pages: onPage("home", id, { t: o.t, b: o.b }) }, "걸음의 글을 고쳤어요", `[data-act="stepname"][data-id="${id}"]`), "비워 두면 처음 글로 돌아가요."); },
    up: id => shift(id, -1), down: id => shift(id, 1)
  };
  function place(change, label, focus) {
    const o = page("home"), order = (o.order ||= {}), map = Object.fromEntries(J.steps(true).map(p => [p.id, p.stops.map(s => s.id)])); change(map); Object.assign(order, map);
    save({ pages: { home: tidy(o) } }, label, focus);
  }
  const shift = (id, by) => place(map => { const l = Object.values(map).find(x => x.includes(id)), i = l.indexOf(id); if (l[i + by]) [l[i], l[i + by]] = [l[i + by], l[i]]; }, `‘${J.stop(id).name}’의 순서를 바꿨어요`, `[data-act="${by < 0 ? "up" : "down"}"][data-id="${id}"]`);
  function flip(kind, id, name, on) {
    const label = `‘${name}’${/[가-힣]$/.test(name) && (name.charCodeAt(name.length - 1) - 44032) % 28 ? "을" : "를"} ${on ? "보이게 했어요" : "숨겼어요"}`, focus = `[data-sw="${kind}"][data-id="${id}"]`, rows = k => (J.site[k] ? copy(J.site[k]) : k === "mini" ? J.FIRST.MINI.map(m => ({ name: m.name, desc: m.desc, href: m.href })) : J.FIRST.TOOLS.map(t => ({ name: t.name, desc: t.desc, href: t.board ? "board:" + t.board : t.href }))).map((x, i) => i === +id ? { ...x, hide: !on } : x);
    const s = on ? "" : "h";
    if (kind === "stop") { const it = J.site.pages?.act?.items?.[id]; return save({ stops: stopIs(id, { hide: !on }), ...(it?.s ? { pages: onPage("act", id, { s: "" }) } : {}) }, label, focus); } // 화면 관리에서 뺀 카드도 되살림
    if (kind === "tab") { const o = page(id); o.menu = { ...o.menu, hide: !on }; const next = tidy(o); return save({ pages: { [id]: Object.keys(next).length ? next : null } }, label, focus); }
    save(kind === "step" ? { pages: onPage("home", id, { s }) } : kind === "card" ? { pages: onPage("act", id, { s }) } : kind === "form" ? { pages: onPage("survey", id, { s }) } : kind === "mini" ? { mini: rows("mini") } : { tools: rows("tools") }, label, focus);
  }
  $("mapBox").onclick = e => {
    const b = e.target.closest("button"); if (!b || busy) return; const { sw: kind, act: what, id, name } = b.dataset;
    if (kind) flip(kind, id, name, b.getAttribute("aria-checked") !== "true"); else if (what) EDIT[what](id);
  };
  $("mapBox").onchange = e => { const id = e.target.dataset.move, to = e.target.value; if (id) place(map => { for (const k in map) map[k] = map[k].filter(x => x !== id); map[to].push(id); }, `‘${J.stop(id).name}’의 걸음을 옮겼어요`, `[data-move="${id}"]`); };

  // ---------- 되돌리기와 백업 ----------
  function past() {
    const l = Admin.past; $("mapPast").innerHTML = l.length ? l.slice(-5).reverse().map((x, i) => `<li><span>${x.t} · ${esc(x.label)}</span>${i ? "" : '<button class="btn" type="button" id="mapUndo">되돌리기</button>'}</li>`).join("") : "<li>관리자 페이지를 연 뒤에 바꾼 것이 여기에 나와요.</li>";
    if ($("mapUndo")) $("mapUndo").onclick = async () => { if (Admin.unsaved?.()) return J.toast("화면 관리에 저장하지 않은 내용이 있어요. 먼저 저장하거나 취소해 주세요."); $("mapUndo").disabled = true; tell("되돌리고 있어요."); try { await Admin.undo(); tell("되돌렸어요."); } catch (x) { tell(x.message); } draw(); };
  }
  $("mapDown").onclick = () => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ kind: "happy-journey-site", at: J.today(), site: J.site }, null, 1)], { type: "application/json" }));
    a.download = `진로플랫폼 화면 설정 ${J.today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); tell("화면 설정을 내려받았어요. ‘9. 비공개(업로드 금지)’ 폴더에 두세요.");
  };
  $("mapUp").onclick = () => $("mapFile").click();
  $("mapFile").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    let v; try { v = JSON.parse(await f.text()); } catch { /* 아래에서 알림 */ }
    if (v?.kind !== "happy-journey-site" || !v.site || typeof v.site !== "object") return tell("화면 설정 파일이 아니에요. 이 화면에서 내려받은 파일을 골라 주세요.");
    const patch = Admin.patchTo(v.site); if (!Object.keys(patch).length) return tell("지금 설정과 똑같은 파일이에요.");
    if (confirm(`${v.at}에 내려받은 화면 설정으로 바꿀까요?\n지금 설정은 ‘최근에 바꾼 것’에서 되돌릴 수 있어요. 학생 명단과 기록은 바뀌지 않아요.`)) save(patch, `${v.at} 설정으로 되돌렸어요`);
  };

  return { async open(part) {
    const go = () => { if (part) $("map-" + part)?.scrollIntoView({ block: "start", behavior: "instant" }); };
    if (loaded) { draw(); go(); }
    else tell("지금 쓰는 내용을 받고 있어요.");
    try {
      const [r, a, s] = await Promise.all([Teacher.ask("admin/site"), cards?.act || read("activity/index.html", "act-more"), cards?.survey || read("survey/index.html", "survey-list")]);
      cards = { act: a, survey: s }; if (!busy) { Season.keepSite(r.site); draw(); if (!loaded) { tell(""); go(); } } loaded = true;
    } catch (e) { tell(e.message); }
  } };
}
