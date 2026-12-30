// 학생 의견에서 개인정보를 가리고 비슷한 것끼리 묶습니다. 더불어숲 '설문 결과 정리'(static/survey.js)와 같은 규칙입니다.
const MASK = '○○○';
const tidy = (s) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const squeeze = (s) => tidy(s).replace(/\s/g, '');
const MAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, PHONE = /(?<!\d)0\d{1,2}[-.\s]?\d{3,4}[-.\s]?\d{4}(?!\d)/g, NUMBER = /(?<!\d)(?:[1-3]\d{4}|[1-3][1-9](?:0[1-9]|[1-4]\d))(?!\d|\s*(?:년|원|명|점|개|시|분|번째))/g, SEAT = /[1-3]\s*학년\s*\d{1,2}\s*반\s*\d{1,2}\s*번|\d{1,2}\s*반\s*\d{1,2}\s*번/g;
let names = new Set(); const words = [];
export function setNames(list) { names = new Set(list.flatMap((v) => [tidy(v), squeeze(v)]).filter((n) => n.length >= 2)); }
const plain = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function mask(s) {
  let out = tidy(s).replace(MAIL, MASK).replace(PHONE, MASK).replace(SEAT, MASK).replace(NUMBER, MASK);
  for (const w of [...words].sort((a, b) => b.length - a.length)) out = out.replace(new RegExp(plain(w), 'g'), MASK);
  for (const n of names) {
    out = out.replace(new RegExp(plain(n), 'g'), MASK);
    // 성을 뺀 이름은 흔한 낱말일 수 있어, 사람을 부르는 말이 이어질 때만 가립니다
    if (n.length === 3) out = out.replace(new RegExp(`(?<![가-힣])${plain(n.slice(1))}(?=이가|이랑|이는|이와|이도|이하고|이의|이한테|야(?![가-힣])| ?(?:언니|친구|학생|선배|쌤|선생님))`, 'g'), MASK);
  }
  return out;
}
const THEMES = [
  ['특별한 의견 없음', /^(?:[-.xX~ㅡㅇ\s]*|(?:딱히|특별히|별로|아직)?\s*(?:없음|없어요?|없습니다|없다|없었음|없었습니다|없었어요|모름|모르겠\S*|무|네|넵|예)[.!~ ]*)$/],
  ['시간을 바꾸면 좋겠음', /시간.{0,12}(짧|부족|길|늘|줄|모자|아쉬|촉박|더)|(짧|부족|촉박).{0,8}시간|짧아서|짧았/],
  ['더 하고 싶고 다시 하고 싶음', /(또|다시|다음에도|한 ?번 더|앞으로도).{0,14}(하고|했으면|하면|싶|열|참여|좋겠)|자주.{0,8}(하|했|있)|더 (많|다양|하고)|늘려|늘었으면/],
  ['장소와 환경이 불편함', /(교실|강당|장소|자리|공간|의자|마이크|소리|화면).{0,14}(좁|덥|춥|더웠|추웠|불편|안 ?들|안 ?보|작)|시끄|소음|더웠|추웠/],
  ['지루하거나 아쉬웠음', /지루|졸렸|졸려|재미.{0,3}(없|않)|노잼|별로|아쉬|아쉽|실망|좋지 ?않|안 ?좋|불만/],
  ['어려웠음', /어려웠|어려워|어렵|힘들|복잡|이해.{0,5}(안|못|않)/],
  ['설명이 친절하고 알기 쉬웠음', /(설명|강사|선생님|강의|쌤).{0,16}(친절|쉽|자세|잘|재미|재밌|좋)|친절/],
  ['유익하고 도움이 되었음', /유익|도움|유용|배울|배웠|배운|알게|알 수|알았|깨달/],
  ['직접 해 보아 좋았음', /(직접|체험|실습|만들).{0,16}(좋|재미|재밌|즐|신기|수 있)/],
  ['재미있고 즐거웠음', /재미|재밌|잼|즐거|즐겁|신나|신났|흥미|신기/],
  ['고맙다는 인사', /감사|고맙|고마/],
  ['좋았고 만족함', /좋|최고|만족|굿|훌륭|완벽/],
];
const STOP = new Set('그리고 그래서 하지만 그런데 너무 정말 진짜 매우 아주 조금 많이 더욱 가장 제일 있는 있어 있다 있었 하는 하고 해서 했다 했습니다 합니다 되었 되는 같다 같습 같아 같은 이런 저런 그런 이번 오늘 우리 저는 나는 제가 내가 것이 것을 수가 것 수 때 좀 잘 또 더 및 등'.split(' '));
const stem = (w) => { const s = w.replace(/(에서는|에게서|으로는|이라는|에서|에게|으로|이랑|하고|까지|부터|처럼|보다|이나|라는|들이|들을|들은|이|가|을|를|은|는|의|에|도|로|와|과|랑|만|나)$/, ''); return s.length >= 2 ? s : w; };
const tokens = (s) => new Set((s.match(/[가-힣]{2,}|[A-Za-z]{2,}/g) || []).map(stem).filter((w) => w.length >= 2 && !STOP.has(w) && !/(니다|어요|아요|했다|었다|았다|네요|세요|해요|습니|있다|같음|하는|했던)$/.test(w)));
let nextId = 1;
function group(values) {
  const seen = new Map();
  for (const v of values) { const k = squeeze(v).replace(/[.!~?]+$/, '').toLowerCase(); if (seen.has(k)) seen.get(k).n++; else seen.set(k, { raw: v, n: 1, g: 0 }); }
  const answers = [...seen.values()], groups = [], put = (name, list) => { const g = { id: nextId++, name }; groups.push(g); for (const a of list) a.g = g.id; };
  for (const [name, re] of THEMES) { const hit = answers.filter((a) => !a.g && re.test(tidy(a.raw))); if (hit.length) put(name, hit); }
  // 남은 것은 두 번 이상 나온 낱말로 묶습니다
  for (;;) {
    const left = answers.filter((a) => !a.g), freq = new Map();
    for (const a of left) for (const w of tokens(tidy(a.raw))) freq.set(w, (freq.get(w) || 0) + a.n);
    const best = [...freq].filter(([w, c]) => c >= 2 && left.filter((a) => tokens(tidy(a.raw)).has(w)).length >= 2).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)[0];
    if (!best) break;
    put(`'${best[0]}'에 관한 의견`, left.filter((a) => tokens(tidy(a.raw)).has(best[0])));
  }
  const rest = answers.filter((a) => !a.g); if (rest.length) put('그 밖의 의견', rest);
  return { answers, groups };
}
// 의견들 → [{ name, n, list: [{ raw, n }] }]. 많은 묶음부터, '그 밖의 의견'과 '특별한 의견 없음'은 뒤로
export function bundle(values) {
  const { answers, groups } = group(values), last = (g) => /^(그 밖의|특별한 의견)/.test(g.name);
  return groups.map((g) => { const list = answers.filter((a) => a.g === g.id).sort((a, b) => b.n - a.n || a.raw.localeCompare(b.raw, 'ko')); return { name: mask(g.name), n: list.reduce((s, a) => s + a.n, 0), list }; }).filter((g) => g.n).sort((a, b) => last(a) - last(b) || b.n - a.n);
}
