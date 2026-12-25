// 여권 사진 고르기 : 사진을 끌고 키워 얼굴을 맞춘 뒤 작은 그림(JPG)으로 줄입니다. '사진 바꾸기'를 처음 누를 때만 내려받습니다.
// 사진은 이 기기에만 저장하고 서버로 보내지 않습니다.
(() => {
  "use strict";
  const W = 360, H = 450;
  const css = `.crop{width:min(94vw,400px);max-height:94vh;overflow:auto;margin:auto;padding:22px;border:0;border-radius:18px;background:#fff}.crop::backdrop{background:rgba(29,36,64,.5)}
.crop canvas{display:block;width:min(100%,264px);height:auto;margin:14px auto;border-radius:16px;background:#e8f0fd;touch-action:none;cursor:grab}
.crop label{display:grid;gap:6px;font-weight:700}.crop input{width:100%;height:32px;accent-color:#2456c9}.crop .btns{margin-top:14px}`;

  // 고른 파일을 열어 맞춘 그림 주소를 돌려줌. 그만두면 "", 열 수 없는 파일이면 오류
  window.Photo = async file => {
    const url = URL.createObjectURL(file), img = new Image();
    try {
      await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error("이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.")); img.src = url; });
      if (!document.getElementById("cropCss")) document.head.append(Object.assign(document.createElement("style"), { id: "cropCss", textContent: css }));
      const d = document.createElement("dialog");
      d.className = "crop"; d.setAttribute("aria-labelledby", "cropTitle");
      d.innerHTML = `<h2 id="cropTitle">얼굴을 가운데에 맞춰요</h2><p>사진을 끌어 옮기고, 아래 막대로 크기를 바꿔요.</p><canvas width="${W}" height="${H}" tabindex="0" role="img" aria-label="여권 사진 미리 보기. 화살표 키로도 옮길 수 있어요."></canvas><label>크기<input type="range" min="1" max="4" step="0.02" value="1"></label><div class="btns"><button class="btn main" type="button">이 사진으로 하기</button><button class="btn" type="button">그만두기</button></div>`;
      const canvas = d.querySelector("canvas"), c = canvas.getContext("2d"), range = d.querySelector("input"), [yes, no] = d.querySelectorAll("button");
      const fit = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      let x = W / 2, y = H / 2, from = null; // 사진 한가운데가 놓일 자리
      const paint = () => {
        const w = img.naturalWidth * fit * range.value, h = img.naturalHeight * fit * range.value;
        x = Math.min(w / 2, Math.max(W - w / 2, x)); y = Math.min(h / 2, Math.max(H - h / 2, y)); // 빈 곳이 보이지 않게
        c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = "high";
        c.drawImage(img, x - w / 2, y - h / 2, w, h);
      };
      let old = 1;
      range.oninput = () => { const k = range.value / old; old = +range.value; x = W / 2 + (x - W / 2) * k; y = H / 2 + (y - H / 2) * k; paint(); };
      canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY]; };
      canvas.onpointermove = e => { if (!from) return; const k = W / canvas.clientWidth; x += (e.clientX - from[0]) * k; y += (e.clientY - from[1]) * k; from = [e.clientX, e.clientY]; paint(); };
      canvas.onpointerup = canvas.onpointercancel = () => { from = null; };
      canvas.onkeydown = e => { const m = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (m) { e.preventDefault(); x += m[0]; y += m[1]; paint(); } };
      paint(); document.body.append(d); d.showModal();
      return await new Promise(ok => {
        let out = "";
        yes.onclick = () => { out = canvas.toDataURL("image/jpeg", .85); d.close(); };
        no.onclick = () => d.close();
        d.onclose = () => { d.remove(); ok(out); };
      });
    } finally { URL.revokeObjectURL(url); }
  };
})();
