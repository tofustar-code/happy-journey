// 관리자 페이지의 설정과 점검 : 계절 디자인, 지난 자료 정리
function startSetup() {
  "use strict";
  const J = Journey, $ = id => document.getElementById(id);
  // ---------- 계절 디자인 ----------
  const S = Season, label = v => v === "auto" ? `자동 (지금은 ${S.LIST[S.byDate()].name})` : S.LIST[v].name;
  const mini = k => `<span class="mini fest" data-season="${k}"></span>`;
  const card = (k, name, note, pic) => `<label for="s_${k}"><input type="radio" name="season" id="s_${k}" value="${k}">${pic}<span class="cap"><b>${name}</b><small>${note}</small></span></label>`;
  $("seasons").insertAdjacentHTML("beforeend", card("auto", "자동", "날짜에 맞춰 저절로 바뀌어요", `<span class="four">${Object.keys(S.LIST).map(mini).join("")}</span>`) + Object.entries(S.LIST).map(([k, s]) => card(k, s.name, `${s.look} · 자동일 때 ${s.months}`, mini(k))).join(""));
  const chosen = () => document.querySelector("[name=season]:checked").value;
  const tell = text => { $("tell").textContent = text; };
  const aim = () => { const v = chosen(); $("seeSeason").href = `${J.BASE}index.html?season=${v === "auto" ? S.byDate() : v}`; };
  const showSeason = () => { $("s_" + S.value()).checked = true; $("now").textContent = `지금 반영된 디자인: ${label(S.value())}`; aim(); };
  const OLD = "구글 서버에 계절 저장 기능이 아직 없어서 반영할 수 없어요. ‘01_구글 서버 바꾸는 순서.txt’를 따라 한 번만 넣어 주세요. 그때까지는 날짜에 맞춰 자동으로 바뀌어요.";
  let touched = false;
  $("seasons").onchange = () => { touched = true; aim(); };
  showSeason();
  S.refresh().then(r => { if (r === "ok" && !touched) showSeason(); if (r === "ok") $("now").textContent = `지금 반영된 디자인: ${label(S.value())}`; if (r === "old") tell(OLD); if (r === "off") tell("서버에 연결하지 못해 이 기기에 남은 값을 보여 주고 있어요."); });
  async function applySeason() {
    const v = chosen(), b = $("applySeason");
    b.disabled = true; tell("반영하고 있어요.");
    try {
      await Teacher.season(v);
      S.keep(v); showSeason(); 
      tell(`${label(v)} 디자인을 반영했어요.`);
    } catch (e) {
      tell(e.code === "INVALID_INPUT" ? OLD : e.message);
    } finally { b.disabled = false; }
  }
  $("applySeason").onclick = applySeason;

  // ---------- 지난 자료 정리 ----------
  const cTell = t => { $("cleanTell").textContent = t; };
  function counts(r, done = "") {
    $("cleanAgency").hidden = !r.agency; $("cleanCounsel").hidden = !(r.slots || r.books);
    $("cleanAgency").textContent = `모둠 활동 ${r.agency}건 지우기`; $("cleanCounsel").textContent = `상담 신청 ${r.books}건과 상담 시간 ${r.slots}개 지우기`;
    cTell(done + (r.agency || r.slots || r.books ? `${r.from} 전의 자료예요.` : "지울 지난 자료가 없어요."));
  }
  async function clean(what, name) {
    if (what && !confirm(`${name}를 할까요?\n구글 시트 사본을 먼저 남겨 주세요. 지운 자료는 되돌릴 수 없어요.`)) return;
    const all = ["cleanLook", "cleanAgency", "cleanCounsel"].map($); all.forEach(b => { b.disabled = true; }); cTell(what ? "지우고 있어요." : "확인하고 있어요.");
    try { counts(await Teacher.ask(what ? "admin/clean/do" : "admin/clean", { what }), what ? "지웠어요. " : ""); } catch (e) { cTell(e.message); } finally { all.forEach(b => { b.disabled = false; }); }
  }
  $("cleanLook").onclick = () => clean();
  $("cleanAgency").onclick = e => clean("agency", e.target.textContent);
  $("cleanCounsel").onclick = e => clean("counsel", e.target.textContent);

  return { open(id) { if (id) $(id)?.scrollIntoView({ block: "start", behavior: "instant" }); } };
}
