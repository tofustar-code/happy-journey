// 학번을 고르는 새 설문(진로검사, 진로활동)의 응답을 읽기 쉽게 접습니다. 파일을 고치지 않고 이 창에서만 바꿔 읽습니다.
// 구글 설문은 학년과 활동마다 쪽이 달라 '활동 이름(1학년)', '참여한 프로그램(찾아가는 진로교육)'처럼 열이 나뉩니다. 이것을 한 열로 모읍니다.
import { BACK, FRONT, TESTS, sortOf } from './bank.js?v=20261230g';

const tidy = (s) => String(s ?? '').replace(/\s/g, '');
export function fold(sheet) {
  for (let y = 1; y <= Math.min(10, sheet.rows); y++) {
    const heads = Array.from({ length: sheet.cols }, (_, i) => [i + 1, tidy(sheet.top(i + 1, y))]), at = (t) => heads.find(([, h]) => h === tidy(t))?.[0], front = at(FRONT), back = at(BACK);
    if (!front || !back) continue;
    const inside = (re) => heads.map(([c, h]) => [c, re.exec(h)?.[1]]).filter(([, k]) => k), acts = inside(/^활동이름\(([1-3])학년\)$/), progs = inside(/^참여한프로그램\((.+)\)$/);
    const get = (c, r) => (c ? sheet.text(c, r).trim() : ''), first = (list, r) => list.map(([c]) => get(c, r)).find(Boolean) || '';
    const lead = (r) => /^[1-3][1-9]/.exec(get(front, r))?.[0] || '', num = (r) => /^\d{1,2}/.exec(get(back, r))?.[0].padStart(2, '0') || '';
    const no = (r) => (lead(r) && num(r) ? lead(r) + num(r) : ''), activity = (r) => get(acts.find(([, g]) => g === lead(r)[0])?.[0], r) || first(acts, r);
    const program = (r) => get(progs.find(([, a]) => a === tidy(activity(r)))?.[0], r) || first(progs, r);
    const made = [['학번(네 자리)', no]];
    if (acts.length) made.push(['어떤 활동을 했나요?', (r) => sortOf(activity(r), program(r))], ['활동 이름', activity], ['참여한 프로그램', program]);
    else if (heads.some(([, h]) => /결과에서높게/.test(h))) made.push(['검사 이름', (r) => TESTS[lead(r)[0]] || '']);
    const gone = new Set([front, back, ...acts.map(([c]) => c), ...progs.map(([c]) => c)]), rest = heads.map(([c]) => c).filter((c) => !gone.has(c)), n = made.length;
    const text = (c, r) => (c > n ? sheet.text(rest[c - n - 1], r) : r === y ? made[c - 1][0] : r > y ? made[c - 1][1](r) : '');
    return { name: sheet.name, rows: sheet.rows, cols: n + rest.length, text, top: (c, r) => (c > n ? sheet.top(rest[c - n - 1], r) : text(c, r)) };
  }
  return sheet;
}
