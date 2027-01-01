// 두부쌤 수업 모드 : 공용 컴퓨터에서 학생들과 함께 보는 화면. 관리 기능과 학생 명단은 없음
// 로그인은 이 창에만 남고 세 시간 뒤 끝남. 타이머와 뽑은 번호도 이 창에만 두어, 활동을 열었다 돌아와도 이어짐
(() => {
  "use strict";
  const J = Journey, $ = id => document.getElementById(id), esc = J.esc, tell = t => { $("tell").textContent = t; };
  const KEY = "happy_journey_lesson_kit";
  let kit = {};
  try { kit = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { /* 처음 */ }
  const keep = v => { Object.assign(kit, v); try { sessionStorage.setItem(KEY, JSON.stringify(kit)); } catch { /* 저장소 차단 */ } };
  let need = {};
  const load = (src, more = {}) => need[src] ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement("script"), { src, onload: ok, onerror() { delete need[src]; no(new Error("인터넷 연결을 확인해 주세요.")); }, ...more })));

  // ---------- 들어오기와 끝내기 ----------
  $("form").onsubmit = async e => {
    e.preventDefault(); const all = [$("pin"), $("go")];
    all.forEach(x => { x.disabled = true; }); tell("확인하고 있어요.");
    try { Student.setLesson(await Student.ask("lesson/login", { pin: $("pin").value })); location.reload(); }
    catch (x) { tell({ WRONG_LOGIN: "수업용 번호가 맞지 않아요.", TOO_MANY_ATTEMPTS: "여러 번 틀려서 잠시 막혔어요. 10분 뒤에 다시 해 주세요.", INVALID_INPUT: "구글 서버에 수업 모드가 아직 없어요. 서버 코드를 먼저 새로 배포해 주세요." }[x.code] || x.message); all.forEach(b => { b.disabled = false; }); $("pin").value = ""; $("pin").focus(); }
  };
  const admin = () => load(J.BASE + "counsel/booking/js/config.js" + J.VER).then(() => load(J.BASE + "assets/js/teacher.js" + J.VER));
  // 관리자로 로그인한 창을 수업 모드로 바꿈 : 수업용 번호를 받은 뒤 관리자 로그인을 서버에서도 끝냄
  $("swap").onclick = async () => {
    $("swap").disabled = true;
    try { await admin(); const v = await Teacher.ask("admin/lesson/start", {}, { ask: false }); Student.setLesson(v); await Teacher.logout(); location.reload(); }
    catch (x) { J.toast(x.message); $("swap").disabled = false; }
  };
  $("end").onclick = async () => {
    if (!confirm("수업을 끝낼까요? 이 창의 로그인과 타이머, 해 본 내용이 모두 지워져요.")) return;
    $("end").disabled = true; Student.setLesson(null);
    if (Student.teacher) { try { await admin(); await Teacher.logout(); } catch { /* 아래에서 이 창의 로그인을 지움 */ } sessionStorage.removeItem("counseling-admin"); }
    location.replace(location.pathname);
  };
  addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
  if (!Student.lesson && !Student.teacher) { $("door").hidden = false; $("pin").focus({ preventScroll: true }); return; }
  $("room").hidden = false; $("admin").hidden = !Student.teacher;
  // 켜 둔 채 세 시간이 지나면 번호를 다시 물음
  if (!Student.teacher) setInterval(() => { if (!Student.lesson) location.reload(); }, 30000);

  // ---------- 탭과 크게 보기 ----------
  function tab(t) {
    keep({ tab: t });
    document.querySelectorAll("[data-t]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.t === t)));
    document.querySelectorAll("[data-p]").forEach(p => { p.hidden = p.dataset.p !== t; });
  }
  $("tabs").onclick = e => { const b = e.target.closest("[data-t]"); if (b) tab(b.dataset.t); };
  $("mini").onclick = () => tab("kit");
  function big(title, html) {
    const d = document.createElement("dialog"); d.className = "wide-view"; d.setAttribute("aria-label", title);
    d.innerHTML = `<h2>${esc(title)}</h2><div class="body">${html}</div><button class="btn main" type="button">닫기</button>`;
    d.querySelector("button").onclick = () => d.close(); d.onclose = () => { d.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
    document.body.append(d); d.showModal(); d.requestFullscreen?.().catch(() => {});
    return d;
  }

  // ---------- 오늘의 활동 ----------
  let order = kit.order || ["compass", "auction"], url = "";
  $("title").value = kit.title ?? $("title").value; $("msg").value = kit.msg || "";
  const picks = () => {
    order = order.filter(id => J.STOPS.some(s => s.id === id));
    $("pick").querySelectorAll("label").forEach(l => l.remove());
    $("pick").insertAdjacentHTML("beforeend", J.STOPS.map(s => `<label><input type="checkbox" value="${s.id}"${order.includes(s.id) ? " checked" : ""}>${s.name}<output data-n="${s.id}"></output></label>`).join(""));
  };
  // 글자를 QR코드(svg)로. lines : 그림으로 저장할 때 쓰는 칸의 목록
  async function code(text) {
    await load("https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js", { integrity: "sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz", crossOrigin: "anonymous" });
    const c = qrcode(0, "M"); c.addData(text); c.make(); return c;
  }
  async function make() {
    const q = new URLSearchParams({ plan: order.join(",") }), t = $("title").value.trim(), m = $("msg").value.trim();
    if (t) q.set("t", t); if (m) q.set("m", m);
    const mine = url = J.BASE + "index.html" + (order.length ? "?" + q.toString().replace(/%2C/g, ",") : "");
    keep({ order, title: $("title").value, msg: $("msg").value });
    document.querySelectorAll("[data-n]").forEach(o => { const n = order.indexOf(o.dataset.n); o.textContent = n < 0 ? "" : n + 1; });
    try {
      await load("https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js", { integrity: "sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz", crossOrigin: "anonymous" });
      if (mine !== url) return;
      const c = qrcode(0, "L"); c.addData(url); c.make(); $("qr").innerHTML = c.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    } catch { $("qr").textContent = "QR코드를 만들지 못했어요. 링크를 복사해 주세요."; }
  }
  $("pick").onchange = e => { const id = e.target.value; order = e.target.checked ? [...order, id] : order.filter(x => x !== id); make(); };
  $("plan").onsubmit = e => e.preventDefault(); $("title").oninput = $("msg").oninput = make;
  $("copy").onclick = async () => J.toast(await J.copy(url) ? "수업 링크를 복사했어요." : "복사하지 못했어요.");
  $("qrBig").onclick = () => big($("title").value.trim() || "QR코드로 들어와요", `<div class="qr">${$("qr").innerHTML}</div>`);

  // ---------- 첫 3분 : 미션 QR코드, 3분 타이머, 반 두부 ----------
  let firstUrl = "", day = "";
  const mission = () => Fun.missionOf(day, kit.first || "");
  async function first() {
    if (!day) return;
    const all = Fun.missions(), now = Fun.missionOf(day), pick = all.some(m => m.id === kit.first) ? kit.first : "", m = mission();
    $("firstPick").innerHTML = `<option value="">오늘의 미션 : ${now ? now.name : "없음"}</option>` + all.map(x => `<option value="${x.id}">${x.name}</option>`).join(""); $("firstPick").value = pick;
    $("firstText").innerHTML = m ? `<b>${m.name}</b> · ${m.text}` : "보이는 활동이 없어요. 전체 활동에서 활동을 켜 주세요."; $("firstGo").disabled = !m;
    $("firstNote").textContent = pick ? "이 QR코드는 고른 미션으로 바로 가요." : "이 QR코드는 날마다 그날의 미션으로 바뀌어요. 한 번 인쇄해 교실에 붙여 두면 계속 쓸 수 있어요.";
    const mine = firstUrl = J.BASE + "mission/index.html" + (pick ? "?m=" + pick : "");
    try { const c = await code(mine); if (mine === firstUrl) $("firstQr").innerHTML = c.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch { $("firstQr").textContent = "QR코드를 만들지 못했어요. 링크를 복사해 주세요."; }
  }
  async function tofu() {
    const r = await Fun.dubu(), v = r && r.rooms && kit.room ? r.rooms[kit.room] || { n: 0, today: 0 } : null;
    $("classTofu").hidden = !r; $("classTofu").innerHTML = v ? Fun.tofuHtml(v, kit.room.replace("-", "학년 ") + "반") : "<p>위에서 반을 고르면 그 반의 두부가 나와요.</p>";
  }
  $("firstPick").onchange = e => { keep({ first: e.target.value }); first(); };
  $("firstCopy").onclick = async () => J.toast(await J.copy(firstUrl) ? "미션 링크를 복사했어요." : "복사하지 못했어요.");
  $("firstGo").onclick = () => {
    const m = mission(); if (!m) return;
    halt(); base = left = 180; until = Date.now() + 180000; count();
    const d = big("첫 3분 미션 : " + m.name, `<div class="first"><div class="qr">${$("firstQr").innerHTML}</div><div class="big"></div><p>${m.text}</p></div>`); wide = d.querySelector(".big"); d.addEventListener("close", () => { wide = null; }); show();
  };
  $("firstSave").onclick = async () => {
    try {
      const c = await code(firstUrl), face = new Image(); face.src = J.BASE + "assets/img/cheer.webp"; await face.decode().catch(() => {});
      const cv = document.createElement("canvas"), x = cv.getContext("2d"), W = cv.width = 1240, H = cv.height = 1754, n = c.getModuleCount(), q = Math.floor(660 / n), at = Math.round((W - q * n) / 2), m = mission();
      const text = (t, y, size, color) => { x.textAlign = "center"; do { x.font = `800 ${size}px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif`; size -= 2; } while (x.measureText(t).width > 1060 && size > 20); x.fillStyle = color; x.fillText(t, W / 2, y); };
      await document.fonts.load('800 60px "Pretendard Variable"', "수업첫3분미션오늘의찍고들어와출석도장을받아요두부쌤진로플랫폼" + (m ? m.name : "")).catch(() => {});
      x.fillStyle = "#ffdbe6"; x.fillRect(0, 0, W, H); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(50, 50, W - 100, H - 100, 60); x.fill();
      x.fillStyle = "#ffe07a"; x.beginPath(); x.arc(W / 2, 270, 150, 0, 7); x.fill(); if (face.width) { const h = 290, w = face.width * h / face.height; x.save(); x.beginPath(); x.arc(W / 2, 270, 150, 0, 7); x.clip(); x.drawImage(face, W / 2 - w / 2, 145, w, h); x.restore(); }
      text(kit.first && m ? "수업 첫 3분 미션" : "오늘의 3분 미션", 540, 104, "#c2386f"); text(kit.first && m ? m.name : "날마다 새로운 미션이 기다려요", 640, 54, "#23262f");
      x.fillStyle = "#000"; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (c.isDark(r, k)) x.fillRect(at + k * q, 740 + r * q, q, q);
      text("QR코드를 찍고 출석도장을 받아요", 740 + q * n + 120, 58, "#23262f"); text("두부쌤 진로 플랫폼", H - 110, 38, "#5a606e");
      const u = URL.createObjectURL(await new Promise(ok => cv.toBlob(ok, "image/png"))), a = Object.assign(document.createElement("a"), { href: u, download: "3분미션_QR.png" }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    } catch { J.toast("포스터를 만들지 못했어요. 인터넷 연결을 확인해 주세요."); }
  };
  Student.todayOf().then(t => { day = t; first(); tofu(); });

  // ---------- 활동 열기와 수업도구 ----------
  const TOGETHER = [["우리 모둠 고교 여행사", "모둠 활동 화면", "class/agency/index.html"], ["두근두근 투표소", "후보와 투표 진행 화면", "class/vote/index.html"], ["나의 꿈이야기 전시관", "작품 함께 보기", "class/library/index.html"]];
  const OUT = 'target="_blank" rel="noopener"';
  function paint() {
    $("spots").innerHTML = J.STOPS.filter(s => !["prep", "booking", "postcard"].includes(s.id)).map(s => `<li>${J.spot(s)}</li>`).join("") + J.MINI.filter(m => !/jinjinga/.test(m.href)).map(m => `<li>${J.miniSpot(m)}</li>`).join("");
    const rooms = [...new Set([...Object.keys(J.BOARDS.tinker), ...Object.keys(J.BOARDS.quiz)])].sort((a, b) => a.localeCompare(b, "ko", { numeric: true })), room = rooms.includes(kit.room) ? kit.room : "", name = room && room.replace("-", "학년 ") + "반";
    $("cls").innerHTML = '<option value="">반을 골라 주세요</option>' + rooms.map(r => `<option value="${esc(r)}">${esc(r.replace("-", "학년 "))}반</option>`).join(""); $("cls").value = room;
    $("toolNote").textContent = name ? `${name} 게시판으로 바로 열려요.` : "위에서 반을 고르면 그 반의 게시판으로 바로 열려요.";
    $("tools").innerHTML = J.TOOLS.map(t => { const to = t.board ? J.BOARDS[t.board][room] : t.href; return `<li><a ${to ? `href="${esc(to)}" ${OUT}` : `href="#" data-board="${t.board}"`}><b>${t.name}</b><span>${t.desc}${t.board && to ? ` (${esc(name)})` : ""}</span></a></li>`; }).join("")
      + `<li><a href="${esc(J.LINKS.zep)}" ${OUT}><b>${esc(J.META.name)}</b><span>가상 공간에 함께 들어가기</span></a></li>`
      + TOGETHER.filter(t => !J.EVERY.some(s => s.href === t[2] && s.hide)).map(t => `<li><a href="${J.BASE + t[2]}"><b>${t[0]}</b><span>${t[1]}</span></a></li>`).join("");
  }
  $("cls").onchange = e => { keep({ room: e.target.value }); paint(); tofu(); };
  addEventListener("journey:site", () => { paint(); picks(); make(); first(); });

  // ---------- 타이머 ----------
  let base = kit.base || 300, left = kit.left ?? base, until = kit.until || 0, tick = 0, wide = null;
  const text = () => [Math.floor(left / 60), left % 60].map(n => String(n).padStart(2, "0")).join(":");
  function show() {
    [$("clock"), $("mini"), wide].forEach(x => { if (x) { x.textContent = text(); x.classList.toggle("end", left === 0); } });
    $("mini").hidden = !tick && left !== 0; $("run").textContent = tick ? "멈춤" : "시작";
  }
  const halt = () => { clearInterval(tick); tick = until = 0; keep({ base, left, until }); };
  function count() {
    keep({ base, left, until });
    tick = setInterval(() => { left = Math.max(0, Math.ceil((until - Date.now()) / 1000)); if (!left) { halt(); J.toast("시간이 다 됐어요!"); } show(); }, 250);
  }
  document.querySelectorAll("[data-min]").forEach(b => { b.onclick = () => {
    if (b.dataset.min === "+1") { left += 60; if (tick) until += 60000; } else { halt(); base = left = b.dataset.min * 60; }
    keep({ base, left, until }); show();
  }; });
  $("run").onclick = () => { if (tick) halt(); else { if (!left) left = base; until = Date.now() + left * 1000; count(); } show(); };
  $("zero").onclick = () => { halt(); left = base; keep({ left }); show(); };
  $("clockBig").onclick = () => { const d = big("활동 시간", '<div class="big"></div>'); wide = d.querySelector(".big"); d.addEventListener("close", () => { wide = null; }); show(); };
  if (until) { left = Math.max(0, Math.ceil((until - Date.now()) / 1000)); if (left) count(); else halt(); }

  // ---------- 뽑기와 모둠 ----------
  let used = kit.used || [];
  ["max", "skip", "count"].forEach(id => { if (kit[id]) $(id).value = kit[id]; $(id).addEventListener("change", () => keep({ [id]: $(id).value })); });
  const pool = () => { const skip = new Set(($("skip").value.match(/\d+/g) || []).map(Number)); return Array.from({ length: Math.min(60, Math.max(1, +$("max").value || 1)) }, (_, i) => i + 1).filter(n => !skip.has(n)); };
  const drawn = () => { $("drawn").textContent = used.length ? used.at(-1) + "번" : "?"; $("history").textContent = used.length ? "뽑은 번호: " + used.join(", ") : ""; keep({ used }); };
  $("draw").onclick = () => {
    const rest = pool().filter(n => !used.includes(n));
    if (!rest.length) return J.toast("모두 뽑았어요. 다시 처음부터 시작해 주세요.");
    used.push(rest[Math.floor(Math.random() * rest.length)]); drawn();
  };
  $("clear").onclick = () => { used = []; drawn(); };
  $("split").onclick = () => {
    const a = pool(), k = Math.min(12, Math.max(2, +$("count").value || 2));
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    $("groups").innerHTML = Array.from({ length: k }, (_, i) => `<p><b>${i + 1}모둠</b> ${a.filter((_, x) => x % k === i).sort((x, y) => x - y).join(", ")}</p>`).join(""); $("groupBig").hidden = false;
  };
  $("groupBig").onclick = () => big("우리 모둠", `<div class="groups">${$("groups").innerHTML}</div>`);
  picks(); make(); paint(); drawn(); show(); tab(["today", "first", "open", "tools", "kit"].includes(kit.tab) ? kit.tab : "today");
})();
