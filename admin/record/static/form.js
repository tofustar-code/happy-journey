// 설문지를 만들고 고치는 구글 Apps Script 코드를 만듭니다. 문항은 bank.js에서 가져옵니다.
import { PAGES, SORTS, SURVEYS, pageHelp } from './bank.js?v=20261230a';
export const optionsOf = (survey, q) => q.options || (survey.bank[q.id] ? Object.keys(survey.bank[q.id]) : null);
const WHO = SURVEYS.career.items[0], RULE = `^${WHO.pattern}$`, WRONG = '네 자리 숫자로 적어 주세요. 예: 1학년 8반 29번은 1829';
// 쪽이 나뉜 설문(진로활동)은 쪽마다, 나머지는 한 쪽에 문항을 담습니다
const data = (kinds) => kinds.map((k) => {
  const s = SURVEYS[k], ask = (q) => ({ title: q.title, kind: q.kind, need: !!q.need, help: q.help, options: optionsOf(s, q) || undefined, other: q.other, most: q.kind === 'many' ? q.most : undefined, least: q.least, no: q.id === 'no' || undefined, jump: q.id === 'sort' ? Object.fromEntries(Object.entries(SORTS).map(([n, v]) => [n, v.page])) : undefined });
  const items = s.items.filter((q) => !q.old), paged = items.some((q) => q.page);
  return { title: s.title, about: s.about, items: items.filter((q) => !q.page).map(ask), pages: paged ? Object.keys(PAGES).map((p) => ({ id: p, title: PAGES[p], help: pageHelp(p), branch: Object.values(SORTS).some((v) => v.page === p), items: items.filter((q) => q.page === p).map(ask) })) : undefined };
});
const MAKE = `
function 문항넣기(form, q, pages) {
  if (q.kind === 'rate') {
    // 별점을 쓸 수 없는 계정이면 1~5 척도로 만듭니다
    const star = typeof form.addRatingItem === 'function' ? form.addRatingItem().setRatingScaleLevel(5).setRatingIcon(FormApp.RatingIconType.STAR) : form.addScaleItem().setBounds(1, 5);
    star.setTitle(q.title).setRequired(q.need); return;
  }
  const item = q.kind === 'many' ? form.addCheckboxItem() : q.kind === 'one' ? form.addMultipleChoiceItem() : q.kind === 'list' ? form.addListItem() : q.kind === 'long' ? form.addParagraphTextItem() : form.addTextItem();
  item.setTitle(q.title).setRequired(q.need);
  if (q.help) item.setHelpText(q.help);
  if (q.jump) pages.push({ item: item, jump: q.jump }); else if (q.options) item.setChoiceValues(q.options);
  if (q.other) item.showOtherOption(true);
  if (q.most) item.setValidation(FormApp.createCheckboxValidation().setHelpText(q.most + '개까지만 골라 주세요.').requireSelectAtMost(q.most).build());
  if (q.least) item.setValidation(FormApp.createParagraphTextValidation().setHelpText(q.least + '자 이상 적어 주세요.').requireTextLengthGreaterThanOrEqualTo(q.least).build());
  if (q.no) item.setValidation(학번규칙());
}
function 설문지만들기() {
  const book = 응답시트 ? SpreadsheetApp.openByUrl(응답시트) : SpreadsheetApp.create('학생 활동 설문 응답');
  Logger.log('응답이 모이는 시트: ' + book.getUrl());
  설문.forEach(function (s) {
    const form = FormApp.create(s.title, true), branch = [];
    form.setDescription(s.about).setCollectEmail(false).setProgressBar(!!s.pages).setConfirmationMessage('잘 냈어요. 다른 활동도 했다면 한 번 더 내요.').setShowLinkToRespondAgain(true);
    s.items.forEach(function (q) { 문항넣기(form, q, branch); });
    if (s.pages) {
      const at = {}, order = [];
      s.pages.forEach(function (p) {
        at[p.id] = form.addPageBreakItem().setTitle(p.title); order.push(p);
        if (p.help) at[p.id].setHelpText(p.help);
        p.items.forEach(function (q) { 문항넣기(form, q, branch); });
      });
      // 활동별 쪽을 마치면 다음 활동의 쪽을 건너뛰고 '활동 기록'으로 갑니다
      const next = at[order.filter(function (p) { return !p.branch; })[0].id];
      order.forEach(function (p, i) { if (p.branch && i > 0) at[p.id].setGoToPage(next); });
      branch.forEach(function (b) { b.item.setChoices(Object.keys(b.jump).map(function (n) { return b.item.createChoice(n, at[b.jump[n]]); })); });
    }
    form.setDestination(FormApp.DestinationType.SPREADSHEET, book.getId());
    Logger.log(s.title + '\\n  학생에게 줄 주소: ' + form.getPublishedUrl() + '\\n  고치는 주소: ' + form.getEditUrl());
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
    found[0].asTextItem().setTitle('${WHO.title}').setHelpText('${WHO.help}').setValidation(학번규칙());
    Logger.log('고쳤습니다: ' + form.getTitle());
  });
}
`;
// kinds: 만들 설문. fix: 이미 만든 설문의 학번 문항을 고치는 기능도 넣기. sheet, urls: 선생님 컴퓨터에 두는 코드에만 채웁니다
export function script(kinds = ['career'], fix = true, sheet = '', urls = []) {
  return `// 학생 설문지를 만드는 코드입니다. script.google.com에서 새 프로젝트를 만들고 모두 붙여 넣어 저장합니다.
// 1) '설문지만들기'를 골라 한 번만 실행합니다. 두 번 실행하면 설문지가 또 생깁니다.
${fix ? "// 2) '학번네자리로고치기'를 골라 실행합니다. 이미 만든 설문의 학번 문항만 고치고, 받은 응답은 지우지 않습니다.\n" : ''}
// 응답을 모을 구글 시트의 주소. 비워 두면 새로 만듭니다.
const 응답시트 = ${JSON.stringify(sheet)};
${fix ? `// 학번 문항을 고칠 설문지의 '고치는 주소'(끝이 /edit)\nconst 고칠설문 = ${JSON.stringify(urls, null, 1)};\n` : ''}const 설문 = ${JSON.stringify(data(kinds), null, 1)};

${RULES}${MAKE}${fix ? FIX : ''}`;
}
