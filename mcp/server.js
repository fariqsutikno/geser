'use strict';

// Local MCP server for Geser. Serves the app, the MCP endpoint and PNG render jobs.
// No dependencies: Node.js 19 or newer, plus Chrome, Chromium or Brave for PNG export.

const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');

const AKAR = path.resolve(__dirname, '..');
const PORT_UTAMA = 3132;
const PORT_ACAK_MIN = 49152;
const PORT_ACAK_MAKS = 65535;
const PERCOBAAN_PORT = 50;
const BATAS_BADAN_BYTE = 2 * 1024 * 1024;
const BATAS_GAMBAR_BYTE = 60 * 1024 * 1024;
const BATAS_RENDER_MS = 45_000;
const VERSI_SERVER = '1.0';
const VERSI_MCP = ['2025-06-18', '2025-03-26', '2024-11-05'];
const UKURAN_SAH = ['4:5', '3:4', '1:1', '9:16', '16:9', '4:3'];
const FOLDER_OUTPUT = path.join(AKAR, 'output');
const FOLDER_STATIS = ['assets', 'css', 'js', 'fonts', 'styles'];
const BERKAS_ROOT = ['index.html', 'sw.js', 'manifest.json'];
const JENIS_STATIS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif',
};
const BERKAS_KODE = ['icon', 'layout', 'teks', 'slide', 'grafik', 'elemen', 'simpan', 'keadaan'];
const KODE_APP = BERKAS_KODE.map(nama => fs.readFileSync(path.join(AKAR, 'js', `${nama}.js`), 'utf8')).join('\n;\n');
// The app scripts share one global scope. In a sandbox each session gets its own copy of that scope.
const JEMBATAN = `
;globalThis.geser = {
  LAYOUT, UKURAN, KELOMPOK, PERAN, karoselBaru, slideBaru, terapkanLayout, gantiKarosel, gabungBungkus,
  semuaBlok, teksPolos, periksaFile, bungkusDesain, isSlideSiap, isTerisi, cocokUkuran, isCariCocok, tagLayout,
  isElemenSah, ICON_LUCIDE,
  ambilKarosel: () => karosel,
  ambilPustaka: () => pustaka,
};`;
const PETUNJUK_MCP = 'Geser makes Instagram carousels, stories and presentation slides on the user\'s computer. '
  + 'Each MCP session has its own design in memory. Use list_layouts to find a layout id, create_design to start, '
  + 'get_design to see element ids, set_text to write text, and export_png to save PNG files. '
  + 'Fill lists, tables, charts, timelines and calendars with set_list, set_table, set_chart, set_timeline and set_calendar. '
  + 'Photos cannot be added through MCP yet. '
  + 'save_design and open_design read and write .geser files. Files go to the output folder inside the Geser folder.';

const KUNCI = crypto.randomBytes(24).toString('base64url');
const sesiAktif = new Map();
const tugasRender = new Map();
let portAktif = 0;

// ---- Sandbox and text helpers ----

function buatSesi() {
  const konteks = vm.createContext({
    console, structuredClone, setTimeout, clearTimeout, setInterval, clearInterval,
    URL, URLSearchParams, TextEncoder, TextDecoder, crypto: crypto.webcrypto,
    segarkan() {}, jadwalkanSimpan() {}, pesan() {}, pasangFont() {},
  });
  vm.runInContext(KODE_APP + JEMBATAN, konteks, { filename: 'geser-app.js' });
  const sesi = { g: konteks.geser, berkas: new Map() };
  sesi.g.gantiKarosel(sesi.g.karoselBaru({}));
  return sesi;
}

const ringkas = (teks, batas = 140) => {
  const satu = String(teks).replace(/\s+/g, ' ').trim();
  return satu.length > batas ? `${satu.slice(0, batas - 1)}…` : satu;
};
const jumlahKata = (n, kata) => `${n} ${kata}${n === 1 ? '' : 's'}`;
const teksSah = (nilai, batas) => typeof nilai === 'string' && nilai.length <= batas;

// Package the current design with only the uploaded files it still uses.
function bungkusDenganBerkas(g, sesi) {
  const design = g.bungkusDesain(g.ambilKarosel(), g.ambilPustaka());
  const jejak = JSON.stringify(design);
  const berkas = {};
  for (const [id, alamat] of sesi.berkas) if (jejak.includes(id)) berkas[id] = alamat;
  return { design, berkas };
}
const namaBerkas = nama => String(nama).replace(/[\\/:*?"<>|]+/g, '-').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 80) || 'geser';
const rapikanNama = nama => String(nama ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);

// Rich text for user content: **bold** and ==highlight==, with no sample colours.
function potonganTeks(markah) {
  const hasil = [];
  let tebal = false, stabilo = false;
  for (const bagian of markah.split(/(\*\*|==)/)) {
    if (bagian === '**') { tebal = !tebal; continue; }
    if (bagian === '==') { stabilo = !stabilo; continue; }
    if (!bagian) continue;
    const akhir = hasil.at(-1);
    if (akhir && Boolean(akhir.tebal) === tebal && Boolean(akhir.stabilo) === stabilo) akhir.isi += bagian;
    else hasil.push({ isi: bagian, ...(tebal && { tebal: true }), ...(stabilo && { stabilo: true }) });
  }
  return hasil;
}

// ---- Design summaries ----

function barisBlok(g, blok) {
  const nama = blok.jenis === 'teks' ? (g.PERAN[blok.peran]?.nama || blok.peran || 'text') : blok.jenis;
  if (blok.jenis === 'teks' || blok.jenis === 'tombol') {
    const teks = blok.teks ? g.teksPolos(blok.teks).trim() : '';
    if (teks) return `  - ${blok.id} ${nama}: "${ringkas(teks)}"`;
    const contoh = typeof blok.contoh === 'string' ? blok.contoh : '';
    return `  - ${blok.id} ${nama}: (empty)${contoh ? ` sample: "${ringkas(contoh, 70)}"` : ''}`;
  }
  const isMilikUser = blok.jenis === 'kalender' ? Boolean(blok.pilihanSendiri) : g.isTerisi(blok);
  const isi = (isMilikUser ? blok.butir : blok.contoh) || [];
  const awalan = `  - ${blok.id} ${nama}${isMilikUser ? '' : ' (sample)'}`;
  if (blok.jenis === 'daftar') {
    const teks = isi.map(p => [p.judul, p.isi].filter(Boolean).join(' - ')).filter(Boolean).join(' | ');
    return `${awalan} ${jumlahKata(isi.length, 'point')}: "${ringkas(teks, 200)}"`;
  }
  if (blok.jenis === 'tabel') {
    const teks = isi.map(baris => baris.join(' | ')).join(' / ');
    return `${awalan} ${isi.length} rows x ${isi[0]?.length || 0} columns: "${ringkas(teks, 200)}"`;
  }
  if (blok.jenis === 'grafik') {
    const teks = isi.map(p => `${p.judul} ${p.nilai}${blok.satuan || ''}`).join(', ');
    return `${awalan} ${blok.model}: "${ringkas(teks, 200)}"`;
  }
  if (blok.jenis === 'linimasa') {
    const teks = isi.map(p => [p.kapan, p.judul, p.isi].filter(Boolean).join(' - ')).join(' | ');
    return `${awalan}: "${ringkas(teks, 200)}"`;
  }
  if (blok.jenis === 'kalender') {
    const tanda = isi.map(t => `day ${t.tanggal}${t.label ? ` ${t.label}` : ''}`).join(', ');
    return `${awalan} ${blok.tahun}-${String(blok.bulan).padStart(2, '0')}${tanda ? `: ${ringkas(tanda, 160)}` : ''}`;
  }
  return awalan;
}

function ringkasSlide(g, slide, i) {
  const baris = [`Slide ${i + 1} - layout: ${slide.layout || '(none)'}`];
  const blok = g.semuaBlok(slide).filter(b => !b.sembunyi);
  if (!blok.length) baris.push('  (no elements)');
  for (const b of blok) baris.push(barisBlok(g, b));
  if (slide.simpanan?.length) baris.push(`  Kept aside, not shown: ${jumlahKata(slide.simpanan.length, 'element')}`);
  return baris.join('\n');
}

function ringkasDesain(g) {
  const k = g.ambilKarosel();
  const u = g.UKURAN[k.setup.ukuran];
  return [
    `Design: "${k.nama}" (${k.setup.ukuran}, ${u.lebar}x${u.tinggi})`,
    `Slides: ${k.slide.length}`,
    '',
    ...k.slide.flatMap((slide, i) => [ringkasSlide(g, slide, i), '']),
  ].join('\n').trim();
}

function cariLayout(g, id) {
  const tata = g.LAYOUT.find(l => l.id === id);
  if (!tata) throw new Error(`No layout with id "${id}". Call list_layouts to find one.`);
  return tata;
}

function nomorSlide(nilai, jumlah, nama = 'slide') {
  const nomor = Number(nilai);
  if (!Number.isInteger(nomor) || nomor < 1 || nomor > jumlah) throw new Error(`The ${nama} must be a number from 1 to ${jumlah}.`);
  return nomor - 1;
}

function cariBlok(g, id) {
  for (const slide of g.ambilKarosel().slide) {
    const blok = g.semuaBlok(slide).find(b => b.id === id);
    if (blok) return blok;
  }
  throw new Error(`No element with id "${id}" in this design. Call get_design to see the current ids.`);
}

function blokJenis(g, args, jenis, label) {
  const id = String(args.element ?? '').trim();
  if (!id) throw new Error('Give an element id from get_design.');
  const blok = cariBlok(g, id);
  if (blok.jenis !== jenis) throw new Error(`Element ${id} is a ${blok.jenis} element, not a ${label}.`);
  return blok;
}

// ---- Tools ----

function toolDaftarLayout({ g, args }) {
  const cari = String(args.search ?? '').trim();
  const ukuran = args.size;
  if (ukuran != null && !g.UKURAN[ukuran]) throw new Error(`Unknown size "${ukuran}". Use one of: ${UKURAN_SAH.join(', ')}.`);
  const cocok = g.LAYOUT.filter(l => (!ukuran || g.cocokUkuran(l, ukuran)) && (!cari || g.isCariCocok(l, cari)));
  const batas = 40;
  const baris = cocok.slice(0, batas).map(l => {
    const tag = g.tagLayout(l).filter(t => !['simple', 'plain', 'position'].includes(t)).slice(0, 8).join(', ');
    return `- ${l.id} - ${l.nama} (${g.KELOMPOK[l.kelompok] || l.kelompok}, ${jumlahKata(l.kolom, 'column')}${tag ? `; tags: ${tag}` : ''})`;
  });
  const sisa = cocok.length > batas ? ` Showing the first ${batas}; add words to search to narrow it.` : '';
  if (!cocok.length) return 'No layout matches. Try fewer or different words, for example "cover", "table", "timeline" or "arabic".';
  return `${jumlahKata(cocok.length, 'layout')} match.${sisa}\n${baris.join('\n')}`;
}

function toolBuatDesain({ g, args }) {
  const ukuran = args.size || '4:5';
  if (!g.UKURAN[ukuran]) throw new Error(`Unknown size "${ukuran}". Use one of: ${UKURAN_SAH.join(', ')}.`);
  // Check the layout first, so a wrong id leaves the current design alone.
  const tata = args.layout != null ? cariLayout(g, String(args.layout)) : null;
  const karosel = g.karoselBaru({ ukuran });
  karosel.nama = rapikanNama(args.name) || 'Untitled';
  g.gantiKarosel(karosel);
  if (tata) {
    const k = g.ambilKarosel();
    k.slide[0] = g.terapkanLayout(k.slide[0], tata);
  }
  return `${ringkasDesain(g)}\n\nUse set_text with an element id to write text. For lists, tables, charts, timelines and calendars, use the matching set_ tool.`;
}

function toolLihatDesain({ g, args }) {
  const k = g.ambilKarosel();
  if (args.slide != null) {
    const i = nomorSlide(args.slide, k.slide.length);
    return `Design: "${k.nama}"\n\n${ringkasSlide(g, k.slide[i], i)}`;
  }
  return ringkasDesain(g);
}

function toolPasangLayout({ g, args }) {
  const k = g.ambilKarosel();
  const i = args.slide == null ? 0 : nomorSlide(args.slide, k.slide.length);
  if (args.layout == null) throw new Error('Give a layout id from list_layouts.');
  const tata = cariLayout(g, String(args.layout));
  k.slide[i] = g.terapkanLayout(k.slide[i], tata);
  return `${ringkasSlide(g, k.slide[i], i)}\n\nElement ids changed. Content that does not fit is kept aside.`;
}

function toolIsiTeks({ g, args }) {
  const id = String(args.element ?? '').trim();
  if (!id) throw new Error('Give an element id from get_design.');
  if (typeof args.text !== 'string') throw new Error('Give text as a string.');
  const blok = cariBlok(g, id);
  if (blok.jenis !== 'teks' && blok.jenis !== 'tombol') throw new Error(`Element ${id} is a ${blok.jenis} element. set_text writes text and button elements only. Use set_list, set_table, set_chart, set_timeline or set_calendar for those elements.`);
  const teks = args.text.replace(/\r\n/g, '\n');
  if (teks.trim()) blok.teks = potonganTeks(teks); else delete blok.teks;
  const nama = g.PERAN[blok.peran]?.nama || blok.peran || 'button';
  return `Set ${id} (${nama}): "${ringkas(teks) || '(empty)'}"`;
}

function toolIsiDaftar({ g, args }) {
  const blok = blokJenis(g, args, 'daftar', 'list');
  if (!Array.isArray(args.items) || !args.items.length) throw new Error('Give items as a non-empty list of { title, text }.');
  if (args.items.length > 20) throw new Error('A list can have at most 20 points.');
  const butir = args.items.map((item, i) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(`Item ${i + 1} must be an object with title and text.`);
    const judul = item.title == null ? '' : item.title;
    const isi = item.text == null ? '' : item.text;
    if (!teksSah(judul, 200) || !teksSah(isi, 200)) throw new Error(`Item ${i + 1}: title and text must be text up to 200 characters.`);
    if (!judul.trim() && !isi.trim()) throw new Error(`Item ${i + 1} needs a title or text.`);
    if (item.icon != null && (typeof item.icon !== 'string' || !Object.hasOwn(g.ICON_LUCIDE, item.icon))) throw new Error(`Item ${i + 1}: unknown icon "${String(item.icon).slice(0, 30)}". Use a Lucide icon name such as "check".`);
    return { judul, isi, ...(item.icon ? { icon: item.icon } : {}) };
  });
  blok.butir = butir;
  return `Filled list ${blok.id} with ${jumlahKata(butir.length, 'point')}.\n${barisBlok(g, blok)}`;
}

function toolIsiTabel({ g, args }) {
  const blok = blokJenis(g, args, 'tabel', 'table');
  if (!Array.isArray(args.rows) || !args.rows.length) throw new Error('Give rows as a list of rows, each a list of cell texts.');
  const butir = args.rows.map((baris, i) => {
    if (!Array.isArray(baris)) throw new Error(`Row ${i + 1} must be a list of cell texts.`);
    return baris.map((sel, k) => {
      if (typeof sel !== 'string') throw new Error(`Row ${i + 1}, column ${k + 1} must be text. Use "" for an empty cell.`);
      return sel;
    });
  });
  if (butir.some(baris => baris.length !== butir[0].length)) throw new Error('Every row must have the same number of cells.');
  const calon = { ...blok, butir };
  if (!g.isElemenSah.tabel(calon)) throw new Error('A table needs 1 to 12 rows, 2 to 5 columns, and cells up to 120 characters.');
  if (!g.isTerisi(calon)) throw new Error('A table needs at least one cell with text.');
  blok.butir = butir;
  return `Filled table ${blok.id} with ${butir.length} rows and ${jumlahKata(butir[0].length, 'column')}.\n${barisBlok(g, blok)}`;
}

function toolIsiGrafik({ g, args }) {
  const blok = blokJenis(g, args, 'grafik', 'chart');
  if (!Array.isArray(args.points) || !args.points.length) throw new Error('Give points as a non-empty list of { label, value }.');
  if (args.points.length > 12) throw new Error('A chart can have at most 12 points.');
  const butir = args.points.map((poin, i) => {
    if (!poin || typeof poin !== 'object' || Array.isArray(poin)) throw new Error(`Point ${i + 1} must be an object with label and value.`);
    const judul = poin.label == null ? '' : poin.label;
    if (!teksSah(judul, 120)) throw new Error(`Point ${i + 1}: label must be text up to 120 characters.`);
    const nilai = typeof poin.value === 'number' && Number.isFinite(poin.value) ? String(poin.value) : poin.value;
    if (!teksSah(nilai, 40) || !nilai.trim()) throw new Error(`Point ${i + 1}: value must be a number or a short text such as "55" or "1,250".`);
    if (poin.highlight != null && typeof poin.highlight !== 'boolean') throw new Error(`Point ${i + 1}: highlight must be true or false.`);
    return { judul, nilai, ...(poin.highlight ? { sorot: true } : {}) };
  });
  blok.butir = butir;
  return `Filled ${blok.model} chart ${blok.id} with ${jumlahKata(butir.length, 'point')}.\n${barisBlok(g, blok)}`;
}

const STATUS_LINIMASA = { done: 'selesai', current: 'kini', upcoming: 'nanti' };
const AWAL_PEKAN = { monday: 'senin', sunday: 'minggu' };

function toolIsiLinimasa({ g, args }) {
  const blok = blokJenis(g, args, 'linimasa', 'timeline');
  if (!Array.isArray(args.points) || !args.points.length) throw new Error('Give points as a non-empty list of { when, title, text, state }.');
  const butir = args.points.map((poin, i) => {
    if (!poin || typeof poin !== 'object' || Array.isArray(poin)) throw new Error(`Point ${i + 1} must be an object with title, when and text.`);
    const titik = {};
    for (const [kunci, asal] of [['kapan', 'when'], ['judul', 'title'], ['isi', 'text']]) {
      const isi = poin[asal] == null ? '' : poin[asal];
      if (typeof isi !== 'string') throw new Error(`Point ${i + 1}: ${asal} must be text.`);
      if (isi.trim()) titik[kunci] = isi;
    }
    if (poin.state != null) {
      if (!Object.hasOwn(STATUS_LINIMASA, poin.state)) throw new Error(`Point ${i + 1}: state must be done, current or upcoming.`);
      titik.status = STATUS_LINIMASA[poin.state];
    }
    if (!titik.kapan && !titik.judul && !titik.isi) throw new Error(`Point ${i + 1} needs a title, when, or text.`);
    return titik;
  });
  if (!g.isElemenSah.linimasa({ ...blok, butir })) throw new Error('A timeline needs 1 to 10 points, and each text can be up to 120 characters.');
  blok.butir = butir;
  return `Filled timeline ${blok.id} with ${jumlahKata(butir.length, 'point')}.\n${barisBlok(g, blok)}`;
}

function toolIsiKalender({ g, args }) {
  const blok = blokJenis(g, args, 'kalender', 'calendar');
  if (args.month == null && args.year == null && args.weekStart == null && args.dates == null) throw new Error('Give month, year, weekStart or dates.');
  const baru = { ...blok };
  if (args.month != null) {
    if (!Number.isInteger(args.month)) throw new Error('month must be a whole number from 1 to 12.');
    baru.bulan = args.month;
  }
  if (args.year != null) {
    if (!Number.isInteger(args.year)) throw new Error('year must be a whole number.');
    baru.tahun = args.year;
  }
  if (args.weekStart != null) {
    if (!Object.hasOwn(AWAL_PEKAN, args.weekStart)) throw new Error('weekStart must be "monday" or "sunday".');
    baru.mulai = AWAL_PEKAN[args.weekStart];
  }
  if (args.dates != null) {
    if (!Array.isArray(args.dates)) throw new Error('dates must be a list of { day, label }.');
    baru.butir = args.dates.map((tanda, i) => {
      if (!tanda || typeof tanda !== 'object' || !Number.isInteger(tanda.day)) throw new Error(`Date ${i + 1} needs a whole day from 1 to 31.`);
      const label = tanda.label == null ? '' : tanda.label;
      if (typeof label !== 'string') throw new Error(`Date ${i + 1}: label must be text.`);
      return { tanggal: tanda.day, ...(label && { label }) };
    });
  } else if (!blok.butir) baru.butir = structuredClone(blok.contoh || []);
  baru.pilihanSendiri = true;
  if (!g.isElemenSah.kalender(baru)) throw new Error('Check the calendar fields: month 1 to 12, year 1900 to 2200, up to 31 dates with day 1 to 31, and labels up to 120 characters.');
  Object.assign(blok, { bulan: baru.bulan, tahun: baru.tahun, mulai: baru.mulai, butir: baru.butir, pilihanSendiri: true });
  return `Updated calendar ${blok.id}.\n${barisBlok(g, blok)}`;
}

function toolTambahSlide({ g, args }) {
  const k = g.ambilKarosel();
  let posisi = k.slide.length;
  if (args.after != null) {
    if (!Number.isInteger(args.after) || args.after < 1 || args.after > k.slide.length) throw new Error(`after must be a number from 1 to ${k.slide.length}.`);
    posisi = args.after;
  }
  const slide = g.slideBaru();
  slide.gaya = { ...k.slide[k.slide.length - 1].gaya, latar: null };
  const baru = args.layout != null ? g.terapkanLayout(slide, cariLayout(g, String(args.layout))) : slide;
  k.slide.splice(posisi, 0, baru);
  return `Added slide ${posisi + 1}.\n${ringkasSlide(g, baru, posisi)}`;
}

async function toolSimpanDesain({ g, sesi, args }) {
  const k = g.ambilKarosel();
  if (args.name != null && rapikanNama(args.name)) k.nama = rapikanNama(args.name);
  await fsp.mkdir(FOLDER_OUTPUT, { recursive: true });
  const { design, berkas } = bungkusDenganBerkas(g, sesi);
  const teks = JSON.stringify({ format: 'geser', versi: 1, ...design, berkas });
  g.periksaFile(teks);
  const tujuan = path.join(FOLDER_OUTPUT, `${namaBerkas(k.nama)}.geser`);
  await fsp.writeFile(tujuan, teks);
  return `Saved "${k.nama}" with ${jumlahKata(k.slide.length, 'slide')} to ${tujuan}`;
}

async function toolBukaDesain({ g, sesi, args }) {
  if (typeof args.path !== 'string' || !args.path.trim()) throw new Error('Give the path of a .geser file.');
  const alamat = path.isAbsolute(args.path) ? args.path : path.join(AKAR, args.path);
  let teks;
  try { teks = await fsp.readFile(alamat, 'utf8'); } catch { throw new Error(`Can't read ${alamat}.`); }
  const isi = g.periksaFile(teks);
  const { karosel } = g.gabungBungkus(isi, true);
  g.gantiKarosel(karosel);
  sesi.berkas = new Map(Object.entries(isi.berkas || {}));
  return `Opened ${alamat}.\n${ringkasDesain(g)}`;
}

async function toolEksporPng({ g, sesi, args }) {
  const k = g.ambilKarosel();
  let daftar;
  if (args.slide != null) {
    const i = nomorSlide(args.slide, k.slide.length);
    if (!k.slide[i].layout) throw new Error(`Slide ${i + 1} has no layout yet. Use set_layout first.`);
    daftar = [i];
  } else {
    daftar = k.slide.flatMap((slide, i) => g.isSlideSiap(slide) ? [i] : []);
    if (!daftar.length) throw new Error('Nothing to export yet. Add a layout with set_layout, then try again.');
  }
  const baris = [];
  for (const i of daftar) {
    const kosong = g.semuaBlok(k.slide[i]).filter(b => !b.sembunyi && !g.isTerisi(b)).length;
    const tujuan = await renderPng(sesi, i);
    baris.push(`- ${tujuan}${kosong ? ` (${jumlahKata(kosong, 'empty element')} left out)` : ''}`);
  }
  return `Saved ${jumlahKata(daftar.length, 'PNG file')}:\n${baris.join('\n')}`;
}

const KERJA_TOOL = {
  list_layouts: toolDaftarLayout,
  create_design: toolBuatDesain,
  get_design: toolLihatDesain,
  set_layout: toolPasangLayout,
  set_text: toolIsiTeks,
  set_list: toolIsiDaftar,
  set_table: toolIsiTabel,
  set_chart: toolIsiGrafik,
  set_timeline: toolIsiLinimasa,
  set_calendar: toolIsiKalender,
  add_slide: toolTambahSlide,
  save_design: toolSimpanDesain,
  open_design: toolBukaDesain,
  export_png: toolEksporPng,
};

const DAFTAR_TOOL = [
  {
    name: 'list_layouts',
    description: "Find slide layouts in Geser's catalog of 306. Returns layout ids, names, categories and tags. Use an id with create_design, set_layout or add_slide.",
    inputSchema: { type: 'object', properties: {
      search: { type: 'string', description: 'Words that must all match a layout, for example "cover", "price table", "timeline" or "arabic".' },
      size: { type: 'string', enum: UKURAN_SAH, description: 'Only layouts that suit this slide size.' },
    } },
  },
  {
    name: 'create_design',
    description: 'Start a new design in this session. Replaces the design in memory; saved files stay on disk.',
    inputSchema: { type: 'object', properties: {
      name: { type: 'string', description: 'Design name. Default "Untitled".' },
      size: { type: 'string', enum: UKURAN_SAH, description: 'Slide size. Default "4:5" (Instagram feed).' },
      layout: { type: 'string', description: 'Optional layout id for slide 1, from list_layouts.' },
    } },
  },
  {
    name: 'get_design',
    description: 'Show the current design: slide numbers, layout ids and elements with their ids and text.',
    inputSchema: { type: 'object', properties: {
      slide: { type: 'integer', minimum: 1, description: 'Show only this slide. Slides start at 1.' },
    } },
  },
  {
    name: 'set_layout',
    description: 'Change one slide to another layout and keep its text. Content that does not fit is kept aside and not shown. Element ids change after this call.',
    inputSchema: { type: 'object', properties: {
      slide: { type: 'integer', minimum: 1, description: 'Slide number, starts at 1. Default 1.' },
      layout: { type: 'string', description: 'Layout id from list_layouts.' },
    }, required: ['layout'] },
  },
  {
    name: 'set_text',
    description: 'Write text into a text or button element. Use a new line for another paragraph, **word** for bold and ==word== for a highlight.',
    inputSchema: { type: 'object', properties: {
      element: { type: 'string', description: 'Element id from get_design.' },
      text: { type: 'string', description: 'The text to write. An empty string clears it.' },
    }, required: ['element', 'text'] },
  },
  {
    name: 'set_list',
    description: 'Fill a list element. Replaces all its points. Text is plain. For list layouts that look like a table, put the two cells in text separated by " | ".',
    inputSchema: { type: 'object', properties: {
      element: { type: 'string', description: 'Element id from get_design.' },
      items: { type: 'array', minItems: 1, maxItems: 20, description: 'Points in order. Each needs a title or text.', items: { type: 'object', properties: {
        title: { type: 'string', description: 'Point title.' },
        text: { type: 'string', description: 'Detail under or beside the title. Optional.' },
        icon: { type: 'string', description: 'Only for icon lists. A Lucide icon name, for example "check", "user" or "calendar".' },
      } } },
    }, required: ['element', 'items'] },
  },
  {
    name: 'set_table',
    description: 'Fill a table element. Replaces all rows. The first row is usually the header. Use [v] for a check mark, [x] for a cross, and **words** for bold.',
    inputSchema: { type: 'object', properties: {
      element: { type: 'string', description: 'Element id from get_design.' },
      rows: { type: 'array', minItems: 1, maxItems: 12, description: '1 to 12 rows. Each row is a list of 2 to 5 cell texts, and all rows have the same number of cells. Cells can have up to 120 characters.', items: { type: 'array', items: { type: 'string' } } },
    }, required: ['element', 'rows'] },
  },
  {
    name: 'set_chart',
    description: 'Fill a chart element (bars, horizontal bars, line or donut). Replaces all its points. Set highlight on one point to mark it; without one, the largest value is marked.',
    inputSchema: { type: 'object', properties: {
      element: { type: 'string', description: 'Element id from get_design.' },
      points: { type: 'array', minItems: 1, maxItems: 12, description: 'Points in order.', items: { type: 'object', properties: {
        label: { type: 'string', description: 'Name under the bar, point or slice.' },
        value: { type: ['string', 'number'], description: 'Value, for example 55 or "55". The chart unit is added automatically.' },
        highlight: { type: 'boolean', description: 'Mark this point with the accent color.' },
      }, required: ['label', 'value'] } },
    }, required: ['element', 'points'] },
  },
  {
    name: 'set_timeline',
    description: 'Fill a timeline element. Replaces all its points.',
    inputSchema: { type: 'object', properties: {
      element: { type: 'string', description: 'Element id from get_design.' },
      points: { type: 'array', minItems: 1, maxItems: 10, description: '1 to 10 points in order. Each text can have up to 120 characters.', items: { type: 'object', properties: {
        when: { type: 'string', description: 'Short date or step label, for example "Week 1" or "Jan".' },
        title: { type: 'string', description: 'Point title.' },
        text: { type: 'string', description: 'Detail under the title. Optional.' },
        state: { type: 'string', enum: ['done', 'current', 'upcoming'], description: 'Default "upcoming".' },
      } } },
    }, required: ['element', 'points'] },
  },
  {
    name: 'set_calendar',
    description: 'Change a calendar element: month, year, week start and marked dates. Fields you leave out keep their value. Use dates: [] to clear every mark.',
    inputSchema: { type: 'object', properties: {
      element: { type: 'string', description: 'Element id from get_design.' },
      month: { type: 'integer', minimum: 1, maximum: 12, description: 'Month number, 1 for January.' },
      year: { type: 'integer', minimum: 1900, maximum: 2200, description: 'Four-digit year.' },
      weekStart: { type: 'string', enum: ['monday', 'sunday'], description: 'First day of the week in the grid.' },
      dates: { type: 'array', maxItems: 31, description: 'Marked dates in that month.', items: { type: 'object', properties: {
        day: { type: 'integer', minimum: 1, maximum: 31, description: 'Day of the month.' },
        label: { type: 'string', description: 'Short note for that day. Optional.' },
      }, required: ['day'] } },
    }, required: ['element'] },
  },
  {
    name: 'add_slide',
    description: 'Add a slide at the end, or after a given slide.',
    inputSchema: { type: 'object', properties: {
      layout: { type: 'string', description: 'Optional layout id for the new slide, from list_layouts.' },
      after: { type: 'integer', minimum: 1, description: 'Add after this slide number. Default: at the end.' },
    } },
  },
  {
    name: 'save_design',
    description: 'Save the current design as a .geser file in the output folder. Returns the file path.',
    inputSchema: { type: 'object', properties: {
      name: { type: 'string', description: 'Optional new design name.' },
    } },
  },
  {
    name: 'open_design',
    description: 'Open a .geser file as the current design in this session.',
    inputSchema: { type: 'object', properties: {
      path: { type: 'string', description: 'Path to a .geser file. Relative paths start at the Geser folder.' },
    }, required: ['path'] },
  },
  {
    name: 'export_png',
    description: 'Save PNG images of the current design in the output folder. Exports one slide, or every ready slide when slide is omitted. Needs Chrome, Chromium or Brave on this computer.',
    inputSchema: { type: 'object', properties: {
      slide: { type: 'integer', minimum: 1, description: 'Slide number to export. Omit to export every ready slide.' },
    } },
  },
];

// One prompt for any AI app: the user pastes it into an AI agent, and the agent sets up the server itself.
const RINGKASAN_TOOL = {
  list_layouts: 'Find layout ids by search words and slide size (4:5, 3:4, 1:1, 9:16, 16:9, 4:3).',
  create_design: 'Start a new design in this session. Optional layout id for slide 1, name and size.',
  get_design: 'Show slides, layout ids and elements with ids, text and current contents.',
  set_layout: 'Change a slide to another layout and keep its text. Element ids change.',
  set_text: 'Write a text or button element. **word** for bold, ==word== for highlight, a new line for a new paragraph.',
  set_list: 'Fill a list element with points { title, text?, icon? }. For list-table layouts, put two cells in text separated by " | ".',
  set_table: 'Fill a table element with rows of 2 to 5 cell texts (1 to 12 rows, equal lengths). [v] for a check, [x] for a cross, **word** for bold.',
  set_chart: 'Fill a chart element (bars, horizontal bars, line, donut) with points { label, value, highlight? }.',
  set_timeline: 'Fill a timeline element with points { when?, title?, text?, state? }; state is done, current or upcoming.',
  set_calendar: 'Change a calendar element: month (1 to 12), year, weekStart (monday or sunday), dates [{ day (1 to 31), label? }]. dates: [] clears all marks.',
  add_slide: 'Add a slide at the end or after a slide, optionally with a layout.',
  save_design: 'Save the design as a .geser file in the output folder and return its path.',
  open_design: 'Open a .geser file as the current design in this session.',
  export_png: 'Save one slide, or every ready slide, as PNG files in the output folder. Needs Chrome, Chromium or Brave.',
};

function promptMcp(url) {
  const alat = DAFTAR_TOOL.map(t => `- ${t.name}: ${RINGKASAN_TOOL[t.name] || t.description.split(/(?<=\.)\s/)[0]}`).join('\n');
  const contohJson = `{"mcpServers":{"geser":{"serverUrl":"${url}","headers":{"Authorization":"Bearer ${KUNCI}"}}}}`;
  return `Connect to my local Geser MCP server and use it to make slides.

MCP SERVER
- Name: geser
- Transport: MCP Streamable HTTP, JSON responses
- URL: ${url}
- Header on every request: Authorization: Bearer ${KUNCI}
- Handshake: POST initialize first. Keep the Mcp-Session-Id response header and send it on every later request. Delete the session when you are done.
- Add these values to your own MCP setup with the command, config file or menu your AI tool supports, or ask me to add it. Then reconnect if your tool asks, and check that initialize and tools/list succeed. Keep any other servers already in that config file.

ADD IT TO YOUR AI APP
Any AI agent or app that supports MCP servers over Streamable HTTP can use this server: Antigravity, Claude Code, Codex, Cursor, Windsurf, Cline, VS Code, Claude Desktop and others. Menu names differ by app and version. Look for MCP, MCP Servers or Customizations in the settings, or edit the app's config file.
- Google Antigravity: open Settings > Customizations > Installed > MCP Servers (or Plugins > Installed > MCP Servers), choose Add MCP Server > Custom, or edit ~/.gemini/config/mcp_config.json (Windows: %USERPROFILE%\\.gemini\\config\\mcp_config.json). Add the server under mcpServers:
  ${contohJson}
  Use serverUrl (or url) and headers. Do not use httpUrl or sseUrl. Then restart the server or reload the MCP list.
- Claude Code: run: claude mcp add --transport http geser ${url} --header "Authorization: Bearer ${KUNCI}"
- Codex: add this to ~/.codex/config.toml:
  [mcp_servers.geser]
  url = "${url}"
  http_headers = { Authorization = "Bearer ${KUNCI}" }
- Cursor and other JSON-configured apps: add "geser" under "mcpServers" with the URL and headers, like the Antigravity JSON above.
- AI chat apps that cannot add MCP servers: use the Direct HTTP fallback below from a terminal or script on this computer.
- Direct HTTP fallback: send JSON-RPC 2.0 POST requests to the URL with Content-Type: application/json and the Authorization header. Use method initialize, then tools/list, then tools/call with params {"name": "tool_name", "arguments": {...}}.

WHAT IT IS
MCP (Model Context Protocol) lets an AI app call tools on a local server. Geser is a local editor for Instagram carousels, stories and presentation slides. Each MCP session has one design in memory. PNG files and .geser design files are saved in the output folder inside the Geser folder; tool results return the full paths. Do not use a browser to drive Geser.

TOOLS (${DAFTAR_TOOL.length})
${alat}

HOW TO WORK
1. Connect and verify the server first. If a call fails, read the error text and fix the arguments.
2. Ask me what to make. Use list_layouts to find a layout, then create_design.
3. Call get_design to see slide numbers, layout ids, element ids and current values. Write text with set_text. Fill lists, tables, charts, timelines and calendars with set_list, set_table, set_chart, set_timeline and set_calendar. Use set_layout or add_slide to build more slides.
4. Call export_png to save the slides as PNG and give me the file paths.

Limits: slide sizes are 4:5, 3:4, 1:1, 9:16, 16:9 and 4:3. Photos cannot be added through MCP yet. Export leaves out elements that are still empty.`;
}

// ---- PNG export through headless Chrome ----

function cariDiPath(nama) {
  for (const folder of (process.env.PATH || '').split(path.delimiter)) {
    const calon = path.join(folder, nama);
    if (folder && fs.existsSync(calon)) return calon;
  }
  return null;
}

function cariBrowser() {
  if (process.env.GESER_BROWSER) return process.env.GESER_BROWSER;
  const kandidat = [];
  if (process.platform === 'darwin') {
    kandidat.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser', '/Applications/Chromium.app/Contents/MacOS/Chromium');
  } else if (process.platform === 'win32') {
    for (const dasar of [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]) {
      if (!dasar) continue;
      kandidat.push(path.join(dasar, 'Google', 'Chrome', 'Application', 'chrome.exe'), path.join(dasar, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'), path.join(dasar, 'Chromium', 'Application', 'chrome.exe'));
    }
  } else {
    for (const nama of ['brave-browser', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
      const calon = cariDiPath(nama);
      if (calon) kandidat.push(calon);
    }
  }
  return kandidat.find(alamat => alamat && fs.existsSync(alamat)) || null;
}

async function renderPng(sesi, i) {
  const g = sesi.g;
  const k = g.ambilKarosel();
  const { design, berkas } = bungkusDenganBerkas(g, sesi);
  const id = crypto.randomUUID();
  const tugas = { data: { design, berkas, slideIndex: i } };
  const janji = new Promise((selesai, gagal) => { tugas.selesai = selesai; tugas.gagal = gagal; });
  tugasRender.set(id, tugas);
  const browser = cariBrowser();
  if (!browser) {
    tugasRender.delete(id);
    throw new Error('No Chrome, Chromium or Brave found. Install one, or set GESER_BROWSER to its path, then try export_png again.');
  }
  let profil = null, proses = null, pewaktu = null;
  try {
    profil = await fsp.mkdtemp(path.join(os.tmpdir(), 'geser-render-'));
    const alamat = `http://127.0.0.1:${portAktif}/mcp-render.html?job=${id}`;
    proses = spawn(browser, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
      '--disable-extensions', '--disable-sync', '--disable-background-networking', '--mute-audio',
      `--user-data-dir=${profil}`, alamat,
    ], { stdio: 'ignore' });
    proses.on('error', galat => tugas.gagal(galat));
    const habis = new Promise((_, gagal) => { pewaktu = setTimeout(() => gagal(new Error('Chrome took too long to draw the slide.')), BATAS_RENDER_MS); });
    const png = await Promise.race([janji, habis]);
    await fsp.mkdir(FOLDER_OUTPUT, { recursive: true });
    const tujuan = path.join(FOLDER_OUTPUT, `${namaBerkas(k.nama)}-${String(i + 1).padStart(2, '0')}.png`);
    await fsp.writeFile(tujuan, png);
    return tujuan;
  } finally {
    clearTimeout(pewaktu);
    if (proses) { try { proses.kill(); } catch {} }
    tugasRender.delete(id);
    if (profil) fsp.rm(profil, { recursive: true, force: true }).catch(() => {});
  }
}

// ---- HTTP helpers ----

function kirimJson(res, kode, isi, header = {}) {
  const badan = JSON.stringify(isi);
  res.writeHead(kode, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(badan), ...header });
  res.end(badan);
}

function kirimTeks(res, kode, teks) {
  res.writeHead(kode, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(teks);
}

function bacaBadan(req, batas) {
  return new Promise((selesai, gagal) => {
    const potongan = [];
    let jumlah = 0;
    req.on('data', bagian => {
      jumlah += bagian.length;
      if (jumlah > batas) { gagal(new Error('too large')); req.destroy(); return; }
      potongan.push(bagian);
    });
    req.on('end', () => selesai(Buffer.concat(potongan)));
    req.on('error', gagal);
  });
}

function isHostSah(req) {
  const host = String(req.headers.host || '').toLowerCase();
  return host === `127.0.0.1:${portAktif}` || host === `localhost:${portAktif}`;
}

// A web page the user visits must not be able to call this local server from the browser.
function isAsalSah(req) {
  const asal = req.headers.origin;
  return !asal || asal === `http://127.0.0.1:${portAktif}` || asal === `http://localhost:${portAktif}`;
}

function kunciSah(req) {
  const diberi = crypto.createHash('sha256').update(String(req.headers.authorization || '')).digest();
  const benar = crypto.createHash('sha256').update(`Bearer ${KUNCI}`).digest();
  return crypto.timingSafeEqual(diberi, benar);
}

const rpcError = (id, kode, pesan) => ({ jsonrpc: '2.0', id: id ?? null, error: { code: kode, message: pesan } });

// ---- MCP endpoint (Streamable HTTP, JSON responses) ----

async function tanganiMcp(req, res) {
  if (!isAsalSah(req)) return kirimJson(res, 403, { error: 'Origin not allowed' });
  if (req.method === 'GET') { res.writeHead(405, { Allow: 'POST, DELETE' }); return res.end(); }
  if (req.method === 'DELETE') {
    if (!kunciSah(req)) return kirimJson(res, 401, { error: 'Unauthorized' }, { 'WWW-Authenticate': 'Bearer' });
    const id = req.headers['mcp-session-id'];
    if (!id || !sesiAktif.has(id)) return kirimJson(res, 404, { error: 'Unknown session' });
    sesiAktif.delete(id);
    res.writeHead(204);
    return res.end();
  }
  if (req.method !== 'POST') { res.writeHead(405, { Allow: 'POST, DELETE' }); return res.end(); }
  if (!kunciSah(req)) return kirimJson(res, 401, { error: 'Unauthorized' }, { 'WWW-Authenticate': 'Bearer' });
  let mentah;
  try { mentah = await bacaBadan(req, BATAS_BADAN_BYTE); } catch { return kirimJson(res, 413, { error: 'Request too large' }); }
  let pesan;
  try { pesan = JSON.parse(mentah.toString('utf8')); } catch { return kirimJson(res, 400, rpcError(null, -32700, 'Parse error')); }
  if (!pesan || typeof pesan !== 'object' || Array.isArray(pesan) || typeof pesan.method !== 'string') return kirimJson(res, 400, rpcError(null, -32600, 'Invalid Request'));
  const { id, method } = pesan;
  if (method === 'initialize') {
    const sid = crypto.randomUUID();
    sesiAktif.set(sid, buatSesi());
    const diminta = pesan.params?.protocolVersion;
    const protokol = VERSI_MCP.includes(diminta) ? diminta : VERSI_MCP[0];
    const hasil = { protocolVersion: protokol, capabilities: { tools: {} }, serverInfo: { name: 'geser', version: VERSI_SERVER }, instructions: PETUNJUK_MCP };
    return kirimJson(res, 200, { jsonrpc: '2.0', id, result: hasil }, { 'Mcp-Session-Id': sid });
  }
  const sid = req.headers['mcp-session-id'];
  if (!sid) return kirimJson(res, 400, { error: 'Missing Mcp-Session-Id header' });
  const sesi = sesiAktif.get(sid);
  if (!sesi) return kirimJson(res, 404, { error: 'Session not found. Call initialize again.' });
  if (id === undefined) { res.writeHead(202); return res.end(); }
  try {
    if (method === 'ping') return kirimJson(res, 200, { jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return kirimJson(res, 200, { jsonrpc: '2.0', id, result: { tools: DAFTAR_TOOL } });
    if (method === 'tools/call') {
      const nama = pesan.params?.name;
      const args = pesan.params?.arguments && typeof pesan.params.arguments === 'object' ? pesan.params.arguments : {};
      let hasil;
      try {
        const kerja = KERJA_TOOL[nama];
        if (!kerja) throw new Error(`Unknown tool "${nama}". Call tools/list to see the tools.`);
        const teks = await kerja({ g: sesi.g, sesi, args });
        hasil = { content: [{ type: 'text', text: teks }] };
      } catch (galat) {
        hasil = { content: [{ type: 'text', text: `Error: ${galat.message || String(galat)}` }], isError: true };
      }
      return kirimJson(res, 200, { jsonrpc: '2.0', id, result: hasil });
    }
    return kirimJson(res, 200, rpcError(id, -32601, `Method not found: ${method}`));
  } catch (galat) {
    console.error(galat);
    return kirimJson(res, 200, rpcError(id, -32603, 'Internal error'));
  }
}

// ---- App info, render jobs and static files ----

function tanganiInfo(req, res) {
  if (req.method !== 'GET') return kirimTeks(res, 405, 'Method not allowed');
  kirimJson(res, 200, { prompt: promptMcp(`http://127.0.0.1:${portAktif}/mcp`) });
}

async function tanganiRender(req, res, jalur) {
  const bagian = jalur.split('/').filter(Boolean); // api, mcp-render, id, result|error
  const id = bagian[2];
  const tugas = id && tugasRender.get(id);
  if (bagian[1] !== 'mcp-render' || !tugas) return kirimJson(res, 404, { error: 'Render job not found' });
  if (bagian.length === 3 && req.method === 'GET') return kirimJson(res, 200, tugas.data);
  if (bagian[3] === 'result' && req.method === 'POST') {
    let png;
    try { png = await bacaBadan(req, BATAS_GAMBAR_BYTE); } catch { return kirimTeks(res, 413, 'Image too large'); }
    if (png.length < 8 || png[0] !== 0x89 || png[1] !== 0x50) return kirimTeks(res, 400, 'Not a PNG');
    res.writeHead(204);
    res.end();
    tugas.selesai(png);
    return;
  }
  if (bagian[3] === 'error' && req.method === 'POST') {
    let teks = '';
    try { teks = (await bacaBadan(req, 64 * 1024)).toString('utf8'); } catch {}
    res.writeHead(204);
    res.end();
    tugas.gagal(new Error(teks || 'The slide could not be drawn.'));
    return;
  }
  kirimTeks(res, 404, 'Not found');
}

function kirimBerkas(res, alamat, isHead = false) {
  let info;
  try { info = fs.statSync(alamat); } catch { return kirimTeks(res, 404, 'Not found'); }
  if (!info.isFile()) return kirimTeks(res, 404, 'Not found');
  const jenis = JENIS_STATIS[path.extname(alamat).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': jenis, 'Cache-Control': 'no-cache', 'Content-Length': info.size });
  if (isHead) return res.end();
  const aliran = fs.createReadStream(alamat);
  aliran.on('error', () => res.destroy());
  aliran.pipe(res);
}

function layaniStatis(req, res, jalur) {
  let relatif;
  if (jalur === '/' || jalur === '/index.html') relatif = 'index.html';
  else {
    const segmen = jalur.split('/').filter(Boolean);
    if (!segmen.length) return kirimTeks(res, 404, 'Not found');
    if (BERKAS_ROOT.includes(segmen[0])) {
      if (segmen.length !== 1) return kirimTeks(res, 404, 'Not found');
      relatif = segmen[0];
    } else if (FOLDER_STATIS.includes(segmen[0])) {
      relatif = segmen.join('/');
    } else {
      return kirimTeks(res, 404, 'Not found');
    }
  }
  const alamat = path.resolve(AKAR, relatif);
  if (alamat !== AKAR && !alamat.startsWith(AKAR + path.sep)) return kirimTeks(res, 404, 'Not found');
  kirimBerkas(res, alamat, req.method === 'HEAD');
}

const server = http.createServer(async (req, res) => {
  try {
    if (!isHostSah(req)) return kirimTeks(res, 403, 'Forbidden');
    const url = new URL(req.url, 'http://127.0.0.1');
    let jalur;
    try { jalur = decodeURIComponent(url.pathname); } catch { return kirimTeks(res, 400, 'Bad request'); }
    if (jalur === '/mcp') return await tanganiMcp(req, res);
    if (jalur === '/api/mcp-info') return tanganiInfo(req, res);
    if (jalur === '/mcp-render.html') return kirimBerkas(res, path.join(__dirname, 'render.html'), req.method === 'HEAD');
    if (jalur.startsWith('/api/mcp-render/')) return await tanganiRender(req, res, jalur);
    if (req.method === 'GET' || req.method === 'HEAD') return layaniStatis(req, res, jalur);
    kirimTeks(res, 405, 'Method not allowed');
  } catch (galat) {
    console.error(galat);
    if (!res.headersSent) kirimTeks(res, 500, 'Server error'); else res.end();
  }
});

// ---- Port and startup ----

function dengar(port) {
  return new Promise((selesai, gagal) => {
    const saatJalan = () => { server.off('error', saatGalat); selesai(); };
    const saatGalat = galat => { server.off('listening', saatJalan); gagal(galat); };
    server.once('listening', saatJalan);
    server.once('error', saatGalat);
    server.listen(port, '127.0.0.1');
  });
}

async function pilihPort() {
  try {
    await dengar(PORT_UTAMA);
    return { port: PORT_UTAMA, isAcak: false };
  } catch (galat) {
    if (!['EADDRINUSE', 'EACCES'].includes(galat.code)) throw galat;
  }
  for (let coba = 0; coba < PERCOBAAN_PORT; coba++) {
    const port = crypto.randomInt(PORT_ACAK_MIN, PORT_ACAK_MAKS + 1);
    try {
      await dengar(port);
      return { port, isAcak: true };
    } catch (galat) {
      if (!['EADDRINUSE', 'EACCES'].includes(galat.code)) throw galat;
    }
  }
  throw new Error('No free port was found. Close some programs and try again.');
}

function bukaBrowser(alamat) {
  const browser = cariBrowser();
  try {
    if (browser) spawn(browser, [`--app=${alamat}`], { detached: true, stdio: 'ignore' }).unref();
    else if (process.platform === 'darwin') spawn('open', [alamat], { detached: true, stdio: 'ignore' }).unref();
    else if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', alamat], { detached: true, stdio: 'ignore' }).unref();
    else spawn('xdg-open', [alamat], { detached: true, stdio: 'ignore' }).unref();
  } catch {}
}

async function mulai() {
  const argumen = process.argv.slice(2);
  if (argumen.includes('--help') || argumen.includes('-h')) {
    console.log('Usage: node mcp/server.js [--no-open]\n\nStarts Geser with the local MCP server. Uses port 3132, or a random free port if 3132 is busy.\n  --no-open   Do not open the app window.');
    return;
  }
  const versiNode = Number(process.versions.node.split('.')[0]);
  if (versiNode < 19) {
    console.error(`Geser MCP needs Node.js 19 or newer. This is Node.js ${process.version}.`);
    process.exit(1);
  }
  const { port, isAcak } = await pilihPort();
  portAktif = port;
  const alamatApp = `http://127.0.0.1:${port}/`;
  console.log([
    `Geser is running at ${alamatApp}`,
    ...(isAcak ? [`Port ${PORT_UTAMA} is in use. Using port ${port} instead.`] : []),
    ...(cariBrowser() ? [] : ['No Chrome, Chromium or Brave found. PNG export needs one of them.']),
    '',
    'Connect an AI app (MCP). In Geser, click the MCP button and copy the setup prompt.',
    `MCP URL: ${alamatApp}mcp`,
  ].join('\n'));
  if (!argumen.includes('--no-open')) bukaBrowser(alamatApp);
}

for (const sinyal of ['SIGINT', 'SIGTERM']) process.on(sinyal, () => { server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 500).unref(); });

mulai().catch(galat => { console.error(galat.message || galat); process.exit(1); });
