// 담임 화면의 ‘우리 반’ : 등록된 담임만 핀번호로 열 수 있고, 로그인은 이 창에만 남음 (세 시간, 쓰지 않으면 15분 뒤 닫힘)
(() => {
  "use strict";
  const J = Journey, $ = id => document.getElementById(id), esc = J.esc, KEY = "happy_journey_class";
  const MSG = {
    WRONG_LOGIN: "학년, 반, 번호를 다시 확인해 주세요. 처음이라면 두부쌤께 등록 번호를 받아 주세요.",
    TOO_MANY_ATTEMPTS: "여러 번 틀려서 잠시 막혔어요. 10분 뒤에 다시 해 주세요.",
    WEAK_PIN: "111111이나 123456처럼 쉬운 번호는 쓸 수 없어요. 숫자 여섯 자리로 다시 정해 주세요.",
    CLASS_EXPIRED: "로그인 시간이 지났어요. 다시 열어 주세요.",
    INVALID_INPUT: "우리 반 화면을 준비하고 있어요. 두부쌤께 말씀해 주세요."
  };
  const SEEN = { new: "2주 안에 활동", mid: "두 달 안에 활동", old: "두 달 넘게 쉬는 중", none: "아직 활동 전" };
  const get = () => { try { return sessionStorage.getItem(KEY) || ""; } catch { return ""; } };
  const set = v => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch { /* 저장소 차단 */ } };
  const tell = text => { $("classTell").textContent = text; };
  let first = false, idle = 0, key = get();

  function mode(on) {
    first = on;
    $("codeBox").hidden = $("pin2Box").hidden = !on;
    $("cCode").required = $("cPin2").required = on;
    $("pinText").textContent = on ? "새 핀번호 (여섯 자리)" : "핀번호 (여섯 자리)";
    $("cGo").textContent = on ? "핀번호 정하고 열기" : "우리 반 열기";
    $("cMode").textContent = on ? "핀번호가 있어요" : "처음이에요";
    tell("");
  }
  function close(text = "") {
    key = ""; set(""); clearTimeout(idle);
    $("classBox").replaceChildren(); $("classBox").hidden = true; $("classForm").hidden = false;
    $("classForm").reset(); mode(false); tell(text);
  }
  const stay = () => { clearTimeout(idle); if (key) idle = setTimeout(() => close("15분 동안 쓰지 않아 화면을 닫았어요."), 15 * 60000); };
  ["pointerdown", "keydown", "scroll"].forEach(t => addEventListener(t, stay, { passive: true }));

  const bars = (list, max) => `<ul class="bars">${list.map(([n, v]) => `<li><span>${esc(n)}</span><span><i style="width:${v / max * 100}%"></i></span><b>${v}명</b></li>`).join("")}</ul>`;
  function draw(r) {
    const s = r.students, stops = J.STOPS.filter(x => r.stops[x.id]).map(x => [x.name, r.stops[x.id]]).sort((a, b) => b[1] - a[1]);
    $("classBox").innerHTML = `<div class="band-head"><h3>${esc(r.grade)}학년 ${esc(r.class_no)}반</h3></div>
      <dl class="sum"><div><dt>가입한 학생</dt><dd>${s.length}명</dd></div><div><dt>도장 받은 학생</dt><dd>${s.filter(x => x.stamps).length}명</dd></div><div><dt>2주 안에 활동</dt><dd>${s.filter(x => x.seen === "new").length}명</dd></div></dl>
      <h3 class="sub-title">번호별 참여</h3>${s.length ? `<ul class="nos">${s.map(x => `<li${x.stamps ? "" : ' class="none"'}><b>${x.no}번 · 도장 ${x.stamps}개</b><small>${SEEN[x.seen]}</small></li>`).join("")}</ul>` : "<p>아직 가입한 학생이 없어요.</p>"}
      <h3 class="sub-title">활동별 참여</h3>${stops.length ? bars(stops, s.length) : "<p>다섯 명 이상 가입하고 활동을 시작하면 나와요.</p>"}
      <h3 class="sub-title">우리 반이 많이 고른 가치</h3>${r.values.length ? bars(r.values.map(v => [v.name, v.n]), s.length) : "<p>다섯 명 이상 참여하면, 세 명 이상 고른 가치만 나와요.</p>"}
      <p class="from">도장 수는 참여를 보는 숫자일 뿐이에요. 성적이나 비교 자료로 쓰지 말고, 학생에게 말을 건네는 계기로 써 주세요.</p>
      <div class="btns" style="margin-top:16px"><button class="btn main" type="button" id="cOut">화면 닫기</button></div>`;
    $("cOut").onclick = () => close("닫았어요.");
    $("classForm").hidden = true; $("classBox").hidden = false; tell(""); stay();
  }
  const lock = on => $("classForm").querySelectorAll("button,input,select").forEach(x => { x.disabled = on; });
  async function open() {
    lock(true); tell("우리 반 화면을 열고 있어요.");
    try { draw(await Student.ask("class/view", { key })); }
    catch (e) { if (e.code === "CLASS_EXPIRED") close(MSG[e.code]); else tell(MSG[e.code] || e.message); }
    finally { lock(false); }
  }
  $("cMode").onclick = () => mode(!first);
  $("classForm").onsubmit = async e => {
    e.preventDefault();
    const v = { grade: $("cGrade").value, class_no: $("cNo").value, pin: $("cPin").value };
    if (first && v.pin !== $("cPin2").value) return tell("두 핀번호가 서로 달라요.");
    if (first) v.code = $("cCode").value;
    lock(true); tell("확인하고 있어요.");
    try { key = (await Student.ask(first ? "class/start" : "class/login", v)).key; set(key); $("classForm").reset(); mode(false); await open(); }
    catch (x) { tell(MSG[x.code] || x.message); $("cPin").value = $("cPin2").value = ""; }
    finally { lock(false); }
  };
  addEventListener("pageshow", e => { if (e.persisted && !get()) close(); });
  // 안내장의 QR코드로 들어오면 학년과 반을 미리 채움 (#class-2-3, 처음이면 #class-2-3-new)
  const seat = /^#class-([1-3])-(\d{1,2})(-new)?$/.exec(location.hash);
  if (seat && !key) { $("cGrade").value = seat[1]; $("cNo").value = seat[2]; if (seat[3]) mode(true); $("class").scrollIntoView({ behavior: "instant" }); $(seat[3] ? "cCode" : "cPin").focus({ preventScroll: true }); }
  if (key) open();

  document.querySelectorAll("[data-plan]").forEach(b => { b.onclick = async () => {
    const q = new URLSearchParams({ plan: b.dataset.plan, t: b.dataset.title });
    J.toast(await J.copy(`${J.BASE}index.html?${q}`) ? "활동 링크를 복사했어요." : "복사하지 못했어요.");
  }; });
})();
