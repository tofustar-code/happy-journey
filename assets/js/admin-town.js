// 관리자 페이지의 소식 관리 : 학생과 졸업생의 글을 확인하고 공개합니다.
function startTown() {
  "use strict";
  const $ = id => document.getElementById(id), esc = Journey.esc;
  const NAMES = { news: "기쁜 소식", info: "진로·진학 정보", month: "이달의 질문", ask: "선배에게 묻기", meet: "선배와 만남", story: "선배의 길", letter: "두부쌤께 편지", plan: "진학 일정" };
  const TABS = { wait: "확인할 글", letter: "두부쌤께 편지", all: "모든 글" };
  // 이달의 질문을 고르면 그 달의 질문을 미리 적어 둠 (1월부터 12월)
  const MONTHLY = ["올해 꼭 해 보고 싶은 도전은 무엇인가요?", "지난 한 해, 가장 뿌듯했던 순간은 언제인가요?", "새 학년의 나를 한 낱말로 소개한다면?", "요즘 시간 가는 줄 모르고 빠져드는 일은 무엇인가요?", "고마운 어른이나 닮고 싶은 사람은 누구인가요?", "하루만 다른 직업으로 살아 본다면 무엇을 해 볼까요?", "방학에 배워 보고 싶은 것은 무엇인가요?", "실패했지만 배운 것이 있었던 경험을 들려주세요.", "친구가 말해 준 나의 강점은 무엇인가요?", "10년 뒤의 나는 어떤 아침을 보내고 있을까요?", "진로 때문에 고민될 때 나는 어떻게 하나요?", "올해의 나에게 상을 준다면 어떤 상을 줄까요?"];
  let posts = [], more = {}, tab = "wait", size = 30, loaded = false, fixing = "";
  async function run(text, what, body, done) {
    const parts = [...$("town").querySelectorAll("button,input,select,textarea")];
    parts.forEach(el => { el.disabled = true; }); $("townTell").textContent = text;
    try {
      const r = await Teacher.town(what, { ...body, size });
      posts = r.posts; more = r.more; loaded = true; $("townBox").hidden = false; $("townTell").textContent = done; parts.forEach(el => { el.disabled = false; }); draw(); return true;
    } catch (e) { $("townTell").textContent = e.message; parts.forEach(el => { el.disabled = false; }); return false; }
  }
  const title = p => p.parent ? `댓글: ${posts.find(x => x.id === p.parent)?.title || ""}` : p.title;
  // 답장하지 않은 편지 : 마지막 말이 선생님이 아닌 편지
  const unread = () => posts.filter(p => p.kind === "letter" && !p.parent && ![...posts.filter(x => x.parent === p.id)].at(-1)?.teacher).length;
  function draw() {
    const waiting = posts.filter(p => p.status === "wait");
    $("townTabs").innerHTML = Object.entries(TABS).map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${t}${k === "wait" ? ` ${waiting.length}` : k === "letter" && unread() ? ` (답장 전 ${unread()})` : ""}</button>`).join("");
    const list = tab === "wait" ? waiting : posts.filter(p => (tab === "all" ? p.kind !== "letter" : p.kind === "letter") && !p.parent).flatMap(p => [p, ...posts.filter(x => x.parent === p.id)]);
    $("townRows").innerHTML = list.map(p => `<li class="${p.status}"><small>${NAMES[p.kind]}${p.tag ? ` (${esc(p.tag)})` : ""}${p.meet_at ? ` (${esc(p.meet_at)})` : ""} · ${esc(Student.who(p.real || p.who))}${p.teacher ? "" : ` · 화면 이름: ${esc(Student.who(p.who))}`} · ${Journey.day(p.at)} 올림 · ${p.kind === "letter" ? "비밀 편지" : { wait: "확인 전", ok: "공개", hide: "비공개" }[p.status]}</small><b>${esc(title(p))}</b><p>${esc(p.body)}</p>${p.joined?.length ? `<p class="note">참여 신청 ${p.joined.length}명: ${esc(p.joined.map(Student.who).join(", "))}</p>` : ""}${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">${esc(p.link)}</a>` : ""}<div class="btns">${p.kind !== "letter" && p.status !== "ok" ? `<button class="btn main" type="button" data-do="ok" data-id="${p.id}">공개하기</button>` : ""}${p.kind !== "letter" && p.status !== "hide" ? `<button class="btn" type="button" data-do="hide" data-id="${p.id}">비공개로 두기</button>` : ""}${p.parent ? "" : `<button class="btn" type="button" data-do="reply" data-id="${p.id}">${p.kind === "letter" ? "답장 쓰기" : "댓글 쓰기"}</button>`}${p.teacher && !p.parent ? `<button class="btn" type="button" data-do="fix" data-id="${p.id}">고치기</button>` : ""}<button class="btn" type="button" data-do="remove" data-id="${p.id}">지우기</button></div></li>`).join("") || `<li>${tab === "wait" ? "확인할 글이 없어요." : "아직 글이 없어요."}</li>`;
    $("townMore").hidden = tab === "wait" || !(tab === "letter" ? more.letter : Object.keys(more).some(k => k !== "letter"));
  }
  $("townLoad").onclick = () => run("새 글을 받고 있어요.", "", {}, "");
  $("townMore").onclick = () => { size += 100; run("지난 글을 받고 있어요.", "", {}, ""); };
  $("townTabs").onclick = e => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; draw(); } };
  const fit = () => {
    const k = $("tKind").value, meet = k === "meet", plan = k === "plan", q = MONTHLY[new Date().getMonth()];
    $("tWhen").required = meet; $("tWhen").closest("label").hidden = !meet;
    $("tFrom").required = plan; $("tDays").hidden = !plan; $("tGuestBox").hidden = k !== "info";
    $("tLinkText").textContent = meet ? "만남 주소 (줌, 구글 미트 등. 아직 없으면 비워 두고 나중에 고쳐요)" : "관련 주소 (없으면 비워 두세요)";
    if (k === "month" && !$("tTitle").value) { $("tTitle").value = q; $("tBody").value = "짧게 한 줄만 적어도 좋아요. 선배들의 답도 기다려요."; }
    else if (k !== "month" && $("tTitle").value === q) $("tTitle").value = $("tBody").value = "";
  };
  $("tKind").onchange = fit; fit();
  const form = $("townForm");
  // 올린 글 고치기 : 위쪽 글쓰기 칸에 그대로 불러옴. 종류는 바꾸지 않음
  function fix(p) {
    fixing = p ? p.id : ""; form.reset(); delete form.dataset.typed;
    if (p) { $("tKind").value = p.kind; $("tTitle").value = p.title; $("tBody").value = p.body; $("tLink").value = p.link; $("tWhen").value = p.kind === "meet" ? p.meet_at.replace(" ", "T") : ""; $("tGuest").checked = Boolean(p.tag);
      if (p.kind === "plan") [$("tFrom").value, $("tTo").value] = p.meet_at.split("~"); }
    fit();
    $("tKind").closest("label").hidden = Boolean(p); $("tStop").hidden = $("tEdit").hidden = !p;
    $("tEdit").textContent = p ? `‘${p.title}’ 글을 고치고 있어요. 댓글과 참여 신청은 그대로 있어요.` : "";
    $("tGo").textContent = p ? "고친 내용 저장" : "올리기";
    form.closest("details").open = Boolean(p);
    if (p) { form.closest("details").scrollIntoView({ block: "center" }); $("tTitle").focus({ preventScroll: true }); }
  }
  $("tStop").onclick = () => fix(null);
  // 쓰던 글이 있을 때 창을 닫거나 다른 화면으로 가면 한 번 물어봄
  $("townBox").addEventListener("input", e => { const f = e.target.closest("form"); if (f) f.dataset.typed = "1"; });
  addEventListener("beforeunload", e => { if ($("townBox").querySelector("form[data-typed]")) e.preventDefault(); });
  $("townForm").onsubmit = async e => {
    e.preventDefault();
    if (await run(fixing ? "고치고 있어요." : "올리고 있어요.", fixing ? "edit" : "write", { id: fixing, kind: $("tKind").value, title: $("tTitle").value, body: $("tBody").value, link: $("tLink").value, guest: $("tGuest").checked,
      meet_at: $("tKind").value === "plan" ? `${$("tFrom").value}~${$("tTo").value || $("tFrom").value}` : $("tWhen").value.replace("T", " ") },  fixing ? "글을 고쳤어요." : "글을 올렸어요.")) fix(null);
  };
  $("townRows").onclick = e => {
    const b = e.target.closest("[data-do]"); if (!b) return;
    const { do: what, id } = b.dataset, p = posts.find(x => x.id === id);
    if (what === "ok" || what === "hide") return run("바꾸고 있어요.", "status", { id, status: what }, what === "ok" ? "공개했어요." : "비공개로 두었어요. 쓴 사람에게는 보여요.");
    if (what === "fix") return fix(p);
    if (what === "remove") { if (confirm(`‘${title(p)}’ 글을 지울까요?\n댓글도 함께 지워지고, 되돌릴 수 없어요.`)) run("지우고 있어요.", "remove", { id }, "지웠어요."); return; }
    if (b.closest("li").querySelector("form")) return;
    const f = document.createElement("form");
    f.innerHTML = '<textarea class="input" rows="3" maxlength="1500" aria-label="답글" required></textarea><div><button class="btn main">보내기</button></div>';
    f.onsubmit = x => { x.preventDefault(); run("보내고 있어요.", "write", { parent: id, body: f.querySelector("textarea").value }, "보냈어요."); };
    b.closest("li").append(f); f.querySelector("textarea").focus();
  };
  return { open(t) {
    if (t?.startsWith("write-")) { const f = $("townForm"), k = $("tKind"), show = () => { f.closest("details").open = true; k.value = t.slice(6); k.dispatchEvent(new Event("change", { bubbles: true })); f.closest("details").scrollIntoView({ block: "center", behavior: "instant" }); }; if (loaded) return show(); return Promise.resolve(run("새 글을 받고 있어요.", "", {}, "")).then(show); }
    if (t && TABS[t]) tab = t; if (!loaded) run("새 글을 받고 있어요.", "", {}, ""); else if (t) draw(); } };
}
