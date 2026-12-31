// 설문지를 만들고 고치는 구글 Apps Script 코드를 만듭니다. 문항은 bank.js에서 가져옵니다.
import { SPOT } from '../../../assets/js/job-check.js?v=20261231a';
import { ACTS, BACK, CLASSES, FRONT, PROGRAMS, SEATS, SURVEYS, TESTS } from './bank.js?v=20261231a';
export const optionsOf = (survey, q) => q.options || (survey.bank[q.id] ? Object.keys(survey.bank[q.id]) : null);
const NO = SURVEYS.lesson.items[0], RULE = `^${NO.pattern}$`, WRONG = '네 자리 숫자로 적어 주세요. 예: 1학년 8반 29번은 1829', two = (n) => String(n).padStart(2, '0');
const DREAM = '꿈디딤진로융합활동', VISIT = '찾아가는 진로교육', INFO = '진로정보탐색활동', LINK = '진로연계교육', PAGE = { [INFO]: 'info', [DREAM]: 'dream', [VISIT]: 'visit', [LINK]: 'link' };
// 설문지 하나의 문항과 쪽. jump: 고른 답에 따라 갈 쪽, go: 그 쪽을 마치고 갈 쪽(없으면 바로 다음 쪽)
// 구글 설문은 손으로 적은 숫자를 보고 쪽을 바꾸지 못해서, 학번을 펼침 목록 두 개로 고릅니다
const grades = [1, 2, 3], fronts = grades.flatMap((g) => Array.from({ length: CLASSES }, (_, i) => [`${g}${i + 1} (${g}학년 ${i + 1}반)`, `g${g}`]));
// mark: 학생이 고르는 화면(survey/pick.html)이 고른 말을 채울 자리. F 학년과 반, A1~A3 학년별 활동, P1~P4 활동별 프로그램(PROGRAMS의 순서)
const HOW = { test: ['학번을 고릅니다.', '학년에 맞는 검사 이름이 저절로 나옵니다.', '검사 결과지를 보며 씁니다.', '맨 끝의 [제출]을 누릅니다.'], career: ['학번을 고릅니다.', '우리 학년의 활동 이름을 고릅니다.', '참여한 프로그램을 고릅니다.', '끝까지 쓰고 [제출]을 누릅니다.'] };
const seats = (jump) => [{ id: 'front', title: FRONT, kind: 'list', need: true, help: '1학년 8반이면 18을 고릅니다.', options: fronts.map(([t]) => t), mark: jump ? 'F' : undefined, jump: jump ? Object.fromEntries(fronts) : undefined }, { id: 'back', title: BACK, kind: 'list', need: true, help: '29번이면 29를 고릅니다.', options: Array.from({ length: SEATS }, (_, i) => two(i + 1)) }];
// 희망 직업: 학생이 검토 화면(survey/job.html)에서 쓴 직업명이 채워진 채로 열립니다. fill은 주소에서 직업명이 들어갈 자리를 표시하는 말입니다
const jobForm = () => ({ title: '진로희망(희망직업) 입력하기', about: '희망 직업은 학교생활기록부의 \'특기사항\' 내 \'희망분야\'에 입력될 수 있으니, 학기별로 한 번씩 기재하기 바랍니다.', done: '잘 냈어요. 다음 학기에 한 번 더 써 주세요. 이번 학기에 바꾸고 싶으면 다시 내면 돼요.',
  items: [...seats(), { id: 'name', title: '성명', kind: 'text', need: true }, { id: 'term', title: '학기', kind: 'one', need: true, options: ['1학기', '2학기'] }, { id: 'job', title: '희망 직업', kind: 'text', need: true, max: 30, fill: SPOT, help: '직업명 하나만 씁니다. 정하지 못했으면 \'진로탐색 중임.\' 또는 \'현재 진로희망 없음.\'이라고 씁니다.' }] });
export function formOf(kind) {
  if (kind === 'job') return jobForm();
  const s = SURVEYS[kind], ask = (q) => ({ id: q.id, title: q.title, kind: q.kind, need: !!q.need, help: q.help, options: optionsOf(s, q) || undefined, other: q.other, most: q.kind === 'many' ? q.most : undefined, least: q.least, no: q.id === 'no' || undefined });
  const item = (id, more) => ({ ...ask(s.items.find((q) => q.id === id)), ...more }), page = (p) => s.items.filter((q) => q.page === p && !q.old).map(ask), base = { title: s.title, about: s.about };
  if (kind !== 'test' && kind !== 'career') return { ...base, items: s.items.filter((q) => !q.old).map(ask) };
  base.about = `사용 순서\n${HOW[kind].map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\n${s.about}`;
  const items = [...seats(true), item('name')];
  if (kind === 'test') return { ...base, items, pages: [...grades.map((g) => ({ id: `g${g}`, title: `${g}학년: ${TESTS[g]}`, help: `${TESTS[g]} 결과지를 준비하고 '다음'을 누릅니다.`, items: [], go: 'body' })), { id: 'body', title: '검사 돌아보기', items: s.items.filter((q) => !['no', 'name', 'test'].includes(q.id)).map(ask) }] };
  const program = (a, jump) => item('program', { title: `참여한 프로그램(${a})`, options: PROGRAMS[a], other: undefined, act: a, mark: `P${Object.keys(PROGRAMS).indexOf(a) + 1}`, jump });
  return { ...base, items, pages: [
    ...grades.map((g) => ({ id: `g${g}`, title: `${g}학년 진로활동`, items: [item('activity', { title: `활동 이름(${g}학년)`, options: ACTS[g], other: undefined, grade: g, mark: `A${g}`, jump: Object.fromEntries(ACTS[g].map((a) => [a, PAGE[a]])) })] })),
    { id: 'info', title: INFO, items: [program(INFO)], go: 'general' },
    { id: 'dream', title: DREAM, items: [program(DREAM), ...page('dream').filter((q) => q.id !== 'theme')], go: 'record' },
    { id: 'visit', title: VISIT, items: [program(VISIT, Object.fromEntries(PROGRAMS[VISIT].map((p) => [p, p === '직업인 체험' ? 'job' : 'general'])))] },
    { id: 'link', title: LINK, items: [program(LINK), ...page('credit')], go: 'record' },
    { id: 'general', title: '새로 알게 된 분야', items: [item('topic')], go: 'record' },
    { id: 'job', title: '직업인 체험', items: page('job'), go: 'record' },
    { id: 'record', title: '활동 기록', help: '실제로 한 일만 고릅니다.', items: page('record') },
    { id: 'rate', title: '만족도 조사', help: '별 다섯 개가 가장 높은 점수입니다.', items: page('rate') },
    { id: 'report', title: '진로활동 보고서', help: '친구나 선생님의 이름은 적지 않습니다. 이 글은 담임선생님이 참고합니다.', items: page('report') },
  ] };
}
const data = (kinds) => kinds.map(formOf);
const MAKE = `
function 문항넣기(form, q, pages, marks) {
  if (q.kind === 'rate') {
    // 별점을 쓸 수 없는 계정이면 1~5 척도로 만듭니다
    const star = typeof form.addRatingItem === 'function' ? form.addRatingItem().setRatingScaleLevel(5).setRatingIcon(FormApp.RatingIconType.STAR) : form.addScaleItem().setBounds(1, 5);
    star.setTitle(q.title).setRequired(q.need); return;
  }
  const item = q.kind === 'many' ? form.addCheckboxItem() : q.kind === 'one' ? form.addMultipleChoiceItem() : q.kind === 'list' ? form.addListItem() : q.kind === 'long' ? form.addParagraphTextItem() : form.addTextItem();
  item.setTitle(q.title).setRequired(q.need);
  if (q.help) item.setHelpText(q.help);
  if (q.jump) pages.push({ item: item, jump: q.jump }); else if (q.options) item.setChoiceValues(q.options);
  if (q.mark) marks.push({ item: item, mark: q.mark, value: q.options[0] });
  if (q.other) item.showOtherOption(true);
  if (q.most) item.setValidation(FormApp.createCheckboxValidation().setHelpText(q.most + '개까지만 골라 주세요.').requireSelectAtMost(q.most).build());
  if (q.least) item.setValidation(FormApp.createParagraphTextValidation().setHelpText(q.least + '자 이상 적어 주세요.').requireTextLengthGreaterThanOrEqualTo(q.least).build());
  if (q.max) item.setValidation(FormApp.createTextValidation().setHelpText('직업명만 짧게 써 주세요.').requireTextLengthLessThanOrEqualTo(q.max).build());
  if (q.no) item.setValidation(학번규칙());
}
function 설문지만들기() {
  const book = 응답시트 ? SpreadsheetApp.openByUrl(응답시트) : SpreadsheetApp.create('학생 활동 설문 응답');
  Logger.log('응답이 모이는 시트: ' + book.getUrl());
  설문.forEach(function (s) {
    const form = FormApp.create(s.title, true), branch = [], marks = [];
    form.setDescription(s.about).setCollectEmail(false).setProgressBar(!!s.pages).setConfirmationMessage(s.done || '잘 냈어요. 다른 활동도 했다면 한 번 더 내요.').setShowLinkToRespondAgain(true);
    s.items.forEach(function (q) { 문항넣기(form, q, branch, marks); });
    if (s.pages) {
      const at = {}, order = [];
      s.pages.forEach(function (p) {
        at[p.id] = form.addPageBreakItem().setTitle(p.title); order.push(p);
        if (p.help) at[p.id].setHelpText(p.help);
        p.items.forEach(function (q) { 문항넣기(form, q, branch, marks); });
      });
      // 쪽을 마친 뒤 갈 곳은 바로 뒤에 오는 쪽 나눔에 적습니다
      order.forEach(function (p, i) { const after = order[i + 1]; if (p.go && after && after.id !== p.go) at[after.id].setGoToPage(at[p.go]); });
      branch.forEach(function (b) { b.item.setChoices(Object.keys(b.jump).map(function (n) { return b.item.createChoice(n, at[b.jump[n]]); })); });
    }
    form.setDestination(FormApp.DestinationType.SPREADSHEET, book.getId());
    // 미리 채워지는 문항이 있으면, 채울 자리를 표시한 주소를 만듭니다
    let url = form.getPublishedUrl();
    s.items.filter(function (q) { return q.fill; }).forEach(function (q) {
      const item = form.getItems(FormApp.ItemType.TEXT).filter(function (i) { return i.getTitle() === q.title; })[0].asTextItem();
      const spot = /entry\\.\\d+=[^&]*/.exec(form.createResponse().withItemResponse(item.createResponse(q.fill)).toPrefilledUrl());
      if (spot) url += '?usp=pp_url&' + spot[0];
    });
    // 진로 플랫폼의 고르는 화면이 채울 자리를 표시합니다. 하나라도 찾지 못하면 표시 없는 주소를 줍니다
    const spots = marks.map(function (m) {
      try { const e = /entry\\.\\d+=/.exec(form.createResponse().withItemResponse(m.item.createResponse(m.value)).toPrefilledUrl()); return e ? e[0] + m.mark : ''; } catch (x) { return ''; }
    });
    if (spots.length && spots.every(String)) url += '?usp=pp_url&' + spots.join('&'); else if (spots.length) Logger.log('고를 자리를 표시하지 못했습니다. 설문지는 그대로 쓸 수 있지만, 이 기록을 Claude에게 보여 주세요.');
    Logger.log(s.title + '\\n  학생에게 줄 주소(끝까지 모두 복사): ' + url + '\\n  고치는 주소: ' + form.getEditUrl());
  });
}
`;
const RULES = `function 학번규칙() { return FormApp.createTextValidation().setHelpText('${WRONG}').requireTextMatchesPattern('${RULE}').build(); }\n`;
const FIX = `
function 학번네자리로고치기() {
  if (!고칠설문.length) throw new Error('고칠설문에 설문지의 고치는 주소를 먼저 넣어 주세요.');
  고칠설문.forEach(function (url) {
    const form = FormApp.openByUrl(url), found = form.getItems(FormApp.ItemType.TEXT).filter(function (i) { return /학번/.test(i.getTitle()); });
    if (found.length !== 1) { Logger.log('학번 문항을 찾지 못해 그대로 두었습니다: ' + form.getTitle()); return; }
    found[0].asTextItem().setTitle('${NO.title}').setHelpText('${NO.help}').setValidation(학번규칙());
    Logger.log('고쳤습니다: ' + form.getTitle());
  });
}
`;
// kinds: 만들 설문. fix: 이미 만든 설문의 학번 문항을 고치는 기능도 넣기. sheet, urls: 선생님 컴퓨터에 두는 코드에만 채웁니다
export function script(kinds = ['test', 'career'], fix = true, sheet = '', urls = []) {
  return `// 학생 설문지를 만드는 코드입니다. script.google.com에서 새 프로젝트를 만들고 모두 붙여 넣어 저장합니다.
// 1) '설문지만들기'를 골라 한 번만 실행합니다. 두 번 실행하면 설문지가 또 생깁니다.
${fix ? "// 2) '학번네자리로고치기'를 골라 실행합니다. 이미 만든 설문의 학번 문항만 고치고, 받은 응답은 지우지 않습니다.\n" : ''}
// 응답을 모을 구글 시트의 주소. 비워 두면 새로 만듭니다.
const 응답시트 = ${JSON.stringify(sheet)};
${fix ? `// 학번 문항을 고칠 설문지의 '고치는 주소'(끝이 /edit)\nconst 고칠설문 = ${JSON.stringify(urls, null, 1)};\n` : ''}const 설문 = ${JSON.stringify(data(kinds), null, 1)};

${RULES}${MAKE}${fix ? FIX : ''}`;
}
