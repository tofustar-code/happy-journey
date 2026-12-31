// 체크리스트 : 체크한 자리만 이 기기의 브라우저에 저장합니다. 서버로 보내지 않습니다.
(function () {
  "use strict";
  var KEY = "happy_journey_study_checks";
  var boxes = Array.prototype.slice.call(document.querySelectorAll("#checks input"));
  var count = document.getElementById("count"), meter = document.getElementById("meter"), where = document.getElementById("where");

  function show() {
    var n = boxes.filter(function (b) { return b.checked; }).length;
    count.textContent = n + "/" + boxes.length;
    meter.value = n;
  }
  function save() {
    show();
    try { localStorage.setItem(KEY, boxes.map(function (b) { return b.checked ? "1" : "0"; }).join("")); }
    catch (e) { where.textContent = "이 브라우저에서는 저장할 수 없어요. 창을 닫으면 체크가 사라져요."; }
  }

  var kept = "";
  try { kept = localStorage.getItem(KEY) || ""; } catch (e) { /* 저장이 막힌 기기 */ }
  boxes.forEach(function (b, i) { b.checked = kept.charAt(i) === "1"; b.addEventListener("change", save); });
  document.getElementById("clear").addEventListener("click", function () { boxes.forEach(function (b) { b.checked = false; }); save(); });
  show();

  // 오른쪽 아래 '목차' 단추 : 목차를 지나 내려간 뒤에만 보임
  var toc = document.getElementById("toc"), up = document.querySelector(".up");
  function place() { up.hidden = toc.getBoundingClientRect().bottom > 0; }
  addEventListener("scroll", place, { passive: true });
  addEventListener("resize", place);
  place();
})();
