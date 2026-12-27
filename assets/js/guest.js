// 보호자·교직원 화면 공통 : 로그인하지 않아도 열림. 서버는 선생님이 공개하기로 고른 일정, 정보, 주소만 보내 줌
// 화면에 #plans(일정), #infos(정보), #support(천안고입지원단)가 있으면 채움. 지원단 주소는 화면에 적혀 있고, 관리자가 다른 주소를 저장했을 때만 바꿈
(() => {
  "use strict";
  const J = Journey, $ = id => document.getElementById(id), esc = J.esc;
  const link = p => p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">자세히 보기 (새 창)</a>` : "";
  const day = d => new Date(d + "T00:00").toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
  function plan(p) {
    const left = Math.round((new Date(p.from + "T00:00") - new Date(J.today() + "T00:00")) / 86400000);
    return `<li${left <= 0 ? ' class="now"' : ""}><span class="day"><span>${day(p.from)}</span>${p.to !== p.from ? ` <span>~ ${day(p.to)}</span>` : ""}<small>${p.from.slice(0, 4)}년 · ${left > 0 ? `${left}일 남음` : p.to !== p.from ? "진행 중" : "오늘"}</small></span><span><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p>${link(p)}</span></li>`;
  }
  const fill = (id, html) => { if ($(id)) $(id).innerHTML = html; };
  // 충남 고입 일정표 : 관리자 페이지의 [화면 관리]에서 해마다 바꿈. 날짜가 지난 줄은 흐리게, 모두 지나면 표를 접음
  function high() {
    const p = J.site.plan || J.PLAN, rows = p.rows.filter(r => r.end), left = rows.some(r => r.end >= J.today());
    if (!$("highPlan")) return;
    $("highBox").hidden = !left;
    $("highPlan").innerHTML = rows.map(r => `<tr${r.end < J.today() ? ' class="past"' : ""}><th>${esc(r.when)}</th><td>${esc(r.school)}</td><td>${esc(r.what)}</td></tr>`).join("");
    $("highNote").textContent = left ? p.note : "올해 고입 일정이 모두 끝났어요. 다음 일정은 충남교육청 공고가 나오면 여기에 올릴게요.";
  }
  high(); addEventListener("journey:site", high);
  // 지난번에 받은 내용을 먼저 보여 주고 뒤에서 새로 받음
  const KEEP = "happy_journey_guest";
  const show = r => {
    fill("plans", r.plans.filter(p => p.to >= J.today()).map(plan).join("") || "<li>지금 알려 드릴 일정이 없어요. 충남교육청 고입전형 누리집에서 전체 일정을 볼 수 있어요.</li>");
    fill("infos", r.infos.map(p => `<li><h3>${esc(p.title)}${J.newTag?.(p.at) || ""}</h3><p>${esc(p.body)}</p>${link(p)}<small class="note">${new Date(p.at).toLocaleDateString("ko-KR")}</small></li>`).join("") || "<li>곧 새로운 정보를 올릴게요.</li>");
    if (r.support && /^https?:\/\//.test(r.support) && $("support")) $("support").href = r.support;
  };
  let old = null;
  try { old = JSON.parse(localStorage.getItem(KEEP)); if (old) show(old); } catch { old = null; }
  (async () => {
    try {
      const r = await Student.ask("guest");
      show(r);
      try { localStorage.setItem(KEEP, JSON.stringify(r)); } catch { /* 저장이 막힌 기기 */ }
    } catch { if (!old) ["plans", "infos"].forEach(id => fill(id, "<li>지금은 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</li>")); }
  })();
})();
