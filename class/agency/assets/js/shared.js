const SITE_CONFIG = {
  githubUrl: new URL(location.pathname.includes("/pages/") ? "../" : "./", location.href).href,
  thinkerbellUrl: "https://sites.google.com/view/tofu1/%ED%99%88",
  chatgptUrl: "https://chatgpt.com/"
};

const CLASSES = ["1반", "2반", "3반", "4반", "5반", "6반"];
const GROUPS = ["1모둠", "2모둠", "3모둠", "4모둠", "5모둠"];
const SCHOOL_TYPES = ["일반고", "특성화고", "마이스터고", "특목고", "자사고", "기타"];

// 예전 버전이 남긴 로그인 기록 지우기
try { localStorage.removeItem("dubu_sb_auth_v1"); } catch (e) {}

// 모둠 자료는 구글 시트에 저장 (assets/js/live.js가 서버와 이야기함)
// load는 화면 하나에 필요한 자료를 한 번에 받고, 바뀐 것이 없으면 전에 받은 것을 그대로 돌려줌
const Agency = {
  seen: {},
  key: v => [v.scope, v.cls, v.grp].join("|"),
  get admin() { return Boolean(window.Teacher && Teacher.on); },
  async load(view) {
    const k = this.key(view), old = this.seen[k], r = await Live.ask("agency", { ...view, rev: old ? old.rev : "" }, this.admin);
    if (r.unchanged && old) return { data: old, changed: false };
    this.seen[k] = r;
    return { data: r, changed: true };
  },
  // 저장한 뒤 새 자료까지 한 번에 받음
  async send(op, body) { return this.seen[this.key(body)] = await Live.ask("agency/do", { op, ...body }, this.admin); }
};

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(s) {
  return escapeHtml(s).replace(/'/g, "&#39;");
}

function showToast(msg) {
  let el = document.getElementById("dubuToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "dubuToast";
    el.className = "toast hidden";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window.__dubuToastTimer);
  window.__dubuToastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
}

function getCurrentStudentSession() {
  try {
    const raw = localStorage.getItem("dubu_student_session_v1");
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function saveStudentSession(sess) {
  localStorage.setItem("dubu_student_session_v1", JSON.stringify(sess));
}

function getVisitedSteps() {
  try {
    const raw = localStorage.getItem("dubu_visited_steps_v1");
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.map(Number) : [];
  } catch (e) {
    return [];
  }
}

function markStepVisited(stepNum) {
  const cur = new Set(getVisitedSteps());
  cur.add(Number(stepNum));
  localStorage.setItem("dubu_visited_steps_v1", JSON.stringify(Array.from(cur)));
}

// ---------- 이미지 저장 ----------
// 모둠 칸의 글은 '별명: 내용'처럼 쌓이므로, 그림에는 모둠원 이름을 떼고 내용만 넣음
function withoutNames(text, names) {
  const known = String(names || "").split(",").map(n => n.replace(/^\s*\d+\s*번\s*/, "").trim()).filter(Boolean);
  return String(text || "").split("\n").map(l => { const i = l.indexOf(":"); return i > 0 && known.includes(l.slice(0, i).trim()) ? l.slice(i + 1).trim() : l; }).join("\n");
}
function saveExpoImage(r) {
  if (r) Journey.image({ from: "우리 모둠 고교 여행사", title: r.school_name, sub: [r.class_name, r.group_name].filter(Boolean).join(" "), pose: "wink", rows: [["고등학교 유형", r.school_type], ["매력 포인트와 추천 이유", withoutNames(r.charm_points, r.authors)]] });
}
function saveDreamImage(c) {
  if (c) Journey.image({ from: "내가 꿈꾸는 고등학교", title: c.dream_school, sub: [c.class_name, c.group_name].filter(Boolean).join(" "), pose: "star", rows: [["나의 이야기", c.reflection_text]] });
}
