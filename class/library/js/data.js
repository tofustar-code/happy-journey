/* 나의 꿈이야기 전시관 - 전시관과 관리자 화면(assets/js/admin-works.js)이 함께 쓰는 값 */

// 예전 전시관 서버. 관리자 화면에서 작품을 옮기기 전까지만 쓰고, 옮길 때 작품 목록을 여기서 받는다
const OLD_API_URL = "https://script.google.com/macros/s/AKfycbyCm6Bk-_kd2SKlDL_xcuBqEU7B-klcqjsEWz0CfurZp3e2LDCJApMVWLZ_7M7jJ51z/exec";

// 진로 분야: [이름, 전시실 벽 색, 아이콘]. 분야를 추가하거나 빼려면 여기만 고치면 됩니다.
const THEME_LIST = [
  ["AI/로봇", "#c2386f", "M5 9h14v10H5zM12 9V4M9 13v2M15 13v2M2 13v3M22 13v3"],
  ["IT/SW", "#1b2350", "M3 5h18v12H3zM8 21h8M12 17v4M10 9l-2 2 2 2M14 9l2 2-2 2"],
  ["건설/건축", "#a8452a", "M4 21V9l8-6 8 6v12zM10 21v-6h4v6"],
  ["게임", "#6a35a8", "M7 8h10a5 5 0 0 1 0 10c-2 0-2-2-5-2s-3 2-5 2A5 5 0 0 1 7 8zM8 11v4M6 13h4M16 12v.1M18 14v.1"],
  ["과학/수학", "#0c6b7d", "M9 3h6M10 3v6L4 20h16L14 9V3M7 15h10"],
  ["교육", "#b8341b", "M12 5L2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0M22 10v6"],
  ["금융/경제", "#1b2350", "M4 20v-7M10 20V9M16 20v-6M22 20H2M4 8l6-5 5 5 6-5"],
  ["기계/자동차", "#465064", "M3 16v-4l3-6h12l3 6v4zM3 12h18M6 16v3M18 16v3"],
  ["동물", "#8a5313", "M12 12c-3 0-6 3-5 6 1 2 3 1 5 1s4 1 5-1c1-3-2-6-5-6zM5 10v1M9 5v2M15 5v2M19 10v1"],
  ["디자인", "#b8341b", "M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"],
  ["미용/패션", "#a82a67", "M8 3L2 7l3 4 2-1v11h10V10l2 1 3-4-6-4c-1 3-7 3-8 0z"],
  ["방송/영화", "#1b2350", "M3 9h18v11H3zM3 9l1-5 16 1M10 12v5l4-2.5z"],
  ["법/수사", "#465064", "M12 3v18M7 21h10M4 7h16M4 7l-3 7h6zM20 7l-3 7h6z"],
  ["사회복지", "#b8341b", "M12 20C2 13 3 5 8 5c2 0 4 2 4 3 0-1 2-3 4-3 5 0 6 8-4 15z"],
  ["스포츠", "#c2386f", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l4 3-2 5h-4l-2-5zM12 3v5M16 11l5-1M14 16l3 4M10 16l-3 4M8 11l-5-1"],
  ["여행", "#0c6b7d", "M4 8h16v12H4zM9 8V4h6v4M8 8v12M16 8v12"],
  ["우주/항공", "#1b2350", "M12 2c5 4 5 10 3 15H9C7 12 7 6 12 2zM12 8v2M8 12l-4 5h5M16 12l4 5h-5M12 20v2"],
  ["음식", "#a8452a", "M3 3v4c0 4 6 4 6 0V3M6 3v18M18 21V3c-4 2-4 9 0 11"],
  ["음악", "#6a35a8", "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"],
  ["의료/바이오", "#0c6b7d", "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"],
  ["인문/철학", "#465064", "M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zM12 6v14"],
  ["전기/전자", "#8a5313", "M13 2L4 14h7l-1 8 10-13h-7z"],
  ["화학/소재", "#a82a67", "M12 2l9 5v10l-9 5-9-5V7zM12 7l4 2.5v5L12 17l-4-2.5v-5z"],
  ["환경/생태", "#22704a", "M4 20C4 8 10 4 21 3c0 11-4 17-14 15M4 20c2-5 6-8 10-10"],
  ["진로탐색 중", "#c2386f", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM16 8l-3 5-5 3 3-5z"]
];
const THEMES = THEME_LIST.map(t => t[0]);

// 예전 분야 이름으로 등록된 작품을 지금 이름으로 연결
const LEGACY_THEME_MAP = {
  "인문": "인문/철학", "사회과학": "사회복지", "법·행정": "법/수사", "자연과학": "과학/수학",
  "공학·기술": "기계/자동차", "정보·컴퓨터": "IT/SW", "의학": "의료/바이오", "보건": "의료/바이오",
  "의료·보건": "의료/바이오", "농생명": "환경/생태", "생활과학": "음식", "미술·디자인": "디자인",
  "체육·스포츠": "스포츠", "방송·콘텐츠": "방송/영화", "서비스·관광": "여행", "경영·금융": "금융/경제"
};

// https://heyzine.com 주소만 통과시키고, 아니면 null
function heyzineURL(v) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" && /(^|\.)heyzine\.com$/i.test(u.hostname) ? u.href : null;
  } catch {
    return null;
  }
}

// Heyzine 공개 정보에서 실제 표지 이미지를 가져오고 브라우저에 기억해 둔다
const COVER_KEY = "dream_covers_v1";
let coverCache = {};
try { coverCache = JSON.parse(localStorage.getItem(COVER_KEY)) || {}; } catch {}

async function getCover(url) {
  if (coverCache[url]) return heyzineURL(coverCache[url]);
  const res = await fetch("https://heyzine.com/api1/oembed?format=json&url=" + encodeURIComponent(url), { credentials: "omit" });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const img = heyzineURL((await res.json()).thumbnail_url);
  if (img) {
    coverCache[url] = img;
    try { localStorage.setItem(COVER_KEY, JSON.stringify(coverCache)); } catch {}
  }
  return img;
}
