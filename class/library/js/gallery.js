/* 전시관 페이지 (index.html) */

// 기존 전시관과 같은 저장 이름을 써서, 학생들이 눌러 둔 좋아요가 그대로 유지됩니다.
const CACHE_KEY = "dream_books_cache_v9";
const LIKED_SET_KEY = "dream_liked_once_v3"; // 예전 서버를 쓸 때만. 지금은 회원마다 서버에 남는다
const VOTER_ID_KEY = "dream_voter_uid_v1";
const HEART = "M12 20C2 13 3 5 8 5c2 0 4 2 4 3 0-1 2-3 4-3 5 0 6 8-4 15z";

let books = [];
let tab = "theme";
let theme = "";
let searchTimer, toastTimer;
const pendingLikes = new Set();

let liked = {};
try { liked = JSON.parse(localStorage.getItem(LIKED_SET_KEY)) || {}; } catch {}

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function voterId() {
  try {
    let id = localStorage.getItem(VOTER_ID_KEY);
    if (!id) {
      id = "v_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(VOTER_ID_KEY, id);
    }
    return id;
  } catch {
    return "v_guest";
  }
}

function toast(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2500);
}

const bookKey = b => String(b.url || `${b.grade}_${b.classNo}_${b.student}_${b.title}`).trim().replace(/\/+$/, "");
const likeCount = b => Math.max(0, Number(b.likes ?? b.likeCount ?? 0) || 0);
const titleOf = b => b.title || "제목 없는 꿈 이야기";
const authorOf = b => authorText(b.student || "꿈꾸는 학생", b.grade, b.classNo);

function countThemes() {
  const n = {};
  books.forEach(b => { const t = normalizeTheme(b.theme); n[t] = (n[t] || 0) + 1; });
  return n;
}

// 작품이 있는 분야만 필터로, 비어 있는 분야는 아래 '기다리는 분야'로 보여 준다
function renderThemes() {
  const n = countThemes();
  const used = [...THEMES.filter(t => n[t]), ...Object.keys(n).filter(t => !THEMES.includes(t))];
  const empty = THEMES.filter(t => !n[t] && t !== "진로탐색 중");
  if (theme && !n[theme]) theme = "";
  const chip = (value, label, count, svg) =>
    `<button type="button" data-theme-name="${esc(value)}" aria-pressed="${theme === value}">${svg}${esc(label)} ${count}</button>`;
  $("chips").innerHTML = used.length
    ? chip("", "모든 분야", books.length, "") + used.map(t => chip(t, t, n[t], icon(themeInfo(t).path))).join("")
    : "";
  $("openThemes").hidden = !empty.length;
  $("openList").innerHTML = empty.map(t =>
    `<li><a href="register.html?theme=${encodeURIComponent(t)}">${icon(themeInfo(t).path)}${esc(t)}</a></li>`).join("");
  $("heroCount").textContent = books.length ? `지금 ${used.length}개 분야, ${books.length}편의 꿈이 걸려 있어요.` : "";
}

function bookHTML(b, i) {
  const t = normalizeTheme(b.theme);
  const title = titleOf(b);
  const url = heyzineURL(b.url);
  const link = url ? `href="${esc(url)}" target="_blank" rel="noopener" data-open="${esc(bookKey(b))}"` : "";
  const on = Boolean(liked[bookKey(b)]);
  const saved = url && heyzineURL(coverCache[url]); // 전에 찾아 둔 표지는 다시 묻지 않고 바로 건다
  const desc = String(b.description || "").trim();
  const rank = tab === "best" && likeCount(b) ? `<span class="rank">${i + 1}위</span>` : "";
  return `<article class="work">
    <a class="frame" ${link} tabindex="-1" aria-hidden="true"><span class="canvas" style="--tint:${themeInfo(t).color}" data-cover="${saved ? "" : esc(url || "")}">${plainCover(title, t)}${saved ? `<img src="${esc(saved)}" alt="" width="1400" height="1000" loading="lazy" decoding="async">` : ""}</span></a>
    <div class="label">
      <p class="field-name">${esc(t)}${rank}</p>
      <h3><a ${link}>${esc(title)}</a></h3>
      ${desc && desc !== title ? `<p class="desc">${esc(desc)}</p>` : ""}
      <div class="label-foot">
        <span>${esc(authorOf(b))}</span>
        <button type="button" class="like" data-like="${esc(bookKey(b))}" aria-pressed="${on}" aria-label="${esc(title)} 좋아요">${icon(HEART)}<span>${likeCount(b)}</span></button>
      </div>
    </div>
  </article>`;
}

const coverWatcher = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  coverWatcher.unobserve(e.target);
  getCover(e.target.dataset.cover).then(src => src && showCover(e.target, src)).catch(() => {}); // 실패하면 기본 표지 유지
}), { rootMargin: "300px" });

function render() {
  const q = $("searchInput").value.trim().toLowerCase();
  const best = tab === "best";
  let list = books.filter(b => {
    const t = normalizeTheme(b.theme);
    return (best || !theme || t === theme) &&
      (!q || [b.title, b.student, b.description, t, b.theme].join(" ").toLowerCase().includes(q));
  });
  const anyLikes = list.some(likeCount);
  if (best && anyLikes) list = list.filter(likeCount).sort((a, b) => likeCount(b) - likeCount(a));

  $("roomName").textContent = best ? "베스트 전시실" : theme ? theme + " 전시실" : "전체 전시실";
  paintWall($("works"), best ? "" : theme);
  $("chips").hidden = best;
  $("clearBtn").hidden = !(q || (!best && theme));
  $("resultText").textContent =
    best && books.length ? (anyLikes ? `좋아요를 많이 받은 순서로 ${list.length}편` : "아직 좋아요를 받은 작품이 없어요. 첫 하트를 눌러 주세요.")
    : q || theme ? `${theme && !best ? theme + " " : ""}${q ? "검색 결과 " : ""}${list.length}편`
    : "그림을 누르면 전자책이 펼쳐집니다.";

  const registerLink = "register.html" + (theme && !best ? "?theme=" + encodeURIComponent(theme) : "");
  const slot = `<a class="work slot" href="${registerLink}"><span class="frame"><span class="canvas"><svg viewBox="-24 -8 148 128" aria-hidden="true"><use href="#dubu"/></svg></span></span><span class="label"><b>다음 꿈의 자리</b><span>비어 있는 액자에 내 작품을 걸어 보세요.</span></span></a>`;
  coverWatcher.disconnect();
  $("books").innerHTML = list.length
    ? list.map(bookHTML).join("") + (best || q ? "" : slot)
    : books.length ? `<p class="message">조건에 맞는 작품이 없어요. 다른 이름이나 분야로 찾아보세요.</p>`
    : `<div class="message">아직 전시 중인 작품이 없어요.<br><a class="button light" href="register.html">첫 번째 꿈 이야기 등록하기</a></div>`;
  $("books").querySelectorAll("[data-cover]").forEach(c => c.dataset.cover && coverWatcher.observe(c));
}

function paintLike(key) {
  const b = books.find(x => bookKey(x) === key);
  const btn = document.querySelector(`[data-like="${CSS.escape(key)}"]`);
  if (!b || !btn) return;
  btn.setAttribute("aria-pressed", Boolean(liked[key]));
  btn.querySelector("span").textContent = likeCount(b);
}

async function toggleLike(key) {
  const find = () => books.find(x => bookKey(x) === key);
  const before = find();
  if (!before || pendingLikes.has(key)) return;
  pendingLikes.add(key);
  const wasLiked = Boolean(liked[key]), oldCount = likeCount(before);
  const apply = (on, count) => {
    liked[key] = on;
    const b = find(); // 응답을 기다리는 동안 목록이 새로 바뀌었을 수 있음
    if (b) b.likes = Math.max(0, count);
    paintLike(key);
  };
  apply(!wasLiked, oldCount + (wasLiked ? -1 : 1));
  try {
    const now = await askWorks();
    const res = now ? { ok: true, ...await Student.ask("works/like", { id: before.id || now.books.find(b => bookKey(b) === key)?.id, on: !wasLiked }) }
      : await requestAPI({ action: "like", url: before.url || key, voterId: voterId() });
    if (!res || !res.ok || typeof res.likes !== "number") throw new Error("서버 반영 실패");
    const on = typeof res.liked === "boolean" ? res.liked : !wasLiked;
    apply(on, res.likes);
    if (!now) save(LIKED_SET_KEY, liked);
    save(CACHE_KEY, books);
    toast(on ? "좋아요를 보냈어요." : "좋아요를 취소했어요.");
  } catch (err) {
    apply(wasLiked, oldCount);
    toast(err.code && err.code !== "NETWORK" ? err.message : "연결이 원활하지 않아 좋아요가 반영되지 않았어요.");
  } finally {
    pendingLikes.delete(key);
  }
}

// 전자책 보기 창 (휴대폰의 뒤로 가기로도 닫힌다)
function openBook(key) {
  const b = books.find(x => bookKey(x) === key);
  const url = b && heyzineURL(b.url);
  if (!url) return;
  $("vTitle").textContent = titleOf(b);
  $("vMeta").textContent = authorOf(b);
  $("vOpen").href = url;
  const frame = document.createElement("iframe");
  frame.title = titleOf(b);
  frame.allow = "fullscreen; clipboard-write";
  frame.src = url;
  $("vFrame").replaceChildren(frame);
  document.body.style.overflow = "hidden";
  $("viewer").showModal();
  if (window.Journey) Journey.ready("library", Journey.load().results?.library ? "" : "읽은 작품: " + titleOf(b)); // 한 편을 펼쳤으니 도장을 받을 수 있음. 처음 읽은 작품은 여권의 '내가 찾은 답'에 담음
  history.pushState({ viewer: true }, "");
}
$("vClose").onclick = () => $("viewer").close();
$("viewer").addEventListener("close", () => {
  $("vFrame").replaceChildren();
  document.body.style.overflow = "";
  if (history.state?.viewer) history.back();
});
addEventListener("popstate", () => { if ($("viewer").open) $("viewer").close(); });

$("books").addEventListener("click", e => {
  const like = e.target.closest("[data-like]");
  if (like) return toggleLike(like.dataset.like);
  if (e.target.closest("[data-retry]")) return loadBooks();
  const open = e.target.closest("[data-open]");
  if (open && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    openBook(open.dataset.open);
  }
});
document.querySelector(".tabs").addEventListener("click", e => {
  const btn = e.target.closest("[data-tab]");
  if (!btn) return;
  tab = btn.dataset.tab;
  document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-pressed", b === btn));
  render();
});
$("chips").addEventListener("click", e => {
  const btn = e.target.closest("[data-theme-name]");
  if (!btn) return;
  theme = btn.dataset.themeName;
  document.querySelectorAll("[data-theme-name]").forEach(b => b.setAttribute("aria-pressed", b === btn));
  render();
});
$("searchInput").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(render, 120);
});
$("clearBtn").onclick = () => {
  $("searchInput").value = "";
  theme = "";
  renderThemes();
  render();
  $("searchInput").focus();
};

async function loadBooks() {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (Array.isArray(cached) && cached.length) { books = cached; renderThemes(); render(); }
  } catch {}
  try {
    const now = await askWorks(true), data = now || await requestAPI({ action: "list" });
    if (!now && !data.ok) throw new Error(data.message || "작품 목록을 불러오지 못했습니다.");
    const fresh = data.books || [];
    if (now) liked = Object.fromEntries(fresh.filter(b => b.liked).map(b => [bookKey(b), true]));
    const changed = Boolean(now) || !books.length || JSON.stringify(fresh) !== JSON.stringify(books);
    books = fresh;
    save(CACHE_KEY, fresh);
    if (changed) { renderThemes(); render(); }
  } catch (err) {
    if (books.length) return;
    $("resultText").textContent = "작품을 불러오지 못했어요.";
    $("books").innerHTML = `<div class="message">${esc(err.message)}<br><button type="button" class="button light" data-retry>다시 불러오기</button></div>`;
  }
}
// 표지가 사라졌으면 기억을 지우고 기본 표지를 보여 준다
$("books").addEventListener("error", e => {
  const box = e.target.closest?.(".canvas"), url = box?.closest("a")?.href;
  if (!box) return;
  e.target.remove();
  delete coverCache[url];
  save(COVER_KEY, coverCache);
}, true);
// 전자책을 고르려는 순간 heyzine에 미리 연결해 더 빨리 펼친다
$("books").addEventListener("pointerover", e => {
  if (!e.target.closest("[data-open]")) return;
  document.head.append(Object.assign(document.createElement("link"), { rel: "preconnect", href: "https://heyzine.com" }));
}, { once: true });

loadBooks();
