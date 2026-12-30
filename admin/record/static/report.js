// 보고서 두 가지: 만족도 조사 결과(통계)와 학급별 진로활동 결과. 응답은 이 창에서만 읽고 저장하거나 보내지 않습니다.
// 새 '진로활동 돌아보기'와 예전 구글 설문 네 가지(진로활동 일반, 고교학점제 캠프, 직업인 체험, 꿈디딤)를 함께 읽습니다.
import { SORTS, SURVEYS } from './bank.js?v=20261230g';
import { crc32, download, makeBook, writeZip } from './excel.js?v=20261230g';
import { bundle, mask, setNames } from './opinion.js?v=20261230g';
import { eventOf, noOf, seat, settle } from './write.js?v=20261230g';

const FEW = 5, GROUPS = ['활동 평가', '강사 및 강의 평가', '차량', '식사', '자기 평가'];
// ---------- 열 찾기 ----------
// 별점: 위에서부터 먼저 맞는 문항. 제목이 조금 다른 예전 설문도 같은 문항으로 모읍니다
const FIND = { driver: /운전기사/, bus: /차량은/, place: /식사\s?장소/, menu: /식사\s?메뉴/, edu: /교육적이고\s?유익/, teacher: /강사/, self: /자기를\s?이해/, info: /진로\s?정보를\s?수집/, school: /학교\s?생활을/, dream: /꿈과\s?목표/, me: /(성실하게|열심히)\s?참여|스스로\s?평가/, good: /만족스러웠나요/ };
const RATES = SURVEYS.career.items.filter((q) => q.kind === 'rate');
const TEXTS = [
  ['when', /타임스탬프|timestamp/i], ['no', /학번/], ['name', /성명|학생\s?이름/], ['grade', /학생\s?학년/], ['cls', /학생\s?(학급|반)/], ['sort', /^어떤\s?활동을\s?했나요/], ['date', /활동일/],
  ['body', /보고서\s?작성|종합하여/], ['why', /평가한\s?이유/], ['wish', /개선|건의/], ['best', /좋았던\s?점/], ['theme', /대주제/], ['part', /소주제/], ['job', /체험한\s?직업/], ['campTopic', /^캠프에서/], ['topic', /직업이나\s?분야/],
  ['program', /참여한\s?프로그램/], ['activity', /활동\s?이름|활동명/], ['pick', /가장\s?크게\s?알게/], ['learn', /알게\s?된\s?점/], ['feel', /느낀\s?점|배운\s?점/], ['did', /실제로\s?한\s?일|활동한\s?내용|활동\s?내용/], ['plan', /마음먹은|다짐/], ['word', /나타내는\s?낱말/], ['scene', /기억에\s?남는\s?장면/],
];
const tidy = (s) => String(s ?? '').replace(/\s/g, ''), two = (n) => String(n).padStart(2, '0');
// 엑셀의 날짜 숫자나 '2026. 10. 13 오전 9:01:02' 같은 글 → 2026-10-13
export function dayOf(v) {
  const s = String(v ?? '').trim();
  if (/^\d{5}(\.\d+)?$/.test(s)) return new Date((Math.floor(+s) - 25569) * 864e5).toISOString().slice(0, 10);
  const m = /(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/.exec(s); return m ? `${m[1]}-${two(m[2])}-${two(m[3])}` : '';
}
export function readReport(sheet) {
  for (let y = 1; y <= Math.min(10, sheet.rows); y++) {
    const at = {}, rate = {};
    for (let c = 1; c <= sheet.cols; c++) {
      const t = sheet.top(c, y).trim(); if (!t) continue;
      const r = RATES.find((q) => !rate[q.id] && tidy(q.title) === tidy(t)) || RATES.map((q) => q).sort((a, b) => Object.keys(FIND).indexOf(a.id) - Object.keys(FIND).indexOf(b.id)).find((q) => !rate[q.id] && FIND[q.id].test(t) && !/이유/.test(t));
      if (r) { rate[r.id] = c; continue; }
      const k = TEXTS.find(([id, re]) => !at[id] && re.test(t)); if (k) at[k[0]] = c;
    }
    if (!(at.no || at.name) || !(Object.keys(rate).length || at.best || at.body)) continue;
    const rows = [];
    for (let r = y + 1; r <= sheet.rows; r++) {
      const get = (k) => (at[k] ? sheet.text(at[k], r).trim() : ''), raw = Object.fromEntries(TEXTS.map(([k]) => [k, get(k)]));
      if (!raw.no && !raw.name) continue;
      const sort = Object.keys(SORTS).find((k) => tidy(k) === tidy(raw.sort)) || (at.theme ? '꿈디딤 진로융합활동' : at.job ? '직업인 체험활동' : '');
      const x = settle({ ...raw, sort, no: noOf(raw.no) }), spot = seat(x.no);
      x.grade = spot?.grade || +(/[1-3]/.exec(raw.grade)?.[0] || 0); x.cls = spot?.cls || +(/\d+/.exec(raw.cls)?.[0] || 0);
      x.topic = x.topic || raw.part || raw.job; x.title = eventOf(x) || sheet.name;
      x.day = dayOf(raw.when); x.date = dayOf(raw.date);
      x.rate = {}; for (const [id, c] of Object.entries(rate)) { const v = sheet.text(c, r).trim(), n = +v; x.rate[id] = v && Number.isInteger(n) && n >= 1 && n <= 5 ? n : null; }
      rows.push(x);
    }
    return rows.length ? { name: sheet.name, rows } : null;
  }
  return null;
}

// ---------- 계산 ----------
const r2 = (x) => (Math.round(x * 100 + 1e-6) / 100).toFixed(2), avg = (l) => l.reduce((a, b) => a + b, 0) / l.length, pct = (n, all) => `${((n / all) * 100).toFixed(1)}%`;
// 별점 문항마다 { q, counts: [5점…1점], n, blank, mean }
export function stats(rows) {
  return RATES.map((q) => {
    const asked = rows.filter((r) => q.id in r.rate && (!q.only || !r.sort || r.sort === q.only)), got = asked.map((r) => r.rate[q.id]).filter(Boolean);
    return { q, counts: [5, 4, 3, 2, 1].map((k) => got.filter((v) => v === k).length), n: got.length, blank: asked.length - got.length, mean: got.length ? avg(got) : 0 };
  }).filter((s) => s.n).sort((a, b) => GROUPS.indexOf(a.q.group) - GROUPS.indexOf(b.q.group));
}
const groupsOf = (list) => GROUPS.map((g) => [g, list.filter((s) => s.q.group === g)]).filter(([, l]) => l.length).map(([g, l]) => ({ name: g, mean: avg(l.map((s) => s.mean)), items: l.length }));
// 학년이나 학급별 구분 평균. 응답이 적은 곳은 누구의 답인지 짐작될 수 있어 뺍니다
function split(rows, key, label) {
  const by = new Map(); for (const r of rows) { const k = key(r); if (k) by.set(k, [...(by.get(k) || []), r]); }
  const all = [...by].sort(([a], [b]) => a.localeCompare(b, 'ko', { numeric: true })); if (all.length < 2) return null;
  const names = groupsOf(stats(rows)).map((g) => g.name);
  return [[label, '응답 수', ...names], ...all.map(([k, l]) => { const g = groupsOf(stats(l)); return [k, l.length, ...names.map((n) => { const x = g.find((y) => y.name === n); return l.length < FEW ? '5명보다 적음' : x ? +r2(x.mean) : ''; })]; })];
}
// 같은 학생이 같은 활동을 두 번 내면 나중 것만 씁니다. 학번이 없는 예전 설문은 학년, 반, 성명으로 가립니다
function once(rows) {
  const by = new Map(); for (const r of rows) { const k = [r.no || `${r.grade}-${r.cls}`, tidy(r.name), r.title, tidy(r.program)].join('|'); by.delete(k); by.set(k, r); }
  return [...by.values()].sort((a, b) => a.grade - b.grade || a.cls - b.cls || a.no.localeCompare(b.no) || a.name.localeCompare(b.name, 'ko'));
}

// ---------- 두 화면이 함께 쓰는 것 ----------
const placeOf = (r) => (r.grade && r.cls ? `${r.grade}학년 ${r.cls}반` : ''), natural = (a, b) => a.localeCompare(b, 'ko', { numeric: true });
const dateText = (d) => (d ? d.split('-').map(Number).join('. ') + '.' : ''), clean = (s) => s.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
const hwpx = async (t, lines) => (await import('./hwpx.js?v=20261230g')).makeHwpx(t, lines);
const readNames = (all) => setNames(all.map((r) => r.name));
const tools = ({ el, say }) => ({
  give: async (make, name) => { say(); try { download(await make(), clean(name)); } catch (e) { console.error(e); say('파일을 만들지 못했어요. 다시 눌러 주세요.'); } },
  pick: (label, node) => el('label', {}, label, node),
  table: (list, right = []) => el('div', { class: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, list[0].map((t, i) => el('th', { class: right.includes(i) ? 'r' : '' }, t)))), el('tbody', {}, list.slice(1).map((r) => el('tr', {}, r.map((t, i) => el('td', { class: right.includes(i) ? 'r' : '' }, String(t)))))))),
});
const EMPTY = '만족도나 보고서 글이 든 응답이 없어요. 진로활동 돌아보기 설문의 응답 엑셀을 올려 주세요.';

// ---------- 만족도 조사 결과 보고서 ----------
export function showRates(box, all, kit) {
  const { el, btn, num } = kit, { give, pick, table } = tools(kit); readNames(all); all = all.filter((r) => Object.values(r.rate).some(Boolean));
  if (!all.length) { box.replaceChildren(el('p', { class: 'none' }, EMPTY)); return; }
  const titles = [...new Set(all.map((r) => r.title))].sort((a, b) => all.filter((r) => r.title === b).length - all.filter((r) => r.title === a).length || a.localeCompare(b, 'ko'));
  const days = all.map((r) => r.day).filter(Boolean).sort(), V = { on: new Set(titles.slice(0, 1)), from: days[0] || '', to: days.at(-1) || '', where: '', date: '', name: '', out: new Set() };
  const chosen = () => all.filter((r) => V.on.has(r.title) && (!r.day || ((!V.from || r.day >= V.from) && (!V.to || r.day <= V.to))));
  const inPlace = (r) => !V.where || V.where === `${r.grade}` || V.where === placeOf(r);
  const title = () => V.name.trim() || [...V.on].join(', ').slice(0, 60) || '진로활동', where = () => (!V.where ? '전체' : /^\d$/.test(V.where) ? `${V.where}학년` : V.where);
  const file = (s) => `${title()} ${where()} ${s}`;

  function draw() {
    const base = chosen(), list = once(base.filter(inPlace)), dup = base.filter(inPlace).length - list.length, grades = [...new Set(base.map((r) => r.grade).filter(Boolean))].sort(), places = [...new Set(base.map(placeOf).filter(Boolean))].sort(natural);
    if (V.where && ![...grades.map(String), ...places].includes(V.where)) { V.where = ''; draw(); return; }
    const set = (o) => { Object.assign(V, o, { out: new Set() }); draw(); };
    const day = (k, label) => pick(label, el('input', { type: 'date', value: V[k], onchange: (e) => set({ [k]: e.target.value }) }));
    box.replaceChildren(...[
      el('h3', {}, '활동 고르기'), el('p', { class: 'hint' }, '여러 개를 고르면 하나로 합쳐서 계산해요.'),
      el('div', { class: 'chips' }, titles.map((t) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(V.on.has(t)), onclick: () => { const on = new Set(V.on); if (on.has(t)) on.delete(t); else on.add(t); set({ on, where: '' }); } }, `${t} (${num(all.filter((r) => r.title === t).length)})`))),
      el('div', { class: 'picks' },
        pick('학년과 학급', el('select', { onchange: (e) => set({ where: e.target.value }) }, el('option', { value: '' }, '전체'), grades.map((g) => el('option', { value: String(g), selected: V.where === String(g) }, `${g}학년 전체`)), places.map((p) => el('option', { value: p, selected: V.where === p }, p)))),
        pick('활동일(보고서에 적을 날)', el('input', { type: 'date', value: V.date, onchange: (e) => set({ date: e.target.value }) })),
        pick('보고서에 적을 활동 이름', el('input', { type: 'text', maxLength: 60, value: V.name, placeholder: [...V.on].join(', '), onchange: (e) => set({ name: e.target.value }) })),
        days.length && days[0] !== days.at(-1) ? [day('from', '응답한 날(처음)'), day('to', '응답한 날(끝)')] : []),
      el('p', { class: 'count', role: 'status' }, `학생 ${num(list.length)}명의 응답이에요.`, dup ? ` 두 번 낸 응답 ${num(dup)}건은 나중 것만 썼어요.` : ''),
      stats(list).length ? ratePaper(list) : el('p', { class: 'none' }, '활동을 하나 넘게 골라 주세요.')].flat());
  }
  // ---------- 만족도 ----------
  function ratePaper(list) {
    const st = stats(list), groups = groupsOf(st), sure = el('input', { type: 'checkbox' });
    const talk = [['best', '가장 좋았던 점'], ['wish', '개선했으면 하는 점']].map(([k, name]) => ({ k, name, groups: bundle(list.map((r) => r[k]).filter(Boolean).filter((t) => !V.out.has(`${k}|${tidy(t)}`))) })).filter((t) => t.groups.length);
    const removed = V.out.size, sum = [['구분', '문항 수', '평균(5점 만점)'], ...groups.map((g) => [g.name, g.items, r2(g.mean)])];
    const dist = [['구분', '문항', '5점', '4점', '3점', '2점', '1점', '평균'], ...st.map((s) => [s.q.group, s.q.title, ...s.counts.map((c) => `${c}명 (${pct(c, s.n)})`), r2(s.mean)])];
    const byGrade = split(list, (r) => (r.grade ? `${r.grade}학년` : ''), '학년'), byClass = split(list, placeOf, '학급');
    const about = [V.date && `활동일 ${dateText(V.date)}`, `대상 ${where()}`, `응답 ${list.length}명`].filter(Boolean).join(' · ');
    const lines = () => [{ small: about }, { h: '1. 한눈에 보기' }, { table: sum, widths: [4, 2, 3], right: [1, 2] },
      { h: '2. 문항별 결과' }, { table: [['문항', '5점', '4점', '3점', '2점', '1점', '평균'], ...st.map((s) => [`[${s.q.group}] ${s.q.title}`, ...s.counts.map((c) => `${c}명 (${pct(c, s.n)})`), r2(s.mean)])], widths: [6, 2, 2, 2, 2, 2, 1.7], right: [1, 2, 3, 4, 5, 6] },
      ...(st.some((s) => s.blank) ? [{ small: `답하지 않은 문항이 있어요: ${st.filter((s) => s.blank).map((s) => `${s.q.title} ${s.blank}명`).join(', ')}`.replace('있어요', '있음') }] : []),
      ...(byGrade ? [{ h: '3. 학년별 평균' }, { table: byGrade.map((r) => r.map(String)), widths: byGrade[0].map((_, i) => (i ? 2 : 2)), right: byGrade[0].map((_, i) => i).slice(1) }] : []),
      ...(talk.length ? [{ h: `${byGrade ? 4 : 3}. 학생 의견` }, ...talk.flatMap((t) => [{ s: t.name }, { table: [['비슷한 의견 묶음', '건수'], ...t.groups.map((g) => [g.name, `${g.n}건`])], widths: [6, 1.5], right: [1] }, ...t.groups.filter((g) => !/없음$/.test(g.name)).flatMap((g) => g.list.slice(0, 2).map((a) => ({ li: mask(a.raw) })))])] : [])];
    const book = () => [
      { name: '만족도 개요', widths: [16, 60], rows: [['만족도 결과', '진로활동 돌아보기'], ['활동', title()], ['활동일', V.date], ['대상', where()], ['응답 수', list.length], ['안내', '이름과 학번은 넣지 않았습니다. 더불어숲에는 이 시트와 문항별 결과만 올라갑니다.']] },
      { name: '문항별 결과', widths: [18, 60, 8, 8, 8, 8, 8, 9, 9, 10, 10, 10, 10, 10], rows: [['구분', '문항', '5점', '4점', '3점', '2점', '1점', '무응답', '평균', '5점(%)', '4점(%)', '3점(%)', '2점(%)', '1점(%)'], ...st.map((s) => [s.q.group, s.q.title, ...s.counts, s.blank, +r2(s.mean), ...s.counts.map((c) => Math.round((c / s.n) * 1000) / 10)])] },
      ...(byGrade ? [{ name: '학년별', rows: byGrade, widths: byGrade[0].map(() => 18) }] : []), ...(byClass ? [{ name: '학급별', rows: byClass, widths: byClass[0].map(() => 18) }] : []),
      ...(talk.length ? [{ name: '학생 의견', widths: [20, 30, 10, 90, 12], rows: [['문항', '묶음', '묶음 건수', '의견', '같은 의견 수'], ...talk.flatMap((t) => t.groups.flatMap((g) => g.list.map((a) => [t.name, g.name, g.n, mask(a.raw), a.n])))] }] : [])];
    const h = btn('한글로 내려받기', () => give(() => hwpx(`${title()} 만족도 조사 결과`, lines()), file('만족도 조사 결과.hwpx')), 'btn main'), x = btn('엑셀로 내려받기', () => give(() => makeBook(book()), file('만족도 조사 결과.xlsx')), 'btn main');
    h.disabled = x.disabled = true; sure.onchange = () => { h.disabled = x.disabled = !sure.checked; };
    return el('section', { class: 'paper' }, el('h3', {}, `${title()} 만족도 조사 결과`), el('p', { class: 'hint' }, about),
      list.length < FEW ? el('p', { class: 'error' }, `응답이 ${list.length}명뿐이라 누구의 답인지 짐작될 수 있어요. 결과를 나눌 때 조심해 주세요.`) : '',
      el('ul', { class: 'gauges' }, groups.map((g) => el('li', {}, el('span', {}, g.name), el('meter', { min: 0, max: 5, value: g.mean, 'aria-label': `${g.name} 평균` }), el('b', {}, `${r2(g.mean)}점`)))),
      table(dist, [2, 3, 4, 5, 6, 7]),
      talk.map((t) => el('details', { class: 'notes', open: true }, el('summary', {}, `${t.name} ${num(t.groups.reduce((n, g) => n + g.n, 0))}건`), t.groups.map((g) => el('div', { class: 'opinion' }, el('b', {}, `${g.name} (${g.n}건)`), el('ul', {}, g.list.map((a) => el('li', {}, el('span', {}, mask(a.raw), a.n > 1 ? ` (${a.n}건)` : ''), btn('빼기', () => { V.out.add(`${t.k}|${tidy(a.raw)}`); draw(); }, 'btn small')))))))),
      removed ? el('div', { class: 'row' }, el('span', { class: 'hint' }, `의견 ${removed}가지를 뺐어요.`), btn('다시 넣기', () => { V.out = new Set(); draw(); }, 'btn small')) : '',
      talk.length ? el('p', { class: 'hint' }, '응답한 학생의 이름, 전화번호, 학번은 ○○○로 가렸어요. 별명이나 다른 사람의 이름은 찾지 못할 수 있으니 읽어 보고 빼 주세요.') : '',
      el('label', { class: 'check' }, sure, '의견에 이름이 남아 있지 않은지 확인했어요'), el('div', { class: 'row' }, h, x));
  }

  draw();
}

// ---------- 학급별 진로활동 결과 보고서 ----------
// 학생이 쓴 글을 제목과 함께 나눕니다. 글은 고치지 않습니다
const partsOf = (r) => [['활동한 내용', r.did], ['좋았던 점', r.best], ['가장 크게 알게 된 점', r.pick], ['알게 된 점', r.learn], ['느낀 점과 배운 점', r.feel], ['새로 알게 된 것, 느낀 점, 깨달은 점, 배운 점, 인상 깊었던 점', r.body], ['기억에 남는 장면', r.scene], ['스스로 평가한 이유', r.why], ['앞으로의 다짐', [r.plan, r.word && `마음에 남은 낱말: ${r.word}`].filter(Boolean).join(' / ')]].filter(([, t]) => t);
const talkOf = (r) => [['좋았던 점', r.best], ['알게 된 점', r.learn], ['느낀 점', [r.body, r.feel].filter(Boolean).join(' ')], ['장면', r.scene]].filter(([, t]) => t).map(([h, t]) => `${h}: ${t}`);
// 고른 답을 많은 순서로 셉니다. 예전 설문의 긴 글은 세지 않습니다
function countOf(rows, id) {
  const known = Object.keys(SURVEYS.career.bank[{ pick: 'learned', did: 'did', plan: 'plan' }[id]] || {}), by = new Map();
  for (const r of rows) for (const t of String(r[id] || '').split(/\s*,\s*/)) { const k = known.find((x) => tidy(x) === tidy(t)); if (k) by.set(k, (by.get(k) || 0) + 1); }
  return [...by].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko')).map(([k, n]) => [k, `${n}건`]);
}
function classReport(place, rows, full) {
  const acts = new Map(); for (const r of rows) { const k = [r.activity || r.title, r.program || '-'].join('|'); acts.set(k, [...(acts.get(k) || []), r]); }
  const mean = (l) => { const all = l.flatMap((r) => Object.values(r.rate).filter(Boolean)); return !all.length ? '-' : l.length < FEW ? '5명보다 적음' : r2(avg(all)); };
  const done = [['활동 이름', '프로그램', '응답', '만족도 평균'], ...[...acts].sort(([a], [b]) => natural(a, b)).map(([k, l]) => [...k.split('|'), `${l.length}명`, mean(l)])];
  const people = new Set(rows.map((r) => r.no || tidy(r.name))).size, groups = people >= FEW ? groupsOf(stats(rows).filter((s) => s.n >= FEW)) : [], picks = [['알게 된 점', 'pick'], ['실제로 한 일', 'did'], ['마음먹은 일', 'plan']].map(([h, id]) => [h, countOf(rows, id)]).filter(([, l]) => l.length);
  const words = full ? [['학번', '성명', '활동', '학생이 쓴 글'], ...rows.map((r) => [r.no || '-', r.name, r.program || r.activity || r.title, talkOf(r)]).filter((r) => r[3].length)] : [[]];
  let n = 0; const h = (t) => ({ h: `${++n}. ${t}` });
  return { place, title: `${place} 진로활동 결과 보고서`, about: `응답한 학생 ${people}명 · 응답 ${rows.length}건`, sections: [
    { ...h('참여한 활동'), table: done, widths: [3.4, 3.6, 1.3, 1.9], right: [2, 3], note: '만족도 평균은 별점 문항 전체의 평균(5점 만점)입니다. 응답이 5명보다 적으면 평균을 적지 않습니다.' },
    ...(groups.length ? [{ ...h('만족도'), table: [['구분', '문항 수', '평균(5점 만점)'], ...groups.map((g) => [g.name, g.items, r2(g.mean)])], widths: [4, 2, 3], right: [1, 2] }] : []),
    ...(picks.length ? [{ ...h('학생이 고른 답'), tables: picks.map(([t, l]) => ({ s: t, table: [['답', '응답'], ...l], widths: [6, 1.5], right: [1] })) }] : []),
    ...(words.length > 1 ? [{ ...h('학생별 활동 내용'), table: words, widths: [1.1, 1.2, 2.2, 6.5], note: '학생이 쓴 글을 고치지 않고 그대로 실었습니다.' }] : [])] };
}
const classLines = (c) => [{ small: c.about }, ...c.sections.flatMap((x) => [{ h: x.h }, ...(x.tables || [x]).flatMap((t) => [...(t.s ? [{ s: t.s }] : []), { table: t.table.map((r) => r.map((v) => (Array.isArray(v) ? v : String(v)))), widths: t.widths, right: t.right }]), ...(x.note ? [{ small: x.note }] : [])])];
export function showClasses(box, all, kit) {
  const { el, btn, num } = kit, { give, pick, table } = tools(kit), places = [...new Set(all.map(placeOf).filter(Boolean))].sort(natural), lost = all.filter((r) => !placeOf(r)).length;
  if (!places.length) { box.replaceChildren(el('p', { class: 'none' }, all.length ? '응답에서 학년과 반을 찾지 못했어요. 학번이 든 설문의 응답을 올려 주세요.' : EMPTY)); return; }
  const V = { place: places[0], title: '', full: true };
  const rowsOf = (place) => once(all.filter((r) => placeOf(r) === place && (!V.title || r.title === V.title))).sort((a, b) => a.no.localeCompare(b.no) || a.name.localeCompare(b.name, 'ko') || a.title.localeCompare(b.title, 'ko'));
  const make = (place) => classReport(place, rowsOf(place), V.full), name = (place) => `${place} ${V.title} 진로활동 결과 보고서.hwpx`;
  // 학급마다 한글 파일 하나씩 담은 압축 파일
  async function zip(list) {
    const parts = new Map();
    for (const place of list) { const c = make(place), data = new Uint8Array(await (await hwpx(c.title, classLines(c))).arrayBuffer()); parts.set(clean(name(place)), { how: 0, crc: crc32(data), full: data.length, data }); }
    return new Blob([writeZip(parts)], { type: 'application/zip' });
  }
  // 예전부터 있던 학생마다 한 쪽 보고서
  function pages(list) {
    return list.flatMap((r, i) => [...(i ? [{ t: '진로활동 보고서' }] : []), { table: [['학번', r.no || placeOf(r) || '-', '성명', r.name], ['활동명', r.activity || r.title, '활동일', dateText(r.date)], ['프로그램', r.program || '-', '주제', r.topic || '-']], widths: [1.3, 3.4, 1.3, 2.6], labels: [0, 2] }, ...partsOf(r).flatMap(([h, t]) => [{ s: h }, { p: t }])]);
  }
  function draw() {
    const here = all.filter((r) => placeOf(r) === V.place), titles = [...new Set(here.map((r) => r.title))].sort(natural); if (!titles.includes(V.title)) V.title = '';
    const rows = rowsOf(V.place), c = make(V.place), some = places.filter((p) => rowsOf(p).length), set = (o) => { Object.assign(V, o); draw(); }, option = (v, t, now) => el('option', { value: v, selected: v === now }, t);
    const cell = (v) => (Array.isArray(v) ? v.map((x) => el('p', {}, x)) : String(v));
    const grid = (t) => el('div', { class: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, t.table[0].map((x, i) => el('th', { class: t.right?.includes(i) ? 'r' : '' }, x)))), el('tbody', {}, t.table.slice(1).map((r) => el('tr', {}, r.map((x, i) => el('td', { class: t.right?.includes(i) ? 'r' : '' }, cell(x))))))));
    box.replaceChildren(...[el('div', { class: 'picks' },
        pick('학급', el('select', { onchange: (e) => set({ place: e.target.value }) }, places.map((p) => option(p, p, V.place)))),
        pick('활동', el('select', { onchange: (e) => set({ title: e.target.value }) }, option('', '모든 활동', V.title), titles.map((t) => option(t, t, V.title)))),
        pick('넣을 내용', el('select', { onchange: (e) => set({ full: e.target.value === '1' }) }, option('1', '학급 전체 결과와 학생별 글', V.full ? '1' : ''), option('', '학급 전체 결과만', V.full ? '1' : '')))),
      lost ? el('p', { class: 'hint' }, `학년과 반을 알 수 없는 응답 ${num(lost)}건은 넣지 않았어요.`) : '',
      el('div', { class: 'row' }, btn(`${V.place} 한글로 내려받기`, () => give(() => hwpx(c.title, classLines(c)), name(V.place)), 'btn main'), some.length > 1 ? btn(`모든 학급 한꺼번에(${num(some.length)}개 학급, 압축 파일)`, () => give(() => zip(some), `학급별 ${V.title} 진로활동 결과 보고서.zip`)) : '',
        btn('학생마다 한 쪽 보고서', () => give(() => hwpx('진로활동 보고서', pages(rows)), `${V.place} ${V.title} 학생 진로활동 보고서.hwpx`))),
      el('p', { class: 'hint' }, V.full ? '학생 이름과 글이 든 파일이에요. 선생님 컴퓨터에만 두고, 쓴 뒤에는 지워 주세요.' : '학생 이름과 글은 넣지 않아요.'),
      el('section', { class: 'paper' }, el('h3', {}, c.title), el('p', { class: 'hint' }, c.about), c.sections.flatMap((x) => [el('h4', {}, x.h), ...(x.tables || [x]).flatMap((t) => [t.s ? el('p', { class: 'see' }, t.s) : '', grid(t)]), x.note ? el('p', { class: 'hint' }, x.note) : '']))]);
  }
  draw();
}
