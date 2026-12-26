// 카카오톡처럼 앱 안에서 열었을 때 크롬이나 사파리로 열도록 알려 줍니다. 7일 동안 닫아 둘 수 있습니다.
(() => {
  'use strict';
  const ua = navigator.userAgent, KEY = 'inapp-close';
  const app = /KAKAOTALK/i.test(ua) ? '카카오톡' : /Instagram/i.test(ua) ? '인스타그램' : /FBA[NV]|FB_IAB/i.test(ua) ? '페이스북' : /NAVER\(inapp/i.test(ua) ? '네이버 앱' : /\bLine\//i.test(ua) ? '라인' : '';
  if (!app || window.top !== window) return;
  try { if (Date.now() - +localStorage.getItem(KEY) < 7 * 86400000) return; } catch { /* 저장소 차단 */ }
  const android = /Android/i.test(ua), url = location.href;
  // 카카오톡은 기본 브라우저로 여는 주소가 따로 있고, 안드로이드의 다른 앱은 크롬을 바로 부릅니다.
  const open = app === '카카오톡' ? 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url)
    : android && !location.hash ? 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=' + location.protocol.slice(0, -1) + ';package=com.android.chrome;end' : '';
  const make = (tag, css, text) => { const n = document.createElement(tag); n.style.cssText = css; if (text) n.textContent = text; return n; };
  const btn = 'flex:none;min-height:44px;margin:0;padding:6px 16px;border:1px solid #23262f;border-radius:8px;font:700 15px/1.3 inherit;font-family:inherit;cursor:pointer;';
  function show() {
    const bar = make('aside', 'position:relative;z-index:60;box-sizing:border-box;width:100%;padding:14px 16px;background:#fff3c9;color:#23262f;border-bottom:1px solid #d9c57c;font-size:15px;line-height:1.55;text-align:left;');
    bar.className = 'inapp';
    bar.setAttribute('aria-label', '브라우저 안내');
    const box = make('div', 'max-width:960px;margin:0 auto;display:flex;flex-wrap:wrap;gap:10px;align-items:center;'), say = make('p', 'flex:1 1 260px;margin:0;color:inherit;font-size:15px;');
    say.textContent = app + ' 안에서는 이미지가 저장되지 않을 수 있어요. 크롬이나 사파리로 열어 주세요.' + (open ? '' : ' 화면 구석의 메뉴에서 다른 브라우저로 열기를 누르거나, 주소를 복사해 붙여 넣으면 돼요.');
    say.setAttribute('role', 'status');
    box.append(say);
    if (open) { const go = make('button', btn + 'background:#23262f;color:#fff;', (android ? '크롬' : '사파리') + '로 열기'); go.type = 'button'; go.onclick = () => { location.href = open; }; box.append(go); }
    const copy = make('button', btn + 'background:#fff;color:#23262f;', '주소 복사'), close = make('button', btn + 'background:transparent;color:#23262f;border-color:transparent;', '닫기');
    copy.type = close.type = 'button';
    copy.onclick = async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(url); ok = true; } catch {
        const t = make('textarea', 'position:fixed;left:0;top:0;opacity:0;'); t.value = url; document.body.append(t); t.select();
        try { ok = document.execCommand('copy'); } catch { /* 복사 못 함 */ } t.remove();
      }
      copy.textContent = ok ? '복사했어요' : '복사하지 못했어요';
    };
    close.onclick = () => { try { localStorage.setItem(KEY, Date.now()); } catch { /* 저장소 차단 */ } bar.remove(); };
    box.append(copy, close); bar.append(box); document.body.prepend(bar);
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();

// 화면 오류 신고 : 단추를 누르고 확인하면 화면 이름, 기기 종류, 화면 크기만 선생님께 보냅니다. 이름과 쓴 글은 보내지 않습니다.
(() => {
  "use strict";
  const J = window.Journey, S = window.Student;
  if (!J || !S || document.getElementById("screenHelp")) return;
  const ua = navigator.userAgent;
  const os = /iPhone|iPod/.test(ua) ? "아이폰" : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "아이패드" : /Android/.test(ua) ? "안드로이드" : /CrOS/.test(ua) ? "크롬북" : /Windows/.test(ua) ? "윈도우" : /Macintosh/.test(ua) ? "맥" : "기타 기기";
  const app = /KAKAOTALK/i.test(ua) ? "카카오톡" : /Instagram/i.test(ua) ? "인스타그램" : /FBA[NV]|FB_IAB/i.test(ua) ? "페이스북" : /NAVER\(inapp/i.test(ua) ? "네이버" : /Whale\//.test(ua) ? "웨일" : /Edg(A|iOS)?\//.test(ua) ? "엣지" : /SamsungBrowser/.test(ua) ? "삼성 인터넷" : /Firefox|FxiOS/.test(ua) ? "파이어폭스" : /Chrome|CriOS/.test(ua) ? "크롬" : /Safari/.test(ua) ? "사파리" : "기타 브라우저";
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
#screenHelp{min-height:44px;margin:0;padding:6px 14px;border:1px solid #cbd2e1;border-radius:13px;background:#fff;color:#23262f;font:600 15px/1.3 inherit;font-family:inherit;cursor:pointer;width:auto;box-shadow:none}
.help-strip{box-sizing:border-box;width:100%;padding:16px 16px calc(16px + env(safe-area-inset-bottom));text-align:center;background:#fff;border-top:1px solid #e3e7f0;clear:both}
.help-box{box-sizing:border-box;width:min(92vw,440px);margin:auto;padding:22px;border:1px solid #cbd2e1;border-radius:13px;background:#fff;color:#23262f;font-size:16px;line-height:1.6;text-align:left}
.help-box::backdrop{background:rgba(29,36,64,.5)}.help-box h2{margin:0 0 8px;font-size:1.35rem;color:#23262f}.help-box p{margin:0 0 12px;color:#23262f}
.help-box dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 16px;margin:0 0 12px}.help-box dt{font-weight:700}.help-box dd{margin:0;overflow-wrap:anywhere}
.help-box div{display:flex;gap:8px}.help-box button{flex:1;min-height:48px;margin:0;border:1px solid #cbd2e1;border-radius:13px;background:#fff;color:#23262f;font:700 16px/1.3 inherit;font-family:inherit;cursor:pointer}.help-box .yes{background:#2456c9;color:#fff}.help-box button:disabled{opacity:.6}
@media print{.help-strip,#screenHelp{display:none!important}}` }));
  const b = Object.assign(document.createElement("button"), { type: "button", id: "screenHelp", textContent: "화면이 이상해요" });
  const foot = document.querySelector(".site-foot .wrap");
  if (foot) foot.append(b);
  else { const s = Object.assign(document.createElement("div"), { className: "help-strip no-print" }); s.append(b); document.body.append(s); }

  b.onclick = () => {
    const at = { page: location.pathname.slice(new URL(J.BASE, location.href).pathname.length).replace(/(^|\/)$/, "$1index.html"), os, app, w: innerWidth, h: innerHeight, ratio: Math.round((devicePixelRatio || 1) * 100) / 100 };
    const d = Object.assign(document.createElement("dialog"), { className: "help-box" });
    d.setAttribute("aria-label", "화면 오류 신고");
    d.innerHTML = `<h2>화면이 이상한가요?</h2><p>글자가 겹치거나 잘려 보이면 선생님께 알려 주세요. 아래 내용만 보내요. 이름과 쓴 글은 보내지 않아요.</p><dl><dt>화면</dt><dd></dd><dt>기기</dt><dd></dd><dt>크기</dt><dd></dd></dl><p role="status"></p><div><button type="button" class="yes">보내기</button><button type="button">닫기</button></div>`;
    const [p, m, z] = d.querySelectorAll("dd"), [go, no] = d.querySelectorAll("button"), say = d.querySelector("[role=status]");
    p.textContent = document.title.split("|")[0].trim() || at.page; m.textContent = `${os}, ${app}`; z.textContent = `${at.w}×${at.h} (배율 ${at.ratio})`;
    say.hidden = true;
    go.onclick = async () => {
      go.disabled = true; say.hidden = false; say.textContent = "보내고 있어요.";
      try { await S.report(at); d.close(); J.toast("선생님께 알렸어요. 고마워요!"); b.disabled = true; b.textContent = "신고했어요"; }
      catch (e) { go.disabled = false; say.textContent = e.code === "INVALID_INPUT" ? "신고 기능을 준비하고 있어요. 선생님께 직접 말씀드려 주세요." : e.code === "TOO_MANY_ATTEMPTS" ? "지금 신고가 많아요. 조금 뒤에 다시 보내 주세요." : e.message; }
    };
    no.onclick = () => d.close();
    d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  };
})();
