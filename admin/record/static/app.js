// 화면: 올리기 → 열 확인 → 다듬기 → 내려받기. 학생 자료를 저장하거나 서버로 보내지 않습니다.
import { colName, download, makeBook, open } from './excel.js?v=20261231a';
import { AREAS, BASIS, CAREFUL, SEEN, SURVEYS } from './bank.js?v=20261231a';
import { fold } from './fold.js?v=20261231a';
import { formOf, script } from './form.js?v=20261231a';
import { absent, bytes, checked, depthOf, gather, noOf, seat, shownOf, tabsOf, textOf, write } from './write.js?v=20261231a';
import { jobSheet, peopleOf, readJobs, showJobs } from './job.js?v=20261231a';
import { readReport, showClasses, showRates } from './report.js?v=20261231a';
import { SAMPLE } from './sample.js?v=20261231a';
import { showWorksheet } from './worksheet.js?v=20261231a';

const $ = (s) => document.querySelector(s);
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (k === 'class') n.className = v; else if (k.startsWith('aria-')) n.setAttribute(k, v); else if (v !== undefined) n[k] = v;
  n.append(...kids.flat().filter((x) => x != null && x !== false));
  return n;
}
const btn = (text, onclick, cls = 'btn') => el('button', { type: 'button', class: cls, onclick }, text);
const num = (n) => n.toLocaleString();
const say = (text) => { $('#message').textContent = text || ''; $('#message').hidden = !text; if (text) $('#message').scrollIntoView({ block: 'center' }); };
async function copy(text, button) {
  const was = button.textContent;
  try { await navigator.clipboard.writeText(text); } catch {
    const t = el('textarea', { value: text }); document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove();
    if (!ok) return say('복사하지 못했어요. 글을 끌어서 고른 뒤 Ctrl+C를 눌러 주세요.');
  }
  button.textContent = '복사했어요'; setTimeout(() => { button.textContent = was; }, 1500);
}
// 관리자 페이지에 로그인한 창에서만 엽니다. 이 페이지에는 학생 자료가 들어 있지 않습니다.
let inside = false;
try { inside = window.top === window && !!sessionStorage.getItem('counseling-admin'); } catch { /* 저장이 막힌 브라우저 */ }
if (inside) document.body.hidden = false; else location.replace('../index.html');
let S = null, R = []; // S: 생기부 작업, R: 만족도와 보고서로 쓸 응답
let J = []; // 희망 직업(학생마다 학기별로)
const V = { tab: 'record' };
const PAGE = 20;
$('#basis').textContent = `글자 수 기준: ${BASIS}`;

// ---------- 설문지 ----------
const kinds = { text: '짧은 글', word: '단답', long: '긴 글', one: '하나 고르기', many: '여러 개 고르기', list: '펼쳐서 고르기', rate: '별점(1~5)' };
$('#survey').append(
  el('p', {}, '설문지는 희망직업, 진로검사, 진로활동, 수업활동, 동아리활동 다섯 가지예요. 희망직업, 진로검사, 진로활동 설문지의 학생에게 줄 주소에는 채울 자리가 표시되어 있으니, 끝까지 모두 복사해 넣어요. 진로검사와 진로활동은 학번을 고르면 학년에 맞는 검사와 활동 이름만 나와요.'),
  el('ol', {}, el('li', {}, el('a', { href: 'https://script.google.com/home/projects/create', target: '_blank', rel: 'noopener noreferrer' }, '구글 Apps Script 새 프로젝트'), '를 열어요.'),
    el('li', {}, '적혀 있는 내용을 모두 지우고, 복사한 코드를 붙여 넣고 저장해요.'), el('li', {}, '위쪽에서 설문지만들기를 골라 실행을 한 번만 누르고 권한을 허용해요. 실행 기록에 학생에게 줄 주소와 고치는 주소가 나와요.'),
    el('li', {}, '수업활동과 동아리활동 설문의 학번을 네 자리로 바꾸려면, 코드의 고칠설문에 고치는 주소를 넣고 학번네자리로고치기를 실행해요.'),
    el('li', {}, '설문지의 문항 제목과 선택지는 결과와 이어져 있으니 그대로 두어요. 프로그램 이름을 더하거나 바꿀 때는 Claude에게 부탁해 이 페이지와 함께 고쳐요.'),
    el('li', {}, '학생에게 줄 주소를 관리자 페이지의 화면 관리 > 설문조사에 넣어요. 설문조사 메뉴와 메인화면의 큰 단추에 함께 나와요.')),
  el('div', { class: 'row' }, btn('진로검사와 진로활동 설문 만드는 코드 복사', (e) => copy(script(), e.target), 'btn main'), btn('희망직업 설문 만드는 코드 복사', (e) => copy(script(['job'], false), e.target)), btn('설문지 다섯 개를 처음부터 만드는 코드 복사', (e) => copy(script(['job', ...Object.keys(SURVEYS)], false), e.target))),
  ...['job', ...Object.keys(SURVEYS)].map((k) => {
    const f = formOf(k), row = (q) => el('tr', {}, el('td', {}, q.title), el('td', {}, kinds[q.kind]), el('td', { class: 'peek' }, q.id === 'front' ? `${q.options[0]} ~ ${q.options.at(-1)}` : q.id === 'back' ? `${q.options[0]} ~ ${q.options.at(-1)}` : [...(q.options || []), q.other && '기타'].filter(Boolean).join(' / ') || q.help || ''));
    const grid = (l) => el('div', { class: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, ['문항', '형식', '선택지나 안내'].map((t) => el('th', {}, t)))), el('tbody', {}, l.map(row))));
    return el('details', { class: 'notes' }, el('summary', {}, `${SURVEYS[k]?.name || '희망직업'} 설문 문항 보기`), grid(f.items), (f.pages || []).flatMap((p) => [el('h3', {}, p.title), p.items.length ? grid(p.items) : el('p', { class: 'hint' }, p.help)]));
  }));

// ---------- 하던 작업 저장과 이어서 하기 ----------
// 학생 자료가 든 파일이므로 이 컴퓨터에만 내려받습니다. 불러올 때는 모양을 하나씩 확인합니다
const WORK = 'happy-record-work', str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
function drawJobs() {
  $('#sj').hidden = !J.length; if (!J.length) return $('#jobs').replaceChildren();
  showJobs($('#jobs'), J, { el, btn, num, touch: () => { S.saved = false; }, keep: keepWork, save: async () => { try { download(await makeBook([jobSheet(J)]), `${S.name.replace(/\.xls[xm]?$/i, '')}_희망직업.xlsx`); if (!S.blocks) S.saved = true; } catch (e) { say(e.message || '파일을 만들지 못했어요.'); } } });
}
function keepWork() {
  const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: WORK, v: 1, name: S.name, answers: S.answers, notes: S.notes || [], blocks: S.blocks || [], jobs: J })], { type: 'application/json' })), download: `${S.name.replace(/\.xls[xm]?$/i, '')}_하던작업.json` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); S.saved = true;
}
async function openWork(file) {
  say();
  try {
    if (file.size > 3e7) throw 0;
    const d = JSON.parse(await file.text()); if (d.app !== WORK || !Array.isArray(d.blocks) || !(d.blocks.length || d.jobs?.length)) throw 0;
    const lines = (l) => (Array.isArray(l) ? l.map((x) => str(x, 500)).filter(Boolean) : []);
    const blocks = d.blocks.map((b) => {
      if (!Object.hasOwn(AREAS, b.area) || !Array.isArray(b.acts) || !Array.isArray(b.lines) || b.acts.length !== b.lines.length || b.acts.some((a) => !Object.hasOwn(SURVEYS, a.kind))) throw 0;
      const no = noOf(str(b.student?.no, 20)), name = str(b.student?.name, 40), subject = str(b.subject, 40), key = `${no}|${name}`;
      const words = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => /^[a-z]+$/.test(k)).map(([k, v]) => [k, str(v, 200)]));
      const picks = (kind, o) => Object.fromEntries(Object.entries(SURVEYS[kind].bank).map(([k, bank]) => [k, (Array.isArray(o?.[k]) ? o[k] : []).filter((x) => Object.hasOwn(bank, x))]).filter(([, v]) => v.length));
      return { key: `${key}|${b.area}|${subject}`, student: { key, no, name }, area: b.area, subject, turn: Math.max(0, Math.round(+b.turn) || 0), on: b.on !== false, note: str(b.note, 200), hand: typeof b.hand === 'string' ? b.hand.slice(0, 5000) : null,
        seen: (Array.isArray(b.seen) ? b.seen : []).filter((k) => Object.hasOwn(SEEN, k)).slice(0, 2), seenLine: str(b.seenLine, 500), lines: b.lines.map(lines),
        acts: b.acts.map((a) => ({ kind: a.kind, words: words(a.words), picks: picks(a.kind, a.picks), scene: str(a.scene, 2000), on: a.on !== false, label: str(a.label, 200), tab: str(a.tab, 200) })) };
    });
    const notes = (Array.isArray(d.notes) ? d.notes : []).map((n) => ({ from: str(n.from, 40), who: str(n.who, 80), why: str(n.why, 300), row: Math.round(+n.row) || 0 }));
    S = { name: str(d.name, 120) || '생기부', sheets: [], alias: {}, lessonArea: '교과활동', blocks, notes, answers: +d.answers || 0, saved: true, view: { area: '', cls: '', q: '', todo: false, show: PAGE } };
    J = (Array.isArray(d.jobs) ? d.jobs : []).map((p) => ({ no: noOf(str(p.no, 20)), name: str(p.name, 40), jobs: [0, 1].map((i) => str(p.jobs?.[i], 60)), ok: p.ok === true })); if (!blocks.length) S.blocks = null;
    R = []; $('#again').hidden = false; $('#s2').hidden = true; $('#s3').hidden = $('#s4').hidden = !blocks.length; $('#s0').open = false; showTab('record'); drawReports(); drawJobs(); if (blocks.length) draw();
    const first = J.length ? '#sj' : '#s3'; $(first).scrollIntoView({ behavior: 'smooth' }); $(`${first} h2`).focus({ preventScroll: true });
  } catch { say('이 페이지에서 저장한 작업 파일이 아니에요. 이름이 _하던작업.json으로 끝나는 파일을 골라 주세요.'); }
}
$('#work').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f && okToLeave()) openWork(f); };

// ---------- 1. 파일 ----------
async function load(files) {
  say();
  try {
    const sheets = [], reports = [], jobs = [];
    for (const f of files) { const book = await open(f); for (const sheet of book.sheets.map(fold)) { const mine = readJobs(sheet); if (mine) { jobs.push(...mine); continue; } const got = detect(sheet); if (got) sheets.push({ book, sheet, ...got }); if (!got || got.kind === 'career') { const r = readReport(sheet); if (r) reports.push(r); } } }
    if (!sheets.length && !reports.length && !jobs.length) throw new Error('설문의 응답을 찾지 못했어요. 구글 설문에서 내려받은 엑셀인지 확인해 주세요.');
    S = { name: files[0].name, sheets, alias: {}, lessonArea: '교과활동', blocks: null, saved: true };
    $('#again').hidden = false; $('#s2').hidden = $('#s3').hidden = $('#s4').hidden = true; $('#s0').open = false;
    R = reports.flatMap((r) => r.rows); J = peopleOf(jobs); if (J.length) S.saved = false; drawReports(); drawJobs();
    if (!sheets.length && J.length) showTab('record'); else if (sheets.length) { drawColumns(); $('#s2').hidden = false; } else if (V.tab === 'record') { showTab('rate'); say('예전 구글 설문의 응답이에요. 생기부 초안은 만들 수 없지만, 만족도와 학급별 보고서는 만들 수 있어요.'); return; }
    document.querySelector(`#p-${V.tab} .step:not([hidden])`)?.scrollIntoView({ behavior: 'smooth' });
  } catch (e) { say(e.message || '파일을 읽지 못했어요.'); }
}
// ---------- 하위 탭 ----------
const TABS = { record: ['학교생활기록부 자동출력', ['받은 엑셀을 1번에 올려요.', '희망 직업을 살펴보고 확인에 체크해요.', '열을 확인하고 초안 만들기를 눌러요.', '학생별 초안을 다듬고 엑셀로 내려받아요.']], rate: ['만족도 조사 결과 보고서', ['받은 엑셀을 1번에 올려요.', '활동과 학급을 골라요.', '의견을 읽어 보고 한글 파일로 내려받아요.']], class: ['학급별 진로활동 결과 보고서', ['받은 엑셀을 1번에 올려요.', '학급과 활동을 골라요.', '한글 파일로 내려받아요.']], sheet: ['진로활동 활동지 작성', ['활동 이름과 프로그램을 골라요.', '활동일, 제출 안내, 설문지 주소를 확인해요.', '한글 파일로 내려받아 인쇄해요.']] };
function drawReports() { const kit = { el, btn, num, say }, none = () => el('p', { class: 'none' }, '1번에 응답 엑셀을 올리면 여기에 나와요.'); if (R.length) { showRates($('#rate'), R, kit); showClasses($('#class'), R, kit); } else for (const id of ['#rate', '#class']) $(id).replaceChildren(none()); }
function showTab(tab) {
  V.tab = tab; say();
  for (const k of Object.keys(TABS)) { const b = $(`#t-${k}`); b.setAttribute('aria-selected', String(k === tab)); b.tabIndex = k === tab ? 0 : -1; $(`#p-${k}`).hidden = k !== tab; }
  $('#s1').hidden = tab === 'sheet'; $('#workrow').hidden = tab !== 'record';
  $('#how').replaceChildren(...[...(tab === 'sheet' ? [] : ['구글 설문의 응답 시트에서 파일 > 다운로드 > Microsoft Excel(.xlsx)을 눌러요.']), ...TABS[tab][1]].map((t) => el('li', {}, t)));
  document.title = `${TABS[tab][0]} | 두부쌤 진로 플랫폼`; history.replaceState(null, '', `#${tab}`);
}
const tabNames = Object.keys(TABS);
$('#tabs').append(...tabNames.map((k) => { const b = el('button', { type: 'button', id: `t-${k}`, 'aria-controls': `p-${k}`, 'aria-selected': 'false', onclick: () => showTab(k) }, TABS[k][0]); b.setAttribute('role', 'tab'); return b; }));
$('#tabs').onkeydown = (e) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return; const k = tabNames.at((tabNames.indexOf(V.tab) + step) % tabNames.length); showTab(k); $(`#t-${k}`).focus(); };
showWorksheet($('#sheet'), { el, btn, say }); drawReports(); showTab(tabNames.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'record');
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (tabNames.includes(k) && k !== V.tab) showTab(k); });
const okToLeave = () => !S || S.saved || confirm('아직 내려받지 않은 내용이 있어요. 그만두고 새로 시작할까요?');
$('#file').onchange = (e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length && okToLeave()) load(f); };
for (const t of ['dragenter', 'dragover']) $('#drop').addEventListener(t, (e) => { e.preventDefault(); $('#drop').classList.add('over'); });
for (const t of ['dragleave', 'drop']) $('#drop').addEventListener(t, () => $('#drop').classList.remove('over'));
for (const t of ['dragover', 'drop']) addEventListener(t, (e) => e.preventDefault());
$('#drop').addEventListener('drop', (e) => { const f = [...e.dataTransfer.files]; if (!f.length || !okToLeave()) return; if (/\.json$/i.test(f[0].name)) openWork(f[0]); else load(f); });
const sample = () => makeBook(SAMPLE.map((s) => ({ ...s, widths: [18, 10, 10, ...Array(s.rows[0].length - 3).fill(24)] })));
$('#sample').onclick = async () => download(await sample(), '연습용 자기평가서 응답.xlsx');
$('#try').onclick = async () => { if (okToLeave()) load([new File([await sample()], '연습용 자기평가서 응답.xlsx')]); };
$('#again').onclick = () => { if (!okToLeave()) return; S = null; R = []; J = []; drawReports(); drawJobs(); for (const s of ['#s2', '#s3', '#s4', '#again']) $(s).hidden = true; say(); scrollTo({ top: 0 }); };
addEventListener('beforeunload', (e) => { if (S && !S.saved) e.preventDefault(); });

// ---------- 2. 열 ----------
const tidy = (s) => String(s).replace(/\s/g, '');
function match(sheet, survey, r) {
  const out = {}, taken = new Set();
  for (const by of [(q, t) => tidy(q.title) === tidy(t), (q, t) => q.find.test(t)]) for (const q of survey.items) if (!out[q.id]) for (let c = 1; c <= sheet.cols; c++) if (!taken.has(c) && by(q, sheet.top(c, r))) { out[q.id] = c; taken.add(c); break; }
  return out;
}
// 열 이름을 보고 네 설문 가운데 어느 것인지 가립니다
function detect(sheet) {
  let best = null, most = 4;
  for (let r = 1; r <= Math.min(10, sheet.rows); r++) for (const kind of Object.keys(SURVEYS)) { const cols = match(sheet, SURVEYS[kind], r), n = Object.keys(cols).length; if (n > most && (SURVEYS[kind].signs || SURVEYS[kind].key.slice(0, 1)).some((k) => cols[k])) { most = n; best = { kind, head: r, cols }; } }
  return best;
}
const valueOf = (s, id, r) => { const v = s.cols[id] ? s.sheet.text(s.cols[id], r).trim() : ''; return S.alias[`${s.kind}|${id}|${tidy(v)}`] || v; };
const rowsOf = (s) => { const out = []; for (let r = s.head + 1; r <= s.sheet.rows; r++) if (SURVEYS[s.kind].items.some((q) => s.cols[q.id] && s.sheet.text(s.cols[q.id], r).trim())) out.push(r); return out; };
// 학생이 직접 적은 이름은 띄어쓰기나 표현이 달라 시트가 나뉩니다. 여기서 같은 이름으로 모읍니다
function drawNames(s) {
  const survey = SURVEYS[s.kind], parts = [];
  for (const q of survey.items.filter((x) => x.other && x.id !== 'subject')) {
    const count = new Map(), raw = (r) => (s.cols[q.id] ? s.sheet.text(s.cols[q.id], r).trim() : '');
    for (const r of rowsOf(s)) { const v = raw(r); if (v) { const k = tidy(v), o = count.get(k) || { name: v, n: 0 }; o.n++; count.set(k, o); } }
    const own = [...count].filter(([k]) => !q.options.some((o) => tidy(o) === k)); if (!own.length) continue;
    const names = [...new Set([...[...count.values()].map((o) => o.name), ...q.options])];
    parts.push(...own.map(([k, o]) => el('label', {}, `${q.title}: ${o.name} (${o.n}명)`, el('select', { onchange: (e) => { const at = `${s.kind}|${q.id}|${k}`; if (e.target.value) S.alias[at] = e.target.value; else delete S.alias[at]; } }, el('option', { value: '' }, '이 이름 그대로'), names.filter((x) => tidy(x) !== k).map((x) => el('option', { value: x, selected: S.alias[`${s.kind}|${q.id}|${k}`] === x }, `'${x}'에 합치기`))))));
  }
  return parts.length ? [el('p', { class: 'hint' }, '학생이 직접 적은 이름이에요. 같은 활동이면 하나로 모아 주세요. 이름마다 시트가 하나씩 나와요.'), el('div', { class: 'picks' }, parts)] : [];
}
const missingOf = (s) => SURVEYS[s.kind].items.filter((q) => q.need && !q.soft && !s.cols[q.id]);
function drawColumns() {
  const missing = S.sheets.some((s) => missingOf(s).length);
  $('#columns').replaceChildren(el('p', { class: 'hint' }, `설문 응답 ${S.sheets.length}개를 찾았어요. 열이 잘못 이어졌으면 고쳐 주세요.`),
    ...S.sheets.map((s) => {
      const survey = SURVEYS[s.kind], { sheet } = s, all = Array.from({ length: sheet.cols }, (_, i) => i + 1).filter((c) => sheet.top(c, s.head) || sheet.text(c, s.head + 1)), lost = missingOf(s);
      const peek = (c) => { if (c) for (let r = s.head + 1; r <= sheet.rows; r++) { const t = sheet.text(c, r).trim(); if (t) return t.length > 30 ? `${t.slice(0, 30)}…` : t; } return ''; };
      return el('div', {}, el('h3', {}, `${survey.name} · 응답 ${num(rowsOf(s).length)}건`), drawNames(s),
        el('details', { class: 'notes', open: !!lost.length || !!s.open, ontoggle: (e) => { s.open = e.target.open; } }, el('summary', {}, lost.length ? `꼭 필요한 문항이 빠졌어요: ${lost.map((q) => q.title).join(', ')}` : '문항과 열 확인하기'),
          el('div', { class: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, ['문항', '엑셀의 열', '들어 있는 답'].map((t) => el('th', {}, t)))), el('tbody', {}, survey.items.filter((q) => !(q.soft || q.old || q.out) || s.cols[q.id]).map((q) => el('tr', { class: q.need && !q.soft && !s.cols[q.id] ? 'miss' : '' }, el('td', {}, q.title),
            el('td', {}, el('select', { 'aria-label': `${survey.name} ${q.title} 열`, onchange: (e) => { s.cols[q.id] = +e.target.value || undefined; drawColumns(); } }, el('option', { value: '' }, '없음'), all.map((c) => el('option', { value: String(c), selected: s.cols[q.id] === c }, sheet.top(c, s.head) || `${colName(c)}열`)))), el('td', { class: 'peek' }, peek(s.cols[q.id])))))))));
    }),
    S.sheets.some((s) => s.kind === 'lesson') ? el('div', { class: 'picks' }, el('label', {}, '수업활동을 모을 영역', el('select', { onchange: (e) => { S.lessonArea = e.target.value; } }, [['교과활동', '과목별 세특'], ['진로활동', '진로활동']].map(([v, t]) => el('option', { value: v, selected: S.lessonArea === v }, t))))) : '',
    el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn main', disabled: missing, onclick: start }, '초안 만들기')));
}

// ---------- 3. 다듬기 ----------
function start() {
  if (!S.saved && S.blocks && !confirm('다시 만들면 지금까지 고른 관찰과 고친 글이 사라져요. 다시 만들까요?')) return;
  say();
  const rows = S.sheets.flatMap((s) => rowsOf(s).map((r) => ({ kind: s.kind, from: SURVEYS[s.kind].name, row: r, ...Object.fromEntries(SURVEYS[s.kind].items.map((q) => [q.id, valueOf(s, q.id, r)])) })));
  const { blocks, notes } = gather(rows, CAREFUL, S.lessonArea);
  if (!blocks.length) return say('초안을 만들 응답을 찾지 못했어요. 문항과 열을 다시 확인해 주세요.');
  Object.assign(S, { blocks, notes, answers: rows.length, saved: false, view: { area: '', cls: '', q: '', todo: false, show: PAGE } });
  write(blocks);
  $('#s3').hidden = $('#s4').hidden = false; draw();
  $('#s3').scrollIntoView({ behavior: 'smooth' }); $('#s3 h2').focus({ preventScroll: true });
}
const draw = () => { drawSummary(); drawTools(); drawList(); drawSave(); };
const limitOf = (b) => AREAS[b.area].limit;
const titleOf = (b) => [b.area === '교과활동' ? '교과활동(세특)' : b.area, b.subject].filter(Boolean).join(' · ');
const classOf = (b) => { const x = seat(b.student.no); return x ? `${x.grade}학년 ${x.cls}반` : ''; };
const touch = () => { S.saved = false; drawSummary(); drawSave(); };

function drawSummary() {
  const people = new Set(S.blocks.map((b) => b.student.key)).size, left = S.blocks.filter((b) => b.on && !checked(b)).length, over = S.blocks.filter((b) => b.on && bytes(textOf(b)) > limitOf(b)).length;
  const was = $('#summary .notes')?.open;
  $('#summary').replaceChildren(el('p', { class: 'total' }, el('span', {}, '학생 ', el('b', {}, num(people)), '명'), el('span', {}, '초안 ', el('b', {}, num(S.blocks.length)), '칸'), el('span', {}, '교사 확인 전 ', el('b', {}, num(left)), '칸'), over ? el('span', {}, '글자 수 초과 ', el('b', {}, num(over)), '칸') : ''),
    S.notes.length ? el('details', { class: 'notes', open: !!was }, el('summary', {}, `응답에서 살펴볼 것 ${num(S.notes.length)}건`), el('ul', {}, S.notes.map((n) => el('li', {}, `${n.from} ${n.row}번째 줄 ${n.who}: ${n.why}`)))) : '', drawAbsent());
}
// 활동마다 응답이 없는 번호. 반의 전체 인원은 알 수 없으므로 응답에 나온 가장 큰 번호까지만 셉니다
function drawAbsent() {
  const people = S.blocks.map((b) => b.student.no), list = tabsOf(S.blocks, true).map((t) => [t, absent(t.rows.map((r) => r.no), people)]).filter(([, a]) => a.length);
  const was = $('#summary .away')?.open;
  return list.length ? el('details', { class: 'notes away', open: !!was }, el('summary', {}, `응답이 없는 번호 보기(활동 ${num(list.length)}개)`), el('p', { class: 'hint' }, '응답에 나온 가장 큰 번호까지만 세요. 그 뒤 번호는 나오지 않고, 전출한 학생이나 빈 번호가 섞일 수 있어요.'),
    el('ul', {}, list.map(([t, a]) => el('li', {}, el('b', {}, `${SURVEYS[t.kind].name}: ${t.title}`), el('br'), a.map((c) => `${c.name} ${c.nos.join(', ')}번`).join(' / '))))) : '';
}
function drawTools() {
  const v = S.view, set = (o) => { Object.assign(v, { show: PAGE }, o); drawTools(); drawList(); }, classes = [...new Set(S.blocks.map(classOf).filter(Boolean))], areas = Object.keys(AREAS).filter((a) => S.blocks.some((b) => b.area === a));
  const lessons = S.blocks.filter((b) => b.area === '교과활동'), on = lessons.some((b) => b.on);
  const chip = (t, p, f) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(p), onclick: f }, t);
  $('#tools').replaceChildren(chip('전체', !v.area, () => set({ area: '' })), ...areas.map((a) => chip(a, v.area === a, () => set({ area: a }))),
    classes.length > 1 ? el('select', { 'aria-label': '반 고르기', onchange: (e) => set({ cls: e.target.value }) }, el('option', { value: '' }, '모든 반'), classes.map((c) => el('option', { value: c, selected: v.cls === c }, c))) : '',
    el('input', { type: 'search', placeholder: '학번이나 이름 찾기', 'aria-label': '학번이나 이름 찾기', value: v.q, oninput: (e) => { v.q = e.target.value.trim(); v.show = PAGE; drawList(); } }),
    chip('교사 확인 전만', v.todo, () => set({ todo: !v.todo })),
    lessons.length ? btn(on ? '교과활동 모두 빼기' : '교과활동 모두 넣기', () => { for (const b of lessons) b.on = !on; S.saved = false; draw(); }, 'btn small') : '');
}
const twinsOf = (b) => { const mine = new Set(shownOf(b)); return b.hand != null ? 0 : new Set(S.blocks.filter((o) => o.student.key !== b.student.key && o.hand == null && shownOf(o).some((s) => mine.has(s))).map((o) => o.student.key)).size; };

function drawBlock(b) {
  const box = el('div');
  let editing = false;
  const paint = () => {
    const text = textOf(b), limit = limitOf(b), n = bytes(text), same = twinsOf(b), ok = checked(b);
    const size = (k) => el('span', { class: `size ${k > limit ? 'over' : ''}` }, `${num(k)} / ${num(limit)}바이트`);
    // 다시 그려도 누르던 단추에 초점을 둡니다
    const change = (f) => { const at = [...box.querySelectorAll('button, input')].indexOf(document.activeElement); f(); paint(); touch(); [...box.querySelectorAll('button, input')][at]?.focus({ preventScroll: true }); };
    box.className = `block ${b.on ? '' : 'off'}`;
    const head = el('div', { class: 'block-top' }, el('h3', {}, titleOf(b)), el('span', { class: `tag ${ok ? 'ok' : ''}` }, ok ? (b.hand != null ? '직접 고침' : '관찰 더함') : '교사 확인 전'));
    if (editing) {
      const area = el('textarea', { value: text, 'aria-label': `${b.student.name} ${titleOf(b)} 고치기` }); let meter = size(n); head.append(meter);
      area.oninput = () => { const m = size(bytes(area.value)); meter.replaceWith(m); meter = m; };
      box.replaceChildren(head, el('div', { class: 'edit' }, area, el('div', { class: 'row' }, btn('고친 글 쓰기', () => { editing = false; if (area.value.trim() !== text) b.hand = area.value.replace(/\r\n?/g, '\n').trim(); paint(); touch(); }, 'btn main small'), btn('그만두기', () => { editing = false; paint(); }, 'btn small'))));
      area.focus(); return;
    }
    head.append(size(n));
    const auto = b.hand == null, scenes = b.acts.filter((a) => a.scene);
    const seen = Object.keys(SEEN).map((k) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(b.seen.includes(k)), disabled: b.seen.length >= 2 && !b.seen.includes(k), onclick: () => change(() => { b.seen = b.seen.includes(k) ? b.seen.filter((x) => x !== k) : [...b.seen, k]; b.seenLine = null; write(S.blocks); }) }, k));
    const extra = el('input', { type: 'text', value: b.note, maxLength: 200, placeholder: '예: 모둠원의 의견을 표로 정리하여 결론을 이끌어 냄.' });
    extra.onchange = () => { if (extra.value.trim() !== b.note) change(() => { b.note = extra.value.trim(); if (/[가-힣]$/.test(b.note)) b.note += '.'; }); };
    box.replaceChildren(...[head, el('p', { class: 'text' }, text || '(내용 없음)'),
      n > limit ? el('p', { class: 'hint' }, `${num(n - limit)}바이트 넘었어요. ${b.acts.length > 1 && auto ? '아래에서 뺄 활동의 체크를 풀거나 ' : ''}직접 고쳐서 줄여 주세요.`) : '',
      auto && b.lines.length && depthOf(b) < 3 ? el('p', { class: 'hint' }, `활동이 많아 글자 수에 맞게 활동마다 문장을 ${depthOf(b)}개씩만 넣었어요. 활동별 시트에는 모두 들어가요.`) : '',
      same ? el('p', { class: 'hint' }, `같은 문장이 있는 다른 학생: ${num(same)}명. '다른 표현'을 누르거나 직접 고쳐 주세요.`) : '',
      el('div', { class: 'row' }, btn('복사', (e) => copy(text, e.target), 'btn main small'), auto ? btn('다른 표현', () => change(() => { b.turn++; b.lines = b.seenLine = null; write(S.blocks); }), 'btn small') : btn('자동 문장으로 되돌리기', () => change(() => { b.hand = null; }), 'btn small'),
        btn('직접 고치기', () => { editing = true; paint(); }, 'btn small'), el('label', { class: 'check' }, el('input', { type: 'checkbox', checked: b.on, onchange: (e) => change(() => { b.on = e.target.checked; }) }), '엑셀에 넣기')),
      auto ? [el('p', { class: 'see' }, '교사 관찰(직접 본 것만 두 개까지)'), el('div', { class: 'chips' }, seen), el('label', { class: 'see' }, '더 적을 관찰', extra)] : '',
      auto && b.acts.length > 1 ? [el('p', { class: 'see' }, '글에 넣을 활동'), el('ul', { class: 'acts' }, b.acts.map((a) => el('li', {}, el('label', { class: 'check' }, el('input', { type: 'checkbox', checked: a.on, onchange: (e) => change(() => { a.on = e.target.checked; }) }), `${SURVEYS[a.kind].name}: ${a.label}`))))] : '',
      scenes.length ? el('details', { class: 'scene' }, el('summary', {}, '학생이 쓴 글 보기(생기부 초안에는 넣지 않았어요)'), scenes.map((a) => el('p', {}, el('b', {}, `${a.label}: `), a.scene))) : ''].flat());
  };
  paint();
  return box;
}
function drawList() {
  const v = S.view, people = new Map();
  for (const b of S.blocks) if ((!v.area || b.area === v.area) && (!v.cls || classOf(b) === v.cls) && (!v.q || `${b.student.no} ${b.student.name}`.includes(v.q)) && (!v.todo || !checked(b))) { if (!people.has(b.student.key)) people.set(b.student.key, []); people.get(b.student.key).push(b); }
  const list = [...people.values()];
  $('#list').replaceChildren(...(list.length ? list.slice(0, v.show).map((bs) => el('article', { class: 'card' }, el('header', {}, `${bs[0].student.no} ${bs[0].student.name}`.trim()), bs.map(drawBlock))) : [el('p', { class: 'none' }, '고른 조건에 맞는 학생이 없어요.')]),
    list.length > v.show ? btn(`${num(list.length - v.show)}명 더 보기`, () => { v.show += PAGE; drawList(); }, 'btn more') : '');
}

// ---------- 4. 내려받기 ----------
function drawSave() {
  const on = S.blocks.filter((b) => b.on && textOf(b)), left = on.filter((b) => !checked(b)).length, tabs = tabsOf(S.blocks), hands = on.filter((b) => b.hand != null).length;
  $('#save').replaceChildren(el('p', {}, `엑셀 하나에 종합 시트와 활동별 시트 ${num(tabs.length)}장이 들어가요. 이 파일은 `, el('a', { href: 'https://tofustar-code.github.io/record-check/', target: '_blank', rel: 'noopener noreferrer' }, '자체점검 페이지'), '에서 종합 시트를 점검한 뒤, ', el('a', { href: 'https://tofustar-code.github.io/deobureosup/admin.html', target: '_blank', rel: 'noopener noreferrer' }, '더불어숲 관리자 화면'), '의 진로활동에 올려요.'),
    el('ul', {}, el('li', {}, `종합: 영역마다 모은 글 ${num(on.length)}칸`), J.length ? el('li', {}, `희망직업: ${num(J.length)}명`) : '', tabs.map((t) => el('li', {}, `${SURVEYS[t.kind].name}: ${t.title} (${num(t.rows.length)}명)`))),
    left ? el('p', { class: 'hint' }, `교사 확인 전인 것이 ${num(left)}칸 있어요. 엑셀의 '교사 확인' 열에 '확인 전'으로 적혀요.`) : '',
    hands ? el('p', { class: 'hint' }, `직접 고친 글 ${num(hands)}칸은 종합 시트에만 들어가요. 활동별 시트에는 고치기 전 문장이 '확인 전'으로 들어가요.`) : '',
    el('p', { class: 'hint' }, '다 끝내지 못했으면 하던 작업을 저장하고, 다음에 1단계에서 이어서 해요. 이 파일에는 학생 이름과 글이 들어 있으니 선생님 컴퓨터에만 두고, 끝나면 지워 주세요.'),
    el('div', { class: 'row' }, btn('하던 작업 저장', keepWork), el('button', { type: 'button', class: 'btn main', disabled: !on.length, onclick: async () => {
      say();
      try {
        const total = [['학번', '성명', '영역', '과목', '특기사항', '바이트', '교사 확인'], ...on.map((b) => { const t = textOf(b); return [b.student.no, b.student.name, AREAS[b.area].name, b.subject, t, bytes(t), checked(b) ? '확인' : '확인 전']; })];
        const each = tabs.map((t) => ({ name: `${SURVEYS[t.kind].name.replace(/^진로(?=검사)|활동$/g, '')}_${t.title}`, widths: [10, 10, 12, 12, 12, 26, 80, 9, 11], rows: [['학번', '성명', '영역', '과목', '활동 종류', '활동', '특기사항', '바이트', '교사 확인'], ...t.rows.map((r) => [r.no, r.name, AREAS[t.area].name, r.subject, SURVEYS[t.kind].name, t.title, r.text, bytes(r.text), r.ok ? '확인' : '확인 전'])] }));
        download(await makeBook([{ name: '종합', rows: total, widths: [10, 10, 14, 12, 90, 9, 11] }, ...(J.length ? [jobSheet(J)] : []), ...each]), `${S.name.replace(/\.xls[xm]?$/i, '')}_생기부초안.xlsx`); S.saved = true;
      } catch (e) { say(e.message || '파일을 만들지 못했어요.'); }
    } }, '엑셀로 내려받기')));
}
