// 여진이 옷장 : 옷, 도구, 소품 그림. 여진이의 머리는 face.webp를 그대로 쓰고 몸과 옷은 여기서 그립니다.
// 그림판의 크기는 300 x 480(위쪽 50은 모자 자리). 겹치는 순서 : 몸과 옷 → 머리 → 모자
window.Closet = (() => {
  "use strict";
  const LINE = "#2b2326", SKIN = "#fde3dc", HEAD = { x: 55, y: 26, w: 190, h: 191 }; // face.webp 189 x 190
  const limb = (x1, y1, x2, y2, w, color) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${LINE}" stroke-width="${w + 5}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  const at = (d, fill, more = "") => `<path d="${d}" fill="${fill}" stroke="${LINE}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
  const dots = (list, r, color) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join("");
  const heart = (x, y, s, color) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 5C-7 0-6-5-3-5-1-5 0-4 0-3 0-4 1-5 3-5 6-5 7 0 0 5z" fill="${color}"/>`;
  const shoes = color => `<ellipse cx="129" cy="409" rx="19" ry="12" fill="${color}" stroke="${LINE}" stroke-width="2.600"/><ellipse cx="171" cy="409" rx="19" ry="12" fill="${color}" stroke="${LINE}" stroke-width="2.600"/>`;
  const legs = (color, shoe) => limb(134, 335, 131, 392, 25, color) + limb(166, 335, 169, 392, 25, color) + shoes(shoe);
  const arms = (color, end = 1) => limb(116, 236, 86, 292, 20, SKIN) + limb(184, 236, 214, 292, 20, SKIN) + limb(116, 236, 116 - 30 * end, 236 + 56 * end, 21, color) + limb(184, 236, 184 + 30 * end, 236 + 56 * end, 21, color);
  const TORSO = "M113 222Q150 208 187 222L191 334Q150 346 109 334Z", NECK = `<path d="M138 200h24v20q-12 9-24 0z" fill="${SKIN}" stroke="${LINE}" stroke-width="2.400"/>`;
  const hands = `<circle cx="84" cy="297" r="12" fill="${SKIN}" stroke="${LINE}" stroke-width="2.600"/><circle cx="216" cy="297" r="12" fill="${SKIN}" stroke="${LINE}" stroke-width="2.600"/>`;

  const WEAR = {
    none: legs(SKIN, "#fff") + arms("#fff", .45) + at("M111 318L189 318 200 362Q150 374 100 362Z", "#ffb3cb") + at("M113 222Q150 208 187 222L190 322Q150 331 110 322Z", "#fff") + heart(150, 272, 2.6, "#f08bad"),
    doctor: legs("#5f7fa8", "#fff") + arms("#fff", .86) + at(TORSO, "#a8dccb") + at("M113 222L139 214 146 362Q122 366 102 360Z", "#fff") + at("M187 222L161 214 154 362Q178 366 198 360Z", "#fff") + at("M139 214L126 246 143 262Z", "#fff") + at("M161 214L174 246 157 262Z", "#fff") + at("M164 292h22v18h-22z", "#fff") + `<path d="M170 288v12" stroke="#e5487d" stroke-width="3.500" stroke-linecap="round"/>`,
    cook: legs("#5b5268", "#2f2a35") + arms("#fff", .86) + at(TORSO, "#fff") + at("M150 218L134 212 150 232 166 212Z", "#ff9d8c") + `<path d="M150 232V300" stroke="#c9ccd6" stroke-width="2"/>` + dots([[139, 246], [161, 246], [139, 264], [161, 264], [139, 282], [161, 282]], 3.4, "#5b5268") + at("M108 300Q150 311 192 300L198 362Q150 374 102 362Z", "#ffe9b8"),
    fire: legs("#d8a24a", "#2f2a35") + arms("#d8a24a", .88) + at(TORSO, "#d8a24a") + `<path d="M150 214V338" stroke="${LINE}" stroke-width="2.600"/><path d="M111 268Q150 278 189 268M109 318Q150 329 191 318" fill="none" stroke="#e8f26a" stroke-width="10"/><path d="M111 268Q150 278 189 268M109 318Q150 329 191 318" fill="none" stroke="#fff" stroke-width="3"/><path d="M119 376h26M155 376h26" stroke="#e8f26a" stroke-width="8"/><path d="M90 270l14 8M210 270l-14 8" stroke="#e8f26a" stroke-width="7"/>` + at("M128 214Q150 230 172 214L176 226Q150 244 124 226Z", "#b47f2c"),
    fashion: legs(SKIN, "#8d6ad6") + arms("#cdb8ff", .4) + at("M116 221Q150 209 184 221L182 278 214 366Q150 384 86 366L118 278Z", "#cdb8ff") + at("M118 274Q150 284 182 274L183 288Q150 298 117 288Z", "#8d6ad6") + heart(128, 322, 2, "#fff") + heart(160, 340, 2, "#fff") + heart(184, 318, 1.6, "#fff") + heart(112, 350, 1.6, "#fff") + at("M150 222l-15-8v17zM150 222l15-8v17z", "#ff9fc0"),
    paint: legs("#6f8fc4", "#fff") + arms("#fff", .8) + `<path d="M108 250l16 9M100 266l16 9M192 250l-16 9M200 266l-16 9" stroke="#f08bad" stroke-width="5"/>` + at(TORSO, "#fff") + `<path d="M112 238Q150 250 188 238M111 256Q150 268 189 256" fill="none" stroke="#f08bad" stroke-width="5"/>` + at("M126 244H174L176 270 194 282 196 354Q150 366 104 354L106 282 124 270Z", "#8fc9b0") + `<path d="M126 244L133 213M174 244L167 213" stroke="${LINE}" stroke-width="8"/><path d="M126 244L133 213M174 244L167 213" stroke="#8fc9b0" stroke-width="4"/>` + dots([[126, 300], [174, 290]], 7, "#ffd451") + dots([[142, 326], [182, 334]], 6, "#f08bad") + dots([[116, 334], [156, 292]], 5, "#7a5be0"),
    pilot: legs("#2d3d66", "#23262f") + arms("#fff", .5) + at(TORSO, "#fff") + at("M109 324Q150 335 191 324L191 338Q150 349 109 338Z", "#2d3d66") + at("M150 222L136 213 143 234Z", "#fff") + at("M150 222L164 213 157 234Z", "#fff") + at("M146 226h8l5 52-9 12-9-12z", "#23262f") + at("M108 224l20-7 4 9-20 8z", "#2d3d66") + at("M192 224l-20-7-4 9 20 8z", "#2d3d66") + `<path d="M116 222l3 8M122 220l3 8M184 222l-3 8M178 220l-3 8" stroke="#ffd451" stroke-width="2.600"/><path d="M165 254q8-7 10 0 4-6 11-1-10 8-21 1z" fill="#ffd451" stroke="#b98500" stroke-width="1.500"/>`
  };
  // 오른손(216, 297)에 드는 도구
  const TOOL = {
    none: "",
    doctor: `<g transform="rotate(10 222 280)">${at("M196 240h54v74h-54z", "#d99a63")}${at("M201 248h44v60h-44z", "#fff")}${at("M213 234h20v11h-20z", "#b9c2d3")}<path d="M208 262h30M208 274h30M208 286h20" stroke="#9fb0cc" stroke-width="3" stroke-linecap="round"/>${heart(236, 297, 1.3, "#e5487d")}</g>`,
    cook: `<path d="M216 300L232 244" stroke="${LINE}" stroke-width="12" stroke-linecap="round"/><path d="M216 300L232 244" stroke="#8d5b3a" stroke-width="7" stroke-linecap="round"/><ellipse cx="243" cy="212" rx="38" ry="32" fill="#5b5268" stroke="${LINE}" stroke-width="2.600"/><ellipse cx="243" cy="210" rx="29" ry="23" fill="#776c86"/><path d="M224 208q2-15 17-13 6-7 15 0 11 1 8 13-2 13-16 11-22 5-24-11z" fill="#fff"/><circle cx="245" cy="208" r="8" fill="#ffc72e"/>`,
    fire: `<path d="M214 420Q280 414 262 360 248 322 218 300" fill="none" stroke="${LINE}" stroke-width="16" stroke-linecap="round"/><path d="M214 420Q280 414 262 360 248 322 218 300" fill="none" stroke="#e8604c" stroke-width="11" stroke-linecap="round"/>${at("M206 302L222 254 238 260 224 310Z", "#ffd451")}${at("M217 256L222 238 246 246 240 263Z", "#b9c2d3")}<path d="M236 230q4-15 12-22 4 12-2 25zM250 236q9-11 19-13-2 13-14 19z" fill="#8fd0f5" stroke="#3f8fc0" stroke-width="2"/>`,
    fashion: `<g transform="rotate(14 226 270)"><path d="M218 288L238 222M236 288L216 222" stroke="${LINE}" stroke-width="12" stroke-linecap="round"/><path d="M218 288L238 222M236 288L216 222" stroke="#cfd7e4" stroke-width="7" stroke-linecap="round"/><circle cx="227" cy="256" r="3.500" fill="${LINE}"/><circle cx="214" cy="300" r="13" fill="none" stroke="${LINE}" stroke-width="11"/><circle cx="214" cy="300" r="13" fill="none" stroke="#ff8fb3" stroke-width="6"/><circle cx="240" cy="300" r="13" fill="none" stroke="${LINE}" stroke-width="11"/><circle cx="240" cy="300" r="13" fill="none" stroke="#ff8fb3" stroke-width="6"/></g>`,
    paint: `<path d="M214 304L236 232" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M214 304L236 232" stroke="#d99a63" stroke-width="5.500" stroke-linecap="round"/>${at("M229 234q-1-19 14-28 5 17-3 31z", "#7a5be0")}${at("M38 296Q34 262 72 260 108 262 104 292 100 306 86 304 80 303 80 312 78 326 62 324 40 320 38 296Z", "#e9bd86")}${dots([[54, 282]], 6, "#e5487d")}${dots([[70, 274]], 6, "#ffc72e")}${dots([[88, 280]], 6, "#5ab98a")}${dots([[55, 302]], 6, "#5b8fe0")}`,
    pilot: `<g transform="rotate(-6 228 274)">${at("M192 240l22 8 24-8 24 8v56l-24-8-24 8-22-8z", "#cfeaf9")}<path d="M214 248v56M238 240v56" stroke="${LINE}" stroke-width="1.800"/><path d="M198 262q10-10 14 0t-8 14zM243 262q12-8 14 4t-10 14z" fill="#9fd8a8"/><path d="M204 288Q222 252 250 262" fill="none" stroke="#e5487d" stroke-width="3" stroke-dasharray="5 5"/><circle cx="250" cy="262" r="4" fill="#e5487d"/></g>`
  };
  // 소품 : [머리 뒤에 놓을 그림, 머리 앞에 놓을 그림]
  const EXTRA = {
    none: ["", ""],
    doctor: [`<path d="M122 216Q116 262 142 274 152 279 152 290M178 216Q184 262 160 274 152 278 152 290" fill="none" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><path d="M122 216Q116 262 142 274 152 279 152 290M178 216Q184 262 160 274 152 278 152 290" fill="none" stroke="#7a5be0" stroke-width="4.500" stroke-linecap="round"/><circle cx="152" cy="299" r="11" fill="#e4e9f2" stroke="${LINE}" stroke-width="2.600"/><circle cx="152" cy="299" r="5" fill="#b9c2d3"/>`, ""],
    cook: ["", at("M92 56Q62 44 70 14 82-14 112-4 122-38 154-34 186-34 194-4 226-12 234 16 238 46 208 56L206 78Q150 60 94 78Z", "#fff") + `<path d="M112 22q4 16 2 30M150 10v36M190 22q-4 16-2 30" fill="none" stroke="#c9ccd6" stroke-width="3" stroke-linecap="round"/>` + at("M92 54Q150 38 208 54L206 80Q150 62 94 80Z", "#fff")],
    fire: ["", at("M62 78Q58 2 150-4 242 2 238 78 150 52 62 78Z", "#e8503f") + at("M48 80Q150 42 252 80 258 94 244 95 150 60 56 95 42 94 48 80Z", "#c73a2e") + `<path d="M150-4V54M108 6Q98 28 98 60M192 6Q202 28 202 60" fill="none" stroke="#c73a2e" stroke-width="5"/>` + at("M150 14l19 8v14q-3 17-19 23-16-6-19-23V22z", "#ffd451") + `<path d="M150 24q9 10 5 19-2 5-5 5t-5-5q-3-6 1-9 4-4 4-10z" fill="#e8503f"/>`],
    fashion: [`<path d="M124 214Q112 256 118 318M176 214Q188 256 182 304" fill="none" stroke="${LINE}" stroke-width="15" stroke-linecap="butt"/><path d="M124 214Q112 256 118 318M176 214Q188 256 182 304" fill="none" stroke="#ffd451" stroke-width="10" stroke-linecap="butt"/><path d="M124 214Q112 256 118 318M176 214Q188 256 182 304" fill="none" stroke="${LINE}" stroke-width="5" stroke-dasharray="1.600 8"/>`, ""],
    paint: ["", at("M74 62Q50 28 100 8 160-16 214 14 252 40 222 62 150 34 74 62Z", "#e5607f") + at("M146 0Q142-16 152-20 160-16 156 0Z", "#e5607f") + at("M80 60Q150 34 218 60 222 70 212 71 150 48 88 71 76 70 80 60Z", "#b8395a")],
    pilot: ["", at("M66 44Q58 14 104 2 150-10 196 2 242 14 234 44 150 22 66 44Z", "#2d3d66") + at("M78 38Q150 18 222 38L222 62Q150 42 78 62Z", "#fff") + at("M80 60Q150 40 220 60 212 88 150 82 88 88 80 60Z", "#23262f") + `<path d="M118 34q18-10 32 0 14-10 32 0-15 11-32 5-17 6-32-5z" fill="#ffd451" stroke="#b98500" stroke-width="1.800"/><circle cx="150" cy="35" r="6" fill="#ffd451" stroke="#b98500" stroke-width="1.800"/>`]
  };
  const svg = (inner, box, w = "", h = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"${w ? ` width="${w}" height="${h}"` : ""} fill="none" aria-hidden="true">${inner}</svg>`;
  const FULL = "0 -50 300 480";
  const back = (look, w, h) => svg(NECK + WEAR[look.wear || "none"] + EXTRA[look.extra || "none"][0] + TOOL[look.tool || "none"] + hands, FULL, w, h), front = (look, w, h) => svg(EXTRA[look.extra || "none"][1], FULL, w, h);
  const html = look => `<div class="doll">${back(look)}<img src="../assets/img/face.webp" alt="" draggable="false">${front(look)}</div>`;
  // 단추에 쓰는 작은 그림
  function thumb(kind, id) {
    if (kind === "wear") return svg(WEAR[id], "66 200 168 228");
    if (kind === "tool") return svg(TOOL[id], { cook: "196 172 92 138", fire: "196 200 90 230", paint: "30 196 226 140" }[id] || "180 210 96 116");
    return EXTRA[id][1] ? svg(EXTRA[id][1], "36 -48 228 154") : svg(EXTRA[id][0], "96 204 108 122");
  }
  const load = text => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text); });
  // 저장할 그림에 같은 모습으로 그리기 : x, y 왼쪽 위, h 높이
  async function draw(c, look, x, y, h) {
    const k = h / 480, w = 300 * k, face = await Play.picture("../assets/img/face.webp");
    const [a, b] = await Promise.all([load(back(look, w, h)), load(front(look, w, h))]);
    c.drawImage(a, x, y, w, h); if (face) c.drawImage(face, x + HEAD.x * k, y + (HEAD.y + 50) * k, HEAD.w * k, HEAD.h * k); c.drawImage(b, x, y, w, h);
  }
  return { html, thumb, draw };
})();
