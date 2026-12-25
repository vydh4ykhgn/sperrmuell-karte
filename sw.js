// Offline-Speicher der Web-Fassung. build_web.py setzt VERSION und DATEIEN ein und schreibt web/sw.js.
// Alle Dateien einer Fassung werden zusammen geladen, Programm und Daten passen also immer zueinander.
// Eine neue Fassung lädt im Hintergrund und gilt ab dem nächsten Öffnen der App.
const VERSION = '4b3340e15c79';
const DATEIEN = ["attraktivitaet.json", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "./", "lib/jszip.min.js", "lib/leaflet.min.css", "lib/leaflet.min.js", "lib/papaparse.min.js", "manifest.webmanifest", "routing_vorab.json", "strassen_linien.json"];
const PREFIX = 'sperrmuell-';
const CACHE = PREFIX + VERSION;
const BASIS = new URL('./', self.location).href;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d + '?v=' + VERSION, { cache: 'reload' }))))));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(BASIS)) return;  // Kartenbild und Routen gehen direkt ins Netz
  const ziel = r.mode === 'navigate' ? BASIS : r.url;
  e.respondWith(caches.open(CACHE).then(c => c.match(ziel, { ignoreSearch: true })).then(t => t || fetch(r)));
});
