'use strict';

// Table, timeline and calendar elements. Their user content is `butir`, their sample content `contoh`.

const BATAS_TABEL = { kolom: [2, 5], baris: [1, 12] };
const BATAS_TITIK = [1, 10];
const BATAS_TANDA = [0, 31];
const BATAS_TAHUN = [1900, 2200];
const BATAS_HURUF_SEL = 120;
const MODEL_TABEL = { garis: 'Ruled', kotak: 'Boxed', zebra: 'Zebra' };
const MODEL_LINIMASA = { titik: 'Dots', nomor: 'Numbers', garis: 'Line only' };
const ARAH_LINIMASA = { tegak: 'Vertical', datar: 'Horizontal' };
const STATUS_TITIK = { selesai: 'Done', kini: 'Current', nanti: 'Upcoming' };
const MODEL_KALENDER = { bulan: 'Month', minggu: 'Week' };
const AWAL_PEKAN = { senin: 'Monday', minggu: 'Sunday' };
const NAMA_BULAN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Index matches Date.getUTCDay().
const NAMA_HARI = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TANDA_SEL = { '[v]': 'check', '✓': 'check', '[x]': 'x', '✗': 'x' };
const HARI_PER_PEKAN = 7;

// Calendar math uses UTC and only the chosen month, so a slide renders the same on any day and in any time zone.
const hariDari = (tahun, bulan, tanggal) => new Date(Date.UTC(tahun, bulan - 1, tanggal));
const jumlahHari = (tahun, bulan) => hariDari(tahun, bulan + 1, 0).getUTCDate();
const hariPertamaPekan = mulai => mulai === 'minggu' ? 0 : 1;
const geserHari = (hari, mulai) => (hari - hariPertamaPekan(mulai) + HARI_PER_PEKAN) % HARI_PER_PEKAN;
const namaHariPekan = mulai => NAMA_HARI.map((_, i) => NAMA_HARI[(i + hariPertamaPekan(mulai)) % HARI_PER_PEKAN]);
// Weeks of a month, 0 where a cell belongs to another month.
function kisiBulan(tahun, bulan, mulai) {
  const sel = [...Array(geserHari(hariDari(tahun, bulan, 1).getUTCDay(), mulai)).fill(0), ...Array.from({ length: jumlahHari(tahun, bulan) }, (_, i) => i + 1)];
  while (sel.length % HARI_PER_PEKAN) sel.push(0);
  return Array.from({ length: sel.length / HARI_PER_PEKAN }, (_, i) => sel.slice(i * HARI_PER_PEKAN, (i + 1) * HARI_PER_PEKAN));
}
// The week holding that date. It may reach into the month before or after.
function hariSepekan(tahun, bulan, tanggal, mulai) {
  const dipilih = Math.min(tanggal, jumlahHari(tahun, bulan));
  const awal = dipilih - geserHari(hariDari(tahun, bulan, dipilih).getUTCDay(), mulai);
  return Array.from({ length: HARI_PER_PEKAN }, (_, i) => {
    const hari = hariDari(tahun, bulan, awal + i);
    return { tanggal: hari.getUTCDate(), bulan: hari.getUTCMonth() + 1, namaHari: NAMA_HARI[hari.getUTCDay()] };
  });
}

const butirDipakai = blok => (blok.jenis === 'kalender' ? blok.pilihanSendiri : isTerisi(blok)) ? blok.butir || [] : blok.contoh || [];

function siapkanElemen(elemen, blok, { naikan, rasioTinggi, desain }) {
  const font = cariFont(blok.fontSendiri || desain.brand.font.isi);
  elemen.dataset.font = font.id;
  // A minimum, so a height the user picks stretches the rows but never cuts them off.
  gayai(elemen, { '--naikan': naikan, 'font-family': keluargaFont(font), 'min-height': blok.px ? `calc(${blok.px * rasioTinggi}px * var(--skala, 1))` : null });
  pasangArab(elemen, JSON.stringify(butirDipakai(blok)), desain.brand);
}

// Cells take **bold**, and [v] or [x] become check and cross marks.
function isiSel(tulisan) {
  const tanda = TANDA_SEL[tulisan.trim()];
  if (tanda) {
    const ikon = gambarIcon(tanda);
    ikon.classList.add(`tanda-${tanda}`);
    return ikon;
  }
  return h('span', {}, tulisan.split('**').map((isi, i) => i % 2 ? h('b', {}, isi) : isi));
}

Object.assign(GAMBAR_JENIS, {
  tabel(elemen, blok, konteks) {
    siapkanElemen(elemen, blok, konteks);
    elemen.classList.add(`model-${blok.model}`);
    const baris = butirDipakai(blok);
    const jumlahKolom = baris[0]?.length || BATAS_TABEL.kolom[0];
    gayai(elemen, { '--kolom-tabel': `minmax(0, 1.35fr) repeat(${jumlahKolom - 1}, minmax(0, 1fr))` });
    elemen.append(...baris.map((sel, i) => h('div', { class: `baris-tabel ${i === 0 && blok.isKepala ? 'kepala' : ''}` },
      sel.map((tulisan, k) => h('div', { class: `sel ${blok.sorotKolom === k || blok.sorotBaris === i ? 'sorot' : ''}` }, isiSel(tulisan))))));
  },
  linimasa(elemen, blok, konteks) {
    siapkanElemen(elemen, blok, konteks);
    elemen.classList.add(`model-${blok.model}`, blok.arah || 'tegak');
    elemen.append(...butirDipakai(blok).map((titik, i) => h('div', { class: `titik-waktu ${titik.status || 'nanti'}` },
      h('i', {}, blok.model === 'nomor' && String(i + 1)),
      h('div', { class: 'isi-titik' }, titik.kapan && h('small', {}, titik.kapan), titik.judul && h('b', {}, titik.judul), titik.isi && h('p', {}, titik.isi)))));
  },
  kalender(elemen, blok, konteks) {
    siapkanElemen(elemen, blok, konteks);
    const { bulan, tahun, mulai } = blok;
    const tanda = new Map(butirDipakai(blok).map(t => [t.tanggal, t.label || '']));
    const judulBulan = h('div', { class: 'judul-kal' }, `${NAMA_BULAN[bulan - 1]} ${tahun}`);
    if (blok.model === 'minggu') {
      return elemen.append(judulBulan, ...hariSepekan(tahun, bulan, blok.tanggal || 1, mulai).map(hari => {
        const isBulanIni = hari.bulan === bulan;
        const isDitandai = isBulanIni && tanda.has(hari.tanggal);
        return h('div', { class: `baris-minggu ${isDitandai ? 'ada' : ''}` },
          h('div', { class: `hari-kal ${isDitandai ? 'ditandai' : ''} ${isBulanIni ? '' : 'luar'}` }, h('span', {}, hari.namaHari), h('b', {}, String(hari.tanggal))),
          h('p', {}, isDitandai && tanda.get(hari.tanggal)));
      }));
    }
    elemen.append(judulBulan, h('div', { class: 'kisi-kal' },
      namaHariPekan(mulai).map(nama => h('div', { class: 'nama-hari' }, nama)),
      kisiBulan(tahun, bulan, mulai).flat().map(tanggal => tanggal
        ? h('div', { class: `hari-kal ${tanda.has(tanggal) ? 'ditandai' : ''}` }, h('span', {}, String(tanggal)), tanda.get(tanggal) && h('small', {}, tanda.get(tanggal)))
        : h('div', {}))));
  },
});

// Shared with file reading and AI answers, so both agree on what a well formed element is.
const isTeksPendek = (isi, maks = BATAS_HURUF_SEL) => typeof isi === 'string' && isi.length <= maks;
const isDalam = (angka, [min, maks]) => Number.isInteger(angka) && angka >= min && angka <= maks;
const isTabelSah = baris => Array.isArray(baris) && isDalam(baris.length, BATAS_TABEL.baris)
  && baris.every(sel => Array.isArray(sel) && isDalam(sel.length, BATAS_TABEL.kolom) && sel.length === baris[0].length && sel.every(s => isTeksPendek(s)));
const isLinimasaSah = titik => Array.isArray(titik) && isDalam(titik.length, BATAS_TITIK)
  && titik.every(t => t && ['kapan', 'judul', 'isi'].every(s => t[s] == null || isTeksPendek(t[s])) && (t.status == null || Object.hasOwn(STATUS_TITIK, t.status)));
const isTandaSah = tanda => Array.isArray(tanda) && isDalam(tanda.length, BATAS_TANDA)
  && tanda.every(t => t && isDalam(t.tanggal, [1, 31]) && (t.label == null || isTeksPendek(t.label)));
const isElemenSah = {
  tabel: b => Object.hasOwn(MODEL_TABEL, b.model) && isTabelSah(b.contoh) && (b.butir == null || isTabelSah(b.butir))
    && [b.sorotKolom, b.sorotBaris].every(n => n == null || isDalam(n, [0, BATAS_TABEL.baris[1]])),
  linimasa: b => Object.hasOwn(MODEL_LINIMASA, b.model) && (b.arah == null || Object.hasOwn(ARAH_LINIMASA, b.arah)) && isLinimasaSah(b.contoh) && (b.butir == null || isLinimasaSah(b.butir)),
  kalender: b => Object.hasOwn(MODEL_KALENDER, b.model) && isDalam(b.bulan, [1, 12]) && isDalam(b.tahun, BATAS_TAHUN) && Object.hasOwn(AWAL_PEKAN, b.mulai)
    && (b.tanggal == null || isDalam(b.tanggal, [1, 31])) && isTandaSah(b.contoh) && (b.butir == null || isTandaSah(b.butir)),
};
