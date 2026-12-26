// 안내장 : 받는 사람마다 한 장씩 그려 출력, PDF 내려받기, 텍스트 복사를 합니다. (관리자 페이지에서만 불러옴)
// 모두 이 브라우저 안에서 그리며, 이름과 임시 핀번호를 다른 곳으로 보내거나 저장하지 않습니다. 창을 닫으면 번호는 다시 볼 수 없습니다.
// Letter.open({ title, file, per, list: [{ kind, seat, name, tail, url, code: { label, value, note }, side, steps: [], foot }] })
(() => {
  "use strict";
  const J = Journey, W = 620, H = 877; // 카드 한 장(A6 비율). 두 배로 그리면 A4가 됨
  const PAPER = { 1: { cols: 1, rows: 1, wide: false }, 2: { cols: 2, rows: 1, wide: true }, 4: { cols: 2, rows: 2, wide: false } };
  const BODY = '"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif', SHOW = `Jua,${BODY}`;
  const INK = "#23262f", SUB = "#5a606e", PINK = "#c2386f";
  const short = url => url.replace(/^https?:\/\//, "").replace(/index\.html/, "").replace(/[?#].*$/, "");

  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.letters{width:min(96vw,980px);height:min(94vh,1200px);max-height:none;margin:auto;padding:0;border:0;border-radius:22px;background:#fff;color:${INK}}
.letters[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}.letters::backdrop{background:rgba(29,36,64,.55)}
.letters header{padding:18px 20px 14px;border-bottom:1px solid #f5dfe7;display:grid;gap:12px}
.letters header p{color:${SUB}}.letters header p.warn{color:#8a1f3a;font-weight:700}
.letters .see{overflow:auto;padding:18px;background:#f4eef1;display:grid;gap:16px;justify-items:center;align-content:start}
.letters .see img{display:block;width:min(100%,560px);height:auto;background:#fff;box-shadow:0 6px 18px -10px #0006}
.letters .per{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#printBox{display:none}
@media print{body.printing>*:not(#printBox){display:none!important}body.printing{padding:0!important;margin:0;background:#fff}body.printing #printBox{display:block}#printBox img{display:block;width:100vw;height:auto;break-after:page;break-inside:avoid}#printBox img:last-child{break-after:auto}}` }));

  // ---------- 그리기 ----------
  function wrap(c, text, max) {
    const out = [];
    let line = "";
    const push = w => { // 띄어쓰기 없이 긴 낱말(주소)은 글자 단위로 자름
      for (const ch of w) { if (c.measureText(line + ch).width > max && line) { out.push(line); line = ""; } line += ch; }
    };
    String(text).split(" ").forEach(w => {
      const next = line ? line + " " + w : w;
      if (c.measureText(next).width <= max) line = next; else { if (line) out.push(line); line = ""; push(w); }
    });
    if (line) out.push(line);
    return out;
  }
  const heart = (c, x, y, s, color) => { c.fillStyle = color; c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.3, y, x - s * .7, y - s * .9, x, y - s * .2); c.bezierCurveTo(x + s * .7, y - s * .9, x + s * 1.3, y, x, y + s * .9); c.fill(); };
  function qr(c, url, x, y, size) {
    const m = QrMatrix(url), k = size / (m.length + 8);
    c.fillStyle = "#fff"; c.fillRect(x, y, size, size); c.fillStyle = "#000";
    m.forEach((row, j) => row.forEach((on, i) => { if (on) c.fillRect(x + (i + 4) * k, y + (j + 4) * k, k + .35, k + .35); }));
  }
  function card(c, v) {
    const L = 38, R = W - 38;
    c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
    // 체크무늬 머리
    c.save(); c.beginPath(); c.roundRect(18, 18, W - 36, H - 36, 26); c.clip();
    c.fillStyle = "#ffe0ea"; c.fillRect(18, 18, W, 122); c.fillStyle = "#ffffff80";
    for (let x = 18; x < W; x += 36) c.fillRect(x, 18, 18, 122);
    for (let y = 18; y < 140; y += 36) c.fillRect(18, y, W, 18);
    c.restore();
    c.strokeStyle = "#e3b9c9"; c.lineWidth = 2; c.beginPath(); c.roundRect(18, 18, W - 36, H - 36, 26); c.stroke();
    heart(c, R - 26, 62, 17, "#f0709a"); heart(c, R - 58, 88, 10, "#f7a3bd");
    c.textBaseline = "alphabetic"; c.textAlign = "left";
    c.fillStyle = INK; c.font = `700 20px ${BODY}`; c.fillText("두부쌤 진로 플랫폼", L, 58);
    c.fillStyle = PINK; c.font = `400 46px ${SHOW}`; c.fillText(v.kind, L, 112);
    // 받는 사람
    let y = 180;
    if (v.seat) { c.fillStyle = SUB; c.font = `600 22px ${BODY}`; c.fillText(v.seat, L, y); y += 46; } else y += 24;
    let size = 42; c.font = `400 ${size}px ${SHOW}`;
    const tail = v.tail || "", width = () => { c.font = `400 ${size}px ${SHOW}`; const a = c.measureText(v.name).width; c.font = `600 ${size * .55}px ${BODY}`; return a + 10 + c.measureText(tail).width; };
    while (width() > R - L && size > 24) size -= 2;
    c.fillStyle = INK; c.font = `400 ${size}px ${SHOW}`; c.fillText(v.name, L, y);
    const after = L + c.measureText(v.name).width + 10; c.font = `600 ${size * .55}px ${BODY}`; c.fillText(tail, after, y);
    // QR코드와 핀번호
    y = 250; const Q = 212;
    c.strokeStyle = "#e3b9c9"; c.lineWidth = 2; c.strokeRect(L, y, Q, Q); qr(c, v.url, L + 3, y + 3, Q - 6);
    const bx = L + Q + 18, bw = R - bx;
    c.fillStyle = "#fff4d2"; c.beginPath(); c.roundRect(bx, y, bw, Q, 20); c.fill();
    if (v.code) {
      c.textAlign = "center"; const mid = bx + bw / 2;
      c.fillStyle = INK; c.font = `700 22px ${BODY}`; c.fillText(v.code.label, mid, y + 44);
      let s = 74; do { c.font = `400 ${s}px ${SHOW}`; s -= 2; } while (c.measureText(v.code.value).width > bw - 26);
      c.fillText(v.code.value, mid, y + 122);
      c.fillStyle = SUB; c.font = `500 18px ${BODY}`; wrap(c, v.code.note, bw - 30).slice(0, 2).forEach((t, i) => c.fillText(t, mid, y + 160 + i * 25));
      c.textAlign = "left";
    } else {
      c.fillStyle = INK; c.font = `600 21px ${BODY}`;
      const t = wrap(c, v.side, bw - 40); t.slice(0, 6).forEach((x, i) => c.fillText(x, bx + 20, y + Q / 2 - (t.length - 1) * 15 + 7 + i * 30));
    }
    y += Q + 36;
    c.fillStyle = SUB; c.font = `600 17px ${BODY}`; c.fillText("QR코드가 안 되면 주소를 적어요", L, y); y += 28;
    c.fillStyle = PINK; c.font = `700 19px ${BODY}`; wrap(c, short(v.url), R - L).forEach(t => { c.fillText(t, L, y); y += 26; });
    y += 14;
    // 순서 : 넘치면 글자를 조금씩 줄임
    const floor = H - 44, room = floor - y;
    let f = 27, plan;
    for (;; f--) {
      c.font = `500 ${f}px ${BODY}`; const steps = v.steps.map(t => wrap(c, t, R - L - 38));
      c.font = `500 ${Math.min(17, f)}px ${BODY}`; const foot = wrap(c, v.foot || "", R - L);
      plan = { steps, foot, line: f * 1.45, need: steps.reduce((a, t) => a + t.length * f * 1.45 + 9, 0) + 12 + foot.length * 24 };
      if (plan.need <= room || f <= 14) break;
    }
    plan.steps.forEach((t, i) => {
      c.fillStyle = PINK; c.beginPath(); c.arc(L + 13, y + 4, 14, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.font = `700 17px ${BODY}`; c.textAlign = "center"; c.fillText(i + 1, L + 13, y + 10); c.textAlign = "left";
      c.fillStyle = INK; c.font = `500 ${f}px ${BODY}`; t.forEach(x => { c.fillText(x, L + 38, y + 4 + f * .36); y += plan.line; }); y += 9;
    });
    c.fillStyle = SUB; c.font = `500 ${Math.min(17, f)}px ${BODY}`; plan.foot.forEach((t, i) => c.fillText(t, L, floor - (plan.foot.length - 1 - i) * 24));
  }
  async function fonts(list) {
    const text = [...new Set(list.map(v => [v.kind, v.seat, v.name, v.tail, v.side, v.foot, ...v.steps, v.code && Object.values(v.code).join("")].join("") + "두부쌤진로플랫폼QR코드가안되면주소를적어요0123456789").join(""))].join("");
    try { await Promise.race([Promise.all([document.fonts.load("40px Jua", text), ...[500, 600, 700].map(w => document.fonts.load(`${w} 20px "Pretendard Variable"`, text))]), new Promise(r => setTimeout(r, 8000))]); } catch { /* 기본 글꼴로 그림 */ }
  }
  const sheets = (list, per) => Array.from({ length: Math.ceil(list.length / per) }, (_, i) => list.slice(i * per, i * per + per));
  // 한 쪽 그리기. dense는 1mm에 몇 점인지 정하는 배율 (화면 1, 출력과 PDF 2)
  function page(list, per, dense) {
    const p = PAPER[per], w = p.wide ? 1754 : 1240, h = p.wide ? 1240 : 1754, el = document.createElement("canvas"), c = el.getContext("2d");
    el.width = w * dense; el.height = h * dense; c.scale(dense, dense); c.fillStyle = "#fff"; c.fillRect(0, 0, w, h);
    const k = w / p.cols / W;
    list.forEach((v, i) => { c.save(); c.translate(i % p.cols * w / p.cols, Math.floor(i / p.cols) * h / p.rows); c.scale(k, k); card(c, v); c.restore(); });
    if (per > 1) { c.strokeStyle = "#b9b9c2"; c.lineWidth = 1; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); if (per === 4) { c.moveTo(0, h / 2); c.lineTo(w, h / 2); } c.stroke(); } // 자르는 선
    return el;
  }
  const blob = (el, type = "image/jpeg") => new Promise((ok, no) => el.toBlob(b => { el.width = el.height = 0; b ? ok(b) : no(new Error("그림을 만들지 못했어요.")); }, type, .9));

  // 그림을 한 쪽에 하나씩 담은 PDF
  async function pdf(images, wide) {
    const parts = [], at = [], enc = new TextEncoder(), [w, h] = wide ? [842, 595] : [595, 842];
    let size = 0;
    const put = x => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); size += b.length; };
    const obj = (n, head, data) => { at[n] = size; put(`${n} 0 obj\n${head}\n`); if (data) { put("stream\n"); put(data); put("\nendstream\n"); } put("endobj\n"); };
    put("%PDF-1.4\n");
    obj(1, "<</Type/Catalog/Pages 2 0 R>>");
    obj(2, `<</Type/Pages/Count ${images.length}/Kids[${images.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}]>>`);
    for (const [i, im] of images.entries()) {
      const n = 3 + i * 3, draw = `q ${w} 0 0 ${h} 0 0 cm /P Do Q`, data = new Uint8Array(await im.blob.arrayBuffer());
      obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Contents ${n + 1} 0 R/Resources<</XObject<</P ${n + 2} 0 R>>>>>>`);
      obj(n + 1, `<</Length ${draw.length}>>`, draw);
      obj(n + 2, `<</Type/XObject/Subtype/Image/Width ${im.w}/Height ${im.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${data.length}>>`, data);
    }
    const start = size, count = at.length;
    put(`xref\n0 ${count}\n0000000000 65535 f \n${at.slice(1).map(x => String(x).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`);
    return new Blob(parts, { type: "application/pdf" });
  }
  function save(b, name) {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(b), download: name });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  const say = v => [`[두부쌤 진로 플랫폼 ${v.kind}]`, [v.seat, v.name + (v.tail ? " " + v.tail : "")].filter(Boolean).join(" "), `주소: ${v.url}`, v.code ? `${v.code.label}: ${v.code.value} (${v.code.note})` : v.side, ...v.steps.map((t, i) => `${i + 1}. ${t}`), v.foot].filter(Boolean).join("\n");

  async function open({ title, file, per = 4, list }) {
    const d = document.createElement("dialog"), secret = list.some(v => v.once);
    let busy = false, kept = !secret, urls = [];
    d.className = "letters"; d.setAttribute("aria-label", title);
    d.innerHTML = `<header><h2>${J.esc(title)} ${list.length}장</h2>${secret ? '<p class="warn">번호는 지금 한 번만 보여요. 닫기 전에 출력하거나 내려받아 주세요.</p>' : ""}
      <div class="per"><b>A4 한 쪽에</b><div class="chips" role="group" aria-label="A4 한 쪽에 몇 장">${[1, 2, 4].map(n => `<button type="button" data-per="${n}">${n}장</button>`).join("")}</div></div>
      <div class="btns"><button class="btn main" type="button" data-do="print">출력</button><button class="btn" type="button" data-do="pdf">PDF 내려받기</button>${list.length === 1 ? '<button class="btn" type="button" data-do="png">그림 내려받기</button>' : ""}<button class="btn" type="button" data-do="copy">텍스트 복사</button><button class="btn" type="button" data-do="close">닫기</button></div>
      <p role="status" data-tell></p></header><div class="see" tabindex="0" aria-label="미리 보기"></div>`;
    const see = d.querySelector(".see"), tell = t => { d.querySelector("[data-tell]").textContent = t; };
    async function look() {
      d.querySelectorAll("[data-per]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.per === per)));
      const all = sheets(list, per); see.replaceChildren(); urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
      for (const s of all.slice(0, 3)) { const u = URL.createObjectURL(await blob(page(s, per, 1))); urls.push(u); see.append(Object.assign(new Image(), { src: u, alt: `안내장 미리 보기: ${s.map(v => [v.seat, v.name].filter(Boolean).join(" ")).join(", ")}` })); }
      if (all.length > 3) see.append(Object.assign(document.createElement("p"), { textContent: `모두 ${all.length}쪽이에요. 여기에는 세 쪽만 보여요.` }));
    }
    async function draw() {
      const all = sheets(list, per), out = [];
      for (const [i, s] of all.entries()) { tell(`${all.length}쪽 가운데 ${i + 1}쪽을 그리고 있어요.`); const el = page(s, per, 1.6), w = el.width, h = el.height; out.push({ w, h, blob: await blob(el) }); await new Promise(r => setTimeout(r)); }
      return out;
    }
    async function print() {
      const images = await draw(), box = Object.assign(document.createElement("div"), { id: "printBox" }), css = Object.assign(document.createElement("style"), { textContent: `@page{size:A4 ${PAPER[per].wide ? "landscape" : "portrait"};margin:0}` });
      const links = images.map(x => URL.createObjectURL(x.blob));
      for (const u of links) { const im = Object.assign(new Image(), { src: u, alt: "" }); await im.decode(); box.append(im); }
      document.head.append(css); document.body.append(box); document.body.classList.add("printing"); tell("");
      const done = () => { removeEventListener("afterprint", done); document.body.classList.remove("printing"); box.remove(); css.remove(); links.forEach(u => URL.revokeObjectURL(u)); };
      addEventListener("afterprint", done);
      window.print();
    }
    const work = {
      print, copy: async () => tell(await J.copyIn(d, list.map(say).join("\n\n────────\n\n")) ? `${list.length}장의 내용을 복사했어요.` : "복사하지 못했어요."),
      pdf: async () => { save(await pdf(await draw(), PAPER[per].wide), `${file || title}.pdf`); tell("PDF를 내려받았어요."); },
      png: async () => { const el = document.createElement("canvas"); el.width = W * 2; el.height = H * 2; const c = el.getContext("2d"); c.scale(2, 2); card(c, list[0]); save(await blob(el, "image/png"), `${file || title}.png`); tell("그림을 내려받았어요."); }
    };
    const leave = () => { if (!busy && (kept || confirm("아직 출력하거나 내려받지 않았어요.\n닫으면 이 번호는 다시 볼 수 없어요. 닫을까요?"))) d.close(); };
    d.oncancel = e => { e.preventDefault(); leave(); };
    d.onclick = async e => {
      const b = e.target.closest("button"); if (!b || busy) return;
      if (b.dataset.do === "close") return leave();
      const all = [...d.querySelectorAll("button")]; busy = true; all.forEach(x => { x.disabled = true; });
      try { if (b.dataset.per) { per = +b.dataset.per; await look(); } else { await work[b.dataset.do](); kept = true; } }
      catch (x) { console.error(x); tell("만들지 못했어요. 잠시 뒤 다시 해 주세요."); }
      finally { busy = false; all.forEach(x => { x.disabled = false; }); b.focus(); }
    };
    d.onclose = () => { urls.forEach(u => URL.revokeObjectURL(u)); d.remove(); };
    document.body.append(d); d.showModal(); tell("안내장을 그리고 있어요.");
    await fonts(list); await look(); tell("");
  }
  window.Letter = { open };
})();
