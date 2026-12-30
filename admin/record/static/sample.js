// 연습용 응답. 이름과 내용은 모두 지어냈습니다. 실제 학생의 응답을 넣지 않습니다.
import { SURVEYS } from './bank.js?v=20261230g';
import { formOf } from './form.js?v=20261230g';
const rows = {
  lesson: [
    ['1101', '가온', '진로와 직업', '직업인 노래 만들기', '결과물을 만듦, 발표함', '방송작가', '방송작가의 하루 노래', '여러 번 고쳐 봄', '일하는 까닭과 직업의 가치', '작품이나 글로 표현하기', '노랫말을 세 번 고쳤다.'],
    ['1102', '나래', '진로와 직업', '직업 세계의 변화', '자료를 찾아 정리함', '반려로봇', '', '친구와 의논함', '직업 세계가 변하는 모습', '관련 직업 찾아보기', ''],
    ['1103', '다온', '진로와 직업', '나와 우리 이해하기', '모둠에서 의견을 냄', '칭찬', '', '선생님께 여쭤봄', '서로 다른 생각을 존중하는 태도', '생활에서 실천하기', ''],
  ],
  club: [
    ['1101', '가온', '진로독서반', '독서 토론', '모둠을 이끎', '책을 읽고 생각을 정리함, 친구들과 의견을 나눔', '어린 왕자', '의견 나누기', '의견을 모으는 힘', '새로운 책 읽기', '사회자를 맡아 의견을 모으는 일이 어려웠다.'],
    ['1102', '나래', '드림낙서', '작품 만들기', '만들기를 맡음', '작품을 만듦', '꿈 포스터', '새로운 방법 찾기', '생각을 표현하는 힘', '새로운 작품 만들기', ''],
  ],
};
// 진로활동은 고른 활동에 따라 답하는 문항이 달라서 문항 id로 적습니다
const people = ['가온', '나래', '다온', '라온', '마루', '바다', '사랑', '아름', '자람', '차온', '하람', '한별'], star = (i, k) => 5 - ((i * k) % 7 > 4 ? 2 : (i + k) % 3 ? 0 : 1);
const PLAN = ['관심 직업을 더 알아보기', '여러 분야를 경험하기', '필요한 과목을 열심히 공부하기'], LEARN = ['미래 사회와 직업의 변화', '필요한 능력과 태도', '직업인이 실제로 하는 일'];
const BEST = ['3D 푸드 프린터로 과자를 직접 만든 것이 좋았다.', '드론을 직접 날려 보아서 재미있었다.', '강사님이 친절하게 설명해 주셔서 좋았다.', '나래와 함께 활동해서 즐거웠다.'];
const dream = people.map((name, i) => ({ no: `1${1 + (i > 6)}${String(i + 1).padStart(2, '0')}`, name, activity: '꿈디딤진로융합활동', program: i % 2 ? '미래이동 현실이 되다' : '농업에 미래를 곱하다', part: i % 2 ? '코드론' : '푸드테크', driver: star(i, 1), bus: star(i, 2), place: star(i, 3), menu: star(i, 4), edu: star(i, 5), did: '직접 체험하거나 실습함, 친구들과 생각을 나눔', learned: LEARN[i % 3], word: i % 4 ? '도전' : '', plan: PLAN[i % 3], me: star(i, 2), good: star(i, 1), dream: star(i, 3), teacher: star(i, 1), best: BEST[i % 4], body: '농업에도 로봇과 데이터를 쓴다는 것을 새로 알게 되었다. 기술이 여러 직업을 바꾼다고 느꼈다. 직접 만들어 본 장면이 가장 인상 깊었다.', wish: i % 3 ? '' : i % 2 ? '없음' : '시간이 더 길었으면 좋겠다.', sure: '예' }));
const same = { did: '강의를 듣고 내용을 정리함, 궁금한 점을 질문함', learned: '필요한 능력과 태도', word: '협상', plan: '필요한 과목을 열심히 공부하기', me: 5, good: 4, dream: 4, teacher: 5, best: '궁금한 것을 직접 물어볼 수 있어서 좋았다.', body: '그 일을 하려면 말하기보다 듣는 태도가 먼저라는 것을 새로 알게 되었다. 준비하는 과정이 길다는 이야기가 가장 인상 깊었다.', wish: '', sure: '예' };
const career = [...dream, { ...same, no: '1101', name: '가온', activity: '찾아가는 진로교육', program: '직업인 초청 강연', topic: '외교관' }, { ...same, no: '1102', name: '나래', activity: '진로정보탐색활동', program: '드림어필', topic: '방송작가' }, { ...same, no: '2305', name: '새봄', activity: '찾아가는 진로교육', program: '직업인 체험', job: '바리스타' }, { ...same, no: '3702', name: '윤슬', activity: '진로연계교육', program: '고교학점제 캠프', campTopic: '간호학, 디자인', self: 4, info: 5, school: 4 }];
const test = [
  { no: '1101', name: '가온', high: '언어영역, 창의성영역', self: '새롭게 표현하기를 좋아함', match: '평소 생각과 비슷했음', job: '방송작가', why: '내가 좋아하는 일이라서', plan: '책이나 자료 찾아보기', scene: '글쓰기가 높게 나와서 반가웠다.' },
  { no: '2305', name: '새봄', high: '공간시각영역', self: '손으로 만들고 몸을 움직이기를 좋아함', match: '몰랐던 모습을 새로 알게 됨', job: '제품디자이너, 건축가', why: '잘할 수 있을 것 같아서', plan: '체험활동에 참여하기' },
  { no: '3702', name: '윤슬', high: '사회성과 진취성', self: '사람을 돕고 함께하기를 좋아함', match: '생각과 다른 부분이 있었음', plan: '강점을 더 키우기', scene: '결과가 예상과 달라 신기했다.' },
];
// 구글 설문이 내려받아 주는 모양 그대로: 학년과 활동마다 열이 따로 있고, 지나가지 않은 쪽의 칸은 비어 있습니다
function sheetOf(kind, people) {
  const f = formOf(kind), items = [...f.items, ...(f.pages || []).flatMap((p) => p.items)];
  const cell = (q, r) => (q.id === 'front' ? f.items[0].options.find((o) => o.startsWith(r.no.slice(0, 2))) : q.id === 'back' ? r.no.slice(2) : q.grade ? (+r.no[0] === q.grade ? r.activity : '') : q.act ? (r.activity === q.act ? r.program : '') : r[q.id] ?? '');
  return [items.map((q) => q.title), ...people.map((r) => items.map((q) => cell(q, r)))];
}
const plain = (kind) => [SURVEYS[kind].items.filter((q) => !q.old).map((q) => q.title), ...rows[kind]];
// 구글 설문처럼 설문마다 시트 하나
// 희망 직업: 같은 학생이 학기마다 내고, 한 학생은 1학기에 두 번 냅니다
const jobs = [['1101', '가온', '1학기', '간호사'], ['1101', '가온', '2학기', '수의사'], ['1102', '나래', '1학기', '유튜버'], ['1102', '나래', '1학기', '소방대원'], ['2305', '새봄', '1학기', '건축가'], ['2305', '새봄', '2학기', '진로탐색 중임.'], ['3702', '윤슬', '1학기', '삼성 직원'], ['3702', '윤슬', '2학기', '사회복지사']];
const jobSheet = (f) => [f.items.map((q) => q.title), ...jobs.map(([no, name, term, job]) => [f.items[0].options.find((o) => o.startsWith(no.slice(0, 2))), no.slice(2), name, term, job])];
export const SAMPLE = [['job', jobSheet(formOf('job'))], ['test', sheetOf('test', test)], ['career', sheetOf('career', career)], ['lesson', plain('lesson')], ['club', plain('club')]].map(([k, list]) => ({ name: SURVEYS[k]?.name || '희망직업', rows: list.map((r, i) => [i ? `2026-09-18 10:${9 + i}` : '타임스탬프', ...r]) }));
