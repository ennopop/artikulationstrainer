// Service Worker: zuerst aus dem Netz (immer die neueste Version),
// ohne Netz oder bei sehr langsamem Netz aus dem Zwischenspeicher.
// Neue Versionen kommen mit Netz von selbst. VERSION nur erhöhen, wenn Dateien wegfallen oder umbenannt werden.

const VERSION = 'v2';
const SPEICHER = `artikulationstrainer-${VERSION}`;
const WARTEZEIT_MS = 4000;

const DATEIEN = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/styles.css',
  'js/app.js',
  'js/analyse.js',
  'js/inhalte.js',
  'js/pegel.js',
  'js/plan.js',
  'js/recorder.js',
  'js/storage.js',
  'js/views/ansage.js',
  'js/views/aufnahme.js',
  'js/views/bewertung.js',
  'js/views/fuehrung.js',
  'js/views/training.js',
  'js/views/uebungen.js',
  'js/views/verlauf.js',
  'icons/icon-180.png',
  'icons/icon-512.png',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SPEICHER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(namen => Promise.all(namen.filter(n => n.startsWith('artikulationstrainer-') && n !== SPEICHER).map(n => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

async function ausSpeicher(anfrage) {
  const c = await caches.open(SPEICHER);
  return (await c.match(anfrage, { ignoreSearch: true }))
    ?? (anfrage.mode === 'navigate' ? await c.match('index.html') : undefined);
}

async function netzZuerst(anfrage) {
  const c = await caches.open(SPEICHER);
  const netz = fetch(anfrage).then(antwort => {
    if (antwort.status === 200) c.put(anfrage, antwort.clone()).catch(() => {});
    return antwort;
  });
  netz.catch(() => {}); // Fehler wird unten behandelt; hier nur „unbehandelt“-Meldungen vermeiden
  // Sehr langsames Netz (z. B. in der Halle): nach kurzer Zeit den Zwischenspeicher nehmen, falls vorhanden.
  const frist = new Promise(resolve => setTimeout(resolve, WARTEZEIT_MS)).then(() => ausSpeicher(anfrage));
  try {
    const erstes = await Promise.race([netz, frist]);
    if (erstes) return erstes;
    return await netz;
  } catch {
    const gespeichert = await ausSpeicher(anfrage);
    if (gespeichert) return gespeichert;
    throw new Error('offline und nicht gespeichert');
  }
}

self.addEventListener('fetch', event => {
  const anfrage = event.request;
  if (anfrage.method !== 'GET' || new URL(anfrage.url).origin !== self.location.origin) return;
  event.respondWith(netzZuerst(anfrage));
});
