// 활동 관리 > 미니게임 기록 관리 : 게임마다 순위 보기, 지우기, 고치기(명예의 전당과 성격 유형), 초기화. 펼칠 때 admin-manage.js가 받음
// 서버가 관리자 열쇠를 확인하므로, 이 파일이 보여도 로그인하지 않으면 아무것도 할 수 없습니다.
function startGames() {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc, box = $("games"), num = n => (+n).toLocaleString("ko-KR");
  // read : 읽는 기능, send : 고치는 기능의 앞부분, body : 함께 보낼 값, edit : 고칠 수 있는 것(점수의 가장 큰 값, 0이면 닉네임만), page : 게임 주소
  const mini = (game, hall) => ({ read: "mini", send: "admin/mini", body: hall ? { game, hall: true } : { game } });
  const quiz = r => `${num(r.score)}개 맞힘, ${num(r.extra)}개 틀림`, dojang = r => `${num(r.score)}점, 최대 ${num(r.combo)}콤보`, run = r => `${num(r.score)}점, 꿈 글자 ${num(r.extra)}/20`;
  const BOARDS = {
    dojang: { name: "도장 팡팡 순위표", page: "dojang.html", read: "dojang", send: "admin/dojang", body: {}, point: dojang },
    hall: { name: "도장 팡팡 명예의 전당", page: "hall.html", read: "hall", send: "admin/hall", body: {}, point: dojang, edit: 10000 },
    quiz: { name: "스피드 퀴즈 순위표", page: "quiz.html", ...mini("quiz"), point: quiz },
    quizHall: { name: "퀴즈왕 명예의 전당", page: "quiz-hall.html", ...mini("quiz", true), point: quiz, edit: 100 },
    cards: { name: "카드 뒤집기 순위표", page: "cards.html", ...mini("cards"), point: r => `${(r.score / 10).toFixed(1)}초, ${num(r.extra)}번 뒤집음` },
    words: { name: "진로 팡팡 순위표", page: "words.html", ...mini("words"), point: r => r.score > 100 ? `${num(r.score)}점, 레벨 ${num(r.extra)}` : `예전 단어 팡팡 ${num(r.score)}개, 최대 ${num(r.extra)}콤보` },
    run: { name: "달려라 여진 순위표", page: "run.html", ...mini("run"), point: run },
    runHall: { name: "달려라 여진 명예의 전당", page: "run-hall.html", ...mini("run", true), point: run, edit: 90000 },
    mbti: { name: "성격 유형 친구 목록", page: "mbti-school.html", read: "mbti", send: "admin/mbti", body: {}, point: r => r.type, edit: 0 }
  };
  const tell = t => { $("gameTell").textContent = t; };
  const why = e => e.code === "GONE" ? "이미 지워진 기록이에요. 새로 고침을 눌러 주세요." : e.message;
  let at = "dojang", data = null, fixing = "", year = "", busy = false;

  const isHall = () => ["hall", "quizHall", "runHall"].includes(at);
  const rows = () => data ? data.top || data.list : [];
  const label = () => BOARDS[at].name + (at === "mbti" && data ? ` ${data.year}년` : "");
  // 일하는 동안에는 모든 단추를 막아 두 번 눌리지 않게 함
  async function work(text, job) {
    if (busy) return false;
    busy = true; box.querySelectorAll("button,input,select").forEach(el => { el.disabled = true; }); tell(text);
    let done;
    try { done = await job(); } catch (e) { done = why(e); }
    busy = false; box.querySelectorAll("button,input,select").forEach(el => { el.disabled = false; });
    draw(); tell(done || "");
    return true;
  }
  function draw() {
    const b = BOARDS[at], list = rows();
    $("gameTabs").innerHTML = Object.entries(BOARDS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === at}">${v.name}</button>`).join("");
    $("gameHead").textContent = label(); $("gameSee").href = "../game/" + b.page;
    $("gameYearBox").hidden = at !== "mbti" || !data;
    if (at === "mbti" && data) $("gameYear").innerHTML = data.years.map(y => `<option${y === data.year ? " selected" : ""}>${esc(y)}</option>`).join("");
    $("gameCount").textContent = !data ? "" : at === "mbti" ? `${data.year}년에 올린 학생 ${num(list.length)}명` : !list.length ? "아직 기록이 없어요." : isHall() ? "학생마다 가장 높은 기록 하나씩, 10위까지 보여요." : `등록한 기록 ${num(data.total)}개 가운데 10위까지 보여요. 지우면 다음 순위가 올라와요.`;
    $("gameReset").textContent = `${label()} 초기화`; $("gameReset").disabled = !list.length;
    $("gameRows").innerHTML = list.map(r => {
      const head = `<p><b>${r.rank ? r.rank + "위 " : ""}${esc(r.name)}</b> · ${esc(b.point(r))}</p><small>${esc(r.by)}${r.at ? " · " + new Date(r.at).toLocaleDateString("ko-KR") : ""}</small>`;
      if (r.id === fixing) return `<li>${head}<form data-id="${esc(r.id)}"><label class="field">닉네임<input name="nick" maxlength="12" autocomplete="off" required value="${esc(r.name)}"></label>${b.edit ? `<label class="field">${at === "quizHall" ? "맞힌 수" : "점수"}<input name="score" type="number" min="0" max="${b.edit}" step="1" required value="${r.score}"></label>` : ""}<div class="btns"><button class="btn main">저장</button><button class="btn" type="button" data-do="stop">그만두기</button></div></form></li>`;
      return `<li>${head}<div class="btns">${"edit" in b ? `<button class="btn" type="button" data-do="fix" data-id="${esc(r.id)}">고치기</button>` : ""}<button class="btn" type="button" data-do="remove" data-id="${esc(r.id)}">지우기</button></div></li>`;
    }).join("");
  }
  const load = (text = "기록을 받고 있어요.") => work(text, async () => { const b = BOARDS[at]; data = null; fixing = ""; data = await Teacher.ask(b.read, at === "mbti" && year ? { year } : b.body); });
  const send = (text, what, body, done) => work(text, async () => { const b = BOARDS[at]; data = await Teacher.ask(`${b.send}/${what}`, { ...b.body, ...body }); fixing = ""; return done; });

  $("gameTabs").onclick = e => { const k = e.target.closest("[data-k]")?.dataset.k; if (k && !busy) { at = k; year = ""; load(); } };
  $("gameLoad").onclick = () => load();
  $("gameYear").onchange = () => { year = $("gameYear").value; load(); };
  $("gameReset").onclick = () => {
    const name = label();
    if (confirm(`${name}의 기록을 모두 지울까요?\n${["dojang", "quiz", "run"].includes(at) ? "명예의 전당 기록은 그대로 남아요.\n" : ""}지운 기록은 되돌릴 수 없어요.`)) send("지우고 있어요.", "reset", at === "mbti" ? { year: data.year } : {}, `${name} 초기화를 마쳤어요.`);
  };
  $("gameRows").onclick = e => {
    const b = e.target.closest("[data-do]"); if (!b) return;
    if (b.dataset.do === "stop") { fixing = ""; return draw(); }
    const r = rows().find(x => x.id === b.dataset.id); if (!r) return;
    if (b.dataset.do === "fix") { fixing = r.id; draw(); return $("gameRows").querySelector("input").focus(); }
    if (confirm(`${r.name} (${r.by})의 기록을 지울까요?\n${label()}에서만 지워지고, 되돌릴 수 없어요.`)) send("지우고 있어요.", "remove", { id: r.id }, "기록을 지웠어요.");
  };
  $("gameRows").onsubmit = e => {
    e.preventDefault();
    const f = e.target.elements, body = { id: e.target.dataset.id, name: f.nick.value };
    if (f.score) body.score = +f.score.value;
    send("고치고 있어요.", "edit", body, "기록을 고쳤어요.");
  };

  // 여러 게임 한꺼번에 초기화 : 하나씩 차례로 지우고, 끊기면 어디까지 지웠는지 알려 줌
  const ALL = { ...Object.fromEntries(Object.entries(BOARDS).map(([k, b]) => [k, b.name])), jin: "진진가 퀴즈방 점수판" };
  ALL.mbti += " (올해 기록)";
  $("gameAll").innerHTML = Object.entries(ALL).map(([k, name]) => `<label class="guest-ok"><input type="checkbox" value="${k}">${name}</label>`).join("");
  $("gameAllForm").onsubmit = e => {
    e.preventDefault();
    const picks = [...$("gameAll").querySelectorAll(":checked")].map(i => i.value);
    if (!picks.length) return tell("초기화할 게임을 먼저 골라 주세요.");
    if (!confirm(`아래 ${picks.length}가지 기록을 모두 지울까요?\n\n${picks.map(k => "- " + ALL[k]).join("\n")}\n\n지운 기록은 되돌릴 수 없어요.`)) return;
    work("지우고 있어요.", async () => {
      const done = [];
      try {
        for (const k of picks) {
          tell(`${ALL[k]} 기록을 지우고 있어요. (${done.length + 1}/${picks.length})`);
          const b = BOARDS[k];
          if (k === "jin") await Teacher.ask("admin/jin/reset", {});
          else {
            const r = await Teacher.ask(b.send + "/reset", k === "mbti" ? { year: (await Teacher.ask("mbti", {})).now } : b.body);
            if (k === at) { data = r; fixing = ""; }
          }
          done.push(ALL[k]); $("gameAll").querySelector(`[value=${k}]`).checked = false;
        }
      } catch (x) { return `${why(x)} ${done.length ? `${done.join(", ")}까지 지웠고, 나머지는 그대로예요.` : "지운 기록은 없어요."}`; }
      if (picks.includes("jin") && $("jin").open) $("jinLoad").click();
      return `${done.length}가지 기록을 초기화했어요: ${done.join(", ")}`;
    });
  };
  draw();
  return { load };
}
