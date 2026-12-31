// 진로활동 활동지: 활동과 프로그램을 고르면 A4 한 쪽짜리 한글 파일을 만듭니다. 학생 자료는 쓰지 않습니다.
// QR코드는 외부 서비스를 쓰지 않고 이 창에서 계산합니다(../../assets/js/qr.js).
import { ACTS, PROGRAMS, sortOf } from './bank.js?v=20261231a';
import { download } from './excel.js?v=20261231a';

const KEEP = 'happy_record_form_url', BOX = { '직업인 체험활동': '체험한 직업', '꿈디딤 진로융합활동': '소주제' };
const BODY = '새로 알게 된 것, 느낀 점, 깨달은 점, 배운 점, 인상 깊었던 점', CHECK = ['□ 빠진 내용 없이 꼼꼼하게 작성했나요?', '□ QR코드로 설문조사에 답했나요?'], READ = '이 글은 담임선생님이 참고합니다.', SCAN = '활동을 마치고 QR코드로 설문조사에도 답해 주세요.';
// 화면 관리 > 설문조사에 넣은 주소가 이 브라우저에 남아 있으면 그것을 먼저 씁니다
function savedUrl() {
  let site = '', mine = ''; try { site = JSON.parse(localStorage.getItem('happy_journey_season'))?.site?.pages?.survey?.items?.['record-career']?.h || ''; } catch { /* 없음 */ }
  try { mine = localStorage.getItem(KEEP) || ''; } catch { /* 저장이 막힌 브라우저 */ }
  return [site, mine].find((u) => check(u).ok) || '';
}
// 학생에게 줄 주소인지 봅니다. '고치는 주소'를 나누어 주면 누구나 설문지를 바꿀 수 있어 막습니다
function check(text) {
  let u; try { u = new URL(String(text).trim()); } catch { return { why: text ? '주소가 올바르지 않아요. https://로 시작하는 주소를 넣어 주세요.' : '설문지 주소를 넣으면 QR코드가 들어가요.' }; }
  if (u.protocol !== 'https:') return { why: 'https://로 시작하는 주소를 넣어 주세요.' };
  if (u.hostname === 'docs.google.com' && !/^\/forms\/.*\/viewform$/.test(u.pathname)) return { why: "선생님이 고치는 주소이거나 설문지 주소가 아니에요. 끝이 viewform인 '학생에게 줄 주소'를 넣어 주세요." };
  if (u.hostname === 'docs.google.com') { u.search = ''; u.hash = ''; }
  try { return { ok: u.href, cells: window.QrMatrix(u.href) }; } catch { return { why: '주소가 너무 길어 QR코드로 만들 수 없어요. 설문지의 짧은 주소(forms.gle)를 넣어 주세요.' }; }
}
function qrCanvas(cells, unit) {
  const c = document.createElement('canvas'), n = cells.length + 8, g = c.getContext('2d'); c.width = c.height = n * unit;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.width); g.fillStyle = '#000';
  for (let y = 0; y < cells.length; y++) for (let x = 0; x < cells.length; x++) if (cells[y][x]) g.fillRect((x + 4) * unit, (y + 4) * unit, unit, unit);
  return c;
}
export function showWorksheet(box, { el, btn, say }) {
  const V = { activity: Object.keys(PROGRAMS)[0], date: '', due: '월요일까지 담임선생님께 제출합니다.', url: savedUrl() }; V.program = PROGRAMS[V.activity][0];
  const pick = (label, node) => el('label', {}, label, node), list = (names, now, set) => el('select', { onchange: (e) => { set(e.target.value); draw(); } }, names.map((n) => el('option', { value: n, selected: n === now }, n)));
  const paper = el('div'), form = el('div');
  const dateText = () => (V.date ? V.date.split('-').map(Number).join('. ') + '.' : '20      .      .      .');
  function sheet() {
    const event = `${V.activity} · ${V.program}`, extra = BOX[sortOf(V.activity, V.program)] || '새로 알게 된 분야';
    return { event, foot: [READ, V.due.trim()].filter(Boolean).join(' '), info: [['작성자', '(     )학년 (     )반 (     )번', '성명', ''], ['활동일', dateText(), extra, '']] };
  }
  async function make() {
    say(); const { event, foot, info } = sheet(), qr = check(V.url), name = `${V.program} 활동지.hwpx`.replace(/[\\/:*?"<>|]/g, ' '); if (!qr.ok) return;
    try {
      const png = new Uint8Array(await (await new Promise((ok) => qrCanvas(qr.cells, 10).toBlob(ok, 'image/png'))).arrayBuffer());
      const { makeHwpx } = await import('./hwpx.js?v=20261231a');
      const file = await makeHwpx('진로활동 보고서', [
        { table: [[{ png, mm: 30, alt: '설문조사 바로가기 QR코드' }, [{ head: '진로활동 보고서' }, { bold: event }, { gray: SCAN }]]], widths: [1.15, 4], bare: true },
        { table: info, widths: [1.1, 3.2, 1.7, 2.6], labels: [0, 2], tall: 2700 },
        { s: '좋았던 점' }, { ruled: 3 }, { s: BODY }, { ruled: 9 }, { s: '확인하기' }, ...CHECK.map((t) => ({ tight: t })), { small: foot },
      ], { bare: true });
      try { localStorage.setItem(KEEP, qr.ok); } catch { /* 저장이 막힌 브라우저 */ }
      download(file, name);
    } catch (e) { console.error(e); say('활동지를 만들지 못했어요. 다시 눌러 주세요.'); }
  }
  function drawPaper() {
    const { event, foot, info } = sheet(), qr = check(V.url), go = btn('활동지 한글 파일로 내려받기', make, 'btn main'); go.disabled = !qr.ok;
    const code = qr.ok ? qrCanvas(qr.cells, 4) : el('div', { class: 'noqr' }, 'QR'); if (qr.ok) { code.setAttribute('role', 'img'); code.setAttribute('aria-label', '설문조사 바로가기 QR코드'); }
    paper.replaceChildren(...[
      qr.ok ? el('p', { class: 'hint' }, 'QR코드가 여는 곳: ', el('a', { href: qr.ok, target: '_blank', rel: 'noopener noreferrer' }, '설문지 열어 보기'), '. 새로 만든 진로활동 돌아보기 설문이 맞는지 확인해 주세요.') : el('p', { class: 'error' }, qr.why),
      el('section', { class: 'paper work' }, el('div', { class: 'worktop' }, code, el('div', {}, el('h3', {}, '진로활동 보고서'), el('b', {}, event), el('p', { class: 'hint' }, SCAN))),
        el('div', { class: 'scroll' }, el('table', { class: 'info' }, el('tbody', {}, info.map((r) => el('tr', {}, r.map((t, i) => el(i % 2 ? 'td' : 'th', {}, t))))))),
        el('h4', {}, '좋았던 점'), el('div', { class: 'ruled' }), el('h4', {}, BODY), el('div', { class: 'ruled long' }), el('h4', {}, '확인하기'), CHECK.map((t) => el('p', {}, t)), el('p', { class: 'hint' }, foot)),
      el('div', { class: 'row' }, go), el('p', { class: 'hint' }, 'A4 한 쪽이에요. 한글에서 글과 칸을 마음대로 고칠 수 있어요.')]);
  }
  function draw() {
    const grades = Object.keys(ACTS).filter((g) => ACTS[g].includes(V.activity)).map((g) => `${g}학년`).join(', ');
    form.replaceChildren(el('div', { class: 'picks' },
      pick('활동 이름', list(Object.keys(PROGRAMS), V.activity, (v) => { V.activity = v; V.program = PROGRAMS[v][0]; })), pick('프로그램', list(PROGRAMS[V.activity], V.program, (v) => { V.program = v; })),
      pick('활동일(비워 두면 학생이 적어요)', el('input', { type: 'date', value: V.date, onchange: (e) => { V.date = e.target.value; drawPaper(); } }))),
      el('label', { class: 'see' }, '제출 안내', el('input', { type: 'text', maxLength: 60, value: V.due, oninput: (e) => { V.due = e.target.value; drawPaper(); } })),
      el('label', { class: 'see' }, "진로활동 돌아보기 설문지 주소('학생에게 줄 주소')", el('input', { type: 'url', value: V.url, placeholder: 'https://docs.google.com/forms/…/viewform', onchange: (e) => { V.url = e.target.value.trim(); drawPaper(); } })),
      el('p', { class: 'hint' }, `${V.activity}: ${grades} 활동이에요.`));
    drawPaper();
  }
  box.replaceChildren(form, paper); draw();
}
