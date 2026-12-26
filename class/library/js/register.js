/* 작품 등록 페이지 (register.html) */

$("theme").append(...THEMES.map(t => new Option(t, t)));
const wanted = new URLSearchParams(location.search).get("theme");
if (THEMES.includes(wanted)) $("theme").value = wanted;

// 로그인한 학생은 학년과 반을 다시 고르지 않는다. 새 학년이 되어 반을 아직 고치지 않은 학생만 직접 고른다
const seatKnown = Boolean(member) && (Number(member.grade) > 3 || member.fresh !== false);
if (member) {
  $("memberInfo").hidden = false;
  $("memberInfo").textContent = `${Student.seatText()} ${member.name} 학생으로 등록해요. 전시실에는 아래에 적은 이름이나 별칭만 보여요.`;
}
if (seatKnown) document.querySelectorAll("[data-seat]").forEach(box => {
  box.hidden = true;
  box.querySelector("select").required = false;
});
const gradeOf = () => seatKnown ? String(member.grade) : val("grade");
const classOf = () => seatKnown ? String(Number(member.class_no) || "") : val("classNo");

const val = id => $(id).value.trim();
const DEFAULT_HINT = $("urlHint").textContent;
let coverSrc = "", checkedURL = "", urlTimer;

function hint(text, kind = "") {
  $("urlHint").textContent = text;
  $("urlHint").className = "hint " + kind;
}

function status(text, kind = "") {
  $("submitStatus").textContent = text;
  $("submitStatus").className = "status " + kind;
}

function preview() {
  const t = val("theme") || "진로탐색 중", title = val("title") || "전자책 제목";
  $("pTheme").textContent = val("theme") || "진로 분야";
  $("pTitle").textContent = title;
  $("pDesc").textContent = val("description");
  $("pAuthor").textContent = authorText(val("student") || "이름 또는 별칭", gradeOf(), classOf());
  $("pCover").style.setProperty("--tint", themeInfo(t).color);
  paintWall($("pRoom"), val("theme"));
  $("pCover").innerHTML = plainCover(title, t) + (coverSrc ? `<img src="${esc(coverSrc)}" alt="등록할 전자책의 표지">` : "");
}

// 붙여 넣은 링크의 실제 표지를 보여 주어, 학생이 링크가 맞는지 바로 확인할 수 있게 한다
async function checkLink() {
  const raw = val("url");
  if (raw === checkedURL) return;
  checkedURL = raw;
  coverSrc = "";
  preview();
  if (!raw) return hint(DEFAULT_HINT);
  const url = heyzineURL(raw);
  if (!url) return hint("https://heyzine.com/ 으로 시작하는 공유 링크인지 확인해 주세요.", "bad");
  hint("표지를 불러오고 있습니다.");
  let src = null;
  try { src = await getCover(url); } catch {}
  if (raw !== checkedURL) return;
  if (!src) return hint("표지를 불러오지 못했어요. 링크가 맞는지 한 번 더 확인해 주세요. 제출은 할 수 있어요.");
  coverSrc = src;
  preview();
  hint("표지를 찾았어요. 내 전자책이 맞는지 확인해 주세요.", "good");
}

// 플랫폼의 그림 저장 기능. 제출한 뒤에는 칸이 비워지므로 마지막 작품을 기억해 둔다
let lastWork = null;
const currentWork = () => ({ title: val("title"), theme: val("theme") || "진로탐색 중", description: val("description") });
$("shotBtn").hidden = !window.Journey;
$("shotBtn").onclick = () => {
  const work = val("title") ? currentWork() : lastWork;
  if (!work) return status("전자책 제목을 먼저 적어 주세요.", "bad");
  Journey.image({
    from: "나의 꿈이야기 전시관", title: work.title, sub: "나의 진로 전자책", pose: "read",
    rows: [["진로 분야", work.theme], ["작품 소개", work.description]]
  });
};

$("url").addEventListener("input", () => { clearTimeout(urlTimer); urlTimer = setTimeout(checkLink, 500); });
$("submitForm").addEventListener("input", preview);

$("submitForm").addEventListener("submit", async e => {
  e.preventDefault();
  if ($("website").value) return;
  const url = heyzineURL(val("url"));
  if (!url) {
    status("올바른 Heyzine 공유 링크(https://heyzine.com/...)를 입력해 주세요.", "bad");
    return $("url").focus();
  }
  const blank = ["title", "student"].find(id => !val(id));
  if (blank) {
    status("제목과 이름(별칭)을 입력해 주세요.", "bad");
    return $(blank).focus();
  }
  $("submitBtn").disabled = true;
  status("제출하고 있습니다. 잠시만 기다려 주세요.");
  try {
    const res = await requestAPI({
      action: "submit",
      grade: gradeOf(), classNo: classOf(), student: val("student"),
      theme: val("theme"), title: val("title"), description: val("description"), url
    });
    if (!res.ok) throw new Error(res.message || "제출하지 못했습니다.");
    window.Journey?.stamp("library", "전자책 등록: " + val("title")); // 플랫폼의 여권 도장
    lastWork = currentWork();
    $("submitForm").reset();
    checkLink();
    preview();
    status("제출했어요! 선생님이 승인하면 전시관에 공개됩니다.", "good");
  } catch (err) {
    status(err.isLate ? "응답이 늦어지고 있어요. 이미 접수되었을 수 있으니, 다시 제출하기 전에 선생님께 확인해 주세요." : err.message, "bad");
  } finally {
    $("submitBtn").disabled = false;
  }
});
preview();
