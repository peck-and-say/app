// Peck & Say service worker: keeps the whole app on the iPad so it works offline.
// A new version installs in the background and waits until a grown-up taps "update ready" in settings.
const VERSION = 'a5209ad8a2-62';
const CACHE = 'peckandsay-' + VERSION;
const RUNTIME = 'pk-runtime';
const FILES = [
 "cards/inbox.json",
 "cards/swing.svg",
 "cards/tomato.svg",
 "css/app.css",
 "fonts/fredoka-latin-500-normal.woff2",
 "fonts/fredoka-latin-600-normal.woff2",
 "fonts/fredoka-latin-700-normal.woff2",
 "fonts/nunito-latin-500-normal.woff2",
 "fonts/nunito-latin-600-normal.woff2",
 "fonts/nunito-latin-700-normal.woff2",
 "fonts/nunito-latin-800-normal.woff2",
 "icons/icon-180.png",
 "icons/icon-192.png",
 "icons/icon-512-maskable.png",
 "icons/icon-512.png",
 "index.html",
 "js/AddForm.js",
 "js/Icon.js",
 "js/Main.js",
 "js/Settings.js",
 "js/app.js",
 "js/backup.js",
 "js/busy.js",
 "js/dc.js",
 "js/drag.js",
 "js/kokoro-worker.js",
 "js/kokoro.js",
 "js/omdata.json",
 "js/vendor/htm.module.js",
 "js/vendor/preact.module.js",
 "js/version.js",
 "manifest.webmanifest",
 "symbols/alldone.svg",
 "symbols/apple.svg",
 "symbols/ball.svg",
 "symbols/bed.svg",
 "symbols/blocks.svg",
 "symbols/blue.svg",
 "symbols/book.svg",
 "symbols/brown.svg",
 "symbols/bubbles.svg",
 "symbols/car.svg",
 "symbols/cereal.svg",
 "symbols/corn.svg",
 "symbols/crackers.svg",
 "symbols/drink.svg",
 "symbols/drum.svg",
 "symbols/eat.svg",
 "symbols/figures.svg",
 "symbols/go.svg",
 "symbols/green.svg",
 "symbols/happy.svg",
 "symbols/help.svg",
 "symbols/home.svg",
 "symbols/hurt.svg",
 "symbols/ifeel.svg",
 "symbols/ihear.svg",
 "symbols/isee.svg",
 "symbols/iwant.svg",
 "symbols/jelly.svg",
 "symbols/juice.svg",
 "symbols/lego.svg",
 "symbols/like.svg",
 "symbols/mad.svg",
 "symbols/meatballs.svg",
 "symbols/milk.svg",
 "symbols/minipets.svg",
 "symbols/mochi.svg",
 "symbols/more.svg",
 "symbols/no.svg",
 "symbols/nuggets.svg",
 "symbols/open.svg",
 "symbols/orange.svg",
 "symbols/orangefruit.svg",
 "symbols/outside.svg",
 "symbols/park.svg",
 "symbols/pb.svg",
 "symbols/peas.svg",
 "symbols/pink.svg",
 "symbols/play.svg",
 "symbols/purple.svg",
 "symbols/puzzle.svg",
 "symbols/raisins.svg",
 "symbols/red.svg",
 "symbols/sad.svg",
 "symbols/scared.svg",
 "symbols/school.svg",
 "symbols/shower.svg",
 "symbols/stop.svg",
 "symbols/stuffies.svg",
 "symbols/tablet.svg",
 "symbols/tired.svg",
 "symbols/toast.svg",
 "symbols/toilet.svg",
 "symbols/toycars.svg",
 "symbols/tv.svg",
 "symbols/waffles.svg",
 "symbols/water.svg",
 "symbols/wow.svg",
 "symbols/yellow.svg",
 "symbols/yes.svg",
 "voices/adam.m4a",
 "voices/bella.m4a",
 "voices/emma.m4a",
 "voices/eric.m4a",
 "voices/george.m4a",
 "voices/heart.m4a",
 "voices/isabella.m4a",
 "voices/liam.m4a",
 "voices/michael.m4a",
 "voices/nicole.m4a",
 "voices/sarah.m4a"
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./'].concat(FILES).map((u) => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.indexOf('peckandsay-') === 0 && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Kokoro: its code and speech engine download once on demand, then stay for offline use (the model and voices keep their own cache).
  const big = url.pathname.endsWith('/js/vendor/kokoro.web.js') || url.hostname === 'cdn.jsdelivr.net';
  if (big) {
    e.respondWith(caches.open(RUNTIME).then((c) => c.match(req).then((hit) => hit || fetch(url.origin === location.origin ? new Request(req, { cache: 'reload' }) : req).then((res) => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone()).catch(() => {});
      return res;
    }))));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
