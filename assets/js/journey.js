// 두부쌤 진로 플랫폼 공통 기능 : 여행지 목록, 상단 메뉴, 여권 도장
// 링크, 반 게시판, 활동 이름은 관리자 페이지의 [화면 관리]에서 바꿉니다. 아래 값은 아직 바꾸지 않았을 때 쓰는 처음 값입니다.
(() => {
  "use strict";
  AbortSignal.timeout ??= ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; }; // 몇 해 지난 휴대폰
  CanvasRenderingContext2D.prototype.roundRect ??= function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); }; // 2023년 이전 아이패드에서도 '이미지 저장'이 되도록
  // 글꼴은 student.js가 화면 맨 앞에서 받기 시작함. 그 파일이 없는 화면에서만 여기서 받음
  if (!document.getElementById("journeyFont")) document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css", media: "print", onload() { this.media = "all"; } }));
  const BASE = new URL("../../", document.currentScript.src).href, VER = new URL(document.currentScript.src).search; // VER : 이 파일을 부른 주소의 ?v= 값. 여기서 부르는 파일도 같은 값을 붙임

  const LINKS = {
    tinker: "https://sites.google.com/view/tofu1/%ED%99%88",
    ctool: "https://ctool.co.kr/student/TOFU",
    padlet: "https://padlet.com/tofustart/dream2026",
    high: "https://padlet.com/tofustart/high", // 고등학교 갤러리 (고등학교 홍보포스터 만들기)
    zep: "https://zep.us/play/8LpVMR"
  };

  // 수업도구 탭과 메인 화면에 나오는 수업도구 (새 창으로 열림). board가 있으면 로그인한 학생의 반 게시판으로 바로 갑니다.
  const TOOLS = [
    { name: "띵커벨", board: "tinker", desc: "수업 활동 결과 올리기", pose: "cheer", color: "b-yellow" },
    { name: "퀴즈 제작", board: "quiz", desc: "퀴즈 제작하고 같이 풀기", pose: "thumb", color: "b-green" },
    { name: "클래스툴", href: LINKS.ctool, desc: "수업에 실시간으로 참여하기", pose: "happy", color: "b-blue" },
    { name: "패들렛", href: LINKS.padlet, desc: "꿈 갤러리에서 친구들의 꿈 구경하기", pose: "star", color: "b-pink" }
  ];

  // 학급 게시판 (학년-반)
  const BOARDS = {
    tinker: {
      "1-1": "https://b.tkbell.co.kr/tkboard/woi/1306793/b1NE5TjP1n.do?pageSeq=1093318",
      "1-2": "https://b.tkbell.co.kr/tkboard/woi/1306793/a62LpRIX6X.do?pageSeq=1093388",
      "1-3": "https://b.tkbell.co.kr/tkboard/woi/1306793/stGnGwC9f7.do?pageSeq=1093392",
      "1-4": "https://b.tkbell.co.kr/tkboard/woi/1306793/5q56518vEV.do?pageSeq=1295788",
      "1-5": "https://b.tkbell.co.kr/tkboard/woi/1306793/tA305sgGu4.do?pageSeq=1093401",
      "1-6": "https://b.tkbell.co.kr/tkboard/woi/1306793/dstDjy6H6o.do?pageSeq=1093404"
    },
    quiz: {
      "1-1": "https://b.tkbell.co.kr/tkboard/woi/1306793/r47y88zL28.do?pageSeq=2143328",
      "1-2": "https://b.tkbell.co.kr/tkboard/woi/1306793/naY0vFv722.do?pageSeq=2038699",
      "1-3": "https://b.tkbell.co.kr/tkboard/woi/1306793/59ly3aXJXw.do?pageSeq=2053539",
      "1-4": "https://b.tkbell.co.kr/tkboard/woi/1306793/G3v3fDn1K9.do?pageSeq=2045082",
      "1-5": "https://b.tkbell.co.kr/tkboard/woi/1306793/TQKefA1qlM.do?pageSeq=2173712",
      "1-6": "https://b.tkbell.co.kr/tkboard/woi/1306793/781cuBRDXE.do?pageSeq=2053538"
    }
  };

  const STOPS = [
    { id: "compass", pose: "heart", goals: ["me"], zone: "act", name: "꿈 동사 나침반", href: "class/compass/index.html", desc: "가슴 뛰는 동사로 나에게 맞는 직업 찾기" },
    { id: "library", pose: "read", goals: ["job"], zone: "act", name: "나의 꿈이야기 전시관", href: "class/library/index.html", desc: "친구들의 진로 전자책 읽고 내 책 등록하기" },
    { id: "train", pose: "mega", goals: ["job", "with"], zone: "act", name: "2075 미래행 열차", href: "class/train/index.html", desc: "미래 유망직업을 찾아 퀴즈로 만들기" },
    { id: "navi", pose: "guide", goals: ["school"], zone: "act", name: "고교 길찾기 내비", href: "class/navi/index.html", desc: "나의 관심과 강점에 어울리는 고등학교 찾기" },
    { id: "agency", pose: "happy", goals: ["school", "with"], zone: "act", name: "우리 모둠 고교 여행사", href: "class/agency/index.html", desc: "모둠이 함께 조사하고 홍보 포스터 만들기" },
    { id: "poster", pose: "mega", goals: ["school"], zone: "act", name: "고등학교 홍보포스터 만들기", href: "class/poster/index.html", desc: "고등학교 하나를 골라 나만의 홍보 포스터 만들기" },
    { id: "vote", pose: "star", goals: ["with"], zone: "act", name: "두근두근 투표소", href: "class/vote/index.html", desc: "후보 등록부터 연설, 투표, 결과 발표까지" },
    { id: "compare", pose: "calm", goals: ["job", "me"], zone: "act", name: "직업 비교 저울", href: "activity/compare.html", desc: "마음 가는 직업 두 개를 저울에 올려 비교하기" },
    { id: "roadmap", pose: "guide", goals: ["me", "school"], zone: "act", name: "나의 진로 로드맵", href: "activity/roadmap.html", desc: "그동안 찾은 답을 모아 앞으로의 길을 한 장으로 그리기" },
    { id: "auction", pose: "star", goals: ["me", "with"], zone: "game", name: "가치 보물 경매장", href: "game/auction.html", desc: "여행 경비로 나에게 소중한 직업 가치 낙찰받기" },
    { id: "detective", pose: "peek", goals: ["job"], zone: "game", name: "직업 탐정 사무소", href: "game/detective.html", desc: "단서를 하나씩 열어 어떤 직업인지 추리하기" },
    { id: "album", pose: "sit", goals: ["job", "me"], zone: "game", name: "직업 수집 앨범", href: "game/album.html", desc: "찾아낸 직업 카드를 모으고 관심 유형 살펴보기" },
    { id: "dice", pose: "cheer", goals: ["with", "me"], zone: "game", name: "인생 여행 주사위", href: "game/dice.html", desc: "주사위를 굴리며 진로 갈림길에서 선택하기" },
    { id: "prep", pose: "calm", goals: ["talk"], zone: "care", name: "상담 짐 꾸리기", href: "counsel/index.html#prep", desc: "상담 전에 하고 싶은 이야기를 정리하기" },
    { id: "booking", pose: "bunny", goals: ["talk"], zone: "care", name: "두부쌤 상담 정류장", href: "counsel/booking/index.html", desc: "원하는 날짜와 시간을 골라 상담 신청하기" },
    { id: "postcard", pose: "power", goals: ["me", "talk"], zone: "care", name: "하루 한 장 진로 엽서", href: "passport/index.html#postcard", desc: "하루에 질문 하나, 30일 동안 나를 알아가기" }
  ];

  // 미니 게임 (도장 없음, https로 시작하는 주소는 새 창으로 열림). 진로게임 페이지와 메인 화면 전체 보기의 맨 뒤에 나옵니다.
  const MINI = [
    { name: "진진가 퀴즈방", href: "game/jinjinga.html", desc: "진짜 둘, 가짜 하나! 문제를 내고 친구의 가짜를 찾아 최고 득점자 되기", pose: "wink" },
    { name: "여진이와 도장 팡팡", href: "https://muse.ai/s/yeoni-dojang-pangpang-ey6xexhxzxwxwkx0i/IV9AEku5H-zfzbZoSrWJR19ZClxWbyExiF5qcnbziEc", desc: "30초 동안 튀어나오는 여진이를 빠르게 찾아 도장 찍기", pose: "happy" }
  ];

  // 진로 여행 다섯 걸음 : 탭이 달라도 뜻이 이어지는 활동을 한 걸음으로 묶음. 처음 화면, 진로활동, 활동 맨 아래의 '다음 활동'이 모두 이 순서를 씀
  // 이름과 설명은 처음 화면(index.html)의 path-… 항목과 같아야 함. 관리자 페이지의 [화면 관리 > 처음]에서 이름, 순서, 걸음마다 넣을 활동을 바꿈
  const PATH = [
    ["path-me", "나를 알아보기", ["compass", "auction", "postcard"]],
    ["path-job", "직업 만나기", ["album", "detective", "compare", "library", "train"]],
    ["path-school", "고등학교 찾기", ["navi", "poster", "agency"]],
    ["path-talk", "함께 이야기하기", ["prep", "booking", "dice", "vote"]],
    ["path-plan", "나의 길 그리기", ["roadmap"]]
  ].map(([id, name, stops]) => ({ id, name, stops }));

  // 이웃 여행지 (다른 곳에서 만든 진로 사이트, 새 창으로 열림). 진로게임 화면에 나오고, 관리자가 고른 것은 메인 화면에도 나옵니다.
  // 새 사이트는 관리자 페이지의 [화면 관리 > 진로게임 > 이웃 여행지]에서 넣습니다. 아래 번호(1부터)는 저장된 순서와 이어지니 바꾸지 않습니다.
  const NEAR = [
    ["진로 도감", "민정쌤과 함께 직업과 학과 도감 채우기", "https://claude.ai/code/artifact/932d9687-c6bf-405b-90db-8a06bb188be7"],
    ["직업계고 대모험", "민정쌤과 함께 특성화고와 마이스터고 탐험하기", "https://claude.ai/code/artifact/12fb1db3-af1f-4177-af5f-dcedc41062d3"],
    ["진로 단서 30", "30일 동안 나에 대한 단서 모으기", "https://ddasik76-cmd.github.io/career-clue-30/"],
    ["직업 가치관 경매", "선생님이 방을 만들고 각자 기기로 참여하는 경매", "https://career-auction.web.app/"],
    ["진로·진학 추천 도서 찾기", "희망 학과와 교과에 맞는 책 찾기", "https://www.campusmentor.co.kr/web/library300/index.html"]
  ].map(([t, b, h], i) => ({ id: "near-site-" + (i + 1), t, b, h }));

  // 상담을 신청하기 전에 알아 둘 것. 진로상담 화면과 신청 화면에 똑같이 나옵니다. 관리자 페이지의 [화면 관리 > 진로상담]에서 고칩니다.
  const CARE = [
    ["비밀은 어디까지 지켜지나요?", "상담에서 나눈 이야기는 두부쌤이 비밀로 지켜요. 다만 지도에 필요할 때는 상담 일정과 결과를 담임선생님과 나눌 수 있어요. 나나 다른 사람이 다칠 수 있는 일은 안전을 위해 도와줄 어른에게 알려요."],
    ["신청이 됐는지 어떻게 확인하나요?", "‘내 예약’에서 이름과 예약 비밀번호를 넣어요. ‘신청 접수’는 두부쌤이 확인하는 중이고, ‘일정 확정’이면 그 시간에 오면 돼요. 자동 알림은 가지 않으니 상담 전날 한 번 더 확인해요."],
    ["바꾸거나 취소하고 싶어요", "‘내 예약’에서 ‘시간 바꾸기’나 ‘예약 취소’를 눌러요. 못 오게 되면 미리 취소해 주세요. 그 자리를 기다리는 친구가 쓸 수 있어요. 비밀번호를 잊었다면 두부쌤께 직접 말해요."],
    ["신청할 시간이 없어요", "새 시간이 열리거나 누가 취소하면 신청 화면의 달력에 초록색으로 나와요. 기다리는 동안 ‘두부쌤께 편지’에 원하는 요일과 시간을 남겨 두면 좋아요."]
  ].map(([t, b], i) => ({ id: "care-rule-" + (i + 1), t, b }));

  // 바깥 사이트에 들어갈 때 알아 둘 것 (2026년 12월에 직접 열어 보고 적음). ‘새 창’은 바깥 링크에 저절로 붙습니다.
  const HINTS = { "b.tkbell.co.kr": "별명 사용", "zep.us": "별명 사용", "ctool.co.kr": "번호·이름 입력", "padlet.com": "로그인 없이 보기", "career-auction.web.app": "방 번호 필요" };
  const tips = url => { let h = ""; try { h = new URL(url).hostname; } catch { return ""; } return `<span class="tips"><i>새 창</i>${HINTS[h] ? `<i>${HINTS[h]}</i>` : ""}</span>`; };
  const addTips = () => document.querySelectorAll(".links a[target=_blank]").forEach(a => { if (!a.querySelector(".tips")) a.insertAdjacentHTML("beforeend", tips(a.href)); });

  // ---------- 관리자가 고친 사이트 내용 : 이 기기에 남은 값을 바로 입히고, 새 값이 오면 다시 입힘 ----------
  const META = { name: "천안서여중 메타버스", desc: "우리 학교를 그대로 옮긴 가상 공간이에요. 새 창으로 열리고, 이름 칸에는 별명을 적어요." };
  const CLASSES = ["1반", "2반", "3반", "4반", "5반", "6반"], GROUPS = ["1모둠", "2모둠", "3모둠", "4모둠", "5모둠"];
  const PLAN = {
    note: "2026년 10월 ~ 2027년 1월에 진행하는 2027학년도 고입 일정이에요. 흐린 줄은 지난 일정이에요. 과학고는 더 일찍 시작해요. 다음 해 날짜는 달라지니 새 공고를 꼭 확인하세요. (출처: 충남교육청 고입전형 누리집, 2026년 12월 25일 확인)",
    rows: [
      ["10월 19일 ~ 22일", "예술고, 체육고, 마이스터고, 고등기술학교, 각종학교", "원서 접수 (발표 11월 4일)", "2026-11-04"],
      ["11월 30일", "특성화고, 자율형 사립고, 외국어고, 일반고", "내신 성적 산출 기준일", "2026-11-30"],
      ["12월 2일 ~ 3일", "특성화고, 일반고 특성화학과", "원서 접수 (발표 12월 8일)", "2026-12-08"],
      ["12월 8일 ~ 10일", "자율형 사립고, 외국어고", "원서 접수 (발표 12월 31일)", "2026-12-31"],
      ["12월 9일 ~ 10일", "일반고(학교장전형), 자율형 공립고", "원서 접수 (발표 12월 15일)", "2026-12-15"],
      ["12월 9일 ~ 10일", "일반고(교육감전형)", "원서 접수 (발표 1월 6일)", "2027-01-06"],
      ["1월 15일", "일반고(교육감전형)", "학교 배정 발표 (17시)", "2027-01-15"],
      ["1월 18일 ~ 20일", "특성화고, 자율형 사립고, 외국어고, 일반고(학교장전형) 등", "추가모집 접수와 전형", "2027-01-20"],
      ["1월 21일", "일반고(교육감전형)", "예비소집 (14시)", "2027-01-21"]
    ].map(([when, school, what, end]) => ({ when, school, what, end }))
  };
  const copyOf = v => JSON.parse(JSON.stringify(v));
  const FIRST = copyOf({ LINKS, TOOLS, BOARDS, STOPS, MINI, META, CLASSES, GROUPS });
  const EVERY = STOPS.slice(); // 숨긴 활동까지 모두 (도장과 주소를 찾을 때 씀)
  const TINT = [["cheer", "b-yellow"], ["thumb", "b-green"], ["happy", "b-blue"], ["star", "b-pink"]];
  // 화면을 깨뜨리는 글자는 비슷한 모양으로 바꿈 (글, 그림, 화면 어디에 써도 안전하게)
  const safe = v => String(v ?? "").replace(/[<>&"']/g, c => ({ "<": "〈", ">": "〉", "&": "＆", '"': "”", "'": "’" }[c]));
  const list = (to, from) => to.splice(0, to.length, ...from);
  let site = {};
  function dress(v) {
    site = v && typeof v === "object" ? v : {};
    // 설문조사 탭을 만들기 전에 진로활동 탭에 넣어 둔 설문 주소. 설문조사 탭을 한 번 저장할 때까지 그대로 이어 씀
    const early = Object.entries(site.pages?.act?.items || {}).filter(([id]) => id.startsWith("record-"));
    if (early.length && !site.pages.survey) site = { ...site, pages: { ...site.pages, survey: { items: Object.fromEntries(early) } } };
    Object.assign(LINKS, FIRST.LINKS, Object.fromEntries(Object.entries(site.links || {}).filter(x => x[1])));
    if (site.boards) ["tinker", "quiz"].forEach(k => { BOARDS[k] = Object.fromEntries(site.boards.filter(r => r[k]).map(r => [r.room, r[k]])); }); else Object.assign(BOARDS, copyOf(FIRST.BOARDS));
    list(TOOLS, site.tools ? site.tools.map((t, i) => t.hide ? null : ({ name: safe(t.name), desc: safe(t.desc), pose: TINT[i % 4][0], color: TINT[i % 4][1], ...(t.href.startsWith("board:") ? { board: t.href.slice(6) } : { href: t.href }) })).filter(Boolean) : copyOf(FIRST.TOOLS).map(t => t.name === "클래스툴" ? { ...t, href: LINKS.ctool } : t.name === "패들렛" ? { ...t, href: LINKS.padlet } : t));
    Object.assign(META, FIRST.META, site.meta);
    EVERY.forEach(s => Object.assign(s, FIRST.STOPS.find(x => x.id === s.id), { hide: false }));
    if (site.stops) site.stops.forEach(v => { const s = EVERY.find(x => x.id === v.id); if (s) Object.assign(s, { name: safe(v.name), desc: safe(v.desc), hide: v.hide }); });
    const order = (site.stops || []).map(v => v.id), at = s => { const i = order.indexOf(s.id); return i < 0 ? 99 : i; };
    list(STOPS, EVERY.filter(s => !s.hide).sort((a, b) => at(a) - at(b)));
    list(MINI, site.mini ? site.mini.map((m, i) => m.hide ? null : ({ name: safe(m.name), desc: safe(m.desc), href: m.href, pose: ["wink", "happy", "cheer", "star"][i % 4] })).filter(Boolean) : copyOf(FIRST.MINI));
    list(CLASSES, site.classes || FIRST.CLASSES);
    list(GROUPS, site.groups ? Array.from({ length: site.groups }, (_, i) => `${i + 1}모둠`) : FIRST.GROUPS);
  }
  // 모둠 활동과 전시관의 반, 모둠 고르기 칸 채우기 (data-rooms, data-groups)
  function fillRooms(root = document) {
    root.querySelectorAll("a[data-to]").forEach(a => { a.href = LINKS[a.dataset.to]; });
    [["rooms", CLASSES], ["groups", GROUPS]].forEach(([k, names]) => root.querySelectorAll(`select[data-${k}]`).forEach(el => {
      const now = el.value, keep = [...el.options].filter(o => !names.includes(o.value) && !/^([1-3]학년 )?\d+(반|모둠)$/.test(o.value));
      el.replaceChildren(...keep, ...names.map(n => new Option(n, n)));
      if ([...el.options].some(o => o.value === now)) el.value = now;
    }));
  }

  // ---------- 화면 관리 : 관리자가 탭과 대상별로 숨기고, 고치고, 새로 넣은 것을 화면에 입힘 ----------
  // 화면(HTML)의 이름표 : body data-pg 화면, data-part 덩어리, data-list 목록, data-item 항목, data-kind 새로 넣을 때의 모양, data-stay 숨길 수 없음
  // site.pages[화면] = { menu, parts, items, order, adds, secs }. s가 h면 숨김, x면 지움. t 제목, b 설명, m 위쪽 작은 글, h 주소
  const own = k => (site.pages || {})[k] || {};
  const gone = (k, id) => Boolean((own(k).items || {})[id]?.s);
  const plain = el => el && !el.children.length ? el : null;
  const webUrl = v => /^https?:\/\/[^\s"'<>]+$/.test(v || "") ? v : "";
  // 고칠 수 있는 글자가 들어 있는 자리. 안에 단추나 전화번호가 있는 글은 건드리지 않음
  function bits(el) {
    if (el.dataset.part) {
      if (el.dataset.part === "hero") return { m: plain(el.querySelector(".sign")), t: el.querySelector(".lettering"), b: plain(el.querySelector(".bubble")) };
      const mine = q => [...el.querySelectorAll(q)].find(x => x.closest("[data-part]") === el);
      return { t: plain(mine(".band-head h2, .sub-title")), b: plain(mine(".band-head p")) };
    }
    if (!el.children.length) return { t: el };
    const a = el.querySelectorAll("a"), text = q => [...el.querySelectorAll(q)].find(plain);
    return { t: plain(el.querySelector("h3,b")), b: text("p") || text("a>span") || text(".cap small"), h: a.length === 1 && a[0].id !== "support" && webUrl(a[0].getAttribute("href")) ? a[0] : null };
  }
  const first = new WeakMap(); // 화면에 처음 적혀 있던 글자
  function word(el, v, link) {
    if (!el || (!v && !first.has(el))) return;
    if (!first.has(el)) first.set(el, link ? el.getAttribute("href") : el.innerHTML);
    if (link) { el.setAttribute("href", v || first.get(el)); return; }
    if (!v) { el.innerHTML = first.get(el); return; }
    el.textContent = v;
    if (el.classList.contains("lettering")) { // 큰 제목은 마지막 낱말에 색을 넣음
      const at = v.lastIndexOf(" ") + 1; el.textContent = v.slice(0, at); el.append(Object.assign(document.createElement("span"), { className: "r", textContent: v.slice(at) }));
    }
  }
  // 올린 지 7일이 안 된 글과 링크에 붙는 'new'. 관리자가 넣은 항목은 번호(a + 넣은 시각)에서 날짜를 읽음
  const isNew = at => { const n = Date.now() - (typeof at === "number" ? at : Date.parse(at)); return n > -36e5 && n < 7 * 864e5; };
  const newTag = at => isNew(at) ? ' <span class="new">new</span>' : "";
  // 날짜 : 처음 화면, 소식마을, 보호자 화면, 관리자 화면이 모두 이 함수로 적음. day는 글을 올린 날, meetDay는 만나는 날(예: 2027-01-05 19:00)
  const day = at => { const d = new Date(at); return isNaN(d) ? "" : d.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" }); };
  const meetDay = v => { const [d, time = ""] = String(v || "").split(" "), x = new Date(d + "T00:00"); return isNaN(x) ? "" : `${x.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "long" })} ${time}`.trim(); };
  // 처음 화면에 보일 소식 : 이달의 질문, 다가오는 만남, 새 소식을 하나씩 골라 세 개까지. 소식마을에서 새 글을 받아도 함께 바꿔 두 화면이 같은 내용을 보여 줌
  const TOWN = "happy_journey_town", HOME = ["month", "meet", "news", "info"];
  const news = {
    get: () => { try { const v = JSON.parse(localStorage.getItem(TOWN)); return v?.v === 2 ? v : { t: 0, list: [] }; } catch { return { t: 0, list: [] }; } },
    put: list => { try { localStorage.setItem(TOWN, JSON.stringify({ v: 2, t: Date.now(), list })); } catch { /* 저장이 막힌 기기 */ } return list; },
    pick: posts => {
      const open = posts.filter(p => !p.parent && HOME.includes(p.kind) && (!p.status || p.status === "ok")), now = window.Student.now(), late = (a, b) => a.at < b.at ? 1 : -1;
      const meet = open.filter(p => p.kind === "meet" && p.meet_at >= now).sort((a, b) => a.meet_at < b.meet_at ? -1 : 1)[0], fresh = open.filter(p => p.kind === "news" || p.kind === "info").sort(late);
      return [open.filter(p => p.kind === "month").sort(late)[0], meet, ...fresh].filter(Boolean).slice(0, 3).map(p => ({ kind: p.kind, title: p.title, at: p.at, meet_at: p.meet_at || "" }));
    }
  };
  const bornAt = id => /^a[0-9a-z]{9,11}$/.test(id) ? parseInt(id.slice(1, 9), 36) : NaN;
  const make = (tag, cls, ...kids) => { const el = document.createElement(tag); if (cls) el.className = cls; el.append(...kids.filter(k => k !== null)); return el; };
  function fresh(kind, v) {
    const url = webUrl(v.h), go = (cls, ...kids) => { const a = make(url ? "a" : "div", cls, ...kids); if (url) Object.assign(a, { href: url, target: "_blank", rel: "noopener noreferrer" }); return a; };
    let el;
    if (kind === "talk") el = make("li", "", v.t);
    else if (kind === "link") el = make("li", "", go("", make("b", "", v.t), make("span", "", v.b || "")));
    else if (kind === "spot") { const img = Object.assign(document.createElement("img"), { src: BASE + "assets/img/happy.webp", alt: "", loading: "lazy" }); el = make("li", "", go("spot act", make("span", "pic", img), make("span", "txt", make("span", "tag", url ? "새 창으로 열려요" : "안내"), make("h3", "", v.t), make("p", "", v.b || "")))); }
    else el = make("div", kind === "card" ? "card" : "extra-card", make("h3", "", v.t), v.b ? make("p", "", v.b) : null, url ? make("div", "btns", go("btn", "바로가기")) : null);
    el.dataset.item = v.id; el.dataset.added = "";
    if (isNew(bornAt(v.id))) (el.querySelector("h3,b") || el).append(" ", make("span", "new", "new"));
    return el;
  }
  // 학생이 쓸 수 있는 설문 : 관리자가 주소를 넣고 숨기지 않은 것만. 처음 화면과 설문조사 화면이 같은 기준을 씀
  const FORM = "https://docs.google.com/forms/"; // 주소를 넣기 전의 빈자리
  const surveys = () => { const v = own("survey"); return v.parts?.surveys?.s ? [] : ["test", "career", "lesson", "club"].map(id => ({ id, ...(v.items || {})["record-" + id] })).filter(x => !x.s && webUrl(x.h) && x.h !== FORM).map(x => ({ id: x.id, url: x.h })); };
  // 다섯 걸음 : 관리자가 바꾼 이름, 순서, 활동을 입힌 목록. all이 참이면 숨긴 걸음도 넣음 (관리자 화면). 어느 걸음에도 없는 활동은 원래 걸음에 넣음
  function steps(all) {
    const v = own("home"), order = v.order || {}, moved = new Map();
    PATH.forEach(p => (order[p.id] || []).forEach(id => moved.set(id, p.id)));
    const at = p => { const i = (order.path || []).indexOf(p.id); return i < 0 ? 99 : i; };
    return PATH.map(p => {
      const e = (v.items || {})[p.id] || {}, ids = [...(order[p.id] || []), ...p.stops.filter(id => !moved.has(id))];
      return { id: p.id, name: e.t || p.name, off: Boolean(e.s), stops: ids.map(id => EVERY.find(s => s.id === id)).filter(s => s && (all || !s.hide)) };
    }).filter(p => all || !p.off).sort((a, b) => at(a) - at(b));
  }
  // 활동마다 붙이는 선생님 안내 글. 관리자 페이지의 [한눈에 보기 > 안내 글]에서 적음
  const memoOf = id => { const v = (own("act").items || {})["note-" + id] || {}; return v.b && !v.s ? { text: v.b, url: webUrl(v.h) } : null; };
  // 이웃 여행지와 상담 안내 : 처음 목록은 위의 NEAR와 CARE에서 채움. 관리자 페이지도 화면 파일을 읽을 때 같은 목록을 씀
  const fillNear = doc => [["near-site", NEAR], ["care-rule", CARE]].forEach(([id, list]) => doc.querySelectorAll(`[data-list="${id}"]`).forEach(box => { if (!box.children.length) box.append(...list.map(v => { const el = fresh(box.dataset.kind, v); delete el.dataset.added; return el; })); }));
  // 메인 화면의 이웃 여행지 : 관리자가 고른 번호(pages.game.order["home-pick"])를 진로게임 화면의 순서대로 보여 줌. 숨기거나 지운 곳은 빠짐
  function nearHome() {
    const box = document.getElementById("nearHome"); if (!box) return;
    const v = own("game"), pick = (v.order || {})["home-pick"] || [], order = [...((v.order || {})["near-site"] || []), ...NEAR.map(x => x.id)], at = x => { const i = order.indexOf(x.id); return i < 0 ? 999 : i; };
    const all = [...NEAR.map(x => { const e = (v.items || {})[x.id] || {}; return { id: x.id, t: e.t || x.t, b: e.b || x.b, h: webUrl(e.h) || x.h, s: e.s }; }), ...(v.adds || []).filter(x => x.l === "near-site")];
    box.replaceChildren(...all.filter(x => pick.includes(x.id) && !x.s).sort((a, b) => at(a) - at(b)).map(x => fresh("link", x)));
    box.closest("section").hidden = !box.children.length || Boolean(v.parts?.near?.s);
  }
  function arrange() {
    fillNear(document);
    const k = document.body.dataset.pg, main = document.getElementById("main"); if (!k || !main) return;
    const v = own(k), parts = v.parts || {}, items = v.items || {}, off = (el, on) => el.toggleAttribute("data-off", Boolean(on));
    document.querySelectorAll("[data-added]").forEach(el => el.remove());
    nearHome();
    if (!document.body.dataset.stop) (v.secs || []).forEach(s => { // 새 구역은 원래 화면에만 (상담 신청 화면은 안내 글만 함께 씀)
      const box = make("div", "extra-list"); box.dataset.list = s.id; box.dataset.kind = "extra";
      const el = make("section", "band", make("div", "wrap", make("div", "band-head", make("h2", "", s.t), s.b ? make("p", "", s.b) : null), box));
      el.dataset.part = s.id; el.dataset.added = ""; main.append(el); off(el, s.s);
    });
    const byLink = k === "home" && new URLSearchParams(location.search).has("plan"); // 수업 링크로 들어오면 오늘의 일정은 늘 보임
    document.querySelectorAll("[data-part]:not([data-added])").forEach(el => {
      const p = parts[el.dataset.part] || {}, b = bits(el);
      off(el, p.s && !("stay" in el.dataset) && !(byLink && el.dataset.part === "plan")); word(b.m, p.m); word(b.t, p.t); word(b.b, p.b);
    });
    document.querySelectorAll("[data-list]").forEach(box => {
      const id = box.dataset.list;
      (v.adds || []).filter(a => a.l === id).forEach(a => { const el = fresh(box.dataset.kind, a); off(el, a.s); box.append(el); });
      const all = [...box.children].filter(el => el.dataset.item), was = first.get(box) || all.filter(el => !("added" in el.dataset)).map(el => el.dataset.item);
      first.set(box, was);
      const order = [...((v.order || {})[id] || []), ...was], at = el => { const i = order.indexOf(el.dataset.item); return i < 0 ? 999 : i; };
      [...all].sort((a, b) => at(a) - at(b)).forEach((el, i) => { if (box.children[i] !== el) box.insertBefore(el, box.children[i] || null); });
      all.forEach(el => { if ("added" in el.dataset) return; const p = items[el.dataset.item] || {}, b = bits(el); off(el, p.s); word(b.t, p.t); word(b.b, p.b); word(b.h, webUrl(p.h), true); });
    });
    document.querySelectorAll(".hop a[href^='#']").forEach(a => off(a, document.getElementById(a.hash.slice(1))?.hasAttribute("data-off")));
    document.querySelectorAll("[data-tab]").forEach(li => { const m = own(li.dataset.tab).menu || {}; off(li, m.hide); word(plain(li.querySelector("b")), m.name); });
    addTips();
  }

  // ---------- 저장 (이 기기에 먼저 저장하고, 로그인한 학생이면 student.js가 서버에 쌓음) ----------
  const me = window.Student?.me || null;
  const KEY = window.Student?.dataKey || "happy_journey_v1";
  let memory = {};
  const box = () => window.Student?.lesson ? sessionStorage : localStorage, LKEY = window.Student?.lesson ? "happy_journey_lesson_data" : KEY; // 수업 모드에서 해 본 것은 이 창에만 남기고, 수업을 끝내면 지움
  const load = () => { try { return JSON.parse(box().getItem(LKEY)) || {}; } catch { return memory; } };
  const save = patch => {
    const next = { ...load(), ...patch };
    // 서버는 한 사람의 여권을 45,000자까지 받음. 넘칠 것 같으면 가장 오래된 활동 기록부터 비움 (도장과 찾은 답은 그대로 둠)
    while ((next.log || []).length > 20 && JSON.stringify(next).length > 44000) next.log = next.log.slice(5);
    memory = next;
    try { box().setItem(LKEY, JSON.stringify(next)); } catch { /* 저장이 막힌 기기 */ }
    window.Student?.touch();
    return next;
  };
  const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let timer;
  function toast(msg) {
    let el = document.getElementById("journeyToast");
    if (!el) {
      el = Object.assign(document.createElement("div"), { id: "journeyToast", className: "toast journey-toast" });
      el.setAttribute("role", "status");
      document.body.append(el);
      void el.offsetWidth;
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  try { dress(JSON.parse(localStorage.getItem("happy_journey_season"))?.site); } catch { /* 처음 값 그대로 */ }
  addEventListener("journey:site", e => { dress(e.detail); fillRooms(); arrange(); paintMenu(); dispatchEvent(new Event("journey:data")); });
  const stop = id => EVERY.find(s => s.id === id);
  const stamped = id => Boolean((load().stamps || {})[id]);
  // 여권의 활동 기록 : { k: 고유 번호, s: 활동, d: 날짜, t: 한 줄 기록 }. 같은 날 같은 내용은 한 번만 남김
  function log(id, text = "") {
    const t = String(text).trim().slice(0, 120), d = today(), list = load().log || [];
    if (!stop(id) || list.some(l => l.s === id && l.d === d && l.t === t)) return false;
    save({ log: [...list, { k: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), s: id, d, t }].slice(-150) });
    window.Student?.attend?.(); // 도장팡팡 출석도장 (하루에 하나)
    return true;
  }
  // 활동을 마친 것 : 이때부터 '도장 받기'를 누를 수 있음. text는 여권의 '내가 찾은 답'에 남길 결과 (활동마다 가장 최근 것 하나)
  const isReady = id => stamped(id) || Boolean((load().ready || {})[id]);
  function ready(id, text = "") {
    if (!stop(id)) return;
    const d = load(), patch = {}, t = String(text).trim().slice(0, 300);
    if (!(d.ready || {})[id]) patch.ready = { ...d.ready, [id]: today() };
    if (t && d.results?.[id]?.t !== t) patch.results = { ...d.results, [id]: { d: today(), t } };
    if (Object.keys(patch).length) { save(patch); window.Student?.attend?.(); dispatchEvent(new Event("journey:stamp")); }
  }
  // 여권의 '내가 찾은 답' : 저장한 결과가 없으면(예전에 활동한 학생) 활동 기록의 글에서 찾음
  const FIND = [["compass", "나의 꿈 동사", /^핵심 동사: (.+?) \/ 고른 직업: /], ["compass", "고른 직업", /고른 직업: (.+)$/], ["navi", "관심 고등학교", /^관심 고등학교: (.+)$/], ["agency", "꿈꾸는 고등학교", /^꿈꾸는 고등학교: (.+)$/], ["poster", "홍보한 고등학교", /^홍보한 고등학교: (.+)$/], ["auction", "소중한 가치", /^소중한 가치: (.+)$/], ["album", "관심 직업", /^관심 직업: (.+)$/], ["train", "2075년 미래 직업", /^고른 미래 직업: (.+)$/], ["compare", "더 마음 가는 직업", /^더 마음 가는 직업: (.+?)(?: \/ 까닭: .*)?$/], ["roadmap", "이번 학기 실천", /이번 학기 실천: (.+)$/], ["library", "등록한 전자책", /^전자책 등록: (.+)$/], ["library", "읽은 작품", /^읽은 작품: (.+)$/]];
  const found = () => {
    const s = load();
    return FIND.map(([id, k, re]) => {
      const all = [...(s.results?.[id] ? [s.results[id]] : []), ...(s.log || []).filter(l => l.s === id).reverse()].filter(x => re.test(x.t)).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
      return all.length ? { id, k, v: re.exec(all[0].t)[1], d: all[0].d } : null;
    }).filter(Boolean);
  };
  // 여행 배지 : 도장 수에 따라 하나씩 열림. 마지막은 보이는 활동의 도장을 모두 모았을 때 (숨긴 활동은 빼고 셈). 완성한 날은 award에 남아 활동이 늘어도 상장은 그대로 있음
  const badges = () => { const n = STOPS.filter(s => stamped(s.id)).length, all = STOPS.length; return [[Math.min(3, all), "새싹 여행자"], [Math.min(7, all), "탐험 여행자"], [all, "두부 배지"]].map(([need, name], i) => ({ need, name, left: Math.max(0, need - n), on: n >= need || (i === 2 && Boolean(load().award)) })); };
  // 상담 준비 메모 : 상담을 신청하면 여권에 붙음 { k: 예약 번호 앞자리, d: 날짜, t: 시각, topic, q: 질문, bag: 상담 가방, note, after, s: 상태, u: 고친 때 }. 최근 다섯 장까지
  function memo(k, v, add) {
    const list = load().memos || [], old = list.find(m => m.k === k);
    if (!old && !add) return;
    if (old && Object.entries(v).every(([a, b]) => JSON.stringify(old[a]) === JSON.stringify(b))) return;
    save({ memos: [...list.filter(m => m !== old), { ...old, ...v, k, u: Date.now() }].sort((a, b) => a.d < b.d ? -1 : 1).slice(-5) });
  }
  const BAG = "happy_journey_bag"; // 상담 짐 꾸리기에서 고른 것. 이 창에만 잠깐 두었다가 상담을 신청하면 메모로 옮김
  const bag = { get: () => { try { return JSON.parse(sessionStorage.getItem(BAG)) || []; } catch { return []; } }, set: v => { try { v.length ? sessionStorage.setItem(BAG, JSON.stringify(v)) : sessionStorage.removeItem(BAG); } catch { /* 저장이 막힌 기기 */ } } };
  // 활동을 마쳤을 때 : 첫 번째면 도장을 찍고, 기록은 할 때마다 쌓음
  function stamp(id, text = "") { ready(id, text); return mark(id, text); }
  function mark(id, text = "") {
    if (!stop(id)) return false;
    window.Student?.attend?.();
    const first = !stamped(id);
    if (first) save({ stamps: { ...load().stamps, [id]: today() } });
    if (first || text) log(id, text);
    if (first && !load().award && STOPS.every(s => stamped(s.id))) { save({ award: today() }); toast("도장을 모두 모았어요! 여권에서 수료 배지와 상장을 받아요."); }
    else if (first) toast(`여권에 '${stop(id).name}' 도장을 찍었어요!${badges().some(b => b.on && !b.left && STOPS.filter(s => stamped(s.id)).length === b.need) ? " 새 배지도 열렸어요." : ""}`);
    dispatchEvent(new Event("journey:stamp"));
    return first;
  }
  // 창(dialog)이 열려 있으면 그 안에서 글을 골라야 복사가 됨
  async function copyIn(box, text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const t = Object.assign(document.createElement("textarea"), { value: text });
      box.append(t); t.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch { /* 무시 */ }
      t.remove(); return ok;
    }
  }

  const copy = text => copyIn(document.body, text);

  // 활동 카드 한 장 (tag를 넣으면 카드 위쪽 글자를 바꿈)
  const ZONE = { act: "진로활동", game: "진로게임", care: "진로상담" };
  const spot = (s, tag = ZONE[s.zone], more = "") => `<a class="spot ${s.zone}" href="${BASE + s.href}"><span class="pic"><img src="${BASE}assets/img/${s.pose}.webp" alt="" loading="lazy"></span><span class="txt">${stamped(s.id) ? '<span class="tag done">도장 받았어요</span>' : `<span class="tag">${tag}</span>`}<h3>${s.name}</h3><p>${s.desc}</p>${more}</span></a>`;

  const NEW = 'target="_blank" rel="noopener"', out = m => /^https:/.test(m.href);
  const miniSpot = m => `<a class="spot game" href="${out(m) ? m.href : BASE + m.href}"${out(m) ? " " + NEW : ""}><span class="pic"><img src="${BASE}assets/img/${m.pose}.webp" alt="" loading="lazy"></span><span class="txt"><span class="tag">미니 게임${out(m) ? " · 새 창" : ""}</span><h3>${m.name}</h3><p>${m.desc}</p></span></a>`;

  // ---------- 우리 반 게시판 : 로그인한 학생의 학년과 반으로 주소를 고름 ----------
  // 새 학년이 되어 반을 아직 고치지 않은 학생과 졸업생은 반을 알 수 없으므로 빈 값
  const myRoom = () => { const m = window.Student?.me; return m && +m.grade <= 3 && m.fresh !== false ? `${m.grade}-${+m.class_no}` : ""; };
  const roomName = k => k.replace("-", "학년 ") + "반";
  const myBoard = kind => BOARDS[kind][myRoom()] || "";
  // 수업도구의 링크 속성과, 어느 반으로 가는지 알리는 글자
  const toolLink = t => { const url = t.board ? myBoard(t.board) : t.href; return url ? `href="${url}" ${NEW}` : `href="#" data-board="${t.board}"`; };
  const toolRoom = t => t.board && myBoard(t.board) ? roomName(myRoom()) : "";
  // 반을 모를 때 : 선생님은 반을 고르고, 학생에게는 까닭을 알려 줌
  function askRoom(kind) {
    const tool = TOOLS.find(t => t.board === kind) || { name: "게시판" }, room = myRoom(), m = window.Student?.me;
    if (kind === "tinker" && m) return open(LINKS.tinker, "_blank", "noopener"); // 게시판이 없는 반은 띵커벨 첫 화면에서 고름
    const d = document.createElement("dialog");
    d.className = "rooms"; d.setAttribute("aria-labelledby", "roomsTitle");
    d.innerHTML = `<h2 id="roomsTitle">${tool.name}</h2>` + (!m ? `<p>학생은 자기 반으로 바로 가요. 선생님은 볼 반을 골라 주세요.</p><div class="btns">${Object.entries(BOARDS[kind]).map(([k, url]) => `<a class="btn" href="${url}" ${NEW}>${roomName(k)}</a>`).join("")}${LINKS[kind] ? `<a class="btn" href="${LINKS[kind]}" ${NEW}>${tool.name} 첫 화면</a>` : ""}</div>`
      : `<p>${+m.grade > 3 ? "재학생이 수업 시간에 쓰는 곳이에요." : room ? `${roomName(room)} ${tool.name} 방은 아직 없어요. 두부쌤께 말씀드려 주세요.` : "새 반을 먼저 알려 주면 우리 반으로 바로 갈 수 있어요."}</p>${+m.grade <= 3 && !room ? `<div class="btns"><a class="btn main" href="${BASE}passport/index.html">내 학년과 반 고치기</a></div>` : ""}`)
      + '<div class="btns"><button class="btn" type="button">닫기</button></div>';
    d.querySelector("button").onclick = () => d.close();
    d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  }
  document.addEventListener("click", e => { const a = e.target.closest?.("[data-board]"); if (a) { e.preventDefault(); askRoom(a.dataset.board); } });

  // 활동 결과를 그림으로 저장 : 그리는 코드(shot.js)는 단추를 처음 누를 때만 내려받음
  let shot;
  async function image(d) {
    const rows = (d.rows || []).map(([k, v]) => [k, String(v ?? "").trim()]).filter(r => r[1]);
    if (!rows.length) return toast("아직 저장할 내용이 없어요. 활동을 먼저 해 주세요.");
    toast("그림을 그리고 있어요.");
    try {
      await (shot ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement("script"), { src: BASE + "assets/js/shot.js" + VER, onload: ok, onerror: no }))));
      await window.Shot.open({ ...d, rows });
    } catch (e) { console.error(e); if (!window.Shot) shot = null; toast("이미지를 만들지 못했어요. 잠시 뒤 다시 해 주세요."); }
  }

  // 상단 메뉴의 순서와 이름. 이름은 모두 붙여 쓰고, 맨 뒤 칸은 휴대폰 아래쪽 메뉴에 나오는 짧은 이름
  const MENU = [["home", "처음", "index.html", "처음"], ["class", "수업도구", "class/index.html", "도구"], ["act", "진로활동", "activity/index.html", "활동"], ["game", "진로게임", "game/index.html", "게임"], ["care", "진로상담", "counsel/index.html", "상담"], ["town", "소식마을", "town/index.html", "마을"], ["survey", "설문조사", "survey/index.html", "설문"], ["pass", "나의여권", "passport/index.html", "여권"], ["stamp", "도장팡팡", "stamp/index.html", "도장"]];
  let paintMenu = () => {}; // 메뉴를 그리는 일은 siteFrame에서 맡음
  // 도장 수 : 화면마다 따로 세지 않고 STOPS 하나로 셈. zone을 넣으면 그 갈래만
  const tally = zone => { const all = STOPS.filter(s => !zone || s.zone === zone); return { n: all.filter(s => stamped(s.id)).length, all: all.length }; };
  // 로그아웃 : 남은 기록을 서버에 보낸 뒤 이 기기에 남은 것을 모두 지우고 로그인 화면으로 감. 하지 않았으면 false
  async function leave() {
    toast("남은 기록을 저장하고 로그아웃하고 있어요.");
    const out = await window.Student.logout() || (confirm("아직 서버에 저장하지 못한 기록이 있어요. 지금 로그아웃하면 그 기록은 사라져요. 그래도 로그아웃할까요?") && await window.Student.logout(true));
    if (out) location.replace(BASE + "join/index.html"); else toast("로그아웃하지 않았어요.");
    return Boolean(out);
  }
  const soon = () => { const p = (own("care").parts || {}).soon || {}; return p.b && !p.s ? p.b : ""; }; // 관리자가 적은 '다음 상담 시간이 열리는 때'
  window.Journey = { VER, steps, memoOf, surveys, FORM, soon, day, meetDay, news, tally, leave, ZONE, paintHow: () => paintHow(), get HOW() { return HOW; }, tips, toolTips: t => tips(t.board ? "https://b.tkbell.co.kr" : t.href), ready, isReady, found, badges, memo, bag, gone, bits, newTag, fillNear, MENU, BASE, image, LINKS, TOOLS, BOARDS, META, CLASSES, GROUPS, PLAN, EVERY, FIRST, fillRooms, get site() { return site; }, myRoom, myBoard, toolLink, toolRoom, STOPS, MINI, me, load, save, log, today, esc, toast, stop, stamp, stamped, spot, miniSpot, copy, copyIn, url: h => BASE + h };

  // ---------- 화면 틀 ----------
  const ICON = {
    home: '<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.500v-6h5v6"/>',
    class: '<path d="M12 6.500C10 5 7 4.500 3.500 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20"/>',
    act: '<circle cx="12" cy="12" r="8.500"/><path d="M15.500 8.500l-2.200 4.800-4.800 2.200 2.200-4.800z"/>',
    game: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.600"/>',
    care: '<path d="M12 4.500c-5 0-8.500 3-8.500 6.800 0 2.300 1.200 4.200 3.200 5.400L6 20.500l4.300-2.600c.6.1 1.100.1 1.700.1 5 0 8.500-3 8.500-6.700S17 4.500 12 4.500z"/>',
    survey: '<rect x="5" y="4.500" width="14" height="16" rx="2.500"/><path d="M9 3v3M15 3v3M8.500 13.500l2.300 2.300 4.700-5"/>',
    town: '<path d="M4 10v4a1 1 0 0 0 1 1h3l8 4.500V4.500L8 9H5a1 1 0 0 0-1 1z"/><path d="M19 9.500a4 4 0 0 1 0 5"/>',
    pass: '<rect x="5" y="3.500" width="14" height="17" rx="2.500"/><circle cx="12" cy="10.500" r="3"/><path d="M9 16.800h6"/>',
    stamp: '<path d="M9.800 13.500c.3-2.200-1.600-3.200-1.600-5.600a3.800 3.800 0 0 1 7.600 0c0 2.400-1.900 3.400-1.600 5.600"/><path d="M6.500 13.500h11a2 2 0 0 1 2 2v1.500h-15v-1.500a2 2 0 0 1 2-2zM5.500 20.500h13"/>'
  };
  const POP = { pass: ' class="hue hue-pass"', stamp: ' class="hue hue-stamp"' }; // 옅은 파스텔색 단추로 돋보이게 하는 메뉴
  const lesson = Boolean(window.Student?.lesson);
  const menu = () => MENU.filter(m => !lesson || !/^(town|pass|stamp)$/.test(m[0])).filter(m => !own(m[0]).menu?.hide).map(([k, name, to, short]) => { const mine = own(k).menu?.name; return [k, esc(mine || name), to, mine ? esc(mine.split(" ").pop()) : short]; });
  // 선생님이 쓰는 작은 문 : 화면 맨 아래 오른쪽 구석에 옅은 글씨로 둠. 숨긴 것이 아니라 눈에 덜 띄게 한 것이고, 들어가려면 수업용 번호나 관리자 비밀번호가 있어야 함
  // 수업 모드로 보는 동안에는 큰 화면에 비치므로 두지 않음
  const corner = () => { const p = document.createElement("p"); p.className = "corner"; p.innerHTML = `<a href="${BASE}lesson/index.html" title="수업 모드">수업</a><a href="${BASE}admin/index.html" title="관리자 페이지">관리</a>`; return p; };
  // 지금 로그인한 사람 : 상단 메뉴 오른쪽 끝에 본인 이름만 보여 줌. 다른 사람의 이름은 나오지 않고, 서버에 따로 묻지 않음
  function nameTag(top, zone) {
    const S = window.Student, box = top.querySelector(".signed");
    const teacher = S?.teacher && (zone === "admin" || !S.me), name = teacher ? "선생님" : zone === "admin" ? "" : S?.me ? S.me.name : lesson ? "수업 모드" : "";
    box.hidden = !name;
    if (!name) return;
    box.href = BASE + (teacher ? "admin/index.html" : lesson ? "lesson/index.html" : "passport/index.html");
    box.title = teacher ? "관리자 페이지" : lesson ? "수업 화면" : `${name}님의 나의여권`;
    box.innerHTML = `<span class="sr">지금 로그인한 사람: </span><b>${esc(name)}</b>${teacher || lesson ? "" : "<i>님</i>"}`;
  }
  function siteFrame(zone) {
    const plain = zone === "join" || zone === "guest" || zone === "lesson"; // 메뉴가 없는 화면
    const top1 = zone === "guest" ? "guest/" : zone === "lesson" || lesson ? "lesson/" : "";
    const link = (m, inner) => `<a${POP[m[0]] || ""} href="${BASE + m[2]}"${m[0] === zone ? ' aria-current="page"' : ""}>${inner}</a>`;
    const top = document.createElement("header");
    top.className = "site-top";
    top.innerHTML = `<a class="skip" href="#main">본문으로 건너뛰기</a><div class="wrap"><a class="brand" href="${BASE}${top1}index.html">${zone === "admin" ? "" : `<img src="${BASE}assets/img/face.webp" alt="">`}<span>두부쌤 진로 플랫폼 <small>행복한 진로 여행스케치</small></span></a><nav aria-label="주요 메뉴"></nav>${plain ? "" : `<a class="signed" hidden></a>`}</div>`;
    const desk = zone === "admin"; // 관리자 화면에서는 학생 메뉴 대신 '학생 화면 보기' 하나만 둠
    if (!plain) { const tag = () => nameTag(top, zone); tag(); ["journey:data", "journey:login"].forEach(e => addEventListener(e, tag)); }
    document.body.prepend(top);
    const foot = document.createElement("footer");
    foot.className = "site-foot";
    foot.innerHTML = `<div class="wrap">${zone === "admin" ? "" : `<img src="${BASE}assets/img/face.webp" alt="">`}<p><b>두부쌤 진로 플랫폼</b> 행복한 진로 여행스케치<br>${me ? `<a href="${BASE}passport/index.html">나의여권 보기</a>` : lesson ? "두부쌤 수업 모드로 보고 있어요." : zone === "guest" ? "보호자와 교직원을 위한 화면이에요." : "가입한 학생만 사용할 수 있어요."}</p>${lesson ? `<a href="${BASE}lesson/index.html">수업 화면으로</a>` : zone !== "admin" && (window.Student?.teacher || (zone === "guest" && !me)) ? `<a href="${BASE}admin/index.html">선생님 관리자 페이지</a>` : ""}</div>`;
    if (!lesson && !/^(admin|guest|lesson)$/.test(zone)) foot.append(corner());
    // 잘 보이는 관리자 링크는 선생님으로 로그인한 창과 보호자·선생님 입구에만 나옴. 학생 화면의 아래쪽에는 이름과 반도 적지 않음 (화면을 함께 볼 때를 위해)
    // 휴대폰에서만 보이는 아래쪽 메뉴
    const tabs = document.createElement("nav");
    tabs.className = "tabbar";
    tabs.setAttribute("aria-label", "아래쪽 메뉴");
    paintMenu = () => {
      if (plain) return;
      if (desk) { top.querySelector("nav").innerHTML = `<a href="${BASE}index.html">학생 화면 보기</a>`; return; }
      top.querySelector("nav").innerHTML = menu().slice(1).map(m => link(m, m[1])).join("");
      tabs.innerHTML = menu().map(m => link(m, `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[m[0]]}</svg>${m[3]}`)).join("");
    };
    paintMenu();
    document.body.append(foot);
    if (!plain && !desk) document.body.append(tabs);
  }
  // 도장을 받으며 한 줄 기록 남기기
  function note(id, done) {
    const d = document.createElement("dialog");
    d.className = "journey-note";
    d.setAttribute("aria-labelledby", "journeyNoteTitle");
    d.innerHTML = `<form method="dialog"><h2 id="journeyNoteTitle">${stop(id).name}</h2><label for="journeyNoteText">오늘 활동에서 발견한 것을 한 줄로 남겨 볼까요?</label><textarea id="journeyNoteText" rows="3" maxlength="120" placeholder="예: 나는 사람을 돕는 일이 좋다는 걸 알았어요."></textarea><div><button type="button" class="yes">${stamped(id) ? "여권에 기록하기" : "도장 받기"}</button><button type="button" class="no">닫기</button></div></form>`;
    const area = d.querySelector("textarea");
    d.querySelector("form").onsubmit = e => e.preventDefault();
    d.querySelector(".no").onclick = () => d.close();
    d.querySelector(".yes").onclick = () => {
      const text = area.value.trim();
      if (stamped(id) && !text) return area.focus();
      if (!mark(id, text)) toast("여권에 기록했어요."); // 직접 쓴 한 줄은 '내가 찾은 답'을 바꾸지 않음
      d.close(); done();
    };
    d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  }

  // 도장을 받으려면 마쳐야 하는 것
  const HOW = {
    compass: "핵심 동사 3개와 직업 하나를 고르고 활동 6까지 가면 도장을 받아요.", library: "작품을 한 편 펼쳐 읽거나 내 책을 등록하면 도장을 받을 수 있어요.",
    train: "퀴즈로 만들 직업을 고르고, 완성한 퀴즈를 붙여 넣거나 퀴즈 게시판을 열면 도장을 받을 수 있어요.", navi: "마지막 단계에서 관심 고등학교를 고르면 도장을 받아요.",
    agency: "6단계 평가를 저장하거나 ‘내가 꿈꾸는 고등학교’를 등록하면 도장을 받아요.", poster: "학교의 특징을 두 가지 이상 적고, 완성한 포스터를 불러오거나 고등학교 갤러리를 열면 도장을 받을 수 있어요.", vote: "후보로 등록하거나 투표를 마치면 도장을 받을 수 있어요.", booking: "상담을 신청하면 도장을 받아요.",
    auction: "‘혼자 하기’ 경매를 끝내고 소중한 가치를 하나 이상 골라 ‘여권에 기록하기’를 누르면 도장을 받아요.", detective: "사건 8건을 끝까지 풀면 도장을 받아요. 틀려도 괜찮아요.",
    album: "마음에 드는 직업 카드 3장을 ‘관심 직업’으로 담으면 도장을 받아요.", dice: "모든 팀이 꿈의 도시에 도착하면 도장을 받아요.",
    compare: "직업 두 개를 골라 네 가지를 모두 비교하고 까닭을 적으면 도장을 받아요.", roadmap: "이번 학기에 실천할 일을 하나 이상 적고 저장하면 도장을 받아요.",
    prep: "상담 가방에 하나 이상 담고 ‘내용 복사하기’를 누르면 도장을 받아요.", postcard: "질문에 답을 쓰고 엽서를 한 장 보내면 도장을 받아요."
  };
  // 도장 조건 한 줄 (data-how="활동") : 받기 전에는 조건, 채웠으면 누를 곳을 알려 주고, 받은 뒤에는 숨김
  const paintHow = () => document.querySelectorAll("[data-how]").forEach(el => {
    const id = el.dataset.how; el.hidden = lesson || Boolean(window.Student?.guest) || !stop(id) || stamped(id);
    el.innerHTML = isReady(id) ? "<b>도장을 받을 수 있어요!</b> 위쪽의 ‘도장 받기’를 눌러요." : `<b>도장 조건</b> ${HOW[id] || "활동을 마치면 도장을 받아요."}`;
  });
  ["journey:data", "journey:stamp"].forEach(e => addEventListener(e, paintHow));
  // 선생님 안내 글 한 줄 : 적어 둔 활동에만 나옴
  const paintMemo = () => document.querySelectorAll("[data-memo-of]").forEach(el => {
    const m = memoOf(el.dataset.memoOf); el.hidden = !m; if (!m) return;
    el.innerHTML = `<b>두부쌤 한마디</b> ${esc(m.text)}${m.url ? ` <a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">자료 열기</a>` : ""}`;
  });
  addEventListener("journey:data", paintMemo);
  const memoLine = id => { const p = document.createElement("p"); p.className = "how from-teacher"; p.dataset.memoOf = id; p.hidden = true; return p; };
  const howLine = id => { const p = document.createElement("p"); p.className = "how"; p.dataset.how = id; return p; };
  // 활동 화면 맨 아래 : 다음 활동, 여권으로 가기 (전체 메뉴는 위쪽 여행 표시줄에 있음)
  function nextBar(id, bare) {
    if (window.Student?.guest) return;
    const box = document.createElement("nav");
    box.className = "next-stop"; box.setAttribute("aria-label", "다음으로 갈 곳");
    const paint = () => {
      const way = steps(), mine = way.findIndex(p => p.stops.some(s => s.id === id)), from = Math.max(mine, 0);
      // 같은 걸음에 남은 활동을 먼저, 그다음은 이어지는 걸음의 활동
      const after = [...way.slice(from), ...way.slice(0, from)].flatMap(p => p.stops).filter(s => s.id !== id && s.id !== "booking" && STOPS.includes(s));
      const next = (!lesson && after.find(s => !stamped(s.id))) || after[0], done = !lesson && id && stamped(id), step = way[mine];
      const form = done && step && stop(id)?.zone === "act" && surveys().find(x => x.id === "career"), hid = k => own(k).menu?.hide;
      const more = lesson ? [] : [form && !hid("survey") ? ["survey/index.html", "활동 돌아보기 쓰기"] : null, done && !hid("care") ? ["counsel/index.html#prep", "상담에서 이야기하기"] : null].filter(Boolean);
      box.innerHTML = `<div><h2>${done ? "도장을 받았어요! 다음은 어디로 갈까요?" : "다음은 어디로 갈까요?"}</h2>${step && !lesson ? `<small>지금은 ‘${esc(step.name)}’ 걸음이에요. 이 걸음에서 ${step.stops.length}곳 가운데 ${step.stops.filter(s => stamped(s.id)).length}곳을 다녀왔어요.</small>` : ""}<p>${next ? `<a class="go" href="${BASE + next.href}">다음 활동 : ${next.name}</a>` : ""}${more.map(([u, t]) => `<a href="${BASE + u}">${t}</a>`).join("")}<a href="${BASE}${lesson ? "lesson" : "passport"}/index.html">${lesson ? "수업 화면으로" : "여권으로 가기"}</a></p></div>`;
    };
    paint(); ["journey:data", "journey:stamp"].forEach(e => addEventListener(e, paint));
    bare ? document.body.append(box) : document.getElementById("main").append(box);
  }

  // 기존 활동 페이지 위에 붙는 여행 표시줄
  function travelBar(id) {
    const s = stop(id), bar = document.createElement("div");
    bar.className = "travel-bar";
    const guest = Boolean(window.Student?.guest), home = guest ? "guest/index.html" : lesson ? "lesson/index.html" : "index.html";
    const back = guest ? [home, "보호자·교직원 입구"] : lesson ? [home, "수업 화면"] : s ? { act: ["activity/index.html", ZONE.act], game: ["game/index.html", ZONE.game], care: ["counsel/index.html", ZONE.care] }[s.zone] : ["admin/index.html", "관리자 페이지"];
    bar.innerHTML = `<a href="${BASE + home}">${s ? `<img src="${BASE}assets/img/face.webp" alt="처음 화면" width="40" height="40">` : ""}<span>두부쌤 진로 플랫폼 <small>행복한 진로 여행스케치</small></span></a><a href="${BASE + back[0]}"><i aria-hidden="true"></i>${back[1]}</a>`;
    if (s && !guest && !lesson) {
      const b = document.createElement("button");
      b.type = "button";
      const paint = () => { const ok = isReady(id); b.textContent = stamped(id) ? "기록 더하기" : ok ? "도장 받기" : "마치면 도장"; b.classList.toggle("wait", !ok); b.setAttribute("aria-disabled", String(!ok)); };
      b.onclick = () => isReady(id) ? note(id, paint) : toast(HOW[id] || "활동을 마치면 도장을 받을 수 있어요."); // 아직이면 까닭을 알려 줌
      ["journey:data", "journey:stamp"].forEach(e => addEventListener(e, paint));
      paint();
      bar.append(b);
    }
    const strip = Object.assign(document.createElement("div"), { className: "sketch-strip" });
    strip.setAttribute("aria-hidden", "true");
    document.body.prepend(bar, strip);
    if (s && !guest) { // 전체 메뉴 : 넓은 화면에서는 한 줄로 늘 보이고, 휴대폰에서는 '메뉴'를 누르면 펼쳐짐
      const nav = document.createElement("nav"), open = document.createElement("button");
      nav.className = "travel-menu"; nav.id = "travelMenu"; nav.setAttribute("aria-label", "전체 메뉴");
      open.type = "button"; open.className = "menu-btn"; open.textContent = "메뉴"; open.setAttribute("aria-controls", "travelMenu"); open.setAttribute("aria-expanded", "false");
      open.onclick = () => open.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
      paintMenu = () => { nav.innerHTML = menu().map(m => `<a${POP[m[0]] || ""} href="${BASE + m[2]}"${m[0] === s.zone ? ' aria-current="true"' : ""}>${m[1]}</a>`).join(""); };
      paintMenu(); bar.children[1].after(open); bar.after(nav); strip.after(memoLine(id), howLine(id)); paintHow(); paintMemo();
    }
    if (!window.Season) document.head.append(Object.assign(document.createElement("script"), { src: BASE + "assets/js/season.js" + VER }));
  }

  // 이어서 가면 좋은 곳 : 탭마다 다음에 이어지는 탭을 까닭과 함께 보여 줌 (화면의 data-goon 자리에 채움). 숨긴 탭은 빠짐
  const GOON = {
    act: [["game", "game/index.html", "진로게임에서 더 알아가기", "직업 카드와 가치를 모으면 나를 소개할 말이 늘어나요."], ["survey", "survey/index.html", "활동 돌아보기 쓰기", "활동을 마친 날 바로 쓰면 기억이 또렷해요."], ["care", "counsel/index.html#prep", "상담 짐 꾸리기", "활동에서 찾은 답을 담아 두부쌤과 이야기해요."]],
    game: [["act", "activity/compare.html", "직업 비교 저울", "앨범에서 담은 관심 직업 두 개를 견주어 봐요."], ["act", "class/compass/index.html", "꿈 동사 나침반", "게임에서 끌린 일을 나의 동사로 바꿔 봐요."], ["pass", "passport/index.html", "나의여권 펼치기", "모은 도장과 찾은 답을 한눈에 봐요."]],
    care: [["town", "town/index.html#ask", "선배에게 묻기", "같은 고민을 먼저 해 본 선배에게 물어봐요."], ["act", "activity/roadmap.html", "나의 진로 로드맵", "상담에서 정한 일을 실천 계획으로 적어요."], ["pass", "passport/index.html#memo", "상담 준비 메모 보기", "상담하고 나서 알게 된 것을 남겨요."]],
    town: [["care", "counsel/index.html", "두부쌤과 이야기하기", "글을 읽다 생긴 고민을 상담에서 나눠요."], ["act", "class/navi/index.html", "고교 길찾기 내비", "선배가 다닌 학교와 나에게 맞는 학교를 견주어 봐요."], ["pass", "passport/index.html#talk", "이달의 질문에 쓴 내 답", "내가 남긴 답은 여권에 모여요."]],
    survey: [["act", "activity/roadmap.html", "나의 진로 로드맵", "돌아본 내용을 앞으로의 계획으로 이어요."], ["care", "counsel/index.html#prep", "상담 짐 꾸리기", "쓰다가 궁금해진 것을 두부쌤께 물어봐요."], ["pass", "passport/index.html", "나의여권 펼치기", "다음 활동을 고르고 도장을 확인해요."]]
  };
  const goon = () => document.querySelectorAll("[data-goon]").forEach(el => {
    const hid = u => EVERY.some(s => s.href === u && s.hide);
    const list = (GOON[document.body.dataset.zone] || []).filter(([k, u]) => !own(k).menu?.hide && !hid(u) && !(lesson && /^(town|pass|stamp)$/.test(k)));
    el.innerHTML = list.map(([, u, t, b]) => `<li><a href="${BASE + u}"><b>${t}</b><span>${b}</span></a></li>`).join("");
    el.closest("section").hidden = !list.length;
  });
  addEventListener("journey:data", goon);

  // ---------- 빨리 열기 ----------
  // sw.js가 화면 파일(js, css, 그림)을 이 기기에 보관함. 처음 온 날 이미 받은 파일도 함께 맡겨 두 번째 화면부터 바로 꺼내 씀
  function keepFiles() {
    const sw = navigator.serviceWorker; if (!sw || window.top !== window) return;
    sw.register(BASE + "sw.js").then(() => sw.ready).then(r => r.active?.postMessage({ keep: performance.getEntriesByType("resource").map(e => e.name).filter(u => u.startsWith(BASE)) })).catch(() => { /* 보관하지 못하는 기기에서는 평소처럼 받음 */ });
  }
  // 누르려는 화면을 손가락이나 마우스가 닿을 때 미리 받아 둠. 데이터 절약을 켠 기기에서는 하지 않음
  const ahead = new Set();
  function early(e) {
    const a = e.target.closest?.("a[href]"), u = a && a.href.split("#")[0].split("?")[0];
    if (!u || a.target === "_blank" || !u.startsWith(BASE) || !/(\/|\.html)$/.test(u) || ahead.has(u) || u === location.href.split(/[?#]/)[0] || ahead.size > 20) return;
    ahead.add(u); fetch(a.href.split("#")[0], { credentials: "same-origin", priority: "low" }).catch(() => ahead.delete(u));
  }
  if (!navigator.connection?.saveData && !document.querySelector('meta[http-equiv="Content-Security-Policy"]')) ["pointerover", "touchstart", "focusin"].forEach(t => document.addEventListener(t, early, { passive: true }));
  if (document.readyState === "complete") setTimeout(keepFiles, 1200); else addEventListener("load", () => setTimeout(keepFiles, 1200));

  const start = () => {
    if (document.readyState !== "loading") goon(); else document.addEventListener("DOMContentLoaded", goon);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { fillRooms(); arrange(); paintHow(); }); else { fillRooms(); arrange(); paintHow(); }
    const { zone, stop: id } = document.body.dataset;
    if (window.Student?.lesson && /^(town|pass|stamp)$/.test(zone)) return location.replace(BASE + "lesson/index.html"); // 소식마을과 여권은 학생 것이라 수업 모드에서 열지 않음
    if (id) travelBar(id); else if (zone) siteFrame(zone);
    // 활동 화면이면 이 기기에 '마지막으로 연 활동'을 적어 두고(메인의 이어서 하기), 맨 아래에 다음으로 갈 곳을 붙임
    const play = document.body.classList.contains("play-page"), here = id ? stop(id) : play ? EVERY.find(s => location.pathname.endsWith("/" + s.href)) : null;
    if (here && here.zone !== "care") window.Student?.setLast?.(here.id);
    if (here || play) { const add = () => { nextBar(here?.id, Boolean(id)); if (here && !id) document.getElementById("main").prepend(memoLine(here.id), howLine(here.id)); if (here && id && !lesson) document.body.append(corner()); paintHow(); paintMemo(); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add(); }
    // 카카오톡 안내와 화면 오류 신고
    if (zone !== "admin") document.head.append(Object.assign(document.createElement("script"), { src: BASE + "assets/js/help.js" + VER }));
    // 휴대폰 홈 화면에 추가할 때 쓰는 그림
    if (!document.querySelector('[rel="apple-touch-icon"]')) document.head.append(Object.assign(document.createElement("link"), { rel: "apple-touch-icon", href: BASE + "assets/img/icon-192.png" }));
    if (zone && !/^(admin|guest|lesson)$/.test(zone) && !document.querySelector('[rel="manifest"]')) document.head.append(Object.assign(document.createElement("link"), { rel: "manifest", href: BASE + "manifest.webmanifest" }));
  };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
