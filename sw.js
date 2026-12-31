// 화면 파일을 이 기기에 보관해 다시 내려받지 않게 합니다. (2027-01-01)
// 보관하는 것 : 주소에 ?v= 값이 붙은 js와 css, 그리고 그림. 모두 누구에게나 같은 파일입니다.
// 보관하지 않는 것 : 화면(html), 구글 서버의 응답, 학생 기록. 그래서 로그인 정보나 학생 정보는 이 보관함에 남지 않습니다.
// 파일을 고치면 html의 ?v= 값을 올립니다. 값이 바뀌면 바로 새 파일을 받고 예전 파일은 지웁니다. 잊고 안 올려도 한 시간이 지나면 뒤에서 새로 확인합니다.
// 같은 주소(github.io)를 쓰는 다른 사이트의 보관함은 건드리지 않습니다.
const NAME = 'happy-journey-files-1', MINE = /^happy-journey-files-/, ROOT = self.registration.scope, CHECK = 60 * 60 * 1000;

const keepable = (link) => {
  const u = new URL(link);
  if (!u.href.startsWith(ROOT)) return false;
  return /\.(js|css)$/.test(u.pathname) ? u.searchParams.has('v') : /\.(webp|png|jpg|svg|woff2)$/.test(u.pathname);
};
const good = (r) => r.ok && r.status === 200 && r.type === 'basic';

// 받아서 보관하고, 같은 파일의 예전 판은 지움
async function store(url, response) {
  const box = await caches.open(NAME);
  await box.put(url, response);
  const same = await box.keys(url, { ignoreSearch: true });
  await Promise.all(same.filter((k) => k.url !== url).map((k) => box.delete(k)));
}
async function renew(url) {
  const r = await fetch(url, { cache: 'no-cache' }); // 바뀌지 않았으면 서버가 '그대로'라고만 답해 데이터를 거의 쓰지 않음
  if (good(r)) await store(url, r);
}
async function answer(event) {
  const url = event.request.url;
  let kept;
  try { kept = await (await caches.open(NAME)).match(url); } catch { return fetch(event.request); } // 보관함을 못 쓰는 기기
  if (kept) {
    if (Date.now() - Date.parse(kept.headers.get('date') || 0) > CHECK) event.waitUntil(renew(url).catch(() => {}));
    return kept;
  }
  const r = await fetch(event.request);
  if (good(r)) event.waitUntil(store(url, r.clone()).catch(() => {}));
  return r;
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (MINE.test(k) && k !== NAME) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method === 'GET' && q.mode !== 'navigate' && !q.headers.has('range') && keepable(q.url)) e.respondWith(answer(e));
});
// 처음 온 날 화면이 이미 받은 파일도 보관함에 넣음 (journey.js가 목록을 보냄)
self.addEventListener('message', (e) => {
  const list = Array.isArray(e.data?.keep) ? [...new Set(e.data.keep)].filter((u) => typeof u === 'string' && keepable(u)).slice(0, 80) : [];
  if (list.length) e.waitUntil((async () => {
    const box = await caches.open(NAME);
    await Promise.all(list.map(async (u) => { try { if (await box.match(u)) return; const r = await fetch(u); if (good(r)) await store(u, r); } catch { /* 다음에 다시 */ } }));
  })());
});
