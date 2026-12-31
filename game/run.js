// 달려라 여진 : 옆으로 달리고 뛰는 놀이. 세 길을 지나 '꿈의 문'까지 갑니다. 처음 화면, 멈춤, 결과, 순위표는 play.js가 맡습니다.
// 그림과 소리는 모두 이 파일과 play.js가 그 자리에서 그리고 연주하며, 그림 파일은 쓰지 않습니다.
// 길은 아래 CHUNKS의 조각을 판마다 새로 이어 붙여 만듭니다. 점수 규칙을 바꾸면 구글 서버의 MINI_RULE(run)도 함께 봅니다.
{
  "use strict";
  const $ = id => document.getElementById(id), S = Play.sound, esc = Mini.esc, num = Mini.num, keep = Play.store("run");
  const VH = 360, G = 290, STEP = 1 / 120, HW = 12, SECONDS = 180, FONT = '"Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif';
  // 달리기와 뛰기의 세기 (초마다 점)
  const MOVE = { run: 215, fast: 275, grow: 1700, air: 1300, slow: 2000, gravity: 1700, jump: 625, again: 545, bounce: 440, high: 580, spring: 920, fall: 760 };
  const POINT = { heart: 10, foe: 50, letter: 100, word: 500, gift: 50, clear: 500, life: 100, second: 20 };
  const NTH = ["첫 번째", "두 번째", "세 번째"];
  const STAGES = [
    { name: "봄꽃 등굣길", word: "나의꿈찾기", size: 7, sky: ["#bfe6ff", "#ffe9f2"], far: "#cdebd0", near: "#a9dcb4", top: "#8fd49a", edge: "#5fb277", soil: "#f6d9b0", stripe: "#eecb9a" },
    { name: "솜사탕 구름길", word: "할수있어요", size: 8, sky: ["#cdbcff", "#ffe3f3"], far: "#e6d8ff", near: "#f7c9e2", top: "#ffb3d1", edge: "#e8799f", soil: "#fff0f6", stripe: "#ffdbe9" },
    { name: "별빛 무대길", word: "반짝빛나요", size: 9, sky: ["#2d2a63", "#a06bb8"], far: "#453f86", near: "#5d4c9c", top: "#ffd76b", edge: "#d99a2b", soil: "#6b58ad", stripe: "#7a66bd", night: true }
  ];

  // ---------- 길 조각 ----------
  // w 너비, s 땅 [왼쪽, 오른쪽, 위(없으면 G)], p 발판 [가운데, 위, 너비, 좌우 흔들림, 위아래 흔들림], h 하트, l 꿈 글자 자리, b 선물 자리
  // e 걱정이 [가운데, 좌우 거리], f 한숨이 [가운데, 높이, 위아래 거리], n 뾰족 연필, j 통통 마카롱
  const line = (x, y, n, d = 34) => Array.from({ length: n }, (_, i) => [x + i * d, y]);
  const arc = (x0, x1, y, up, n) => Array.from({ length: n }, (_, i) => { const p = n > 1 ? i / (n - 1) : .5; return [x0 + (x1 - x0) * p, y - up * 4 * p * (1 - p)]; });
  const CHUNKS = [
    { lv: 1, w: 640, s: [[0, 640]], e: [[390, 60]], h: [...line(90, 255, 5), ...line(330, 165, 4)], l: [560, 200] },
    { lv: 1, w: 700, s: [[0, 240], [345, 700]], n: [540], h: [...arc(215, 370, 235, 62, 5), ...arc(480, 600, 235, 62, 4)], l: [292, 120] },
    { lv: 1, w: 740, s: [[0, 740]], p: [[200, 205, 110], [370, 130, 120], [540, 205, 110]], e: [[380, 90]], h: [...line(166, 178, 3), ...line(506, 178, 3), ...line(620, 255, 3)], l: [370, 92], b: [540, 140] },
    { lv: 1, w: 780, s: [[0, 200], [200, 370, G - 48], [370, 540, G - 96], [540, 780]], e: [[660, 60]], h: [...line(230, 208, 4), ...line(400, 160, 4), ...line(590, 170, 3)], l: [455, 100] },
    { lv: 1, w: 720, s: [[0, 720]], j: [170], p: [[370, 95, 210]], n: [480], h: [...arc(170, 290, 240, 60, 3), ...line(300, 68, 5), ...line(580, 255, 3)], l: [170, 85], b: [430, 45] },
    { lv: 2, w: 760, s: [[0, 150], [610, 760]], p: [[270, 235, 100, 34], [470, 215, 100, -34]], h: [...arc(170, 270, 210, 40, 3), ...line(236, 200, 3), ...line(436, 180, 3), ...arc(520, 620, 210, 40, 3)], l: [370, 130] },
    { lv: 2, w: 820, s: [[0, 130], [710, 820]], p: [[215, 235, 90], [345, 180, 90], [480, 130, 100], [620, 205, 90]], h: [...line(185, 208, 3), ...line(315, 153, 3), ...line(590, 178, 3)], l: [480, 80], b: [545, 90] },
    { lv: 2, w: 780, s: [[0, 780]], e: [[250, 36], [390, 36], [530, 36]], h: line(230, 160, 10), l: [680, 160] },
    { lv: 2, w: 720, s: [[0, 720]], n: [270, 300, 330, 360, 390], p: [[330, 205, 120]], h: [...line(285, 175, 4), ...line(520, 255, 4)], l: [330, 110], e: [[600, 50]] },
    { lv: 2, w: 740, s: [[0, 230], [330, 440], [540, 740]], p: [[385, 170, 90]], h: [...arc(210, 350, 235, 60, 4), ...arc(420, 560, 235, 60, 4), ...line(620, 255, 3)], l: [385, 120], e: [[640, 50]] },
    { lv: 3, w: 780, s: [[0, 260], [370, 780]], f: [[315, 205, 38], [580, 215, 45]], h: [...arc(230, 400, 220, 90, 5), ...line(470, 255, 3), ...line(640, 255, 3)], l: [580, 110] },
    { lv: 3, w: 780, s: [[0, 130], [660, 780]], p: [[225, 215, 90, 0, 32], [385, 195, 90, 0, -36], [550, 215, 90, 0, 32]], h: [...line(195, 150, 3), ...line(355, 130, 3), ...line(520, 150, 3)], l: [470, 110], b: [385, 75] },
    { lv: 3, w: 780, s: [[0, 130], [220, 300], [395, 475], [575, 780]], f: [[435, 185, 32]], h: [...arc(120, 235, 235, 58, 4), ...arc(290, 405, 235, 58, 4), ...arc(465, 590, 235, 58, 4)], l: [260, 150], n: [680] },
    { lv: 3, w: 780, s: [[0, 210], [560, 780]], j: [165], p: [[370, 115, 130]], h: [...arc(175, 330, 230, 150, 6), ...line(336, 88, 3), ...arc(430, 580, 180, 60, 4)], l: [370, 55], e: [[665, 50]] },
    { lv: 3, w: 800, s: [[0, 800]], p: [[260, 205, 110], [420, 135, 110], [580, 205, 110]], e: [[300, 60], [540, 60]], f: [[420, 235, 28]], h: [...line(226, 178, 3), ...line(386, 108, 3), ...line(546, 178, 3)], l: [500, 80], b: [420, 60] }
  ];

  let stage = 0, w = null, p = null, now = 0, t0 = 0, score = 0, lives = 3, combo = 0, best = 0, comboAt = 0, foes = 0, letters = 0, got = [], fx = [], mode = "run", modeAt = 0, bonus = null, cam = 0, shown = "", game = null;

  function build(n) {
    const st = STAGES[n], own = Play.shuffle(CHUNKS.filter(c => c.lv === n + 1)), old = Play.shuffle(CHUNKS.filter(c => c.lv <= n));
    let list = Play.shuffle([...own, ...old].slice(0, st.size));
    while (list.length < st.size) list.push(...Play.shuffle(own.filter(c => c !== list.at(-1))).slice(0, st.size - list.length));
    if (n === 0 && list[0].s.length > 1) list = [CHUNKS[0], ...list.filter(c => c !== CHUNKS[0])].slice(0, st.size);
    const out = { st, solid: [], plat: [], heart: [], foe: [], pencil: [], spring: [], letter: [], gift: [], list, width: 0, gate: 0 };
    const land = (x0, x1, top = G) => { const last = out.solid.at(-1); if (last && last.x1 === x0 && last.top === top) last.x1 = x1; else out.solid.push({ x0, x1, top }); };
    let x = 320; land(-200, 0); land(0, x);
    const spots = [...st.word].map((_, i) => Math.floor((i + .5) * list.length / 5));
    list.forEach((c, i) => {
      c.s.forEach(([a, b, top]) => land(x + a, x + b, top));
      (c.p || []).forEach(([a, y, wide, dx = 0, dy = 0], k) => out.plat.push({ x: x + a, y, w: wide, dx, dy, ph: k * 1.3 }));
      c.h.forEach(([a, y]) => out.heart.push({ x: x + a, y }));
      (c.e || []).forEach(([a, r], k) => out.foe.push({ kind: "worry", x: x + a, y: G, r, ph: k * 2 }));
      (c.f || []).forEach(([a, y, r], k) => out.foe.push({ kind: "sigh", x: x + a, y, r, ph: k * 2 }));
      (c.n || []).forEach(a => out.pencil.push({ x: x + a, y: G }));
      (c.j || []).forEach(a => out.spring.push({ x: x + a, y: G, at: -9 }));
      const k = spots.indexOf(i); if (k >= 0) out.letter.push({ x: x + c.l[0], y: c.l[1], k, c: st.word[k] });
      if (c.b) out.gift.push({ x: x + c.b[0], y: c.b[1] });
      x += c.w;
    });
    land(x, x + 900); out.gate = x + 260; out.width = x + 520;
    return out;
  }

  // ---------- 움직임 ----------
  // 발판과 걱정이의 자리는 흐른 시간만으로 정해짐
  const platAt = (q, t) => ({ x: q.x + Math.sin(t * 1.25 + q.ph) * q.dx, y: q.y + Math.sin(t * 1.25 + q.ph) * q.dy });
  const foeAt = (f, t) => f.kind === "worry" ? { x: f.x + Math.sin(t * .95 + f.ph) * f.r, y: f.y } : { x: f.x, y: f.y + Math.sin(t * 1.9 + f.ph) * f.r };
  const fresh = x => ({ x, y: G, vx: 0, vy: 0, dir: 1, ground: true, on: null, coyote: 0, buffer: 0, air: 1, rise: false, chain: 0, safe: 0, hurt: 0, still: 0, bow: 0, magnet: 0, run: 0, home: x });
  // 한 걸음. input : { move -1~1, hold 뛰기를 누르고 있는지 }
  function step(p, wd, input, t, dt) {
    const max = p.bow > 0 ? MOVE.fast : MOVE.run, want = input.move * max, power = !input.move ? MOVE.slow : p.ground ? MOVE.grow : MOVE.air;
    p.vx += Math.max(-power * dt, Math.min(power * dt, want - p.vx)); if (input.move) p.dir = input.move > 0 ? 1 : -1;
    if (p.on) { const a = platAt(p.on, t - dt), b = platAt(p.on, t); p.x += b.x - a.x; p.y = b.y; }
    let did = "";
    p.coyote = p.ground ? .1 : p.coyote - dt; p.buffer -= dt;
    if (p.buffer > 0 && (p.coyote > 0 || p.air > 0)) {
      if (p.coyote > 0) { p.vy = -MOVE.jump; did = "jump"; } else { p.vy = -MOVE.again; p.air--; did = "again"; }
      p.buffer = p.coyote = 0; p.ground = false; p.on = null; p.rise = true;
    }
    if (p.rise && !input.hold && p.vy < -250) p.vy = -250; // 짧게 누르면 낮게 뜀
    if (p.vy >= 0) p.rise = false;
    p.vy = Math.min(MOVE.fall, p.vy + MOVE.gravity * dt);
    p.x += p.vx * dt;
    for (const s of wd.solid) if (p.y > s.top + 3 && p.x + HW > s.x0 && p.x - HW < s.x1) { if (p.x < (s.x0 + s.x1) / 2) p.x = s.x0 - HW; else p.x = s.x1 + HW; p.vx = 0; }
    if (p.x < 20) { p.x = 20; p.vx = 0; }
    const from = p.y, was = p.ground; p.y += p.vy * dt; p.ground = false; p.on = null;
    if (p.vy >= 0) {
      let top = 1e9, on = null;
      for (const s of wd.solid) if (from <= s.top + 3 && p.y >= s.top && p.x + HW > s.x0 && p.x - HW < s.x1 && s.top < top) { top = s.top; on = null; const m = Math.min(100, (s.x1 - s.x0) / 2); p.home = Math.max(s.x0 + m, Math.min(s.x1 - m, p.x)); }
      for (const q of wd.plat) { const a = platAt(q, t); if (from <= a.y + 4 && p.y >= a.y && Math.abs(p.x - a.x) < q.w / 2 + 8 && a.y < top) { top = a.y; on = q; } }
      if (top < 1e9) { p.y = top; p.vy = 0; p.ground = true; p.on = on; p.air = 1; p.chain = 0; if (!was) did = did || "land"; }
    }
    return did;
  }

  // ---------- 점수와 효과 ----------
  const times = () => Math.min(3, 1 + Math.floor(combo / 15));
  const say = (text, x, y, color = "#c2386f", size = 17) => fx.push({ text, x, y, vx: 0, vy: -46, t: now, life: .9, color, size });
  function burst(x, y, n, colors) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random() * .5, v = 60 + Math.random() * 110; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, t: now, life: .5 + Math.random() * .3, color: colors[i % colors.length], s: .28 + Math.random() * .3, star: i % 2 }); } }
  function add(n) { score += n; game.num(num(score)); }
  function chain() { combo++; comboAt = now; best = Math.max(best, combo); if (combo % 15 === 0 && combo <= 30) { game.pop(`${combo}콤보! 점수 ${times()}배`); S.beep(1319, .2, .16, .06); } }
  function mid() { const s = combo > 2 ? `${combo}콤보${times() > 1 ? ` · 점수 ${times()}배` : ""}` : STAGES[stage].name, a = `${stage + 1} / 3 길`; if (shown !== a + s) { shown = a + s; game.mid(a, s); } }
  function goal() { game.goal(`꿈 글자  ${[...STAGES[stage].word].map((c, i) => got[i] ? c : "○").join(" ")}`); }

  function enter(n) {
    stage = n; w = build(n); p = { ...fresh(90), bow: p?.bow > 0 ? p.bow : 0 }; got = []; fx = []; cam = 0; mode = "run"; modeAt = now; t0 = now; goal(); mid();
  }
  function harm(fell) {
    if (mode !== "run") return;
    if (!fell && (p.safe > now || p.bow > 0)) return;
    lives--; combo = 0; S.bad(); S.beep(170, .22, .13, .1, "sine"); burst(p.x, Math.min(p.y - 28, VH - 20), 8, ["#b9a5f3", "#fff"]);
    if (fell) Object.assign(p, fresh(p.home), { y: homeTop(p.home) - 60, ground: false, bow: 0, magnet: p.magnet, dir: p.dir });
    else { p.vy = -300; p.vx = -p.dir * 160; p.ground = false; p.on = null; }
    p.safe = now + (fell ? 2.6 : 1.8); p.still = fell ? now + .8 : 0; p.hurt = now + .6;
    if (lives <= 0) { mode = "over"; modeAt = now; S.stop(); game.pop("괜찮아, 다시 달리자!", true); }
    else say(lives === 1 ? "마지막 하트!" : "앗!", p.x, p.y - 84, "#b52f3f", 18);
  }
  const homeTop = x => Math.min(...w.solid.filter(s => x > s.x0 && x < s.x1).map(s => s.top), G);
  const near = (o, r, y = p.y - 28) => (o.x - p.x) ** 2 + (o.y - y) ** 2 < r * r;

  function play(dt) {
    const t = now - t0;
    if (mode === "over") { if (now - modeAt > 1.1) game.over(); return; }
    const input = mode === "clear" ? { move: p.x < w.gate - 6 ? 1 : 0, hold: false } 
      : p.still > now ? { move: 0, hold: false } // 구덩이에서 돌아온 뒤에는 잠깐 서서 숨을 고름
      : { move: (held.right ? 1 : 0) - (held.left ? 1 : 0), hold: held.jump };
    const did = step(p, w, input, t, dt);
    if (did === "jump") { S.beep(523, .09, .1, 0, "sine"); S.beep(698, .1, .08, .04, "sine"); }
    if (did === "again") { S.beep(784, .09, .1, 0, "sine"); S.beep(1047, .12, .08, .04, "sine"); burst(p.x, p.y, 6, ["#ffd451", "#fff"]); }
    p.run += Math.abs(p.vx) * dt; p.bow = Math.max(0, p.bow - dt); p.magnet = Math.max(0, p.magnet - dt);
    if (combo && now - comboAt > 2.6) combo = 0;
    if (mode === "clear") { if (now - modeAt > 1.9) stage < 2 ? enter(stage + 1) : game.over(); mid(); return; }
    if (p.y > VH + 90) return harm(true);
    const pull = p.magnet > 0 || p.bow > 0;
    w.heart = w.heart.filter(h => {
      if (Math.abs(h.x - p.x) > 170) return true;
      if (pull && near(h, 150)) { h.x += (p.x - h.x) * Math.min(1, dt * 11); h.y += (p.y - 28 - h.y) * Math.min(1, dt * 11); }
      if (!near(h, 34)) return true;
      chain(); add(POINT.heart * times()); S.good(Math.min(combo, 24)); burst(h.x, h.y, 3, ["#ff8fb4", "#ffd451"]); return false;
    });
    w.letter = w.letter.filter(l => {
      if (!near(l, 38)) return true;
      got[l.k] = true; letters++; chain(); add(POINT.letter * times()); say(`+${POINT.letter * times()}`, l.x, l.y - 20); [784, 988, 1319].forEach((f, i) => S.beep(f, .14, .14, i * .07)); burst(l.x, l.y, 10, ["#ffd451", "#fff", "#ff8fb4"]); goal();
      if (got.filter(Boolean).length === 5) { add(POINT.word); game.pop(`꿈 글자 완성! +${POINT.word}`); [1047, 1319, 1568, 2093].forEach((f, i) => S.beep(f, .2, .15, .2 + i * .09)); }
      return false;
    });
    w.gift = w.gift.filter(o => {
      if (!near(o, 38)) return true;
      chain(); add(POINT.gift * times()); burst(o.x, o.y, 12, ["#ff8fb4", "#b9a5f3", "#ffd451"]); [659, 880, 1175].forEach((f, i) => S.beep(f, .13, .15, i * .06));
      const kind = lives < 3 && Math.random() < .5 ? "life" : Math.random() < .55 ? "bow" : "magnet";
      if (kind === "life") { lives++; game.pop("하트 하나 회복!"); } else if (kind === "bow") { p.bow = 6; game.pop("무지개 리본! 무적 질주"); } else { p.magnet = 10; game.pop("하트 자석!"); }
      return false;
    });
    for (const j of w.spring) if (p.vy >= 0 && Math.abs(j.x - p.x) < 28 && p.y > j.y - 20 && p.y <= j.y + 2) { p.vy = -MOVE.spring; p.y = j.y - 22; p.ground = false; p.on = null; p.rise = false; p.air = 1; p.coyote = 0; j.at = now; S.beep(392, .1, .14, 0, "sine"); S.beep(784, .18, .12, .06, "sine"); }
    for (const n of w.pencil) if (Math.abs(n.x - p.x) < 17 && p.y > n.y - 30) harm();
    w.foe = w.foe.filter(f => {
      const a = foeAt(f, t); f.see = a;
      if (Math.abs(a.x - p.x) > 29 || p.y < a.y - 36 || p.y - 52 > a.y) return true;
      const stomp = p.vy > 40 && p.y < a.y - 10;
      if (!stomp && p.bow <= 0) { harm(); return true; }
      foes++; chain(); p.chain = stomp ? Math.min(4, p.chain + 1) : 1; const n = POINT.foe * p.chain * times();
      add(n); say(`+${n}`, a.x, a.y - 34); burst(a.x, a.y - 16, 10, ["#ff8fb4", "#fff", "#ffd451"]); S.beep(330 + p.chain * 80, .08, .18); S.beep(660 + p.chain * 120, .12, .13, .05);
      if (stomp) { p.vy = -(held.jump ? MOVE.high : MOVE.bounce); p.air = 1; p.rise = false; p.ground = false; }
      return false;
    });
    if (mode === "run" && p.x > w.gate - 34) {
      mode = "clear"; modeAt = now; add(POINT.clear); p.bow = p.magnet = 0; [523, 659, 784, 1047, 1319].forEach((f, i) => S.beep(f, .22, .16, i * .1)); burst(w.gate, 190, 22, ["#ff8fb4", "#ffd451", "#b9a5f3", "#8fd6b0"]);
      if (stage < 2) game.pop(`${NTH[stage]} 길 통과! +${POINT.clear}`);
      else { bonus = { life: lives, second: Math.floor(game.left / 1000) }; add(bonus.life * POINT.life + bonus.second * POINT.second); game.pop("꿈의 문 도착!"); }
    }
    mid();
  }

  // ---------- 그림 ----------
  let cv = null, c = null, VW = 640, off = 0, ratio = 1, wide = false, raf = 0;
  function size() {
    if (!cv?.isConnected) return;
    const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!W || !H) return;
    const k = Math.min(H / VH, W / 400); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ratio = k * dpr; VW = W / k; off = H / k - VH; wide = matchMedia("(orientation:landscape) and (max-height:500px)").matches; paint();
  }
  addEventListener("resize", size);
  const oval = (x, y, a, b, color, turn = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, a, b, turn, 0, 7); c.fill(); };
  const box = (x, y, a, b, r, color, edge, lw = 2) => { c.fillStyle = color; Play.path(c, x, y, a, b, Math.min(r, a / 2, b / 2)); c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); } };
  const text = (s, x, y, size, color, edge = "#fff", align = "center") => { c.font = `800 ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = "middle"; c.lineJoin = "round"; if (edge) { c.lineWidth = Math.max(3, size / 5); c.strokeStyle = edge; c.strokeText(s, x, y); } c.fillStyle = color; c.fillText(s, x, y); };
  const puff = (x, y, s, color) => { c.fillStyle = color; c.beginPath(); for (const [a, b, r] of [[-22, 4, 13], [-6, -5, 18], [14, 0, 15], [28, 6, 10]]) { c.moveTo(x + (a + r) * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, 7); } c.rect(x - 24 * s, y + 3 * s, 54 * s, 13 * s); c.fill(); };
  // 멀리 있는 것은 천천히 흐르게. every 간격, slow 느린 정도
  function row(every, slow, f) { const s = cam * slow; for (let i = Math.floor(s / every) - 1; i * every - s < VW + every; i++) f(i * every - s, ((i % 7) + 7) % 7); }

  function back(st) {
    const sky = c.createLinearGradient(0, -off, 0, VH); sky.addColorStop(0, st.sky[0]); sky.addColorStop(1, st.sky[1]); c.fillStyle = sky; c.fillRect(0, -off, VW, VH + off);
    if (stage === 2) {
      row(90, .06, (x, i) => { const y = (i * 53 + 20) % 170 - off * .6; c.globalAlpha = .45 + .45 * Math.sin(now * 2 + i * 1.7); Play.spark(c, x + i * 9, y, .22 + i % 3 * .1, "#fff3b8"); }); c.globalAlpha = 1;
      const y = 58 - off * .4; c.fillStyle = "#fff0b8"; c.beginPath(); c.arc(VW * .78, y, 26, -.9, 2.5, false); c.quadraticCurveTo(VW * .78 + 14, y + 10, VW * .78 + 16.2, y - 20.4); c.fill();
    } else row(210, .1, (x, i) => puff(x + i * 12, 46 + i * 37 % 92 - off * .5, .8 + i % 3 * .3, "#ffffffc8"));
    c.fillStyle = st.far; c.beginPath(); c.moveTo(0, VH); row(180, .2, (x, i) => { c.moveTo(x - 30, VH); c.quadraticCurveTo(x + 90, 128 + i * 13 % 40, x + 210, VH); }); c.fill();
    if (stage === 0) row(620, .3, x => { // 학교
      box(x + 200, 158, 190, 110, 6, "#fff4dc"); c.fillStyle = "#f3a9a0"; c.beginPath(); c.moveTo(x + 268, 160); c.lineTo(x + 295, 124); c.lineTo(x + 322, 160); c.fill(); box(x + 192, 154, 206, 10, 4, "#f3a9a0"); oval(x + 295, 149, 8, 8, "#fff");
      for (let i = 0; i < 8; i++) box(x + 212 + i % 4 * 45 + (i % 4 > 1 ? 8 : 0), 176 + (i > 3 ? 36 : 0), 24, 22, 4, "#bfe3f5"); box(x + 283, 226, 24, 44, 6, "#d9957f");
    });
    if (stage === 1) row(330, .3, (x, i) => { // 열기구
      const y = 92 + i * 29 % 60 + Math.sin(now + i) * 5, col = ["#ff9dbf", "#b9a5f3", "#ffd77a"][i % 3]; oval(x + 90, y, 30, 34, col); oval(x + 90, y, 12, 34, "#ffffff80"); c.strokeStyle = "#ffffffd0"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 74, y + 28); c.lineTo(x + 82, y + 50); c.moveTo(x + 106, y + 28); c.lineTo(x + 98, y + 50); c.stroke(); box(x + 80, y + 50, 20, 13, 4, "#d9a070");
    });
    if (stage === 2) row(270, .3, (x, i) => { // 무대 조명
      c.fillStyle = ["#ffb3d124", "#fff0a824", "#a9d9ff24"][i % 3]; const a = Math.sin(now * .8 + i) * 50; c.beginPath(); c.moveTo(x + 90, -off); c.lineTo(x + 20 + a, VH); c.lineTo(x + 170 + a, VH); c.fill();
    });
    row(150, .5, (x, i) => {
      const y = 262 - i * 17 % 26;
      if (stage === 0) { box(x + 56, y - 4, 9, 70, 4, "#b98a68"); oval(x + 60, y - 30, 38, 30, "#ffc2d6"); oval(x + 42, y - 16, 22, 18, "#ffb1ca"); oval(x + 80, y - 18, 22, 18, "#ffd3e1"); }
      else if (stage === 1) { box(x + 57, y - 20, 6, 90, 3, "#fff"); oval(x + 60, y - 32, 25, 25, i % 2 ? "#ffa3c4" : "#c0adf7"); c.strokeStyle = "#ffffffc0"; c.lineWidth = 5; c.beginPath(); c.arc(x + 60, y - 32, 14, i, i + 4.4); c.stroke(); }
      else { box(x + 57, y - 40, 5, 110, 2, "#8574cc"); oval(x + 60, y - 46, 19, 19, "#ffe58a40"); oval(x + 60, y - 46, 10, 10, "#ffe58a"); }
    });
  }
  function ground(st) {
    for (const s of w.solid) {
      const x = s.x0 - cam, a = s.x1 - s.x0; if (x > VW + 10 || x + a < -10) continue;
      const x0 = Math.max(-20, x), x1 = Math.min(VW + 20, x + a), h = VH - s.top + 10;
      box(x0, s.top, x1 - x0, h, 12, st.soil); c.save(); c.beginPath(); c.rect(x0, s.top + 12, x1 - x0, h); c.clip(); c.fillStyle = st.stripe;
      for (let k = Math.floor(x0 + cam) - Math.floor(x0 + cam) % 44; k - cam < x1; k += 44) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(k - cam + (j % 2 ? 22 : 0), s.top + 32 + j * 22, 4, 0, 7); c.fill(); } c.restore();
      c.fillStyle = st.top; c.beginPath(); c.moveTo(x0 + 8, s.top); c.lineTo(x1 - 8, s.top); c.quadraticCurveTo(x1, s.top, x1, s.top + 9); c.lineTo(x1, s.top + 12);
      const from = Math.ceil((x1 + cam) / 22) * 22; for (let k = from; k - cam > x0; k -= 22) { const r = Math.min(x1, k - cam), l = Math.max(x0, k - 22 - cam); if (r > l) c.quadraticCurveTo((r + l) / 2, s.top + 25, l, s.top + 12); }
      c.lineTo(x0, s.top + 9); c.quadraticCurveTo(x0, s.top, x0 + 8, s.top); c.fill(); c.strokeStyle = st.edge; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 8, s.top + 1); c.lineTo(x1 - 8, s.top + 1); c.stroke();
    }
    for (const q of w.plat) {
      const a = platAt(q, now - t0), x = a.x - cam; if (x < -90 || x > VW + 90) continue;
      if (q.dx || q.dy) { c.fillStyle = "#fff"; c.strokeStyle = "#c9b8f7"; c.lineWidth = 2.5; c.beginPath(); const l = x - q.w / 2, n = 4, d = q.w / n; c.moveTo(l, a.y + 10); c.quadraticCurveTo(l, a.y, l + 10, a.y); c.lineTo(l + q.w - 10, a.y); c.quadraticCurveTo(l + q.w, a.y, l + q.w, a.y + 10); for (let i = n; i > 0; i--) c.quadraticCurveTo(l + (i - .5) * d, a.y + 32, l + (i - 1) * d, a.y + 12); c.closePath(); c.fill(); c.stroke(); }
      else { box(x - q.w / 2, a.y, q.w, 17, 8, "#fff7e4", st.edge, 2.5); box(x - q.w / 2 + 2, a.y + 2, q.w - 4, 6, 3, st.top); }
    }
  }
  function things() {
    const seen = o => o.x > cam - 50 && o.x < cam + VW + 50;
    for (const j of w.spring) if (seen(j)) { const x = j.x - cam, q = Math.max(0, 1 - (now - j.at) * 4), h = 20 - q * 8; oval(x, j.y - 5, 25, 7, "#e8799f"); box(x - 21, j.y - h * .62, 42, h * .3, 4, "#fff"); oval(x, j.y - h * .8, 25, 9, "#ff9dbf"); oval(x - 8, j.y - h * .8 - 3, 7, 2.5, "#ffffffa0"); }
    for (const n of w.pencil) if (seen(n)) { const x = n.x - cam; c.strokeStyle = "#5b4650"; c.lineWidth = 2; c.lineJoin = "round"; c.beginPath(); c.moveTo(x - 9, n.y); c.lineTo(x - 9, n.y - 19); c.lineTo(x, n.y - 38); c.lineTo(x + 9, n.y - 19); c.lineTo(x + 9, n.y); c.closePath(); c.fillStyle = "#ffe3bd"; c.fill(); c.stroke(); c.fillStyle = "#7f6ad6"; c.fillRect(x - 8, n.y - 18, 16, 18); c.fillStyle = "#a797ea"; c.fillRect(x - 3, n.y - 18, 6, 18); c.fillStyle = "#5b4650"; c.beginPath(); c.moveTo(x, n.y - 38); c.lineTo(x + 4, n.y - 29); c.lineTo(x - 4, n.y - 29); c.fill(); }
    for (const h of w.heart) if (seen(h)) { const y = h.y + Math.sin(now * 4 + h.x * .02) * 3; Play.heart(c, h.x - cam, y, .82, "#fff"); Play.heart(c, h.x - cam, y, .62, "#ff6f9f"); oval(h.x - cam - 5, y - 5, 2.6, 2, "#ffffffd0"); }
    for (const l of w.letter) if (seen(l)) { const x = l.x - cam, y = l.y + Math.sin(now * 3 + l.k) * 4; c.save(); c.translate(x, y); c.rotate(Math.sin(now * 2) * .12); Play.spark(c, 0, 0, 1.75 + Math.sin(now * 5) * .12, "#fff3a8"); c.restore(); oval(x, y, 19, 19, "#fff"); oval(x, y, 16, 16, "#ffcf3f"); text(l.c, x, y + 1, 19, "#7a4a00", ""); }
    for (const o of w.gift) if (seen(o)) { const x = o.x - cam, y = o.y + Math.sin(now * 2.4) * 5; oval(x, y - 24, 15, 17, "#b9a5f3"); oval(x - 5, y - 30, 4, 5, "#ffffff90"); c.strokeStyle = "#8b7bd0"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x, y); c.stroke(); box(x - 14, y, 28, 22, 4, "#ff9dbf", "#c2386f", 2); c.fillStyle = "#fff"; c.fillRect(x - 3, y + 1, 6, 20); c.fillRect(x - 13, y + 7, 26, 5); Play.heart(c, x, y, .35, "#fff"); }
    for (const f of w.foe) {
      const a = foeAt(f, now - t0), x = a.x - cam; if (x < -50 || x > VW + 50) continue;
      if (f.kind === "worry") { const q = Math.sin(now * 7 + f.ph) * 1.6; c.save(); c.translate(x, a.y); oval(-8, -3, 6, 4, "#6d5f94"); oval(8, -3, 6, 4, "#6d5f94"); c.fillStyle = "#a898d6"; c.strokeStyle = "#5d5085"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-20, -8); c.bezierCurveTo(-25, -26 - q, -10, -32 - q, -2, -36 - q); c.quadraticCurveTo(0, -43 - q, 6, -42 - q); c.quadraticCurveTo(3, -38 - q, 5, -35 - q); c.bezierCurveTo(16, -31 - q, 25, -24, 20, -8); c.quadraticCurveTo(0, 0, -20, -8); c.fill(); c.stroke(); face(-17); c.restore(); }
      else { c.save(); c.translate(x, a.y); const q = Math.sin(now * 12) * 6; c.fillStyle = "#fff"; c.strokeStyle = "#6a86b8"; c.lineWidth = 2; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 21, -22 - q * .4, 11, 6, d * (-.5 + q * .04), 0, 7); c.fill(); c.stroke(); } c.fillStyle = "#a9c8f0"; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -17, 17, 0, 7); c.fill(); c.stroke(); face(-18); c.restore(); }
    }
    // 꿈의 문
    if (w.gate < cam + VW + 90) {
      const x = w.gate - cam, y = G; ["#ff9dbf", "#ffd77a", "#a6e0b8", "#b9a5f3"].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 58 + i * 8, y); c.lineTo(x - 58 + i * 8, y - 72); c.arc(x, y - 72, 58 - i * 8, Math.PI, 0); c.lineTo(x + 58 - i * 8, y); c.stroke(); });
      const glow = c.createLinearGradient(0, y - 100, 0, y); glow.addColorStop(0, "#fffbe0"); glow.addColorStop(1, "#ffffff60"); c.fillStyle = glow; c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x - 30, y - 72); c.arc(x, y - 72, 30, Math.PI, 0); c.lineTo(x + 30, y); c.fill();
      box(x - 46, y - 170, 92, 30, 15, "#fff", "#c2386f", 3); text("꿈의 문", x, y - 154, 17, "#98275a", ""); Play.spark(c, x - 62, y - 140, .7 + Math.sin(now * 4) * .15, "#ffd451"); Play.spark(c, x + 64, y - 120, .7 - Math.sin(now * 4) * .15, "#ffd451");
    }
  }
  // 걱정 가득한 얼굴
  function face(y) { for (const d of [-1, 1]) { oval(d * 7, y, 4, 4.6, "#fff"); oval(d * 6.4, y + 1, 2.1, 2.6, "#2e2740"); c.strokeStyle = "#3f355e"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(d * 3, y - 8.5); c.lineTo(d * 10, y - 5.5); c.stroke(); } c.beginPath(); c.arc(0, y + 11, 3.4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }

  // 여진이 : 긴 머리, 재킷, 체크 치마. (x, y)는 발 아래 가운데
  function yeojin(x, y) {
    const run = p.ground && Math.abs(p.vx) > 20, a = p.run * .062, sad = p.hurt > now || mode === "over", joy = mode === "clear" || p.bow > 0 || (!p.ground && p.vy < 0), ink = "#2a2226", skin = "#ffe7db";
    const sway = Math.min(1, Math.abs(p.vx) / 215) * 9, lift = p.ground ? (run ? Math.sin(a * 2) * 1.5 : Math.sin(now * 3) * .8) : Math.max(-9, Math.min(14, p.vy * .025)), hop = run ? -Math.abs(Math.sin(a)) * 3 : 0;
    c.save(); c.translate(x, y + hop); c.scale(p.dir, 1); if (!p.ground) c.rotate(Math.max(-.12, Math.min(.12, p.vy * .0002))); c.lineJoin = c.lineCap = "round";
    // 뒷머리
    c.fillStyle = "#3b3135"; c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, -56); c.bezierCurveTo(-24 - sway * .4, -42, -25 - sway, -34 - lift * .5, -24 - sway * 1.3, -17 - lift); c.quadraticCurveTo(-14 - sway * .5, -11 - lift * .6, -5, -20); c.lineTo(13, -20); c.quadraticCurveTo(23, -24 - lift * .3, 21, -52); c.closePath(); c.fill(); c.stroke();
    // 다리
    const leg = (hx, s) => { const fx = hx + (p.ground ? (run ? Math.sin(s) * 9 : 0) : s ? 7 : -6), fy = p.ground ? (run ? -Math.max(0, Math.cos(s)) * 7 : 0) : s ? -7 : -3; c.strokeStyle = ink; c.lineWidth = 8; c.beginPath(); c.moveTo(hx, -17); c.lineTo(fx, fy - 5); c.stroke(); c.strokeStyle = skin; c.lineWidth = 5; c.beginPath(); c.moveTo(hx, -17); c.lineTo(fx, fy - 5); c.stroke(); c.strokeStyle = "#fff"; c.beginPath(); c.moveTo((hx + fx * 2) / 3, (-17 + (fy - 5) * 2) / 3); c.lineTo(fx, fy - 5); c.stroke(); oval(fx + 2, fy - 3 - hop, 7, 4, ink); oval(fx + 3, fy - 1 - hop, 5, 1.2, "#fff"); };
    leg(-4, p.ground ? a + Math.PI : 0); leg(4, p.ground ? a : 1);
    // 뒤쪽 팔, 몸, 치마, 앞쪽 팔
    const arm = (sx, turn) => { const hx = sx + Math.sin(turn) * 13, hy = -34 + Math.cos(turn) * 13; for (const [col, lw] of [[ink, 8.5], ["#55525a", 5.5]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(sx, -34); c.lineTo(hx, hy); c.stroke(); } oval(hx, hy, 3.8, 3.8, ink); oval(hx, hy, 2.7, 2.7, skin); };
    const swing = joy ? 2.5 : run ? Math.sin(a) * 1 : p.ground ? .25 : 1.2; arm(-6, joy ? -2.5 : -swing);
    c.fillStyle = "#8c4a43"; c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -26); c.lineTo(8, -26); c.lineTo(14, -13); c.quadraticCurveTo(0, -10, -14, -13); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "#e3b873"; c.lineWidth = 1; for (const d of [-7, 0, 7]) { c.beginPath(); c.moveTo(d * .7, -25); c.lineTo(d * 1.2, -12.5); c.stroke(); } c.beginPath(); c.moveTo(-10, -19); c.lineTo(10, -19); c.stroke();
    box(-9.5, -40, 19, 16, 5, "#55525a", ink, 2); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-4, -40); c.lineTo(7, -40); c.lineTo(2, -30); c.fill(); c.fillStyle = "#7b4a35"; c.fillRect(.6, -38, 2.8, 8); oval(6, -28, 1.2, 1.2, "#ffd451"); arm(7, swing);
    // 얼굴과 앞머리
    oval(-17, -50, 4.5, 5.5, ink); oval(-16.6, -50, 3, 4, skin); oval(0, -53, 19.5, 18, ink); oval(1, -52, 17.5, 16, skin); oval(-8, -46, 4, 2.6, "#ffb3bd"); oval(13, -46, 4, 2.6, "#ffb3bd");
    for (const ex of [-4, 9]) {
      c.strokeStyle = ink; c.lineWidth = 2;
      if (sad) { const d = ex < 0 ? 1 : -1; c.beginPath(); c.moveTo(ex - 3 * d, -55); c.lineTo(ex + 2 * d, -52); c.lineTo(ex - 3 * d, -49); c.stroke(); }
      else if (joy || now % 3.2 < .13) { c.beginPath(); c.arc(ex, -50, 3.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else { oval(ex, -52, 3.3, 4.6, "#33262a"); oval(ex + 1.1, -53.8, 1.3, 1.6, "#fff"); oval(ex - .8, -50, .8, .8, "#c99b90"); }
    }
    c.fillStyle = "#d2434f"; c.strokeStyle = ink; c.lineWidth = 1.5; c.beginPath(); if (sad) c.ellipse(3, -43, 2.4, 3, 0, 0, 7); else c.arc(3, -45.500, joy ? 4.6 : 3.4, 0, Math.PI); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#3b3135"; c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(-19.500, -44); c.bezierCurveTo(-28, -84, 28, -86, 21, -46); c.bezierCurveTo(20, -58, 14, -64, 5, -67); c.bezierCurveTo(-4, -65, -14, -59, -19.500, -44); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "#7d6f74"; c.lineWidth = 2.2; c.beginPath(); c.arc(-1, -55, 17, Math.PI * 1.17, Math.PI * 1.36); c.stroke();
    if (p.bow > 0) { const h = now * 260 % 360, col = `hsl(${h} 90% 68%)`; c.fillStyle = col; c.strokeStyle = "#fff"; c.lineWidth = 1.5; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(-10, -71); c.lineTo(-10 + d * 12, -78); c.lineTo(-10 + d * 12, -64); c.closePath(); c.fill(); c.stroke(); } oval(-10, -71, 3.5, 3.5, "#fff"); }
    c.restore();
  }

  function paint() {
    raf = 0; if (!w || !cv?.isConnected) return;
    const st = w.st; c.setTransform(ratio, 0, 0, ratio, 0, off * ratio);
    back(st); ground(st); things();
    if (p.bow > 0) for (let i = 0; i < 5; i++) { c.globalAlpha = .5; box(p.x - cam - (p.dir > 0 ? 74 : -14), p.y - 44 + i * 7 + Math.sin(now * 14 + i) * 2, 60, 6, 3, ["#ff8fb4", "#ffd451", "#8fd6b0", "#8fc8ff", "#b9a5f3"][i]); } c.globalAlpha = 1;
    if (p.magnet > 0) { c.strokeStyle = `rgba(255,111,159,${.35 + Math.sin(now * 8) * .15})`; c.lineWidth = 3; c.setLineDash([8, 9]); c.lineDashOffset = -now * 40; c.beginPath(); c.arc(p.x - cam, p.y - 30, 56, 0, 7); c.stroke(); c.setLineDash([]); }
    if (!(p.safe > now && Math.floor(now * 12) % 2 && mode === "run")) yeojin(p.x - cam, p.y);
    const left = p.bow > 0 ? p.bow / 6 : p.magnet / 10; if (left > 0) { box(p.x - cam - 24, p.y - 98, 48, 7, 3.5, "#ffffffd0"); box(p.x - cam - 24, p.y - 98, Math.max(4, 48 * left), 7, 3.5, "#ff6f9f"); }
    fx = fx.filter(f => now - f.t < f.life);
    for (const f of fx) { const a = now - f.t; c.globalAlpha = Math.min(1, (f.life - a) * 3); const x = f.x + f.vx * a - cam, y = f.y + f.vy * a + (f.text ? 0 : 160 * a * a); if (f.text) text(f.text, x, y, f.size, f.color); else f.star ? Play.spark(c, x, y, f.s, f.color) : Play.heart(c, x, y, f.s, f.color); } c.globalAlpha = 1;
    // 남은 하트, 지금 길, 시작할 때의 이름표
    const top = 22 - off; for (let i = 0; i < 3; i++) { Play.heart(c, 26 + i * 32, top + 2, .92, "#fff"); Play.heart(c, 26 + i * 32, top + 2, .7, i < lives ? "#f0487f" : "#d9ccd6"); }
    const len = Math.max(60, Math.min(170, VW - 250)), bx = 124, done = Math.min(1, Math.max(0, p.x / w.gate)); if (!wide) { box(bx, top - 4, len, 9, 4.5, "#ffffffc8"); box(bx, top - 4, Math.max(9, len * done), 9, 4.5, "#f08bad"); Play.spark(c, bx + len * done, top, .62, "#ffb300"); }
    if (wide) { text(`${num(score)}점`, 124, top + 1, 19, "#98275a", "#fff", "left"); text(`${Math.ceil((game?.left || 0) / 1000)}초`, 236, top + 1, 17, "#33303a", "#fff", "left"); }
    const s = now - t0; if (mode === "run" && s < 2) { c.globalAlpha = Math.min(1, (2 - s) * 2.5); box(VW / 2 - 120, 84 - off / 2, 240, 66, 22, "#fffffff0", "#f3a9c4", 3); text(`${NTH[stage]} 길`, VW / 2, 104 - off / 2, 15, "#8a5a00", ""); text(st.name, VW / 2, 129 - off / 2, 22, "#98275a", ""); c.globalAlpha = 1; }
  }

  // ---------- 누르기 : 자판, 화면 단추, 놀이 그림 두드리기 ----------
  const held = { left: false, right: false, jump: false }, fingers = new Map(), keys = new Set();
  const KEY = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", Space: "jump", ArrowUp: "jump", KeyW: "jump" };
  const calm = () => { fingers.clear(); keys.clear(); press(); };
  function press() {
    const on = new Set([...fingers.values(), ...[...keys].map(k => KEY[k])]);
    for (const k of ["left", "right", "jump"]) { if (k === "jump" && on.has(k) && !held.jump) leap(); held[k] = on.has(k); }
    document.querySelectorAll(".pad [data-k]").forEach(b => b.classList.toggle("on", on.has(b.dataset.k)));
  }
  const leap = () => { if (p && game?.live) p.buffer = .13; };
  addEventListener("keydown", e => { if (!game?.live || !KEY[e.code] || e.ctrlKey || e.altKey || e.metaKey) return; e.preventDefault(); if (!e.repeat) { keys.add(e.code); press(); } });
  addEventListener("keyup", e => { if (!KEY[e.code] || !keys.delete(e.code)) return; e.preventDefault(); press(); });
  addEventListener("blur", calm); document.addEventListener("visibilitychange", calm);
  function touch() {
    const st = $("stage"), pad = st.querySelector(".pad"), view = $("view");
    // 왼쪽 엄지를 떼지 않고 미끄러뜨려도 왼쪽과 오른쪽이 바뀌게 함
    const side = e => { const l = pad.querySelector("[data-k=left]").getBoundingClientRect(), r = pad.querySelector("[data-k=right]").getBoundingClientRect(); return e.clientX < (l.right + r.left) / 2 ? "left" : "right"; };
    pad.onpointerdown = e => { const b = e.target.closest("[data-k]"); if (!b) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ } fingers.set(e.pointerId, b.dataset.k === "jump" ? "jump" : side(e)); press(); };
    pad.onpointermove = e => { const k = fingers.get(e.pointerId); if (!k || k === "jump") return; const n = side(e); if (n !== k) { fingers.set(e.pointerId, n); press(); } };
    view.onpointerdown = e => { e.preventDefault(); try { view.setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ } fingers.set(e.pointerId, "jump"); press(); };
    for (const el of [pad, view]) { el.onpointerup = el.onpointercancel = el.onlostpointercapture = e => { if (fingers.delete(e.pointerId)) press(); }; el.oncontextmenu = e => e.preventDefault(); }
  }

  const ARROW = d => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${d < 0 ? "M27 7v26L8 20z" : "M13 7v26l19-13z"}"/></svg>`;
  const TOUCH = matchMedia("(any-pointer:coarse)").matches;
  Play.game({
    key: "run", tag: TOUCH ? "아래 큰 단추로 달리고 점프! 두 번 누르면 2단 점프" : "← → 달리기, 스페이스 점프! 두 번 누르면 2단 점프", line: "달리고 뛰어서 꿈의 문을 열어 줘!", face: "power", seconds: SECONDS, left: "점수",
    how: "세 길을 지나 꿈의 문까지 가면 끝까지 달린 거예요. 하트 세 개를 다 잃거나 3분이 지나면 끝나요. 시작하면 음악이 나와요.",
    extra: `<ul class="steps"><li><b>하트와 꿈 글자 모으기</b>끊기지 않고 모으면 점수가 3배까지 올라요. 글자 다섯 개를 모으면 +500점!</li><li><b>걱정이는 위에서 콩!</b>밟으면 용기로 바뀌어요. 땅에 닿지 않고 이어 밟으면 점수가 더 커져요.</li><li><b>뾰족 연필과 구덩이 조심</b>닿거나 빠지면 하트를 하나 잃어요. 풍선 선물에는 좋은 것이 들어 있어요.</li></ul>`,
    rank: { title: "달려라 여진 순위표", hall: "run-hall.html", point: r => `${num(r.score)}점`, small: r => `꿈 글자 ${r.extra}/15`, mine: r => `${num(r.score)}점`, better: (a, b) => a.score > b.score || (a.score === b.score && a.extra > b.extra) },
    stage: () => `<div class="view" id="view"><canvas id="cv" role="img" aria-label="여진이가 달리는 놀이 화면"></canvas></div><div class="pad" aria-hidden="true"><span data-k="left">${ARROW(-1)}</span><span data-k="right">${ARROW(1)}</span><span class="jump" data-k="jump">점프</span></div>`,
    build(g) {
      game = g; now = 0; score = combo = best = foes = letters = 0; lives = 3; comboAt = -9; bonus = null; shown = ""; p = null; calm();
      cv = $("cv"); c = cv.getContext("2d"); enter(0); size(); touch(); document.activeElement?.blur?.();
    },
    begin() { document.activeElement?.blur?.(); },
    tick(g) {
      const to = g.t / 1000; if (to - now > .12) { const skip = to - now - .12; now += skip; t0 += skip; } // 기기가 잠깐 멈췄으면 그만큼은 건너뜀
      while (now + STEP <= to && g.live) { now += STEP; play(STEP); }
      const want = Math.max(0, Math.min(w.width - VW, p.x - VW * (p.dir > 0 ? .32 : .5))); cam += (want - cam) * .12;
      if (!raf) raf = requestAnimationFrame(paint);
    },
    end() {
      calm(); const old = keep.get().best, clear = Boolean(bonus), over = lives <= 0, gap = old ? old.score - score : 0;
      const more = [clear ? `<b>완주 보너스</b> 남은 하트 ${bonus.life}개 +${num(bonus.life * POINT.life)}점, 남은 시간 ${bonus.second}초 +${num(bonus.second * POINT.second)}점` : `${NTH[stage]} 길까지 달렸어요. 꿈의 문에 가면 보너스를 받아요.`, old && gap > 0 ? `내 최고 기록까지 <b>${num(gap)}점</b> 남았어요!` : score && (!old || gap < 0) ? "<b>내 최고 기록이에요!</b>" : ""].filter(Boolean).join("<br>");
      return {
        small: clear ? "완주 성공! 최종 점수" : over ? "게임 종료! 최종 점수" : "시간 끝! 최종 점수", big: `${num(score)}점`, face: clear ? "cheer" : score >= 3000 ? "thumb" : "happy", party: clear,
        word: clear ? (letters === 15 ? "꿈 글자를 모두 모아 꿈의 문을 활짝 열었어요!" : "꿈의 문에 도착했어요. 끝까지 달린 여진이, 멋져요!") : over ? "넘어져도 괜찮아요. 다시 달리면 더 멀리 갈 수 있어요." : "열심히 달렸어요. 다음에는 꿈의 문까지 가 봐요!",
        sum: [["꿈 글자", `${letters}/15`], ["없앤 걱정", `${foes}개`], ["최대 콤보", best]], more: `<p class="more">${more}</p>`,
        put: score ? { score: Math.min(50000, score), extra: letters } : null, why: "점수를 얻으면 순위표에 등록할 수 있어요."
      };
    }
  });
}
