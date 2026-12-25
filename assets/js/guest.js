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
  // 날짜가 지난 줄은 흐리게 (표의 data-end)
  document.querySelectorAll("[data-end]").forEach(r => { if (r.dataset.end < J.today()) r.classList.add("past"); });
  (async () => {
    try {
      const r = await Student.ask("guest");
      fill("plans", r.plans.filter(p => p.to >= J.today()).map(plan).join("") || "<li>지금 알려 드릴 일정이 없어요. 충남교육청 고입전형 누리집에서 전체 일정을 볼 수 있어요.</li>");
      fill("infos", r.infos.map(p => `<li><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p>${link(p)}<small class="note">${new Date(p.at).toLocaleDateString("ko-KR")}</small></li>`).join("") || "<li>곧 새로운 정보를 올릴게요.</li>");
      if (r.support && /^https?:\/\//.test(r.support) && $("support")) { $("support").href = r.support; }
    } catch { ["plans", "infos"].forEach(id => fill(id, "<li>지금은 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</li>")); }
  })();
})();
