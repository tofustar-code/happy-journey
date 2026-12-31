// 여진이와 성격 테스트. 예전에는 muse.ai에 있었으나, muse가 게임을 감싼 틀이 파일 내려받기를 막아 이미지 저장이 되지 않아 옮겼습니다(2026-12-31).
// 고른 답과 이미지에 넣는 닉네임은 이 화면 안에만 있습니다. 로그인한 학생이 '친구 목록에 올리기'를 누를 때만 유형과 닉네임을 서버로 보냅니다.
// 글은 mbti-data.js, 유명인은 mbti-stars.js에 있습니다. 파일을 고치면 mbti.html의 ?v= 값을 모두 새 값으로 바꿉니다.
"use strict";
{
  const $ = id => document.getElementById(id), NAME = "여진이와 성격 테스트", FACES = ["happy", "wink", "star", "power"];
  const AXES = [["E", "외향", "I", "내향"], ["S", "감각", "N", "직관"], ["T", "사고", "F", "감정"], ["J", "판단", "P", "인식"]];
  const NOTE = "이 검사는 재미로 보는 간이 테스트예요. 결과는 참고만 해주세요.";
  const APP = /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent), TOUCH = matchMedia("(pointer:coarse)").matches;
  // 아이폰과 아이패드만 공유 창의 '이미지 저장'을 씀. 안드로이드 공유 창에는 저장이 없는 때가 많아 바로 내려받음
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let answers = [], at = 0, me = null, made = {}, busy = false;

  // ---------- 판정 : 성향마다 일곱 문항 가운데 많이 고른 쪽. near는 한 문항 차이(4 대 3)로 갈린 성향 ----------
  function judge(list) {
    const pct = AXES.map(([l, , r]) => { const a = list.filter(x => x === l).length, b = list.filter(x => x === r).length; return a + b ? Math.round(a / (a + b) * 100) : 50; });
    const type = AXES.map((x, i) => pct[i] >= 50 ? x[0] : x[2]).join(""); return { type, pct, near: AXES.map((x, i) => i).filter(i => Math.abs(pct[i] - 50) < 10) };
  }

  // ---------- 소리 : 파일 없이 브라우저가 냄 ----------
  const sound = (() => {
    const CHORDS = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]], ORDER = [0, 2, 1, 3, 2, 1, 2, 0];
    let on = true, ctx, turn = 0, timer = 0;
    const wake = () => { if (!on) return false; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return true; } catch { return false; } };
    const note = (key, wait, long, loud, wave = "triangle") => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait;
      o.type = wave; o.frequency.value = 440 * 2 ** ((key - 69) / 12);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + long);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + long + .05);
    };
    const beat = () => { const c = CHORDS[Math.floor(turn / 8) % 4]; note(c[ORDER[turn % 8]] + 12, .02, .24, .045); if (turn % 8 === 0) note(c[0] - 12, .02, .6, .05, "sine"); turn++; };
    const stop = () => { clearInterval(timer); timer = 0; };
    const play = () => { if (!timer && wake()) timer = setInterval(beat, 268); };
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (at || me) play(); });
    return {
      play, tap: () => { if (wake()) { note(76, 0, .12, .12); note(81, .06, .14, .1); } },
      end: () => { if (wake()) { [72, 76, 79, 84].forEach((k, i) => note(k, i * .13, .32, .14)); note(88, .55, .5, .12); } },
      flip: () => { on = !on; if (!on) stop(); return on; }
    };
  })();

  // ---------- 화면 ----------
  const show = id => { for (const s of ["intro", "quiz", "result"]) $(s).hidden = s !== id; scrollTo(0, 0); };
  function ask() {
    const q = QUESTIONS[at], p = Math.round((at + 1) / QUESTIONS.length * 100);
    $("step").textContent = `${at + 1} / ${QUESTIONS.length}`; $("percent").textContent = `${p}%`; $("gauge").style.width = `${p}%`;
    $("face").innerHTML = Mini.face(FACES[at % FACES.length]); $("guide").textContent = q.guide; $("question").textContent = q.text;
    $("pickA").lastElementChild.textContent = q.a.label; $("pickB").lastElementChild.textContent = q.b.label;
    $("back").hidden = !at;
  }
  function pick(side) {
    sound.tap(); answers = [...answers.slice(0, at), QUESTIONS[at][side].letter];
    if (++at < QUESTIONS.length) { ask(); $("question").focus({ preventScroll: true }); return; }
    sound.end(); finish(); confetti(); $("type").focus({ preventScroll: true });
  }
  const el = (tag, text, cls) => { const x = document.createElement(tag); if (text) x.textContent = text; if (cls) x.className = cls; return x; };
  function finish() {
    me = judge(answers); made = {};
    const t = TYPES[me.type];
    $("type").textContent = me.type; $("type").style.color = t.color; $("cheer").textContent = t.yeojin; $("title").textContent = t.title; $("tagline").textContent = t.tagline; $("desc").textContent = t.desc;
    $("stars").replaceChildren(...STARS[me.type].map(([name, job, about, why]) => { const li = el("li"), b = el("b", name); b.append(el("em", job)); li.append(b, el("span", about), el("small", why)); return li; }));
    $("bars").replaceChildren(...AXES.map(([l, ln, r, rn], i) => {
      const p = me.pct[i], left = p >= 50, row = el("div", "", "row"), track = el("div", "", left ? "track" : "track r"), fill = el("i");
      fill.style.width = `${left ? p : 100 - p}%`; track.append(fill);
      row.append(el("span", `${l} ${ln}`, left ? "on" : ""), el("em", `${left ? p : 100 - p}%`), el("span", `${rn} ${r}`, left ? "" : "on"), track); return row;
    }));
    // 근소하게 갈린 성향이 있으면 옆 유형도 알려 줌
    $("near").hidden = !me.near.length;
    if (me.near.length) { const other = [...me.type].map((x, i) => me.near.includes(i) ? AXES[i][x === AXES[i][0] ? 2 : 0] : x).join(""), words = me.near.map(i => `${AXES[i][1]}과 ${AXES[i][3]}`).join(", "); $("near").replaceChildren(el("b", "거의 비슷해요! "), `${words}은 한 문항 차이였어요. ${other}(${TYPES[other].title})의 모습도 함께 가지고 있을 수 있어요.`); }
    $("strengths").replaceChildren(...t.strengths.map(s => el("li", `#${s.replace(/\s/g, "")}`)));
    $("match").replaceChildren("잘 맞는 친구 유형 ", el("b", t.match), TYPES[t.match].title);
    say(""); $("manual").hidden = true; show("result"); prepare("card").wait.catch(() => {}).then(() => me && prepare("wall")); openFriends();
  }
  function confetti() {
    const box = el("div", "", "confetti"); box.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 30; i++) { const x = el("i", i % 3 ? "♥" : "✦"); Object.assign(x.style, { left: `${i * 97 % 100}%`, color: ["#f08bad", "#b9a5f3", "#ffc94d", "#8fd6b0"][i % 4], fontSize: `${14 + i * 29 % 14}px`, animationDelay: `${i * 37 % 14 / 10}s` }); box.append(x); }
    document.body.append(box); setTimeout(() => box.remove(), 4800);
  }
  const say = text => { $("status").textContent = text; };

  // ---------- 저장할 그림 : 결과 카드(1080 x 1920)와 휴대폰 배경화면(1080 x 2340) ----------
  const W = 1080, FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const picture = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const path = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const round = (c, x, y, w, h, r) => { path(c, x, y, w, h, r); c.fill(); };
  const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  function heart(c, x, y, s, color, turn = 0) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); c.fillStyle = color; c.beginPath(); c.moveTo(0, 16); c.bezierCurveTo(-22, 0, -20, -16, -9, -16); c.bezierCurveTo(-4, -16, 0, -12, 0, -9); c.bezierCurveTo(0, -12, 4, -16, 9, -16); c.bezierCurveTo(20, -16, 22, 0, 0, 16); c.fill(); c.fillStyle = "#ffffffa0"; c.beginPath(); c.ellipse(-9, -8, 3.6, 2.4, -.7, 0, 7); c.fill(); c.restore(); }
  function spark(c, x, y, s, color) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = color; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(3, -3, 18, 0); c.quadraticCurveTo(3, 3, 0, 18); c.quadraticCurveTo(-3, 3, -18, 0); c.quadraticCurveTo(-3, -3, 0, -18); c.fill(); c.restore(); }
  function cloud(c, x, y, s) { c.fillStyle = "#ffffffb0"; for (const [a, b, r] of [[-70, 10, 44], [-20, -18, 58], [44, -4, 48], [88, 16, 34]]) dot(c, x + a * s, y + b * s, r * s); }
  function flower(c, x, y, s, color) { c.fillStyle = color; for (let i = 0; i < 5; i++) dot(c, x + Math.cos(i * 1.257 - 1.57) * 13 * s, y + Math.sin(i * 1.257 - 1.57) * 13 * s, 10 * s); c.fillStyle = "#ffd451"; dot(c, x, y, 7.5 * s); }
  function paper(H, colors) {
    const cv = document.createElement("canvas"), c = cv.getContext("2d"); cv.width = W; cv.height = H;
    const bg = c.createLinearGradient(0, 0, 0, H); colors.forEach((x, i) => bg.addColorStop(i / (colors.length - 1), x)); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = "#ffffff70"; for (let y = 30, n = 0; y < H; y += 60, n++) for (let x = n % 2 ? 60 : 30; x < W; x += 60) dot(c, x, y, 4);
    const text = (s, y, size, weight, color, max = 860, x = W / 2, line = 0) => { do c.font = `${weight} ${size}px ${FONT}`; while (c.measureText(s).width > max && (size -= 2) > 20); c.textAlign = "center"; if (line) { c.lineJoin = "round"; c.lineWidth = line; c.strokeStyle = "#fff"; c.save(); c.shadowColor = "#98275a40"; c.shadowBlur = 18; c.shadowOffsetY = 8; c.strokeText(s, x, y); c.restore(); } c.fillStyle = color; c.fillText(s, x, y); };
    return { cv, c, text };
  }
  const png = cv => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error("그림을 만들지 못했어요.")), "image/png"));
  // 글꼴은 쓰는 글자만큼 나뉘어 있어, 그리기 전에 그 글자가 든 조각을 받아 둠 (4초까지만 기다림)
  const fonts = words => Promise.race([document.fonts ? Promise.allSettled([500, 600, 700, 800].map(w => document.fonts.load(`${w} 40px "Pretendard Variable"`, words))) : 0, new Promise(ok => setTimeout(ok, 4000))]);

  async function draw(r, nick) {
    const t = TYPES[r.type], stars = STARS[r.type], H = 2056;
    const [yeojin] = await Promise.all([picture("../assets/img/thumb.webp"), fonts(JSON.stringify([NAME, nick, t, stars, r.type, "님의 결과 나의 MBTI 나와 MBTI가 같은 유명인 재미로 보는 간이 테스트예요. 정식 검사가 아니에요. 유형은 할 때마다 달라질 수 있어요. 누리집이 예로 든 인물은 본인이 검사한 결과가 아니에요. 두부쌤 진로 플랫폼"]))]);
    const { cv, c, text } = paper(H, ["#ffd3e2", "#ffe6ee", "#e3dbff"]);
    cloud(c, 120, 60, 1.1); cloud(c, 960, H - 50, 1.2);
    // 레이스를 두른 카드
    c.fillStyle = "#fff"; c.save(); c.shadowColor = "#98275a40"; c.shadowBlur = 34; c.shadowOffsetY = 12; round(c, 62, 62, W - 124, H - 124, 60); c.restore();
    c.fillStyle = "#fff"; for (let x = 104; x <= W - 104; x += 43.6) { dot(c, x, 62, 17); dot(c, x, H - 62, 17); } for (let y = 104; y <= H - 104; y += 42.8) { dot(c, 62, y, 17); dot(c, W - 62, y, 17); }
    c.strokeStyle = "#ffb9cf"; c.lineWidth = 4; c.setLineDash([16, 13]); path(c, 84, 84, W - 168, H - 168, 46); c.stroke(); c.setLineDash([]);
    // 제목 리본
    c.fillStyle = "#98275a"; for (const m of [1, -1]) { c.beginPath(); c.moveTo(W / 2 - m * 300, 128); c.lineTo(W / 2 - m * 388, 128); c.lineTo(W / 2 - m * 352, 167); c.lineTo(W / 2 - m * 388, 206); c.lineTo(W / 2 - m * 300, 206); c.closePath(); c.fill(); }
    c.fillStyle = "#c2386f"; round(c, W / 2 - 322, 112, 644, 84, 30); text(NAME, 170, 48, 800, "#fff", 560);
    text(nick ? `${nick}님의 결과` : "나의 MBTI 결과", 250, 40, 700, "#4d5262", 700);
    // 창문 안의 여진이. 어느 카드에서나 얼굴 크기가 같음
    const arch = pad => { const x = W / 2 - 212 - pad, w = 424 + pad * 2; c.beginPath(); c.moveTo(x, 566); c.lineTo(x, 410); c.arcTo(x, 276 - pad, W / 2, 276 - pad, 130); c.arcTo(x + w, 276 - pad, x + w, 566, 130); c.lineTo(x + w, 566); c.closePath(); c.fill(); };
    c.fillStyle = "#ffb9cf"; arch(12); const sky = c.createLinearGradient(0, 276, 0, 566); sky.addColorStop(0, "#fff3c9"); sky.addColorStop(1, "#ffdbe8"); c.fillStyle = sky; arch(0);
    heart(c, 366, 390, 1, "#ff9dbb", -.2); heart(c, 716, 396, 1, "#c3b1f7", .2); spark(c, 392, 330, 1, "#ffc72e"); spark(c, 690, 332, 1, "#ffc72e");
    if (yeojin) Mini.draw(c, yeojin, "thumb", W / 2, 566, 392);
    c.fillStyle = "#ffb9cf"; round(c, W / 2 - 246, 558, 492, 22, 11);
    flower(c, 196, 330, 1.7, "#ffb3c9"); flower(c, 880, 480, 1.7, "#c3b1f7"); heart(c, 210, 520, 1.9, "#ff9dbb", -.25); heart(c, 874, 320, 1.9, "#ff9dbb", .2); spark(c, 270, 420, 2, "#ffd451"); spark(c, 816, 404, 2, "#ffd451");

    text(r.type, 740, 190, 800, t.color, 800, W / 2, 34); spark(c, 176, 690, 2.2, "#ffd451"); spark(c, 908, 650, 1.7, "#ffb3c9");
    text(t.title, 822, 68, 800, "#2a2342", 800);
    c.font = `600 38px ${FONT}`; const tw = Math.min(800, c.measureText(t.tagline).width) + 76; c.fillStyle = "#fff2c4"; round(c, (W - tw) / 2, 848, tw, 62, 31); text(t.tagline, 892, 38, 600, "#4d4326", 800);
    c.font = `500 37px ${FONT}`; const lines = [""]; for (const w of t.desc.split(" ")) { const n = lines.length - 1, next = lines[n] ? `${lines[n]} ${w}` : w; if (c.measureText(next).width > 820) lines.push(w); else lines[n] = next; }
    lines.forEach((s, i) => text(s, 966 + i * 52, 37, 500, "#2a2342", 840));

    c.fillStyle = "#fbe4ee"; round(c, 112, 1124, W - 224, 672, 48);
    text("나와 MBTI가 같은 유명인", 1194, 48, 800, "#c2386f", 640); const wide = c.measureText("나와 MBTI가 같은 유명인").width / 2 + 44; heart(c, W / 2 - wide, 1178, 1.2, "#f08bad", -.15); heart(c, W / 2 + wide, 1178, 1.2, "#f08bad", .15);
    stars.forEach(([name, job, about, why], i) => {
      const y = 1222 + i * 188; c.fillStyle = "#fff"; round(c, 138, y, W - 276, 176, 36); spark(c, 176, y + 34, 1, ["#ffd451", "#c3b1f7", "#ffb3c9"][i]); spark(c, 904, y + 34, 1, ["#ffd451", "#c3b1f7", "#ffb3c9"][i]);
      // 이름 옆에 직업 이름표
      c.font = `800 48px ${FONT}`; const nw = Math.min(430, c.measureText(name).width); c.font = `700 30px ${FONT}`; const jw = Math.min(250, c.measureText(job).width) + 40, left = (W - nw - 18 - jw) / 2;
      text(name, y + 66, 48, 800, "#2a2342", 430, left + nw / 2); c.fillStyle = "#6d4fc4"; round(c, left + nw + 18, y + 27, jw, 48, 24); text(job, y + 61, 30, 700, "#fff", 250, left + nw + 18 + jw / 2);
      text(about, y + 115, 34, 600, "#2a2342", 740); text(why, y + 154, 26, 500, "#5a606e", 740);
    });

    text("재미로 보는 간이 테스트예요. 정식 MBTI 검사가 아니에요.", 1852, 35, 700, "#2a2342", 830);
    text("누리집이 예로 든 인물은 본인이 검사한 결과가 아니에요.", 1898, 29, 500, "#5a606e", 830);
    text("두부쌤 진로 플랫폼", 1950, 30, 700, "#c2386f");
    return png(cv);
  }
  // 휴대폰 배경화면 : MBTI와 장점만. 위 30%(시계)와 아래 27%(앱 아이콘, 단추)에는 글자를 두지 않음
  async function wall(r) {
    const t = TYPES[r.type]; await fonts(r.type + t.strengths.join(""));
    const H = 2340, { cv, c, text } = paper(H, ["#ffd9e6", "#fbe6f6", "#e6e0ff", "#d9ecff"]);
    cloud(c, 150, 330, 1.4); cloud(c, 930, 610, 1.2); cloud(c, 170, 1960, 1.5); cloud(c, 900, 2180, 1.3);
    heart(c, 150, 800, 2.6, "#ff9dbb", -.25); heart(c, 930, 1090, 2.2, "#ff9dbb", .22); heart(c, 540, 1790, 2.4, "#ff9dbb"); heart(c, 420, 1810, 1.4, "#c3b1f7", -.3); heart(c, 660, 1810, 1.4, "#c3b1f7", .3);
    spark(c, 910, 800, 3.2, "#ffd451"); spark(c, 130, 1080, 2.6, "#ffd451"); spark(c, 300, 740, 1.7, "#fff"); spark(c, 780, 730, 2, "#fff"); flower(c, 540, 750, 2, "#ffb3c9");
    text(r.type, 1040, 290, 800, t.color, 900, W / 2, 46);
    t.strengths.forEach((s, i) => {
      const y = 1160 + i * 168; c.save(); c.shadowColor = "#98275a2e"; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = "#fffffff2"; round(c, 170, y, W - 340, 134, 67); c.restore();
      heart(c, 240, y + 68, 1.5, ["#ff9dbb", "#ffc94d", "#c3b1f7"][i], -.12); text(s, y + 88, 58, 700, "#2a2342", 560, W / 2 + 26);
    });
    return png(cv);
  }

  // 저장 단추를 누른 순간 바로 공유 창을 띄울 수 있게 결과가 나오면 미리 그려 둠
  const nick = () => $("nick").value.trim().slice(0, 12);
  const KINDS = {
    card: { draw: () => draw(me, nick()), key: () => `${me.type}:${me.pct}:${nick()}`, title: "결과 카드", file: "성격테스트", id: "mbti", alt: () => `${me.type} 결과 카드. 나와 MBTI가 같은 유명인 ${STARS[me.type].map(s => s[0]).join(", ")}`, more: "" },
    wall: { draw: () => wall(me), key: () => me.type, title: "휴대폰 배경화면", file: "배경화면", id: "wallpaper", alt: () => `${me.type} 휴대폰 배경화면. ${TYPES[me.type].strengths.join(", ")}`, more: " 저장한 뒤 사진 앱에서 그림을 열고 ‘배경화면으로 설정’을 골라요." }
  };
  function prepare(kind) {
    const key = KINDS[kind].key();
    if (made[kind]?.key === key) return made[kind];
    const mine = made[kind] = { key, blob: null };
    mine.wait = KINDS[kind].draw().then(b => mine.blob = b);
    mine.wait.catch(() => { if (made[kind] === mine) made[kind] = null; });
    return mine;
  }
  const fileName = kind => `${KINDS[kind].file}_${me.type}.png`;
  const asFile = (blob, kind) => { try { const f = new File([blob], `${KINDS[kind].id}-${me.type}.png`, { type: "image/png" }); return navigator.canShare?.({ files: [f] }) && navigator.share ? f : null; } catch { return null; } };
  let url = "", shareFile = null;
  function openShot(blob, kind) {
    if (url) URL.revokeObjectURL(url);
    const k = KINDS[kind];
    url = URL.createObjectURL(blob); shareFile = IOS ? asFile(blob, kind) : null;
    $("shotT").textContent = k.title; $("shotImg").src = url; $("shotImg").alt = k.alt();
    $("shotFile").href = url; $("shotFile").download = fileName(kind); $("shotFile").hidden = !shareFile;
    $("shotGo").textContent = shareFile ? "사진으로 저장하기" : "내려받기";
    $("shotHelp").textContent = (APP ? "그림을 길게 눌러 저장해요. 저장되지 않으면 화면을 캡처하거나, 메뉴에서 ‘다른 브라우저로 열기’를 눌러 다시 해 주세요." : shareFile ? "아래 단추를 누르고 ‘이미지 저장’을 골라요. 그림을 길게 눌러 저장해도 돼요." : IOS ? "그림을 길게 누르고 ‘사진 앱에 저장’을 골라요." : TOUCH ? "갤러리나 다운로드 폴더에서 확인해요. 없으면 ‘내려받기’를 누르거나 그림을 길게 눌러 저장해요." : "‘다운로드’ 폴더에서 확인해요. 파일이 없으면 ‘내려받기’를 다시 눌러 주세요.") + k.more;
    if ($("shot").showModal) { if (!$("shot").open) $("shot").showModal(); } else $("shot").setAttribute("open", "");
  }
  const download = () => { const a = el("a"); a.href = url; a.download = $("shotFile").download; document.body.append(a); a.click(); a.remove(); };
  async function save(kind) {
    if (busy) return; busy = true; $("save").disabled = $("saveWall").disabled = true; say("");
    try { const p = prepare(kind); openShot(p.blob || await p.wait, kind); if (!IOS && !APP) download(); }
    catch { say("이미지를 만들지 못했어요. 다시 눌러 주세요."); }
    finally { busy = false; $("save").disabled = $("saveWall").disabled = false; }
  }

  // ---------- 우리 학교 친구들 : 로그인한 학생이 '올리기'를 누를 때만 유형과 닉네임을 서버로 보냄 ----------
  const BACK = "happy_journey_mbti", S = window.Student;
  let turnNo = 0;
  const tell = text => { $("friendSay").textContent = text; };
  function friends(v) {
    const list = v.list.filter(r => r.type === me.type), mine = v.list.find(r => r.me), same = mine?.type === me.type;
    $("friendT").textContent = `나와 같은 ${me.type}, 우리 학교 친구들`;
    $("friendList").replaceChildren(...list.map(r => el("li", r.name + (r.me ? " (나)" : ""), r.me ? "me" : "")));
    tell(list.length ? `${v.now}년에 ${list.length}명이 올렸어요.` : `${v.now}년에는 아직 ${me.type}인 친구가 없어요.${S.me ? " 첫 번째로 올려 보세요!" : ""}`);
    $("friendForm").hidden = !S.me; $("leave").hidden = !mine;
    if (!S.me) return;
    $("join").textContent = !mine ? "친구 목록에 올리기" : same ? "닉네임 바꾸기" : `${me.type}로 바꿔 올리기`;
    if (mine && !same) tell(`올해는 ${mine.type}로 올려져 있어요. 바꿔 올리면 이번 결과만 남아요.`);
    if (!$("friendNick").value) $("friendNick").value = mine?.name || nick();
  }
  async function meet(action, body, done) {
    const n = turnNo, b = [$("join"), $("leave")];
    b.forEach(x => { x.disabled = true; });
    try { const v = await Mini.ask(action, body); if (n === turnNo) { friends(v); if (done) tell(done); } }
    catch (e) { if (n === turnNo) tell(e.message); }
    finally { b.forEach(x => { x.disabled = false; }); }
  }
  function openFriends() {
    turnNo++; $("friendT").textContent = `나와 같은 ${me.type}, 우리 학교 친구들`; $("friendList").replaceChildren(); $("friendForm").hidden = $("leave").hidden = true;
    const out = !S || S.guest;
    $("login").hidden = $("school").hidden = true;
    if (out) { $("login").hidden = false; return tell("플랫폼에 로그인하면 같은 유형인 친구들의 닉네임을 볼 수 있어요. 지금 나온 결과는 그대로 이어져요."); }
    $("school").hidden = false; tell("친구 목록을 불러오고 있어요."); meet("mbti", {});
  }
  $("friendForm").onsubmit = e => {
    e.preventDefault(); const name = $("friendNick").value.trim();
    if (!name) return tell("닉네임을 적어 주세요.");
    meet("mbti/add", { type: me.type, name }, "친구 목록에 올렸어요!");
  };
  $("leave").onclick = () => { if (confirm("친구 목록에서 내 기록을 내릴까요?")) meet("mbti/remove", {}, "목록에서 내렸어요."); };
  // 로그인하고 돌아오면 방금 결과를 이어서 보여 줌 (이 창에만 잠깐 두고 바로 지움)
  $("login").onclick = () => { try { sessionStorage.setItem(BACK, answers.join("")); } catch { /* 저장이 막힌 기기 */ } };

  // ---------- 보내기와 복사 ----------
  const words = () => `내 MBTI는 ${me.type} (${TYPES[me.type].title})! 나와 MBTI가 같은 유명인: ${STARS[me.type].map(s => s[0]).join(", ")}\n${NAME}에서 검사했어요.\n${NOTE}`;
  async function copy(done) {
    const text = words(); let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch { $("manual").hidden = false; $("manual").value = text; $("manual").select(); try { ok = document.execCommand("copy"); } catch { /* 직접 복사 */ } }
    $("manual").hidden = ok; $("manual").value = text; say(ok ? done : "자동 복사가 안 돼요. 아래 문구를 길게 눌러 복사해 주세요.");
  }
  async function share() {
    const file = made.card?.blob && asFile(made.card.blob, "card");
    if (!navigator.share) return copy("결과 문구를 복사했어요. 카카오톡 대화창에 붙여넣고, ‘이미지 저장’으로 받은 그림을 함께 보내세요.");
    try { await navigator.share(file ? { files: [file], text: words() } : { text: words() }); }
    catch (e) { if (e.name !== "AbortError") await copy("공유 창을 열 수 없어 결과 문구를 복사했어요. 카카오톡 대화창에 붙여넣어 주세요."); }
  }

  const begin = () => { sound.tap(); sound.play(); answers = []; at = 0; me = null; made = {}; ask(); show("quiz"); };
  $("start").onclick = $("again").onclick = begin;
  $("pickA").onclick = () => pick("a"); $("pickB").onclick = () => pick("b");
  $("back").onclick = () => { if (at) { at--; ask(); } };
  $("sound").onclick = () => { const on = sound.flip(); $("sound").textContent = on ? "소리 켜짐" : "소리 꺼짐"; $("sound").setAttribute("aria-pressed", on); if (on && $("intro").hidden) sound.play(); };
  let typing; $("nick").oninput = () => { clearTimeout(typing); typing = setTimeout(() => prepare("card"), 500); };
  $("save").onclick = () => save("card"); $("saveWall").onclick = () => save("wall"); $("share").onclick = share; $("copy").onclick = () => copy("결과 문구를 복사했어요. 카카오톡 대화창에 붙여넣어 주세요.");
  $("shotGo").onclick = async () => { if (!shareFile) return download(); try { await navigator.share({ files: [shareFile] }); } catch (e) { if (e.name !== "AbortError") download(); } };
  $("shotClose").onclick = () => $("shot").close ? $("shot").close() : $("shot").removeAttribute("open");
  $("shot").append(Share.tink("dialog")); $("result").append(Share.tink());
  $("introFace").innerHTML = Mini.face("wink", "윙크하며 브이를 하는 여진이"); $("endFace").innerHTML = Mini.face("thumb", "엄지를 든 여진이");
  // 로그인하고 돌아온 경우
  try {
    const old = sessionStorage.getItem(BACK) || ""; sessionStorage.removeItem(BACK);
    if (old.length === QUESTIONS.length && S && !S.guest && [...old].every((x, i) => x === QUESTIONS[i].a.letter || x === QUESTIONS[i].b.letter)) { answers = [...old]; at = QUESTIONS.length; finish(); $("friends").scrollIntoView({ block: "center" }); }
  } catch { /* 저장이 막힌 기기 */ }
  window.MbtiGame = { judge, draw, wall }; // 시험용
}
