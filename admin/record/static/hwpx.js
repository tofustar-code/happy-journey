// 한글 파일(.hwpx) 만들기. '0. 공용 자료\한글 문서 만들기\한글 문서 만들기.mjs'를 브라우저용으로 줄인 것입니다.
// makeHwpx(제목, 줄들) → Blob. 줄: { h: 큰 항목 } { s: 작은 항목 } { p: 글 } { li: 목록 } { small: 작은 글씨 } { table: 줄들, widths: 비율, right: 오른쪽에 맞출 열, labels: 제목 줄 대신 이름표로 쓸 열 }
// { t: 새 쪽에서 시작하는 제목 } { ruled: 손으로 쓸 줄 수 } { tight: 간격이 좁은 글 }
// 표의 칸에는 글, 여러 문단(배열), 모양을 정한 글({ head, bold, gray }), 그림({ png, mm, alt })을 넣습니다. bare: 테두리 없는 표, tall: 줄 높이
// 셋째 값의 bare가 참이면 첫 줄에 제목을 쓰지 않습니다
import { crc32, pack, writeZip } from './excel.js?v=20261230g';
import * as frame from './hwpx-frame.js?v=20261230g';

const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>', MAIN = '#234B43', LINE = '#B9C4BF', WIDTH = 47624;
const esc = (t) => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/\s*\n\s*/g, ' ').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function makeHwpx(title, lines, { bare = false } = {}) {
  let { header } = frame;
  // 글자, 문단, 테두리 모양을 틀에 더합니다
  const add = (tag, item, made) => {
    const m = new RegExp(`<hh:${tag} itemCnt="(\\d+)">`).exec(header), n = +m[1] + (tag === 'borderFills' ? 1 : 0);
    header = header.replace(m[0], `<hh:${tag} itemCnt="${+m[1] + made.length}">`).replace(`</hh:${tag}>`, () => made.map((f, i) => f(n + i)).join('') + `</hh:${tag}>`);
    return made.map((_, i) => n + i);
  };
  const char0 = /<hh:charPr id="0".*?<\/hh:charPr>/s.exec(header)[0], para0 = /<hh:paraPr id="0".*?<\/hh:paraPr>/s.exec(header)[0];
  const char = (size, color, bold) => (id) => char0.replace('id="0"', `id="${id}"`).replace('height="1000"', `height="${size}"`).replace('textColor="#000000"', `textColor="${color}"`).replace(/<hh:fontRef[^>]*>/, (t) => t.replace(/"\d+"/g, '"0"')).replace('<hh:underline', `${bold ? '<hh:bold/>' : ''}<hh:underline`);
  const para = ({ align = 'LEFT', left = 0, indent = 0, prev = 0, next = 0, line = 160, keep = 0 }) => (id) => para0.replace('id="0"', `id="${id}"`).replace('breakNonLatinWord="KEEP_WORD"', 'breakNonLatinWord="BREAK_WORD"').replace('"JUSTIFY"', `"${align}"`).replace('keepWithNext="0"', `keepWithNext="${keep}"`)
    .replace(/<hc:intent value="0"/g, `<hc:intent value="${indent}"`).replace(/<hc:left value="0"/g, `<hc:left value="${left}"`).replace(/<hc:prev value="0"/g, `<hc:prev value="${prev}"`).replace(/<hc:next value="0"/g, `<hc:next value="${next}"`).replace(/type="PERCENT" value="160"/g, `type="PERCENT" value="${line}"`);
  const border = (fill, sides = ['left', 'right', 'top', 'bottom']) => (id) => `<hh:borderFill id="${id}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>${['left', 'right', 'top', 'bottom'].map((s) => `<hh:${s}Border type="${sides.includes(s) ? 'SOLID' : 'NONE'}" width="0.12 mm" color="${LINE}"/>`).join('')}<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/>${fill ? `<hc:fillBrush><hc:winBrush faceColor="${fill}" hatchColor="#999999" alpha="0"/></hc:fillBrush>` : ''}</hh:borderFill>`;
  const [C, CT, CH, CS, CB, CG] = add('charProperties', 'charPr', [char(1100, '#222222'), char(2000, MAIN, true), char(1500, MAIN, true), char(1200, '#222222', true), char(1100, '#222222', true), char(1000, '#5C6562')]);
  const [P, PT, PH, PS, PL, PC, PR, PM, PA] = add('paraProperties', 'paraPr', [para({ next: 500 }), para({ next: 900, line: 130 }), para({ prev: 1700, next: 500, keep: 1 }), para({ prev: 900, next: 300, keep: 1 }), para({ left: 1400, indent: -1200, next: 250 }), para({ line: 140 }), para({ line: 140, align: 'RIGHT' }), para({ line: 140, align: 'CENTER' }), para({ prev: 200, next: 700 })]);
  const [B, BH, BN, BL] = add('borderFills', 'borderFill', [border(''), border('#E4ECE8'), border('', []), border('', ['bottom'])]);

  const run = (text, c) => `<hp:run charPrIDRef="${c}"><hp:t>${esc(text)}</hp:t></hp:run>`;
  const p = (runs, pr, page = 0) => `<hp:p id="0" paraPrIDRef="${pr}" styleIDRef="0" pageBreak="${page}" columnBreak="0" merged="0">${runs}</hp:p>`;
  let tables = 0;
  const images = [];
  // 그림은 글자처럼 다룹니다. 크기의 단위는 1mm = 283.465, 그림 한 점 = 75입니다
  const picture = ({ png, mm, alt }) => {
    const n = images.push(png), v = new DataView(png.buffer, png.byteOffset), pw = v.getUint32(16), ph = v.getUint32(20), w = Math.round(mm * 283.465), h = Math.round((w * ph) / pw), ow = pw * 75, oh = ph * 75, zero = 'left="0" right="0" top="0" bottom="0"', matrix = (tag, a, d) => `<hc:${tag} e1="${a}" e2="0" e3="0" e4="0" e5="${d}" e6="0"/>`;
    return p(`<hp:run charPrIDRef="${C}"><hp:pic id="${2000 + n}" zOrder="${100 + n}" numberingType="PICTURE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" href="" groupLevel="0" instid="${3000 + n}" reverse="0"><hp:offset x="0" y="0"/><hp:orgSz width="${ow}" height="${oh}"/><hp:curSz width="${w}" height="${h}"/><hp:flip horizontal="0" vertical="0"/><hp:rotationInfo angle="0" centerX="${w >> 1}" centerY="${h >> 1}" rotateimage="1"/><hp:renderingInfo>${matrix('transMatrix', 1, 1)}${matrix('scaMatrix', (w / ow).toFixed(6), (h / oh).toFixed(6))}${matrix('rotMatrix', 1, 1)}</hp:renderingInfo><hp:imgRect><hc:pt0 x="0" y="0"/><hc:pt1 x="${ow}" y="0"/><hc:pt2 x="${ow}" y="${oh}"/><hc:pt3 x="0" y="${oh}"/></hp:imgRect><hp:imgClip left="0" right="${ow}" top="0" bottom="${oh}"/><hp:inMargin ${zero}/><hp:imgDim dimwidth="${ow}" dimheight="${oh}"/><hc:img binaryItemIDRef="image${n}" bright="0" contrast="0" effect="REAL_PIC" alpha="0"/><hp:effects/><hp:sz width="${w}" widthRelTo="ABSOLUTE" height="${h}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="COLUMN" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin ${zero}/><hp:shapeComment>${esc(alt)}</hp:shapeComment></hp:pic><hp:t/></hp:run>`, PC);
  };
  const table = ({ table: rows, widths, right = [], labels, bare: plain, line, tall = 1900 }) => {
    const inner = (t, c, pr) => [t ?? ''].flat().map((x) => (typeof x !== 'object' ? p(run(x, c), pr) : x.png ? picture(x) : x.head ? p(run(x.head, CT), PC) : x.bold ? p(run(x.bold, CB), PC) : p(run(x.gray, CG), PC))).join('');
    const sum = widths.reduce((a, b) => a + b, 0), w = widths.map((x) => Math.round((WIDTH * x) / sum));
    w[w.length - 1] += WIDTH - w.reduce((a, b) => a + b, 0);
    const top = (r, c) => (plain || line ? false : labels ? labels.includes(c) : !r), cell = (t, r, c) => `<hp:tc name="" header="${top(r, c) && !labels ? 1 : 0}" hasMargin="1" protect="0" editable="0" dirty="0" borderFillIDRef="${plain ? BN : line ? BL : top(r, c) ? BH : B}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${inner(t, top(r, c) ? CB : C, top(r, c) ? PM : right.includes(c) ? PR : PC)}</hp:subList><hp:cellAddr colAddr="${c}" rowAddr="${r}"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="${w[c]}" height="${tall}"/><hp:cellMargin left="600" right="600" top="300" bottom="300"/></hp:tc>`;
    return p(`<hp:run charPrIDRef="${C}"><hp:tbl id="${1000 + ++tables}" zOrder="${tables}" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="1" rowCnt="${rows.length}" colCnt="${w.length}" cellSpacing="0" borderFillIDRef="${plain || line ? BN : B}" noAdjust="0"><hp:sz width="${WIDTH}" widthRelTo="ABSOLUTE" height="${tall * rows.length}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="0" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="COLUMN" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="140" bottom="${line ? 500 : 1300}"/><hp:inMargin left="600" right="600" top="300" bottom="300"/>${rows.map((r, i) => `<hp:tr>${w.map((_, c) => cell(r[c], i, c)).join('')}</hp:tr>`).join('')}</hp:tbl><hp:t/></hp:run>`, PA);
  };
  const body = [...(bare ? [] : [p(run(title, CT), PT)]), ...lines.map((l) => (l.ruled ? table({ table: Array.from({ length: l.ruled }, () => ['']), widths: [1], line: true, tall: 2700 }) : l.tight ? p(run(l.tight, C), PC) : l.table ? table(l) : l.t ? p(run(l.t, CT), PT, 1) : l.h ? p(run(l.h, CH), PH) : l.s ? p(run(l.s, CS), PS) : l.li ? p(run(`•  ${l.li}`, C), PL) : l.small ? p(run(l.small, CG), P) : p(run(l.p, C), P)))];
  const [open, sec] = frame.start.split('\n@@\n'), setup = sec.replace(/(<hp:margin [^>]*?)header="\d+" footer="\d+"([^>]*?)left="\d+" right="\d+" top="\d+"/, '$1header="2834" footer="2834"$2left="5952" right="5952" top="2834"');
  body[0] = body[0].replace('<hp:run', () => `<hp:run charPrIDRef="${C}">${setup}</hp:run><hp:run`);
  const now = new Date().toISOString().replace(/\.\d+/, ''), parts = new Map();
  const kind = new TextEncoder().encode('application/hwp+zip');
  parts.set('mimetype', { how: 0, crc: crc32(kind), full: kind.length, data: kind }); // 첫 파일은 압축하지 않습니다
  for (const [name, text] of [
    ['version.xml', frame.version], ['Contents/header.xml', header], ['Contents/section0.xml', `${open}${body.join('')}</hs:sec>`], ['Preview/PrvText.txt', title], ['settings.xml', frame.settings.replace(/paraIDRef="\d+"/, 'paraIDRef="0"')],
    ['META-INF/container.xml', `${X}<ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf"><ocf:rootfiles><ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/><ocf:rootfile full-path="Preview/PrvText.txt" media-type="text/plain"/></ocf:rootfiles></ocf:container>`],
    ['META-INF/manifest.xml', `${X}<odf:manifest xmlns:odf="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"/>`],
    ['Contents/content.hpf', `${X}<opf:package xmlns:opf="http://www.idpf.org/2007/opf/" version="" unique-identifier="" id=""><opf:metadata><opf:title>${esc(title)}</opf:title><opf:language>ko</opf:language><opf:meta name="CreatedDate" content="text">${now}</opf:meta><opf:meta name="ModifiedDate" content="text">${now}</opf:meta></opf:metadata><opf:manifest><opf:item id="header" href="Contents/header.xml" media-type="application/xml"/><opf:item id="section0" href="Contents/section0.xml" media-type="application/xml"/><opf:item id="settings" href="settings.xml" media-type="application/xml"/>${images.map((_, i) => `<opf:item id="image${i + 1}" href="BinData/image${i + 1}.png" media-type="image/png" isEmbeded="1"/>`).join('')}</opf:manifest><opf:spine><opf:itemref idref="header" linear="yes"/><opf:itemref idref="section0" linear="yes"/></opf:spine></opf:package>`],
  ]) parts.set(name, await pack(text));
  images.forEach((data, i) => parts.set(`BinData/image${i + 1}.png`, { how: 0, crc: crc32(data), full: data.length, data }));
  return new Blob([writeZip(parts)], { type: 'application/hwp+zip' });
}
