// NEXORA service worker: makes the website installable and lets it open without internet.
// Pages and app code: network first, so updates show at once; the cached copy is used offline.
// Libraries, fonts and icons: cache first. Change CACHE whenever a file in vendor/ or fonts/ changes.
const CACHE = 'nexora-4.9';
// The OCR engine and language files (about 8 MB) are kept in their own cache, filled the first time OCR is used,
// so a new release does not download them again. Change OCR_CACHE only when vendor/ocr/ changes.
const OCR_CACHE = 'nexora-ocr-7.0.0';
const CORE = ['./', 'index.html', 'nexora.js', 'guides.js', 'fonts.css', 'firebase-config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'vendor/pdf-lib.min.js', 'vendor/pdf.min.js', 'vendor/pdf.worker.min.js', 'vendor/fflate.min.js', 'vendor/xlsx.full.min.js',
  'vendor/firebase-app-compat.js', 'vendor/firebase-auth-compat.js',
  'fonts/Inter-Regular.ttf', 'fonts/Inter-SemiBold.ttf', 'fonts/SpaceGrotesk-Bold.ttf', 'fonts/SpaceGrotesk-Medium.ttf'];
const keep = (r, res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; };
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n !== CACHE && n !== OCR_CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;   // Firebase calls go straight to the network
  if (u.pathname.includes('/vendor/ocr/')) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(OCR_CACHE).then(x => x.put(r, c)); } return res; })));
    return;
  }
  if (/\/(vendor|fonts)\/|icon-\d+\.png$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => keep(r, res))));
    return;
  }
  e.respondWith(fetch(r).then(res => keep(r, res)).catch(() => caches.match(r, {ignoreSearch: true})
    .then(m => m || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
