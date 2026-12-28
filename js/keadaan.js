'use strict';

const BATAS_RIWAYAT = 100;
const JEDA_KETIK_MS = 1200;
// Shown in the menu. Raise it when a release goes out, and add the release to the changelog in README.md.
const VERSI_APLIKASI = '0.4.0';
const GAYA_AWAL = { latar: null, jarak: 'pas', rata: null, tegak: null, spasi: 'pas', gradasi: null, jarakHuruf: null, pasOtomatis: true };
// Fills the gaps of saved designs, so it must not change. New designs add SETUP_BARU on top.
const SETUP_AWAL = { brand: 'awal', ukuran: '4:5', logo: 'polos', ukuranLogo: 0, posisiLogo: 'bawah-kiri', logoDi: 'ujung', nomor: 'lengkap', posisiNomor: 'atas-kiri' };
const SETUP_BARU = { logo: 'tanpa', nomor: 'tanpa' };
const KELOMPOK_HIERARKI = [['raksasa', 'judul', 'subjudul', 'judulkecil'], ['besar', 'paragraf', 'keterangan', 'label']];

const salin = isi => structuredClone(isi);
const idBaru = () => crypto.randomUUID();
const slideBaru = () => ({ id: idBaru(), layout: null, latarLayout: null, logo: null, gaya: { ...GAYA_AWAL }, zona: [], simpanan: [] });
const karoselBaru = setup => ({ id: idBaru(), nama: t('Untitled'), diubah: Date.now(), setup: { ...SETUP_AWAL, ...SETUP_BARU, ...setup }, slide: [slideBaru()] });

// ---- Markers: the optional things on every slide ----
// Their names in setup and on a slide, and the corner each one asks for first.
const PENANDA = {
  logo: { nama: 'Logo', icon: 'badge', posisi: 'bawah-kiri' },
  nomor: { nama: 'Slide number', icon: 'hash', posisi: 'atas-kiri' },
  seri: { nama: 'Category or series', icon: 'tag', posisi: 'atas-kanan', contoh: 'Category' },
  akun: { nama: 'Handle', icon: 'user', posisi: 'bawah-kanan', contoh: '@yourname' },
};
const isPenandaTeksNama = nama => nama === 'seri' || nama === 'akun';
const isPenandaAktif = (setup, nama) => isPenandaTeksNama(nama) ? Boolean(setup[nama] && !setup[nama].mati) : setup[nama] !== 'tanpa';
const POSISI_AWAL_PENANDA = { logo: 'posisiLogo', nomor: 'posisiNomor' };
const posisiPenanda = (setup, nama) => isPenandaTeksNama(nama) ? setup[nama]?.posisi || PENANDA[nama].posisi : setup[POSISI_AWAL_PENANDA[nama]];
function posisiBebas(setup, nama) {
  const terpakai = new Set(Object.keys(PENANDA).filter(n => n !== nama && isPenandaAktif(setup, n)).map(n => posisiPenanda(setup, n)));
  return [posisiPenanda(setup, nama), PENANDA[nama].posisi, ...POSISI_PENANDA].find(p => !terpakai.has(p));
}
// Settings survive removal (`logoLama`, `nomorLama`, `mati`), so adding again brings them back.
function pasangPenanda(setup, nama, logoBawaan = 'polos') {
  const posisi = posisiBebas(setup, nama);
  if (isPenandaTeksNama(nama)) {
    const { mati, ...lama } = setup[nama] || {};
    setup[nama] = { ...lama, teks: lama.teks || PENANDA[nama].contoh, posisi };
    return;
  }
  setup[nama] = setup[`${nama}Lama`] || (nama === 'logo' ? logoBawaan : 'lengkap');
  delete setup[`${nama}Lama`];
  setup[POSISI_AWAL_PENANDA[nama]] = posisi;
}
function lepasPenanda(setup, nama) {
  if (!isPenandaAktif(setup, nama)) return;
  if (isPenandaTeksNama(nama)) { setup[nama].mati = true; return; }
  setup[`${nama}Lama`] = setup[nama];
  setup[nama] = 'tanpa';
}
// A new design keeps the brand, size and margins, and remembers marker settings without showing any.
function setupUntukBaru(setup) {
  const baru = structuredClone(setup);
  for (const nama of Object.keys(PENANDA)) lepasPenanda(baru, nama);
  return baru;
}

let pustaka = { brand: salin(BRAND_AWAL), font: [], layout: [], favorit: [], margin: [] };
let karosel = karoselBaru();
let aktif = 0, terpilih = null, sisipan = null, coba = null, tabKiri = 'layout';
// layarSetup: null, 'setup' or 'brand'. isSisiKanan: which panel a phone shows.
let layarSetup = null, isSisiKanan = false;
// A phone starts with the panel folded so the slide gets the room.
let isPanelTerbuka = false;
let riwayat = [], ulangan = [], kunciRiwayat = null, waktuRiwayat = 0;

const slideAktif = () => karosel.slide[aktif];
const slideTampil = () => coba?.slide || slideAktif();
const brandAktif = () => pustaka.brand.find(b => b.id === karosel.setup.brand) || pustaka.brand[0];
const desainAktif = () => ({ setup: karosel.setup, brand: brandAktif(), jumlah: karosel.slide.length });
const slideTayang = () => karosel.slide.flatMap((s, i) => s.sembunyi ? [] : [i]);
// Page numbers and first/last marks count only the slides that will be shown. A hidden slide
// is drawn as if it still held its place.
function urutanTayang(i) {
  const tayang = slideTayang();
  return [tayang.filter(n => n < i).length, { ...desainAktif(), jumlah: tayang.length + (karosel.slide[i].sembunyi ? 1 : 0) }];
}
const semuaLayout = () => [...pustaka.layout, ...LAYOUT];

const potret = () => JSON.stringify({ karosel, pustaka, aktif, terpilih });
function catat(kunci = null) {
  const isLanjutanKetik = kunci && kunci === kunciRiwayat && Date.now() - waktuRiwayat < JEDA_KETIK_MS;
  kunciRiwayat = kunci;
  waktuRiwayat = Date.now();
  jadwalkanSimpan();
  if (isLanjutanKetik) return;
  riwayat.push(potret());
  if (riwayat.length > BATAS_RIWAYAT) riwayat.shift();
  ulangan = [];
}
function ubah(perubahan, kunci) { catat(kunci); perubahan(); segarkan(); }
function mundurMaju(asal, tujuan) {
  if (coba) { coba = null; return segarkan(); }
  if (!asal.length) return;
  tujuan.push(potret());
  ({ karosel, pustaka, aktif, terpilih } = JSON.parse(asal.pop()));
  kunciRiwayat = sisipan = null;
  pasangFont();
  jadwalkanSimpan();
  segarkan();
}
const undo = () => mundurMaju(riwayat, ulangan);
const redo = () => mundurMaju(ulangan, riwayat);

// Style resets go back to what the layout gave. The first user change to a property remembers it in `asli`.
// Layouts never set these, so older designs without `asli` can simply clear them.
const SIFAT_PENGGUNA = ['rataSendiri', 'tegakSendiri', 'fontSendiri', 'ukuran', 'baris', 'jarakBawah', 'posisi', 'isEfekSendiri', 'tegakKolom', 'rataKolom', 'tinggiMin', 'tegakIsi', 'tepi', 'isianKotak', 'jarakHuruf', 'lebarKolom', 'tegakNomor'];
const NILAI_BAWAAN = { ukuran: 0, baris: 0, jarakBawah: 0, posisi: 0, putar: 0, jarakParagraf: 0, indentasi: false, cermin: false, miring: false, kapital: false, bulat: false, fokusX: 50, fokusY: 50, isEfekSendiri: false };
const KOLOM_BAWAAN = { tegakKolom: 'awal', rataKolom: null };
function asliDari(bentuk) {
  const tercatat = bentuk.asli || Object.fromEntries([...SIFAT_PENGGUNA, ...(bentuk.isEfekSendiri ? ['efek'] : [])].filter(s => bentuk[s] != null).map(s => [s, null]));
  // The photo position belongs to the photo, never to the layout.
  return { ...tercatat, fokusX: null, fokusY: null };
}
function setelGaya(bentuk, bagian) {
  bentuk.asli = asliDari(bentuk);
  for (const sifat in bagian) if (!(sifat in bentuk.asli)) bentuk.asli[sifat] = bentuk[sifat] ?? null;
  Object.assign(bentuk, bagian);
}
const tulisNilai = (isi, sifat) => JSON.stringify(isi ?? NILAI_BAWAAN[sifat] ?? null);
function isGayaBeda(bentuk, daftarSifat) {
  const asli = asliDari(bentuk);
  return daftarSifat.some(s => s in asli && tulisNilai(bentuk[s], s) !== tulisNilai(asli[s], s));
}
function resetGaya(bentuk, daftarSifat) {
  bentuk.asli = asliDari(bentuk);
  for (const sifat of daftarSifat) {
    if (!(sifat in bentuk.asli)) continue;
    if (bentuk.asli[sifat] == null) delete bentuk[sifat]; else bentuk[sifat] = bentuk.asli[sifat];
    delete bentuk.asli[sifat];
  }
}
// Column widths are percentages. The other columns share what is left in the proportion they had.
const LEBAR_KOLOM_MIN_PERSEN = 10;
const lebarKolomDipakai = blok => blok.lebarKolom || blok.kolom.map(() => 100 / blok.kolom.length);
function bagiLebarKolom(lebar, i, persen) {
  const baru = Math.min(100 - LEBAR_KOLOM_MIN_PERSEN * (lebar.length - 1), Math.max(LEBAR_KOLOM_MIN_PERSEN, persen));
  const sisaLama = lebar.reduce((jumlah, n, k) => k === i ? jumlah : jumlah + n, 0);
  return lebar.map((n, k) => k === i ? baru : n / sisaLama * (100 - baru));
}

// Each column of a Columns element resets on its own.
const nilaiKolom = (daftar, i, sifat) => daftar?.[i] || KOLOM_BAWAAN[sifat];
function isKolomBeda(induk, i) {
  const asli = asliDari(induk);
  return Object.keys(KOLOM_BAWAAN).some(s => s in asli && nilaiKolom(induk[s], i, s) !== nilaiKolom(asli[s], i, s));
}
function resetKolom(induk, i) {
  const asli = asliDari(induk);
  for (const s of Object.keys(KOLOM_BAWAAN)) if (induk[s] && s in asli) induk[s] = induk[s].map((nilai, n) => n === i ? nilaiKolom(asli[s], i, s) : nilai);
}

function semuaDaftar(slide) {
  const daftarBlok = [];
  const telusuri = (id, blok) => {
    daftarBlok.push({ id, blok });
    blok.filter(b => b.kolom).forEach(b => b.kolom.forEach((anak, i) => telusuri(`${b.id}.${i}`, anak)));
  };
  slide.zona.forEach((z, i) => telusuri(`z${i}`, z.blok));
  return daftarBlok;
}
const semuaBlok = slide => semuaDaftar(slide).flatMap(d => d.blok);
function letak(slide, id) {
  for (const { id: daftarId, blok } of semuaDaftar(slide)) {
    const posisi = blok.findIndex(b => b.id === id);
    if (posisi >= 0) return { daftarId, blok, posisi, isi: blok[posisi] };
  }
  return null;
}
const isDalamKolom = daftarId => daftarId.includes('.');

function beriId(blok) {
  const { isiAwal, kolom: anakKolom, ...sisanya } = salin(blok);
  return { asli: {}, ...sisanya, id: idBaru(), ...(isiAwal && { teks: [{ isi: isiAwal }] }), ...(anakKolom && { kolom: anakKolom.map(anak => anak.map(beriId)) }) };
}
const kembarkanSlide = slide => ({ ...salin(slide), id: idBaru(), zona: slide.zona.map(z => ({ ...salin(z), blok: z.blok.map(beriId) })), simpanan: slide.simpanan.map(beriId) });

const ISI_DIBAWA = ['teks', 'gambar', 'fokusX', 'fokusY', 'cermin', 'butir', 'satuan', 'bulan', 'tahun', 'mulai', 'tanggal'];
const isIsiPengguna = b => (['teks', 'tombol', 'gambar', 'daftar', 'grafik', 'tabel', 'linimasa'].includes(b.jenis) && !b.hiasan && isTerisi(b)) || Boolean(b.pilihanSendiri);
const kumpulkanIsi = slide => [...semuaBlok(slide), ...slide.simpanan].filter(isIsiPengguna);

function terapkanLayout(slide, tata) {
  const sisa = kumpulkanIsi(slide);
  const zona = tata.tata.map(z => ({ asli: {}, ...salin(z), blok: z.blok.map(beriId) }));
  const wadah = semuaBlok({ zona }).filter(b => !b.hiasan);
  const terpakai = new Set();
  const pasangkan = isCocok => {
    for (const b of wadah) {
      if (terpakai.has(b)) continue;
      const asal = sisa.filter(a => a.jenis === b.jenis && isCocok(a, b)).sort((x, y) => jarakHierarki(x, b) - jarakHierarki(y, b))[0];
      if (!asal) continue;
      sisa.splice(sisa.indexOf(asal), 1);
      terpakai.add(b);
      for (const sifat of ISI_DIBAWA) if (asal[sifat] != null) b[sifat] = salin(asal[sifat]);
      if (asal.isEfekSendiri) setelGaya(b, { efek: salin(asal.efek), isEfekSendiri: true });
      if (asal.pilihanSendiri) Object.assign(b, { pilihanSendiri: true, ...(asal.icon && { icon: asal.icon }) });
    }
  };
  pasangkan((a, b) => a.peran === b.peran);
  pasangkan((a, b) => a.jenis !== 'teks' || KELOMPOK_HIERARKI.some(k => k.includes(a.peran) && k.includes(b.peran)));
  // A flip belongs to the layout it was made on, a new layout starts unflipped.
  const { balik, ...tanpaBalik } = slide;
  return { ...tanpaBalik, layout: tata.id, latarLayout: tata.latar, logoLayout: tata.logo || null, zona, simpanan: sisa };
}
// Only text and lists understand ** and ==, everywhere else they would show as typed.
const tanpaMarkah = nilai => typeof nilai === 'string' ? nilai.replace(/\*\*|==/g, '')
  : Array.isArray(nilai) ? nilai.map(tanpaMarkah)
  : Object.fromEntries(Object.entries(nilai).map(([kunci, isi]) => [kunci, tanpaMarkah(isi)]));

// The AI's layout with its text as the slide's own content. Photos move over, kept-aside items stay.
function susunSlideRapi(slide, tata) {
  const lama = semuaBlok(slide);
  const foto = lama.filter(b => b.jenis === 'gambar' && b.gambar);
  const baru = terapkanLayout({ ...slide, zona: [], simpanan: foto }, { ...tata, id: idBaru() });
  for (const b of semuaBlok(baru)) {
    if (b.jenis === 'teks' || b.jenis === 'tombol') {
      // Untouched text keeps the colors and weights the user gave it.
      const asal = !/\*\*|==/.test(b.contoh) && lama.find(a => a.teks && teksPolos(a.teks) === b.contoh);
      b.teks = asal ? salin(asal.teks) : dariMarkah(b.contoh);
    } else if (b.jenis === 'daftar') b.butir = salin(b.contoh);
    else if (['grafik', 'tabel', 'linimasa'].includes(b.jenis)) b.butir = tanpaMarkah(b.contoh);
  }
  // The new layout decides where things sit, an earlier slide-wide position would override it.
  return { ...baru, gaya: { ...baru.gaya, tegak: null, rata: null }, simpanan: [...baru.simpanan, ...slide.simpanan] };
}
const jarakHierarki = (a, b) => a.jenis === 'teks' ? Math.abs(Object.keys(PERAN).indexOf(a.peran) - Object.keys(PERAN).indexOf(b.peran)) : 0;

function pilihLayout(tata) {
  const slide = slideAktif();
  if (!kumpulkanIsi(slide).length) {
    const isPertama = !slide.layout;
    return ubah(() => { karosel.slide[aktif] = terapkanLayout(slide, tata); terpilih = sisipan = coba = null; if (isPertama) tabKiri = 'lapis'; });
  }
  coba = tata.id === slide.layout ? null : { jenis: 'layout', slide: terapkanLayout(slide, tata) };
  terpilih = sisipan = null;
  segarkan();
}
function cobaGaya(bagian) {
  coba = { jenis: coba?.jenis || 'gaya', slide: { ...slideTampil(), gaya: { ...slideTampil().gaya, ...bagian } } };
  segarkan();
}
function pakaiCoba(cara) {
  const { slide } = coba;
  coba = null;
  ubah(() => {
    if (cara === 'baru') karosel.slide.splice(++aktif, 0, kembarkanSlide(slide));
    else karosel.slide[aktif] = slide;
    if (cara === 'semua') karosel.slide.forEach(s => { s.gaya = { ...slide.gaya }; });
  });
  pesan(t({ baru: 'Added as a new slide. The original is unchanged.', semua: 'Style applied to all slides.', ganti: 'Slide replaced.' }[cara]));
}

function simpanJadiLayout(nama) {
  const slide = slideAktif();
  const kosongkan = ({ id, asli, teks: potongan, gambar, butir, sembunyi, pilihanSendiri, isEfekSendiri, kolom: anakKolom, ...bentuk }) => ({
    ...bentuk,
    ...(potongan && (bentuk.hiasan ? { isiAwal: teksPolos(potongan) } : { contoh: potongan })),
    ...(butir && isTerisi({ ...bentuk, butir, pilihanSendiri }) && { contoh: butir }),
    ...(anakKolom && { kolom: anakKolom.map(anak => anak.map(kosongkan)) }),
  });
  const tata = slide.zona.map(({ asli, ...z }) => ({ ...salin(z), blok: z.blok.map(b => kosongkan(salin(b))) }));
  const jumlahKolom = Math.max(1, ...semuaBlok(slide).map(b => b.kolom?.length || 1));
  const untuk = keluargaKhusus(karosel.setup.ukuran);
  ubah(() => {
    pustaka.layout.unshift({ id: idBaru(), nama, kelompok: 'sendiri', ...(untuk && { untuk }), kolom: LAYOUT.find(l => l.id === slide.layout)?.kolom || jumlahKolom, latar: slide.gaya.latar || slide.latarLayout, tata, logo: { ...slide.logoLayout, ...(slide.logoPosisi && { posisi: slide.logoPosisi }), ...(slide.logoUkuran != null && { ukuran: slide.logoUkuran }) }, isBergambar: semuaBlok(slide).some(b => b.jenis === 'gambar') });
  });
}

// A layout made on a story or presentation slide is marked for that family. Portrait is the default and needs no mark.
const keluargaKhusus = ukuran => UKURAN[ukuran].keluarga === 'portrait' ? null : [UKURAN[ukuran].keluarga];

const WIDGET = {
  judul: ['letter-h', 'Title', () => teks('judul', 'Your title')], paragraf: ['text-align-start', 'Body', () => teks('paragraf', 'Write your text here')], label: ['tag', 'Label', () => teks('label', 'Small label')],
  gambar: ['image', 'Image', () => foto()], icon: ['face-slightly-smiling', 'Icon', () => ({ ...icon('star'), pilihanSendiri: true })], angka: ['hash', 'Number', () => teks('raksasa', '7')],
  daftar: ['list', 'List', () => daftar('garis', [['Point one'], ['Point two']])], kolom2: ['columns-2', '2 columns', () => kolom([], [])], kolom3: ['columns-3', '3 columns', () => kolom([], [], [])],
  grafik: ['chart-column', 'Chart', () => grafik('batang')],
  tabel: ['table', 'Table', () => tabel('garis', [['Feature', 'Basic', 'Team'], ['Price', '$0', '$12'], ['Support', '[x]', '[v]']])],
  linimasa: ['git-commit-vertical', 'Timeline', () => linimasa('titik', 'tegak', [['Mon', 'Plan', 'Write the goal down.', 'selesai'], ['Wed', 'Build', 'One small slice.', 'kini'], ['Fri', 'Share', 'Show it to someone.']])],
  kalender: ['calendar-days', 'Calendar', () => kalender('bulan', 2027, 1, [[4, 'Kickoff'], [18, 'Review']])],
  balon: ['message-square', 'Bubble', () => balon('Say it in one sentence.')],
  tombol: ['rectangle-horizontal', 'Button', () => tombolAjakan('Send to your team')], garis: ['minus', 'Line', () => garis()], ruang: ['move-vertical', 'Space', () => ({ jenis: 'ruang' })], logo: ['badge', 'Logo', () => ({ jenis: 'logo', logo: karosel.setup.logo === 'tanpa' ? 'polos' : karosel.setup.logo })],
};
function tambahBlok(widget, tujuan = sisipan) {
  const slide = slideAktif();
  const nomorArea = nomorAreaTerpilih() ?? 0;
  const tempat = tujuan || { daftarId: `z${nomorArea}`, posisi: slide.zona[nomorArea].blok.length };
  if (widget.startsWith('kolom') && isDalamKolom(tempat.daftarId)) return pesan(t('Columns can’t go inside columns.'));
  ubah(() => {
    const blok = beriId(WIDGET[widget][2]());
    semuaDaftar(slide).find(d => d.id === tempat.daftarId).blok.splice(tempat.posisi, 0, blok);
    terpilih = blok.id; sisipan = null; isSisiKanan = isPanelTerbuka = true;
  });
}
function pindahBlok(id, tujuan) {
  const slide = slideAktif();
  const asal = letak(slide, id);
  if (!asal || tujuan.daftarId.startsWith(`${id}.`)) return;
  if (asal.isi.kolom && isDalamKolom(tujuan.daftarId)) return pesan(t('Columns can’t go inside columns.'));
  ubah(() => {
    asal.blok.splice(asal.posisi, 1);
    const posisi = tujuan.daftarId === asal.daftarId && tujuan.posisi > asal.posisi ? tujuan.posisi - 1 : tujuan.posisi;
    semuaDaftar(slide).find(d => d.id === tujuan.daftarId).blok.splice(posisi, 0, asal.isi);
    terpilih = id;
  });
}
const hapusBlok = id => ubah(() => { const l = letak(slideAktif(), id); l.blok.splice(l.posisi, 1); terpilih = null; });
const gandaBlok = id => ubah(() => { const l = letak(slideAktif(), id); const kembar = beriId(l.isi); l.blok.splice(l.posisi + 1, 0, kembar); terpilih = kembar.id; });
function setelJumlahKolom(blok, jumlah) {
  ubah(() => {
    if (jumlah !== blok.kolom.length) delete blok.lebarKolom;
    while (blok.kolom.length < jumlah) blok.kolom.push([]);
    while (blok.kolom.length > jumlah) { const lepas = blok.kolom.pop(); blok.kolom.at(-1).push(...lepas); }
  });
}

// The selection is an element id, or "z0", "z1"... for an area.
const nomorAreaTerpilih = () => /^z\d+$/.test(terpilih || '') ? Number(terpilih.slice(1)) : null;
const areaTerpilih = () => slideAktif().zona[nomorAreaTerpilih()] || null;

// Content the user wrote is kept aside when its area goes.
function hapusArea(nomor) {
  const slide = slideAktif();
  if (slide.zona.length === 1) return pesan(t('A slide needs at least one area.'));
  ubah(() => {
    const [area] = slide.zona.splice(nomor, 1);
    slide.simpanan.push(...semuaBlok({ zona: [area] }).filter(isIsiPengguna));
    terpilih = null;
  });
}
const GESER_KEMBARAN_PERSEN = 3;
function gandaArea(nomor, kotak) {
  const slide = slideAktif();
  ubah(() => {
    const kembar = { ...salin(slide.zona[nomor]), blok: slide.zona[nomor].blok.map(beriId) };
    setelGaya(kembar, { ukuranSendiri: { ...kotak, kiri: kotak.kiri + GESER_KEMBARAN_PERSEN, atas: kotak.atas + GESER_KEMBARAN_PERSEN } });
    slide.zona.splice(nomor + 1, 0, kembar);
    terpilih = `z${nomor + 1}`;
  });
}
// Later areas are drawn on top.
function pindahArea(nomor, arah) {
  const slide = slideAktif();
  ubah(() => {
    const [area] = slide.zona.splice(nomor, 1);
    slide.zona.splice(nomor + arah, 0, area);
    terpilih = `z${nomor + arah}`;
  });
}
// Removing the flag, not storing false, so two flips leave no trace.
function balikSlide(nomor, sumbu) {
  ubah(() => {
    const slide = karosel.slide[nomor];
    const balik = { ...slide.balik, [sumbu]: !slide.balik?.[sumbu] };
    if (!balik[sumbu]) delete balik[sumbu];
    if (Object.keys(balik).length) slide.balik = balik; else delete slide.balik;
  });
}

const bukaSlide = i => { aktif = i; coba = terpilih = sisipan = null; if (!slideAktif().layout) tabKiri = 'layout'; segarkan(); };
const tambahSlide = () => ubah(() => { const { gaya } = slideAktif(); karosel.slide.splice(++aktif, 0, { ...slideBaru(), gaya: { ...gaya, latar: null } }); tabKiri = 'layout'; isSisiKanan = false; coba = terpilih = sisipan = null; });
const gandaSlide = i => ubah(() => { karosel.slide.splice(i + 1, 0, kembarkanSlide(karosel.slide[i])); aktif = i + 1; coba = terpilih = sisipan = null; });
const sembunyikanSlide = i => ubah(() => { karosel.slide[i].sembunyi = !karosel.slide[i].sembunyi; });
const hapusSlide = i => ubah(() => { karosel.slide.splice(i, 1); if (i < aktif || aktif === karosel.slide.length) aktif--; coba = terpilih = sisipan = null; });
const pindahSlide = (asal, tujuan) => ubah(() => { const [slide] = karosel.slide.splice(asal, 1); karosel.slide.splice(tujuan, 0, slide); aktif = tujuan; coba = terpilih = sisipan = null; });

function gabungBungkus({ karosel: karoselMasuk, brand, font }, isBrandLokalMenang) {
  const masuk = salin(karoselMasuk);
  for (const f of font) if (!pustaka.font.some(ada => ada.id === f.id)) pustaka.font.push(f);
  let brandSalinan = null;
  for (const b of brand) {
    const lokal = pustaka.brand.find(ada => ada.id === b.id);
    if (!lokal) pustaka.brand.push(b);
    else if (!isBrandLokalMenang && JSON.stringify(lokal) !== JSON.stringify(b)) {
      brandSalinan = { ...b, id: idBaru(), nama: t('{0} (from file)', b.nama) };
      pustaka.brand.push(brandSalinan);
      masuk.setup.brand = brandSalinan.id;
    }
  }
  return { karosel: { ...masuk, setup: { ...SETUP_AWAL, ...masuk.setup } }, brandSalinan };
}
function gantiKarosel(baru) {
  karosel = baru;
  aktif = 0;
  coba = terpilih = sisipan = kunciRiwayat = null;
  riwayat = []; ulangan = [];
  tabKiri = slideAktif().layout ? 'lapis' : 'layout';
  layarSetup = null;
  isSisiKanan = false;
}
