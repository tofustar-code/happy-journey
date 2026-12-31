// 새 미니 게임 6개가 함께 쓰는 틀 : 처음 화면, 3초 세기, 시간과 멈춤, 소리, 결과, 순위표, 그림 저장. journey.js와 mini.js 다음에 불러옵니다. (꾸밈은 play.css)
// 순위표는 구글 시트의 '미니게임', 명예의 전당은 '미니명예'에 쌓이고, 내 최고 기록, 닉네임, 소리 설정은 이 기기에만 남습니다.
(() => {
  "use strict";
  const S = window.Student, M = window.Mini, $ = id => document.getElementById(id), esc = M.esc, num = M.num;
  const el = (tag, text = "", cls = "") => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const write = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
  const store = name => { const key = `happy_journey_mini_${name}${S.me ? ":" + S.me.id : ""}`; return { get() { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem(key, JSON.stringify({ ...this.get(), ...v })); } catch { /* 저장이 막힌 기기 */ } } }; };
  // 판의 번호. 응답이 끊겨 다시 보내도 서버가 같은 판인 줄 알아 한 번만 적음
  function uuid() {
    const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + x.toString(16).padStart(2, "0")).join("");
  }

  // ---------- 소리 : 파일 없이 그 자리에서 연주 ----------
  // 가락은 게임마다 다름. tune : 반 박자씩 32칸(0은 쉼), chords : 여덟 칸마다 [낮은 음, 어울리는 음 셋], bpm : 빠르기
  const TUNES = {
    quiz: { bpm: 144, tune: [72, 76, 79, 0, 81, 79, 76, 0, 74, 77, 81, 0, 79, 77, 74, 0, 76, 79, 84, 0, 83, 81, 79, 0, 77, 76, 74, 79, 72, 0, 72, 0], chords: [[48, [64, 67, 72]], [53, [65, 69, 72]], [45, [64, 69, 72]], [43, [62, 67, 71]]] },
    cards: { bpm: 126, tune: [77, 0, 81, 84, 0, 82, 81, 79, 77, 0, 74, 77, 0, 79, 81, 0, 82, 0, 81, 79, 0, 77, 79, 81, 77, 0, 76, 74, 72, 0, 77, 0], chords: [[53, [65, 69, 72]], [50, [65, 69, 74]], [46, [65, 70, 74]], [48, [64, 67, 72]]] },
    words: { bpm: 150, tune: [79, 0, 79, 83, 86, 0, 83, 79, 76, 0, 79, 83, 81, 0, 79, 76, 84, 0, 83, 81, 79, 0, 81, 83, 81, 78, 74, 78, 79, 0, 86, 0], chords: [[43, [67, 71, 74]], [40, [64, 67, 71]], [48, [64, 67, 72]], [50, [66, 69, 74]]] },
    closet: { bpm: 118, tune: [81, 0, 85, 0, 83, 81, 78, 0, 76, 78, 81, 0, 78, 0, 76, 0, 74, 0, 78, 81, 83, 0, 81, 78, 76, 0, 80, 83, 81, 0, 0, 0], chords: [[45, [64, 69, 73]], [42, [66, 69, 73]], [50, [66, 69, 74]], [40, [64, 68, 71]]] },
    run: { bpm: 156, tune: [74, 0, 78, 81, 0, 83, 81, 78, 76, 78, 0, 74, 71, 0, 74, 76, 79, 0, 83, 86, 0, 83, 81, 79, 81, 0, 79, 76, 78, 76, 73, 0], chords: [[50, [66, 69, 74]], [47, [66, 71, 74]], [43, [67, 71, 74]], [45, [64, 69, 73]]] },
    stickers: { bpm: 112, tune: [76, 79, 84, 0, 83, 0, 79, 0, 77, 81, 84, 0, 81, 0, 77, 0, 74, 77, 81, 0, 79, 0, 76, 0, 77, 76, 74, 71, 72, 0, 0, 0], chords: [[48, [64, 67, 72]], [53, [65, 69, 72]], [50, [65, 69, 74]], [43, [65, 67, 71]]] }
  };
  const MUTE = "happy_journey_mini_mute";
  let mute = false;
  try { mute = localStorage.getItem(MUTE) === "1"; } catch { /* 저장이 막힌 기기 */ }
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const sound = (() => {
    let ctx, filter, gain, timer = 0, on = false, step = 0, next = 0, song = TUNES.quiz;
    function ready() {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!ctx) {
        if (!A) return false;
        ctx = new A(); filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 3600;
        gain = ctx.createGain(); gain.gain.value = 0; filter.connect(gain).connect(ctx.destination);
      }
      if (ctx.state !== "running") ctx.resume().catch(() => {});
      return true;
    }
    function level(sec) { if (!ctx) return; const g = gain.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(mute || !on ? 0 : .85, t + sec); }
    function beep(freq, long = .1, loud = .16, after = 0, type = "triangle") {
      if (mute) return;
      try {
        if (!ready()) return;
        const t = ctx.currentTime + after, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.001, t + long);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + long + .02);
      } catch { /* 소리를 낼 수 없는 기기 */ }
    }
    function tone(n, t, long, loud, type = "triangle") {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = hz(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + long);
      o.connect(g).connect(filter); o.start(t); o.stop(t + long + .05);
    }
    function run() {
      const long = 30 / song.bpm;
      if (next < ctx.currentTime) next = ctx.currentTime + .03;
      while (next < ctx.currentTime + .14) {
        const at = step % 8, [bass, tones] = song.chords[Math.floor(step / 8)], n = song.tune[step];
        if (n) tone(n, next, Math.max(.22, long * 1.7), .052);
        if (at % 2) tone(tones[Math.floor(step / 2) % 3], next, .18, .016);
        if (at === 0) tone(bass, next, long * 3.2, .05);
        if (at === 4) tone(bass + 7, next, long * 2.4, .036);
        next += long; step = (step + 1) % 32;
      }
    }
    function go(first) { try { if (!ready()) return; clearInterval(timer); on = true; if (first) step = 0; next = ctx.currentTime + .07; timer = setInterval(run, 25); run(); level(.3); } catch { /* 소리를 낼 수 없는 기기 */ } }
    function stop() { clearInterval(timer); on = false; level(.15); }
    return {
      start(name) { song = TUNES[name] || song; go(true); }, again: () => go(false), stop, beep, get muted() { return mute; },
      set(v) { mute = v; try { localStorage.setItem(MUTE, v ? "1" : "0"); } catch { /* 저장이 막힌 기기 */ } if (!v && on) ready(); level(.2); },
      tap() { beep(660, .08, .13); }, good(n = 0) { const f = 640 + Math.min(n, 24) * 22; beep(f, .1, .17); beep(f * 1.5, .14, .13, .07); }, bad() { beep(230, .16, .13, 0, "sine"); },
      end() { stop(); [72, 76, 79, 84].forEach((n, i) => beep(hz(n), .24, .16, i * .13)); }, first() { [880, 1174, 1568].forEach((f, i) => beep(f, .2, .2, i * .12)); }
    };
  })();
  // 다른 앱으로 넘어가면 음악도 멈춤 (놀이를 멈추는 것은 game에서)
  function soundButton(b) {
    const paint = () => { b.textContent = mute ? "소리 꺼짐" : "소리 켜짐"; b.setAttribute("aria-pressed", String(!mute)); b.setAttribute("aria-label", mute ? "배경음악과 효과음 켜기" : "배경음악과 효과음 끄기"); };
    b.onclick = () => { sound.set(!mute); paint(); }; paint();
  }

  function confetti() {
    const box = el("div", "", "confetti"); box.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 28; i++) { const x = el("i", i % 3 ? "♥" : "✦"); Object.assign(x.style, { left: `${i * 97 % 100}%`, color: ["#f08bad", "#b9a5f3", "#ffc94d", "#8fd6b0"][i % 4], fontSize: `${14 + i * 29 % 14}px`, animationDelay: `${i * 37 % 14 / 10}s` }); box.append(x); }
    document.body.append(box); setTimeout(() => box.remove(), 4600);
  }

  const gameName = () => document.title.split("|")[0].trim();
  // ---------- 순위표 ----------
  // o : { key 서버에서 쓰는 게임 이름, title, point(기록) 오른쪽 글, small(기록) 작은 글, hall 명예의 전당 주소 }
  function board(box, o) {
    let v = null, mine = "";
    const day = at => new Date(at).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
    function draw(say = "") {
      const top = v?.top || [], admin = v?.admin === true;
      box.classList.toggle("manage", admin);
      box.innerHTML = `<div class="head"><h2>${esc(o.title)}</h2><button class="btn" id="again" type="button">새로 고침</button></div>` + (say ? `<p class="tip" role="status">${esc(say)}</p>` : "")
        + (v ? (top.length ? M.list(top, { mine: r => r.id === mine ? " (방금 내 기록)" : r.me ? " (나)" : "", small: r => `${o.small(r)} · ${day(r.at)}`, point: o.point, fix: admin ? {} : null }) + `<p class="tip">지금까지 등록한 기록 ${num(v.total)}개</p>` : '<p class="tip">아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!</p>') : "")
        + (o.hall || admin ? `<div class="btns" style="margin-top:14px">${o.hall ? `<a class="btn gold" href="${o.hall}">명예의 전당 보기</a>` : ""}${admin ? `<button class="btn" id="reset" type="button"${v.total ? "" : " disabled"}>관리자: 순위표 초기화</button>` : ""}</div>` : "");
      $("again").onclick = e => { e.target.disabled = true; load(); };
      if (top.length) box.append(Share.bar("순위표 그림 저장", () => Share.ranks({ game: gameName(), title: o.title, top: top.map(r => ({ rank: r.rank, name: r.name, point: o.point(r), small: o.small(r), me: r.id === mine || r.me })) }), `${gameName()}_순위표`));
      // 관리 단추는 서버가 관리자라고 확인해 준 창에만 나옴. 누를 때도 서버가 다시 확인함
      if (!admin) return;
      const change = async (action, body, done) => { try { v = await M.ask(action, { game: o.key, ...body }); mine = ""; draw(done); } catch (x) { draw(x.message); } }, keep = o.hall ? " 명예의 전당은 그대로 남아요." : "";
      $("reset").onclick = () => { if (confirm(`정말 초기화할까요?\n이 게임의 순위표 기록이 모두 지워지고 되돌릴 수 없어요.${keep}`)) change("admin/mini/reset", {}, "순위표를 초기화했어요."); };
      box.querySelectorAll("[data-fix]").forEach(b => { b.onclick = () => { const r = top.find(x => x.id === b.dataset.id); if (r && confirm(`${r.rank}위 ‘${r.name}’ ${o.point(r)} 기록을 지울까요?\n되돌릴 수 없어요.${o.hall ? " 명예의 전당 기록은 따로 지워야 해요." : ""}`)) change("admin/mini/remove", { id: r.id }, "기록을 지웠어요."); }; });
    }
    async function load() {
      if (!v) box.innerHTML = `<h2 class="t">${esc(o.title)}</h2><p class="tip" role="status">순위표를 불러오고 있어요.</p>`;
      try { v = await M.ask("mini", { game: o.key }); draw(); } catch (e) { draw(e.message); }
    }
    return { load, draw, get top() { return v?.top[0]; }, clear() { mine = ""; }, async add(body) { const out = await M.ask("mini/add", { game: o.key, ...body }); v = out; mine = body.id; return out; } };
  }

  // ---------- 한 판의 틀 ----------
  // o : { key, name, tag, line 처음 화면의 큰 글, face, how, extra, seconds, lead 시작 전 보여 주는 시간(ms), count 3초 세기, left 왼쪽 숫자 이름,
  //       rank 순위표(board의 o + better(a, b) 더 좋은 기록인지 + mine(기록) 내 최고 기록 글),
  //       stage(g) 놀이 화면 html, show(g, on) 미리 보여 주기, begin(g), tick(g), end(g) 결과 { big, face, word, sum, put:{score,extra}|null, why, more, after() } }
  function game(o) {
    const app = $("app"), keep = store(o.key), base = o.seconds * 1000, rank = o.rank && board($("board"), { key: o.key, ...o.rank });
    let mode = "home", loop = 0, g = null, startAt = 0, stopAt = 0, total = base;
    const playing = v => { document.body.classList.toggle("playing", v); if (rank) $("board").hidden = v; $("pause").hidden = true; };
    const show = html => { app.innerHTML = html; scrollTo({ top: 0, behavior: "instant" }); };
    soundButton($("sound"));

    function home() {
      clearInterval(loop); mode = "home"; g = null; playing(false); rank?.clear();
      const best = keep.get().best;
      show(`<section class="box hero"><div class="say"><small>${o.tag}</small><h2>${o.line}</h2>${best && o.rank ? `<span class="mine">내 최고 ${esc(o.rank.mine(best))}</span>` : ""}</div><div class="portrait">${M.face(o.face, "여진이")}</div></section>
        <section class="box">${o.pick ? o.pick() : '<button class="btn main big" id="go" type="button">게임 시작!</button>'}<p class="tip">${o.how}</p></section>${o.extra || ""}`);
      if (o.pick) o.picked(app, ready); else $("go").onclick = () => ready();
      if (rank?.top) rank.draw();
    }
    function ready(choice) {
      clearInterval(loop); mode = "count"; total = base; rank?.clear(); playing(true);
      const queue = [];
      g = {
        choice, t: 0, get total() { return total; }, get left() { return Math.max(0, total - this.t); }, get live() { return mode === "play" && this === g; },
        after(ms, f) { queue.push({ at: this.t + ms, f }); }, queue, over() { if (this.live) finish(); },
        more(ms, cap = base) { total = Math.max(total, Math.min(total + ms, this.t + cap)); }, // 시간 더하기. 남은 시간은 cap을 넘지 않음
        num(v) { write($("point"), String(v)); }, mid(a, b = "") { write($("mid"), a); write($("midS"), b); }, goal(v) { write($("goal"), v); },
        pop(text, bad) { const s = $("stage"); if (!s) return; s.querySelectorAll(":scope>.pop").forEach(x => x.remove()); const p = el("span", text, "pop" + (bad ? " bad" : "")); s.append(p); setTimeout(() => p.remove(), 820); }
      };
      show(`<section class="box hud"><div class="nums"><div><small>${o.left}</small><b id="point">0</b></div><div class="mid"><b id="mid"></b><small id="midS"></small></div><div class="end"><small>남은 시간</small><b id="left">${o.seconds}</b></div></div>
        <div class="gauge" aria-hidden="true"><i id="time"></i></div><p class="goal" id="goal"></p></section><div class="stage" id="stage">${o.stage(g)}<div class="cover" id="cover"><b>준비하세요!</b><span class="count" id="count">3</span></div></div>`);
      sound.start(o.key); o.build?.(g);
      if (o.count === false) return begin();
      sound.beep(520, .12, .18);
      let n = 3;
      loop = setInterval(() => {
        if (--n) { $("count").textContent = n; return sound.beep(520, .12, .18); }
        clearInterval(loop);
        if (!o.lead) return begin();
        $("cover").hidden = true; o.show(g, true); const me = g;
        loop = setInterval(() => { clearInterval(loop); if (g !== me || mode !== "count") return; o.show(g, false); begin(); }, o.lead);
      }, 650);
    }
    function begin() {
      mode = "play"; startAt = performance.now(); $("cover").hidden = true; $("pause").hidden = false; $("pause").textContent = "멈춤";
      sound.beep(1046, .22, .2); o.begin(g); loop = setInterval(tick, 16); paint();
    }
    function tick() {
      const me = g; g.t = Math.min(total, performance.now() - startAt);
      for (let i = 0; i < g.queue.length; i++) if (g.queue[i].at <= g.t) { const [q] = g.queue.splice(i--, 1); q.f(); if (g !== me || mode !== "play") return; }
      if (g.t >= total) return finish();
      o.tick?.(g); if (mode === "play") paint();
    }
    function paint() {
      const s = Math.ceil(g.left / 1000), e = $("left"); write(e, String(s)); e.classList.toggle("hot", s <= 5); $("time").style.transform = `scaleX(${Math.min(1, g.left / base)})`;
    }
    function stop() {
      if (mode !== "play") return;
      mode = "stop"; clearInterval(loop); stopAt = performance.now(); sound.stop(); $("pause").textContent = "계속";
      $("cover").innerHTML = '<b>잠깐 쉬는 중</b><button class="btn main" id="more" type="button">계속하기</button><button class="btn" id="quit" type="button">그만하기</button>';
      $("cover").hidden = false; $("more").onclick = more; $("quit").onclick = quit; $("more").focus({ preventScroll: true });
    }
    function more() { if (mode !== "stop") return; startAt += performance.now() - stopAt; mode = "play"; $("cover").hidden = true; $("pause").textContent = "멈춤"; sound.again(); loop = setInterval(tick, 16); }
    function quit() { sound.stop(); home(); }
    $("pause").onclick = () => mode === "play" ? stop() : more();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) return; if (mode === "play") stop(); else if (mode === "count") quit(); });

    function finish() {
      clearInterval(loop); mode = "home"; sound.end();
      const r = o.end(g), put = r.put, id = uuid(), old = keep.get().best;
      if (put && put.score && (!old || o.rank.better(put, old))) keep.set({ best: put });
      playing(false);
      show(`<section class="box end-box"><div class="score"><div class="portrait">${M.face(r.face)}</div><div><small>${r.small || "게임 종료!"}</small><strong id="final" tabindex="-1">${esc(r.big)}</strong><p>${esc(r.word)}</p></div></div>
        ${r.sum ? `<dl class="sum">${r.sum.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}${r.more || ""}
        ${o.rank ? `<div id="put">${!put ? `<p class="note">${esc(r.why || "")}</p>` : S.me ? '<form id="form"><label for="nick"><b>닉네임을 남기고 순위표에 등록해요</b></label><div class="put"><input class="input" id="nick" maxlength="12" autocomplete="off" required placeholder="예: 별빛토끼"><button class="btn gold" id="send">등록</button></div><p class="note" style="margin-top:6px">모두에게 보여요. 진짜 이름이나 학번, 전화번호, 놀리는 말은 적지 않아요.</p><p class="err" id="say" role="alert"></p></form>' : '<p class="note">순위표에는 학생으로 로그인한 기기에서 등록할 수 있어요.</p>'}</div>` : ""}
        <div class="btns"><button class="btn main" id="go" type="button" style="flex:2 1 180px">다시 하기</button><button class="btn" id="back" type="button">처음</button></div></section>`);
      // 맨 아래 : 결과 카드 저장과 우리 반 띵커벨. 그림을 따로 만드는 게임(own)은 띵커벨 단추만
      let nick = "", place = 0;
      app.querySelector(".end-box").append(r.own ? Share.tink() : Share.bar("결과 카드 저장", () => Share.result({ game: gameName(), big: r.big, word: r.word, sum: r.sum, face: r.face, name: nick, rank: place }), () => `${gameName()}_결과`));
      $("final").focus({ preventScroll: true }); if (r.party) confetti();
      // 끝나는 순간 두드리던 손가락이 단추를 누르지 않게 잠깐 잠금
      const lock = [...app.querySelectorAll("button,input")]; lock.forEach(b => { b.disabled = true; }); setTimeout(() => lock.forEach(b => { b.disabled = false; }), 700);
      const choice = g.choice; $("go").onclick = () => ready(choice); $("back").onclick = home; if (rank) rank.draw(); r.after?.();
      if (!$("form")) return;
      $("nick").value = keep.get().nick || "";
      $("form").onsubmit = async e => {
        e.preventDefault();
        const name = $("nick").value.trim(), box = $("put"), b = $("send");
        if (!name) { $("say").textContent = "닉네임을 적어 주세요."; return; }
        b.disabled = true; b.textContent = "등록하고 있어요"; $("say").textContent = "";
        try {
          const out = await rank.add({ id, name, score: put.score, extra: put.extra });
          keep.set({ nick: name });
          if (!box.isConnected) { rank.clear(); return; } // 기다리는 동안 새 판을 시작함
          rank.draw(); nick = name; place = out.rank;
          box.innerHTML = `<div class="done" role="status"><b>${out.rank === 1 ? "새로운 1위 탄생!" : `${out.rank}위에 등록됐어요!`}</b>${esc(name)} · ${esc(o.rank.point(put))}${out.hall ? `<br><a href="${o.rank.hall}">명예의 전당 ${out.hall}위에 올랐어요! 보러 가기</a>` : ""}</div>`;
          if (out.rank === 1) sound.first();
        } catch (x) { if (box.isConnected) { $("say").textContent = x.message; b.disabled = false; b.textContent = "등록"; } }
      };
    }
    home(); rank?.load();
    return { home };
  }

  // ---------- 그림 만들기와 저장 ----------
  const FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const APP = /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent), TOUCH = matchMedia("(pointer:coarse)").matches;
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const picture = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  // 글꼴은 쓰는 글자만큼 나뉘어 있어, 그리기 전에 그 글자가 든 조각을 받아 둠 (4초까지만 기다림)
  const fonts = words => Promise.race([document.fonts ? Promise.allSettled([500, 600, 700, 800].map(w => document.fonts.load(`${w} 40px "Pretendard Variable"`, words))) : 0, new Promise(ok => setTimeout(ok, 4000))]);
  const path = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function heart(c, x, y, s, color, turn = 0) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); c.fillStyle = color; c.beginPath(); c.moveTo(0, 16); c.bezierCurveTo(-22, 0, -20, -16, -9, -16); c.bezierCurveTo(-4, -16, 0, -12, 0, -9); c.bezierCurveTo(0, -12, 4, -16, 9, -16); c.bezierCurveTo(20, -16, 22, 0, 0, 16); c.fill(); c.restore(); }
  function spark(c, x, y, s, color) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = color; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(3, -3, 18, 0); c.quadraticCurveTo(3, 3, 0, 18); c.quadraticCurveTo(-3, 3, -18, 0); c.quadraticCurveTo(-3, -3, 0, -18); c.fill(); c.restore(); }
  // 파스텔 종이 한 장 : text(글, 가운데 x, y, 크기, 굵기, 색, 가장 넓은 폭)는 폭을 넘으면 글자를 줄임, wrap은 낱말 단위로 줄을 바꿈
  function paper(H, colors = ["#ffdce8", "#fff0f5", "#e9e2ff"]) {
    const W = 1080, cv = document.createElement("canvas"), c = cv.getContext("2d"); cv.width = W; cv.height = H;
    const bg = c.createLinearGradient(0, 0, 0, H); colors.forEach((x, i) => bg.addColorStop(i / (colors.length - 1), x)); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = "#ffffff80"; for (let y = 30, n = 0; y < H; y += 60, n++) for (let x = n % 2 ? 60 : 30; x < W; x += 60) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
    [[70, 90, 1.5, "#f7a8c4", -.3], [1010, 120, 1.7, "#c9b8f7", .3], [60, H - 90, 1.6, "#c9b8f7", .2], [1015, H - 100, 1.5, "#f7a8c4", -.2]].forEach(a => heart(c, ...a));
    [[150, 170, 1, "#ffd451"], [930, 60, .9, "#ffd451"], [1030, H * .45, 1, "#ffd451"], [46, H * .5, .9, "#ffd451"]].forEach(a => spark(c, ...a));
    const font = (size, weight) => { c.font = `${weight} ${size}px ${FONT}`; };
    const text = (t, x, y, size, weight = 700, color = "#23262f", max = 920, align = "center") => { c.textAlign = align; c.textBaseline = "alphabetic"; c.fillStyle = color; font(size, weight); while (size > 20 && c.measureText(t).width > max) font(--size, weight); c.fillText(t, x, y); return size; };
    const wrap = (t, size, weight, max) => { font(size, weight); const out = []; let line = ""; for (const w of t.split(" ")) { const n = line ? line + " " + w : w; if (line && c.measureText(n).width > max) { out.push(line); line = w; } else line = n; } return line ? [...out, line] : out; };
    const box = (x, y, w, h, r, color, edge) => { c.fillStyle = color; path(c, x, y, w, h, r); c.fill(); if (edge) { c.lineWidth = 5; c.strokeStyle = edge; c.stroke(); } };
    return { cv, c, W, H, text, wrap, box };
  }
  let url = "", shared = null, busy = false;
  // make : 캔버스를 돌려주는 함수, name : 파일 이름(확장자 없이). 기기에 맞는 방법으로 저장하고 큰 그림을 보여 줌
  async function save(button, make, name, say) {
    if (busy) return; busy = true; button.disabled = true; say("");
    try {
      const cv = await make(), blob = await new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error("empty")), "image/png"));
      let d = $("shot");
      if (!d) {
        d = Object.assign(el("dialog"), { id: "shot" }); d.setAttribute("aria-labelledby", "shotT");
        d.innerHTML = '<h2 id="shotT">그림이 완성됐어요</h2><p id="shotHelp"></p><img id="shotImg" alt=""><div class="btns"><button type="button" class="btn main" id="shotGo"></button><button type="button" class="btn" id="shotClose">닫기</button></div>';
        d.append(Share.tink()); document.body.append(d); $("shotClose").onclick = () => d.close ? d.close() : d.removeAttribute("open");
      }
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob); shared = null;
      const file = `${name}.png`, down = () => { const a = el("a"); a.href = url; a.download = file; document.body.append(a); a.click(); a.remove(); };
      if (IOS) try { const f = new File([blob], "yeojin.png", { type: "image/png" }); if (navigator.share && navigator.canShare?.({ files: [f] })) shared = f; } catch { /* 공유할 수 없는 기기 */ }
      $("shotImg").src = url; $("shotImg").alt = name.replace(/_/g, " ");
      $("shotGo").textContent = shared ? "사진으로 저장하기" : "내려받기";
      $("shotGo").onclick = async () => { if (!shared) return down(); try { await navigator.share({ files: [shared] }); } catch (e) { if (e.name !== "AbortError") down(); } };
      $("shotHelp").textContent = APP ? "그림을 길게 눌러 저장해요. 저장되지 않으면 화면을 캡처하거나, 메뉴에서 ‘다른 브라우저로 열기’를 눌러 다시 해 주세요." : shared ? "아래 단추를 누르고 ‘이미지 저장’을 골라요. 그림을 길게 눌러 저장해도 돼요." : IOS ? "그림을 길게 누르고 ‘사진 앱에 저장’을 골라요." : TOUCH ? "갤러리나 다운로드 폴더에서 확인해요. 없으면 ‘내려받기’를 누르거나 그림을 길게 눌러 저장해요." : "‘다운로드’ 폴더에서 확인해요. 파일이 없으면 ‘내려받기’를 다시 눌러 주세요.";
      if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute("open", "");
      if (!IOS && !APP) down();
    } catch { say("그림을 만들지 못했어요. 다시 눌러 주세요."); }
    finally { busy = false; button.disabled = false; }
  }
  window.Play = { game, board, sound, soundButton, confetti, shuffle, store, save, paper, picture, fonts, heart, spark, path, el, IMG: "../assets/img/" };
})();
