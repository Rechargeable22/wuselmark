// Offline spielbar. Wer „Für unterwegs“ geladen hat (src/app/offline.ts), bekommt immer genau diese eine vollständige Fassung.
// Ohne Download gilt: erst das Netz, und nur wenn das nicht antwortet, was zuletzt gemerkt wurde.
const PRE = 'wuselmark-', LOSE = PRE + 'lose', STAND = PRE + 'stand';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.delete(PRE + 'v2').then(() => self.clients.claim()))); // nur Eigenes löschen: Auf derselben Adresse können andere Seiten liegen
const wurzel = () => new URL('./', self.registration.scope).href;
async function antwort(q) {
  const u = new URL(q.url), seite = u.href.split(/[?#]/)[0] === wurzel() || u.href.split(/[?#]/)[0] === wurzel() + 'index.html', key = seite ? wurzel() : q.url.split(/[?#]/)[0];
  const s = await (await caches.open(STAND)).match('./stand');
  if (s) { const { v } = await s.json(), da = await (await caches.open(PRE + v)).match(key); if (da) return da; }
  const c = await caches.open(LOSE);
  try { const r = await fetch(q); if (r.ok && r.status === 200) await c.put(key, r.clone()); return r; } catch (e) { const alt = await c.match(key); if (alt) return alt; throw e; }
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || !u.href.startsWith(wurzel()) || q.headers.has('range') || /\/(party\.html|notiz|lan\.json|offline\.json)$/.test(u.pathname) || u.searchParams.has('frisch')) return;
  e.respondWith(antwort(q));
});
