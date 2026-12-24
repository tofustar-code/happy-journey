const SITE_CONFIG = {
  githubUrl: new URL(location.pathname.includes("/pages/") ? "../" : "./", location.href).href,
  supabaseUrl: "https://susfxvtsampovqaqdaeh.supabase.co",
  supabaseKey: "sb_publishable_SdKJ4L_jxXVNXxqdz9hZuA_ak7Phb_S",
  thinkerbellUrl: "https://sites.google.com/view/tofu1/%ED%99%88",
  chatgptUrl: "https://chatgpt.com/"
};

const CLASSES = ["1반", "2반", "3반", "4반", "5반", "6반"];
const GROUPS = ["1모둠", "2모둠", "3모둠", "4모둠", "5모둠"];
const SCHOOL_TYPES = ["일반고", "특성화고", "마이스터고", "특목고", "자사고", "기타"];

class SupabaseClient {
  constructor(url, anonKey) {
    this.url = url.replace(/\/+$/, "");
    this.anonKey = anonKey;
  }

  getHeaders(extra = {}) {
    return { "apikey": this.anonKey, "Authorization": `Bearer ${this.anonKey}`, "Content-Type": "application/json", ...extra };
  }

  async request(method, path, extraHeaders = {}, body = undefined) {
    const res = await fetch(`${this.url}${path}`, { method, headers: this.getHeaders(extraHeaders), body: body === undefined ? undefined : JSON.stringify(body) });
    if (!res.ok) throw new Error(await res.text());
    return res;
  }
  async select(table, queryString = "") {
    const q = queryString ? (queryString.startsWith("?") ? queryString : `?${queryString}`) : "";
    try {
      const res = await this.request("GET", `/rest/v1/${table}${q}`);
      return await res.json();
    } catch (e) {
      throw new Error(`[${table} 조회 오류] ${e.message}`);
    }
  }

  async insert(table, payload, returning = true) {
    const extra = { "Prefer": returning ? "return=representation" : "return=minimal" };
    try {
      const res = await this.request("POST", `/rest/v1/${table}`, extra, payload);
      return returning ? await res.json() : true;
    } catch (e) {
      throw new Error(`[${table} 저장 오류] ${e.message}`);
    }
  }

  async upsert(table, payload, onConflict = "") {
    const conflictParam = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : "";
    const extra = { "Prefer": "resolution=merge-duplicates,return=representation" };
    try {
      const res = await this.request("POST", `/rest/v1/${table}${conflictParam}`, extra, payload);
      return await res.json();
    } catch (e) {
      throw new Error(`[${table} 갱신 오류] ${e.message}`);
    }
  }

  async update(table, filterQuery, payload) {
    const q = filterQuery.startsWith("?") ? filterQuery : `?${filterQuery}`;
    const extra = { "Prefer": "return=representation" };
    try {
      const res = await this.request("PATCH", `/rest/v1/${table}${q}`, extra, payload);
      return await res.json();
    } catch (e) {
      throw new Error(`[${table} 수정 오류] ${e.message}`);
    }
  }

  async delete(table, filterQuery) {
    const q = filterQuery.startsWith("?") ? filterQuery : `?${filterQuery}`;
    try {
      // 실제로 지워진 개수를 돌려줌 (권한이 없으면 오류 없이 0개일 수 있음)
      const res = await this.request("DELETE", `/rest/v1/${table}${q}`, { "Prefer": "return=representation" });
      return (await res.json()).length;
    } catch (e) {
      throw new Error(`[${table} 삭제 오류] ${e.message}`);
    }
  }
}

// 예전 버전이 남긴 로그인 기록 지우기
try { localStorage.removeItem("dubu_sb_auth_v1"); } catch (e) {}

const sb = new SupabaseClient(SITE_CONFIG.supabaseUrl, SITE_CONFIG.supabaseKey);

function getAssetPath(filename) {
  const path = window.location.pathname;
  if (path.includes("/pages/")) return `../assets/${filename}`;
  return `assets/${filename}`;
}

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

function getClientActorKey() {
  let k = localStorage.getItem("dubu_actor_key_v1");
  if (!k) {
    k = "actor_" + Math.random().toString(36).slice(2, 10) + "_" + Date.now().toString(36);
    localStorage.setItem("dubu_actor_key_v1", k);
  }
  return k;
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

function makeRoomKey(className, groupName, year = new Date().getFullYear()) {
  return `${year}__${className}__${groupName}`;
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