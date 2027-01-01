// 도장팡팡의 도장과 완성판 그림. 화면의 판과 내려받는 그림이 같은 코드로 그려집니다.
// 그림은 이 기기 안에서만 만들고 서버로 보내지 않습니다.
(() => {
  "use strict";
  const J = window.Journey, W = 1240, H = 1960, INK = "#23262f", ROSE = "#c2386f";
  const FACE = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  // 도장 열 가지 : [여진이 그림, 모양, 한마디]. 색은 여섯 가지가 돌아가며 나와 서른 개가 조금씩 다름
  const KIND = [["happy", "flower", "참 잘했어요"], ["heart", "heart", "마음이 콩닥"], ["thumb", "lace", "최고예요"], ["star", "star", "반짝반짝"], ["bunny", "cloud", "오늘도 만나요"], ["cheer", "flower", "야호 해냈다"], ["wink", "heart", "찡긋 좋아요"], ["read", "lace", "한 걸음 더"], ["power", "star", "힘이 불끈"], ["sit", "cloud", "차곡차곡"]];
  const COLOR = [["#e8527f", "#ffdbe6"], ["#7d62d6", "#e9e2ff"], ["#1f9a72", "#d6f3e4"], ["#e07a1f", "#ffe9cc"], ["#3f7fd8", "#dbe9ff"], ["#d1459f", "#ffdff3"]];
  // 계절 한정 도장 : 그 기간에 찍으면 이 모양으로 나옴. from과 to(월-일)를 바꾸면 기간이 바뀌지만, 이미 찍은 도장의 모양도 함께 바뀌니 기간이 지난 뒤에 고침
  const SEASON = [
    { id: "winter", name: "겨울방학 도장", from: "01-01", to: "01-31", shape: "ice", bit: "flake", pose: ["sit", "read", "happy"], word: ["신나는 겨울방학", "이불 속 여행", "포근포근"], color: [["#4f6fd0", "#e3ebff"], ["#7a62c9", "#eee8ff"]] },
    { id: "cherry", name: "벚꽃 도장", from: "04-01", to: "04-14", shape: "cherry", bit: "petal", pose: ["heart", "wink", "star"], word: ["벚꽃이 활짝", "봄봄봄", "꽃길만 걷자"], color: [["#f0709c", "#ffe6ee"], ["#e0588f", "#fff0d9"]] },
    { id: "summer", name: "여름방학 도장", from: "07-20", to: "08-15", shape: "sun", bit: "drop", pose: ["cheer", "thumb", "power"], word: ["신나는 여름방학", "풍덩풍덩", "햇살 가득"], color: [["#f08a1d", "#fff2c9"], ["#1f9bb8", "#dcf6ff"]] },
    { id: "snow", name: "첫눈 도장", from: "12-01", to: "12-14", shape: "snow", bit: "flake", pose: ["bunny", "heart", "cheer"], word: ["첫눈이 왔어요", "눈사람 만들자", "하얀 설렘"], color: [["#3a97c9", "#e2f5ff"], ["#5b84d6", "#eef3ff"]] }
  ];
  const seasonOf = day => SEASON.find(s => day.slice(5) >= s.from && day.slice(5) <= s.to) || null;
  const WORDS = [...KIND.map(k => k[2]), ...SEASON.flatMap(s => s.word)].join("");
  const TILT = [-.11, .08, -.05, .12, -.09, .05, .1];
  const pics = {};
  const picture = name => pics[name] ||= new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete pics[name]; ok(null); }; i.src = `${J.BASE}assets/img/${name}.webp`; });
  const ready = async () => Object.fromEntries(await Promise.all([...new Set([...KIND.map(k => k[0]), ...SEASON.flatMap(s => s.pose)])].map(async n => [n, await picture(n)])));
  const fonts = text => Promise.race([Promise.allSettled([600, 700, 800].map(w => document.fonts.load(`${w} 40px "Pretendard Variable"`, text))), new Promise(ok => setTimeout(ok, 5000))]);
  const short = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`, long = d => `${+d.slice(0, 4)}년 ${short(d)}`;
  const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

  // 도장의 바깥 모양
  function shape(c, kind, r) {
    c.beginPath();
    if (kind === "heart") { const s = r / 100; c.moveTo(0, 98 * s); c.bezierCurveTo(-60 * s, 62 * s, -112 * s, 18 * s, -104 * s, -34 * s); c.bezierCurveTo(-98 * s, -92 * s, -32 * s, -106 * s, 0, -66 * s); c.bezierCurveTo(32 * s, -106 * s, 98 * s, -92 * s, 104 * s, -34 * s); c.bezierCurveTo(112 * s, 18 * s, 60 * s, 62 * s, 0, 98 * s); c.closePath(); return; }
    if (/^(cherry|sun|snow|ice)$/.test(kind)) {
      for (let i = 0; i <= 360; i++) {
        const t = i / 360, a = t * Math.PI * 2 - Math.PI / 2, saw = n => Math.abs(((t * n) % 1) * 2 - 1); // saw : 꼭짓점에서 1, 사이에서 0
        const q = kind === "cherry" ? 1.02 - .2 * (1 - saw(5)) ** 2.2 - .1 * Math.max(0, (saw(5) - .86) / .14) : kind === "sun" ? .88 + .15 * saw(14) : kind === "snow" ? .86 + .1 * saw(6) + .08 * saw(18) : .87 / Math.cos((1 - saw(6)) * Math.PI / 6 - Math.PI / 6) * .99;
        c.lineTo(Math.cos(a) * q * r, Math.sin(a) * q * r);
      }
      c.closePath(); return;
    }
    const [n, deep] = { flower: [8, .13], lace: [18, .06], star: [5, .17], cloud: [6, .12] }[kind];
    for (let i = 0; i <= 180; i++) { const a = i / 180 * Math.PI * 2 - Math.PI / 2, w = kind === "star" ? (1 + Math.cos(n * (a + Math.PI / 2))) / 2 : Math.abs(Math.cos(n * (a + Math.PI / 2) / 2)), q = r * (1 - deep + deep * w) * (kind === "star" ? 1.04 : 1); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath();
  }
  // 계절 도장 둘레의 작은 장식
  function bit(c, kind, x, y, s, ink) {
    c.save(); c.translate(x, y); c.rotate(x * .05); c.lineWidth = s * .22; c.lineCap = "round"; c.strokeStyle = ink; c.fillStyle = ink; c.beginPath();
    if (kind === "flake") { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.moveTo(-Math.cos(a) * s, -Math.sin(a) * s); c.lineTo(Math.cos(a) * s, Math.sin(a) * s); } c.stroke(); }
    else if (kind === "petal") { c.moveTo(0, s); c.bezierCurveTo(-s * 1.1, 0, -s * .6, -s, 0, -s * .6); c.bezierCurveTo(s * .6, -s, s * 1.1, 0, 0, s); c.fill(); }
    else { c.moveTo(0, -s); c.bezierCurveTo(s * 1.2, s * .4, s * .5, s, 0, s); c.bezierCurveTo(-s * .5, s, -s * 1.2, s * .4, 0, -s); c.fill(); }
    c.restore();
  }
  // 도장 하나. i는 판에서 몇 번째인지(0부터), day는 찍은 날, set은 여진이 그림 묶음. tiny는 휴대폰의 작은 도장으로, 날짜를 11.20처럼 크게 적고 한마디는 뺌
  function stamp(c, x, y, r, i, day, set, tiny) {
    const s = seasonOf(day), [who, kind, word] = s ? [s.pose[i % s.pose.length], s.shape, s.word[i % s.word.length]] : KIND[i % KIND.length], [ink, pale] = s ? s.color[i % s.color.length] : COLOR[(i + Math.floor(i / KIND.length)) % COLOR.length], heart = kind === "heart", top = heart ? -r * .05 : -r * .06, hole = r * (heart ? .64 : .68);
    c.save(); c.translate(x, y); c.rotate(TILT[i % TILT.length]); c.lineJoin = "round";
    shape(c, kind, r); c.fillStyle = ink; c.fill();
    shape(c, kind, r * .9); c.strokeStyle = "#ffffffcc"; c.lineWidth = Math.max(1, r * .03); c.setLineDash([r * .05, r * .06]); c.stroke(); c.setLineDash([]);
    if (s) [[-.9, -.72], [.92, -.66], [-.97, .3], [.97, .24]].forEach(([a, b], k) => bit(c, s.bit, a * r, b * r, r * (k % 2 ? .1 : .13), ink));
    // 잉크가 덜 묻은 듯한 작은 점
    c.fillStyle = "#ffffff59"; for (let k = 0; k < 16; k++) { const a = (k * 2.4 + i) % 6.283, q = r * (.72 + (k * 37 % 20) / 100); c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, r * (.008 + (k % 3) * .006), 0, 7); c.fill(); }
    // 가운데 창 안의 여진이
    c.save(); c.beginPath(); c.arc(0, top, hole, 0, 7); c.fillStyle = pale; c.fill(); c.clip();
    const img = set[who]; if (img) { const h = hole * 1.86, w = img.width * h / img.height, z = w > hole * 2.1 ? hole * 2.1 / w : 1; c.drawImage(img, -w * z / 2, top - hole * .88, w * z, h * z); }
    c.restore();
    c.beginPath(); c.arc(0, top, hole, 0, 7); c.strokeStyle = "#fff"; c.lineWidth = r * .045; c.stroke();
    // 날짜 띠
    const bw = r * 1.66, bh = r * (tiny ? .54 : .42), by = r * (tiny ? .42 : .5);
    c.beginPath(); c.roundRect(-bw / 2, by, bw, bh, bh / 2); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = ink; c.lineWidth = Math.max(1.2, r * .045); c.stroke();
    c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${r * (tiny ? .5 : .31)}px ${FACE}`; c.fillText(tiny ? `${+day.slice(5, 7)}.${+day.slice(8)}` : short(day), 0, by + bh / 2 + r * .015, bw * .88);
    if (!tiny) { c.font = `800 ${r * .155}px ${FACE}`; const tw = c.measureText(word).width + r * .2, ty = heart ? -r * .74 : -r * .84; c.beginPath(); c.roundRect(-tw / 2, ty - r * .12, tw, r * .24, r * .12); c.fillStyle = ink; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = r * .03; c.stroke(); c.fillStyle = "#fff"; c.fillText(word, 0, ty + r * .01); }
    c.restore();
  }
  // 아직 찍지 않은 자리
  function empty(c, x, y, r, i) {
    const gift = (i + 1) % 10 === 0;
    c.save(); c.translate(x, y); shape(c, KIND[i % KIND.length][1], r * .9); c.fillStyle = gift ? "#fff6d6" : "#fff"; c.fill(); c.strokeStyle = gift ? "#e6b422" : "#e9bccb"; c.lineWidth = Math.max(1.4, r * .035); c.setLineDash([r * .09, r * .08]); c.stroke();
    c.fillStyle = gift ? "#8a5a00" : "#a3697d"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${r * .5}px ${FACE}`; c.fillText(String(i + 1), 0, r * .02); c.restore();
  }

  // 띵커벨에 올리는 완성판. d : { name, no 학번(또는 소속), noLabel, r 몇 번째 판, days, date 제출일 }
  async function sheet(d) {
    const last = addDays(d.date, 7), [set] = await Promise.all([ready(), fonts("도장팡팡완성번째판학번소속이름제출일띵커벨에올리는마지막날두부쌤진로플랫폼두부쿠폰뽑기기회활동한날까지개년월일0123456789 ·.~" + WORDS + d.name + d.no)]);
    const el = document.createElement("canvas"), c = el.getContext("2d"); el.width = W; el.height = H;
    const text = (t, x, y, size, weight, color, max = 900, align = "center") => { c.textAlign = align; c.textBaseline = "alphabetic"; do { c.font = `${weight} ${size}px ${FACE}`; size -= 2; } while (c.measureText(t).width > max && size > 18); c.fillStyle = color; c.fillText(t, x, y); };
    const box = (x, y, w, h, r, fill, line) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 4; c.stroke(); } };
    // 체크무늬 종이
    c.fillStyle = "#ffdbe6"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffffff66";
    for (let x = 0; x < W; x += 56) c.fillRect(x, 0, 28, H);
    for (let y = 0; y < H; y += 56) c.fillRect(0, y, W, 28);
    box(44, 44, W - 88, H - 88, 44, "#fffdfd", "#ffb3c9");
    // 제목과 여진이
    c.save(); c.beginPath(); c.arc(206, 200, 112, 0, 7); c.fillStyle = "#ffe07a"; c.fill(); c.clip(); const me = set.cheer; if (me) { const h = 218, w = me.width * h / me.height; c.drawImage(me, 206 - w / 2, 108, w, h); } c.restore();
    text("도장팡팡 완성!", 350, 190, 92, 800, ROSE, 800, "left");
    text(`${d.r}번째 판 · ${long(d.days[0])} ~ ${long(d.days.at(-1))}`, 354, 252, 34, 600, "#5a606e", 800, "left");
    // 학번, 이름, 제출일
    [[d.noLabel, d.no, "#ebe5ff", "#4b3a86"], ["이름", d.name, "#ffe3ec", "#98275a"], ["제출일", long(d.date), "#fff1c4", "#8a5a00"]].forEach(([k, v, bg, ink], i) => { const w = [290, 330, 420][i], x = [80, 390, 740][i]; box(x, 344, w, 128, 28, bg); text(k, x + w / 2, 388, 28, 700, ink, w - 30); text(v, x + w / 2, 446, 48, 800, INK, w - 36); });
    // 도장 서른 개
    d.days.forEach((day, i) => stamp(c, 176 + i % 5 * 222, 604 + Math.floor(i / 5) * 204, 98, i, day, set));
    // 아래 안내
    box(80, 1738, W - 160, 104, 30, "#fff6d6");
    text(`띵커벨에 올리는 마지막 날 : ${long(last)}`, W / 2, 1804, 40, 800, "#8a5a00", W - 220);
    text("두부쌤 진로 플랫폼 · 활동한 날 30일을 채웠어요", W / 2, 1888, 29, 700, "#5a606e");
    return new Promise((ok, no) => el.toBlob(b => b ? ok(b) : no(new Error("그림을 만들지 못했어요.")), "image/png"));
  }
  // 응원 카드. card : [그림, 글, 위 색, 아래 색], name : 받는 사람
  async function cheerCard([pose, line, c1, c2], name) {
    const pic = await picture(pose); await fonts(line + name + "에게두부쌤진로플랫폼도장팡팡깜짝선물 ·");
    const el = document.createElement("canvas"), c = el.getContext("2d"), w = el.width = 1080, h = el.height = 1350;
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffffff38"; for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) { c.beginPath(); c.arc(x * 135 + (y % 2) * 67, y * 124, 15, 0, 7); c.fill(); }
    c.beginPath(); c.roundRect(50, 50, w - 100, h - 100, 60); c.fillStyle = "#fffffff0"; c.fill();
    c.save(); c.translate(w / 2, 520); shape(c, "flower", 370); c.fillStyle = c1; c.fill(); c.beginPath(); c.arc(0, 0, 300, 0, 7); c.fillStyle = c2; c.fill(); c.clip(); if (pic) { const ph = 590, pw = pic.width * ph / pic.height; c.drawImage(pic, -pw / 2, -285, pw, ph); } c.restore();
    c.textAlign = "center"; const say = (t, y, size, color) => { do { c.font = `800 ${size}px ${FACE}`; size -= 2; } while (c.measureText(t).width > 900 && size > 20); c.fillStyle = color; c.fillText(t, w / 2, y); };
    if (name) say(name + "에게", 1002, 46, "#5a606e"); say(line, 1096, 70, INK); say("도장팡팡 깜짝 선물 · 두부쌤 진로 플랫폼", 1228, 32, ROSE);
    return new Promise((ok, no) => el.toBlob(b => b ? ok(b) : no(new Error("그림을 만들지 못했어요.")), "image/png"));
  }
  window.Stamp = { SEASON, seasonOf, WORDS, cheerCard, stamp, empty, ready, fonts, sheet, short, long, addDays };
})();
