// 여진이와 진로 팡팡 : 이웃한 조각을 바꿔 같은 그림 셋을 맞추는 놀이. 직업인의 부탁(모을 조각)을 들어주면 레벨이 오르고 시간이 늘어납니다. (꾸밈은 pang.css)
// 순위표에는 점수와 도착한 레벨을 보냅니다. 서버에서 쓰는 이름은 예전 '진로 단어 팡팡'과 같은 words라서, 그때의 기록(100 이하)도 순위표에 그대로 남습니다.
// 직업의 하는 일은 jobs.js(커리어넷 직업백과)를 그대로 씁니다. 점수 규칙을 바꾸면 구글 서버의 MINI_RULE(words)도 함께 봅니다.
{
  "use strict";
  const $ = id => document.getElementById(id), { shuffle, sound } = Play, esc = Mini.esc, num = Mini.num, keep = Play.store("words"), N = 7, LINE = "#6d4a62";
  const p = (d, f, w = 2.2) => `<path d="${d}" fill="${f}" stroke="${LINE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, o = (x, y, r, f, w = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${LINE}" stroke-width="${w}"/>`;
  // 조각 : 바탕색, 진한 색, 그림, 이 조각을 부탁하는 직업(jobs.js의 이름)
  const KIND = [
    { c: "#ff9cb9", e: "#e8628c", s: p("M30 46C12 34 13 18 22 18 27 18 30 22 30 25 30 22 33 18 38 18 47 18 48 34 30 46z", "#fff") + `<path d="M30 25v13M23.500 31.500h13" stroke="#f0487f" stroke-width="5" stroke-linecap="round"/>`, j: ["의사", "간호사", "약사", "응급구조사", "수의사"] },
    { c: "#ffbf70", e: "#e08a2c", s: p("M19 32h22l-4 14H23z", "#ff8f9f") + `<path d="M26 33l1.500 12M34 33l-1.500 12" stroke="#fff" stroke-width="2.400"/>` + p("M17 32C13 26 20 22 22 23 22 15 38 15 38 23 41 21 47 27 43 32z", "#fff") + o(30, 15.500, 4, "#ff4f73"), j: ["제과사·제빵사", "조리사", "바리스타"] },
    { c: "#c0a2ff", e: "#8a62e0", s: p("M30 15C45 15 49 27 45 34 42 39 37 33 34 37 32 41 36 45 29 46 17 46 13 38 14 30 15 21 21 15 30 15z", "#fff3dc") + `<circle cx="23" cy="25" r="3.500" fill="#ff5f8a"/><circle cx="32" cy="21.500" r="3.500" fill="#ffc93c"/><circle cx="40" cy="26.500" r="3.500" fill="#4fbf8a"/><circle cx="20.500" cy="35" r="3.500" fill="#5b9ff0"/>`, j: ["화가", "웹툰작가", "패션디자이너", "제품디자이너", "메이크업아티스트"] },
    { c: "#7fc4ff", e: "#3d8fd8", s: p("M15 23h7l3-5h10l3 5h7v21H15z", "#fff") + o(30, 33, 8, "#5b6b9a") + `<circle cx="30" cy="33" r="4" fill="#b9dcff"/><circle cx="28" cy="31" r="1.800" fill="#fff"/><circle cx="41" cy="27.500" r="1.900" fill="#ff6f9f"/>`, j: ["사진작가", "영화감독", "기자", "큐레이터"] },
    { c: "#a6e39a", e: "#55b04c", s: `<path d="M30 31v16" stroke="#3f8f4c" stroke-width="3.500" stroke-linecap="round"/>` + p("M30 45C20 45 18 38 18 36 25 35 30 39 30 45zM30 45C40 45 42 38 42 36 35 35 30 39 30 45z", "#5fbf6a", 1.800) + p("M20 14l5 5 5-7 5 7 5-5C44 28 38 33 30 33S16 28 20 14z", "#ff7fa6"), j: ["플로리스트", "조경원", "행사기획자"] },
    { c: "#7b86e8", e: "#4a53b8", s: `<circle cx="17" cy="18" r="1.800" fill="#fff"/><circle cx="44" cy="43" r="1.800" fill="#fff"/><circle cx="44" cy="17" r="1.300" fill="#ffe27a"/>` + o(30, 30, 11, "#ffd45e") + `<path d="M22 27q8 4 16-1M21 33q9 4 17 0" stroke="#f0a43c" stroke-width="2.400" fill="none"/><path d="M20.500 26C8 34 14 40 30 34 46 28 50 20 39.500 24" fill="none" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/><path d="M20.500 26C8 34 14 40 30 34 46 28 50 20 39.500 24" fill="none" stroke="#ffb3d1" stroke-width="2.800" stroke-linecap="round"/>`, j: ["천문학연구원", "일기예보관", "해양학연구원", "비행기조종사"] },
    { c: "#ffe06a", e: "#d9a51c", s: p("M24 18l19-4v22a6 5 0 1 1-4-4.700V22l-11 2.300V40a6 5 0 1 1-4-4.700z", "#a06bea"), j: ["작곡가", "연주가", "지휘자", "안무가", "성우"] },
    { c: "#f7ead6", e: "#cfae86", s: p("M30 20C25 15 17 15 13 17V42C17 40 25 40 30 44 35 40 43 40 47 42V17C43 15 35 15 30 20z", "#ff7b6b") + p("M30 20C26 17 20 17 16.500 18.500V38.500C20 37 26 38 30 41 34 38 40 37 43.500 38.500V18.500C40 17 34 17 30 20z", "#fff", 1.800) + `<path d="M30 20v20M20 24q4-.5 7 1M20 29q4-.5 7 1M40 24q-4-.5-7 1M40 29q-4-.5-7 1" stroke="${LINE}" stroke-width="1.600" fill="none" stroke-linecap="round"/>`, j: ["사서", "소설가", "초등학교 교사", "번역가"] }
  ];
  const JOB = Object.fromEntries(JOBS.map(j => [j.n, j])), ALL = KIND.flatMap(k => k.j).filter(n => JOB[n]);
  const plate = k => `<rect x="3" y="5" width="54" height="53" rx="17" fill="${k.e}"/><rect x="3" y="2" width="54" height="53" rx="17" fill="${k.c}"/><path d="M12 13Q13 8 20 7.500H38" fill="none" stroke="#ffffffb0" stroke-width="4" stroke-linecap="round"/>`;
  const RAIN = `<defs><linearGradient id="rain" x2="1" y2="1"><stop offset="0" stop-color="#ff8fb4"/><stop offset=".35" stop-color="#ffd45e"/><stop offset=".68" stop-color="#8fe0b8"/><stop offset="1" stop-color="#a9a2ff"/></linearGradient></defs>`;
  const ART = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${RAIN}${KIND.map((k, i) => `<symbol id="k${i}" viewBox="0 0 60 60">${plate(k)}${k.s}</symbol>`).join("")}
    <symbol id="kstar" viewBox="0 0 60 60"><path d="M30 3l8 16.500 18 2.400-13.200 12.500 3.300 18L30 43.500 13.900 52.400l3.300-18L4 21.900l18-2.400z" fill="url(#rain)" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M30 3l8 16.500 18 2.400-13.200 12.500 3.300 18L30 43.500 13.900 52.400l3.300-18L4 21.900l18-2.400z" fill="none" stroke="${LINE}" stroke-width="1.800" stroke-linejoin="round"/><circle cx="24" cy="27" r="2.800" fill="${LINE}"/><circle cx="36" cy="27" r="2.800" fill="${LINE}"/><path d="M26.500 32.500q3.500 3.500 7 0" fill="none" stroke="${LINE}" stroke-width="2.200" stroke-linecap="round"/></symbol>
    <symbol id="krow" viewBox="0 0 60 60"><path d="M10 30h40M16 22l-9 8 9 8M44 22l9 8-9 8" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 30h40M16 22l-9 8 9 8M44 22l9 8-9 8" fill="none" stroke="#f0487f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="kcol" viewBox="0 0 60 60"><g transform="rotate(90 30 29)"><path d="M10 30h40M16 22l-9 8 9 8M44 22l9 8-9 8" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 30h40M16 22l-9 8 9 8M44 22l9 8-9 8" fill="none" stroke="#f0487f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></symbol>
    <symbol id="kbomb" viewBox="0 0 60 60"><rect x="4" y="3" width="52" height="51" rx="16" fill="none" stroke="#fff" stroke-width="6"/><rect x="4" y="3" width="52" height="51" rx="16" fill="none" stroke="#ff9a1f" stroke-width="3" stroke-dasharray="7 6"/><path d="M47 5l2.500 6 6 2.500-6 2.500-2.500 6-2.500-6-6-2.500 6-2.500z" fill="#ffd45e" stroke="${LINE}" stroke-width="1.500"/></symbol>
    <symbol id="kfog" viewBox="0 0 60 60"><path d="M12 47C1 45 3 31 13 32 12 20 27 14 33 23 42 17 52 25 48 33 59 34 58 46 48 47z" fill="#e9f1ffe8" stroke="#8fa5cf" stroke-width="2.200" stroke-linejoin="round"/><circle cx="24" cy="36" r="2.200" fill="#5d6f99"/><circle cx="37" cy="36" r="2.200" fill="#5d6f99"/><path d="M28 41.500q2.500-2.500 5 0" fill="none" stroke="#5d6f99" stroke-width="2" stroke-linecap="round"/></symbol></svg>`;
  const pic = (id, cls = "") => `<svg class="${cls}" viewBox="0 0 60 60" aria-hidden="true"><use href="#k${id}"/></svg>`;

  // ---------- 레벨 ----------
  // kinds 조각 종류, want 모을 종류의 수, count 하나마다 모을 수, fog 먹구름, time 깨면 늘어나는 시간(초), hint 힌트까지 걸리는 시간(초)
  const LEVEL = n => ({ kinds: n < 4 ? 5 : n < 9 ? 6 : 7, want: n < 3 ? 1 : n < 8 ? 2 : 3, count: Math.min(24, 7 + n), fog: n < 3 ? 0 : Math.min(14, n), time: Math.max(8, 21 - n), hint: Math.min(9, 2.500 + n * .5) });
  const FEVER = 8000, COMBO = 3200;
  let g = null, cell = [], pool = [], level = 1, set = null, want = [], job = null, score = 0, busy = false, combo = 0, best = 0, comboAt = -9e9, heat = 0, feverAt = 0, chances = 1, idleAt = 0, pick = -1, cur = 24, hinted = [], fx = [], helped = [], made = 0, mood = "idle", moodAt = 0, raf = 0, drag = null, cheerWord = 0;
  const kinds = () => pool.slice(0, set.kinds), rnd = a => a[Math.floor(Math.random() * a.length)], R = i => Math.floor(i / N), C = i => i % N;
  const near = (a, b) => Math.abs(R(a) - R(b)) + Math.abs(C(a) - C(b)) === 1, fever = () => g && g.t < feverAt;

  function put(i, t, from) {
    cell[i] = t; if (!t) return;
    if (!t.el) { t.el = Play.el("div", "", "tile"); if (from !== undefined) t.el.style.transform = `translate(${C(i) * 100}%,${from * 100}%)`; $("grid").append(t.el); look(t); if (from !== undefined) void t.el.offsetWidth; }
    t.el.style.transform = `translate(${C(i) * 100}%,${R(i) * 100}%)`;
  }
  function look(t) { t.el.innerHTML = t.sp === "star" ? pic("star") : pic(t.k) + (t.sp ? pic(t.sp, "sp") : "") + (t.fog ? pic("fog", "fog") : ""); }
  const fresh = k => ({ k, sp: "", fog: false, el: null });

  // 한 줄로 셋 이상 이어진 자리
  function runs(at = i => cell[i]) {
    const out = [], same = (a, b) => { const x = at(a), y = at(b); return x && y && x.sp !== "star" && y.sp !== "star" && x.k === y.k; };
    for (const [d, long] of [[1, i => C(i)], [N, i => R(i)]]) for (let i = 0; i < N * N; i++) { if (long(i) && same(i - d, i)) continue; const r = [i]; while (long(r.at(-1)) < N - 1 && same(r.at(-1), r.at(-1) + d)) r.push(r.at(-1) + d); if (r.length > 2) out.push({ r, d }); }
    return out;
  }
  // 바꿀 수 있는 두 자리 찾기
  function move() {
    const out = [];
    for (let i = 0; i < N * N; i++) for (const d of [1, N]) { const j = i + d; if (j >= N * N || (d === 1 && !C(j)) || cell[i].fog || cell[j].fog) continue; if (cell[i].sp === "star" || cell[j].sp === "star" || (cell[i].sp && cell[j].sp) || runs(q => cell[q === i ? j : q === j ? i : q]).length) out.push([i, j]); }
    return out;
  }
  function deal(gifts = []) {
    $("grid").replaceChildren(); cell = []; let list, tries = 0;
    do { list = []; for (let i = 0; i < N * N; i++) { let k; do k = rnd(kinds()); while ((C(i) > 1 && list[i - 1].k === k && list[i - 2].k === k) || (R(i) > 1 && list[i - N].k === k && list[i - 2 * N].k === k)); list.push(fresh(k)); } cell = list; } while (!move().length && ++tries < 50);
    const spots = shuffle([...list.keys()]); gifts.forEach(sp => { list[spots.pop()].sp = sp; }); spots.slice(0, set.fog).forEach(i => { list[i].fog = true; });
    cell = []; list.forEach((t, i) => { put(i, t, R(i) - N - 1); });
    if (!move().length) cell.forEach(t => { if (t.fog) { t.fog = false; look(t); } });
  }
  function start(n, gifts) {
    level = n; set = LEVEL(n); const ks = shuffle(kinds()).slice(0, set.want), names = KIND[ks[0]].j.filter(x => JOB[x]);
    want = ks.map(k => ({ k, left: set.count })); job = JOB[rnd(names.filter(x => !helped.includes(x)).length ? names.filter(x => !helped.includes(x)) : names)];
    deal(gifts); busy = false; idleAt = g.t; ask(); g.mid(`레벨 ${level}`, "콤보");
  }
  function ask() {
    $("who").innerHTML = `<b>${esc(job.n)}</b>의 부탁`; $("want").innerHTML = want.map(w => `<span class="${w.left ? "" : "ok"}">${pic(w.k)}${w.left || "✓"}</span>`).join("");
    $("chance").disabled = !chances; $("chance").innerHTML = `<i>★ ${chances}</i>찬스`;
  }
  const feel = (m, ms = 900) => { mood = m; moodAt = g.t + ms; };

  // ---------- 맞추기 ----------
  function swap(a, b) {
    if (!g?.live || busy) return; unhint(); choose(-1);
    const x = cell[a], y = cell[b]; if (!x || !y) return;
    if (x.fog || y.fog) { sound.bad(); g.goal("먹구름이 낀 조각은 옆에서 팡! 하면 풀려요"); return; }
    busy = true; idleAt = g.t; put(a, y); put(b, x); sound.tap();
    const star = x.sp === "star" ? [b, y] : y.sp === "star" ? [a, x] : null, two = x.sp && y.sp;
    g.after(150, () => {
      if (star) { const k = star[1].sp === "star" ? null : star[1].k; count(); return pop(new Set(cell.flatMap((t, i) => t && (k === null || t.k === k || i === star[0]) && (t.sp !== "star" || i === star[0] || k === null) ? [i] : [])), 1, [], star[0]); }
      if (!two && !runs().length) { put(a, x); put(b, y); sound.beep(260, .12, .1, 0, "sine"); return g.after(150, () => { busy = false; }); }
      count(); if (two) return pop(new Set([a, b]), 1); solve(1, [b, a]);
    });
  }
  function count() { combo = g.t - comboAt < COMBO ? combo + 1 : 1; comboAt = g.t; best = Math.max(best, combo); if (combo > 1) g.mid(`레벨 ${level}`, `${combo}콤보!`); else g.mid(`레벨 ${level}`, "콤보"); }
  function solve(chain, moved = []) {
    const found = runs(); if (!found.length) return calm();
    const hit = new Set(found.flatMap(f => f.r)), make = [];
    const cross = i => found.some(f => f.d === 1 && f.r.includes(i)) && found.some(f => f.d === N && f.r.includes(i));
    for (const f of found) {
      const x = f.r.find(cross), at = f.r.length > 4 || x === undefined ? moved.find(i => f.r.includes(i)) ?? f.r[f.r.length >> 1] : x, sp = f.r.length > 4 ? "star" : x !== undefined ? "bomb" : f.r.length === 4 ? (f.d === 1 ? "row" : "col") : "";
      if (sp && !cell[at].fog && !cell[at].sp && !make.some(m => m[0] === at || (m[1] === "bomb" && sp === "bomb" && m[2] === cell[at].k))) make.push([at, sp, cell[at].k]);
    }
    pop(hit, chain, make);
  }
  // 터뜨리기 : 특별 조각이 닿으면 함께 터지고, 먹구름은 한 번에 구름만 걷힘
  function pop(hit, chain, make = [], from = -1) {
    const all = new Set(hit), todo = [...hit], beams = []; let big = false;
    while (todo.length) {
      const i = todo.pop(), t = cell[i]; if (!t || !t.sp || t.fog || make.some(m => m[0] === i)) continue; big = true; let more = [];
      if (t.sp === "row") { more = [...Array(N).keys()].map(c => R(i) * N + c); beams.push(["row", i]); } else if (t.sp === "col") { more = [...Array(N).keys()].map(r => r * N + C(i)); beams.push(["col", i]); }
      else if (t.sp === "bomb") { for (let r = -1; r < 2; r++) for (let c = -1; c < 2; c++) if (R(i) + r >= 0 && R(i) + r < N && C(i) + c >= 0 && C(i) + c < N) more.push(i + r * N + c); beams.push(["bomb", i]); }
      else if (i !== from) { const k = rnd(kinds()); more = cell.flatMap((q, n) => q?.k === k && q.sp !== "star" ? [n] : []); }
      more.forEach(n => { if (!all.has(n)) { all.add(n); todo.push(n); } });
    }
    const gone = [], clear = new Set();
    all.forEach(i => { const t = cell[i]; if (!t) return; if (t.fog) { clear.add(i); return; } if (!make.some(m => m[0] === i)) gone.push(i); [i - 1, i + 1, i - N, i + N].forEach(n => { if (cell[n]?.fog && near(i, n)) clear.add(n); }); });
    clear.forEach(i => { cell[i].fog = false; look(cell[i]); spray(i, "#c9d8f5", 5); });
    const hot = fever() ? 2 : 1, got = Math.round((gone.length + make.length) * 10 * (1 + (chain - 1) * .5) * (1 + Math.min(10, combo - 1) * .1) / 10) * 10 * hot; score += got; g.num(num(score));
    [...gone, ...make.map(m => m[0])].forEach(i => { const t = cell[i], w = want.find(x => x.k === t.k && t.sp !== "star"); if (w && w.left) w.left--; });
    gone.forEach(i => { const t = cell[i]; t.el.classList.add("gone"); spray(i, KIND[t.k].c, 4); cell[i] = null; const el = t.el; setTimeout(() => el.remove(), 210); });
    make.forEach(([i, sp]) => { cell[i].sp = sp; look(cell[i]); made++; });
    if (gone.length) { const i = gone[gone.length >> 1]; fx.push({ text: `+${got}`, x: C(i) + .5, y: R(i) + .3, t: now(), life: .8 }); }
    beams.forEach(([k, i]) => fx.push({ beam: k, x: C(i) + .5, y: R(i) + .5, t: now(), life: .35 }));
    sound.good(Math.min(24, combo * 2 + chain * 3)); if (big) { sound.beep(180, .22, .16, 0, "sine"); sound.beep(1319, .16, .12, .06); }
    if (chain > 2) g.pop(["좋아!", "멋져!", "반짝반짝!", "최고야!"][Math.min(3, chain - 3)]); else if (combo && combo % 5 === 0 && chain === 1) g.pop(`${combo}콤보! ${["도전!", "열정!", "꿈!", "끈기!"][cheerWord++ % 4]}`);
    if (!fever()) { heat = Math.min(100, heat + gone.length * 1.900 + chain); if (heat >= 100) { feverAt = g.t + FEVER; heat = 100; g.pop("피버 타임! 점수 2배"); [784, 988, 1175, 1568].forEach((f, n) => sound.beep(f, .16, .15, n * .08)); } }
    feel("cheer", big ? 1400 : 800); ask(); g.after(200, () => fall(chain));
  }
  function fall(chain) {
    const ks = kinds();
    for (let c = 0; c < N; c++) { let r = N - 1; for (let q = N - 1; q >= 0; q--) { const t = cell[q * N + c]; if (!t) continue; if (q !== r) { cell[q * N + c] = null; put(r * N + c, t); } r--; } for (let up = -1; r >= 0; r--, up--) put(r * N + c, fresh(rnd(ks)), up); }
    g.after(200, () => solve(chain + 1));
  }
  function calm() {
    if (want.every(w => !w.left)) return next();
    if (!move().length) { g.pop("새로 섞을게요!"); const list = shuffle(cell); list.forEach((t, i) => { t.fog = false; look(t); put(i, t); }); return g.after(260, () => runs().length ? solve(1) : move().length ? (busy = false) : (deal(), busy = false)); }
    busy = false; idleAt = g.t;
  }
  function next() {
    const add = 300 + level * 200, gifts = cell.filter(t => t.sp && t.sp !== "star").map(t => t.sp).slice(0, 3), was = job, time = set.time; score += add; g.num(num(score)); helped.push(was.n); if (level % 3 === 0) chances = Math.min(3, chances + 1);
    if (!(keep.get().dex || []).includes(was.n)) keep.set({ dex: [...(keep.get().dex || []), was.n] });
    const box = Play.el("div", "", "meet"); box.setAttribute("role", "status"); box.innerHTML = `${pic(want[0].k)}<small>레벨 ${level} 통과!</small><b>${was.e} ${esc(was.n)}</b><p>${esc(was.d)}</p><em>+${num(add)}점 · 시간 +${time}초</em>`; $("pang").append(box);
    [659, 784, 988, 1319].forEach((f, i) => sound.beep(f, .2, .16, i * .09)); feel("cheer", 2600); for (let i = 0; i < 10; i++) spray(Math.floor(Math.random() * N * N), rnd(KIND).c, 3);
    g.more(2300 + time * 1000, 70000); if (fever()) feverAt += 2300; comboAt += 2300;
    g.after(2300, () => { box.remove(); start(level + 1, gifts); g.pop(level === 3 ? "먹구름 등장!" : LEVEL(level).kinds > LEVEL(level - 1).kinds ? "새 조각 등장!" : `레벨 ${level}!`); });
  }
  function chance() {
    if (!g?.live || busy || !chances) return; const w = [...want].sort((a, b) => b.left - a.left)[0], hit = cell.flatMap((t, i) => t.k === w.k && t.sp !== "star" ? [i] : []); if (!hit.length) return;
    chances--; busy = true; unhint(); choose(-1); count(); g.pop("여진이 찬스!"); pop(new Set(hit), 1);
  }

  // ---------- 고르기 : 밀기, 두 번 누르기, 자판 ----------
  function choose(i) { cell[pick]?.el.classList.remove("sel"); pick = i; cell[i]?.el.classList.add("sel"); }
  function unhint() { hinted.forEach(t => t.el?.classList.remove("hint")); hinted = []; }
  function where(e) { const b = $("grid").getBoundingClientRect(), c = Math.floor((e.clientX - b.left) / b.width * N), r = Math.floor((e.clientY - b.top) / b.height * N); return c < 0 || r < 0 || c >= N || r >= N ? -1 : r * N + c; }
  function hands() {
    const b = $("pang");
    b.onpointerdown = e => { if (!g.live) return; const i = where(e); if (i < 0) return; e.preventDefault(); b.focus({ preventScroll: true }); try { b.setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ } if (pick >= 0 && near(pick, i)) { const a = pick; drag = null; return swap(a, i); } drag = { i, x: e.clientX, y: e.clientY }; choose(i); };
    b.onpointermove = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, far = $("grid").clientWidth / N * .4; if (Math.max(Math.abs(dx), Math.abs(dy)) < far) return; const i = drag.i, j = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? (C(i) < N - 1 ? i + 1 : -1) : (C(i) ? i - 1 : -1)) : dy > 0 ? (R(i) < N - 1 ? i + N : -1) : (R(i) ? i - N : -1); drag = null; if (j >= 0) swap(i, j); };
    b.onpointerup = b.onpointercancel = () => { drag = null; }; b.oncontextmenu = e => e.preventDefault();
    b.onkeydown = e => {
      const d = { ArrowLeft: C(cur) ? -1 : 0, ArrowRight: C(cur) < N - 1 ? 1 : 0, ArrowUp: R(cur) ? -N : 0, ArrowDown: R(cur) < N - 1 ? N : 0 }[e.key];
      if (d !== undefined) { e.preventDefault(); if (!d) return; if (pick === cur) { swap(cur, cur + d); cur += d; } else cur += d; b.classList.add("keys"); } else if (e.key === " " || e.key === "Enter") { e.preventDefault(); choose(pick === cur ? -1 : cur); }
    };
    b.onblur = () => b.classList.remove("keys"); $("chance").onclick = chance;
  }

  // ---------- 그림 : 하트 가루, 줄 팡팡, 응원하는 여진이 ----------
  const now = () => performance.now() / 1000;
  function spray(i, color, n) { for (let k = 0; k < n && fx.length < 160; k++) { const a = Math.random() * 6.280, v = 1 + Math.random() * 2.600; fx.push({ x: C(i) + .5, y: R(i) + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.500, color: k % 2 ? color : "#fff", star: k % 2, t: now(), life: .45 + Math.random() * .3 }); } }
  function size() { for (const id of ["fx", "yj"]) { const e = $(id); if (!e) continue; const d = Math.min(2, devicePixelRatio || 1); e.width = Math.round(e.clientWidth * d); e.height = Math.round(e.clientHeight * d); } }
  addEventListener("resize", size);
  function paint() {
    raf = 0; const e = $("fx"), y = $("yj"); if (!e || !y) return; raf = requestAnimationFrame(paint);
    const c = e.getContext("2d"), T = now(), pad = 7 / e.clientWidth * e.width, u = (e.width - pad * 2) / N; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, e.width, e.height); c.translate(pad, pad); fx = fx.filter(f => T - f.t < f.life);
    for (const f of fx) {
      const a = T - f.t, q = a / f.life; c.globalAlpha = Math.min(1, (1 - q) * 2.500);
      if (f.text) { const s = u * .42; c.font = `800 ${s}px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = s * .28; c.strokeStyle = "#fff"; const X = Math.max(.9, Math.min(N - .9, f.x)) * u, Y = Math.max(.5, f.y - q * .7) * u; c.strokeText(f.text, X, Y); c.fillStyle = "#d02868"; c.fillText(f.text, X, Y); }
      else if (f.beam) { c.fillStyle = "#fff"; const w = u * .5 * (1 - q); if (f.beam === "row") c.fillRect(0, f.y * u - w / 2, N * u, w); else if (f.beam === "col") c.fillRect(f.x * u - w / 2, 0, w, N * u); else { c.strokeStyle = "#fff"; c.lineWidth = w; c.beginPath(); c.arc(f.x * u, f.y * u, u * (.4 + q * 1.400), 0, 7); c.stroke(); } }
      else { const X = (f.x + f.vx * a) * u, Y = (f.y + f.vy * a + 5 * a * a) * u; (f.star ? Play.spark : Play.heart)(c, X, Y, u / 120 * (1.200 - q * .6), f.color); }
    }
    c.globalAlpha = 1;
    if ($("pang").classList.contains("keys")) { c.strokeStyle = "#5b3fb5"; c.lineWidth = u * .07; Play.path(c, C(cur) * u + 2, R(cur) * u + 2, u - 4, u - 4, u * .25); c.stroke(); }
    const v = y.getContext("2d"), k = y.width / 76, hot = fever(); v.setTransform(k, 0, 0, k, 0, 0); v.clearRect(0, 0, 76, 76); const glad = g && g.t < moodAt || hot;
    Yeojin.draw(v, { x: 38, y: 74, size: .76, pose: glad ? "cheer" : "idle", t: T, face: hot ? "laugh" : glad ? "smile" : g && g.left < 10000 ? "wow" : "calm" });
  }

  // ---------- 처음 화면의 직업 도감 ----------
  const dex = () => { const got = (keep.get().dex || []).filter(n => ALL.includes(n)); return `<section class="box"><h2 class="t">내 직업 도감 ${got.length}/${ALL.length}</h2><p class="tip">부탁을 들어준 직업인이 모여요. 이 기기에만 저장돼요.</p><ul class="dex">${ALL.map(n => got.includes(n) ? `<li class="on"><i>${JOB[n].e}</i>${esc(n)}</li>` : '<li><i>🤍</i><span aria-label="아직 만나지 않은 직업">?</span></li>').join("")}</ul></section>`; };
  document.body.insertAdjacentHTML("beforeend", ART);
  const old = r => r.score <= 100; // 예전 '진로 단어 팡팡'의 기록 (없앤 단어 수, 최대 콤보)
  Play.game({
    key: "words", tag: "레벨업 퍼즐", line: "같은 조각 셋을 맞춰 팡팡!", face: "cheer", seconds: 60, left: "점수",
    how: "이웃한 조각을 밀어 자리를 바꿔요. 같은 그림이 셋 이상 이어지면 팡! 직업인이 부탁한 조각을 다 모으면 레벨이 오르고 시간이 늘어나요. 시작하면 음악이 나와요.",
    get extra() { return `<ul class="how3"><li><b>${pic("row")}${pic("bomb")}${pic("star")}특별 조각</b>넷을 맞추면 한 줄, ㄱ자나 T자는 둘레, 다섯을 맞추면 무지개 별! 별은 바꾼 조각을 모두 없애요.</li><li><b>${pic("fog")}먹구름</b>레벨 3부터 나와요. 바로 옆에서 팡! 하면 걷혀요.</li><li><b>피버와 찬스</b>쉬지 않고 맞추면 피버 타임에 점수가 2배! 찬스는 부탁받은 조각을 한꺼번에 모아요.</li></ul>${dex()}<p class="src">직업의 하는 일은 커리어넷 직업백과(한국직업능력연구원)의 설명을 짧게 줄인 것이에요. 2026년 12월 31일에 확인했어요.</p>`; },
    rank: { title: "진로 팡팡 순위표", point: r => old(r) ? `예전 ${r.score}개` : `${num(r.score)}점`, small: r => old(r) ? `예전 단어 팡팡 · 최대 ${r.extra}콤보` : `레벨 ${r.extra}`, mine: r => old(r) ? `예전 ${r.score}개` : `${num(r.score)}점`, better: (a, b) => a.score > b.score || (a.score === b.score && a.extra > b.extra) },
    stage: () => `<div class="guest"><canvas id="yj" aria-hidden="true"></canvas><div><p id="who"></p><div class="want" id="want" aria-live="off"></div></div><button id="chance" type="button" aria-label="여진이 찬스 : 부탁받은 조각 한꺼번에 모으기"></button></div><div class="pang" id="pang" tabindex="0" role="application" aria-label="조각판. 화살표로 옮기고 스페이스로 고른 뒤 화살표로 바꿔요"><div class="grid" id="grid"></div><canvas id="fx" aria-hidden="true"></canvas></div><div class="heat"><span>피버</span><div><i id="heat"></i></div></div>`,
    build(me) {
      g = me; pool = shuffle([...KIND.keys()]); score = combo = best = heat = feverAt = made = 0; comboAt = -9e9; chances = 1; pick = -1; cur = 24; hinted = []; fx = []; helped = []; mood = "idle"; moodAt = 0; drag = null;
      start(1); hands(); size(); g.goal("같은 그림 셋을 이어 보세요"); if (!raf) paint();
    },
    begin() { idleAt = 0; $("pang").focus({ preventScroll: true }); },
    tick() {
      if (combo > 1 && g.t - comboAt > COMBO && !busy) { combo = 0; g.mid(`레벨 ${level}`, "콤보"); }
      const hot = fever(); $("pang").classList.toggle("fever", hot); if (hot) heat = (feverAt - g.t) / FEVER * 100; else if (heat >= 100 || (feverAt && heat > 0 && g.t - feverAt < 60)) heat = 0; $("heat").style.transform = `scaleX(${heat / 100})`;
      if (!busy && !hinted.length && g.t - idleAt > set.hint * 1000) { const m = rnd(move()); if (m) { hinted = m.map(i => cell[i]); hinted.forEach(t => t.el.classList.add("hint")); } }
      if (g.left < 10000) g.goal("남은 10초! 부탁을 마치면 시간이 늘어나요"); else if (!busy) g.goal(`${job.n}에게 ${want.filter(w => w.left).length}가지 조각을 모아 주세요`);
    },
    end() {
      const got = [...new Set(helped)].map(n => JOB[n]);
      return {
        small: `레벨 ${level}에서 끝! 최종 점수`, big: `${num(score)}점`, face: level > 5 ? "cheer" : "thumb", party: level > 5, word: level > 9 ? "전설의 진로 팡팡 고수! 여진이가 깜짝 놀랐어요." : level > 5 ? "대단해요! 직업인들이 모두 고마워해요." : level > 2 ? "좋아요! 특별 조각을 만들면 더 높이 올라갈 수 있어요." : "괜찮아요. 부탁받은 조각부터 노려 봐요!",
        sum: [["도착한 레벨", level], ["최대 콤보", best], ["특별 조각", `${made}개`]],
        more: got.length ? `<div><b>이번 판에 도와준 직업인</b><ul class="how3" style="margin-top:8px">${got.map(j => `<li><b>${j.e} ${esc(j.n)}</b>${esc(j.d)}</li>`).join("")}</ul></div>` : "",
        put: score > 100 ? { score: Math.min(500000, score), extra: Math.min(99, level) } : null, why: "조각을 조금 더 맞추면 순위표에 등록할 수 있어요."
      };
    }
  });
}
