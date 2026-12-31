// 인생 여행 주사위의 결과 카드 : 용기, 실력, 우정, 여유 점수로 1080×1620 그림을 그립니다. mini.js와 play.js 다음에 불러옵니다.
// 가장 높은 점수가 풍경, 색, 여진이의 모습을 정하고, 점수가 높을수록 보석이 커지고 하늘에 별과 하트가 늘어납니다.
(() => {
  "use strict";
  const W = 1080, H = 1620, STATS = ["용기", "실력", "우정", "여유"], TAU = Math.PI * 2;
  const GEM = [["#ffb36b", "#f0503c"], ["#ffe27a", "#f0a000"], ["#ff9fc6", "#e23d84"], ["#9be8c4", "#1fa27c"]]; // 점수 보석의 밝은 색과 진한 색
  // sky 하늘 네 색, hill 언덕 세 색, main 제목 색, pose 여진이, title 칭호, say 풀이
  const LOOK = [
    { place: "해 뜨는 모험의 산", sky: ["#ff8f8a", "#ffb48c", "#ffd9a0", "#fff1d6"], hill: ["#f79a86", "#ee7a78", "#c9566d"], main: "#c22f45", pose: "power", title: "도전하는 개척자", say: "낯선 길 앞에서도 한 걸음 먼저 내딛는 여행자예요." },
    { place: "별이 쏟아지는 도시", sky: ["#4a3f9c", "#7a62c9", "#c08fe0", "#ffd3ea"], hill: ["#8f78d6", "#6a57bb", "#463a93"], main: "#4b3aa8", pose: "star", title: "실력파 전문가", say: "차근차근 갈고닦은 힘으로 스스로 빛나는 여행자예요." },
    { place: "무지개 꽃 정원", sky: ["#ff9cc4", "#ffbddb", "#ffdcec", "#fff3f8"], hill: ["#ffb0cf", "#8fd3a4", "#5bb58a"], main: "#c02a72", pose: "heart", title: "모두의 동반자", say: "곁에 있는 사람과 함께 걸을 때 더 행복한 여행자예요." },
    { place: "바람 부는 쉼의 바다", sky: ["#6fc8e8", "#9fe0ea", "#d2f3e8", "#fff8e0"], hill: ["#a5e3d2", "#5cc3ba", "#2f97a6"], main: "#0f7482", pose: "happy", title: "행복한 균형가", say: "서두르지 않고 나만의 빠르기로 풍경을 즐기는 여행자예요." },
    { place: "무지갯빛 꿈의 나라", sky: ["#b79cf5", "#ffb3d4", "#ffdca8", "#e2fbe9"], hill: ["#c9b1f7", "#f79fc4", "#8b7be0"], main: "#7a3fb5", pose: "cheer", title: "골고루 빛나는 여행자", say: "네 가지 마음을 고르게 담은 여행자예요." }
  ];
  const ALSO = ["두근두근 용기", "반짝이는 실력", "따뜻한 우정", "느긋한 여유"];
  // 점수를 풀이함. 가장 높은 것이 셋 이상 같으면 '골고루'
  function read(s) {
    const max = Math.max(...s), tops = s.map((v, i) => i).filter(i => s[i] === max), order = [0, 1, 2, 3].sort((a, b) => s[b] - s[a] || a - b), even = tops.length > 2;
    const look = LOOK[even ? 4 : order[0]], second = order[1];
    return { max, order, even, look, title: look.title, say: look.say, also: even ? "어느 하나 치우치지 않은 마음이 가장 큰 보물이에요." : s[second] > 0 ? `${ALSO[second]}도 늘 함께해요.` : "다음 여행에서는 또 어떤 마음을 담게 될까요?" };
  }

  const star = (c, x, y, r, n = 5, k = .46, turn = 0) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + turn + i * Math.PI / n, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  const glow = (c, x, y, r, color, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color + "00"); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  const down = (c, y0, y1, colors) => { const g = c.createLinearGradient(0, y0, 0, y1); colors.forEach((x, i) => g.addColorStop(i / (colors.length - 1), x)); return g; };
  function cloud(c, x, y, s, a = .9) { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.fillStyle = down(c, -50, 40, ["#ffffff", "#ffffffcc"]); c.beginPath(); [[-70, 8, 34], [-30, -14, 46], [24, -24, 54], [72, 4, 38]].forEach(([a, b, r]) => { c.moveTo(a + r, b); c.arc(a, b, r, 0, TAU); }); c.rect(-72, 4, 146, 38); c.fill(); c.restore(); }
  function flower(c, x, y, r, color, mid = "#ffd451") { c.fillStyle = color; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; c.beginPath(); c.arc(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .5, 0, TAU); c.fill(); } c.fillStyle = mid; c.beginPath(); c.arc(x, y, r * .36, 0, TAU); c.fill(); }
  function hills(c, look) {
    [[760, 60, 150, 0], [830, 46, 210, 1.7], [905, 34, 260, 3.1]].forEach(([y, up, wide, off], i) => { c.fillStyle = down(c, y - 60, H, [look.hill[i], look.hill[Math.min(2, i + 1)]]); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 12) c.lineTo(x, y + Math.sin(x / wide + off) * up); c.lineTo(W, H); c.fill(); });
  }
  // 꿈의 도시 : 뾰족지붕 성
  function castle(c, x, y, s, wall, roof) {
    c.save(); c.translate(x, y); c.scale(s, s);
    [[-120, 150, 52], [120, 150, 52], [-62, 215, 58], [62, 215, 58], [0, 290, 70]].forEach(([a, h, w]) => {
      c.fillStyle = wall; c.fillRect(a - w / 2, -h, w, h); c.fillStyle = roof; c.beginPath(); c.moveTo(a - w / 2 - 9, -h); c.lineTo(a, -h - w * 1.25); c.lineTo(a + w / 2 + 9, -h); c.fill();
      c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(a, -h + 38, 9, Math.PI, 0); c.rect(a - 9, -h + 38, 18, 18); c.fill();
      c.fillStyle = "#ffd451"; star(c, a, -h - w * 1.25 - 8, 11); c.fill();
    });
    c.restore();
  }
  // 풍경 : 0 산과 해, 1 밤하늘 도시, 2 무지개 정원, 3 바다, 4 모두
  function scene(c, n, look) {
    if (n === 0 || n === 4) { glow(c, 540, 560, 620, "#fff6c9", .95); c.save(); c.translate(540, 560); c.fillStyle = "#ffffff"; for (let i = 0; i < 24; i++) { c.rotate(TAU / 24); c.globalAlpha = i % 2 ? .13 : .22; c.beginPath(); c.moveTo(0, 0); c.lineTo(-52, -1100); c.lineTo(52, -1100); c.fill(); } c.restore(); }
    if (n === 1) { glow(c, 540, 560, 560, "#ffe9ff", .7); glow(c, 880, 215, 170, "#fff6c9", .9); c.fillStyle = "#fff3b8"; c.beginPath(); c.arc(880, 215, 62, 0, TAU); c.fill(); c.fillStyle = "#6a56bd"; c.beginPath(); c.arc(908, 196, 54, 0, TAU); c.fill(); c.lineCap = "round"; [[150, 330, 150], [330, 180, 110], [700, 150, 90]].forEach(([x, y, l]) => { const g = c.createLinearGradient(x, y, x + l, y - l * .5); g.addColorStop(0, "#fff"); g.addColorStop(1, "#ffffff00"); c.strokeStyle = g; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y - l * .5); c.stroke(); c.fillStyle = "#fff"; star(c, x, y, 15); c.fill(); }); }
    if (n === 2 || n === 4) { c.save(); c.globalAlpha = n === 4 ? .6 : .8; c.lineWidth = 27; ["#ff8fae", "#ffbd7a", "#ffe98a", "#a5e6b4", "#9fd0ff", "#c7b0ff"].forEach((x, i) => { c.strokeStyle = x; c.beginPath(); c.arc(540, 800, 510 - i * 27, Math.PI, 0); c.stroke(); }); c.restore(); glow(c, 540, 560, 420, "#ffffff", .85); }
    if (n === 3) { glow(c, 540, 560, 520, "#ffffff", .85); glow(c, 850, 250, 240, "#fff3b0", 1); c.fillStyle = "#fff0a6"; c.beginPath(); c.arc(850, 250, 70, 0, TAU); c.fill(); }
    [[150, 640, 1.15], [945, 620, 1], [85, 250, .7], [990, 400, .72]].forEach(a => cloud(c, ...a, n === 1 ? .5 : .88));
    if (n === 0) [[170, 260, "#e98a86"], [900, 300, "#e47f80"], [420, 180, "#f3a596"]].forEach(([x, h, col]) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - h, 800); c.lineTo(x, 800 - h); c.lineTo(x + h, 800); c.fill(); c.fillStyle = "#fff8f0"; c.beginPath(); c.moveTo(x, 800 - h); c.lineTo(x - h * .28, 800 - h * .72); c.lineTo(x - h * .1, 800 - h * .78); c.lineTo(x, 800 - h * .68); c.lineTo(x + h * .12, 800 - h * .78); c.lineTo(x + h * .28, 800 - h * .72); c.fill(); });
    const wall = ["#fff0e0", "#e3d8ff", "#fff4fa", "#f4fffb", "#fff6ff"][n], roof = ["#e8604f", "#8a6fe0", "#ff7fb0", "#3fb3b5", "#b07ae8"][n];
    castle(c, 205, 815, .92, wall, roof); castle(c, 880, 815, .92, wall, roof);
    hills(c, look);
    if (n === 3) { c.strokeStyle = "#ffffffa0"; c.lineWidth = 6; c.lineCap = "round"; for (let i = 0; i < 12; i++) { const x = 60 + i * 173 % 980, y = 860 + i * 37 % 90; c.beginPath(); c.arc(x, y, 22, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
    const petal = [["#ffd451", "#fff"], ["#d9c8ff", "#fff3b8"], ["#ff7fb0", "#fff", "#ffd451", "#c9a8ff"], ["#fff", "#ffe08a"], ["#ff9cc4", "#ffd451", "#a5e6b4", "#c7b0ff"]][n];
    for (let i = 0; i < 34; i++) flower(c, 20 + i * 211 % 1050, 850 + i * 53 % 95, 13 + i * 7 % 12, petal[i % petal.length], i % 2 ? "#ffb52e" : "#ffe27a");
  }
  // 점수 보석. i 용기 불꽃, 실력 별, 우정 하트, 여유 잎
  function mark(c, i, x, y, r, color) {
    c.save(); c.translate(x, y); c.scale(r / 50, r / 50); c.fillStyle = color; c.beginPath();
    if (i === 0) { c.moveTo(4, -52); c.bezierCurveTo(10, -28, 40, -14, 34, 18); c.bezierCurveTo(30, 42, 10, 48, 0, 48); c.bezierCurveTo(-20, 48, -38, 34, -34, 8); c.bezierCurveTo(-32, -6, -24, -12, -20, -22); c.bezierCurveTo(-12, -14, -10, -8, -9, -2); c.bezierCurveTo(4, -14, 8, -30, 4, -52); }
    if (i === 1) star(c, 0, 4, 52, 5, .5);
    if (i === 2) { c.moveTo(0, 44); c.bezierCurveTo(-62, 2, -54, -42, -25, -42); c.bezierCurveTo(-10, -42, 0, -30, 0, -20); c.bezierCurveTo(0, -30, 10, -42, 25, -42); c.bezierCurveTo(54, -42, 62, 2, 0, 44); }
    if (i === 3) { c.moveTo(-38, 40); c.bezierCurveTo(-52, -18, -8, -52, 44, -44); c.bezierCurveTo(50, 10, 16, 48, -26, 30); c.lineTo(-38, 40); }
    c.fill(); if (i === 3) { c.strokeStyle = "#ffffff90"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(-30, 32); c.quadraticCurveTo(-4, -2, 26, -24); c.stroke(); } c.restore();
  }
  function jewel(c, i, x, y, r, text, n, first) {
    const [a, b] = GEM[i]; glow(c, x, y, r * 1.75, "#ffffff", .8);
    if (first) { c.fillStyle = "#ffd451"; star(c, x, y, r * 1.32, 16, .86); c.fill(); }
    c.save(); c.shadowColor = "#4a1a3150"; c.shadowBlur = 20; c.shadowOffsetY = 9; c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, r + 9, 0, TAU); c.fill(); c.restore();
    const g = c.createRadialGradient(x - r * .35, y - r * .45, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = "#ffffff45"; c.beginPath(); c.ellipse(x - r * .25, y - r * .55, r * .5, r * .24, -.45, 0, TAU); c.fill();
    mark(c, i, x, y - r * .27, r * .4, "#fff"); text(`${STATS[i]} ${n}`, x, y + r * .56, Math.round(r * .4), 800, "#fff", r * 1.7);
  }
  function sparkle(c, look, s, n) {
    const many = 22 + Math.min(50, s.reduce((a, b) => a + b, 0) * 2), kinds = [0, 1, 2, 3].filter(i => s[i] > 0);
    for (let i = 0; i < many; i++) { // 점수가 많을수록 더 반짝임
      const x = 40 + i * 389 % 1000, y = 70 + i * 257 % 690, r = 7 + i * 5 % 13; if (Math.hypot(x - 540, y - 560) < 275) continue;
      c.save(); c.globalAlpha = .85; if (i % 3 === 0 && kinds.length) mark(c, kinds[i % kinds.length], x, y, r, i % 2 ? "#fff" : GEM[kinds[i % kinds.length]][0]); else Play.spark(c, x, y, r / 11, i % 4 ? "#ffffff" : n === 1 ? "#ffe27a" : "#ffd451"); c.restore();
    }
  }
  // t : { s 네 점수, name, nick, picks 고른 길 }
  async function draw(t) {
    const r = read(t.s), { look } = r, n = LOOK.indexOf(look), who = t.nick ? `${t.nick}님` : t.name, day = new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
    // 가장 높은 점수를 올려 준 선택을 보여 줌
    const best = [...(t.picks || [])].sort((a, b) => b[1][r.order[0]] - a[1][r.order[0]])[0], memo = best ? `기억에 남는 선택 : ${best[0]}` : "모든 순간이 나의 여행이었어요";
    const [img] = await Promise.all([Play.picture(`${Play.IMG}${look.pose}.webp`), Play.fonts(JSON.stringify([who, r, LOOK, STATS, ALSO, memo, day, "의 여행 카드 인생 주사위 꿈의 도시 도착 두부쌤 진로 플랫폼 0123456789"]))]);
    const { cv, c, text, wrap, box } = Play.paper(H, look.sky);
    c.fillStyle = down(c, 0, 900, look.sky); c.fillRect(0, 0, W, H);
    scene(c, n, look); sparkle(c, look, t.s, n);
    // 여진이 둥근 창
    c.save(); c.shadowColor = "#4a1a3155"; c.shadowBlur = 34; c.shadowOffsetY = 12; c.fillStyle = "#ffd451"; star(c, 540, 560, 288, 28, .93); c.fill(); c.restore();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(540, 560, 258, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(540, 560, 244, 0, TAU); c.clip(); c.fillStyle = down(c, 316, 804, [look.sky[1], look.sky[3]]); c.fillRect(290, 310, 500, 500); glow(c, 540, 560, 250, "#ffffff", .75); if (img) Mini.draw(c, img, look.pose, 540, 806, 640); c.restore();
    // 네 보석 : 점수가 높을수록 큼
    [[168, 440], [912, 440], [190, 720], [890, 720]].forEach(([x, y], i) => jewel(c, i, x, y, 72 + 34 * (r.max ? t.s[i] / r.max : 0), text, t.s[i], !r.even && i === r.order[0]));
    // 제목
    box(300, 74, 480, 58, 29, "#ffffffe0"); text("인생 여행 주사위 · 꿈의 도시 도착", 540, 114, 28, 800, look.main, 440);
    const edge = (s, y, size, color) => { c.save(); c.lineJoin = "round"; let q = size; c.font = `800 ${q}px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif`; while (q > 30 && c.measureText(s).width > 880) c.font = `800 ${--q}px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif`; c.textAlign = "center"; c.strokeStyle = "#fff"; c.lineWidth = 20; c.shadowColor = "#4a1a3150"; c.shadowBlur = 16; c.shadowOffsetY = 6; c.strokeText(s, 540, y); c.shadowColor = "transparent"; c.fillStyle = color; c.fillText(s, 540, y); c.restore(); };
    edge(`${who}의 여행 카드`, 226, 76, look.main);
    // 칭호 리본
    c.fillStyle = look.hill[2]; [[150, 1], [930, -1]].forEach(([x, k]) => { c.beginPath(); c.moveTo(x, 856); c.lineTo(x - 72 * k, 856); c.lineTo(x - 40 * k, 904); c.lineTo(x - 72 * k, 952); c.lineTo(x + 50 * k, 952); c.lineTo(x + 50 * k, 856); c.fill(); });
    c.save(); c.shadowColor = "#4a1a3160"; c.shadowBlur = 20; c.shadowOffsetY = 8; box(130, 826, 820, 112, 30, look.main); c.restore(); box(142, 838, 796, 88, 22, "#ffffff00", "#ffffff80"); text(r.title, 540, 902, 60, 800, "#fff", 700);
    [190, 890].forEach(x => { c.fillStyle = "#ffd451"; star(c, x, 882, 24); c.fill(); });
    // 점수판 : 왼쪽 마음 모양, 오른쪽 막대
    c.save(); c.shadowColor = "#4a1a3140"; c.shadowBlur = 26; c.shadowOffsetY = 8; box(70, 980, 940, 540, 48, "#fffffff2"); c.restore();
    const cx = 265, cy = 1170, R = 112, at = (i, k) => { const a = -Math.PI / 2 + i * Math.PI / 2; return [cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k]; };
    [1, .66, .33].forEach((k, j) => { c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(...at(i, k)); c.closePath(); c.fillStyle = j % 2 ? "#fff" : "#f8f1fb"; c.fill(); c.strokeStyle = "#e3d3ea"; c.lineWidth = 3; c.stroke(); });
    c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(...at(i, .1 + .9 * (r.max ? t.s[i] / r.max : 0))); c.closePath(); c.fillStyle = look.main + "66"; c.fill(); c.strokeStyle = look.main; c.lineWidth = 6; c.lineJoin = "round"; c.stroke();
    for (let i = 0; i < 4; i++) { const [x, y] = at(i, 1.26); mark(c, i, x, y, 23, GEM[i][1]); }
    STATS.forEach((name, i) => {
      const y = 1045 + i * 74, w = 330 * (r.max ? t.s[i] / r.max : 0); mark(c, i, 476, y + 14, 21, GEM[i][1]); text(name, 512, y + 27, 36, 800, "#23262f", 90, "left");
      box(600, y - 4, 330, 36, 18, "#f3e9f1"); if (w) { const g = c.createLinearGradient(600, 0, 930, 0); g.addColorStop(0, GEM[i][0]); g.addColorStop(1, GEM[i][1]); box(600, y - 4, Math.max(36, w), 36, 18, g); } text(String(t.s[i]), 962, y + 28, 38, 800, GEM[i][1], 60);
    });
    // 점수판 네 모서리의 꽃다발
    [[80, 984, 1], [1000, 984, -1], [84, 1504, 1], [996, 1504, -1]].forEach(([x, y, k], j) => { const v = j < 2 ? 1 : -1; (j < 2 ? [[0, 0, 38], [60, -8, 25], [-6, 54, 19], [102, -2, 14]] : [[0, 0, 40], [62, -10, 25], [-8, 62, 25], [104, -2, 14], [2, 106, 14]]).forEach(([a, b, q], i) => flower(c, x + a * k, y + b * v, q, [GEM[r.order[0]][0], "#ffffff", GEM[r.order[1]][0], "#ffe08a"][i % 4], i % 4 === 3 ? "#fff" : i % 4 === 1 ? GEM[r.order[0]][1] : "#fff3b8")); });
    c.fillStyle = "#eadcec"; c.fillRect(130, 1338, 820, 3);
    wrap(`${r.say} ${r.also}`, 34, 700, 820).slice(0, 2).forEach((l, i) => text(l, 540, 1390 + i * 46, 34, 700, "#3a3040", 850));
    text(memo, 540, 1490, 29, 700, look.main, 820);
    text(`${look.place}에서 · ${day} · 두부쌤 진로 플랫폼`, 540, 1569, 28, 700, "#fff", 900);
    c.strokeStyle = "#ffffffd9"; c.lineWidth = 8; Play.path(c, 24, 24, W - 48, H - 48, 48); c.stroke();
    return cv;
  }
  window.DiceCard = { draw, read, STATS };
})();
