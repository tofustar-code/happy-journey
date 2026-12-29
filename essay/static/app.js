// 자기소개서 미리 쓰기. 쓴 글은 이 기기의 브라우저에만 두고 어디로도 보내지 않습니다.
import { ASKS, BASIS, CHECKS, LEVELS, LONG, PARTS, RULES, TYPES } from './questions.js?v=20261229a';

const $ = (s) => document.querySelector(s), KEY = 'happy-essay-draft', MAX = 6000;
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (k === 'class') n.className = v; else if (/^(aria-|role)/.test(k)) n.setAttribute(k, v); else if (v !== undefined) n[k] = v;
  n.append(...kids.flat(2).filter((x) => x != null && x !== false && x !== ''));
  return n;
}
const btn = (text, onclick, cls = 'btn') => el('button', { type: 'button', class: cls, onclick }, text);
const num = (n) => n.toLocaleString(), all = (s) => [...s.replace(/\r?\n/g, '')].length, tight = (s) => [...s.replace(/\s/g, '')].length;
const say = (text, good) => { const m = $('#message'); m.textContent = text || ''; m.hidden = !text; m.className = good ? 'done' : 'error'; };

// ---------- 저장: 내 기기면 localStorage, 함께 쓰는 기기면 sessionStorage(창을 닫으면 사라짐) ----------
const box = (name) => { try { const b = window[name]; b.setItem(`${KEY}-test`, '1'); b.removeItem(`${KEY}-test`); return b; } catch { return null; } };
const mine = box('localStorage'), shared = box('sessionStorage');
const fresh = () => ({ type: '', text: {}, memo: {}, done: [], own: [], at: 0 });
// 불러온 글은 모양과 길이를 확인하고 씁니다
function clean(d) {
  const out = fresh(), str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  if (!d || typeof d !== 'object') return out;
  if (TYPES.some((t) => t.id === d.type)) out.type = d.type;
  if (Array.isArray(d.own)) out.own = d.own.slice(0, 6).map((q, i) => ({ id: `own${i}`, title: str(q?.title, 200), limit: Math.min(5000, Math.max(0, Math.round(+q?.limit) || 0)), text: str(q?.text, MAX) }));
  for (const p of PARTS) { out.text[p.id] = str(d.text?.[p.id], MAX); out.memo[p.id] = str(d.memo?.[p.id], 2000); }
  if (Array.isArray(d.done)) out.done = CHECKS.map((_, i) => i).filter((i) => d.done.includes(i));
  out.at = +d.at || 0;
  return out;
}
const read = (b) => { try { const d = JSON.parse(b?.getItem(KEY) || 'null'); return d && clean(d); } catch { return null; } };
let D = read(shared), store = D ? shared : null;
if (!D) { D = read(mine); store = D ? mine : null; }
D = D || fresh();
let timer = 0;
function keep(now) {
  clearTimeout(timer);
  const run = () => { D.at = Date.now(); try { store.setItem(KEY, JSON.stringify(D)); $('#saved').textContent = `${new Date(D.at).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}에 저장했어요`; } catch { $('#saved').textContent = '저장하지 못했어요. 파일로 저장해 주세요'; } };
  if (!store) return; if (now) run(); else timer = setTimeout(run, 400);
}
addEventListener('pagehide', () => { if (store && D) keep(true); });
// 다른 탭에서 고치면 나중에 저장한 글이 앞의 글을 덮으므로 알려 줍니다
addEventListener('storage', (e) => { if (store === mine && e.key === KEY) say('다른 탭에서도 이 글을 열어 고쳤어요. 한 탭만 남기고 이 탭은 새로 고쳐 주세요.'); });

// ---------- 화면 ----------
const typeNow = () => TYPES.find((t) => t.id === D.type), isOwn = () => D.type === 'own';
const items = () => (isOwn() ? D.own.map((q) => ({ q, title: q.title || '(문항을 적어 주세요)', limit: q.limit, get: () => q.text, set: (v) => { q.text = v; } })) : PARTS.map((p) => ({ p, title: p.title, share: Math.round((typeNow().total * p.share) / 10) * 10, get: () => D.text[p.id] || '', set: (v) => { D.text[p.id] = v; } })));
const whole = () => items().map((x) => x.get()).join('');

function drawStart() {
  $('#start').hidden = !!store; $('#work').hidden = !store; $('#end').hidden = $('#bar').hidden = !store || !D.type;
}
$('#mine').onclick = () => { if (!mine) return say('이 브라우저는 저장을 막아 두었어요. 다른 브라우저로 열어 주세요.'); store = mine; begin(); };
$('#shared').onclick = () => { if (!shared) return say('이 브라우저는 저장을 막아 두었어요. 다른 브라우저로 열어 주세요.'); store = shared; begin(); };
function begin() { say(); keep(true); draw(); $('#types').scrollIntoView({ block: 'center' }); }

function draw() {
  drawStart(); if (!store) return;
  $('#where').textContent = store === mine ? '이 기기에 저장하고 있어요.' : '이 창을 닫으면 글이 사라져요. 끝내기 전에 파일로 저장해요.';
  $('#types').replaceChildren(...TYPES.map((t) => el('button', { type: 'button', class: 'pick', 'aria-pressed': String(D.type === t.id), onclick: () => { D.type = t.id; if (t.id === 'own' && !D.own.length) D.own.push({ id: 'own0', title: '', limit: 500, text: '' }); keep(true); draw(); } }, el('b', {}, t.name), el('small', {}, t.note))));
  $('#parts').replaceChildren(); if (!D.type) return;
  if (isOwn()) { $('#parts').append(...items().map((x, i) => part(x, i)), D.own.length < 6 ? btn('문항 더하기', () => { D.own.push({ id: `own${D.own.length}`, title: '', limit: 500, text: '' }); keep(true); draw(); }) : ''); }
  else { let i = 0; for (const a of ASKS) $('#parts').append(el('div', { class: 'ask' }, el('h2', {}, a.title), el('p', {}, a.text)), ...items().filter((x) => x.p.ask === a.id).map((x) => part(x, i++))); }
  meter(); view(); checks();
}
function checks() {
  $('#checks').replaceChildren(...CHECKS.map((t, i) => el('label', {}, el('input', { type: 'checkbox', checked: D.done.includes(i), onchange: (e) => { D.done = e.target.checked ? [...D.done, i] : D.done.filter((n) => n !== i); keep(true); count(); } }), t)));
  const count = () => { $('#checked').textContent = `${CHECKS.length}개 가운데 ${D.done.length}개를 확인했어요.`; };
  count();
}
const tips = (p) => el('details', { class: 'tips' }, el('summary', {}, '작성 요령 보기'), [['무엇을 쓸까', p.what], ['스스로 묻기', p.think], ['피할 표현', p.avoid]].map(([h, list]) => el('div', {}, el('h4', {}, h), el('ul', {}, list.map((t) => el('li', {}, t))))));
function find(text) {
  const out = new Map();
  for (const r of RULES) for (const m of text.matchAll(r.re)) { const word = m[0].replace(/^[^가-힣A-Za-z0-9]+/, '').trim(); if (r.skip?.test(word)) continue; const k = `${r.level}|${r.why}`; if (!out.has(k)) out.set(k, { ...r, words: new Set() }); out.get(k).words.add(word.slice(0, 30)); }
  return [...out.values()].sort((a, b) => Object.keys(LEVELS).indexOf(a.level) - Object.keys(LEVELS).indexOf(b.level));
}
// 글감 모으기: 질문에 낱말이나 짧은 말로 답해 두는 곳. 글자 수와 완성본에는 들어가지 않습니다
const memo = (p, i) => el('details', { class: 'memo', open: !!D.memo[p.id] }, el('summary', {}, '글감 먼저 모으기'), el('label', { htmlFor: `m${i}` }, `${p.think.join(' ')} 떠오르는 낱말만 적어도 돼요.`),
  el('textarea', { id: `m${i}`, rows: 3, maxLength: 2000, value: D.memo[p.id] || '', oninput: (e) => { D.memo[p.id] = e.target.value; keep(); } }), el('small', {}, '글자 수와 완성본에는 들어가지 않아요.'));
const longOnes = (t) => (t.match(/[^.!?\n]+[.!?]*/g) || []).filter((s) => tight(s) > LONG);
function part(x, i) {
  const size = el('p', { class: 'size' }), warn = el('ul', { class: 'warn', 'aria-live': 'polite' }), id = `t${i}`;
  const area = el('textarea', { id, value: x.get(), maxLength: MAX, rows: 8, spellcheck: true, placeholder: '짧게라도 먼저 써 봐요. 고치는 건 나중에 해도 돼요.' });
  function check() {
    const t = area.value, n = tight(t), top = x.limit ?? x.share, over = n - top, hard = x.limit != null;
    size.replaceChildren(el('b', { class: top && over > 0 ? (hard ? 'over' : 'long') : '' }, `공백 제외 ${num(n)}자`), ` · 공백 포함 ${num(all(t))}자 · `, !top ? '글자 수를 넣어 주세요' : over > 0 ? (hard ? `제한 ${num(top)}자를 ${num(over)}자 넘었어요` : `권장 ${num(top)}자보다 ${num(over)}자 많아요`) : `${hard ? '제한' : '권장'} ${num(top)}자`);
    const long = longOnes(t);
    warn.replaceChildren(...find(t).map((r) => el('li', { class: r.level }, el('b', {}, LEVELS[r.level]), ` ${[...r.words].slice(0, 5).map((w) => `'${w}'`).join(', ')} : ${r.why}`)), ...(long.length ? [el('li', { class: 'look' }, el('b', {}, '긴 문장이 있어요'), ` '${long[0].trim().slice(0, 18)}…' : 두 문장으로 나누면 읽기 쉬워요.`)] : []));
  }
  area.oninput = () => { x.set(area.value); check(); meter(); view(); keep(); };
  const card = el('section', { class: 'step' }, el('h3', {}, el('span', {}, String(i + 1)), el('label', { htmlFor: id }, x.title)),
    x.q ? el('div', { class: 'own' }, el('label', {}, '문항', el('input', { type: 'text', value: x.q.title, maxLength: 200, placeholder: '요강에 적힌 문항을 옮겨 적어요', oninput: (e) => { x.q.title = e.target.value; card.querySelector('h3 label').textContent = x.q.title || '(문항을 적어 주세요)'; view(); keep(); } })),
      el('label', {}, '제한 글자 수(공백 제외)', el('input', { type: 'number', min: 0, max: 5000, value: x.q.limit, oninput: (e) => { x.q.limit = x.limit = Math.min(5000, Math.max(0, Math.round(+e.target.value) || 0)); check(); meter(); keep(); } })),
      btn('문항 빼기', () => { if (!x.q.text || confirm('이 문항에 쓴 글도 함께 지워져요. 뺄까요?')) { D.own.splice(i, 1); D.own.forEach((q, n) => { q.id = `own${n}`; }); keep(true); draw(); } }, 'btn small')) : [tips(x.p), memo(x.p, i)],
    area, size, warn);
  check(); return card;
}
function meter() {
  const n = tight(whole()), top = isOwn() ? D.own.reduce((s, q) => s + q.limit, 0) : typeNow().total, over = n - top;
  $('#sum').textContent = `공백 제외 ${num(n)} / ${num(top)}자`; $('#sum').className = over > 0 ? 'over' : '';
  $('#fill').style.width = `${Math.min(100, top ? (n / top) * 100 : 0)}%`; $('#fill').className = over > 0 ? 'over' : '';
  $('#left').textContent = over > 0 ? `${num(over)}자를 줄여야 해요` : `${num(-over)}자 더 쓸 수 있어요`;
}

// ---------- 완성본 ----------
const chunks = () => (isOwn() ? D.own.map((q) => [q.title || '문항', q.text.trim()]) : ASKS.map((a) => [a.title, PARTS.filter((p) => p.ask === a.id).map((p) => (D.text[p.id] || '').trim()).filter(Boolean).join('\n\n')]));
function view() {
  $('#paper').replaceChildren(el('h2', {}, '자기소개서 연습'), el('p', { class: 'meta' }, `${typeNow().name} · 공백 제외 ${num(tight(whole()))}자`), ...chunks().map(([h, t]) => el('section', {}, el('h3', {}, h), el('p', {}, t || '(아직 쓰지 않았어요)'))));
}
$('#copy').onclick = async (e) => {
  const text = chunks().map(([h, t]) => `[${h}]\n${t}`).join('\n\n'), b = e.currentTarget;
  try { await navigator.clipboard.writeText(text); } catch { const t = el('textarea', { value: text }); document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) return say('복사하지 못했어요. 완성본을 끌어서 고른 뒤 복사해 주세요.'); }
  b.textContent = '복사했어요'; setTimeout(() => { b.textContent = '전체 복사'; }, 1500);
};
$('#print').onclick = () => window.print();
$('#save').onclick = () => {
  const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: KEY, ...D }, null, 1)], { type: 'application/json' })), download: `자기소개서 연습 ${new Date().toLocaleDateString('sv-SE')}.json` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
for (const f of document.querySelectorAll('.load')) f.onchange = async (e) => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  try {
    if (file.size > 300000) throw 0; const d = JSON.parse(await file.text()); if (d.app !== KEY) throw 0;
    if (store && D.type && whole().trim() && !confirm('지금 쓰던 글이 불러온 글로 바뀌어요. 불러올까요?')) return;
    D = clean(d); if (store) { keep(true); draw(); say('불러왔어요.', true); } else say('불러왔어요. 어떤 기기인지 골라 주세요.', true);
  } catch { say('이 페이지에서 저장한 파일이 아니에요.'); }
};
$('#erase').onclick = () => {
  if (!confirm('이 기기에 있는 내 글을 모두 지울까요? 되돌릴 수 없어요.')) return;
  clearTimeout(timer); for (const b of [mine, shared]) try { b?.removeItem(KEY); } catch { /* 막힌 저장소 */ }
  D = fresh(); store = null; $('#parts').replaceChildren(); $('#paper').replaceChildren(); $('#saved').textContent = ''; draw(); say('내 글을 모두 지웠어요.', true); scrollTo({ top: 0 });
};
$('#basis').textContent = `기준: ${BASIS}`;
draw();
