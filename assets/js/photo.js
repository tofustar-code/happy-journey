// 여권 사진 고르기 : 사진을 끌고 키우거나 줄여 얼굴을 맞춘 뒤 작은 그림(JPG)으로 줄입니다. 처음 쓸 때만 내려받습니다.
// 사진은 이 기기에만 저장하고 서버로 보내지 않습니다.
(() => {
  "use strict";
  const W = 360, H = 450, MIN = .5, MAX = 5, BIG = 1000;
  const css = `.crop{width:min(94vw,400px);max-height:94vh;overflow:auto;margin:auto;padding:22px;border:0;border-radius:18px;background:#fff}.crop::backdrop{background:rgba(29,36,64,.5)}
.crop canvas{display:block;width:min(100%,264px,42vh);height:auto;margin:14px auto;border-radius:16px;background:#e8f0fd;touch-action:none;cursor:grab}.crop canvas:active{cursor:grabbing}
.crop .size{display:grid;grid-template-columns:48px minmax(0,1fr) 48px;gap:10px;align-items:center}.crop .size .btn{padding:0;min-height:48px;font-size:1.5rem}.crop input{width:100%;height:44px;margin:0;accent-color:#2456c9}.crop .btns{margin-top:14px}`;
  const open = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("이 사진은 열 수 없는 형식이에요. JPG나 PNG 사진을 골라 주세요. (아이폰의 HEIC 사진은 컴퓨터에서 열리지 않을 수 있어요)")); i.src = src; });

  // from : 새로 고른 파일, 또는 전에 저장한 { raw, at }. 맞춘 결과 { v: 여권 그림, raw: 줄인 원본, at: 위치와 크기 }를 돌려줌. 그만두면 null
  window.Photo = async from => {
    const isFile = from instanceof Blob, url = isFile ? URL.createObjectURL(from) : from.raw;
    let img;
    try { img = await open(url); } finally { if (isFile) URL.revokeObjectURL(url); }
    // 큰 사진은 먼저 줄여 두어 가볍게 움직이고, 나중에 다시 맞출 때도 씀
    const small = Math.min(1, BIG / Math.max(img.naturalWidth, img.naturalHeight)), pic = document.createElement("canvas");
    pic.width = Math.max(1, Math.round(img.naturalWidth * small)); pic.height = Math.max(1, Math.round(img.naturalHeight * small));
    const p = pic.getContext("2d"); p.fillStyle = "#fff"; p.fillRect(0, 0, pic.width, pic.height); p.imageSmoothingQuality = "high"; p.drawImage(img, 0, 0, pic.width, pic.height);

    if (!document.getElementById("cropCss")) document.head.append(Object.assign(document.createElement("style"), { id: "cropCss", textContent: css }));
    const d = document.createElement("dialog");
    d.className = "crop"; d.setAttribute("aria-labelledby", "cropTitle");
    d.innerHTML = `<h2 id="cropTitle">얼굴을 가운데에 맞춰요</h2><p>사진을 끌어 옮기고, － ＋로 크기를 바꿔요.</p><canvas width="${W}" height="${H}" tabindex="0" role="img" aria-label="여권 사진 미리 보기. 화살표 키로도 옮길 수 있어요."></canvas><div class="size"><button class="btn" type="button" aria-label="작게">－</button><input type="range" min="${MIN}" max="${MAX}" step="0.01" aria-label="사진 크기"><button class="btn" type="button" aria-label="크게">＋</button></div><div class="btns"><button class="btn main" type="button">이 사진으로 하기</button><button class="btn" type="button">그만두기</button></div>`;
    const canvas = d.querySelector("canvas"), c = canvas.getContext("2d"), range = d.querySelector("input"), [less, more, yes, no] = d.querySelectorAll("button");
    const fit = Math.max(W / pic.width, H / pic.height);
    let [x, y, z] = from.at || [W / 2, H / 2, 1]; // 사진 한가운데가 놓일 자리와 크기
    const paint = () => {
      const w = pic.width * fit * z, h = pic.height * fit * z;
      x = Math.min(W / 2 + w / 2, Math.max(W / 2 - w / 2, x)); y = Math.min(H / 2 + h / 2, Math.max(H / 2 - h / 2, y)); // 사진이 틀 밖으로 사라지지 않게만 막음
      range.value = z; c.fillStyle = "#e8f0fd"; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = "high"; c.drawImage(pic, x - w / 2, y - h / 2, w, h);
    };
    const zoom = to => { to = Math.min(MAX, Math.max(MIN, to)); x = W / 2 + (x - W / 2) * to / z; y = H / 2 + (y - H / 2) * to / z; z = to; paint(); };
    range.oninput = () => zoom(+range.value);
    less.onclick = () => zoom(z - .15); more.onclick = () => zoom(z + .15);
    canvas.addEventListener("wheel", e => { e.preventDefault(); zoom(z * (e.deltaY < 0 ? 1.08 : .93)); }, { passive: false });
    // 한 손가락(마우스)은 옮기기, 두 손가락은 크기 바꾸기
    const hands = new Map(), far = () => { const [a, b] = [...hands.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
    canvas.onpointerdown = e => { e.preventDefault(); canvas.focus(); hands.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ } };
    canvas.onpointermove = e => {
      const last = hands.get(e.pointerId); if (!last) return;
      const before = hands.size === 2 && far(), k = W / canvas.clientWidth / hands.size;
      hands.set(e.pointerId, [e.clientX, e.clientY]);
      x += (e.clientX - last[0]) * k; y += (e.clientY - last[1]) * k;
      if (before) zoom(z * far() / before); else paint();
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = e => { hands.delete(e.pointerId); };
    canvas.onkeydown = e => { const m = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (m) { e.preventDefault(); x += m[0]; y += m[1]; paint(); } };
    document.body.append(d); d.showModal(); paint();
    return new Promise(ok => {
      let out = null;
      yes.onclick = () => { out = { v: canvas.toDataURL("image/jpeg", .85), raw: isFile ? pic.toDataURL("image/jpeg", .82) : from.raw, at: [x, y, z] }; d.close(); };
      no.onclick = () => d.close();
      d.onclose = () => { d.remove(); ok(out); };
    });
  };
})();
