// 달려라 여진 : 옆으로 달리고 뛰는 놀이. 네 길을 지나 '꿈의 문'까지 갑니다. 처음 화면, 멈춤, 결과, 순위표는 play.js가, 여진이의 모습은 yeojin.js가 맡습니다.
// 길, 몬스터, 소리는 모두 이 파일과 play.js가 그 자리에서 그리고 연주합니다.
// 길은 아래 CHUNKS의 조각을 판마다 새로 이어 붙여 만듭니다. 첫 길은 lv 1, 마지막 길은 lv 4 조각이 나와 갈수록 어려워집니다. 점수 규칙을 바꾸면 구글 서버의 MINI_RULE(run)도 함께 봅니다.
{
  "use strict";
  const $ = id => document.getElementById(id), S = Play.sound, esc = Mini.esc, num = Mini.num, keep = Play.store("run");
  const VH = 360, G = 290, STEP = 1 / 120, HW = 12, SECONDS = 240, FONT = '"Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif';
  // 달리기와 뛰기의 세기 (초마다 점)
  const MOVE = { run: 215, fast: 275, grow: 1700, air: 1300, slow: 2000, gravity: 1700, jump: 625, again: 545, bounce: 440, high: 580, spring: 920, fall: 760 };
  const POINT = { heart: 10, foe: 50, letter: 100, word: 500, gift: 50, clear: 500, life: 100, second: 20 };
  const NTH = ["첫 번째", "두 번째", "세 번째", "마지막"];
  // speed : 몬스터와 움직이는 발판의 빠르기, soft : 구덩이에 빠져도 하트를 잃지 않는 길
  const STAGES = [
    { name: "봄꽃 등굣길", word: "나의꿈찾기", size: [6], speed: .75, soft: true, sky: ["#a9dcff", "#fff0f6"], far: "#d5f0d2", near: "#b8e5bd", top: "#8fdc9c", edge: "#4fb074", soil: "#ffe6c4", stripe: "#f8d3a4", fall: ["#ffb7d0", "#ffd6e4"] },
    { name: "솜사탕 구름길", word: "할수있어요", size: [2, 5], speed: .95, sky: ["#c9bdff", "#ffe4f3"], far: "#eadcff", near: "#fbd0e6", top: "#ffb0d2", edge: "#e8729f", soil: "#fff3f9", stripe: "#ffdcec", fall: ["#ffffff", "#d9f1ff"] },
    { name: "노을 축제길", word: "함께꿈꾸자", size: [0, 2, 6], speed: 1.15, sky: ["#ff9fb8", "#ffe7b8"], far: "#ffc1a8", near: "#f5a3a5", top: "#ffcf70", edge: "#e08a3c", soil: "#ffe9d2", stripe: "#ffd0ae", fall: ["#ffd66b", "#ff8fae"] },
    { name: "별빛 무대길", word: "반짝빛나요", size: [0, 0, 3, 6], speed: 1.4, sky: ["#2b2a68", "#b07cc8"], far: "#4b4694", near: "#6653a8", top: "#b99cff", edge: "#7a58d6", soil: "#5b4c9e", stripe: "#6f5fb6", fall: ["#fff2a8", "#ffc2e2"], night: true }
  ];

  // ---------- 길 조각 ----------
  // w 너비, s 땅 [왼쪽, 오른쪽, 위(없으면 G)], p 발판 [가운데, 위, 너비, 좌우 흔들림, 위아래 흔들림], h 하트, l 꿈 글자 자리, b 선물 자리, n 뾰족 연필, j 통통 마카롱
  // m 몬스터 [종류, 가운데, 높이(0이면 땅), 움직이는 거리]. 종류는 아래 FOES
  const line = (x, y, n, d = 34) => Array.from({ length: n }, (_, i) => [x + i * d, y]);
  const arc = (x0, x1, y, up, n) => Array.from({ length: n }, (_, i) => { const p = n > 1 ? i / (n - 1) : .5; return [x0 + (x1 - x0) * p, y - up * 4 * p * (1 - p)]; });
  const CHUNKS = [
    // 1 : 달리기와 점프 익히기
    { lv: 1, w: 640, s: [[0, 640]], m: [["worry", 420, 0, 34]], h: [...line(60, 255, 6), ...arc(350, 490, 230, 60, 5)], l: [560, 215] },
    { lv: 1, w: 640, s: [[0, 640]], p: [[330, 215, 150]], h: [...line(60, 255, 4), ...line(276, 188, 4), ...line(480, 255, 4)], l: [330, 140], b: [520, 180] },
    { lv: 1, w: 680, s: [[0, 270], [345, 680]], m: [["snail", 540, 0, 24]], h: [...line(80, 255, 4), ...arc(235, 380, 235, 60, 5), ...line(600, 255, 2)], l: [308, 125] },
    { lv: 1, w: 760, s: [[0, 200], [200, 370, G - 44], [370, 540, G - 88], [540, 760]], h: [...line(230, 212, 4), ...line(400, 168, 4), ...arc(560, 700, 200, 20, 5)], l: [455, 110] },
    { lv: 1, w: 700, s: [[0, 700]], j: [180], p: [[380, 110, 220]], h: [...arc(180, 290, 240, 50, 3), ...line(306, 83, 5), ...line(560, 255, 4)], l: [180, 100], b: [440, 55] },
    { lv: 1, w: 720, s: [[0, 720]], m: [["snail", 260, 0, 20], ["worry", 520, 0, 40]], h: [...line(60, 255, 3), ...arc(200, 320, 230, 50, 4), ...line(400, 200, 6)], l: [640, 190] },
    // 2 : 연필, 콩닥 젤리, 움직이는 구름
    { lv: 2, w: 700, s: [[0, 240], [345, 700]], n: [540], h: [...arc(215, 370, 235, 62, 5), ...arc(480, 600, 235, 62, 4)], l: [292, 120] },
    { lv: 2, w: 740, s: [[0, 740]], p: [[200, 205, 110], [370, 130, 120], [540, 205, 110]], m: [["jelly", 380, 0, 60]], h: [...line(166, 178, 3), ...line(506, 178, 3), ...line(620, 255, 3)], l: [370, 92], b: [540, 140] },
    { lv: 2, w: 760, s: [[0, 150], [610, 760]], p: [[270, 235, 110, 26], [470, 215, 110, -26]], h: [...arc(170, 270, 210, 40, 3), ...line(236, 200, 3), ...line(436, 180, 3), ...arc(520, 620, 210, 40, 3)], l: [370, 130] },
    { lv: 2, w: 740, s: [[0, 230], [330, 440], [540, 740]], m: [["worry", 640, 0, 40]], h: [...arc(210, 350, 235, 60, 4), ...arc(420, 560, 235, 60, 4), ...line(620, 255, 3)], l: [385, 150] },
    { lv: 2, w: 740, s: [[0, 740]], m: [["jelly", 240, 0, 30], ["jelly", 520, 0, 30]], p: [[380, 200, 100]], h: [...line(100, 255, 3), ...line(346, 172, 3), ...arc(470, 600, 220, 60, 5)], l: [380, 120], b: [660, 180] },
    { lv: 2, w: 720, s: [[0, 720]], j: [170], p: [[370, 95, 210]], n: [480], m: [["cloud", 600, 190, 24]], h: [...arc(170, 290, 240, 60, 3), ...line(300, 68, 5), ...line(580, 255, 3)], l: [170, 85] },
    // 3 : 하늘 몬스터와 지각 시계, 이어지는 발판
    { lv: 3, w: 820, s: [[0, 130], [710, 820]], p: [[215, 235, 90], [345, 180, 90], [480, 130, 100], [620, 205, 90]], h: [...line(185, 208, 3), ...line(315, 153, 3), ...line(590, 178, 3)], l: [480, 80], b: [545, 90] },
    { lv: 3, w: 780, s: [[0, 780]], m: [["worry", 250, 0, 36], ["jelly", 390, 0, 30], ["worry", 530, 0, 36]], h: line(230, 160, 10), l: [680, 160] },
    { lv: 3, w: 720, s: [[0, 720]], n: [270, 300, 330, 360, 390], p: [[330, 205, 120]], m: [["clock", 590, 0, 60]], h: [...line(285, 175, 4), ...line(520, 255, 4)], l: [330, 110] },
    { lv: 3, w: 780, s: [[0, 260], [370, 780]], m: [["cloud", 315, 205, 38], ["ghost", 590, 200, 50]], h: [...arc(230, 400, 220, 90, 5), ...line(470, 255, 3), ...line(640, 255, 3)], l: [580, 110] },
    { lv: 3, w: 780, s: [[0, 780]], m: [["clock", 390, 0, 150]], p: [[250, 200, 90], [530, 200, 90]], h: [...line(216, 172, 3), ...line(340, 150, 4), ...line(496, 172, 3)], l: [390, 110], b: [680, 190] },
    { lv: 3, w: 780, s: [[0, 130], [660, 780]], p: [[225, 215, 90, 0, 32], [385, 195, 90, 0, -36], [550, 215, 90, 0, 32]], h: [...line(195, 150, 3), ...line(355, 130, 3), ...line(520, 150, 3)], l: [470, 110], b: [385, 75] },
    // 4 : 밟을 수 없는 밤송이, 좁은 섬, 여러 몬스터
    { lv: 4, w: 780, s: [[0, 130], [220, 300], [395, 475], [575, 780]], m: [["ghost", 435, 175, 34]], h: [...arc(120, 235, 235, 58, 4), ...arc(290, 405, 235, 58, 4), ...arc(465, 590, 235, 58, 4)], l: [260, 150], n: [680] },
    { lv: 4, w: 780, s: [[0, 210], [560, 780]], j: [165], p: [[370, 115, 130]], h: [...arc(175, 330, 230, 150, 6), ...line(336, 88, 3), ...arc(430, 580, 180, 60, 4)], l: [370, 55], m: [["burr", 675, 0, 40]] },
    { lv: 4, w: 800, s: [[0, 800]], p: [[260, 205, 110], [420, 135, 110], [580, 205, 110]], m: [["clock", 300, 0, 80], ["burr", 560, 0, 50], ["cloud", 420, 235, 24]], h: [...line(226, 178, 3), ...line(386, 108, 3), ...line(546, 178, 3)], l: [500, 80], b: [420, 60] },
    { lv: 4, w: 800, s: [[0, 800]], m: [["burr", 260, 0, 40], ["jelly", 420, 0, 40], ["burr", 590, 0, 40]], h: [...arc(190, 330, 220, 70, 5), ...line(386, 150, 3), ...arc(520, 660, 220, 70, 5)], l: [420, 105], b: [720, 180] },
    { lv: 4, w: 860, s: [[0, 130], [380, 470], [740, 860]], p: [[240, 220, 80, 36], [600, 200, 84, -40, 0]], n: [426], m: [["ghost", 600, 120, 46]], h: [...line(206, 180, 3), ...arc(380, 480, 210, 50, 3), ...line(566, 160, 3)], l: [426, 130] },
    { lv: 4, w: 820, s: [[0, 240], [350, 560], [660, 820]], n: [180, 455, 735], m: [["cloud", 296, 190, 40], ["cloud", 610, 190, -40]], h: [...arc(130, 230, 220, 56, 4), ...arc(400, 510, 220, 56, 4), ...arc(690, 785, 220, 56, 4)], l: [455, 125] }
  ];
  // 몬스터 : 이름, 처음 화면의 설명, 색. burr는 밟을 수 없고 snail은 두 번 밟아야 없어짐
  const FOES = {
    worry: { name: "걱정 방울", tip: "느릿느릿 걸어요" }, snail: { name: "미루미 달팽이", tip: "두 번 콩콩!" }, jelly: { name: "콩닥 젤리", tip: "통통 뛰어요" }, cloud: { name: "한숨 구름", tip: "둥실둥실 떠요" },
    clock: { name: "지각 시계", tip: "아주 빨라요" }, ghost: { name: "깜빡 유령", tip: "빙글빙글 날아요" }, burr: { name: "뾰로통 밤송이", tip: "밟지 말고 넘어요" }
  };

  let stage = 0, w = null, p = null, now = 0, t0 = 0, score = 0, lives = 3, combo = 0, best = 0, comboAt = 0, foes = 0, letters = 0, got = [], fx = [], mode = "run", modeAt = 0, bonus = null, cam = 0, shown = "", game = null;

  // 조각 하나를 x 자리에 놓기
  function lay(out, c, x, speed) {
    const land = (x0, x1, top = G) => { const last = out.solid.at(-1); if (last && last.x1 === x0 && last.top === top) last.x1 = x1; else out.solid.push({ x0, x1, top }); };
    c.s.forEach(([a, b, top]) => land(x + a, x + b, top));
    (c.p || []).forEach(([a, y, wide, dx = 0, dy = 0], k) => out.plat.push({ x: x + a, y, w: wide, dx, dy, ph: k * 1.3, sp: Math.min(1.2, speed) }));
    c.h.forEach(([a, y]) => out.heart.push({ x: x + a, y }));
    (c.m || []).forEach(([kind, a, y, r], k) => out.foe.push({ kind, x: x + a, y: y || G, r, ph: k * 2, sp: speed, hp: kind === "snail" ? 2 : 1 }));
    (c.n || []).forEach(a => out.pencil.push({ x: x + a, y: G }));
    (c.j || []).forEach(a => out.spring.push({ x: x + a, y: G, at: -9 }));
  }
  const empty = () => ({ solid: [], plat: [], heart: [], foe: [], pencil: [], spring: [], letter: [], gift: [] });
  function build(n) {
    // 쉬운 조각부터 어려운 조각 순서로. 첫 길의 첫 조각은 늘 같음
    const st = STAGES[n], list = st.size.flatMap((k, i) => { const all = CHUNKS.filter(c => c.lv === i + 1); return k ? (n ? Play.shuffle(all) : [all[0], ...Play.shuffle(all.slice(1))]).slice(0, k) : []; });
    const out = { st, ...empty(), list, width: 0, gate: 0 }; let x = 320; out.solid.push({ x0: -200, x1: x, top: G });
    const spots = [...st.word].map((_, i) => Math.floor((i + .5) * list.length / 5));
    list.forEach((c, i) => {
      lay(out, c, x, st.speed);
      const k = spots.indexOf(i); if (k >= 0) out.letter.push({ x: x + c.l[0], y: c.l[1], k, c: st.word[k] });
      if (c.b) out.gift.push({ x: x + c.b[0], y: c.b[1] });
      x += c.w;
    });
    lay(out, { s: [[0, 900]], h: [] }, x, 1); out.gate = x + 260; out.width = x + 520;
    return out;
  }

  // ---------- 움직임 ----------
  // 발판과 몬스터의 자리는 흐른 시간만으로 정해짐
  const platAt = (q, t) => { const a = Math.sin(t * 1.25 * (q.sp || 1) + q.ph); return { x: q.x + a * q.dx, y: q.y + a * q.dy }; };
  function foeAt(f, t) {
    const s = t * f.sp + f.ph, x = f.x, y = f.y, r = f.r;
    if (f.kind === "jelly") return { x: x + Math.sin(s * .7) * r, y: y - Math.abs(Math.sin(s * 2.1)) * 44 };
    if (f.kind === "cloud") return { x, y: y + Math.sin(s * 1.7) * r };
    if (f.kind === "ghost") return { x: x + Math.cos(s * 1.2) * r, y: y + Math.sin(s * 1.2) * r * .6 };
    if (f.kind === "clock") return { x: x + Math.asin(Math.sin(s * 1.25)) * r * .637, y };
    return { x: x + Math.sin(s * (f.kind === "snail" ? .6 : .95)) * r, y };
  }
  const fresh = x => ({ x, y: G, vx: 0, vy: 0, dir: 1, ground: true, on: null, coyote: 0, buffer: 0, air: 1, rise: false, chain: 0, safe: 0, hurt: 0, still: 0, bow: 0, magnet: 0, bubble: 0, run: 0, home: x });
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
  function mid() { const s = combo > 2 ? `${combo}콤보${times() > 1 ? ` · 점수 ${times()}배` : ""}` : STAGES[stage].name, a = `${stage + 1} / 4 길`; if (shown !== a + s) { shown = a + s; game.mid(a, s); } }
  function goal() { game.goal(`꿈 글자  ${[...STAGES[stage].word].map((c, i) => got[i] ? c : "○").join(" ")}`); }

  function enter(n) {
    stage = n; w = build(n); p = { ...fresh(90), bow: p?.bow > 0 ? p.bow : 0 }; got = []; fx = []; cam = 0; mode = "run"; modeAt = now; t0 = now; goal(); mid();
  }
  function harm(fell) {
    if (mode !== "run") return;
    if (!fell && (p.safe > now || p.bow > 0)) return;
    const free = fell && w.st.soft; if (!free) lives--; combo = 0; S.bad(); S.beep(170, .22, .13, .1, "sine"); burst(p.x, Math.min(p.y - 28, VH - 20), 8, ["#b9a5f3", "#fff"]);
    if (fell) Object.assign(p, fresh(p.home), { y: homeTop(p.home) - 60, ground: false, bow: 0, magnet: p.magnet, dir: p.dir });
    else { p.vy = -300; p.vx = -p.dir * 160; p.ground = false; p.on = null; }
    p.safe = now + (fell ? 2.6 : 1.8); p.still = fell ? now + .8 : 0; p.hurt = now + (free ? 0 : .6); p.bubble = free ? now + .9 : 0;
    if (lives <= 0) { mode = "over"; modeAt = now; S.stop(); game.pop("괜찮아, 다시 달리자!", true); }
    else if (free) say("비눗방울이 구해 줬어요!", p.x, p.y - 40, "#4a7fd0", 16);
    else say(lives === 1 ? "마지막 하트!" : "앗!", p.x, p.y - 96, "#b52f3f", 18);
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
    if (mode === "clear") { if (now - modeAt > 1.9) stage < 3 ? enter(stage + 1) : game.over(); mid(); return; }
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
      if (Math.abs(a.x - p.x) > 27 || p.y < a.y - 36 || p.y - 52 > a.y) return true;
      if (f.kind === "snail" && f.safe > now) return true; // 껍데기에 막 숨은 달팽이
      const stomp = f.kind !== "burr" && p.vy > 40 && p.y < a.y - 10;
      if (!stomp && p.bow <= 0) { harm(); return true; }
      if (stomp && f.hp > 1) { f.hp--; f.r = 0; f.x = a.x; f.safe = now + .25; p.vy = -MOVE.bounce; p.air = 1; p.rise = false; p.ground = false; add(20); say("쏙! 한 번 더", a.x, a.y - 44, "#98275a", 15); S.beep(494, .1, .16, 0, "sine"); burst(a.x, a.y - 20, 5, ["#ffb3cd", "#fff"]); return true; }
      foes++; chain(); p.chain = stomp ? Math.min(4, p.chain + 1) : 1; const n = POINT.foe * p.chain * times();
      add(n); say(`+${n}`, a.x, a.y - 34); burst(a.x, a.y - 16, 10, ["#ff8fb4", "#fff", "#ffd451"]); S.beep(330 + p.chain * 80, .08, .18); S.beep(660 + p.chain * 120, .12, .13, .05);
      if (stomp) { p.vy = -(held.jump ? MOVE.high : MOVE.bounce); p.air = 1; p.rise = false; p.ground = false; }
      return false;
    });
    if (mode === "run" && p.x > w.gate - 34) {
      mode = "clear"; modeAt = now; add(POINT.clear); p.bow = p.magnet = 0; [523, 659, 784, 1047, 1319].forEach((f, i) => S.beep(f, .22, .16, i * .1)); burst(w.gate, 190, 22, ["#ff8fb4", "#ffd451", "#b9a5f3", "#8fd6b0"]);
      if (stage < 3) { const heal = lives < 3; if (heal) lives++; game.pop(heal ? `${NTH[stage]} 길 통과! 하트 회복` : `${NTH[stage]} 길 통과! +${POINT.clear}`); }
      else { bonus = { life: lives, second: Math.floor(game.left / 1000) }; add(bonus.life * POINT.life + bonus.second * POINT.second); game.pop("꿈의 문 도착!"); }
    }
    mid();
  }

  // ---------- 그림 ----------
  let cv = null, c = null, VW = 640, off = 0, ratio = 1, wide = false, raf = 0;
  const INK = "#6d4a62"; // 물건과 몬스터의 테두리 : 부드러운 자두색
  function size() {
    if (!cv?.isConnected) return;
    const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!W || !H) return;
    const k = Math.min(H / VH, W / 400); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ratio = k * dpr; VW = W / k; off = H / k - VH; wide = matchMedia("(orientation:landscape) and (max-height:500px)").matches; paint();
  }
  addEventListener("resize", size);
  const oval = (x, y, a, b, color, turn = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, a, b, turn, 0, 7); c.fill(); };
  const box = (x, y, a, b, r, color, edge, lw = 2) => { c.fillStyle = color; Play.path(c, x, y, a, b, Math.min(r, a / 2, b / 2)); c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); } };
  const text = (s, x, y, size, color, edge = "#fff", align = "center") => { c.font = `800 ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = "middle"; c.lineJoin = "round"; if (edge) { c.lineWidth = Math.max(3, size / 5); c.strokeStyle = edge; c.strokeText(s, x, y); } c.fillStyle = color; c.fillText(s, x, y); };
  const shape = (d, fill, edge = INK, lw = 2.2) => { const q = PATH[d] ||= new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(q); } if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(q); } }, PATH = {};
  const puff = (x, y, s, color) => { c.fillStyle = color; c.beginPath(); for (const [a, b, r] of [[-22, 4, 13], [-6, -5, 18], [14, 0, 15], [28, 6, 10]]) { c.moveTo(x + (a + r) * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, 7); } c.rect(x - 24 * s, y + 3 * s, 54 * s, 13 * s); c.fill(); };
  const flower = (x, y, r, color, mid = "#ffd95e") => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; c.moveTo(x + Math.cos(a) * r * .72 + r * .5, y + Math.sin(a) * r * .72); c.arc(x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72, r * .5, 0, 7); } c.fill(); oval(x, y, r * .36, r * .36, mid); };
  const ribbon = (x, y, s, color, edge = INK) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = "round"; shape("M0 0C-6-9-15-9-14 0-15 8-6 8 0 0zM0 0C6-9 15-9 14 0 15 8 6 8 0 0z", color, edge, 1.8); c.restore(); oval(x, y, 3.4 * s, 3.4 * s, color); c.strokeStyle = edge; c.lineWidth = 1.6 * s; c.stroke(); };
  // 멀리 있는 것은 천천히 흐르게. every 간격, slow 느린 정도
  function row(every, slow, f) { const s = cam * slow; for (let i = Math.floor(s / every) - 1; i * every - s < VW + every; i++) f(i * every - s, ((i % 7) + 7) % 7); }

  function back(st) {
    const sky = c.createLinearGradient(0, -off, 0, VH); sky.addColorStop(0, st.sky[0]); sky.addColorStop(1, st.sky[1]); c.fillStyle = sky; c.fillRect(0, -off, VW, VH + off);
    if (st.night) {
      row(90, .06, (x, i) => { const y = (i * 53 + 20) % 170 - off * .6; c.globalAlpha = .45 + .45 * Math.sin(now * 2 + i * 1.7); Play.spark(c, x + i * 9, y, .22 + i % 3 * .1, i % 2 ? "#fff3b8" : "#ffd3ee"); }); c.globalAlpha = 1;
      const y = 62 - off * .4; oval(VW * .78, y, 40, 40, "#fff0b820"); c.fillStyle = "#fff0b8"; c.beginPath(); c.arc(VW * .78, y, 26, -.9, 2.5, false); c.quadraticCurveTo(VW * .78 + 14, y + 10, VW * .78 + 16.2, y - 20.4); c.fill();
    } else {
      if (stage === 0) { const y = 58 - off * .4; oval(VW * .84, y, 46, 46, "#ffffff50"); oval(VW * .84, y, 30, 30, "#fff3bd"); }
      if (stage === 1) { const cols = ["#ffb3cb", "#ffd9a8", "#fff2b0", "#c5efcf", "#bfe0ff", "#d6c8ff"]; cols.forEach((col, i) => { c.globalAlpha = .55; c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.arc(VW * .62 - cam * .02, 250, 200 - i * 9, Math.PI, 0); c.stroke(); }); c.globalAlpha = 1; }
      if (stage === 2) { oval(VW * .7, 205, 74, 74, "#fff3cf90"); oval(VW * .7, 205, 54, 54, "#fff6da"); }
      row(210, .1, (x, i) => { const y = 46 + i * 37 % 92 - off * .5, s = .8 + i % 3 * .3; puff(x + i * 12, y + 3, s, stage === 2 ? "#ffb9a880" : "#e9d9ff70"); puff(x + i * 12, y, s, stage === 2 ? "#ffe3d8e0" : "#ffffffe0"); });
    }
    c.fillStyle = st.far; c.beginPath(); c.moveTo(0, VH); row(180, .2, (x, i) => { c.moveTo(x - 30, VH); c.quadraticCurveTo(x + 90, 128 + i * 13 % 40, x + 210, VH); }); c.fill();
    if (stage === 0) row(620, .3, x => { // 하트 시계가 달린 학교
      box(x + 200, 158, 190, 110, 8, "#fff6e4", "#e9bfa8"); shape2(x + 262, 162, [[0, 0], [33, -42], [66, 0]], "#ff9fb4", "#d9788f"); box(x + 192, 154, 206, 11, 5, "#ffb3c4", "#d9788f"); oval(x + 295, 146, 10, 10, "#fff"); Play.heart(c, x + 295, 146, .34, "#ff6f9f");
      for (let i = 0; i < 8; i++) { const a = x + 212 + i % 4 * 45 + (i % 4 > 1 ? 8 : 0), b = 176 + (i > 3 ? 36 : 0); box(a, b, 24, 22, 6, "#c4e8ff", "#e9bfa8", 1.6); c.fillStyle = "#ffffffb0"; c.fillRect(a + 4, b + 4, 4, 13); } box(x + 281, 226, 28, 44, 12, "#ff9fb4", "#d9788f", 1.6);
    });
    if (stage === 1) row(420, .3, (x, i) => { // 대관람차
      const X = x + 120, Y = 176; c.strokeStyle = "#ffffffd0"; c.lineWidth = 5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - 34, 300); c.moveTo(X, Y); c.lineTo(X + 34, 300); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(X, Y, 62, 0, 7); c.stroke(); c.lineWidth = 2;
      for (let k = 0; k < 8; k++) { const a = k * .785 + now * .18, u = X + Math.cos(a) * 62, v = Y + Math.sin(a) * 62; c.beginPath(); c.moveTo(X, Y); c.lineTo(u, v); c.stroke(); box(u - 9, v - 2, 18, 16, 6, ["#ff9dbf", "#b9a5f3", "#ffd77a", "#9fdcc0"][k % 4]); } Play.heart(c, X, Y, .7, "#ff8fb4");
      const y = 80 + i * 29 % 50 + Math.sin(now + i) * 5, col = ["#ff9dbf", "#b9a5f3", "#ffd77a"][i % 3], q = x + 300; oval(q, y, 28, 31, col); oval(q, y, 11, 31, "#ffffff80"); c.strokeStyle = "#ffffffd0"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q - 15, y + 26); c.lineTo(q - 8, y + 46); c.moveTo(q + 15, y + 26); c.lineTo(q + 8, y + 46); c.stroke(); box(q - 10, y + 46, 20, 13, 4, "#d9a070");
    });
    if (stage === 2) { // 축제 천막과 알록달록 깃발
      row(330, .3, (x, i) => { const X = x + 60, cols = ["#ff8fae", "#a98be8", "#6cc3b4"], col = cols[i % 3]; box(X + 6, 216, 118, 70, 4, "#fff4e4"); for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? "#fff" : col; c.beginPath(); c.moveTo(X + 65, 156); c.lineTo(X + k * 21.700, 216); c.quadraticCurveTo(X + k * 21.700 + 10.800, 230, X + (k + 1) * 21.700, 216); c.fill(); } c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 65, 156); c.lineTo(X + 65, 138); c.stroke(); shape2(X + 65, 138, [[0, 0], [18, 5], [0, 10]], "#ffd451"); });
      row(200, .42, (x, i) => { c.strokeStyle = "#fff8ec"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 84 - off * .3); c.quadraticCurveTo(x + 100, 128 - off * .3, x + 200, 84 - off * .3); c.stroke(); for (let k = 1; k < 7; k++) { const u = k / 7, a = x + u * 200, b = 84 - off * .3 + 88 * u * (1 - u); shape2(a - 9, b, [[0, 0], [18, 0], [9, 17]], ["#ff8fae", "#ffe27a", "#a9dcc8", "#c4aef5"][(k + i) % 4]); } });
    }
    if (st.night) row(270, .3, (x, i) => { // 무대 조명과 관객의 응원봉
      c.fillStyle = ["#ffb3d12c", "#fff0a82c", "#a9d9ff2c"][i % 3]; const a = Math.sin(now * .8 + i) * 50; c.beginPath(); c.moveTo(x + 90, -off); c.lineTo(x + 10 + a, VH); c.lineTo(x + 180 + a, VH); c.fill();
      for (let k = 0; k < 7; k++) { const u = x + k * 38, r = Math.sin(now * 4 + k + i) * .25; c.save(); c.translate(u, 286 - k * 23 % 20); c.rotate(r); box(-2, -24, 4, 26, 2, "#fff"); Play.heart(c, 0, -30, .5, ["#ff9fd0", "#ffe27a", "#9fe0ff"][(k + i) % 3]); c.restore(); }
    });
    row(150, .5, (x, i) => {
      const y = 262 - i * 17 % 26;
      if (stage === 0) { box(x + 55, y - 6, 11, 74, 5, "#c99a7c"); for (const [a, b, r, col] of [[60, -26, 34, "#ffb3cd"], [36, -14, 24, "#ffc6da"], [84, -16, 24, "#ffc6da"], [62, -44, 24, "#ffd6e5"]]) oval(x + a, y + b, r, r * .84, col); for (let k = 0; k < 4; k++) flower(x + 38 + k * 15, y - 34 + k * 19 % 26, 6, "#fff"); }
      else if (stage === 1) { box(x + 57, y - 20, 7, 90, 3, "#fff"); oval(x + 60, y - 32, 27, 27, i % 2 ? "#ffa3c4" : "#c0adf7"); c.strokeStyle = "#ffffffd0"; c.lineWidth = 5; c.beginPath(); c.arc(x + 60, y - 32, 15, i, i + 4.4); c.stroke(); ribbon(x + 60, y - 2, .8, i % 2 ? "#c0adf7" : "#ffa3c4", "#fff"); }
      else if (stage === 2) { box(x + 57, y - 40, 6, 110, 3, "#c97a68"); c.strokeStyle = "#c97a68"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 60, y - 38); c.quadraticCurveTo(x + 76, y - 48, x + 84, y - 34); c.stroke(); oval(x + 84, y - 18, 22, 22, "#fff2b060"); oval(x + 84, y - 18, 13, 15, "#ffdf7e"); box(x + 77, y - 35, 14, 5, 2, "#e0705c"); box(x + 77, y - 5, 14, 5, 2, "#e0705c"); }
      else { box(x + 57, y - 40, 5, 110, 2, "#9a86de"); oval(x + 60, y - 50, 25, 25, "#ffe58a30"); Play.spark(c, x + 60, y - 50, 1.1 + Math.sin(now * 3 + i) * .12, "#ffe58a"); }
    });
    // 꽃잎, 눈송이, 색종이, 별가루가 천천히 떨어짐
    for (let i = 0; i < 14; i++) { const x = ((i * 97 + now * (16 + i % 5 * 5) - cam * .7) % (VW + 40) + VW + 40) % (VW + 40) - 20, y = (i * 71 + now * (24 + i % 4 * 7)) % (VH + off) - off, a = now * 1.4 + i; if (stage === 3) { c.globalAlpha = .7; Play.spark(c, x, y, .22, st.fall[i % 2]); } else if (stage === 1) oval(x, y, 3, 3, st.fall[i % 2]); else oval(x, y, 5, 3 * Math.abs(Math.cos(a)) + .8, st.fall[i % 2], a); } c.globalAlpha = 1;
  }
  function shape2(x, y, pts, fill, edge) { c.fillStyle = fill; c.beginPath(); pts.forEach(([a, b], i) => c[i ? "lineTo" : "moveTo"](x + a, y + b)); c.closePath(); c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 2; c.lineJoin = "round"; c.stroke(); } }
  // 땅 위의 작은 장식
  function deco(k, x, y) {
    const i = Math.abs(k * 7) % 4;
    if (stage === 0) { c.strokeStyle = "#4fb074"; c.lineWidth = 2; if (i === 3) { for (const d of [-4, 0, 4]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d, y - 9); c.stroke(); } return; } c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 12); c.stroke(); if (i) flower(x, y - 15, 6.500, ["", "#ff9fc0", "#fff"][i]); else { c.fillStyle = "#ff7f9f"; c.beginPath(); c.moveTo(x - 5, y - 20); c.lineTo(x - 2, y - 16); c.lineTo(x, y - 21); c.lineTo(x + 2, y - 16); c.lineTo(x + 5, y - 20); c.quadraticCurveTo(x + 6, y - 10, x, y - 10); c.quadraticCurveTo(x - 6, y - 10, x - 5, y - 20); c.fill(); } }
    else if (stage === 1) { if (i < 2) { oval(x, y - 6, 8, 7, i ? "#c0adf7" : "#fff"); oval(x - 2, y - 8, 3, 2, "#ffffffc0"); } else if (i === 2) { box(x - 1.500, y - 16, 3, 16, 1, "#fff"); oval(x, y - 19, 6, 6, "#ff8fb4"); oval(x - 2, y - 21, 2, 1.500, "#fff"); } else Play.heart(c, x, y - 8, .4, "#fff"); }
    else if (stage === 2) { if (i < 2) flower(x, y - 7, 7, i ? "#ff8fae" : "#ffb84f", "#fff3c0"); else if (i === 2) { box(x - 5, y - 13, 10, 13, 3, "#fff2c0", "#e08a3c", 1.500); oval(x, y - 7, 2, 3, "#ff8f4f"); } }
    else if (i < 3) Play.spark(c, x, y - 8, .42, ["#ffe58a", "#ffc2e2", "#c9e8ff"][i]);
  }
  function ground(st) {
    for (const s of w.solid) {
      const x = s.x0 - cam, a = s.x1 - s.x0; if (x > VW + 10 || x + a < -10) continue;
      const x0 = Math.max(-20, x), x1 = Math.min(VW + 20, x + a), h = VH - s.top + 10;
      for (let k = Math.ceil((x0 + cam + 12) / 58); k * 58 - cam < x1 - 12; k++) deco(k, k * 58 - cam, s.top + 1);
      box(x0, s.top, x1 - x0, h, 14, st.soil); c.save(); c.beginPath(); c.rect(x0, s.top + 12, x1 - x0, h); c.clip();
      for (let k = Math.floor(x0 + cam) - Math.floor(x0 + cam) % 44; k - cam < x1; k += 44) for (let j = 0; j < 2; j++) Play.heart(c, k - cam + (j % 2 ? 22 : 0), s.top + 36 + j * 24, .3, st.stripe); c.restore();
      c.fillStyle = st.top; c.beginPath(); c.moveTo(x0 + 8, s.top); c.lineTo(x1 - 8, s.top); c.quadraticCurveTo(x1, s.top, x1, s.top + 9); c.lineTo(x1, s.top + 12);
      const from = Math.ceil((x1 + cam) / 22) * 22; for (let k = from; k - cam > x0; k -= 22) { const r = Math.min(x1, k - cam), l = Math.max(x0, k - 22 - cam); if (r > l) c.quadraticCurveTo((r + l) / 2, s.top + 27, l, s.top + 12); }
      c.lineTo(x0, s.top + 9); c.quadraticCurveTo(x0, s.top, x0 + 8, s.top); c.fill(); c.strokeStyle = "#ffffff90"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(x0 + 10, s.top + 5); c.lineTo(x1 - 10, s.top + 5); c.stroke(); c.strokeStyle = st.edge; c.lineWidth = 2.500; c.beginPath(); c.moveTo(x0 + 8, s.top + 1); c.lineTo(x1 - 8, s.top + 1); c.stroke();
    }
    for (const q of w.plat) {
      const a = platAt(q, now - t0), x = a.x - cam; if (x < -90 || x > VW + 90) continue;
      if (q.dx || q.dy) { c.fillStyle = "#fff"; c.strokeStyle = "#bba6f2"; c.lineWidth = 2.5; c.beginPath(); const l = x - q.w / 2, n = 4, d = q.w / n; c.moveTo(l, a.y + 10); c.quadraticCurveTo(l, a.y, l + 10, a.y); c.lineTo(l + q.w - 10, a.y); c.quadraticCurveTo(l + q.w, a.y, l + q.w, a.y + 10); for (let i = n; i > 0; i--) c.quadraticCurveTo(l + (i - .5) * d, a.y + 32, l + (i - 1) * d, a.y + 12); c.closePath(); c.fill(); c.stroke(); for (const e of [-9, 9]) oval(x + e, a.y + 10, 2, 2.600, INK); oval(x - 15, a.y + 14, 3.500, 2, "#ffb3c9"); oval(x + 15, a.y + 14, 3.500, 2, "#ffb3c9"); c.strokeStyle = INK; c.lineWidth = 1.500; c.beginPath(); c.arc(x, a.y + 11, 3, .3, 2.800); c.stroke(); }
      else { // 딸기 크림 케이크 발판
        const l = x - q.w / 2; box(l + 3, a.y + 4, q.w - 6, 19, 7, "#ffe2b0", "#c98a5a", 2.2); c.fillStyle = "#ff9fc0"; c.fillRect(l + 5, a.y + 14, q.w - 10, 3); c.fillStyle = "#fff"; c.strokeStyle = "#e79ab5"; c.lineWidth = 2; c.beginPath(); c.moveTo(l, a.y + 7); c.quadraticCurveTo(l, a.y, l + 8, a.y); c.lineTo(l + q.w - 8, a.y); c.quadraticCurveTo(l + q.w, a.y, l + q.w, a.y + 7); const n = Math.round(q.w / 18), d = q.w / n; for (let i = n; i > 0; i--) c.quadraticCurveTo(l + (i - .5) * d, a.y + (i % 2 ? 19 : 14), l + (i - 1) * d, a.y + 7); c.closePath(); c.fill(); c.stroke();
      }
    }
  }
  // 반짝이는 큰 눈, 볼 터치, 작은 입. mood : sad 울먹, angry 뾰로통, sleepy 졸림, wow 허둥지둥
  function face(y, mood, s = 1, blink = false) {
    c.lineCap = "round"; c.strokeStyle = "#4a3142"; c.lineWidth = 1.9;
    for (const d of [-1, 1]) {
      const x = d * 7.200 * s; oval(d * 12.500 * s, y + 5.500 * s, 3.400 * s, 2.100 * s, "#ff8fae90");
      if (mood === "sleepy" || blink) { c.beginPath(); c.arc(x, y - 1, 3.300 * s, .35, 2.800); c.stroke(); }
      else { oval(x, y, 3.700 * s, 4.700 * s, "#4a3142"); oval(x - 1.100 * s, y - 1.700 * s, 1.500 * s, 1.800 * s, "#fff"); oval(x + 1.200 * s, y + 1.800 * s, .8 * s, .9 * s, "#fff"); }
      if (mood === "angry") { c.beginPath(); c.moveTo(x - d * 3.500, y - 5.500 * s); c.lineTo(x + d * 3.500, y - 8 * s); c.stroke(); } if (mood === "sad") { c.beginPath(); c.moveTo(x - d * 2.500, y - 8.500 * s); c.lineTo(x + d * 3.500, y - 6.500 * s); c.stroke(); }
    }
    c.beginPath(); if (mood === "wow") { oval(0, y + 6.500 * s, 2.300 * s, 2.900 * s, "#4a3142"); return; } if (mood === "sleepy") c.arc(0, y + 5 * s, 2 * s, 0, 7); else c.arc(0, y + 8.500 * s, 2.600 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  }
  // 몬스터 한 마리. (x, y)는 발 아래 가운데, k는 움직임을 어긋나게 하는 수, dir은 보는 쪽
  const DRAW = {
    worry(k) { const q = Math.sin(now * 7 + k) * .06; for (const d of [-1, 1]) { oval(d * 8, -3, 6.500, 4.200, INK); oval(d * 8, -3.500, 4.800, 2.800, "#9f8ae0"); } c.scale(1 + q, 1 - q); shape("M-20-10C-25-28-11-33-3-38-1-41 0-45 4-47 6-44 4-40 7-37 16-32 25-26 20-10 14 0-14 0-20-10z", "#c9b8fb"); oval(-9, -29, 4.500, 3, "#ffffffa0", -.6); face(-19, "sad"); c.strokeStyle = "#8fd3ff"; c.lineWidth = 3; c.beginPath(); c.moveTo(17, -34); c.lineTo(18, -30); c.stroke(); },
    snail(k, f) {
      const hid = f?.hp === 1; if (!hid) { shape("M-22-2C-26-20-14-24-10-14L16-12C24-12 24-2 20-1z", "#ffe9a8"); for (const d of [-22, -13]) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(d + 4, -18); c.lineTo(d + 1, -28); c.stroke(); oval(d + 1, -29, 2.600, 2.600, INK); } c.save(); c.translate(-15, 0); face(-12, "sleepy", .62); c.restore(); }
      c.save(); c.translate(hid ? 0 : 6, -20); if (hid) c.rotate(Math.sin(now * 20) * .1); shape("M-17 4C-20-16 16-22 18 2 18 18-15 20-17 4z", "#ff9fc4"); c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); for (let a = 0; a < 11; a += .4) c.lineTo(Math.cos(a) * (12 - a), Math.sin(a) * (12 - a) + 1); c.stroke(); c.restore(); oval(hid ? 0 : 6, -39, 4, 4, "#ff5f7f"); if (hid) oval(0, -2, 15, 3, "#ffe9a8");
    },
    jelly(k, f, a) { const up = a ? Math.min(1, (f.y - a.y) / 44) : .4, q = .14 * (.35 - up); c.scale(1 + q, 1 - q); shape("M-19-2C-23-18-15-31 0-31S23-18 19-2C13 2-13 2-19-2z", "#a8ecd2"); shape("M-17-20C-13-34 13-34 17-20 12-15 9-22 4-17 0-13-5-22-9-17-12-14-15-16-17-20z", "#fff", INK, 1.800); oval(0, -36, 5, 5, "#ff5f7f"); c.strokeStyle = INK; c.lineWidth = 1.800; c.beginPath(); c.arc(0, -36, 5, 0, 7); c.moveTo(0, -41); c.quadraticCurveTo(2, -46, 6, -46); c.stroke(); face(-10.500, "wow", .88); },
    cloud(k) { const q = Math.sin(now * 9 + k) * .3; for (const d of [-1, 1]) { c.save(); c.translate(d * 19, -20); c.scale(d, 1); c.rotate(-.35 + q); shape("M0 0C5-13 18-13 17-5 21 1 11 7 0 4z", "#fff", INK, 1.900); c.restore(); } shape("M-17-4C-26-5-25-19-16-20-15-32 0-36 6-29 16-32 24-23 19-16 25-9 18-2 11-4 5 1-10 1-17-4z", "#bfe0ff"); oval(-8, -25, 5, 2.600, "#ffffffb0", -.4); face(-15, "sleepy", .95); const z = now * .7 % 1; c.globalAlpha *= 1 - z; text("z", 20 + z * 9, -34 - z * 14, 10 + z * 5, "#6f8fd0"); },
    clock(k, f, a, dir) { const q = Math.sin(now * 26 + k); for (const d of [-1, 1]) { const u = Math.sin(now * 18 + d * 1.570); oval(d * 6 + u * 5, -3 - Math.max(0, u) * 3, 6, 4, INK); } c.translate(0, -22); c.rotate(q * .07 + (dir || 1) * .1); for (const d of [-1, 1]) { c.save(); c.translate(d * 11, -16); c.rotate(d * .6); shape("M-7 2A7 7 0 0 1 7 2z", "#ffd45e", INK, 2); c.restore(); } oval(0, 0, 19.500, 19.500, INK); oval(0, 0, 17.300, 17.300, "#ff86a8"); oval(0, 0, 13.800, 13.800, "#fffaf0"); face(-1, "wow", .74); c.strokeStyle = "#ff5f7f"; c.lineWidth = 2; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 23, -14 + q); c.lineTo(d * 28, -18 + q); } c.stroke(); },
    ghost(k) { c.translate(0, -2); const q = Math.sin(now * 5 + k) * 1.600; c.globalAlpha *= .92; shape(`M-16-2V-22C-16-40 16-40 16-22V-2L${10 + Math.round(q)}-7 5 0 0-6-5 0-10-7z`, "#fff"); c.strokeStyle = "#bcd6ff"; c.lineWidth = 1.700; c.beginPath(); for (const y of [-31, -12]) { c.moveTo(-8, y); c.lineTo(8, y); } c.stroke(); face(-21, "sad", .88); ribbon(9, -36, .5, "#b9a5f3"); },
    burr(k, f, a) { c.translate(0, -18); c.save(); c.rotate(a ? (a.x - f.x) / 18 : 0); const d = PATH.burr ||= (() => { let s = ""; for (let i = 0; i < 28; i++) { const r = i % 2 ? 15 : 22, t = i / 28 * 6.283; s += `${i ? "L" : "M"}${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; } return new Path2D(s + "z"); })(); c.lineJoin = "round"; c.fillStyle = "#b8875c"; c.fill(d); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(d); c.restore(); oval(0, 1, 12.500, 11.500, "#ffe2bd"); face(-1, "angry", .76); }
  };
  function monster(kind, x, y, k = 0, f = null, a = null, dir = 1) { c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; if (kind !== "ghost" && kind !== "cloud") oval(0, f ? f.y - y : 0, 17, 3.500, "#5b3a5528"); DRAW[kind](k, f, a, dir); c.restore(); }

  function things() {
    const seen = o => o.x > cam - 50 && o.x < cam + VW + 50; c.lineJoin = c.lineCap = "round";
    for (const j of w.spring) if (seen(j)) { const x = j.x - cam, q = Math.max(0, 1 - (now - j.at) * 4), h = 26 - q * 11; box(x - 24, j.y - h * .42, 48, h * .42, 7, "#ff9dbf", INK); box(x - 21, j.y - h * .62, 42, h * .26, 4, "#fff", INK, 1.800); box(x - 24, j.y - h, 48, h * .44, 9, "#ffb3cd", INK); oval(x - 10, j.y - h * .84, 8, 2, "#ffffffb0"); c.strokeStyle = "#ff6f9f"; c.lineWidth = 3; const u = Math.sin(now * 5) * 3; c.beginPath(); c.moveTo(x - 7, j.y - h - 12 + u); c.lineTo(x, j.y - h - 19 + u); c.lineTo(x + 7, j.y - h - 12 + u); c.stroke(); }
    for (const n of w.pencil) if (seen(n)) { c.save(); c.translate(n.x - cam, n.y); shape("M-10 0V-19L0-40 10-19V0z", "#ffe8cb"); c.fillStyle = "#ff8fb0"; c.fillRect(-8.900, -18, 17.800, 18); c.fillStyle = "#ffb8cd"; c.fillRect(-3, -18, 6, 18); shape("M-10-19Q-6-14-3-19 0-14 3-19 6-14 10-19", "", INK, 1.800); shape("M0-40L4-31Q0-29-4-31z", INK); c.restore(); }
    for (const h of w.heart) if (seen(h)) { const y = h.y + Math.sin(now * 4 + h.x * .02) * 3, q = 1 + Math.sin(now * 6 + h.x) * .05, x = h.x - cam; Play.heart(c, x, y + 1.500, .86 * q, "#d9487b50"); Play.heart(c, x, y, .84 * q, "#fff"); Play.heart(c, x, y, .64 * q, "#ff6f9f"); oval(x - 5, y - 5, 2.800, 2, "#ffffffe0", -.5); }
    for (const l of w.letter) if (seen(l)) { const x = l.x - cam, y = l.y + Math.sin(now * 3 + l.k) * 4; c.save(); c.translate(x, y); c.rotate(now * .6); Play.spark(c, 0, 0, 1.95 + Math.sin(now * 5) * .12, "#fff3a8c0"); c.rotate(.785); Play.spark(c, 0, 0, 1.500, "#ffd0e4c0"); c.restore(); Play.heart(c, x, y + 1, 1.62, "#fff"); Play.heart(c, x, y + 1, 1.38, "#ffc93c"); text(l.c, x, y - 1, 18, "#7a3a12", ""); }
    for (const o of w.gift) if (seen(o)) { const x = o.x - cam, y = o.y + Math.sin(now * 2.4) * 5; oval(x, y - 26, 16, 18, "#c4b0fa"); c.strokeStyle = INK; c.lineWidth = 1.800; c.stroke(); oval(x - 5, y - 32, 4, 5, "#ffffffa0", .4); c.beginPath(); c.moveTo(x, y - 8); c.quadraticCurveTo(x + 4, y - 4, x, y); c.stroke(); box(x - 15, y, 30, 23, 6, "#ff9dbf", INK, 2); c.fillStyle = "#fff"; c.fillRect(x - 3, y + 1, 6, 21); ribbon(x, y + 1, .72, "#ffe27a"); }
    for (const f of w.foe) { const a = foeAt(f, now - t0), x = a.x - cam; if (x < -60 || x > VW + 60) continue; monster(f.kind, x, a.y, f.ph + f.x, f, a, foeAt(f, now - t0 + .03).x > a.x ? 1 : -1); }
    // 꿈의 문
    if (w.gate < cam + VW + 90) {
      const x = w.gate - cam, y = G; ["#ff9dbf", "#ffc98a", "#ffe98a", "#a6e0b8", "#a9d4ff", "#c4aef5"].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 60 + i * 6, y); c.lineTo(x - 60 + i * 6, y - 74); c.arc(x, y - 74, 60 - i * 6, Math.PI, 0); c.lineTo(x + 60 - i * 6, y); c.stroke(); });
      const glow = c.createLinearGradient(0, y - 100, 0, y); glow.addColorStop(0, "#fffbe0"); glow.addColorStop(1, "#ffffff80"); c.fillStyle = glow; c.beginPath(); c.moveTo(x - 27, y); c.lineTo(x - 27, y - 74); c.arc(x, y - 74, 27, Math.PI, 0); c.lineTo(x + 27, y); c.fill();
      ribbon(x, y - 136, 1.500, "#ff7fa8"); box(x - 46, y - 184, 92, 30, 15, "#fff", "#ff8fb4", 3); text("꿈의 문", x, y - 168, 17, "#98275a", ""); for (let i = 0; i < 5; i++) { flower(x - 70 + i * 4, y - 12 - i * 19, 8, i % 2 ? "#fff" : "#ffb3cd"); flower(x + 70 - i * 4, y - 12 - i * 19, 8, i % 2 ? "#ffb3cd" : "#fff"); } Play.spark(c, x - 66, y - 146, .7 + Math.sin(now * 4) * .15, "#ffd451"); Play.spark(c, x + 68, y - 126, .7 - Math.sin(now * 4) * .15, "#ffd451");
    }
  }

  function yeojin() {
    const run = p.ground && Math.abs(p.vx) > 25, hurt = p.hurt > now || mode === "over", cheer = mode === "clear" && p.ground && !run;
    const face = mode === "over" ? "dizzy" : hurt ? "wow" : cheer || p.bow > 0 ? "laugh" : !p.ground && p.vy < 0 ? "laugh" : lives === 1 && run ? "smile" : run ? (now % 5 < .5 ? "wink" : "smile") : "calm";
    const top = homeTop(p.x), x = p.x - cam; if (!p.ground && w.solid.some(s => p.x > s.x0 && p.x < s.x1) && p.y < top) oval(x, top + 2, Math.max(7, 17 - (top - p.y) * .06), 3.500, "#5b3a5530");
    Yeojin.draw(c, { x, y: p.y, dir: p.dir, pose: hurt ? "hurt" : cheer ? "cheer" : !p.ground ? (p.vy < 60 ? "jump" : "fall") : run ? "run" : "idle", phase: p.run / 74, t: now, face });
    if (p.bow > 0) ribbon(x - p.dir * 8, p.y - 90 + (run ? Math.sin(p.run / 74 * 12.560) * 2 : 0), 1, `hsl(${now * 260 % 360} 90% 72%)`, "#fff");
  }

  function paint() {
    raf = 0; if (!w || !cv?.isConnected) return;
    const st = w.st; c.setTransform(ratio, 0, 0, ratio, 0, off * ratio);
    back(st); ground(st); things();
    if (p.bow > 0) for (let i = 0; i < 5; i++) { c.globalAlpha = .5; box(p.x - cam - (p.dir > 0 ? 74 : -14), p.y - 44 + i * 7 + Math.sin(now * 14 + i) * 2, 60, 6, 3, ["#ff8fb4", "#ffd451", "#8fd6b0", "#8fc8ff", "#b9a5f3"][i]); } c.globalAlpha = 1;
    if (p.magnet > 0) { c.strokeStyle = `rgba(255,111,159,${.35 + Math.sin(now * 8) * .15})`; c.lineWidth = 3; c.setLineDash([8, 9]); c.lineDashOffset = -now * 40; c.beginPath(); c.arc(p.x - cam, p.y - 30, 56, 0, 7); c.stroke(); c.setLineDash([]); }
    if (!(p.safe > now && Math.floor(now * 12) % 2 && mode === "run")) yeojin();
    if (p.bubble > now) { const x = p.x - cam, y = p.y - 45; oval(x, y, 54, 54, "#d9f3ff70"); c.strokeStyle = "#ffffffe0"; c.lineWidth = 3; c.stroke(); oval(x - 24, y - 26, 10, 6, "#ffffffd0", -.7); }
    const left = p.bow > 0 ? p.bow / 6 : p.magnet / 10; if (left > 0) { box(p.x - cam - 24, p.y - 110, 48, 7, 3.5, "#ffffffd0"); box(p.x - cam - 24, p.y - 110, Math.max(4, 48 * left), 7, 3.5, "#ff6f9f"); }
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
  // 처음 화면의 몬스터 소개 : 놀이와 같은 그림을 그림
  function zoo() { const list = document.querySelectorAll("[data-foe]"), old = c, was = now; list.forEach(e => { c = e.getContext("2d"); now = performance.now() / 1000; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 75, 65); c.setTransform(2, 0, 0, 2, 0, 0); monster(e.dataset.foe, 37.5, 58, 0); }); c = old; now = was; }
  setInterval(() => { if (!game?.live && !document.hidden) zoo(); }, 60);
  Play.game({
    key: "run", tag: TOUCH ? "아래 큰 단추로 달리고 점프! 두 번 누르면 2단 점프" : "← → 달리기, 스페이스 점프! 두 번 누르면 2단 점프", line: "달리고 뛰어서 꿈의 문을 열어 줘!", face: "power", seconds: SECONDS, left: "점수",
    how: "네 길을 지나 꿈의 문까지 가면 끝까지 달린 거예요. 첫 길은 쉽고 갈수록 어려워져요. 하트 세 개를 다 잃거나 4분이 지나면 끝나요. 시작하면 음악이 나와요.",
    extra: `<ul class="steps"><li><b>하트와 꿈 글자 모으기</b>끊기지 않고 모으면 점수가 3배까지 올라요. 글자 다섯 개를 모으면 +500점!</li><li><b>몬스터는 위에서 콩!</b>땅에 닿지 않고 이어 밟으면 점수가 더 커져요. 풍선 선물에는 좋은 것이 들어 있어요.</li><li><b>뾰족한 것과 구덩이 조심</b>닿거나 빠지면 하트를 잃어요. 길 하나를 통과하면 하트가 하나 돌아와요.</li></ul><section class="box"><h2 class="t">길에서 만나는 몬스터</h2><ul class="zoo">${Object.entries(FOES).map(([k, f]) => `<li><canvas data-foe="${k}" width="150" height="130" aria-hidden="true"></canvas><b>${f.name}</b><small>${f.tip}</small></li>`).join("")}</ul></section>`,
    rank: { title: "달려라 여진 순위표", hall: "run-hall.html", point: r => `${num(r.score)}점`, small: r => `꿈 글자 ${r.extra}/20`, mine: r => `${num(r.score)}점`, better: (a, b) => a.score > b.score || (a.score === b.score && a.extra > b.extra) },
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
        word: clear ? (letters === 20 ? "꿈 글자를 모두 모아 꿈의 문을 활짝 열었어요!" : "꿈의 문에 도착했어요. 끝까지 달린 여진이, 멋져요!") : over ? "넘어져도 괜찮아요. 다시 달리면 더 멀리 갈 수 있어요." : "열심히 달렸어요. 다음에는 꿈의 문까지 가 봐요!",
        sum: [["꿈 글자", `${letters}/20`], ["없앤 몬스터", `${foes}개`], ["최대 콤보", best]], more: `<p class="more">${more}</p>`,
        put: score ? { score: Math.min(90000, score), extra: letters } : null, why: "점수를 얻으면 순위표에 등록할 수 있어요."
      };
    }
  });
}
