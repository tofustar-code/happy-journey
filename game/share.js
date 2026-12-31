// 게임 결과와 순위를 자랑하는 카드, 우리 반 띵커벨로 가는 단추. mini.js(와 play.js) 다음에 불러옵니다.
// 띵커벨 주소는 여기에 적지 않습니다. 관리자 페이지의 [반 게시판]에 넣은 주소에서 로그인한 학생의 학년과 반으로 고릅니다(journey.js).
// journey.js를 쓰지 않는 화면(성격 테스트)에서는 board.html이 대신 주소를 골라 넘겨줍니다.
(() => {
  "use strict";
  const el = (tag, text = "", cls = "") => Object.assign(document.createElement(tag), { textContent: text, className: cls }), S = window.Student;
  document.head.append(el("style", `
.tink{display:grid;gap:6px;width:100%;margin-top:14px;padding-top:14px;border-top:2px dashed #f0c6d5;text-align:center}
.tink a{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 10px;min-height:58px;padding:8px 18px;border:3px solid #f2b300;border-radius:99px;background:linear-gradient(#ffe68a,#ffd047);box-shadow:0 4px 0 #d99a00;color:#3d2c00;font-weight:800;font-size:1.08rem;line-height:1.35;text-decoration:none;word-break:keep-all}
.tink a:active{translate:0 2px}.tink a:focus-visible{outline:3px solid #7a5be0;outline-offset:3px}
.tink a b{padding:1px 12px;border-radius:99px;background:#fff;font-size:.92rem}.tink p{margin:0;color:#5a606e;font-size:.9rem;line-height:1.55;word-break:keep-all}
.brag{display:grid;gap:10px;width:100%;margin-top:14px}.brag .btn{width:100%;min-height:54px;font-weight:800}.brag .err{margin:0;color:#b3261e;font-weight:700}.brag .err:empty{display:none}.brag .tink{margin-top:2px}
#shot{width:min(94vw,440px);max-height:94vh;max-height:94dvh;margin:auto;padding:20px;border:0;border-radius:26px;overflow:auto;color:inherit}#shot::backdrop{background:#1d244099}
#shot .btns{display:flex;flex-wrap:wrap}#shot .btn{flex:1 1 120px}#shot #shotGo{flex-basis:100%}#shot h2{font-size:1.3rem}#shot p{font-size:.94rem;line-height:1.55}
#shot img{display:block;width:auto;max-width:100%;max-height:40vh;height:auto;margin:12px auto;border-radius:16px;-webkit-touch-callout:default}`));

  // ---------- 우리 반 띵커벨 ----------
  function paint(box) {
    const J = window.Journey, me = S?.me, room = J ? J.toolRoom({ board: "tinker" }) : me && +me.grade <= 3 && me.fresh !== false ? `${me.grade}학년 ${+me.class_no}반` : "", a = box.querySelector("a");
    a.removeAttribute("data-board"); a.href = "board.html"; a.target = "_blank"; a.rel = "noopener";
    if (J) { const url = J.myBoard("tinker"); if (url) a.href = url; else { a.href = "#"; a.removeAttribute("target"); a.dataset.board = "tinker"; } } // 반을 모르면 journey.js가 반을 고르게 하거나 띵커벨 첫 화면을 엶
    a.replaceChildren(room ? "우리 반 띵커벨에 자랑하기" : "띵커벨에 자랑하기"); if (room) a.append(el("b", room));
    box.querySelector("p").textContent = `그림을 먼저 저장하고 눌러요. 게시판의 내 번호 자리에 그림을 올려요.${me?.student_no ? ` 닉네임 칸에는 이름 대신 ‘${me.student_no}번’이라고 적어요.` : " 닉네임 칸에는 이름 대신 내 번호를 적어요."}`;
  }
  function tink() {
    const box = el("div", "", "tink"); box.append(el("a"), el("p")); paint(box); return box;
  }
  // 관리자가 주소를 바꾸었거나 로그인이 늦게 확인되면 다시 고름
  ["journey:data", "journey:login", "journey:site"].forEach(e => addEventListener(e, () => document.querySelectorAll(".tink").forEach(paint)));

  // ---------- 자랑 카드 ----------
  const day = () => new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" }), FOOT = "두부쌤 진로 플랫폼";
  const LOOK = [["#ff9cc4", "#ffd3e4", "#fff1c9"], ["#8f78e0", "#d6c3ff", "#ffe0ef"], ["#5cc3ba", "#c4f0e4", "#fff6cf"], ["#ff9d7d", "#ffd2a8", "#fff3d2"]];
  function rays(c, x, y) { c.save(); c.translate(x, y); c.fillStyle = "#ffffff38"; for (let i = 0; i < 20; i++) { c.rotate(Math.PI / 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(-62, -1500); c.lineTo(62, -1500); c.fill(); } c.restore(); }
  function lace(c, x, y, w, h, color) { c.fillStyle = color; const dot = (a, b) => { c.beginPath(); c.arc(a, b, 17, 0, 7); c.fill(); }; for (let a = x + 30; a <= x + w - 30; a += (w - 60) / Math.round((w - 60) / 42)) { dot(a, y); dot(a, y + h); } for (let b = y + 30; b <= y + h - 30; b += (h - 60) / Math.round((h - 60) / 42)) { dot(x, b); dot(x + w, b); } }
  function title(p, text, y, size, color, max = 900) { const { c, W } = p; c.save(); c.lineJoin = "round"; c.textAlign = "center"; let q = size; const font = () => { c.font = `800 ${q}px "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`; }; font(); while (q > 34 && c.measureText(text).width > max) { q--; font(); } c.lineWidth = 22; c.strokeStyle = "#fff"; c.shadowColor = "#4a1a3150"; c.shadowBlur = 16; c.shadowOffsetY = 7; c.strokeText(text, W / 2, y); c.shadowColor = "transparent"; c.fillStyle = color; c.fillText(text, W / 2, y); c.restore(); }
  const tone = key => [...key].reduce((a, x) => a + x.charCodeAt(0), 0) % LOOK.length;
  // 결과 카드. d : { game 게임 이름, big 큰 글, word 한마디, sum [[이름, 값]], face, name 닉네임, rank 순위표 순위 }
  async function result(d) {
    const face = d.face || "cheer", sum = (d.sum || []).slice(0, 4), [img] = await Promise.all([Play.picture(`${Play.IMG}${face}.webp`), Play.fonts(JSON.stringify([d, day(), FOOT, "의 기록 나의 위 달성"]))]);
    const look = LOOK[tone(d.game)], rows = Math.ceil(sum.length / 2), H = 1300 + (rows ? rows * 142 + 20 : 0), p = Play.paper(H, look), { cv, c, W, text, wrap, box } = p, INK = ["#c2386f", "#5b3fb5", "#0f7482", "#c2452f"][tone(d.game)];
    rays(c, W / 2, 560);
    box(210, 70, W - 420, 74, 37, INK); text(d.game, W / 2, 121, 40, 800, "#fff", W - 480);
    title(p, d.name ? `${d.name}의 기록` : "나의 기록", 240, 72, INK);
    // 둥근 창 안의 여진이
    c.fillStyle = "#ffd451"; c.save(); c.shadowColor = "#4a1a3150"; c.shadowBlur = 30; c.shadowOffsetY = 12; c.beginPath(); for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24, r = i % 2 ? 262 : 286; c.lineTo(W / 2 + Math.cos(a) * r, 560 + Math.sin(a) * r); } c.fill(); c.restore();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(W / 2, 560, 252, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(W / 2, 560, 238, 0, 7); c.clip(); c.fillStyle = look[1]; c.fillRect(W / 2 - 240, 320, 480, 480); if (img) Mini.draw(c, img, face, W / 2, 800, 590); c.restore();
    [[170, 420, 2.6, "#ff8fb3", -.2], [905, 440, 2.4, "#ff8fb3", .2], [130, 690, 1.8, "#b9a5f3", .2], [950, 700, 2, "#b9a5f3", -.2]].forEach(a => Play.heart(c, ...a)); [[240, 330, 2.2], [850, 320, 1.8], [215, 570, 1.8], [880, 580, 2.2]].forEach(([x, y, s]) => Play.spark(c, x, y, s, "#fff"));
    if (d.rank) { c.save(); c.translate(800, 760); c.rotate(-.12); box(-130, -52, 260, 104, 52, "#e5304f", "#fff"); text(`${d.rank}위!`, 0, 24, 64, 800, "#fff", 230); c.restore(); }
    // 기록판
    c.save(); c.shadowColor = "#4a1a3140"; c.shadowBlur = 28; c.shadowOffsetY = 10; box(76, 868, W - 152, H - 868 - 106, 50, "#fff"); c.restore(); lace(c, 76, 868, W - 152, H - 974, "#fff");
    text(d.big, W / 2, 994, 104, 800, INK, W - 250); wrap(d.word || "", 38, 700, W - 270).slice(0, 2).forEach((l, i) => text(l, W / 2, 1066 + i * 52, 38, 700, "#3a3040", W - 230));
    sum.forEach(([k, v], i) => { const last = i === sum.length - 1 && i % 2 === 0, w = last ? 840 : 410, x = last || i % 2 === 0 ? 120 : 550, y = 1152 + Math.floor(i / 2) * 142; box(x, y, w, 122, 30, look[2]); text(String(k), x + w / 2, y + 44, 30, 700, "#5a606e", w - 30); text(String(v), x + w / 2, y + 98, 48, 800, "#23262f", w - 30); });
    text(day(), W / 2, H - 138, 30, 700, "#5a606e"); text(FOOT, W / 2, H - 44, 34, 800, "#4a2338");
    return cv;
  }
  // 순위 카드. d : { game, title, top [{ rank, name, point, small, me }] }
  async function ranks(d) {
    const top = d.top.slice(0, 10), [img] = await Promise.all([Play.picture(`${Play.IMG}cheer.webp`), Play.fonts(JSON.stringify([d, day(), FOOT, "위 (나) 0123456789"]))]);
    const look = LOOK[tone(d.game)], INK = ["#c2386f", "#5b3fb5", "#0f7482", "#c2452f"][tone(d.game)], H = 640 + top.length * 116, p = Play.paper(H, look), { cv, c, W, text, box } = p;
    rays(c, W / 2, 330); box(210, 70, W - 420, 74, 37, INK); text(d.game, W / 2, 121, 40, 800, "#fff", W - 480); title(p, d.title, 240, 72, INK);
    if (img) Mini.draw(c, img, "cheer", W / 2, 486, 290);
    c.save(); c.shadowColor = "#4a1a3140"; c.shadowBlur = 28; c.shadowOffsetY = 10; box(66, 472, W - 132, top.length * 116 + 40, 46, "#fff"); c.restore(); lace(c, 66, 472, W - 132, top.length * 116 + 40, "#fff");
    top.forEach((r, i) => {
      const y = 492 + i * 116, m = { 1: ["#ffc72e", "#d99200"], 2: ["#cfd7e4", "#8390a6"], 3: ["#e39a63", "#96501f"] }[r.rank];
      box(90, y + 6, W - 180, 104, 30, r.me ? "#ffe6ef" : i % 2 ? "#fff" : "#fbf7ff", r.me ? "#f08bad" : "");
      c.beginPath(); c.arc(156, y + 58, 38, 0, 7); c.fillStyle = m ? m[0] : "#efe6f5"; c.fill(); if (m) { c.lineWidth = 6; c.strokeStyle = m[1]; c.stroke(); } text(String(r.rank), 156, y + 74, 44, 800, "#23262f", 60);
      text(r.name + (r.me ? " (나)" : ""), 222, y + (r.small ? 54 : 72), 42, 800, "#23262f", 470, "left"); if (r.small) text(r.small, 222, y + 93, 26, 600, "#5a606e", 480, "left"); text(r.point, W - 124, y + 74, 44, 800, INK, 250, "right");
    });
    text(`${day()} · ${FOOT}`, W / 2, H - 46, 32, 800, "#4a2338");
    return cv;
  }
  // 저장 단추와 띵커벨 단추 한 벌. make : 캔버스를 돌려주는 함수, file : 파일 이름(함수도 됨)
  function bar(label, make, file) {
    const box = el("div", "", "brag"), b = Object.assign(el("button", label, "btn gold"), { type: "button" }), err = el("p", "", "err"); err.setAttribute("role", "status");
    b.onclick = () => Play.save(b, make, String(typeof file === "function" ? file() : file).replace(/[\\/:*?"<>|\s]/g, ""), t => { err.textContent = t; });
    box.append(b, err, tink()); return box;
  }
  window.Share = { tink, result, ranks, bar };
})();
