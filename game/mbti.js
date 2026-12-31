// 여진이와 성격 테스트. 예전에는 muse.ai에 있었으나, muse가 게임을 감싼 틀이 파일 내려받기를 막아 이미지 저장이 되지 않아 옮겼습니다(2026-12-31).
// 답, 결과, 닉네임은 이 화면 안에만 있고 서버로 보내거나 기기에 저장하지 않습니다.
// 글은 mbti-data.js, 유명인은 mbti-stars.js에 있습니다. 파일을 고치면 mbti.html의 ?v= 값을 모두 새 값으로 바꿉니다.
"use strict";
{
  const $ = id => document.getElementById(id), NAME = "여진이와 성격 테스트", FACES = ["happy", "wink", "peek", "power"];
  const AXES = [["E", "외향", "I", "내향"], ["S", "감각", "N", "직관"], ["T", "사고", "F", "감정"], ["J", "판단", "P", "인식"]];
  const NOTE = "이 검사는 재미로 보는 간이 테스트예요. 결과는 참고만 해주세요.";
  const APP = /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent), TOUCH = matchMedia("(pointer:coarse)").matches;
  // 아이폰과 아이패드만 공유 창의 '이미지 저장'을 씀. 안드로이드 공유 창에는 저장이 없는 때가 많아 바로 내려받음
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let answers = [], at = 0, me = null, made = null, busy = false;

  // ---------- 판정 : 성향마다 세 문항 가운데 많이 고른 쪽 (예전 게임과 같은 계산) ----------
  function judge(list) {
    const pct = AXES.map(([l, , r]) => { const a = list.filter(x => x === l).length, b = list.filter(x => x === r).length; return a + b ? Math.round(a / (a + b) * 100) : 50; });
    return { type: AXES.map((x, i) => pct[i] >= 50 ? x[0] : x[2]).join(""), pct };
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
    $("face").src = `../assets/img/${FACES[at % FACES.length]}.webp`; $("guide").textContent = q.guide; $("question").textContent = q.text;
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
    me = judge(answers); made = null;
    const t = TYPES[me.type];
    $("type").textContent = me.type; $("type").style.color = t.color; $("cheer").textContent = t.yeojin; $("title").textContent = t.title; $("tagline").textContent = t.tagline; $("desc").textContent = t.desc;
    $("stars").replaceChildren(...STARS[me.type].map(([name, about, why]) => { const li = el("li"); li.append(el("b", name), el("span", about), el("small", why)); return li; }));
    $("bars").replaceChildren(...AXES.map(([l, ln, r, rn], i) => {
      const p = me.pct[i], left = p >= 50, row = el("div", "", "row"), track = el("div", "", left ? "track" : "track r"), fill = el("i");
      fill.style.width = `${left ? p : 100 - p}%`; track.append(fill);
      row.append(el("span", `${l} ${ln}`, left ? "on" : ""), el("em", `${left ? p : 100 - p}%`), el("span", `${rn} ${r}`, left ? "" : "on"), track); return row;
    }));
    $("strengths").replaceChildren(...t.strengths.map(s => el("li", `#${s.replace(/\s/g, "")}`)));
    $("match").replaceChildren("잘 맞는 친구 유형 ", el("b", t.match), TYPES[t.match].title);
    say(""); $("manual").hidden = true; show("result"); prepare();
  }
  function confetti() {
    const box = el("div", "", "confetti"); box.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 30; i++) { const x = el("i", i % 3 ? "♥" : "✦"); Object.assign(x.style, { left: `${i * 97 % 100}%`, color: ["#f08bad", "#b9a5f3", "#ffc94d", "#8fd6b0"][i % 4], fontSize: `${14 + i * 29 % 14}px`, animationDelay: `${i * 37 % 14 / 10}s` }); box.append(x); }
    document.body.append(box); setTimeout(() => box.remove(), 4800);
  }
  const say = text => { $("status").textContent = text; };

  // ---------- 저장할 이미지 : 1080 x 1920 ----------
  const W = 1080, H = 1920, FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const picture = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const round = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); };
  function heart(c, x, y, s, color, turn = 0) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); c.fillStyle = color; c.beginPath(); c.moveTo(0, 16); c.bezierCurveTo(-22, 0, -20, -16, -9, -16); c.bezierCurveTo(-4, -16, 0, -12, 0, -9); c.bezierCurveTo(0, -12, 4, -16, 9, -16); c.bezierCurveTo(20, -16, 22, 0, 0, 16); c.fill(); c.restore(); }
  function spark(c, x, y, s, color) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = color; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(3, -3, 18, 0); c.quadraticCurveTo(3, 3, 0, 18); c.quadraticCurveTo(-3, 3, -18, 0); c.quadraticCurveTo(-3, -3, 0, -18); c.fill(); c.restore(); }
  async function draw(r, nick) {
    const t = TYPES[r.type], stars = STARS[r.type], words = JSON.stringify([NAME, nick, t, stars, r.type, "님의 결과 나의 MBTI 나와 MBTI가 같은 유명인 재미로 보는 간이 테스트예요. 정식 검사가 아니에요. 두부쌤 진로 플랫폼"]);
    const fonts = document.fonts ? Promise.allSettled([500, 700, 800].map(w => document.fonts.load(`${w} 40px "Pretendard Variable"`, words))) : 0;
    const [yeojin] = await Promise.all([picture("../assets/img/thumb.webp"), Promise.race([fonts, new Promise(ok => setTimeout(ok, 4000))])]);
    const cv = document.createElement("canvas"), c = cv.getContext("2d"); cv.width = W; cv.height = H;
    const text = (s, y, size, weight, color, max = 860, x = W / 2, align = "center") => { do c.font = `${weight} ${size}px ${FONT}`; while (c.measureText(s).width > max && (size -= 2) > 20); c.fillStyle = color; c.textAlign = align; c.fillText(s, x, y); };
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#ffdce8"); bg.addColorStop(1, "#e6deff"); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = "#ffffff80"; for (let x = 30; x < W; x += 60) for (let y = 30; y < H; y += 60) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
    c.save(); c.shadowColor = "#98275a33"; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = "#fffdfe"; round(c, 56, 56, W - 112, H - 112, 64); c.restore();
    // 하트와 반짝이는 글자가 없는 가장자리에만
    heart(c, 60, 250, 2.4, "#ff9dbb", -.25); heart(c, 1016, 470, 2.8, "#c3b1f7", .25); heart(c, 1022, 1700, 2, "#ff9dbb", .2); heart(c, 58, 1080, 2, "#c3b1f7", -.2);
    spark(c, 1010, 130, 2.6, "#ffd451"); spark(c, 190, 400, 2.2, "#ffd451"); spark(c, 890, 330, 1.8, "#ffb3c9"); spark(c, 62, 1600, 2.2, "#ffd451"); spark(c, 250, 300, 1.3, "#c3b1f7");

    text(NAME, 150, 50, 800, "#c2386f"); text(nick ? `${nick}님의 결과` : "나의 MBTI 결과", 212, 40, 600, "#4d5262");
    if (yeojin) { const h = 290, w = yeojin.width * h / yeojin.height; c.drawImage(yeojin, (W - w) / 2, 238, w, h); }
    text(r.type, 716, 220, 800, t.color); text(t.title, 806, 70, 800, "#2a2342"); text(t.tagline, 866, 40, 600, "#4d5262");
    c.font = `500 37px ${FONT}`; const lines = [""]; for (const w of t.desc.split(" ")) { const n = lines.length - 1, next = lines[n] ? `${lines[n]} ${w}` : w; if (c.measureText(next).width > 840) lines.push(w); else lines[n] = next; }
    lines.forEach((s, i) => text(s, 944 + i * 54, 37, 500, "#2a2342", 850));

    c.fillStyle = "#fbe9f2"; round(c, 100, 1112, W - 200, 540, 48);
    text("나와 MBTI가 같은 유명인", 1182, 48, 800, "#c2386f", 700); const wide = c.measureText("나와 MBTI가 같은 유명인").width / 2 + 44; heart(c, W / 2 - wide, 1166, 1.1, "#f08bad"); heart(c, W / 2 + wide, 1166, 1.1, "#f08bad");
    stars.forEach(([name, about, why], i) => { const y = 1216 + i * 210; c.fillStyle = "#fff"; round(c, 130, y, W - 260, 192, 36); text(name, y + 70, 58, 800, "#2a2342", 740); text(about, y + 121, 38, 600, "#2a2342", 750); text(why, y + 166, 29, 500, "#5a606e", 750); });

    text("재미로 보는 간이 테스트예요. 정식 MBTI 검사가 아니에요.", 1718, 36, 700, "#2a2342", 850);
    text("유형은 검사할 때마다 달라질 수 있어요.", 1766, 31, 500, "#5a606e");
    text("두부쌤 진로 플랫폼", 1824, 31, 700, "#c2386f");
    return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error("그림을 만들지 못했어요.")), "image/png"));
  }
  // 저장 단추를 누른 순간 바로 공유 창을 띄울 수 있게 결과가 나오면 미리 그려 둠
  const nick = () => $("nick").value.trim().slice(0, 12);
  function prepare() {
    const key = `${me.type}:${me.pct}:${nick()}`;
    if (made?.key === key) return made;
    const mine = made = { key, blob: null };
    mine.wait = draw(me, nick()).then(b => mine.blob = b);
    mine.wait.catch(() => { if (made === mine) made = null; });
    return mine;
  }
  const fileName = () => `성격테스트_${me.type}.png`;
  const asFile = blob => { try { const f = new File([blob], `mbti-${me.type}.png`, { type: "image/png" }); return navigator.canShare?.({ files: [f] }) && navigator.share ? f : null; } catch { return null; } };
  let url = "", shareFile = null;
  function openShot(blob) {
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob); shareFile = IOS ? asFile(blob) : null;
    $("shotImg").src = url; $("shotImg").alt = `${me.type} 결과 이미지. 나와 MBTI가 같은 유명인 ${STARS[me.type].map(s => s[0]).join(", ")}`;
    $("shotFile").href = url; $("shotFile").download = fileName(); $("shotFile").hidden = !shareFile;
    $("shotGo").textContent = shareFile ? "사진으로 저장하기" : "내려받기";
    $("shotHelp").textContent = APP ? "그림을 길게 눌러 저장해요. 저장되지 않으면 화면을 캡처하거나, 메뉴에서 ‘다른 브라우저로 열기’를 눌러 다시 해 주세요." : shareFile ? "아래 단추를 누르고 ‘이미지 저장’을 골라요. 그림을 길게 눌러 저장해도 돼요." : IOS ? "그림을 길게 누르고 ‘사진 앱에 저장’을 골라요." : TOUCH ? "갤러리나 다운로드 폴더에서 확인해요. 없으면 ‘내려받기’를 누르거나 그림을 길게 눌러 저장해요." : "‘다운로드’ 폴더에서 확인해요. 파일이 없으면 ‘내려받기’를 다시 눌러 주세요.";
    if ($("shot").showModal) { if (!$("shot").open) $("shot").showModal(); } else $("shot").setAttribute("open", "");
  }
  const download = () => { const a = el("a"); a.href = url; a.download = fileName(); document.body.append(a); a.click(); a.remove(); };
  async function save() {
    if (busy) return; busy = true; $("save").disabled = true; say("");
    try { const p = prepare(); openShot(p.blob || await p.wait); if (!IOS && !APP) download(); }
    catch { say("이미지를 만들지 못했어요. 다시 눌러 주세요."); }
    finally { busy = false; $("save").disabled = false; }
  }

  // ---------- 보내기와 복사 ----------
  const words = () => `내 MBTI는 ${me.type} (${TYPES[me.type].title})! 나와 MBTI가 같은 유명인: ${STARS[me.type].map(s => s[0]).join(", ")}\n${NAME}에서 검사했어요.\n${NOTE}`;
  async function copy(done) {
    const text = words(); let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch { $("manual").hidden = false; $("manual").value = text; $("manual").select(); try { ok = document.execCommand("copy"); } catch { /* 직접 복사 */ } }
    $("manual").hidden = ok; $("manual").value = text; say(ok ? done : "자동 복사가 안 돼요. 아래 문구를 길게 눌러 복사해 주세요.");
  }
  async function share() {
    const file = made?.blob && asFile(made.blob);
    if (!navigator.share) return copy("결과 문구를 복사했어요. 카카오톡 대화창에 붙여넣고, ‘이미지 저장’으로 받은 그림을 함께 보내세요.");
    try { await navigator.share(file ? { files: [file], text: words() } : { text: words() }); }
    catch (e) { if (e.name !== "AbortError") await copy("공유 창을 열 수 없어 결과 문구를 복사했어요. 카카오톡 대화창에 붙여넣어 주세요."); }
  }

  const begin = () => { sound.tap(); sound.play(); answers = []; at = 0; me = null; made = null; ask(); show("quiz"); };
  $("start").onclick = $("again").onclick = begin;
  $("pickA").onclick = () => pick("a"); $("pickB").onclick = () => pick("b");
  $("back").onclick = () => { if (at) { at--; ask(); } };
  $("sound").onclick = () => { const on = sound.flip(); $("sound").textContent = on ? "소리 켜짐" : "소리 꺼짐"; $("sound").setAttribute("aria-pressed", on); if (on && $("intro").hidden) sound.play(); };
  let typing; $("nick").oninput = () => { clearTimeout(typing); typing = setTimeout(prepare, 500); };
  $("save").onclick = save; $("share").onclick = share; $("copy").onclick = () => copy("결과 문구를 복사했어요. 카카오톡 대화창에 붙여넣어 주세요.");
  $("shotGo").onclick = async () => { if (!shareFile) return download(); try { await navigator.share({ files: [shareFile] }); } catch (e) { if (e.name !== "AbortError") download(); } };
  $("shotClose").onclick = () => $("shot").close ? $("shot").close() : $("shot").removeAttribute("open");
  window.MbtiGame = { judge, draw }; // 시험용
}
