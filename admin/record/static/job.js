// 희망 직업: 응답에서 학기마다 한 줄씩 모아 살펴보고 고칩니다. 파일을 이 창에서만 읽고, 어디에도 보내지 않습니다.
import { review } from '../../../assets/js/job-check.js?v=20261231a';
import { bytes, noOf, seat } from './write.js?v=20261231a';

const tidy = (s) => String(s ?? '').replace(/\s/g, ''), TERMS = ['1학기', '2학기'];
const HEAD = { no: /^학번/, name: /^(?:성명|이름)/, term: /^학기/, job: /^희망직업/ };
// 희망 직업 응답이면 [{ no, name, term, job }], 아니면 null
export function readJobs(sheet) {
  for (let y = 1; y <= Math.min(10, sheet.rows); y++) {
    const at = {};
    for (let c = 1; c <= sheet.cols; c++) for (const k of Object.keys(HEAD)) if (!at[k] && HEAD[k].test(tidy(sheet.top(c, y)))) at[k] = c;
    if (Object.keys(at).length < 4) continue;
    const get = (k, r) => sheet.text(at[k], r).trim(), out = [];
    for (let r = y + 1; r <= sheet.rows; r++) { const x = { no: noOf(get('no', r)), name: get('name', r), term: /2/.test(get('term', r)) ? 1 : 0, job: get('job', r) }; if (x.job && (x.no || x.name)) out.push(x); }
    return out;
  }
  return null;
}
// 학생마다 한 사람. 같은 학기에 두 번 냈으면 나중에 낸 것을 씁니다
export function peopleOf(rows) {
  const all = new Map();
  for (const r of rows) { const k = `${r.no}|${tidy(r.name)}`; if (!all.has(k)) all.set(k, { no: r.no, name: r.name, jobs: ['', ''], ok: false }); all.get(k).jobs[r.term] = r.job; }
  return [...all.values()].sort((a, b) => a.no.localeCompare(b.no, 'ko', { numeric: true }) || a.name.localeCompare(b.name, 'ko'));
}
// 엑셀 시트. 열 이름은 더불어숲 관리자 화면이 읽는 이름이니 바꾸지 않습니다
export const jobSheet = (people) => ({ name: '희망직업', widths: [10, 10, 12, 8, 12, 10, 30, 9, 11], rows: [['학번', '성명', '영역', '과목', '활동 종류', '활동', '특기사항', '바이트', '교사 확인'],
  ...people.flatMap((p) => p.jobs.map((j, i) => j && [p.no, p.name, '진로활동', '', '희망직업', TERMS[i], j, bytes(j), p.ok ? '확인' : '확인 전']).filter(Boolean))] });

export function showJobs(box, people, { el, btn, num, touch, save, keep }) {
  const view = { cls: '', todo: false }, classOf = (p) => { const x = seat(p.no); return x ? `${x.grade}학년 ${x.cls}반` : '학번 확인'; }, classes = [...new Set(people.map(classOf))];
  view.cls = classes[0] || '';
  const looks = (p) => p.jobs.map((j, i) => ({ i, ...(j ? review(j) : { state: 'ok', picks: [] }) })).filter((r) => r.state !== 'ok');
  const twice = (p) => people.some((o) => o !== p && o.no === p.no);
  const total = el('p', { class: 'total' }), body = el('tbody'), none = el('p', { class: 'none' }, '확인할 학생이 없어요.');
  const count = () => { const left = people.filter((p) => !p.ok).length; total.replaceChildren(el('span', {}, '학생 ', el('b', {}, num(people.length)), '명'), el('span', {}, '교사 확인 전 ', el('b', {}, num(left)), '명')); };
  const shown = () => people.filter((p) => (!view.cls || classOf(p) === view.cls) && (!view.todo || !p.ok));
  const row = (p) => {
    const why = el('td'), ok = el('input', { type: 'checkbox', checked: p.ok, 'aria-label': `${p.name} 확인`, onchange: () => { p.ok = ok.checked; touch(); count(); } });
    const inputs = TERMS.map((t, i) => el('input', { type: 'text', value: p.jobs[i], maxLength: 60, 'aria-label': `${p.name} ${t} 희망 직업`, onchange: () => { p.jobs[i] = inputs[i].value.trim(); touch(); paint(); } }));
    const paint = () => why.replaceChildren(...[twice(p) ? el('p', { class: 'warn' }, '같은 학번에 이름이 둘이에요.') : '', ...looks(p).map((r) => el('div', { class: r.state === 'fix' ? 'warn' : '' }, `${TERMS[r.i]}: ${r.state === 'fix' ? r.why : r.picks.length ? '커리어넷에는 비슷한 이름이 있어요.' : '커리어넷에서 찾지 못한 이름이에요.'}`, r.picks.length ? el('div', { class: 'chips' }, r.picks.map((x) => el('button', { type: 'button', class: 'chip', onclick: () => { p.jobs[r.i] = inputs[r.i].value = x; touch(); paint(); } }, `'${x}' 쓰기`))) : ''))].filter(Boolean));
    paint();
    return el('tr', {}, el('td', {}, p.no), el('td', {}, p.name), ...inputs.map((x) => el('td', {}, x)), why, el('td', {}, el('label', { class: 'check' }, ok, '확인')));
  };
  const list = () => { const l = shown(); body.replaceChildren(...l.map(row)); none.hidden = !!l.length; count(); };
  const only = el('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: () => { view.todo = !view.todo; only.setAttribute('aria-pressed', String(view.todo)); list(); } }, '교사 확인 전만');
  box.replaceChildren(total, el('p', { class: 'hint' }, '같은 학기에 두 번 냈으면 나중에 낸 것을 써요. 칸을 눌러 바로 고칠 수 있어요. 확인하지 않은 학생은 엑셀에 \'확인 전\'으로 적혀요.'),
    el('div', { class: 'tools' }, el('select', { 'aria-label': '반 고르기', onchange: (e) => { view.cls = e.target.value; list(); } }, classes.map((c) => el('option', { value: c }, c)), el('option', { value: '' }, '모든 반')), only,
      btn('보이는 학생 모두 확인', () => { for (const p of shown()) if (!looks(p).some((r) => r.state === 'fix') && !twice(p)) p.ok = true; touch(); list(); }, 'btn small')),
    el('div', { class: 'scroll' }, el('table', { class: 'jobs' }, el('thead', {}, el('tr', {}, ['학번', '성명', ...TERMS, '살펴볼 것', '교사 확인'].map((t) => el('th', {}, t)))), body)), none,
    el('p', { class: 'hint' }, "아래 4번의 엑셀에도 '희망직업' 시트로 함께 들어가요. 희망 직업만 따로 받을 수도 있어요."),
    el('div', { class: 'row' }, btn('하던 작업 저장', keep), btn('희망 직업만 엑셀로 내려받기', save, 'btn main')));
  list();
}
