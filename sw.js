// comu Service Worker（ビルド時に自動生成）
const CACHE = 'comu-app-ea7be3920522';
const FILES = ["./","apple-touch-icon.png","asr/manifest.json","assets/chibi.worker-BnGuj06C.js","assets/chibi_asr_v2-CeRVyUqn.js","assets/chibi_asr_v2-CleSVEPV.js","assets/chibi_asr_v2_bg-BGvgkNp4.wasm","assets/chibi_asr_v2_bg-CbCi0sa4.wasm","assets/db.worker-CD8sltY3.js","assets/index-BH-_iD6X.js","assets/index-jdC2NdcF.css","assets/sqlite3-1OfyVWLO.wasm","assets/sqlite3-opfs-async-proxy-DZfWh9lZ.js","assets/tinyasr.worker-eBgTQrev.js","capture.worklet.js","icon-192.png","icon-512.png","icon.svg","manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  // 片付けるのは comu 本体の古い版だけ（モデルのキャッシュやほかのアプリのキャッシュには触らない）
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('comu-app-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// ポモドーロの通知を押したら、開いている comu を前に出す（なければ開く）
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((list) => list.filter((c) => c.url.startsWith(self.registration.scope)))
      .then((list) => (list[0] ? list[0].focus() : self.clients.openWindow('./'))),
  );
});

// 自分のキャッシュを先に見て、なければネットワーク。ページ遷移は通信がなければキャッシュした index.html を返す
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then((c) =>
      c.match(req, { ignoreSearch: true, ignoreVary: true }).then(
        (hit) => hit || fetch(req).catch(() => (req.mode === 'navigate' ? c.match('./') : Response.error())),
      ),
    ),
  );
});
