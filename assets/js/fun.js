// 즐길 거리 : 오늘의 3분 미션, 진로 포춘쿠키, 우리 반 두부 키우기, 이주의 친구 문제, 깜짝 선물
// 처음 화면(index.html), 3분 미션(mission), 도장팡팡(stamp), 수업 모드(lesson)에서 씁니다. 학생마다 남는 기록은 student.js의 fun 하나뿐입니다.
(() => {
  "use strict";
  const J = window.Journey, S = window.Student, esc = J.esc, FULL = S.FULL;
  const dayNo = d => Math.floor(Date.parse(d + "T00:00:00Z") / 864e5);
  const need = {};
  const load = src => need[src] ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement("script"), { src: J.BASE + src, onload: ok, onerror() { this.remove(); delete need[src]; no(new Error("연결을 확인해 주세요.")); } })));

  // ---------- 오늘의 3분 미션 ----------
  // [활동 이름표 또는 게임 파일, 할 일]. 날마다 위에서부터 하나씩 나오고 끝나면 처음으로 돌아감. 숨긴 활동과 게임은 빠짐
  const MISSION = [
    ["detective", "사건 하나를 열어 어떤 직업인지 맞혀 봐요."], ["postcard", "오늘의 질문에 한 줄로 답하고 엽서를 보내요."], ["compass", "내 가슴이 뛰는 동사를 골라 봐요."],
    ["jinjinga", "친구가 낸 문제에서 가짜 문장을 찾아봐요."], ["compare", "궁금한 직업 두 개를 저울에 올려 봐요."], ["closet", "직업 하나를 골라 여진이를 꾸며 봐요."],
    ["album", "새로운 직업 카드를 찾아 한 장 담아 봐요."], ["quiz", "직업 스피드 퀴즈를 한 판 해 봐요."], ["library", "친구의 진로 이야기를 한 편 읽어 봐요."],
    ["auction", "나에게 소중한 가치를 하나 골라 봐요."], ["cards", "직업 카드의 짝을 맞춰 봐요."], ["navi", "나에게 어울리는 고등학교를 찾아봐요."],
    ["words", "진로 낱말을 팡팡 터뜨려 봐요."], ["roadmap", "이번 학기에 실천할 일을 하나 적어 봐요."], ["run", "여진이와 달리며 꿈 글자를 모아 봐요."]
  ];
  const missions = () => MISSION.map(([id, text]) => {
    const s = J.EVERY.find(x => x.id === id), file = `game/${id}.html`, m = s || J.MINI.find(x => x.href === file || x.href.endsWith("/happy-journey/" + file));
    return m && !m.hide ? { id, text, name: m.name, href: s ? m.href : file, pose: m.pose === "peek" ? "read" : m.pose } : null;
  }).filter(Boolean);
  // want : 선생님이 수업에서 고른 미션. 없거나 숨긴 것이면 오늘의 미션
  const missionOf = (day, want) => { const all = missions(); return all.find(m => m.id === want) || all[dayNo(day) % all.length] || null; };
  const aim = (day, m) => { if (S.me && m) S.goal({ d: day, p: m.href.split("#")[0] }); };

  // ---------- 포춘쿠키 ----------
  const CHEER = [
    "지금 모르는 게 많은 건, 앞으로 알아갈 게 많다는 뜻이에요.", "꿈은 바뀌어도 괜찮아요. 바뀔 때마다 나를 더 알게 돼요.", "오늘의 작은 한 걸음이 내일의 길이 돼요.", "좋아하는 것을 세 가지만 떠올려 봐요. 거기에 힌트가 있어요.",
    "잘하는 것보다 자꾸 하고 싶은 것을 눈여겨봐요.", "천천히 가도 괜찮아요. 멈춰 쉬는 것도 여행이에요.", "궁금한 직업이 있다면 오늘 하나만 찾아봐요.", "친구가 나에게 고맙다고 한 일, 그게 나의 강점이에요.",
    "실수는 ‘해 봤다’는 증거예요.", "아직 정하지 못한 것도 하나의 답이에요. 더 둘러볼 시간이 있다는 뜻이니까요.", "오늘 나를 웃게 한 일을 기억해 둬요. 진로의 단서가 될 수 있어요.", "남과 비교하지 말고 어제의 나와 비교해 봐요.",
    "말랑말랑한 마음이 가장 멀리 가요. 두부처럼요!", "질문을 잘하는 사람은 길을 잘 찾아요.", "끝까지 한 일 하나가 자신감 하나를 만들어요.", "오늘 배운 것 가운데 하나를 가족에게 이야기해 봐요.",
    "나에게 맞는 속도가 가장 좋은 속도예요.", "관심은 씨앗이에요. 물을 주듯 자주 들여다봐요.", "어려운 일을 만나면 ‘아직’을 붙여 봐요. 아직 못 하는 것뿐이에요.", "내 이야기를 들어 줄 사람이 있어요. 진로상담은 언제나 열려 있어요.",
    "좋은 선택은 완벽한 선택이 아니라, 내가 이유를 말할 수 있는 선택이에요.", "오늘 하루도 여기까지 온 나, 정말 기특해요.", "작은 도전을 하나 적어 봐요. 적으면 시작하기 쉬워져요.", "함께하면 더 멀리 가요. 옆 친구의 꿈도 물어봐요.",
    "나를 설명하는 낱말은 하나가 아니에요. 오늘은 새 낱말을 찾아봐요.", "쉬는 시간의 내 모습을 살펴봐요. 진짜 좋아하는 게 보여요.", "길이 여러 갈래라는 건 기회가 여러 개라는 뜻이에요.", "도장 하나에는 오늘의 노력이 담겨 있어요.",
    "고마운 사람에게 한마디 전해 봐요. 마음이 든든해져요.", "미래의 내가 오늘의 나에게 고맙다고 할 거예요."
  ];
  const seed = () => [...String(S.me?.id || "")].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  // 같은 학생의 같은 날 쿠키는 어느 기기에서 열어도 같음. 직업 상식은 커리어넷 직업백과에서 확인한 jobs.js의 설명을 씀
  async function cookie(day) {
    const n = seed() % 9973 + dayNo(day), at = Math.floor(n / 2);
    if (n % 2) { try { await load("game/jobs.js?v=20261231e"); const j = window.JOBS[at % window.JOBS.length]; return { kind: "직업 상식", icon: j.e, text: `${j.n} : ${j.d}` }; } catch { /* 응원 글로 바꿈 */ } }
    return { kind: "응원 한마디", icon: "💌", text: CHEER[at % CHEER.length] };
  }
  const COOKIE = half => `<svg viewBox="0 0 120 90" aria-hidden="true"><g fill="#f6c477" stroke="#a8692a" stroke-width="3" stroke-linejoin="round"><path class="l" d="M60 20C34 2 6 22 8 50c1 20 22 32 36 24 8-5 12-14 16-22z"/><path class="r" d="M60 20C86 2 114 22 112 50c-1 20-22 32-36 24-8-5-12-14-16-22z"/></g><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"><path class="l" d="M20 40q4-14 18-16"/><path class="r" d="M80 25q12 1 18 11"/></g>${half ? "" : '<g fill="#5b3a1a"><circle cx="45" cy="44" r="3"/><circle cx="75" cy="44" r="3"/></g><path d="M54 48q6 6 12 0" fill="none" stroke="#5b3a1a" stroke-width="3" stroke-linecap="round"/><g fill="#ff9f9f"><circle cx="36" cy="51" r="4"/><circle cx="84" cy="51" r="4"/></g>'}</svg>`;
  async function paintCookie(box, day) {
    if (!box || !day) return;
    const got = S.board.last === day, open = got && S.fun.c === day, key = [day, got, open].join();
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    const head = '<h3>진로 포춘쿠키</h3>';
    if (!got) { box.innerHTML = `${head}<div class="cookie">${COOKIE()}</div><p>오늘의 도장을 받으면 쿠키를 열 수 있어요.</p>`; return; }
    if (!open) {
      box.innerHTML = `${head}<button type="button" class="cookie ready" aria-label="포춘쿠키 열기">${COOKIE()}</button><p><b>쿠키가 도착했어요! 톡 눌러서 열어 봐요.</b></p>`;
      box.querySelector("button").onclick = e => { e.currentTarget.disabled = true; e.currentTarget.classList.add("crack"); setTimeout(() => S.putFun({ c: day }), matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 550); };
      return;
    }
    const c = await cookie(day); if (box.dataset.key !== key) return;
    box.innerHTML = `${head}<div class="cookie open">${COOKIE(true)}</div><p class="slip" role="status"><small>${c.icon} ${c.kind}</small>${esc(c.text)}</p>`;
  }

  // ---------- 우리 반 두부 키우기 ----------
  const TOFU = [[0, "콩 한 알"], [10, "물 먹은 콩"], [30, "몽글 순두부"], [70, "아기 두부"], [130, "말랑 두부"], [220, "통통 두부"], [350, "왕두부"], [500, "두부 임금님"]];
  const levelOf = n => TOFU.reduce((at, t, i) => n >= t[0] ? i : at, 0);
  function tofu(level) {
    const INK = "#4a3a42", face = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="-13" cy="0" r="3.600" fill="${INK}"/><circle cx="13" cy="0" r="3.600" fill="${INK}"/><path d="M-6 5q6 7 12 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-22" cy="7" rx="5.500" ry="3.800" fill="#ffb0bf"/><ellipse cx="22" cy="7" rx="5.500" ry="3.800" fill="#ffb0bf"/></g>`;
    const line = `stroke="${INK}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"`, leaf = (x, y) => `<path d="M${x} ${y}q-3-12 2-18M${x + 2} ${y - 14}q-16-2-16-14 15-1 16 14zM${x + 2} ${y - 16}q2-15 17-15 0 14-17 15z" fill="#8fd6a9" ${line}/>`;
    let body;
    if (level < 2) { const r = level ? 1.35 : 1; body = `<g transform="translate(100 ${level ? 132 : 142}) scale(${r})"><ellipse rx="32" ry="26" fill="#f7dc8f" ${line}/><path d="M-20-10q6-9 17-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>${face(0, 1, .8)}</g>${level ? leaf(100, 98) + '<path d="M40 120q-7 10 0 15 7-5 0-15zM162 110q-7 10 0 15 7-5 0-15z" fill="#a8dcf5"/>' : ""}`; }
    else if (level === 2) body = `<path d="M46 140q-4-30 22-32 4-22 30-20 24-8 34 18 26 0 22 34z" fill="#fffdf6" ${line}/>${face(100, 126, .9)}<path d="M34 140h132q-4 32-38 34H72q-34-2-38-34z" fill="#ffc9d8" ${line}/><path d="M50 156h100" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"/>`;
    else {
      const w = [0, 0, 0, 70, 88, 108, 126, 126][level], h = w * .74, x = 100 - w / 2 - 6, y = 172 - h, d = w * .16;
      body = `<path d="M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}z" fill="#fff" ${line}/><path d="M${x + w} ${y}l${d} ${-d}v${h}l${-d} ${d}z" fill="#f3e7d3" ${line}/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#fffaf0" ${line}/><path d="M${x + 10} ${y + 12}h${w * .3}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${face(x + w / 2, y + h * .5, w / 92)}`;
      if (level === 4) body += leaf(x + w / 2 + 4, y - d / 2);
      if (level === 5) body += `<path d="M${x - 2} ${y + h * .8}h${w + 4}v13H${x - 2}z" fill="#ff9dba" ${line}/><path d="M${x + w * .72} ${y + h * .8 + 10}v20h14v-20z" fill="#ff9dba" ${line}/>`;
      if (level === 6) body += `<path d="M${x + w / 2} ${y - 4}l-18-11v22zM${x + w / 2} ${y - 4}l18-11v22z" fill="#bba9f0" ${line}/><circle cx="${x + w / 2}" cy="${y - 4}" r="6" fill="#fff" ${line}/>`;
      if (level === 7) body += `<path d="M${x + w / 2 - 32} ${y - 2}l-6-36 20 15 18-24 18 24 20-15-6 36z" fill="#ffd451" ${line}/><g fill="#ff8fb3"><circle cx="${x + w / 2}" cy="${y - 13}" r="5"/></g><path d="M28 60l4 9 9 4-9 4-4 9-4-9-9-4 9-4zM176 46l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffd451"/>`;
    }
    return `<svg viewBox="0 0 200 190" aria-hidden="true"><ellipse cx="100" cy="176" rx="76" ry="9" fill="#e8cfd9" opacity=".6"/>${body}</svg>`;
  }
  // v : 서버가 보낸 { n 모은 도장, today 오늘 찍은 사람, size 반 인원 }. fed : 나도 오늘 도장을 찍었는지
  function tofuHtml(v, name, fed) {
    const at = levelOf(v.n), next = TOFU[at + 1], from = TOFU[at][0], rate = next ? Math.round((v.n - from) / (next[0] - from) * 100) : 100;
    return `<h3>${esc(name)} 두부 키우기</h3><div class="tofu">${tofu(at)}</div><p><b>${TOFU[at][1]}</b> · 모은 도장 ${v.n.toLocaleString("ko-KR")}개</p><div class="bar2" aria-hidden="true"><i style="width:${rate}%"></i></div><p class="note">${next ? `${next[0] - v.n}개를 더 모으면 ‘${next[1]}’${/[가-힣]$/.test(next[1]) && (next[1].charCodeAt(next[1].length - 1) - 44032) % 28 ? "이" : "가"} 돼요.` : "끝까지 키웠어요! 도장은 계속 쌓여요."}${v.today ? ` 오늘 ${v.today}명이 도장을 모았어요.` : ""}${fed ? " 나도 오늘 힘을 보탰어요!" : ""}</p>`;
  }

  // ---------- 서버에서 받는 것 : 기기마다 10분에 한 번만 물음 ----------
  const KEY = "happy_journey_fun", FRESH = 10 * 60000;
  const kept = () => { try { const v = JSON.parse(sessionStorage.getItem(KEY)); return v && v.id === (S.me?.id || "") ? v : { t: {} }; } catch { return { t: {} }; } };
  const keep = patch => { try { const v = kept(); sessionStorage.setItem(KEY, JSON.stringify({ ...v, ...patch, t: { ...v.t, ...patch.t }, id: S.me?.id || "" })); } catch { /* 저장이 막힌 기기 */ } };
  async function ask(name, action) {
    const v = kept();
    if (Date.now() - (v.t[name] || 0) < FRESH) return v[name] || null;
    try { const r = await S.ask(action); keep({ [name]: r, t: { [name]: Date.now() } }); return r; }
    catch { keep({ t: { [name]: Date.now() } }); return v[name] || null; } // 서버에 아직 없는 기능이면 칸을 감춰 둠
  }
  async function paintTofu(box, day) {
    if (!box || !S.me) return;
    const on = Boolean(day && S.board.last === day), old = Date.now() - (kept().t.dubu || 0) < FRESH, r = await ask("dubu", "dubu"); if (!r || !day) return;
    if (!old) keep({ had: on });
    const plus = on && kept().had === false ? 1 : 0; // 반 도장 수를 받은 뒤에 내가 찍은 도장
    const room = r.mine && r.room, v = room ? { ...r.mine, n: r.mine.n + plus, today: r.mine.today + plus } : { n: (r.all || 0) + plus, today: 0 };
    box.hidden = false; box.innerHTML = tofuHtml(v, room ? "우리 반" : "모두의", day && S.board.last === day);
  }

  // ---------- 이주의 친구 문제 ----------
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  async function paintWeek(box) {
    if (!box || !(S.me || S.lesson || S.teacher)) return;
    const r = await ask("week", "jin/week"), q = r && r.quiz; if (!q) { box.closest("section").hidden = true; return; }
    box.closest("section").hidden = false;
    const answer = (v, pick) => `<p class="tell ${pick === v.lie ? "ok" : ""}" role="status">${pick ? pick === v.lie ? "<b>딩동댕! 가짜를 찾았어요.</b>" : "<b>앗, 감쪽같이 속았어요!</b>" : v.mine ? "<b>내가 낸 문제가 이주의 문제로 뽑혔어요!</b>" : "<b>이미 푼 문제예요.</b>"}${v.why ? `<br>${esc(v.why)}` : ""}</p>`;
    const draw = (v, pick, order) => {
      const open = v.lie && (pick || v.done || v.mine);
      box.innerHTML = `<p class="by">${esc(v.by)}의 문제${v.tried ? ` · ${v.tried}명이 풀고 ${v.fooled}명이 속았어요` : ""}</p><p class="q">셋 가운데 가짜 문장은 무엇일까요?</p><div class="three">${order.map(n => `<button type="button" data-n="${n}"${open ? " disabled" : ""} class="${open && n === v.lie ? "lie" : ""}${pick === n ? " mine" : ""}">${esc(v.lines[n - 1])}${open && n === v.lie ? "<i>가짜</i>" : ""}</button>`).join("")}</div>${open ? answer(v, pick) : ""}<p><a class="btn" href="${J.BASE}game/jinjinga.html">${S.me ? "퀴즈방에서 문제 더 풀기" : "퀴즈방 열기"}</a></p>`;
      box.querySelector(".three").onclick = async e => {
        const b = e.target.closest("button"); if (!b || open) return;
        const n = +b.dataset.n;
        if (!S.me) return draw(v, n, order); // 수업 모드와 선생님 화면 : 점수 없이 함께 맞혀 봄
        box.querySelectorAll(".three button").forEach(x => { x.disabled = true; }); b.classList.add("mine");
        try {
          const a = (await S.ask("jin/solve", { picks: [{ id: v.id, pick: n }] })).list[0];
          if (a.gone) { keep({ week: { quiz: null } }); return void (box.closest("section").hidden = true); }
          const next = { ...v, lie: a.lie, why: a.why, done: true, tried: v.tried + 1, fooled: v.fooled + (a.pick === a.lie ? 0 : 1) };
          keep({ week: { quiz: next } }); draw(next, a.pick, order);
        } catch (x) { J.toast(x.message); draw(v, 0, order); }
      };
    };
    draw(q, 0, mix([1, 2, 3]));
  }

  // ---------- 깜짝 선물 : 판마다 도장 10개와 20개에 하나씩. 옷은 closet.js의 한정 옷 ----------
  const WEARS = [["tofu", "말랑 두부 잠옷"], ["cherry", "벚꽃 한복"], ["night", "별빛 여행복"], ["rabbit", "토끼 잠옷"]];
  const CARDS = [["cheer", "여기까지 온 나, 정말 멋져요!", "#ff9dba", "#fff1c4"], ["thumb", "내 속도로 가도 괜찮아요", "#8fd6a9", "#e9f9ff"], ["star", "나는 반짝이는 중이에요", "#bba9f0", "#ffe3ec"], ["power", "오늘의 나를 믿어요", "#9db8f5", "#fff6d6"]];
  // 지금까지 받은 선물. r번째 판의 10개 선물은 옷, 20개 선물은 응원 카드
  function gifts() {
    const b = S.board, out = [];
    for (let r = 1; r <= b.r; r++) [10, 20].forEach(n => { if (r < b.r || b.days.length >= n) { const k = (r - 1) % 4; out.push(n === 10 ? { kind: "wear", id: WEARS[k][0], name: WEARS[k][1] } : { kind: "card", id: k, name: "응원 카드 : " + CARDS[k][1] }); } });
    return out;
  }
  window.Fun = { missions, missionOf, aim, paintCookie, cookie, paintTofu, tofuHtml, tofu, paintWeek, gifts, CARDS, WEARS, FULL, load, async dubu() { return ask("dubu", "dubu"); } };
})();
