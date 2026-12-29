// 설문지 네 개를 만드는 구글 Apps Script 코드를 만듭니다. 문항은 bank.js에서 가져옵니다.
import { SURVEYS } from './bank.js?v=20261229d';
export const optionsOf = (survey, q) => q.options || (survey.bank[q.id] ? Object.keys(survey.bank[q.id]) : null);
export function script() {
  const list = Object.values(SURVEYS).map((s) => ({ title: s.title, about: s.about, items: s.items.map((q) => ({ title: q.title, kind: q.kind, need: !!q.need, help: q.help, options: optionsOf(s, q) || undefined, other: q.other, most: q.kind === 'many' ? q.most : undefined, pattern: q.pattern })) }));
  return `// 학생 설문지 네 가지를 한 번에 만듭니다. 응답은 모두 새 스프레드시트 하나에 모입니다.
// 쓰는 법: script.google.com에서 새 프로젝트를 만들고, 이 코드를 붙여 넣어 저장한 뒤 '설문지만들기'를 한 번만 실행합니다.
const 설문 = ${JSON.stringify(list, null, 1)};

function 설문지만들기() {
  const sheet = SpreadsheetApp.create('생기부 자기평가서 응답(네 가지)');
  Logger.log('응답이 모이는 시트: ' + sheet.getUrl());
  설문.forEach(function (s) {
    const form = FormApp.create(s.title, true);
    form.setDescription(s.about).setCollectEmail(false).setConfirmationMessage('잘 냈어요. 다른 활동도 했다면 한 번 더 내요.').setShowLinkToRespondAgain(true);
    s.items.forEach(function (q) {
      const item = q.kind === 'many' ? form.addCheckboxItem() : q.kind === 'one' ? form.addMultipleChoiceItem() : q.kind === 'long' ? form.addParagraphTextItem() : form.addTextItem();
      item.setTitle(q.title).setRequired(q.need);
      if (q.help) item.setHelpText(q.help);
      if (q.options) item.setChoiceValues(q.options);
      if (q.other) item.showOtherOption(true);
      if (q.most) item.setValidation(FormApp.createCheckboxValidation().setHelpText(q.most + '개까지만 골라 주세요.').requireSelectAtMost(q.most).build());
      if (q.pattern) item.setValidation(FormApp.createTextValidation().setHelpText('다섯 자리 숫자로 적어 주세요.').requireTextMatchesPattern('^' + q.pattern + '$').build());
    });
    form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
    Logger.log(s.title + '\\n  학생에게 줄 주소: ' + form.getPublishedUrl() + '\\n  고치는 주소: ' + form.getEditUrl());
  });
}
`;
}
