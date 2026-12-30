// 응답을 문장으로 바꿉니다. 화면이나 파일은 다루지 않고, 생성형 AI도 쓰지 않습니다.
// 같은 파일을 넣으면 늘 같은 결과가 나옵니다.
import { AREAS, PROGRAMS, RENAME, SEEN, SORTS, SURVEYS } from './bank.js?v=20261230g';

const enc = new TextEncoder();
export const bytes = (s) => enc.encode(s).length; // 한글 3, 영문·숫자·빈칸·줄바꿈 1
const tidy = (s) => String(s).replace(/[\s.·]/g, '');

// ---------- 학번 ----------
// 학번은 네 자리(1학년 8반 29번은 1829)로 씁니다. 예전 설문의 다섯 자리(10829)도 네 자리로 바꿔 읽습니다
export const noOf = (v) => { const s = String(v ?? '').trim().replace(/\.0+$/, ''); return /^[1-3]0[1-9]\d{2}$/.test(s) ? s[0] + s.slice(2) : s; };
// { grade, cls, no }. 알아볼 수 없으면 null. 10반이 넘으면 다섯 자리 그대로입니다
export function seat(v) { const m = /^([1-3])([1-9]|1\d)(0[1-9]|[1-4]\d)$/.exec(noOf(v)); return m ? { grade: +m[1], cls: +m[2], no: +m[3] } : null; }

// ---------- 조사와 어미 ----------
const JOSA = { 을: ['을', '를'], 은: ['은', '는'], 이: ['이', '가'], 과: ['과', '와'], 으로: ['으로', '로'] };
function josa(word, j) {
  const c = word.replace(/[^가-힣0-9]+$/, '').at(-1) || '', digit = { 0: 1, 1: 8, 3: 1, 6: 1, 7: 8, 8: 8 };
  const last = /[가-힣]/.test(c) && /[가-힣)\]'"’”]$/.test(word) ? (c.charCodeAt(0) - 0xac00) % 28 : /[0-9]$/.test(word) ? digit[c] || 0 : 0;
  return JOSA[j][last === 0 || (last === 8 && j === '으로') ? 1 : 0];
}
// '조사함' → '조사하고', '찾음' → '찾으며', '만듦' → '만들고'
export function join(s, end) {
  const c = s.charCodeAt(s.length - 1) - 0xac00, head = s.slice(0, -1);
  if (s.endsWith('들음') && end === '고') return `${s.slice(0, -2)}듣고`;
  if (s.endsWith('음')) return head + (end === '며' ? '으며' : end);
  const last = c % 28;
  if (last === 16) return head + String.fromCharCode(0xac00 + c - 16) + end; // ㅁ
  if (last === 10) return head + String.fromCharCode(0xac00 + c - 2) + end; // ㄻ → ㄹ
  return `${s}${end === '며' ? '이며' : '이고'}`;
}

// ---------- 표현 고르기 ----------
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; }
const mix = (...lists) => lists.reduce((all, list) => all.flatMap((a) => list.map((b) => [...a, b])), [[]]);
// 다른 학생이 덜 쓴 문장부터, 비슷하면 학번으로 정한 순서로 고릅니다
class Picker {
  constructor() { this.used = new Map(); }
  add(s, n = 1) { this.used.set(s, (this.used.get(s) || 0) + n); }
  // spare: 앞의 표현을 다른 학생이 이미 썼을 때 쓰는 예비 표현
  choose(list, seed, mine, spare = []) {
    let best = null, low = Infinity;
    for (const s of [...list, ...spare]) { const cost = (list.includes(s) ? 0 : 5) + (this.used.get(s) || 0) * 10 + (mine.has(s) ? 1000 : 0) + hash(`${seed}|${s}`) / 4294967296; if (cost < low) { low = cost; best = s; } }
    this.add(best); mine.add(best);
    return best;
  }
}

const SEEN_LEAD = ['활동하는 동안', '활동 과정에서'];
const lead = (list) => list.flatMap((x) => (/^활동/.test(x) ? [] : SEEN_LEAD.map((w) => `${w} ${x}`)));
// 문장 틀 하나에 학생의 답을 넣어 나올 수 있는 문장을 모두 만듭니다. 빠진 답이 있으면 빈 목록입니다.
function expand(pattern, a, bank) {
  let out = [''];
  for (const part of pattern.split(/(\{[^}]+\}|\[[^\]]+\])/).filter(Boolean)) {
    let add = [part];
    if (part[0] === '{') { const [, k, sign, j] = /^\{(\w+)(?:([:!])(.+))?\}$/.exec(part), v = a.words[k]; if (!v) return []; add = [sign === '!' ? josa(v, j) : v + (j ? josa(v, j) : '')]; }
    if (part[0] === '[') { const [, k, second, end] = /^\[([a-z]+)(2)?(?:>(.))?\]$/.exec(part), v = a.picks[k]?.[second ? 1 : 0]; if (!v) return []; add = bank[k][v].map((x) => (end ? join(x, end) : x)); }
    out = out.flatMap((x) => add.map((y) => x + y));
  }
  return out;
}
// 한 문장 안에서 같은 낱말 끝이 되풀이되면(알게 되고 … 알게 됨) 되도록 고르지 않습니다
const heavy = (s) => /(알게 |살펴|찾아|정리|생각을 |돌아보)[^.]*\1/.test(s) || /역할을 [^.]*역할을 /.test(s) || /(활동[가-힣]* )[^.]*(활동[가-힣]* )[^.]*(활동[가-힣]* )[^.]*활동/.test(s);
// 활동 하나 → 문장 세 개
function sentencesOf(a, seed, picker, mine) {
  const survey = SURVEYS[a.kind], out = [];
  survey.lines.forEach((tiers, i) => {
    for (const tier of tiers) {
      const all = tier.flatMap((p) => expand(p, a, survey.bank)).map((x) => `${x}.`), good = all.filter((x) => !heavy(x)), list = good.length ? good : all;
      if (list.length) { out.push(picker.choose(list, `${seed}|${i}`, mine)); break; }
    }
  });
  return out;
}
function seenOf(b, picker, mine) {
  const [x, y] = b.seen.map((k) => SEEN[k]);
  if (!x) return '';
  const pair = y ? mix(x, y).map(([p, q]) => `${join(p, '며')} ${q}.`) : [], good = pair.filter((s) => !/(돋보|태도|모습|자세)[^.]*\1/.test(s));
  return picker.choose(y ? (good.length ? good : pair) : x.map((p) => `${p}.`), `${b.key}|${b.turn}|관찰`, mine, y ? [] : lead(x).map((p) => `${p}.`));
}

// 모든 칸의 문장을 새로 만듭니다. fixed가 true인 칸(이미 만든 칸)은 그대로 두고 겹치지 않게만 합니다.
export function write(blocks) {
  const picker = new Picker();
  for (const b of blocks) { for (const s of [...(b.lines || []).flat(), b.seenLine].filter(Boolean)) picker.add(s); }
  const own = new Map(), mineOf = (b) => { if (!own.has(b.student.key)) own.set(b.student.key, new Set()); return own.get(b.student.key); };
  for (const b of blocks) for (const s of [...(b.lines || []).flat(), b.seenLine].filter(Boolean)) mineOf(b).add(s);
  for (const b of blocks) {
    const mine = mineOf(b);
    if (!b.lines) b.lines = b.acts.map((a) => sentencesOf(a, `${b.key}|${a.label}|${b.turn}`, picker, mine));
    if (b.seenLine == null) b.seenLine = seenOf(b, picker, mine);
  }
}
// 글자 수에 맞게 활동마다 넣을 문장 수를 정합니다(3 → 2 → 1). 활동이 많은 학생도 모든 활동이 조금씩 들어갑니다
const build = (b, n) => [...b.lines.filter((_, i) => b.acts[i].on).map((l) => l.slice(0, n)).flat(), b.seenLine, b.note.trim()].filter(Boolean).join(' ');
export const depthOf = (b) => [3, 2].find((n) => bytes(build(b, n)) <= AREAS[b.area].limit) || 1;
// 칸의 글. 교사가 직접 고친 글이 있으면 그것을 씁니다
export const textOf = (b) => (b.hand != null ? b.hand : build(b, depthOf(b)));
export const shownOf = (b) => (b.hand != null ? [] : [...b.lines.filter((_, i) => b.acts[i].on).map((l) => l.slice(0, depthOf(b))).flat(), b.seenLine].filter(Boolean));
// 활동별 시트: 활동 하나에 시트 하나. 직접 고친 글은 종합에만 있으므로 여기서는 '확인 전'으로 둡니다
export function tabsOf(blocks, every) {
  const tabs = new Map();
  for (const b of blocks) if (b.on || every) b.acts.forEach((a, i) => {
    const key = `${a.kind}|${b.area}|${tidy(a.tab)}`; if (!tabs.has(key)) tabs.set(key, { kind: a.kind, area: b.area, title: a.tab, rows: new Map() });
    const rows = tabs.get(key).rows, who = `${b.student.key}|${b.subject}`, text = b.lines[i].join(' '), old = rows.get(who);
    if (old) old.text += ` ${text}`; else rows.set(who, { no: b.student.no, name: b.student.name, subject: b.subject, text, ok: b.hand == null && checked(b) });
  });
  const kinds = Object.keys(SURVEYS);
  return [...tabs.values()].map((t) => ({ ...t, rows: [...t.rows.values()] })).sort((x, y) => kinds.indexOf(x.kind) - kinds.indexOf(y.kind) || x.title.localeCompare(y.title, 'ko'));
}
// 낸 학생의 학번(nos)을 보고, 같은 반에서 빠진 번호를 찾습니다. people은 그 파일에 나온 모든 학번
export function absent(nos, people) {
  const have = new Map(), top = new Map(), key = (x) => `${x.grade}-${x.cls}`;
  for (const x of nos.map(seat).filter(Boolean)) { if (!have.has(key(x))) have.set(key(x), new Set()); have.get(key(x)).add(x.no); }
  for (const x of people.map(seat).filter(Boolean)) top.set(key(x), Math.max(top.get(key(x)) || 0, x.no));
  return [...have.keys()].sort((x, y) => x.localeCompare(y, 'ko', { numeric: true })).map((c) => ({ name: c, nos: Array.from({ length: top.get(c) }, (_, i) => i + 1).filter((i) => !have.get(c).has(i)) })).filter((c) => c.nos.length);
}
export const checked = (b) => b.hand != null || b.seen.length > 0 || !!b.note.trim();

// ---------- 응답 읽기 ----------
const optionOf = (bank, s) => Object.keys(bank).find((k) => tidy(k) === tidy(s));
// 단답: 쉼표로 나눈 낱말을 most개까지. 긴 글과 문장은 쓰지 않습니다
export function wordOf(s, most = 2) {
  const parts = String(s).split(most > 1 ? /[,/·\n]|\s및\s/ : /[,/\n]/).map((x) => x.trim().replace(/^['"‘“]+|['"’”]+$/g, '').replace(/(?:입니다|이에요|예요)?[.!~\s]*$/, '')).filter((x) => x && !/^(없음|없다|없어요|모름|모르겠음|몰라요|아직|아직 없음|-|x|ㄴㄴ|ㅇㅇ)$/i.test(x));
  const ok = parts.filter((x) => x.length <= 20 && !/(?:습니다|어요|아요|해요|[았었했한]다|싶다|같다|[ㄱ-ㅎㅏ-ㅣ]+)$/.test(x)), list = ok.slice(0, most);
  return { text: list.length === 2 ? `${list[0]}${josa(list[0], '과')} ${list[1]}` : list[0] || '', left: parts.filter((x) => !list.includes(x)) };
}
// 띄어쓰기가 다르거나 예전 이름으로 적힌 활동과 프로그램을 지금 쓰는 표기로 바꿉니다
const NAMES = new Map([...Object.keys(PROGRAMS), ...Object.values(PROGRAMS).flat(), ...Object.entries(RENAME)].map((x) => (Array.isArray(x) ? [tidy(x[0]), x[1]] : [tidy(x), x])));
const nameOf = (v) => v && (NAMES.get(tidy(v)) || v);
// 진로활동 돌아보기: 활동 종류에 맞춰 활동 이름, 프로그램, 주제를 채웁니다. 활동 종류가 없는 옛 응답은 이름만 다듬습니다
export function settle(given) {
  const r = { ...given, activity: nameOf(given.activity), program: nameOf(given.program) }, sort = SORTS[Object.keys(SORTS).find((k) => tidy(k) === tidy(r.sort || ''))];
  return sort ? { ...r, activity: r.activity || sort.activity, program: sort.theme ? nameOf(r.theme) || r.program : r.program || sort.program, topic: r[sort.topic] } : r;
}
// 만족도와 보고서에서 활동을 가르는 이름. 꿈디딤은 프로그램이 달라도 하나로 모읍니다
export const eventOf = (r) => (r.activity === '꿈디딤진로융합활동' ? r.activity : [r.activity, r.program].filter(Boolean).join(' · '));
// rows: [{ kind, from, row, no, name, … 문항 id마다 글자 }]. lessonArea: 수업활동을 모을 영역
export function gather(rows, careful, lessonArea = '교과활동') {
  const blocks = new Map(), notes = [], names = new Map();
  const note = (r, why) => notes.push({ row: r.row, from: r.from, who: [r.no, r.name].filter(Boolean).join(' ') || '이름 없음', why });
  for (const given of rows) {
    const r = settle({ ...given, no: noOf(given.no) }), survey = SURVEYS[r.kind], area = r.kind === 'lesson' ? lessonArea : survey.area;
    if (!r.no && !r.name) { note(r, '학번과 성명이 없어 뺐습니다.'); continue; }
    if (!r[survey.key[0]]) { note(r, `'${survey.items.find((q) => q.id === survey.key[0]).title}'에 답이 없어 뺐습니다.`); continue; }
    if (r.no && !seat(r.no)) note(r, `학번 '${r.no}'이(가) 네 자리 학번(예: 1829)이 아닙니다.`);
    if (r.no && names.has(r.no) && names.get(r.no) !== r.name) note(r, `학번이 같은데 성명이 다릅니다(${names.get(r.no)}, ${r.name}). 따로 나누었습니다.`);
    if (!names.has(r.no)) names.set(r.no, r.name);
    const act = { kind: r.kind, words: {}, picks: {}, scene: [r.best, r.body, r.scene].filter(Boolean).join(' / '), on: true }, subject = area === '교과활동' ? r.subject : '';
    if (area === '교과활동' && !subject) note(r, '과목이 없습니다. 과목마다 나누지 못합니다.');
    for (const q of survey.items) {
      const v = r[q.id]; if (!v || q.out || ['no', 'name', 'scene', 'subject'].includes(q.id)) continue;
      const bank = survey.bank[q.id];
      if (q.kind === 'word') { const w = wordOf(v, q.most || 2); act.words[q.id] = w.text; if (w.left.length) note(r, `'${q.title}'에서 '${w.left.join(', ').slice(0, 60)}'은(는) 길거나 개수가 많아 뺐습니다.`); }
      else if (bank) {
        act.picks[q.id] = [];
        // 선택지 안의 쉼표에 걸리지 않게, 알고 있는 선택지만 씁니다
        for (const part of q.kind === 'many' ? v.split(/\s*[,;\n]\s*/).filter(Boolean) : [v]) { const o = optionOf(bank, part); if (o) act.picks[q.id].push(o); else note(r, `'${q.title}'의 '${part}'은(는) 문장 은행에 없어 뺐습니다.`); }
        if (act.picks[q.id].length > (q.most || 1)) { note(r, `'${q.title}'을(를) ${q.most || 1}개 넘게 골라 앞의 것만 썼습니다.`); act.picks[q.id].length = q.most || 1; }
      } else act.words[q.id] = v.replace(/[.\s]+$/, '').replace(q.id === 'lesson' ? /\s*수업$/ : /$^/, '');
    }
    act.label = survey.key.map((k) => act.words[k]).filter(Boolean).join(' · ');
    const tab = survey.tab.map((k) => act.words[k]).filter(Boolean); act.tab = survey.tabOne ? tab[0] : tab.join(' ');
    const bad = careful.exec(Object.values(act.words).join(' '));
    if (bad) note(r, `'${bad[0]}'은(는) 생기부에 적을 수 없는 말일 수 있습니다. 문장을 살펴봐 주세요.`);
    const student = { key: `${r.no}|${r.name}`, no: r.no, name: r.name }, key = `${student.key}|${area}|${subject}`;
    if (!blocks.has(key)) blocks.set(key, { key, student, area, subject, acts: [], seen: [], note: '', hand: null, turn: 0, on: true, lines: null, seenLine: null });
    const b = blocks.get(key), old = b.acts.findIndex((x) => x.kind === act.kind && tidy(x.label) === tidy(act.label));
    if (old >= 0) { note(r, `'${act.label}'을(를) 두 번 내어 나중 것만 썼습니다.`); b.acts[old] = act; } else b.acts.push(act);
  }
  const order = Object.keys(AREAS), kinds = Object.keys(SURVEYS);
  for (const b of blocks.values()) b.acts.sort((x, y) => kinds.indexOf(x.kind) - kinds.indexOf(y.kind));
  return { notes, blocks: [...blocks.values()].sort((a, b) => a.student.no.localeCompare(b.student.no, 'ko', { numeric: true }) || a.student.name.localeCompare(b.student.name, 'ko') || order.indexOf(a.area) - order.indexOf(b.area) || a.subject.localeCompare(b.subject, 'ko')) };
}
