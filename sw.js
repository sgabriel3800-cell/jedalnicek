// Keeps Jedálniček working offline. Bump VERSION (and BUILD in app.js) whenever any file below changes.
const VERSION = 'jedalnicek-v29';
const FILES = [
  './', './index.html', './style.css', './app.js', './plan.js', './portions.js', './foods.js', './nutrients.js', './prices.js', './kaufland.js', './recipes.js', './details.js', './appliances.js', './photos.js', './boxes.js', './bread.js', './work.js', './push.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './store.js', './firebase-config.js', './vendor/firebase.js',
  './fonts/figtree-latin-400.woff2', './fonts/figtree-latin-600.woff2', './fonts/figtree-latin-800.woff2',
  './fonts/figtree-latin-ext-400.woff2', './fonts/figtree-latin-ext-600.woff2', './fonts/figtree-latin-ext-800.woff2',
];
// Photos of dishes are kept from the first time they are seen, across versions too. A photo that changes gets a new file name.
const PHOTOS = 'fotky-jedalnicek';
// Fonts and icons never change: straight from the cache.
const STATIC = /\.(?:woff2|png)$/;

self.addEventListener('install', e => {
  // 'reload' skips the browser's HTTP cache, so a new version never stores old copies of the files.
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

// Other apps on the same address have their own caches: only old versions of this app are removed.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('jedalnicek-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// App files: ask the server first, so an update shows at once; offline, or no answer within 4 s, use the saved copy.
// Firebase traffic (other hosts) is left alone.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/photos/')) {
    e.respondWith(caches.open(PHOTOS).then(async cache => {
      const hit = await cache.match(e.request); if (hit) return hit;
      const r = await fetch(e.request); if (r.ok) e.waitUntil(cache.put(e.request, r.clone())); return r;
    }));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit && STATIC.test(url.pathname)) return hit;
    const net = fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' })
      .then(async r => { if (r.ok) await cache.put(e.request, r.clone()); return r; });
    if (!hit) return net;
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.then(r => r.ok ? r : hit, () => hit), new Promise(res => setTimeout(res, 4000, hit))]);
  }));
});

// A notice from the other phone. Every message must show something, otherwise the iPhone stops delivering them.
self.addEventListener('push', e => {
  let d = {}; try { const p = e.data.json(); d = p.data || p.notification || p; } catch { /* shown without details */ }
  e.waitUntil(self.registration.showNotification(d.title || 'Jedálniček', { body: d.body || 'V jedálničku je zmena.', tag: d.tag || 'plan', icon: './icons/icon-192.png', lang: 'sk', data: { day: d.day || '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const day = (e.notification.data || {}).day || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    if (!l.length) return self.clients.openWindow(new URL(`./?d=${day}#plan`, self.registration.scope).href);
    l[0].postMessage({ plan: day }); return l[0].focus();
  }));
});
