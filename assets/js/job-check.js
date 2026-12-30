// 희망 직업 검토: 정해 둔 말과 목록으로만 살펴봅니다. 학생 화면(survey/job.html)과 관리자 설문조사 탭이 함께 씁니다.
// 결과 state - fix: 고친 뒤 제출, look: 제안만 하고 그대로 낼 수 있음, ok: 괜찮음. picks: 바꿔 쓸 직업명
import { JOBS } from './job-list.js?v=20261230g';

// 정하지 못했을 때 쓰는 말 두 가지: 2026학년도 학교생활기록부 지침 진로활동 가항의 예시 그대로입니다
export const OPEN = '진로탐색 중임.', NONE = '현재 진로희망 없음.', SPOT = '직업명'; // SPOT: 설문지의 미리 채우는 주소에서 직업명이 들어갈 자리
const tidy = (s) => String(s ?? '').normalize('NFC').replace(/\s/g, '');
// 회사, 서비스, 학교의 이름. 직업명에 흔히 섞여 나오는 것만 둡니다
const BRAND = /유튜[브버]|유투[브버]|틱톡|인스타|트위치|아프리카티비|네이버|카카오|구글|애플직원|삼성|엘지|현대자동차|현대차|하이브|SM엔터|JYP|YG|넥슨|쿠팡|스타벅스|맥도날드|올리브영|[가-힣]{2,}대학교(?!수)|서울대|연세대|고려대|카이스트/i;
const JOKE = /백수|건물주|부자|재벌|한량|놀고먹|돈많|아무거나|외계인|ㅋ|ㅎㅎ/;
const UNSURE = /^(?:현재)?(?:진로|진로희망|희망직업|희망)?(?:탐색중(?:임|입니다|이에요)?|미정|미결정|모름|몰라요?|모르겠(?:음|어요|습니다)|없음|없어요|아직(?:없음|없어요|모름|몰라요|못정함)?|고민중(?:임|이에요)?)[.]?$/;
// 흔히 쓰는 말과 바꿔 쓸 말. 커리어넷 목록이 있으면 목록에 있는 이름만 권합니다
const SWAP = { 유튜버:['개인미디어 콘텐츠제작자(크리에이터)'], 유투버:['개인미디어 콘텐츠제작자(크리에이터)'], 크리에이터:['개인미디어 콘텐츠제작자(크리에이터)'], 틱톡커:['개인미디어 콘텐츠제작자(크리에이터)'], 인플루언서:['개인미디어 콘텐츠제작자(크리에이터)'], 스트리머:['개인미디어 콘텐츠제작자(크리에이터)'], 소방대원:['소방관'], 경찰:['경찰관'], 요리사:['조리사 및 주방장'], 셰프:['조리사 및 주방장'], 쉐프:['조리사 및 주방장'], 승무원:['비행기승무원'], 스튜어디스:['비행기승무원'], 파일럿:['비행기조종사'], 프로그래머:['시스템소프트웨어개발자', '모바일앱개발자'], 개발자:['시스템소프트웨어개발자', '모바일앱개발자'], 선생님:['초등학교교사', '인문계중등학교교사', '자연계중등학교교사'], 교사:['초등학교교사', '인문계중등학교교사', '자연계중등학교교사'], 중학교교사:['인문계중등학교교사', '자연계중등학교교사'], 고등학교교사:['인문계중등학교교사', '자연계중등학교교사'], 교수:['인문사회계열교수', '이공학계열교수'], 대학교수:['인문사회계열교수', '이공학계열교수'], 의사:['일반의사', '전문의사'], 건축가:['건축사'], 헤어디자이너:['미용사'], 배우:['연기자'], 아이돌:['가수'], 연예인:['가수', '연기자'], 공무원:['일반공무원'], 군인:['직업군인'], PD:['방송연출가'], CEO:['기업고위임원'], 은행원:['은행출납사무원'], 게임개발자:['비디오게임디자이너', '게임기획자'], 심리상담사:['상담전문가', '임상심리사'], 상담사:['상담전문가'], 프로파일러:['범죄심리분석관(프로파일러)'], 축구선수:['운동선수'], 야구선수:['운동선수'], 디자이너:['시각디자이너', '제품디자이너', '패션디자이너'], 과학자:['자연과학연구원'], 훈련사:['반려동물 훈련·상담사'], 강아지훈련사:['반려동물 훈련·상담사'] };
const SHORT = { AI: '인공지능', IT: '정보기술', SW: '소프트웨어', VR: '가상현실', TV: '방송' };

const pairs = (s) => Array.from({ length: Math.max(1, s.length - 1) }, (_, i) => s.slice(i, i + 2));
function near(word, jobs) {
  const w = tidy(word).replace(/(?:선생님|님|전문가)$/, '') || tidy(word), mine = pairs(w);
  return jobs.map((j) => { const t = tidy(j), p = pairs(t), hit = mine.filter((x) => p.includes(x)).length; return [j, (2 * hit) / (mine.length + p.length) + (w.length > 1 && (t.includes(w) || w.includes(t)) ? 0.4 : 0)]; })
    .filter(([, n]) => n >= 0.5).sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).slice(0, 3).map(([j]) => j);
}
// '약사 및 한약사', '학예사(큐레이터)'처럼 직업명이 둘 들어 있으면 하나만 써도 같은 이름으로 봅니다
const partsOf = (j) => (/ 및 |[(,·ㆍ]/.test(j) ? j.split(/ 및 |[(),·ㆍ]/).map(tidy).filter((x) => x.length > 1 && !/^(?:연구원|기술자|개발자)$/.test(x) && /[사가자원관서터러저트]$/.test(x)) : []);
export function review(given, jobs = JOBS) {
  const text = String(given ?? '').normalize('NFC').trim(), key = tidy(text), same = jobs.find((j) => tidy(j) === key), part = !same && jobs.find((j) => partsOf(j).includes(key));
  const swap = (k) => { const list = SWAP[k] || SWAP[k.toUpperCase()] || []; return jobs.length ? list.filter((x) => jobs.includes(x)) : list; };
  const out = (state, why, picks = []) => ({ state, why, picks: [...new Set(picks)].filter((p) => p && tidy(p) !== key) });
  if (!key) return out('fix', '희망 직업을 써 주세요.');
  const open = [OPEN, NONE].find((x) => tidy(x) === key || tidy(x) === `${key}.`);
  if (open) return { ...out('ok', '제출할 수 있어요. 희망 직업이 생기면 다음 학기에 새로 써요.'), text: open };
  if (UNSURE.test(key)) return out('fix', `아직 정하지 못했다면 '${OPEN}'이나 '${NONE}'으로 써요.`, [OPEN, NONE]);
  if (JOKE.test(key)) return out('fix', `직업명이 아니에요. 직업명을 쓰거나 '${OPEN}'을 골라요.`, [OPEN]);
  if (BRAND.test(key)) return out('fix', '회사, 학교, 서비스의 이름은 학교생활기록부에 쓸 수 없어요. 하는 일이 드러나는 직업명으로 고쳐요.', [...swap(key), ...swap(BRAND.exec(key)[0])]);
  if (same) return { ...out('ok', '커리어넷 직업정보에 있는 직업명이에요. 제출할 수 있어요.'), text: same };
  if (part) return out('ok', `커리어넷 직업정보의 '${part}'에 들어 있는 직업명이에요. 제출할 수 있어요.`);
  if (/[,，/·&+;\n]|또는|혹은/.test(text)) return out('fix', '가장 희망하는 직업 하나만 써요.', text.split(/[,，/·&+;\n]|또는|혹은/).map((x) => x.trim()).filter((x) => x && x.length <= 20 && review(x, jobs).state !== 'fix'));
  const want = /^(.*?)(?:이|가)?\s*(?:되고|하고|되기|될래|할래|되는\s*것|입니다|이에요|예요|이다)/.exec(text);
  if (want || /(?:싶|어요|아요|습니다|세요)|(?:하기|하는것|되기)$/.test(key)) return out('fix', '문장 말고 직업명만 써요.', want && want[1].trim().length > 1 && want[1].trim().length <= 20 ? [want[1].replace(/^(?:저는|나는|제 꿈은|꿈은)\s*/, '').trim()] : []);
  if (/[^가-힣0-9A-Za-z()\s]/.test(text)) return out('fix', '특수문자, 이모티콘, 낱자는 빼고 직업명만 써요.', [text.replace(/[^가-힣0-9A-Za-z()\s]/g, '').trim()].filter((x) => /[가-힣]{2}/.test(x)));
  if (/^[0-9()]+$/.test(key) || key.length < 2) return out('fix', '직업명을 끝까지 써 주세요.');
  if (key.length > 20) return out('fix', '너무 길어요. 직업명만 짧게 써요.');
  if (/[A-Za-z]/.test(text)) {
    const plain = text.replace(/[A-Za-z]+/g, (x) => SHORT[x.toUpperCase()] || x), picks = [...swap(key), ...(/[A-Za-z]/.test(plain) ? [] : [plain])];
    return picks.length ? out('look', '영문보다 한글 직업명이 좋아요. 이렇게 써 보는 건 어때요?', picks) : out('fix', '영문 말고 한글 직업명으로 써요.');
  }
  const picks = [...swap(key), ...near(text, jobs)].slice(0, 3);
  if (!jobs.length) return out('look', '학교생활기록부에 쓰기 어려운 말은 찾지 못했어요. 커리어넷 직업정보에 같은 이름이 있는지 한 번 확인하고 제출해요.', picks);
  return picks.length ? out('look', '커리어넷 직업정보에는 비슷한 이름이 있어요. 맞는 것을 누르면 바뀌어요.', picks) : out('look', '커리어넷 직업정보에서 찾지 못했어요. 다른 이름으로 나오는지 한 번 더 찾아봐요. 맞다면 그대로 내도 돼요.');
}
// 설문지 주소의 '직업명' 자리를 학생이 쓴 말로 바꿉니다. 학번과 이름은 주소에 넣지 않습니다. 자리가 없으면 filled가 거짓입니다
export function formLink(url, job) {
  let u; try { u = new URL(url); } catch { return null; }
  if (u.protocol !== 'https:') return null;
  const spot = [...u.searchParams].find(([k, v]) => /^entry\.\d+$/.test(k) && tidy(v) === SPOT); if (!spot) return { href: u.href, filled: false };
  const rest = [...u.searchParams].map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(k === spot[0] ? job : v)}`).join('&');
  return { href: `${u.origin}${u.pathname}?${rest}`, filled: true };
}
