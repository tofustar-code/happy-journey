// 온몸이 움직이는 여진이 : 얼굴은 '서여진 캐릭터 보드'의 미니 얼굴을 그대로 오려 모은 yeojin.webp, 긴 머리와 몸은 같은 색과 굵은 선으로 여기서 그립니다. 달려라 여진과 진로 팡팡이 함께 씁니다.
// 다리는 발이 지나는 길(RUN)을 정해 두고 무릎을 셈해 굽히므로, 달리는 모습을 고치려면 RUN의 숫자만 바꾸면 됩니다.
window.Yeojin = (() => {
  "use strict";
  const INK = "#221e1f", HAIR = "#3b3837", SHINE = "#6d6262", SKIN = "#ffe5dc", COAT = "#4e4d50", COAT2 = "#434245", SHOE = "#2f2d30";
  const FACES = { smile: 0, wink: 1, calm: 2, laugh: 3, wow: 4, dizzy: 5 };
  const heads = new Image(); heads.src = "yeojin.webp?v=1";
  // 발이 지나는 길 : [앞뒤, 높이, 발목 기울기]. 땅에 닿기 → 몸 아래 → 밀기 → 뒤로 차올리기 → 무릎 앞으로 → 내딛기
  const RUN = [[14, -1, -.35], [1, 0, 0], [-13, -1.5, .55], [-17, -12, 1.15], [-4, -13.5, .75], [11, -9.5, 0]], AT = [0, .17, .35, .51, .67, .84, 1];
  function foot(ph) {
    ph -= Math.floor(ph); let i = 0; while (ph >= AT[i + 1]) i++;
    const u = (ph - AT[i]) / (AT[i + 1] - AT[i]), q = k => RUN[(i + k + 6) % 6], a = q(-1), b = q(0), c = q(1), d = q(2);
    return [0, 1, 2].map(n => .5 * (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u * u * u));
  }
  const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t;
  function limb(c, pts, w, color) { for (const [col, lw] of [[INK, w + 3], [color, w]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.stroke(); } }
  // 두 마디 관절 : 엉덩이 h에서 발목 f까지, 무릎은 앞(+)으로 굽힘
  function knee(h, f, a, b) {
    let dx = f[0] - h[0], dy = f[1] - h[1], d = Math.hypot(dx, dy); const most = a + b - .2; if (d > most) { dx *= most / d; dy *= most / d; d = most; }
    const m = (a * a - b * b + d * d) / (2 * d), k = Math.sqrt(Math.max(0, a * a - m * m)), ux = dx / d, uy = dy / d;
    return [[h[0] + ux * m + uy * k, h[1] + uy * m - ux * k], [h[0] + dx, h[1] + dy]];
  }
  function leg(c, hx, hy, f, dark) {
    const [k, a] = knee([hx, hy], [f[0], f[1] - 4.6], 11, 10.4), s = [mix(k[0], a[0], .34), mix(k[1], a[1], .34)];
    limb(c, [[hx, hy], k, a], 6, dark ? "#f3cfc6" : SKIN); c.strokeStyle = dark ? "#e4e2e6" : "#fff"; c.lineWidth = 6; c.beginPath(); c.moveTo(...s); c.lineTo(...a); c.stroke();
    c.save(); c.translate(a[0], a[1]); c.rotate(f[2]); c.fillStyle = SHOE; c.strokeStyle = INK; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-4.6, -1.8); c.quadraticCurveTo(-5.6, 4.6, -4, 4.6); c.lineTo(8, 4.6); c.quadraticCurveTo(10.4, 2, 6.6, .4); c.quadraticCurveTo(3.4, -.4, 2.8, -2.2); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3.4, 3.7); c.lineTo(7.6, 3.7); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(2.6, .8); c.lineTo(4.6, -.2); c.stroke(); c.restore();
  }
  // 팔 : up 윗팔의 각도(0 아래, + 앞), bend 팔꿈치가 굽은 정도
  function arm(c, x, y, up, bend, dark) {
    const e = [x + Math.sin(up) * 7.6, y + Math.cos(up) * 7.6], t = up + bend, h = [e[0] + Math.sin(t) * 6.6, e[1] + Math.cos(t) * 6.6], w = [e[0] + Math.sin(t) * 5.4, e[1] + Math.cos(t) * 5.4], z = [h[0] + Math.sin(t) * 1.8, h[1] + Math.cos(t) * 1.8];
    c.fillStyle = INK; c.beginPath(); c.arc(...z, 4.5, 0, 7); c.fill(); c.fillStyle = SKIN; c.beginPath(); c.arc(...z, 3, 0, 7); c.fill();
    limb(c, [[x, y], e, w], 6, dark ? COAT2 : COAT); c.strokeStyle = "#fff"; c.lineWidth = 2; c.lineCap = "butt"; const n = [Math.cos(t) * 3.2, -Math.sin(t) * 3.2]; c.beginPath(); c.moveTo(h[0] - n[0], h[1] - n[1]); c.lineTo(h[0] + n[0], h[1] + n[1]); c.stroke(); c.lineCap = "round";
  }
  // o : { x, y 발 아래 가운데, dir 1/-1, pose run|jump|fall|idle|cheer|hurt, phase 달리기 한 바퀴를 1로, t 초, face, size }
  function draw(c, o) {
    const pose = o.pose || "idle", run = pose === "run", air = pose === "jump" || pose === "fall", t = o.t || 0, ph = o.phase || 0, cheer = pose === "cheer", hurt = pose === "hurt";
    // 두 발이 다 뜨는 순간에 몸이 가장 높음
    const hop = run ? -1.7 - 1.9 * Math.cos((ph - .43) * 2 * TAU) : cheer ? -Math.abs(Math.sin(t * 7)) * 5 : 0, breath = run || air ? 0 : Math.sin(t * 3) * .5, lean = run ? .13 : pose === "jump" ? .08 : pose === "fall" ? -.04 : hurt ? -.2 : 0;
    c.save(); c.translate(o.x, o.y); c.scale((o.dir || 1) * (o.size || 1), o.size || 1); c.lineCap = c.lineJoin = "round";
    const fl = run ? foot(ph + .5) : pose === "jump" ? [-11, -7, .9] : pose === "fall" ? [-7, -5, .35] : hurt ? [-6, -4, -.3] : [-4.4, hop, 0], fr = run ? foot(ph) : pose === "jump" ? [9, -10, .15] : pose === "fall" ? [7, -3, -.25] : hurt ? [9, -5, -.5] : [4.6, hop, 0];
    const HIP = (run || air || hurt ? -24.5 : -25.8) + hop, wind = run ? 1 : hurt ? .5 : air ? .55 : 0, rise = pose === "jump" ? 7 : pose === "fall" ? -13 : 0;
    c.save(); c.translate(0, HIP); c.rotate(lean); c.translate(0, -HIP);
    // 뒷머리 : 바람에 뒤로 흘러가고, 끝이 몸보다 늦게 따라옴
    const w = n => (run ? Math.sin((ph * 2 - n) * TAU) * 2.6 : Math.sin(t * 2.2 - n * 3) * (air ? 1.4 : .7)), y = hop + breath - 5.5, T = [[-29 - wind * 17, -20 - wind * 9 + rise + w(.3)], [-20 - wind * 16, -15 - wind * 5 + rise * .9 + w(.18)], [-8 - wind * 11, -16 - wind * 2 + rise * .6 + w(.08)], [20 - wind * 8, -16 + rise * .6 - wind * 4 + w(.1)], [28 - wind * 6, -21 + rise * .7 - wind * 5 + w(.2)]].map(([a, b]) => [a, b + y]);
    c.fillStyle = HAIR; c.strokeStyle = INK; c.lineWidth = 1.9; c.beginPath(); c.moveTo(-26.500, -48 + y); c.bezierCurveTo(-28 - wind * 3, -38 + y, T[0][0] - 1, T[0][1] - 13, ...T[0]); c.quadraticCurveTo(T[0][0] + 6, T[0][1] + 1, T[0][0] + 9, T[0][1] - 5); c.quadraticCurveTo(T[1][0] - 3, T[1][1] - 3, ...T[1]); c.quadraticCurveTo(T[1][0] + 6, T[1][1] - 1, T[1][0] + 8, T[1][1] - 6); c.quadraticCurveTo(T[2][0] - 3, T[2][1] - 3, ...T[2]); c.lineTo(6, -24 + y); c.quadraticCurveTo(T[3][0] - 7, T[3][1] - 2, ...T[3]); c.quadraticCurveTo(T[3][0] + 3, T[3][1] - 4, T[3][0] + 2.500, T[3][1] - 6); c.quadraticCurveTo(T[4][0] - 3, T[4][1] - 1, ...T[4]); c.bezierCurveTo(30 - wind * 2, -32 + y, 27.500, -40 + y, 26.500, -48 + y); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = SHINE; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-23, -36 + y); c.quadraticCurveTo(-26 - wind * 7, -30 + y, T[0][0] + 7, T[0][1] - 7); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-18, -34 + y); c.quadraticCurveTo(-20 - wind * 6, -27 + y, T[1][0] + 5, T[1][1] - 8); c.stroke();
    // 뒤쪽 팔
    const s = Math.sin((ph - .02) * TAU), sh = -34.500 + y;
    if (run) arm(c, 6, sh + 1, -s * 1.05 + .1, 1.75, true); else if (cheer) arm(c, 10, sh + 1, 2.2 + Math.sin(t * 9) * .14, .35, true); else if (pose === "jump") arm(c, 7, sh, 2.35, .5, true); else if (pose === "fall") arm(c, 7, sh, 1.5, .5, true); else if (hurt) arm(c, 7, sh, 1.3, .9, true); else arm(c, 8, sh, .32, .12, true);
    c.restore();
    // 다리는 땅에 맞추고, 치마부터는 다시 몸과 함께 기울임
    leg(c, -3.4, HIP, fl, true); leg(c, 3, HIP, fr, false);
    c.translate(0, HIP); c.rotate(lean); c.translate(0, -HIP);
    const k = run ? Math.sin(ph * 2 * TAU) * 1.3 : 0, puff = pose === "fall" ? 2 : 0, L = -14.500 - wind * 2, R = 14.500, B = HIP + 6.500;
    const skirt = () => { c.beginPath(); c.moveTo(-8, -28 + y); c.lineTo(8, -28 + y); c.quadraticCurveTo(11, -20 + y, R + puff, B + k * .5); const n = 5, d = (R + puff - L + puff) / n; for (let i = 0; i < n; i++) { const x = R + puff - d * i; c.quadraticCurveTo(x - d * .5, B + 3 + (i % 2 ? k : -k) * .6, x - d, B + (i === n - 1 ? -k * .8 : (i % 2 ? .6 : 0))); } c.quadraticCurveTo(-11, -20 + y, -8, -28 + y); c.closePath(); };
    skirt(); c.fillStyle = "#453d37"; c.fill(); c.save(); c.clip(); for (const [col, lw, xs, ys] of [["#b23c3c", 1, [-10, -3, 4, 11], [.42, .78]], ["#c79a55", .7, [-6.500, .5, 7.500], [.58, .94]]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (const x of xs) { c.moveTo(x * .55, -28 + y); c.lineTo(x * 1.2, B + 4); } for (const q of ys) { const v = mix(-28 + y, B + 2, q); c.moveTo(-18, v); c.quadraticCurveTo(0, v + 2.500, 18, v); } c.stroke(); } c.restore(); skirt(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke();
    // 재킷, 셔츠, 넥타이, 금색 단추, 가슴의 배지
    c.fillStyle = COAT; c.beginPath(); c.moveTo(-9, -39 + y); c.lineTo(9, -39 + y); c.quadraticCurveTo(10.500, -30 + y, 11, -23.500 + y); c.quadraticCurveTo(0, -20.500 + y, -11, -23.500 + y); c.quadraticCurveTo(-10.500, -30 + y, -9, -39 + y); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.lineWidth = 1; c.beginPath(); c.moveTo(-4, -39 + y); c.lineTo(6, -39 + y); c.lineTo(1.4, -29.500 + y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#8d4a35"; c.beginPath(); c.moveTo(.2, -36.500 + y); c.lineTo(2.600, -36.500 + y); c.lineTo(3, -31.500 + y); c.lineTo(1.4, -29.500 + y); c.lineTo(-.2, -31.500 + y); c.closePath(); c.fill(); c.beginPath(); c.moveTo(1.4, -29.500 + y); c.lineTo(1.800, -22 + y); c.stroke(); c.fillStyle = "#e9b949"; c.beginPath(); c.arc(-.4, -26 + y, 1.1, 0, 7); c.fill(); c.fillStyle = "#e0394f"; c.beginPath(); c.arc(7.2, -30.500 + y, 1.7, 0, 7); c.fill();
    const near = () => { if (run) arm(c, -6.500, sh + 1, s * 1.05 + .1, 1.75); else if (cheer) arm(c, -10, sh + 1, -2.2 - Math.sin(t * 9) * .14, -.35); else if (pose === "jump") arm(c, -7.500, sh, -1.1, .9); else if (pose === "fall") arm(c, -7.500, sh, -1.7, -.4); else if (hurt) arm(c, -7.500, sh, -1.2, -.8); else arm(c, -8.500, sh, -.32, -.12); };
    if (!cheer) near();
    // 얼굴 : 몸보다 반 박자 늦게 끄덕임
    const nod = run ? Math.sin((ph * 2 - .12) * TAU) * .022 - .05 : hurt ? .14 : pose === "jump" ? -.08 : pose === "fall" ? .05 : Math.sin(t * 1.6) * .015, bob = run ? Math.cos((ph - .5) * 2 * TAU) * .7 : 0;
    c.translate(run ? 1.500 : 0, -37 + y + bob); c.rotate(nod); if (heads.complete && heads.naturalWidth) c.drawImage(heads, (FACES[o.face] ?? 0) * 240 + 1, 0, 238, 240, -30.3, -52, 60.6, 61.1);
    if (cheer) { c.rotate(-nod); c.translate(0, 37 - y - bob); near(); }
    c.restore();
  }
  return { draw, foot, heads, FACES };
})();
