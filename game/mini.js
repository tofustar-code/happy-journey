// 미니 게임이 함께 쓰는 도구 : 크기가 늘 같은 여진이 얼굴, 왕관과 메달, 순위 목록, 서버에 묻기. student.js 다음에 불러옵니다. (꾸밈은 mini.css)
(() => {
  "use strict";
  // 그림의 [너비, 높이, 머리끝, 턱끝, 얼굴 가운데]. 그림을 바꾸면 다시 재고, mini.css의 .yj-이름 값도 함께 고칩니다.
  // peek는 그림에 검은 세로선이 있어 쓰지 않습니다.
  const FACE = {
    happy: [300, 275, 2, 240, 155], wink: [300, 219, 2, 183, 167], power: [287, 270, 2, 237, 134], thumb: [300, 279, 5, 238, 150], cheer: [300, 258, 2, 213, 150],
    heart: [300, 333, 0, 247, 147], star: [300, 341, 0, 220, 155], mega: [300, 253, 2, 209, 172], read: [300, 224, 2, 191, 166]
  };
  const IMG = "../assets/img/", esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), num = n => (+n).toLocaleString("ko-KR");
  const METAL = { 1: ["#ffc72e", "#d99200", "#fff0b3", "#e5487d", "금"], 2: ["#cfd7e4", "#8390a6", "#ffffff", "#7a5be0", "은"], 3: ["#d5834a", "#96501f", "#ffd9ba", "#3f9d6e", "동"] };

  function crown(rank) {
    const [c, e, light, gem] = METAL[rank];
    return `<svg viewBox="0 0 64 46" aria-hidden="true"><path d="M7 38 4 13l14 11L32 4l14 20 14-11-3 25z" fill="${c}" stroke="${e}" stroke-width="2.600" stroke-linejoin="round"/><path d="M12 33l-2-11 9 7zM32 11l7 11H25z" fill="${light}" opacity=".75"/><rect x="6" y="35" width="52" height="8" rx="4" fill="${c}" stroke="${e}" stroke-width="2.600"/><circle cx="4.500" cy="12" r="3.400" fill="${light}" stroke="${e}" stroke-width="2"/><circle cx="32" cy="4.500" r="3.400" fill="${light}" stroke="${e}" stroke-width="2"/><circle cx="59.500" cy="12" r="3.400" fill="${light}" stroke="${e}" stroke-width="2"/><path d="M32 33c-5-4-5-8-2.500-8 1.500 0 2.500 1 2.500 2 0-1 1-2 2.500-2 2.500 0 2.500 4-2.500 8z" fill="${gem}"/></svg>`;
  }
  function medal(rank) {
    const [c, e, light, gem] = METAL[rank];
    return `<svg viewBox="0 0 48 56" role="img" aria-label="${rank}위"><path d="M12 2h10l5 18-9 6zM36 2H26l-5 18 9 6z" fill="${gem}"/><circle cx="24" cy="36" r="17" fill="${c}" stroke="${e}" stroke-width="2.600"/><circle cx="24" cy="36" r="12" fill="${light}" opacity=".75"/><text x="24" y="42.500" text-anchor="middle" font-size="18" font-weight="800" fill="#23262f">${rank}</text></svg>`;
  }
  const face = (name, alt = "", rank = 0) => `<span class="yj"><span><img class="yj-${name}" src="${IMG}${name}.webp" alt="${esc(alt)}" draggable="false"></span>${rank ? crown(rank) : ""}</span>`;
  // 저장할 그림에 같은 비율로 그리기 : cx 가운데, bottom 아래 끝, w 너비
  function draw(c, img, name, cx, bottom, w) {
    const [iw, ih, top, chin, mid] = FACE[name], head = w / 1.56, k = head / (chin - top), h = head * 1.14;
    c.save(); c.beginPath(); c.rect(cx - w / 2, bottom - h, w, h); c.clip(); c.drawImage(img, cx - mid * k, bottom - h - top * k, iw * k, ih * k); c.restore();
  }

  const MSG = {
    INVALID_INPUT: "선생님이 구글 서버 코드를 새로 넣으면 쓸 수 있어요. 두부쌤께 말씀드려 주세요.",
    REAL_NAME: "진짜 이름이나 학번은 적을 수 없어요. 별명으로 바꿔 주세요.",
    GAME_FULL: "기록이 가득 찼어요. 두부쌤께 말씀드려 주세요.",
    GONE: "이미 지워졌거나 바뀌었어요. 새로 고친 뒤 다시 해 주세요.",
    CHECK_INPUT: "닉네임은 1~12자로 적어 주세요."
  };
  async function ask(action, body) {
    try { return await Student.ask(action, body); }
    catch (e) { e.message = e.code === "AUTH_REQUIRED" && !Student.me && Student.teacher ? "관리자 로그인이 끝났어요. 관리자 페이지에서 다시 로그인해 주세요." : MSG[e.code] || e.message; throw e; }
  }

  // 순위 목록. mine : 내 기록인지 알려 주는 함수, point : 오른쪽에 쓰는 기록, fix : 관리 단추(서버가 관리자라고 확인해 준 창에만 넘김)
  const list = (top, { mine = () => "", small = () => "", point = r => num(r.score) + "점", fix = null } = {}) => `<ol class="ranks">${top.map(r => `<li class="${r.rank < 4 ? "r" + r.rank : ""}${mine(r) ? " me" : ""}"><span class="no">${r.rank < 4 ? medal(r.rank) : r.rank + "위"}</span><span class="name">${esc(r.name)}${esc(mine(r))}<small>${esc(small(r))}</small></span><span class="point">${esc(point(r))}</span>${fix ? tools(r, fix) : ""}</li>`).join("")}</ol>`;
  const tools = (r, fix) => `<span class="fix"><span>${esc(r.by)}</span>${fix.edit ? `<button type="button" data-fix="edit" data-id="${esc(r.id)}">고치기</button>` : ""}<button type="button" class="del" data-fix="del" data-id="${esc(r.id)}">지우기</button></span>`;
  // 눌러서 맞힌 자리에 하트와 별이 톡 터짐. at : 요소 또는 [x, y]. 움직임을 줄인 기기에서는 나오지 않음
  const still = matchMedia("(prefers-reduced-motion:reduce)");
  function burst(at, n = 12, marks = ["♥", "✦", "●"]) {
    if (still.matches || !at || !document.body.animate) return;
    const r = Array.isArray(at) ? { left: at[0], top: at[1], width: 0, height: 0 } : at.getBoundingClientRect(), box = document.createElement("div");
    box.setAttribute("aria-hidden", "true"); box.style.cssText = `position:fixed;z-index:70;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;width:0;height:0;pointer-events:none`;
    for (let i = 0; i < n; i++) {
      const x = document.createElement("i"), a = i / n * 6.283 + Math.random() * .5, d = 46 + Math.random() * 58;
      x.textContent = marks[i % marks.length]; x.style.cssText = `position:absolute;font-style:normal;line-height:1;font-size:${13 + Math.random() * 13}px;color:${["#f0709c", "#a78bfa", "#ffbf2e", "#5cc89a"][i % 4]}`;
      x.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 14}px) scale(1.15)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d + 26}px) scale(.5)`, opacity: 0 }], { duration: 620 + Math.random() * 260, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
      box.append(x);
    }
    document.body.append(box); setTimeout(() => box.remove(), 950);
  }
  window.Mini = { burst, still, FACE, face, crown, medal, draw, ask, list, tools, esc, num };
})();
