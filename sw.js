// Service worker: makes the app available offline.
const CACHE = 'gymapp-v72';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './fonts/barlow-400.woff2',
  './fonts/barlow-500.woff2',
  './fonts/barlow-600.woff2',
  './fonts/barlow-700.woff2',
  './fonts/barlow-condensed-600.woff2',
  './fonts/barlow-condensed-700.woff2',
  './js/app.js',
  './js/data.js',
  './js/store.js',
  './js/sync.js',
  './js/today.js',
  './js/readiness.js',
  './js/shareimg.js',
  './js/motion.js',
  './js/utils.js',
  './js/charts.js',
  './js/timer.js',
  './js/icons.js',
  './js/musclemap.js',
  './js/photos.js',
  './js/blocks.js',
  './js/import.js',
  './js/backup.js',
  './js/profile.js',
  './js/changelog.js',
  './js/wakelock.js',
  './js/photodb.js',
  './js/views/photos.js',
  './js/views/log.js',
  './js/views/history.js',
  './js/views/records.js',
  './js/views/home.js',
  './js/views/notes.js',
  './js/views/programs.js',
  './js/views/exercises.js',
  './js/views/progress.js',
  './js/views/timers.js',
  './js/views/picker.js',
  './js/views/addsheet.js',
  './js/views/seteditor.js',
  './js/views/blocks.js',
  './js/views/blockeditor.js',
];

self.addEventListener('install', (e) => {
  // `cache: 'reload'` bypasses the browser's HTTP cache so the offline copy is always the new version
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('gymapp-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Network first, falling back to the cache when offline.
// `cache: 'no-cache'` makes the browser check with the server every time (cheap 304 responses), so a new
// version never mixes with files from the browser's HTTP cache (GitHub Pages caches files for 10 minutes).
// On a very slow connection (bad gym Wi-Fi) the saved copy is used after 5 seconds, so the app still opens (DECISIONS #87).
const SLOW_MS = 5000;
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }));
  const network = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
    if (!res.ok) return saved().then((hit) => hit || res); // never replace a good copy with an error page
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(e.request, copy));
    return res;
  });
  const slow = new Promise((resolve) => { setTimeout(resolve, SLOW_MS); }).then(saved).then((hit) => hit || network);
  e.respondWith(Promise.race([network, slow]).catch(() => saved().then((hit) => hit || Response.error())));
});
