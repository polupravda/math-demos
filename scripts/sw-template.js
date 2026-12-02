/*
 * The service worker that lets Moving Maths work offline (see "Working offline" in docs/design-decisions.md).
 * This is a template: the build (vite.config.ts, `offline`) fills in the version and the two lists of files below and
 * writes it to dist/sw.js, so every build has its own version and the browser picks up a new release.
 *
 * - The app itself (SHELL: the page, every script and style, icons) is saved when the worker installs, in a cache
 *   named after the version; older versions' caches are deleted once the new one takes over.
 * - The recordings (VOICE, public/voice/) are saved in a cache of their own that lasts from one version to the next:
 *   in the background when a page asks ('download-voice'), a few at a time, skipping the ones already saved, and also
 *   one by one as they're played. Recordings no longer used are deleted.
 * - Fonts from Google Fonts: the stylesheet the page links to (FONTS) and its font files are saved at install, and any
 *   font that loads later is saved too.
 * - Pages: the network first (so a new release shows), the saved page when offline. Everything else: the saved copy
 *   first, the network otherwise (and then it's saved).
 */
const VERSION = '__VERSION__';
const SHELL = __SHELL__;
const VOICE = __VOICE__;
/** The Google Fonts stylesheet the page links to; it and its font files are saved at install. */
const FONTS = __FONTS__;
const SHELL_CACHE = `mm-shell-${VERSION}`;
const VOICE_CACHE = 'mm-voice';
const FONT_CACHE = 'mm-fonts';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

const scope = new URL(self.registration.scope);
const abs = (path) => new URL(path, scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL.map(abs))).then(saveFonts).then(() => self.skipWaiting()));
});

/** Saves the fonts stylesheet and every font file it names, so the app looks the same offline. Never stops the install. */
async function saveFonts() {
  if (!FONTS) return;
  try {
    const cache = await caches.open(FONT_CACHE);
    const css = await fetch(FONTS, { mode: 'cors' });
    if (!css.ok) return;
    await cache.put(FONTS, css.clone());
    const urls = [...(await css.text()).matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
    await Promise.all(urls.map(async (u) => {
      if (await cache.match(u)) return;
      const r = await fetch(u, { mode: 'cors' });
      if (r.ok) await cache.put(u, r);
    }));
  } catch { /* offline at install: fonts are saved the next time they load */ }
}

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith('mm-shell-') && name !== SHELL_CACHE) await caches.delete(name);
    // recordings that no release uses any more
    const voice = await caches.open(VOICE_CACHE);
    const wanted = new Set(VOICE.map(abs));
    for (const req of await voice.keys()) if (!wanted.has(req.url)) await voice.delete(req);
    await self.clients.claim();
  })());
});

const isVoice = (url) => url.origin === scope.origin && url.pathname.startsWith(new URL('voice/', scope).pathname);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(FONT_CACHE, req));
    return;
  }
  if (url.origin !== scope.origin) return;

  if (req.mode === 'navigate') {
    // a new release shows when online; offline, the saved page (the app's addresses live in the hash, so it's always the one page)
    event.respondWith(fetch(req).catch(async () => (await caches.match(req)) ?? (await caches.match(abs('index.html'))) ?? (await caches.match(abs('./')))));
    return;
  }
  event.respondWith(cacheFirst(isVoice(url) && !url.pathname.endsWith('manifest.json') ? VOICE_CACHE : SHELL_CACHE, req));
});

/** The saved copy if there is one; else the network, and save what comes back. */
async function cacheFirst(cacheName, req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') {
    const cache = await caches.open(cacheName);
    cache.put(req, res.clone()).catch(() => {});
  }
  return res;
}

/* ---------- saving every recording in the background ---------- */

let downloading = null;

async function voiceStatus() {
  const voice = await caches.open(VOICE_CACHE);
  const saved = new Set((await voice.keys()).map((r) => r.url));
  return { version: VERSION, total: VOICE.length, saved: VOICE.filter((p) => saved.has(abs(p))).length };
}

async function tell(message) {
  for (const client of await self.clients.matchAll({ includeUncontrolled: true })) client.postMessage(message);
}

async function downloadVoice() {
  const voice = await caches.open(VOICE_CACHE);
  const saved = new Set((await voice.keys()).map((r) => r.url));
  const missing = VOICE.map(abs).filter((u) => !saved.has(u));
  let done = VOICE.length - missing.length;
  let next = 0;
  const worker = async () => {
    while (next < missing.length) {
      const u = missing[next++];
      try {
        const res = await fetch(u);
        if (res.ok) { await voice.put(u, res); done++; }
      } catch { /* offline or a dropped connection: try again on the next visit */ }
      if (done % 25 === 0 || done === VOICE.length) tell({ type: 'voice-status', version: VERSION, total: VOICE.length, saved: done });
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  tell({ type: 'voice-status', ...(await voiceStatus()) });
}

self.addEventListener('message', (event) => {
  const msg = event.data ?? {};
  if (msg.type === 'voice-status') event.waitUntil(voiceStatus().then((s) => event.source?.postMessage({ type: 'voice-status', ...s })));
  if (msg.type === 'download-voice') {
    downloading ??= downloadVoice().finally(() => { downloading = null; });
    event.waitUntil(downloading);
  }
});
