'use strict';

// Every file the app loads, so it opens offline after one visit. tests/tes.js checks that none is missing.
const BERKAS_APP = [
  './', 'index.html', 'manifest.json', 'assets/ikon.svg', 'styles/default.design.md',
  'css/slide.css', 'css/editor.css',
  ...['bahasa', 'icon', 'layout', 'teks', 'slide', 'grafik', 'elemen', 'simpan', 'designmd', 'prompt', 'zip', 'ekspor', 'keadaan', 'panel', 'panel-elemen', 'panel-ai', 'editor'].map(nama => `js/${nama}.js`),
  ...['GoogleSans', 'GoogleSansItalic', 'Amiri-Regular', 'Amiri-Bold'].map(nama => `fonts/${nama}.ttf`),
];
const NAMA_CACHE = 'geser';

self.addEventListener('install', acara => acara.waitUntil(caches.open(NAMA_CACHE).then(cache => cache.addAll(BERKAS_APP))));

// Network first, so an update shows up on the next load. The cache only answers when offline.
self.addEventListener('fetch', acara => {
  const { request } = acara;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  acara.respondWith(fetch(request).then(async jawaban => {
    if (jawaban.ok) await (await caches.open(NAMA_CACHE)).put(request, jawaban.clone());
    return jawaban;
  }).catch(async galat => {
    const simpanan = await caches.match(request, { ignoreSearch: true });
    if (simpanan) return simpanan;
    throw galat;
  }));
});
