// 설치해서 쓰는 앱을 위한 서비스 워커. 이 파일의 주소(/classics/sw.js)가 곧 범위다.
// 페이지는 늘 새 것을 먼저 받고, 연결이 없거나 너무 느릴 때만 저장해 둔 것을 보여 준다.
const CACHE = 'classics-v1';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const VERSION_KEY = 'pages-version';
const SLOW_MS = 4000;

// pages.json(빌드마다 버전이 바뀐다)을 보고, 새 빌드면 실린 페이지와 그 페이지가 쓰는
// 스타일·그림을 모두 다시 받아 둔다. 내린 페이지와 지난 빌드의 파일은 지운다.
// 하나라도 못 받으면 버전을 적지 않아, 다음 페이지 이동 때 다시 시도한다.
async function savePages() {
  try {
    const cache = await caches.open(CACHE);
    const res = await fetch('pages.json', { cache: 'no-store' });
    if (!res.ok) return;
    const { v, urls } = await res.json();
    const saved = await cache.match(VERSION_KEY);
    if (saved && (await saved.text()) === String(v)) return;

    const files = new Set();
    let complete = true;
    for (const url of urls) {
      const page = await fetch(url, { cache: 'no-cache' }).catch(() => null);
      if (!page || !page.ok) { complete = false; continue; }
      // 속성 이름을 가리지 않고 뽑는다. srcset 안의 2배 그림도 함께 잡힌다.
      for (const m of (await page.clone().text()).matchAll(/[^"\s,]*\/_astro\/[^"\s,]+/g)) {
        files.add(new URL(m[0], self.location).href);
      }
      await cache.put(url, page);
    }
    for (const f of files) {
      if (!(await cache.match(f))) await cache.add(f).catch(() => { complete = false; });
    }
    if (!complete) return;

    const pages = new Set(urls.map((u) => new URL(u, self.location).href));
    for (const req of await cache.keys()) {
      const u = new URL(req.url);
      if (u.origin !== self.location.origin) continue;
      const oldFile = u.pathname.includes('/_astro/') && !files.has(u.href);
      const oldPage = u.pathname.endsWith('/') && !pages.has(u.href);
      if (oldFile || oldPage) await cache.delete(req);
    }
    await cache.put(VERSION_KEY, new Response(String(v)));
  } catch {}
}

// 한 번에 하나만 돌린다. 겹쳐 돌면 늦게 끝난 쪽이 새로 받은 파일을 지울 수 있다.
let running;
const savePagesOnce = () => (running ??= savePages().finally(() => (running = null)));

self.addEventListener('install', (e) => {
  e.waitUntil(savePagesOnce().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const keep = (req, res) => {
  if (res.ok || res.type === 'opaque') {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
  }
  return res;
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const ours = url.origin === self.location.origin && url.pathname.startsWith(new URL('./', self.location).pathname);
  if (!ours && !FONT_HOSTS.includes(url.hostname)) return;

  if (req.mode === 'navigate') {
    const stored = () => caches.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then((res) => keep(req, res));
    // 받는 데 성공하면 새 빌드가 있는지도 본다. 늦게 끝나도 저장은 마친다.
    e.waitUntil(fresh.then(savePagesOnce, () => {}));
    const slow = new Promise((done) => setTimeout(done, SLOW_MS)).then(stored);
    e.respondWith(
      Promise.race([fresh, slow.then((hit) => hit || fresh)])
        .catch(async () => (await stored()) || (await caches.match('./')) || Response.error()),
    );
    return;
  }
  // 그 밖의 파일(스타일, 그림, 글꼴): 저장한 것을 바로 주고 뒤에서 새로 받는다.
  e.respondWith(
    caches.match(req).then((hit) => {
      const fresh = fetch(req).then((res) => keep(req, res));
      if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
      return fresh;
    }),
  );
});
