// 설치해서 쓰는 앱을 위한 서비스 워커. 이 파일의 주소(/classics/sw.js)가 곧 범위다.
// 페이지는 늘 새 것을 먼저 받고, 연결이 없을 때만 저장해 둔 것을 보여 준다.
const CACHE = 'classics-v1';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

// pages.json에 적힌 페이지 가운데 아직 저장하지 않은 것을 받아 둔다. 실패해도 조용히 넘어간다.
async function savePages() {
  try {
    const cache = await caches.open(CACHE);
    const res = await fetch('pages.json', { cache: 'no-store' });
    if (!res.ok) return;
    for (const url of await res.json()) {
      if (await cache.match(url)) continue;
      const page = await fetch(url);
      if (!page.ok) continue;
      // 그 페이지가 쓰는 스타일과 그림도 함께 받아 둔다.
      const files = [...(await page.clone().text()).matchAll(/(?:href|src)="([^"]*\/_astro\/[^"]+)"/g)].map((m) => m[1]);
      await Promise.all(files.map(async (f) => (await cache.match(f)) || cache.add(f).catch(() => {})));
      await cache.put(url, page);
    }
  } catch {}
}

self.addEventListener('install', (e) => {
  e.waitUntil(savePages().then(() => self.skipWaiting()));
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
    e.respondWith(
      fetch(req)
        .then((res) => { e.waitUntil(savePages()); return keep(req, res); })
        .catch(async () => (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./')) || Response.error()),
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
