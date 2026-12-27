// 수료 배지와 응원 상장 : 도장을 모두 모은 학생에게 그림을 만들어 줍니다. 여권의 '수료 배지 받기'나 '상장 받기'를 누를 때만 내려받습니다.
// 그림은 이 기기 안에서만 만들고 서버로 보내지 않습니다. Award.open({ name, seat, date, count }, "medal" 배지 | "award" 상장)
(() => {
  "use strict";
  const J = window.Journey, W = 1240, H = 1754, FACE = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif', INK = "#23262f", ROSE = "#c2386f";
  const picture = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  async function draw(d, named) {
    const [badge, me] = await Promise.all([picture(J.BASE + "assets/img/badge.svg"), picture(J.BASE + "assets/img/cheer.webp")]);
    const [y, m, day] = d.date.split("-").map(Number);
    const say = ["위 학생은 두부쌤 진로 플랫폼의", `진로 여행지 ${d.count}곳을 모두 다녀오며`, "나를 알아보고 길을 찾는 일에", "꾸준히 힘썼기에 이 상장을 드립니다."];
    await Promise.race([Promise.allSettled([500, 700, 800].map(w => document.fonts.load(`${w} 40px "Pretendard Variable"`, "응원상장진로여행완주여행자두부쌤플랫폼학교생활기록부수상과는다른마음을담은" + d.name + d.seat + say.join("") + "0123456789년월일. "))), new Promise(ok => setTimeout(ok, 5000))]);
    const el = document.createElement("canvas"), c = el.getContext("2d"); el.width = W; el.height = H;
    const line = (t, y, size, weight, color, max = 960) => { do { c.font = `${weight} ${size}px ${FACE}`; size -= 2; } while (c.measureText(t).width > max && size > 20); c.fillStyle = color; c.fillText(t, W / 2, y); };
    c.fillStyle = "#fffdf7"; c.fillRect(0, 0, W, H); c.textAlign = "center"; c.textBaseline = "alphabetic";
    // 체크무늬 테두리
    c.fillStyle = "#ffe0ea"; c.fillRect(40, 40, W - 80, H - 80); c.fillStyle = "#ffffff80";
    for (let x = 40; x < W - 40; x += 44) c.fillRect(x, 40, 22, H - 80);
    for (let v = 40; v < H - 40; v += 44) c.fillRect(40, v, W - 80, 22);
    c.fillStyle = "#fffdf7"; c.beginPath(); c.roundRect(92, 92, W - 184, H - 184, 30); c.fill();
    c.strokeStyle = "#e0a81e"; c.lineWidth = 6; c.stroke(); c.lineWidth = 2; c.beginPath(); c.roundRect(110, 110, W - 220, H - 220, 22); c.stroke();
    if (badge) c.drawImage(badge, W / 2 - 129, 160, 258, 301);
    line("응원 상장", 590, 104, 800, INK); line("진로 여행 완주", 654, 38, 700, ROSE);
    if (named && d.seat) line(d.seat, 768, 38, 500, INK);
    line(named ? d.name : "진로 여행자", named && d.seat ? 842 : 820, 66, 800, INK);
    say.forEach((t, i) => line(t, 966 + i * 72, 43, 500, INK));
    line(`${y}년 ${m}월 ${day}일`, 1300, 38, 500, INK);
    if (me) { const h = 200, w = me.width * h / me.height; c.save(); c.beginPath(); c.arc(330, 1450, 96, 0, 7); c.fillStyle = "#ffe07a"; c.fill(); c.clip(); c.drawImage(me, 330 - w / 2, 1366, w, h); c.restore(); }
    c.textAlign = "left"; c.fillStyle = INK; c.font = `800 58px ${FACE}`; c.fillText("두부쌤 진로 플랫폼", 470, 1470);
    c.textAlign = "center"; line("마음을 담은 응원의 상장이에요. 학교에서 주는 상과는 달라요.", 1612, 25, 500, "#5a606e");
    return new Promise((ok, no) => el.toBlob(b => b ? ok(b) : no(new Error("그림을 만들지 못했어요.")), "image/png"));
  }
  // 수료 배지 : 정사각형 그림. 배지 바깥은 투명해서 어디에 붙여도 어울림
  async function drawMedal(d, named) {
    const badge = await picture(J.BASE + "assets/img/badge.svg"), S = 1080, el = document.createElement("canvas"), c = el.getContext("2d"), [y, m, day] = d.date.split("-").map(Number);
    if (!badge) throw new Error("배지 그림을 불러오지 못했어요.");
    await Promise.race([Promise.allSettled([700, 800].map(w => document.fonts.load(`${w} 40px "Pretendard Variable"`, "진로여행수료두부쌤플랫폼도장개를모두모았어요년월일0123456789 " + d.name))), new Promise(ok => setTimeout(ok, 5000))]);
    el.width = el.height = S; c.textAlign = "center";
    const line = (t, y, size, weight, color, max) => { do { c.font = `${weight} ${size}px ${FACE}`; size -= 2; } while (c.measureText(t).width > max && size > 20); c.fillStyle = color; c.fillText(t, S / 2, y); };
    const disc = (r, color) => { c.beginPath(); c.arc(S / 2, S / 2, r, 0, 7); c.fillStyle = color; c.fill(); };
    disc(530, "#e0a81e"); disc(508, "#fff3c9"); disc(478, "#ffc7d8"); disc(462, "#fffdf7");
    c.drawImage(badge, S / 2 - 201, 128, 402, 469);
    line("진로 여행 수료", 698, 84, 800, INK, 760);
    line(named ? d.name : `도장 ${d.count}개를 모두 모았어요`, 782, 54, 800, ROSE, 660);
    line(`${y}년 ${m}월 ${day}일`, 850, 36, 700, INK, 560);
    line("두부쌤 진로 플랫폼", 910, 32, 700, "#5a606e", 460);
    return new Promise((ok, no) => el.toBlob(b => b ? ok(b) : no(new Error("그림을 만들지 못했어요.")), "image/png"));
  }
  async function open(d, kind = "award") {
    const medal = kind === "medal", name = medal ? "수료 배지" : "상장";
    const box = document.createElement("dialog"); let url = "", turn = 0;
    box.className = "shot"; box.setAttribute("aria-labelledby", "awardTitle");
    box.innerHTML = '<h2 id="awardTitle"></h2><p>‘내려받기’를 누르세요. 아이패드나 휴대폰에서는 그림을 길게 눌러 사진에 저장할 수 있어요.</p><label class="tick"><input type="checkbox" checked><span></span></label><img alt=""><div class="btns"><a class="btn main">내려받기</a><button class="btn" type="button">닫기</button></div>';
    box.querySelector("h2").textContent = medal ? "축하해요! 수료 배지가 나왔어요" : "축하해요! 상장이 나왔어요"; box.querySelector("label span").textContent = `${name}에 내 이름 넣기`; box.querySelector("img").alt = medal ? "진로 여행 수료 배지" : "진로 여행 완주 응원 상장";
    const img = box.querySelector("img"), link = box.querySelector("a"), tick = box.querySelector("input");
    const show = async () => { const mine = ++turn, b = await (medal ? drawMedal : draw)(d, tick.checked); if (mine !== turn) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); img.src = link.href = url; link.download = `진로 여행 ${medal ? "수료 배지" : "응원 상장"}_${J.today()}.png`; };
    tick.onchange = show; box.querySelector("button").onclick = () => box.close();
    box.onclose = () => { box.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
    await show(); document.body.append(box); box.showModal();
  }
  window.Award = { open };
})();
