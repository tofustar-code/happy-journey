// 활동 결과를 그림 한 장(PNG)으로 만들어 보여 줍니다. '이미지 저장' 단추를 처음 누를 때만 내려받습니다.
// 쓰는 법 : Journey.image({ from: 활동 이름, title: 큰 제목, sub: 짧은 설명, pose: 여진이 그림, rows: [[제목, 내용], ...] })
// 그림은 이 기기 안에서만 만들고 서버로 보내지 않습니다. 학생 이름은 직접 골랐을 때만 넣습니다.
(() => {
  "use strict";
  const J = window.Journey, W = 1080, PAD = 64, IN = 44, MAX = 9000; // MAX : 아이패드에서도 그릴 수 있는 높이
  const INK = "#23262f", SUB = "#5a606e", NAVY = "#c2386f", LINE = "#e3e7f0";
  const FACE = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const picture = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

  // 띄어쓰기에서 먼저 줄을 나누고, 긴 낱말은 글자에서 나눔
  function split(c, text, max) {
    const out = [];
    for (const para of String(text).replace(/\r/g, "").trim().split("\n")) {
      let now = "";
      for (const word of para.replace(/\s+/g, " ").split(/(?<= )/)) {
        if (now && c.measureText(now + word.trimEnd()).width > max) { out.push(now.trimEnd()); now = ""; }
        for (const ch of word) { if (now && c.measureText(now + ch).width > max) { out.push(now); now = ""; } now += ch; }
      }
      out.push(now.trimEnd());
    }
    return out;
  }
  function paint(c, d, pics, name) {
    const write = (text, x, y, max, size, weight, color, gap = 1.5, bottom = Infinity) => {
      c.font = `${weight} ${size}px ${FACE}`; c.fillStyle = color;
      let lines = split(c, text, max);
      const room = Math.max(1, Math.floor((bottom - y) / (size * gap)));
      if (lines.length > room) { lines = lines.slice(0, room); lines[room - 1] = lines[room - 1].slice(0, -1) + "…"; }
      lines.forEach((t, i) => c.fillText(t, x, y + i * size * gap));
      return lines.length * size * gap;
    };
    c.textBaseline = "top"; c.textAlign = "left";
    c.fillStyle = "#ffe9f0"; c.fillRect(0, 0, W, c.canvas.height);

    // 머리 : 활동 이름, 제목, 여진이
    const high = 250, wide = pics.me ? pics.me.width * high / pics.me.height : 0, left = W - PAD * 2 - (wide ? wide + 30 : 0);
    let y = PAD;
    y += write(d.from, PAD, y, left, 30, 700, NAVY) + 8;
    y += write(d.title, PAD, y, left, 58, 800, INK, 1.28) + 10;
    const sub = [name, d.sub].filter(Boolean).join(" · ");
    if (sub) y += write(sub, PAD, y, left, 30, 500, SUB) + 6;
    y = Math.max(y + 26, PAD + high - 12);
    if (pics.me) c.drawImage(pics.me, W - PAD - wide, y - high, wide, high);

    // 내용 : 흰 카드 한 장 안에 차례로
    const end = c.canvas.height - 116;
    c.beginPath(); c.roundRect(PAD - 20, y, W - PAD * 2 + 40, Math.max(0, end - y), 28); c.fillStyle = "#fff"; c.fill();
    y += IN;
    const x = PAD - 20 + IN, max = W - x * 2;
    for (const [i, [head, text]] of d.rows.entries()) {
      if (y > MAX - 260) break;
      if (i) { c.fillStyle = LINE; c.fillRect(x, y, max, 2); y += 30; }
      if (head) y += write(head, x, y, max, 28, 700, NAVY) + 6;
      y += write(text, x, y, max, 33, 500, INK, 1.55, MAX - 170) + 26;
    }
    y += IN - 26 + 34;
    write(`두부쌤 진로 플랫폼 · 행복한 진로 여행스케치 · ${J.today().replaceAll("-", ".")}`, PAD, y, W - PAD * 2, 25, 500, SUB);
    return y + 82;
  }
  async function draw(d, name) {
    const me = d.pose ? await picture(`${J.BASE}assets/img/${d.pose}.webp`) : null;
    const all = JSON.stringify([d, name, "두부쌤 진로 플랫폼 · 행복한 진로 여행스케치 0123456789.…"]);
    await Promise.race([Promise.allSettled([500, 700, 800].map(w => document.fonts.load(`${w} 30px "Pretendard Variable"`, all))), new Promise(ok => setTimeout(ok, 5000))]);
    const canvas = document.createElement("canvas"), c = canvas.getContext("2d");
    canvas.width = W; canvas.height = 10;
    canvas.height = Math.ceil(paint(c, d, { me }, name)); // 먼저 그려 높이를 잰 뒤 그 높이로 다시 그림
    paint(c, d, { me }, name);
    return new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new Error("그림을 만들지 못했어요.")), "image/png"));
  }

  const css = `.shot-box{width:min(94vw,520px);max-height:92vh;overflow:auto;margin:auto;padding:22px;border:0;border-radius:18px;background:#fff;color:${INK};font:400 16px/1.6 ${FACE}}
.shot-box::backdrop{background:rgba(29,36,64,.5)}.shot-box h2{margin:0;font-size:1.35rem;font-weight:800}.shot-box p{margin:4px 0 0;color:${SUB}}
.shot-box img{display:block;width:100%;height:auto;margin:14px 0;border:1px solid ${LINE};border-radius:13px}
.shot-box label{display:flex;gap:10px;align-items:center;min-height:44px;margin:8px 0 0;font-weight:700;cursor:pointer}.shot-box input{width:22px;height:22px;margin:0}
.shot-box .tink{margin-top:30px}.shot-box div:not(.tink){position:sticky;bottom:-22px;display:flex;gap:10px;margin:0 -22px -22px;padding:12px 22px 20px;background:#fff}.shot-box div:not(.tink)>*{flex:1;display:grid;place-items:center;min-height:50px;border:1px solid #e6c3d0;border-radius:13px;background:#fff;color:${INK};font:700 16px/1.3 ${FACE};text-decoration:none;cursor:pointer}
.shot-box div:not(.tink)>a{background:${NAVY};border-color:${NAVY};color:#fff}`;

  async function open(d) {
    if (!document.getElementById("shotCss")) document.head.append(Object.assign(document.createElement("style"), { id: "shotCss", textContent: css }));
    const first = await draw(d, ""), box = document.createElement("dialog");
    box.className = "shot-box"; box.setAttribute("aria-labelledby", "shotBoxTitle");
    box.innerHTML = `<h2 id="shotBoxTitle">이미지가 완성됐어요</h2><p>‘내려받기’를 누르세요. 아이패드나 휴대폰에서는 그림을 길게 눌러 사진에 저장할 수 있어요.</p>${J.me ? '<label><input type="checkbox">그림에 내 이름 넣기</label>' : ""}<img alt=""><div><a>내려받기</a><button type="button">닫기</button></div>`;
    const img = box.querySelector("img"), link = box.querySelector("a"), tick = box.querySelector("input");
    img.alt = `${d.title} 이미지`;
    let url = "", turn = 0;
    const show = blob => { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); img.src = link.href = url; };
    link.download = `${d.from}_${d.title}_${J.today()}.png`.replace(/[\\/:*?"<>|\s]+/g, " ").slice(0, 90);
    show(first);
    if (tick) tick.onchange = async () => { const mine = ++turn, blob = await draw(d, tick.checked ? J.me.name : ""); if (mine === turn && box.isConnected) show(blob); };
    box.querySelector("button").onclick = () => box.close();
    box.onclose = () => { box.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
    if (window.Share) box.append(window.Share.tink()); // 게임에서는 맨 아래에 우리 반 띵커벨 단추
    document.body.append(box); box.showModal();
  }
  window.Shot = { open };
})();
