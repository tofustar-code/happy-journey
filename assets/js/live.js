// 투표소, 모둠 활동, 진진가 퀴즈방이 함께 쓰는 도구 : 구글 시트 서버에 묻고, 바뀐 것이 있을 때만 화면을 새로 그립니다.
// student.js 다음에 불러옵니다. 선생님 전용 기능이 있는 화면은 teacher.js도 함께 불러옵니다.
(() => {
  "use strict";
  const MSG = {
    INVALID_INPUT: "선생님이 구글 서버 코드를 새로 넣으면 쓸 수 있어요. 두부쌤께 말씀드려 주세요.",
    AUTH_REQUIRED: "로그인이 끝났어요. 다시 로그인해 주세요.",
    GONE: "이미 지워졌거나 바뀌었어요. 화면을 다시 확인해 주세요.",
    TOO_MANY: "오늘 쓸 수 있는 횟수를 넘었어요. 내일 다시 해 주세요.",
    VOTE_OPEN: "투표하는 동안에는 후보를 바꿀 수 없어요.",
    VOTE_LOCKED: "후보자가 확정되어 바꿀 수 없어요. 두부쌤께 말씀드려 주세요.",
    VOTE_FULL: "후보자를 더 등록할 수 없어요. (한 사람이 세 명까지)",
    VOTE_CLOSED: "지금은 투표 시간이 아니에요. 두부쌤이 투표를 시작하면 다시 눌러 주세요.",
    NO_VOTES: "아직 투표한 사람이 없어요.",
    NO_CANDIDATE: "먼저 후보자를 등록해 주세요.",
    NICK_TAKEN: "다른 친구가 쓰고 있는 닉네임이에요. 다른 이름을 적어 주세요.",
    STUDENT_ONLY: "학생으로 로그인한 기기에서 할 수 있어요.",
    NOT_MEMBER: "1단계에서 이 모둠에 참여 등록을 먼저 해 주세요.",
    NOT_LEADER: "모둠장만 할 수 있어요. 모둠장이라면 1단계에서 등록을 다시 확인해 주세요.",
    ROOM_FULL: "이 모둠은 최대 6명까지만 참여 등록할 수 있어요.",
    ROLE_TAKEN: "이 역할은 이미 다른 모둠원이 골랐어요. 다른 역할을 골라 주세요.",
    NAME_TAKEN: "같은 번호와 별명을 쓰는 모둠원이 이미 있어요. 번호를 다시 확인해 주세요.",
    JIN_DAILY: "문제는 하루에 다섯 개까지 낼 수 있어요. 내일 또 내 주세요.",
    JIN_SOLVED: "벌써 푼 친구가 있어서 지울 수 없어요. 꼭 지워야 하면 두부쌤께 말씀드려 주세요.",
    JIN_FULL: "퀴즈방이 가득 찼어요. 두부쌤께 말씀드려 주세요.",
    AGENCY_FULL: "저장 공간이 가득 찼어요. 두부쌤께 말씀드려 주세요."
  };
  const ask = async (action, body = {}, admin = false) => {
    try { return await (admin ? Teacher : Student).ask(action, body); }
    catch (e) { if (MSG[e.code]) e.message = MSG[e.code]; throw e; }
  };

  // run을 되풀이해 부름. run은 바뀐 것이 있으면 true를 돌려줌.
  // 바뀌는 것이 없으면 점점 천천히 묻고, 화면을 보고 있지 않으면 쉬어서 구글 서버와 학생 기기의 부담을 줄임
  function watch(run, every) {
    let timer = 0, quiet = 0, busy = false;
    const plan = () => { clearTimeout(timer); if (!document.hidden) timer = setTimeout(tick, every * (quiet > 60 ? 8 : quiet > 20 ? 3 : quiet > 8 ? 2 : 1) * (.8 + Math.random() * .4)); };
    async function tick() {
      if (busy) return;
      busy = true;
      try { quiet = await run() ? 0 : quiet + 1; } catch { quiet += 5; }
      busy = false; plan();
    }
    document.addEventListener("visibilitychange", () => { clearTimeout(timer); if (!document.hidden) timer = setTimeout(tick, Math.random() * 800); });
    plan();
    return { wake() { quiet = 0; if (!busy) plan(); } };
  }

  // 큐알코드 도구는 누를 때만 불러옴
  let tool;
  async function qr(box, url) {
    box.textContent = "큐알코드를 만들고 있어요.";
    try {
      await (tool ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement("script"), { src: "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js", onload: ok, onerror: () => { tool = null; no(); } }))));
      const q = qrcode(0, "M"); q.addData(url); q.make();
      box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
      box.firstElementChild.style.cssText = "width:100%;height:100%";
    } catch { box.textContent = "큐알코드를 만들지 못했어요. 아래 주소를 알려 주세요."; }
  }
  window.Live = { ask, watch, qr };
})();
