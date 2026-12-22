/* WINemulator — offline cache */
'use strict';

const CACHE = 'winemulator-v84';
const CORE = [
  './',
  './index.html',
  './desktop.html',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './assets/favicon.png',
  './assets/favicon.ico',
  './assets/fonts/ms-sans-serif.ttf',
  './assets/bliss.svg',
  './assets/harmony.svg',
  './assets/hero.svg',
  './assets/vi-gate.svg',
  './assets/w2k.svg',
  './assets/sounds/98/chimes.wav',
  './assets/sounds/98/chord.wav',
  './assets/sounds/98/ding.wav',
  './assets/sounds/98/logoff.wav',
  './assets/sounds/98/notify.wav',
  './assets/sounds/98/recycle.wav',
  './assets/sounds/98/startup.wav',
  './assets/sounds/98/tada.wav',
  './assets/sounds/2k/chimes.wav',
  './assets/sounds/2k/chord.wav',
  './assets/sounds/2k/ding.wav',
  './assets/sounds/2k/logoff.wav',
  './assets/sounds/2k/logon.wav',
  './assets/sounds/2k/notify.wav',
  './assets/sounds/2k/recycle.wav',
  './assets/sounds/2k/startup.wav',
  './assets/sounds/2k/tada.wav',
  './assets/sounds/xp/balloon.wav',
  './assets/sounds/xp/critical.wav',
  './assets/sounds/xp/default.wav',
  './assets/sounds/xp/ding.wav',
  './assets/sounds/xp/error.wav',
  './assets/sounds/xp/exclamation.wav',
  './assets/sounds/xp/hardware-insert.wav',
  './assets/sounds/xp/hardware-remove.wav',
  './assets/sounds/xp/logoff.wav',
  './assets/sounds/xp/logon.wav',
  './assets/sounds/xp/menu.wav',
  './assets/sounds/xp/minimize.wav',
  './assets/sounds/xp/notify.wav',
  './assets/sounds/xp/open.wav',
  './assets/sounds/xp/recycle.wav',
  './assets/sounds/xp/restore.wav',
  './assets/sounds/xp/shutdown.wav',
  './assets/sounds/xp/start.wav',
  './assets/sounds/xp/startup.wav',
  './assets/sounds/xp/tada.wav',
  './assets/sounds/7/balloon.wav',
  './assets/sounds/7/critical.wav',
  './assets/sounds/7/default.wav',
  './assets/sounds/7/ding.wav',
  './assets/sounds/7/error.wav',
  './assets/sounds/7/exclamation.wav',
  './assets/sounds/7/hardware-insert.wav',
  './assets/sounds/7/hardware-remove.wav',
  './assets/sounds/7/logoff.wav',
  './assets/sounds/7/logon.wav',
  './assets/sounds/7/menu.wav',
  './assets/sounds/7/minimize.wav',
  './assets/sounds/7/notify.wav',
  './assets/sounds/7/open.wav',
  './assets/sounds/7/recycle.wav',
  './assets/sounds/7/restore.wav',
  './assets/sounds/7/shutdown.wav',
  './assets/sounds/7/startup.wav',
  './assets/sounds/7/tada.wav',
  './assets/sounds/7/uac.wav',
  './assets/sounds/9/balloon.wav',
  './assets/sounds/9/critical.wav',
  './assets/sounds/9/default.wav',
  './assets/sounds/9/ding.wav',
  './assets/sounds/9/error.wav',
  './assets/sounds/9/exclamation.wav',
  './assets/sounds/9/hardware-insert.wav',
  './assets/sounds/9/hardware-remove.wav',
  './assets/sounds/9/logoff.wav',
  './assets/sounds/9/logon.wav',
  './assets/sounds/9/menu.wav',
  './assets/sounds/9/minimize.wav',
  './assets/sounds/9/notify-email.wav',
  './assets/sounds/9/notify.wav',
  './assets/sounds/9/open.wav',
  './assets/sounds/9/recycle.wav',
  './assets/sounds/9/restore.wav',
  './assets/sounds/9/shutdown.wav',
  './assets/sounds/9/startup.wav',
  './assets/sounds/9/tada.wav',
  './assets/sounds/9/uac.wav',
  './assets/sounds/9/unlock.wav',
  './assets/sounds/mac/critical.wav',
  './assets/sounds/mac/ding.wav',
  './assets/sounds/mac/error.wav',
  './assets/sounds/mac/exclamation.wav',
  './assets/sounds/mac/logoff.wav',
  './assets/sounds/mac/logon.wav',
  './assets/sounds/mac/notify.wav',
  './assets/sounds/mac/recycle.wav',
  './assets/sounds/mac/shutdown.wav',
  './assets/sounds/mac/startup.mp3',
  './assets/sounds/mac/trash.wav',
  './assets/sounds/mac/win.wav',
  './css/base.css',
  './css/desktop.css',
  './css/apps.css',
  './css/xp.css',
  './css/win7.css',
  './css/win10.css',
  './css/win98.css',
  './css/w2k.css',
  './css/selector.css',
  './css/vi.css',
  './js/icons.js',
  './js/icons-vi.js',
  './js/icons-xp.js',
  './js/icons-7.js',
  './js/icons-10.js',
  './js/os.js',
  './js/selector.js',
  './js/util.js',
  './js/sound.js',
  './js/fs.js',
  './js/ui.js',
  './js/wm.js',
  './js/taskbar.js',
  './js/desktop.js',
  './js/vi.js',
  './js/boot.js',
  './js/apps/explorer.js',
  './js/apps/files.js',
  './js/apps/surf.js',
  './js/apps/notepad.js',
  './js/apps/paint.js',
  './js/apps/calc.js',
  './js/apps/minesweeper.js',
  './js/apps/terminal.js',
  './js/apps/langs-core.js?v=84',
  './js/apps/langs.js?v=84',
  './js/apps/runner.js',
  './js/apps/eaglercraft.js',
  './js/apps/driving.js',
  './js/apps/settings.js',
  './js/apps/taskmgr.js',
  './js/apps/browser.js',
  './js/apps/firefox.js',
  './js/apps/help.js',
  './js/apps/vpc.js',
  './js/main.js',
  './Driving Game/index.html',
  './Driving Game/three.min.js',
  './Driving Game/styles.css',
  './Driving Game/textures.js',
  './Driving Game/car.js',
  './Driving Game/game.js'
];
const EXTRA = [
  './vendor/v86/libv86.js',
  './vendor/v86/v86.wasm',
  './vendor/v86/seabios.bin',
  './vendor/v86/vgabios.bin'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(CORE).then(function () {
        return Promise.all(EXTRA.map(function (url) {
          return fetch(url).then(function (res) {
            if (res && res.status === 200 && res.type === 'basic') return cache.put(url, res);
          }).catch(function () { return null; });
        }));
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  // Network-first so code updates land on the first reload; cache is the offline fallback.
  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (cached) {
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return caches.match('./index.html').then(function (fallback) {
            return fallback || new Response('WINemulator is offline and its cache is empty. Reconnect once to install it.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            });
          });
        }
        return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
      });
    })
  );
});
