/* 나의 꿈이야기 전시관 - 두 페이지가 함께 쓰는 설정과 기능 */

// 두부쌤 진로 플랫폼에 로그인한 학생. 플랫폼 밖에서 열었거나 선생님으로 들어오면 null
const member = window.Student?.me || null;

const $ = id => document.getElementById(id);

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const icon = path => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

function normalizeTheme(t) {
  const raw = String(t ?? "").trim();
  return raw ? LEGACY_THEME_MAP[raw] || raw : "진로탐색 중";
}

function themeInfo(name) {
  const t = THEME_LIST.find(x => x[0] === name) || THEME_LIST[THEME_LIST.length - 1];
  return { color: t[1], path: t[2] };
}

// 플랫폼의 학년 번호: 1~3 중학교, 4~6 고등학교, 7~10 대학교, 11부터 직업인
function gradeText(grade) {
  const n = Number(grade);
  if (!n) return "";
  if (n <= 3) return n + "학년";
  if (n <= 6) return `고등학교 ${n - 3}학년`;
  if (n <= 10) return `대학교 ${n - 6}학년`;
  return `직업인 ${n - 10}년차`;
}

// "이름, 1학년 2반" 형식의 작성자 표시. 졸업생은 반을 적지 않는다
function authorText(name, grade, classNo) {
  const group = [gradeText(grade), Number(classNo) && Number(grade) <= 3 ? Number(classNo) + "반" : ""].filter(Boolean).join(" ");
  return [name, group].filter(Boolean).join(", ");
}

// 표지 사진이 없을 때 보이는 기본 표지
function plainCover(title, theme) {
  return `<b>${esc(title)}</b>${icon(themeInfo(theme).path)}`;
}

// 전시실 벽 색. 분야를 고르지 않았으면 기본 벽 색으로 돌아간다
function paintWall(room, theme) {
  if (theme) room.style.setProperty("--tint", themeInfo(theme).color);
  else room.style.removeProperty("--tint");
}

function showCover(box, src) {
  const img = new Image();
  img.alt = "";
  img.decoding = "async";
  img.onload = () => box.append(img);
  img.src = src;
}

// 전시관 자료: 플랫폼 서버에서 받는다. 관리자 화면에서 작품을 옮기기 전이면 null (이때는 아래의 예전 서버를 쓴다)
let worksAsked;
function askWorks(again) {
  if (!window.Student) return Promise.resolve(null);
  if (again) worksAsked = null;
  return worksAsked ||= Student.ask("works").then(r => r.on ? r : null, err => {
    if (err.code === "INVALID_INPUT") return null; // 플랫폼 서버 코드가 아직 예전 것
    worksAsked = null;
    throw err;
  });
}

// 예전 서버 통신: fetch가 막힌 환경에서는 script 태그(JSONP)로 다시 시도한다.
// 응답이 늦은 경우 좋아요·제출은 다시 보내지 않는다 (서버에서 두 번 처리되는 것을 방지).
async function requestAPI(params) {
  const isRead = params.action === "list";
  const wait = isRead ? 12000 : 30000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), wait);
  try {
    const query = new URLSearchParams({ ...params, callback: "cb_" + Date.now() });
    const res = await fetch(OLD_API_URL + "?" + query, { credentials: "omit", cache: "no-store", signal: controller.signal });
    if (!res.ok) throw new Error("서버가 응답하지 않습니다. 잠시 후 다시 시도해 주세요.");
    const text = await res.text();
    return JSON.parse(text.trim().replace(/^[\w$]+\s*\(/, "").replace(/\);?\s*$/, ""));
  } catch (err) {
    if (!isRead && err.name === "AbortError") throw lateError();
    if (!isRead && !(err instanceof TypeError)) throw new Error("서버 응답을 확인하지 못했습니다.");
    return jsonp(params, wait);
  } finally {
    clearTimeout(timer);
  }
}

// 서버에서 이미 처리되었을 수도 있는 요청임을 화면에 알리기 위한 오류
function lateError() {
  return Object.assign(new Error("응답이 늦어지고 있습니다."), { isLate: true });
}

function jsonp(params, wait) {
  return new Promise((resolve, reject) => {
    const cb = "cb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
    const s = document.createElement("script");
    const done = () => { clearTimeout(timer); window[cb] = () => {}; s.remove(); };
    const timer = setTimeout(() => { done(); reject(lateError()); }, wait);
    window[cb] = data => { done(); resolve(data); };
    s.onerror = () => { done(); reject(new Error("서버에 연결하지 못했습니다.")); };
    s.referrerPolicy = "no-referrer";
    s.src = OLD_API_URL + "?" + new URLSearchParams({ ...params, callback: cb });
    document.head.append(s);
  });
}
