// 계절 디자인 : 선생님이 관리자 페이지에서 고른 계절을 모든 화면에 입힙니다.
// 고른 값은 상담 관리와 같은 구글 서버에 저장됩니다. 서버에서 값을 받지 못하면 아래 BASIC을 씁니다.
(() => {
  "use strict";
  const BASIC = "auto"; // auto(날짜에 맞춰 자동), spring, summer, autumn, winter 가운데 하나
  const LIST = {
    spring: { name: "봄", months: "3~5월", look: "벚꽃과 튤립", hi: "안녕, 나는 여진이야! 벚꽃 길 따라 어디로 가 볼까?" },
    summer: { name: "여름", months: "6~8월", look: "푸른 나무와 수국", hi: "안녕, 나는 여진이야! 초록빛 여름 마을, 어디부터 갈까?" },
    autumn: { name: "가을", months: "9~11월", look: "단풍과 국화", hi: "안녕, 나는 여진이야! 단풍 구경하며 어디로 가 볼까?" },
    winter: { name: "겨울", months: "12~2월", look: "눈사람과 소나무", hi: "안녕, 나는 여진이야! 눈 오는 날, 어느 부스부터 갈까?" }
  };
  const KEY = "happy_journey_season", FRESH = 10 * 60000; // 서버에는 기기마다 10분에 한 번만 물어봄
  const BASE = new URL("../../", document.currentScript.src).href, root = document.documentElement;
  const known = v => v === "auto" || Object.hasOwn(LIST, v);
  const byDate = () => ["winter", "spring", "summer", "autumn"][Math.floor(((new Date().getMonth() + 1) % 12) / 3)];
  const asked = new URLSearchParams(location.search).get("season");
  const preview = Object.hasOwn(LIST, asked) ? asked : ""; // 주소에 ?season=spring 을 붙이면 그 화면만 미리 보기

  let memory = {}, turn = 0; // turn : 선생님이 새로 고른 뒤 늦게 도착한 예전 응답을 버리기 위한 번호
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || memory; } catch { return memory; } };
  const store = v => { memory = { v, t: Date.now() }; try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* 저장이 막힌 기기 */ } };
  const value = () => known(saved().v) ? saved().v : BASIC;
  const current = () => preview || (value() === "auto" ? byDate() : value());

  function apply() {
    const s = current();
    root.dataset.season = s;
    document.querySelectorAll("[data-greet]").forEach(el => { el.textContent = LIST[s].hi; });
  }
  function decorate() {
    document.querySelectorAll(".hero.fest").forEach(el => {
      const box = document.createElement("div");
      box.className = "drift"; box.setAttribute("aria-hidden", "true");
      box.innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37 + 6) % 100}%;--t:${9 + (i * 5) % 8}s;--d:-${(i * 3.7) % 16}s;--z:${12 + (i * 7) % 12}px"></i>`).join("");
      el.prepend(box);
    });
    if (preview) {
      const tag = Object.assign(document.createElement("p"), { className: "preview-tag", textContent: `${LIST[preview].name} 디자인 미리 보기` });
      document.body.append(tag);
    }
    apply();
  }
  const server = () => window.APP_CONFIG ? Promise.resolve() : new Promise((ok, no) => {
    document.head.append(Object.assign(document.createElement("script"), { src: BASE + "counsel/booking/js/config.js", onload: ok, onerror: no }));
  });
  // 결과 : ok(받음), old(서버에 계절 기능이 아직 없음), off(연결 안 됨)
  async function refresh() {
    const mine = turn;
    try {
      await server();
      const res = await fetch(window.APP_CONFIG.SERVER_URL, {
        method: "POST", body: JSON.stringify({ action: "season", body: {} }), headers: { "Content-Type": "text/plain;charset=utf-8" },
        credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(20000)
      });
      const data = await res.json();
      if (mine !== turn) return "ok";
      if (known(data.season)) { store(data.season); apply(); return "ok"; }
      store(saved().v);
      return data.error === "INVALID_INPUT" ? "old" : "off";
    } catch { if (mine !== turn) return "ok"; store(saved().v); return "off"; }
  }

  window.Season = { LIST, byDate, value, refresh, keep: v => { turn++; store(v); apply(); } };
  apply();
  const start = () => {
    decorate();
    // 한 반이 동시에 접속해도 서버에 몰리지 않도록 조금씩 나누어 물어봄
    if (!preview && document.body.dataset.zone !== "admin" && !(Date.now() - saved().t < FRESH)) setTimeout(refresh, 600 + Math.random() * 4000);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
