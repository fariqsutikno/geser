'use strict';

const LEBAR_GALERI = 126;
// How many tag chips show before "More tags", so the gallery starts high.
const JUMLAH_CIP_RINGKAS = 8;
const LEBAR_GALERI_KECIL = 82;
// Between phone and full width the panels narrow, so gallery pictures shrink with them.
const PANEL_SEMPIT = matchMedia('(min-width: 821px) and (max-width: 1080px)');
const SUSUT_GALERI = 0.8;
const lebarGaleri = lebar => Math.round(PANEL_SEMPIT.matches ? lebar * SUSUT_GALERI : lebar);
const JUMLAH_ICON_TAMPIL = 90;
// Past this the slider is too coarse to aim with; the H field still takes larger sizes.
const MAKS_GESERAN_ICON_PX = 600;
const NAMA_JENIS = { tabel: t('Table'), linimasa: t('Timeline'), kalender: t('Calendar'), gambar: t('Image'), daftar: t('List'), grafik: t('Chart'), kolom: t('Columns'), garis: t('Line'), ruang: t('Space'), tombol: t('Button'), icon: t('Icon'), logo: t('Logo') };
const ICON_JENIS = { teks: 'type', tabel: 'table', linimasa: 'git-commit-vertical', kalender: 'calendar-days', gambar: 'image', daftar: 'list', grafik: 'chart-column', kolom: 'columns-2', garis: 'minus', ruang: 'move-vertical', tombol: 'rectangle-horizontal', icon: 'face-slightly-smiling', logo: 'badge' };
const WARNA_TEKS_NAMA = { kuat: t('Strong'), aksen: t('Accent'), redup: t('Muted'), terang: t('Light'), netral: t('Neutral'), gelap: t('Dark'), variasi: t('Second dark') };
const POSISI = { 'atas-kiri': t('Top left'), 'atas-tengah': t('Top center'), 'atas-kanan': t('Top right'), 'bawah-kiri': t('Bottom left'), 'bawah-tengah': t('Bottom center'), 'bawah-kanan': t('Bottom right') };
const ICON_SARAN = 'star heart check x arrow-right arrow-down arrow-up-right user users calendar clock eye lightbulb target flag message-circle phone mail map-pin bookmark share-2 send thumbs-up trending-up trending-down chart-column book-open pencil camera image play coffee briefcase wallet shopping-cart gift bell lock key shield search settings zap flame sun moon leaf globe house circle-question-mark triangle-exclamation-point quote link download'.split(' ');
// Lucide keywords are English. Common Indonesian search words are mapped so those work too.
const KAMUS_ICON = {
  orang: 'user', tim: 'users', kalender: 'calendar', tanggal: 'calendar', jam: 'clock', waktu: 'clock', mata: 'eye', lihat: 'eye', ide: 'lightbulb', lampu: 'lamp', hati: 'heart', bintang: 'star', centang: 'check', silang: 'x', panah: 'arrow', target: 'target', bendera: 'flag', pesan: 'message', telepon: 'phone', surat: 'mail', lokasi: 'map-pin', peta: 'map', simpan: 'bookmark', bagikan: 'share', kirim: 'send', suka: 'thumbs-up', naik: 'trending-up', turun: 'trending-down', grafik: 'chart', buku: 'book', tulis: 'pencil', pensil: 'pencil', kamera: 'camera', foto: 'image', gambar: 'image', kopi: 'coffee', kerja: 'briefcase', uang: 'money', dompet: 'wallet', belanja: 'shopping', hadiah: 'gift', lonceng: 'bell', kunci: 'key', gembok: 'lock', aman: 'shield', cari: 'search', atur: 'settings', petir: 'zap', api: 'flame', matahari: 'sun', bulan: 'moon', daun: 'leaf', pohon: 'tree', dunia: 'globe', rumah: 'house', masjid: 'mosque', tanya: 'help', bahaya: 'alert', awas: 'alert', kutipan: 'quote', tautan: 'link', unduh: 'download', sekolah: 'school', belajar: 'graduation', mobil: 'car', motor: 'bike', makan: 'utensils', minum: 'cup', komputer: 'computer', laptop: 'laptop', hp: 'smartphone', musik: 'music', video: 'video', file: 'file', folder: 'folder', sampah: 'trash', jabat: 'handshake', tangan: 'hand', senyum: 'smile', sedih: 'frown', air: 'droplet', awan: 'cloud', hujan: 'rain', gedung: 'building', toko: 'store', piala: 'trophy', roket: 'rocket', dokter: 'stethoscope', obat: 'pill', bola: 'ball',
};

const tagDipilih = new Set();
let isCipLengkap = false, isFilterTerbuka = false;
let kataCari = '', filterKelompok = 'semua', filterKolom = 'semua', filterGambar = 'semua', filterUkuran = 'cocok', sorotan = null, pemilihFile = null, cakupanPosisi = null;
// Elements whose rarer paragraph options are shown.
const opsiParagraf = new Set();

const tombol = (isi, onclick, atribut = {}) => h('button', { type: 'button', onclick, ...atribut }, isi);
const tombolIcon = (nama, label, onclick, atribut = {}) => tombol(gambarIcon(nama), onclick, { class: 'ikon-saja', 'aria-label': label, title: label, ...atribut });
// Without a visible label, `nama` names the list for screen readers and as a tooltip.
const pilihanTurun = (judul, opsi, terpakai, pilih, nama) => h('label', { class: 'bidang', title: nama }, judul && h('span', {}, judul),
  h('select', { 'aria-label': nama, onchange: e => pilih(e.target.value) }, Object.entries(opsi).map(([nilai, nama]) => h('option', { value: nilai, selected: nilai === String(terpakai) }, nama))));
const petaNama = daftarBernama => Object.fromEntries(daftarBernama.map(x => [x.id, x.nama]));
const namaPeran = Object.fromEntries(Object.entries(PERAN).map(([id, p]) => [id, t(p.nama)]));
const namaLayout = l => l.kelompok === 'sendiri' ? l.nama : t(l.nama);
const berjudul = (judul, ...isi) => h('div', { class: 'berjudul' }, h('small', {}, judul), isi);
const petunjuk = isi => h('p', { class: 'petunjuk' }, isi);
// Reset buttons stay in the page and hide themselves, so typing and dragging don't have to redraw the panel.
function tombolReset(label, isBeda, kerja) {
  const reset = tombolIcon('rotate-ccw', label, kerja, { class: 'ikon-saja reset' });
  reset.isBeda = isBeda;
  reset.hidden = !isBeda();
  return reset;
}
const segarkanReset = () => document.querySelectorAll('.reset').forEach(r => { r.hidden = !r.isBeda(); });
const bagian = (judul, reset, ...isi) => isi.flat(Infinity).some(Boolean) && h('section', { class: 'bagian' }, h('div', { class: 'kepala-bagian' }, h('h3', {}, judul), reset), isi);
// A joined row of segments. An option is its text, or [icon, name]. `warisan` marks a value that can also be inherited.
function ruas(judul, opsi, terpakai, pilih, warisan) {
  return h('div', { class: 'ruas', role: 'group', 'aria-label': judul }, Object.entries(opsi).map(([nilai, isi]) => {
    const [namaIcon, nama] = Array.isArray(isi) ? isi : [null, isi];
    const isDipakai = nilai === String(terpakai);
    const petunjuk = !warisan || !isDipakai ? nama : warisan.isWarisan ? t('{0}, from {1}. Click to set it here', nama, warisan.asal) : t('{0}. Click again to follow {1}', nama, warisan.asal);
    return tombol(namaIcon ? gambarIcon(namaIcon) : nama, () => pilih(nilai), { 'aria-pressed': String(isDipakai), class: isDipakai && warisan?.isWarisan ? 'warisan' : null, 'aria-label': nama, title: petunjuk });
  }));
}
const RUAS_RATA = { kiri: ['text-align-start', t('Left')], tengah: ['text-align-center', t('Center')], kanan: ['text-align-end', t('Right')], penuh: ['text-align-justify', t('Justify')] };
const NAMA_TEGAK = { awal: t('Top'), tengah: t('Middle'), akhir: t('Bottom') };
const NAMA_SISI = { kiri: t('left'), tengah: t('center'), kanan: t('right') };
const pilihan = (judul, opsi, terpakai, pilih) => berjudul(judul, ruas(judul, opsi, terpakai, pilih));
// The 3 by 3 grid: where content starts, down and across. Spread content lights a whole column of dots.
function petakRata(judul, { tegak, rata, isWarisan }, setel, setelSebar) {
  const sisi = rata === 'penuh' ? 'kiri' : rata;
  const kata = tegak === 'sebar' ? t('Spaced out, {0}', NAMA_SISI[sisi]) : `${NAMA_TEGAK[tegak]} ${NAMA_SISI[sisi]}`;
  return h('div', { class: 'baris-petak' },
    h('div', { class: `petak petak-rata ${isWarisan ? 'warisan' : ''}`, role: 'group', 'aria-label': t('{0} starts from', judul) },
      Object.entries(NAMA_TEGAK).map(([t, namaTegak]) => Object.entries(NAMA_SISI).map(([r, namaSisi]) => {
        const isDipakai = r === sisi && (tegak === t || tegak === 'sebar');
        const nama = `${namaTegak} ${namaSisi}`;
        // Justified text already starts left, so picking a left dot keeps it justified.
        return tombol(h('i'), () => setel(t, r === sisi ? rata : r), { 'aria-pressed': String(isDipakai), 'aria-label': nama, title: nama });
      }))),
    h('div', { class: 'aksi-petak' }, h('strong', {}, kata), isWarisan && h('small', {}, t('Not set here')),
      setelSebar && tombol(t('Space out evenly'), () => setelSebar(tegak === 'sebar' ? 'awal' : 'sebar'), { class: 'sakelar', 'aria-pressed': String(tegak === 'sebar'), title: t('Spread elements from top to bottom') })));
}

const PX_GESER_PER_LANGKAH = 2;
const LANGKAH_SHIFT = 10;
// A compact number field. Its mark (a letter or an icon) can be dragged, arrow keys step it, Shift steps by 10.
// Editing redraws only the slide, so a drag keeps the pointer and one burst of edits is one undo step.
// An emptied box sends undefined. `sesudah` redraws the panel when the edit changes which fields exist.
function bidangGeser(tanda, nama, angka, { batas: [min, maks], langkah = 1, kosong = '', petunjuk = nama, sesudah }, kunci, setel) {
  const jepit = n => Math.round(Math.min(maks, Math.max(min, Number(n) || 0)) * 100) / 100;
  const masukan = h('input', { type: 'number', min, max: maks, step: 'any', value: angka, placeholder: kosong, 'aria-label': nama });
  const pakai = () => { catat(kunci); setel(masukan.value === '' ? undefined : Number(masukan.value)); segarkanSlide(); };
  const geser = (dari, beda) => { const baru = jepit(dari + beda * langkah); if (masukan.value !== String(baru)) { masukan.value = baru; pakai(); } };
  const nilaiKini = () => Number(masukan.value || masukan.placeholder) || 0;
  masukan.onchange = () => { if (masukan.value !== '') masukan.value = jepit(masukan.value); pakai(); sesudah?.(); };
  masukan.onkeydown = e => {
    const arah = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!arah) return;
    e.preventDefault();
    geser(nilaiKini(), arah * (e.shiftKey ? LANGKAH_SHIFT : 1));
  };
  const pegangan = h('span', { class: 'tanda', 'aria-hidden': 'true' }, Object.hasOwn(ICON_LUCIDE, tanda) ? gambarIcon(tanda) : tanda);
  pegangan.onpointerdown = e => {
    e.preventDefault();
    pegangan.setPointerCapture(e.pointerId);
    const x = e.clientX, dari = nilaiKini();
    pegangan.onpointermove = gerak => geser(dari, Math.round((gerak.clientX - x) / PX_GESER_PER_LANGKAH) * (gerak.shiftKey ? LANGKAH_SHIFT : 1));
    pegangan.onpointerup = pegangan.onpointercancel = () => { pegangan.onpointermove = null; sesudah?.(); };
  };
  return h('div', { class: 'bidang', title: petunjuk }, pegangan, masukan);
}

// An optional feature: one quiet row with a plus. Once added, its fields and a minus.
function tambahan({ judul, isAda, tambah, hapus, reset, id }, ...isi) {
  return h('section', { class: `bagian tambahan ${isAda ? '' : 'tertutup'}`, id },
    h('div', { class: 'kepala-bagian' }, h('h3', {}, judul), isAda && reset,
      isAda ? tombolIcon('minus', t('Remove {0}', judul.toLowerCase()), hapus, { class: 'ikon-saja kecil' }) : tombolIcon('plus', t('Add {0}', judul.toLowerCase()), tambah, { class: 'ikon-saja kecil' })),
    isAda && isi);
}

// Corner radius: one number, or one per corner. Stored as the slide was made, shown as it looks after a flip.
const sudutTerpisah = new Set();
const NAMA_SUDUT = [t('Top left'), t('Top right'), t('Bottom right'), t('Bottom left')];
// The corners in the order the fields sit on screen: top pair, then bottom pair.
const URUTAN_SUDUT = [0, 1, 3, 2];
function bidangSudut(kunci, sudut, bawaan, balik, setel) {
  const terlihat = cerminSudut(sudut ?? bawaan, balik);
  const empat = [terlihat].flat().length === 4 ? [...terlihat] : Array(4).fill(terlihat);
  const isTerpisah = Array.isArray(terlihat) || sudutTerpisah.has(kunci);
  const simpan = isi => setel(cerminSudut(isi, balik));
  const gabungan = bidangGeser('square-round-corner', t('Corner radius'), Array.isArray(terlihat) ? '' : terlihat, { batas: BATAS_SUDUT_PX, kosong: t('Mixed') }, kunci,
    px => { if (px === undefined) return; empat.fill(px); simpan(px); });
  return h('div', { class: 'tumpuk' },
    h('div', { class: 'baris' },
      gabungan,
      tombolIcon('frame', isTerpisah ? t('Use one radius for all corners') : t('Set each corner separately'), () => {
        if (!isTerpisah) { sudutTerpisah.add(kunci); return segarkan(); }
        sudutTerpisah.delete(kunci);
        if (Array.isArray(terlihat)) ubah(() => simpan(terlihat[0])); else segarkan();
      }, { class: 'ikon-saja kecil', 'aria-pressed': String(isTerpisah) })),
    isTerpisah && h('div', { class: 'dua-kolom' }, URUTAN_SUDUT.map(i => {
      const bidang = bidangGeser('', t('{0} radius', NAMA_SUDUT[i]), empat[i], { batas: BATAS_SUDUT_PX }, `${kunci}-${i}`, px => { if (px === undefined) return; empat[i] = px; simpan([...empat]); gabungan.querySelector('input').value = empat.every(x => x === px) ? px : ''; });
      bidang.querySelector('.tanda').append(h('i', { class: `ikon-sudut sudut-${i}` }));
      return bidang;
    })));
}
// Border thickness and color.
function bidangTepi(kunci, tepi, latar, setel) {
  let kini = { tebal: 0, warna: 'kuat', ...tepi };
  const pasang = isi => { kini = { ...kini, ...isi }; setel(kini); };
  return h('div', { class: 'tumpuk' },
    h('div', { class: 'dua-kolom' }, bidangGeser('W', t('Border thickness'), kini.tebal, { batas: BATAS_TEPI_PX }, kunci, tebal => pasang({ tebal: tebal ?? 0 })),
      ruas(t('Border line'), { false: t('Solid'), true: t('Dashed') }, Boolean(kini.isPutus), x => ubah(() => pasang({ isPutus: x === 'true' })))),
    papanWarna(kini.warna, warna => ubah(() => pasang({ warna })), latar, t('Default strong color')));
}

function pilihFile(terima, isBanyak, sesudah) {
  const masukan = cari('pilih-file');
  masukan.accept = terima;
  masukan.multiple = isBanyak;
  masukan.value = '';
  pemilihFile = sesudah;
  masukan.click();
}
async function terimaFile(daftarFile) {
  if (!daftarFile.length || !pemilihFile) return;
  try { await pemilihFile(daftarFile); } catch (galat) { pesan(galat.message); }
}
const masukkanFoto = blokId => pilihFile('image/*', false, async ([file]) => {
  const berkasId = await tambahBerkas(await siapkanFoto(file));
  const blok = letak(slideAktif(), blokId)?.isi;
  if (blok) ubah(() => { blok.gambar = berkasId; delete blok.fokusX; delete blok.fokusY; });
});

function papanWarna(terpakai, pilih, latar, keteranganAuto = t('Follow the text color')) {
  const warnaBebas = terpakai?.startsWith('#') ? terpakai : brandAktif().warna.aksen;
  const w = brandAktif().warna;
  const tahan = e => e.preventDefault();
  return h('div', { class: 'papan-warna', style: { ...Object.fromEntries(Object.entries(w).map(([nama, hex]) => [`--w-${nama}`, hex])), ...warnaPermukaan(brandAktif(), latar) } },
    tombol(t('Auto'), () => pilih(undefined), { class: 'ikut', title: keteranganAuto, 'aria-pressed': String(terpakai == null), onmousedown: tahan }),
    Object.entries(WARNA_TEKS_NAMA).map(([id, nama]) => tombol('', () => pilih(id), { class: 'warna', style: { 'background-color': cssWarna(id) }, title: t(nama), 'aria-label': t('{0} color', t(nama)), 'aria-pressed': String(terpakai === id), onmousedown: tahan })),
    h('input', { type: 'color', value: warnaBebas, title: t('Custom color'), 'aria-label': t('Custom color'), onchange: e => pilih(e.target.value) }));
}
const zonaDari = (slide, id) => slide.zona.find(z => z.blok.some(b => b.id === id || b.kolom?.flat().some(anak => anak.id === id)));
function latarBlok(slide, id) {
  const latar = slide.gaya.latar || slide.latarLayout || 'terang';
  return letak(slide, id)?.isi.kotak || latarDipakai(zonaDari(slide, id) || {}, latar) || latar;
}

// ---- Layout ----
const pengamatGaleri = new IntersectionObserver(kartu => kartu.filter(k => k.isIntersecting).forEach(k => {
  pengamatGaleri.unobserve(k.target);
  k.target.gambarkan();
}), { rootMargin: '400px' });
// Drawn only when visible. Rendering every layout at once makes the panel slow.
function gambarNanti(buatSlide, mode, lebar) {
  const ukuran = UKURAN[karosel.setup.ukuran];
  // The grid decides the width; `lebar` only stands in before the box is laid out.
  const tempat = h('div', { class: 'tempat-gambar', style: { aspectRatio: `${ukuran.lebar} / ${ukuran.tinggi}` } });
  tempat.gambarkan = () => { tempat.replaceChildren(gambarSlide(buatSlide(), ...urutanTayang(aktif), tempat.clientWidth || lebar, mode)); pasSlide(tempat.firstElementChild); };
  pengamatGaleri.observe(tempat);
  return tempat;
}
function isLayoutCocok(l) {
  const isKelompokCocok = filterKelompok === 'semua' || (filterKelompok === 'favorit' ? pustaka.favorit.includes(l.id) : l.kelompok === filterKelompok);
  return isKelompokCocok && (filterKolom === 'semua' || `k${l.kolom}` === filterKolom) && (filterGambar === 'semua' || String(l.isBergambar) === filterGambar) && isCariCocok({ ...l, nama: `${l.nama} ${namaLayout(l)}` }, kataCari, [...tagDipilih])
    && (filterUkuran === 'semua' || cocokUkuran(l, karosel.setup.ukuran));
}
// Empty comes first, then layouts drawn for this shape, then the rest.
const urutanLayout = l => l.id === LAYOUT_KOSONG ? 0 : isKhususUkuran(l, karosel.setup.ukuran) ? 1 : 2;
const hapusFilter = () => { kataCari = ''; tagDipilih.clear(); filterKelompok = filterKolom = filterGambar = 'semua'; filterUkuran = 'cocok'; };
function suntingTag(tata) {
  const masukan = h('input', { value: (tata.tag || []).join(', '), placeholder: t('For example: giveaway, tips'), 'aria-label': t('Tags, separated by commas') });
  const dialog = bukaDialog(t('Tags for {0}', tata.nama), h('form', { class: 'grup', onsubmit: e => { e.preventDefault(); dialog.close(); ubah(() => { pustaka.layout.find(l => l.id === tata.id).tag = rapikanTag(masukan.value); }); } },
    masukan, h('p', {}, t('Separate tags with commas. Search finds layouts by these words.')), tombol(t('Save'), null, { type: 'submit', class: 'utama' })));
  masukan.select();
}
// Pictures still waiting in a panel that is about to be redrawn.
const lepasGaleri = wadah => wadah.querySelectorAll('.tempat-gambar').forEach(t => pengamatGaleri.unobserve(t));

function panelLayout() {
  const slide = slideAktif();
  const mode = kumpulkanIsi(slide).length ? 'edit' : 'contoh';
  const lebar = lebarGaleri(LEBAR_GALERI);
  const kartu = l => {
    const isFavorit = pustaka.favorit.includes(l.id);
    return h('div', { class: 'kartu-layout' },
      tombol([gambarNanti(() => terapkanLayout(slide, l), mode, lebar), namaLayout(l), !cocokUkuran(l, karosel.setup.ukuran) && h('small', {}, t('May not fit'))], () => pilihLayout(l), { 'aria-pressed': String(slideTampil().layout === l.id) }),
      tombolIcon('star', isFavorit ? t('Remove {0} from favorites', namaLayout(l)) : t('Add {0} to favorites', namaLayout(l)), () => ubah(() => { pustaka.favorit = isFavorit ? pustaka.favorit.filter(id => id !== l.id) : [...pustaka.favorit, l.id]; }), { class: 'ikon-saja favorit', 'aria-pressed': String(isFavorit) }),
      l.kelompok === 'sendiri' && tombolIcon('tag', t('Edit tags of {0}', l.nama), () => suntingTag(l), { class: 'ikon-saja tag-layout' }),
      l.kelompok === 'sendiri' && tombolIcon('trash', t('Delete layout {0}', l.nama), () => ubah(() => { pustaka.layout = pustaka.layout.filter(x => x.id !== l.id); pustaka.favorit = pustaka.favorit.filter(id => id !== l.id); }), { class: 'ikon-saja hapus-layout' }));
  };
  const hasil = h('div', { class: 'hasil-layout' });
  const isiHasil = () => {
    const cocok = semuaLayout().filter(isLayoutCocok).sort((a, b) => urutanLayout(a) - urutanLayout(b));
    const keterangan = cocok.length ? (cocok.length === 1 ? t('1 layout') : t('{0} layouts', cocok.length))
      : kataCari ? t('No layouts match "{0}" with these filters.', kataCari.trim())
        : filterKelompok === 'favorit' ? t('No favorites yet. Click the star on layouts you use often.') : t('No layouts match. Loosen the filters.');
    hasil.replaceChildren(h('p', { class: 'petunjuk', role: 'status' }, keterangan), ...(cocok.length ? [h('div', { class: 'galeri besar' }, cocok.map(kartu))]
      : [tombol(t('Show all layouts'), () => { hapusFilter(); filterUkuran = 'semua'; segarkan(); })]));
  };
  // Typing redraws only the results, so the box keeps its focus and caret.
  const cariUlang = kata => {
    kataCari = kata;
    hapusCari.hidden = !kata;
    lepasGaleri(hasil);
    isiHasil();
  };
  // The count tells that results are narrowed while the filters are folded away.
  const tombolFilter = tombolIcon('sliders-horizontal', t('Filters'), () => { isFilterTerbuka = !isFilterTerbuka; segarkan(); }, { class: 'ikon-saja tombol-filter', 'aria-expanded': String(isFilterTerbuka) });
  const lencana = h('small', { 'aria-hidden': 'true' });
  tombolFilter.append(lencana);
  const tandaiFilter = () => {
    const jumlah = tagDipilih.size + [filterKelompok, filterKolom, filterGambar].filter(f => f !== 'semua').length + (filterUkuran !== 'cocok');
    lencana.textContent = jumlah || '';
    tombolFilter.setAttribute('aria-label', jumlah ? t('Filters, {0} on', jumlah) : t('Filters'));
  };
  tandaiFilter();
  const masukanCari = h('input', { type: 'search', value: kataCari, placeholder: t('Search layouts: price, faq, quiz'), 'aria-label': t('Search layouts'), oninput: e => cariUlang(e.target.value) });
  const hapusCari = tombolIcon('x', t('Clear search'), () => { masukanCari.value = ''; cariUlang(''); masukanCari.focus(); }, { hidden: !kataCari });
  isiHasil();
  // Only tags that some layout has are offered.
  const tagAda = new Set(semuaLayout().flatMap(tagLayout));
  const cipTag = h('div', { class: 'cip-baris', role: 'group', 'aria-label': t('Filter by tag') }, TAG_CEPAT.filter(tag => tagAda.has(tag)).filter((tag, i) => isCipLengkap || i < JUMLAH_CIP_RINGKAS || tagDipilih.has(tag)).map(tag => tombol(t(tag), e => {
    if (!tagDipilih.delete(tag)) tagDipilih.add(tag);
    e.currentTarget.setAttribute('aria-pressed', String(tagDipilih.has(tag)));
    tandaiFilter();
    lepasGaleri(hasil);
    isiHasil();
  }, { class: 'cip', 'aria-pressed': String(tagDipilih.has(tag)) })));
  cipTag.append(tombol(isCipLengkap ? t('Fewer tags') : t('More tags'), () => { isCipLengkap = !isCipLengkap; segarkan(); }, { class: 'cip', 'aria-expanded': String(isCipLengkap) }));
  return [
    h('div', { class: 'baris cari-layout' }, masukanCari, hapusCari, tombolFilter),
    isFilterTerbuka && [cipTag,
    pilihanTurun(t('Type'), { semua: t('All'), favorit: t('Favorites'), ...(pustaka.layout.length && { sendiri: t('Mine') }), ...tPeta(KELOMPOK) }, filterKelompok, f => { filterKelompok = f; segarkan(); }),
    pilihanTurun(t('Made for'), { cocok: t(NAMA_KELUARGA[UKURAN[karosel.setup.ukuran].keluarga]), semua: t('All sizes') }, filterUkuran, f => { filterUkuran = f; segarkan(); }),
    h('div', { class: 'dua-kolom' },
      pilihanTurun(t('Columns'), { semua: t('All'), k1: '1', k2: '2', k3: '3' }, filterKolom, f => { filterKolom = f; segarkan(); }),
      pilihanTurun(t('Images'), { semua: t('All'), true: t('With'), false: t('Without') }, filterGambar, f => { filterGambar = f; segarkan(); }))],
    h('div', { class: 'dua-kolom' },
      tombol([gambarIcon('bookmark-plus'), t('Save layout')], () => tanyaNama(t('Save as layout'), t('Layout name'), t('My layout'), simpanJadiLayout), { class: 'berikon', title: t('Save this slide as a layout'), disabled: !slide.layout || Boolean(coba) }),
      tombol([gambarIcon('sparkles'), t('Create with AI')], bukaAiLayout, { class: 'berikon', title: t('Create a layout with AI') })),
    hasil,
  ];
}

// ---- Add ----
function panelTambah() {
  const slide = slideAktif();
  if (!slide.layout) return [petunjuk(t('Pick a layout first. Then add elements here.'))];
  const widget = Object.entries(WIDGET).filter(([id]) => !(id.startsWith('kolom') && sisipan && isDalamKolom(sisipan.daftarId)));
  return [
    sisipan ? h('div', { class: 'sisip' }, h('strong', {}, t('Pick what to add here')), tombol(t('Cancel'), () => { sisipan = null; tabKiri = 'lapis'; segarkan(); }))
      : petunjuk(coba ? t('Apply or cancel what you are trying first.') : t('Click to add, or drag onto the slide or Layers.')),
    h('div', { class: 'widget' }, widget.map(([id, [namaIcon, nama]]) =>
      tombol([gambarIcon(namaIcon), t(nama)], () => tambahBlok(id), { draggable: String(!coba), disabled: Boolean(coba), ondragstart: e => mulaiSeret(e, { widget: id }) }))),
  ];
}

// ---- Element: content ----
function bacaKetikan(kotak) {
  const potongan = [];
  const jalan = document.createTreeWalker(kotak, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  while (jalan.nextNode()) {
    const simpul = jalan.currentNode;
    if (simpul.nodeName === 'BR') potongan.push({ isi: '\n' });
    else if (simpul.nodeType === Node.TEXT_NODE) potongan.push({ ...JSON.parse(simpul.parentElement.closest('[data-sifat]')?.dataset.sifat || '{}'), isi: simpul.data });
  }
  return rapikanPotongan(potongan);
}
function isiKotakKetik(kotak, sasaran) {
  kotak.replaceChildren(...sasaran.ambil().map(({ isi, ...sifat }) => h('span', { 'data-sifat': JSON.stringify(sifat), style: {
    'font-weight': (sifat.tebal ?? sasaran.isTebal) ? 700 : 400, 'font-style': (sifat.miring ?? sasaran.isMiring) ? 'italic' : 'normal',
    'text-decoration': cssGarisTeks(sifat), 'background-color': sifat.stabilo ? 'var(--stabilo)' : null, color: sifat.stabilo ? 'var(--stabilo-tinta)' : null, 'border-bottom': sifat.warna && !['kuat', 'redup'].includes(sifat.warna) ? `3px solid ${cssWarna(sifat.warna)}` : null,
  } }, isi)));
}
function bacaSorotan(kotak) {
  const pilihanLayar = getSelection();
  if (!pilihanLayar.rangeCount || !kotak.contains(pilihanLayar.anchorNode) || !kotak.contains(pilihanLayar.focusNode)) return null;
  const rentang = pilihanLayar.getRangeAt(0);
  const sebelum = document.createRange();
  sebelum.setStart(kotak, 0);
  sebelum.setEnd(rentang.startContainer, rentang.startOffset);
  const awal = sebelum.toString().length;
  return { awal, akhir: awal + rentang.toString().length };
}
function pasangSorotan(kotak, awal, akhir) {
  const rentang = document.createRange();
  const taruh = (letakHuruf, setel) => {
    const jalan = document.createTreeWalker(kotak, NodeFilter.SHOW_TEXT);
    while (jalan.nextNode()) {
      if (letakHuruf <= jalan.currentNode.length) return setel.call(rentang, jalan.currentNode, letakHuruf);
      letakHuruf -= jalan.currentNode.length;
    }
    setel.call(rentang, kotak, kotak.childNodes.length);
  };
  taruh(awal, rentang.setStart);
  taruh(akhir, rentang.setEnd);
  getSelection().removeAllRanges();
  getSelection().addRange(rentang);
}
function ubahTeks(sasaran, kerja) {
  const kotak = document.querySelector(`[data-kunci="${sasaran?.kunci}"]`);
  if (!kotak) return pesan(t('Click into a text first.'));
  const panjang = teksPolos(sasaran.ambil()).length;
  if (!panjang) return pesan(t('Write some text first.'));
  const isAdaSorotan = sorotan?.id === sasaran.kunci && sorotan.akhir > sorotan.awal;
  const [awal, akhir] = isAdaSorotan ? [sorotan.awal, sorotan.akhir] : [0, panjang];
  catat();
  sasaran.simpan(kerja(sasaran.ambil(), awal, akhir));
  isiKotakKetik(kotak, sasaran);
  kotak.focus();
  pasangSorotan(kotak, awal, akhir);
  segarkanSlide();
}
const balikSifat = (sasaran, sifat, bawaan) => ubahTeks(sasaran, (potongan, awal, akhir) => ubahRentang(potongan, awal, akhir, { [sifat]: !isRentangBersifat(potongan, awal, akhir, sifat, bawaan) }));
const warnaiSorotan = (sasaran, warna) => ubahTeks(sasaran, (potongan, awal, akhir) => ubahRentang(potongan, awal, akhir, { warna }));
// `ambilSasaran` is asked on each click, so one toolbar can serve several boxes.
function barisFormat(ambilSasaran, blok, isAdaPenekanan) {
  const tahan = { onmousedown: e => e.preventDefault() };
  const balik = (sifat, bawaan) => () => balikSifat(ambilSasaran(), sifat, bawaan?.(ambilSasaran()));
  return [
    h('div', { class: 'ruas format' },
      tombolIcon('letter-b', t('Bold'), balik('tebal', x => x?.isTebal), tahan), tombolIcon('italic', t('Italic'), balik('miring', x => x?.isMiring), tahan),
      tombolIcon('underline', t('Underline'), balik('garisBawah'), tahan), tombolIcon('strikethrough', t('Strikethrough'), balik('coret'), tahan),
      isAdaPenekanan && tombolIcon('highlighter', t('Emphasize: the selected words turn bold and strong, the rest goes light'), () => ubahTeks(ambilSasaran(), tekankanRentang), tahan),
      tombolIcon('paint-roller', t('Highlight behind the selected words'), balik('stabilo'), tahan),
      tombolIcon('remove-formatting', t('Clear formatting'), () => ubahTeks(ambilSasaran(), (potongan, awal, akhir) => ubahRentang(potongan, awal, akhir, Object.fromEntries(SIFAT_TEKS.map(sifat => [sifat, undefined])))), tahan)),
    h('div', { title: t('Color of the selected words. With no selection it applies to the whole box.') }, papanWarna('', warna => warnaiSorotan(ambilSasaran(), warna), latarBlok(slideAktif(), blok.id))),
  ];
}
const sasaranTeks = blok => ({
  kunci: blok.id, isTebal: isTebalBlok(blok), isMiring: blok.miring,
  ambil: () => blok.teks || [], simpan: potongan => { blok.teks = potongan; },
});

// Tab moves through the texts of the slide. Past the last one it leaves the box as usual.
function pindahTeks(e, blok) {
  const berteks = semuaBlok(slideAktif()).filter(b => ['teks', 'tombol'].includes(b.jenis) && !b.hiasan && !b.sembunyi);
  const tujuan = berteks[berteks.findIndex(b => b.id === blok.id) + (e.shiftKey ? -1 : 1)];
  if (!tujuan) return;
  e.preventDefault();
  pilihBlok(tujuan.id);
}
function kotakKetik(blok, sasaran, label, contoh) {
  const stabilo = warnaPermukaan(brandAktif(), 'aksen-muda');
  const kotak = h('div', { class: 'ketik', contenteditable: 'plaintext-only', role: 'textbox', 'aria-multiline': 'true', 'aria-label': label, 'data-kunci': sasaran.kunci, 'data-contoh': contoh, style: { '--stabilo': stabilo['--latar'], '--stabilo-tinta': stabilo['--tinta'], ...Object.fromEntries(Object.entries(brandAktif().warna).map(([nama, hex]) => [`--w-${nama}`, hex])), ...warnaPermukaan(brandAktif(), latarBlok(slideAktif(), blok.id)) } });
  isiKotakKetik(kotak, sasaran);
  kotak.addEventListener('input', () => {
    catat(`ketik-${sasaran.kunci}`);
    const potongan = bacaKetikan(kotak), isKosong = !teksPolos(potongan).trim();
    sasaran.simpan(isKosong ? [] : potongan);
    if (isKosong) kotak.replaceChildren();
    segarkanSlide();
  });
  kotak.addEventListener('keydown', e => {
    if (e.key === 'Tab' && ['teks', 'tombol'].includes(blok.jenis)) return pindahTeks(e, blok);
    if (!(e.ctrlKey || e.metaKey) || !['b', 'i', 'u'].includes(e.key.toLowerCase())) return;
    e.preventDefault();
    ({ b: () => balikSifat(sasaran, 'tebal', sasaran.isTebal), i: () => balikSifat(sasaran, 'miring', sasaran.isMiring), u: () => balikSifat(sasaran, 'garisBawah', false) })[e.key.toLowerCase()]();
  });
  return kotak;
}
document.addEventListener('selectionchange', () => {
  const kotak = document.activeElement?.closest?.('.ketik');
  const terbaca = kotak && bacaSorotan(kotak);
  if (terbaca) sorotan = { id: kotak.dataset.kunci, ...terbaca };
});
const RUAS_TEGAK_PENANDA = { awal: t('Top'), tengah: t('Middle'), akhir: t('Bottom') };
// Where each row's number or icon sits against its text. Moving the whole list is the Position grid's job.
function fieldTegakPenanda(blok) {
  return !['tabel', 'waktu'].includes(blok.model) && berjudul(t('Number or icon beside the text'),
    ruas(t('Marker position'), RUAS_TEGAK_PENANDA, blok.tegakNomor, t => ubah(() => setelGaya(blok, { tegakNomor: t }))));
}

// Says why a size change does nothing, and offers the way out.
function catatanAutoFit(blok) {
  const skala = parseFloat(document.querySelector(`#panggung [data-blok="${blok.id}"]`)?.closest('.isi-zona')?.style.getPropertyValue('--skala'));
  return skala < 1 && h('div', { class: 'tumpuk' },
    petunjuk(t('Shown at {0}% of this size, because the area is full.', Math.round(skala * 100))),
    tombol(t('Keep my size (Auto-fit off)'), () => ubah(() => { slideAktif().gaya.pasOtomatis = false; })));
}
function fieldDaftar(blok) {
  const contoh = blok.contoh || [];
  const butir = blok.butir || contoh.map(p => ({ judul: '', isi: '', icon: p.icon }));
  const ubahPoin = (poin, bagian) => { catat(`poin-${blok.id}`); Object.assign(poin, bagian); blok.butir = butir; segarkanSlide(); };
  const sasaranPoin = (poin, i, sifat) => ({
    kunci: `${blok.id}-${i}-${sifat}`, isTebal: sifat === 'judul', isMiring: false,
    ambil: () => potonganPoin(poin, sifat),
    simpan: potongan => { ubahPoin(poin, { [sifat]: teksPolos(potongan), kaya: { ...poin.kaya, [sifat]: potongan } }); },
  });
  const sasaran = new Map(butir.flatMap((poin, i) => ['judul', 'isi'].map(sifat => sasaranPoin(poin, i, sifat))).map(x => [x.kunci, x]));
  const kotakPoin = (i, sifat, label) => kotakKetik(blok, sasaran.get(`${blok.id}-${i}-${sifat}`), t('{0}, point {1}', label, i + 1), contoh[i]?.[sifat] || label);
  const ketik = (nilai, contohIsi, label, setel) => h('input', { value: nilai, placeholder: contohIsi || label, 'aria-label': label, oninput: e => setel(e.target.value) });
  const setelSel = (poin, i, sel) => { const semuaSel = selTabel(poin); semuaSel[i] = sel.replaceAll('|', '/'); ubahPoin(poin, { isi: semuaSel.some(Boolean) ? semuaSel.join(' | ') : '' }); };
  return [
    pilihanTurun(t('Model'), { angka: t('Big numbers'), nomor: t('Small numbers'), garis: t('Ruled'), putus: t('Dashed rules'), icon: t('Icons'), ceklis: t('Checklist'), waktu: t('Timeline'), tabel: t('Table') }, blok.model, model => ubah(() => { blok.model = model; })),
    fieldTegakPenanda(blok),
    butir.map((poin, i) => h('div', { class: 'poin-ketik' },
      h('div', { class: 'baris' },
        blok.model === 'icon' && tombolIcon(poin.icon || 'circle', t('Change icon'), () => pilihIcon(nama => ubah(() => { poin.icon = nama; blok.butir = butir; }))),
        blok.model === 'tabel' ? ketik(poin.judul, contoh[i]?.judul, t('Point title'), judul => ubahPoin(poin, { judul })) : kotakPoin(i, 'judul', t('Point title')),
        tombolIcon('x', t('Delete point'), () => ubah(() => { butir.splice(i, 1); blok.butir = butir; blok.contoh = contoh.filter((_, n) => n !== i); }), { disabled: butir.length === 1 })),
      blok.model === 'tabel'
        ? h('div', { class: 'baris' }, [0, 1].map(n => ketik(selTabel(poin)[n], selTabel(contoh[i] || {})[n], t('Column {0}', n + 1), sel => setelSel(poin, n, sel))))
        : kotakPoin(i, 'isi', t('Details (optional)')),
      blok.model !== 'tabel' && h('div', { class: 'alat-poin' }, barisFormat(() => sasaran.get(sorotan?.id?.startsWith(`${blok.id}-${i}-`) ? sorotan.id : `${blok.id}-${i}-isi`), blok, false)))),
    tombol([gambarIcon('plus'), t('Add point')], () => ubah(() => { butir.push({ judul: '', isi: '' }); blok.butir = butir; blok.contoh = [...contoh, { judul: t('New point'), isi: '' }]; }), { class: 'berikon' }),
  ];
}

function fieldGrafik(blok) {
  const butir = blok.butir || blok.contoh.map(() => ({ judul: '', nilai: '' }));
  const ubahPoin = (poin, bagian) => { catat(`grafik-${blok.id}`); Object.assign(poin, bagian); blok.butir = butir; segarkanSlide(); };
  const ketik = (poin, sifat, label, contoh, atribut) => h('input', { value: poin[sifat] || '', placeholder: contoh || label, 'aria-label': label, oninput: e => ubahPoin(poin, { [sifat]: e.target.value }), ...atribut });
  return [
    pilihanTurun(t('Model'), { batang: t('Bars'), mendatar: t('Horizontal bars'), garis: t('Line'), donat: t('Donut') }, blok.model, model => ubah(() => { blok.model = model; })),
    butir.map((poin, i) => h('div', { class: 'baris poin-grafik' },
      ketik(poin, 'judul', t('Name'), blok.contoh[i]?.judul), ketik(poin, 'nilai', t('Value'), blok.contoh[i]?.nilai, { inputmode: 'decimal' }),
      tombolIcon('star', t('Highlight this one'), () => ubah(() => { const isSorot = poin.sorot; butir.forEach(p => { delete p.sorot; }); if (!isSorot) poin.sorot = true; blok.butir = butir; }), { 'aria-pressed': String(Boolean(poin.sorot)) }),
      tombolIcon('x', t('Delete row'), () => ubah(() => { butir.splice(i, 1); blok.butir = butir; }), { disabled: butir.length === 1 }))),
    tombol([gambarIcon('plus'), t('Add row')], () => ubah(() => { butir.push({ judul: '', nilai: '' }); blok.butir = butir; }), { class: 'berikon' }),
    h('label', { class: 'bidang' }, h('span', {}, t('Unit')), h('input', { value: blok.satuan || '', placeholder: t('For example % or k'), maxlength: 8, oninput: e => { catat(`satuan-${blok.id}`); blok.satuan = e.target.value; segarkanSlide(); } })),
    petunjuk(t('The star highlights one value. If none is picked, the largest is highlighted.')),
  ];
}

function namaBlok(blok) { return blok.jenis === 'teks' ? (blok.ekor && blok.kotak ? t('Speech bubble') : t(PERAN[blok.peran].nama)) : NAMA_JENIS[blok.jenis]; }
function cuplikan(blok) {
  if (blok.jenis === 'teks' || blok.jenis === 'tombol') return isTerisi(blok) ? teksPolos(blok.teks) : '';
  if (['daftar', 'grafik', 'linimasa'].includes(blok.jenis)) return blok.butir?.map(p => p.judul).filter(Boolean).join(', ') || '';
  if (blok.jenis === 'tabel') return blok.butir?.[0]?.filter(Boolean).join(', ').replaceAll('**', '') || '';
  if (blok.jenis === 'kalender') return `${t(NAMA_BULAN[blok.bulan - 1])} ${blok.tahun}`;
  return '';
}
// The controls for what the element says or shows. Styling lives in the sections below it.
function fieldBlok(blok) {
  const isTeks = blok.jenis === 'teks';
  if (blok.hiasan || ['garis', 'ruang', 'logo'].includes(blok.jenis)) return [];
  return [
    (isTeks || blok.jenis === 'tombol') && [
      kotakKetik(blok, sasaranTeks(blok), namaBlok(blok), teksPolos(potonganContoh(blok))),
      barisFormat(() => sasaranTeks(blok), blok, isTeks),
    ],
    blok.jenis === 'gambar' && h('div', { class: 'dua-kolom' }, tombol(blok.gambar ? t('Replace photo') : t('Add photo'), () => masukkanFoto(blok.id)), blok.gambar && tombol(t('Remove'), () => ubah(() => { delete blok.gambar; }))),
    blok.jenis === 'icon' && tombol([gambarIcon(blok.icon), t('Change icon')], () => pilihIcon(nama => ubah(() => { blok.icon = nama; blok.pilihanSendiri = true; })), { class: 'berikon' }),
    blok.jenis === 'kolom' && pilihan(t('Number of columns'), { 2: '2', 3: '3' }, blok.kolom.length, n => setelJumlahKolom(blok, Number(n))),
    blok.jenis === 'kolom' && fieldLebarKolom(blok),
    blok.jenis === 'daftar' && fieldDaftar(blok),
    blok.jenis === 'grafik' && fieldGrafik(blok),
    Object.hasOwn(FIELD_ELEMEN, blok.jenis) && FIELD_ELEMEN[blok.jenis](blok),
    blok.jenis === 'tombol' && h('div', { class: 'dua-kolom' }, tombol(blok.icon ? [gambarIcon(blok.icon), t('Change icon')] : t('Add icon'), () => pilihIcon(nama => ubah(() => { blok.icon = nama; })), { class: 'berikon' }), blok.icon && tombol(t('Remove icon'), () => ubah(() => { delete blok.icon; }))),
  ];
}

function fieldLebarKolom(blok) {
  const lebar = lebarKolomDipakai(blok);
  const batas = [LEBAR_KOLOM_MIN_PERSEN, 100 - LEBAR_KOLOM_MIN_PERSEN * (lebar.length - 1)];
  return berjudul(t('Column width (%)'), h('div', { class: lebar.length === 2 ? 'dua-kolom' : 'tiga-kolom' }, lebar.map((persen, i) =>
    bidangGeser(`${i + 1}`, t('Column {0} width', i + 1), Math.round(persen), { batas, petunjuk: t('Column {0} width in %. The other columns take the rest', i + 1), sesudah: segarkan }, `lebar-kolom-${blok.id}-${i}`,
      x => { if (x !== undefined) setelGaya(blok, { lebarKolom: bagiLebarKolom(lebarKolomDipakai(blok), i, x) }); }))));
}

// ---- Element: position ----
// One grid. For content in a column, a switch picks between that column and the whole area.
function fieldPosisi(blok) {
  const slide = slideAktif();
  const { gaya } = slide;
  const zona = zonaDari(slide, blok.id);
  const { daftarId } = letak(slide, blok.id);
  const induk = blok.jenis === 'kolom' ? blok : isDalamKolom(daftarId) && letak(slide, daftarId.split('.')[0]).isi;
  const nomorKolom = !induk ? [] : blok.jenis === 'kolom' ? [...blok.kolom.keys()] : [Number(daftarId.split('.')[1])];
  const opsi = Object.fromEntries(nomorKolom.map(i => [i, blok.jenis === 'kolom' ? t('Column {0}', i + 1) : t('This column')]));
  if (!zona.foto) opsi.area = t('Whole area');
  const cakupan = cakupanPosisi?.id === blok.id && cakupanPosisi.nilai in opsi ? cakupanPosisi.nilai : String(nomorKolom[0] ?? 'area');
  const sifatZona = ['tegakSendiri', 'rataSendiri'];
  const isBeda = () => nomorKolom.some(i => isKolomBeda(induk, i)) || (!zona.foto && isGayaBeda(zona, sifatZona));
  const reset = () => resetPosisi(zona, induk, nomorKolom);
  if (!(cakupan in opsi)) return { petak: null, isBeda, reset };
  let petak;
  if (cakupan === 'area') {
    const tegak = tegakDipakai(zona, slide);
    const setel = isi => ubah(() => setelGaya(zona, isi));
    petak = petakRata(t('Area'), { tegak: cerminTegak(tegak, slide.balik), rata: cerminRata(rataDipakai({ rata: zona.blok[0]?.rata }, zona.rataSendiri, gaya), slide.balik), isWarisan: !zona.tegakSendiri && !zona.rataSendiri },
      (t, r) => setel({ tegakSendiri: cerminTegak(t, slide.balik), rataSendiri: cerminRata(r, slide.balik) }), t => setel({ tegakSendiri: cerminTegak(t, slide.balik) }));
    petak.title = t('Moves everything in this area');
  } else {
    const i = Number(cakupan);
    const rataKolom = induk.rataKolom?.[i];
    const tegak = induk.tegakKolom?.[i] || 'awal';
    petak = petakRata(t('Column {0}', i + 1), { tegak: cerminTegak(tegak, slide.balik), rata: cerminRata(rataDipakai({ rata: induk.kolom[i][0]?.rata }, rataKolom || zona.rataSendiri, gaya), slide.balik), isWarisan: tegak === 'awal' && !rataKolom },
      (tampilTegak, tampilRata) => ubah(() => {
        const t = cerminTegak(tampilTegak, slide.balik), r = cerminRata(tampilRata, slide.balik);
        const isiKolom = (sifat, nilai) => induk.kolom.map((_, n) => n === i ? nilai : nilaiKolom(induk[sifat], n, sifat));
        setelGaya(induk, { tegakKolom: isiKolom('tegakKolom', t), rataKolom: isiKolom('rataKolom', r) });
      }));
    petak.title = t('Up and down shows when this column is shorter than its neighbor');
  }
  if (blok.rataSendiri) petak.title = t('This element has its own alignment, so the grid won’t move it sideways');
  return { petak: [Object.keys(opsi).length > 1 && ruas(t('Position applies to'), opsi, cakupan, nilai => { cakupanPosisi = { id: blok.id, nilai }; segarkan(); }), petak], isBeda, reset };
}
function resetPosisi(zona, induk, nomorKolom) {
  for (const i of nomorKolom) resetKolom(induk, i);
  resetGaya(zona, ['tegakSendiri', 'rataSendiri']);
}

// ---- Element: styling ----
const isAdaEfek = blok => Boolean(blok.efek && Object.keys(blok.efek).length);
function fieldEfek(blok) {
  const efek = { ...EFEK_BAWAAN, ...blok.efek };
  const pasang = baru => setelGaya(blok, { efek: baru, isEfekSendiri: true });
  const setel = isi => ubah(() => pasang({ ...blok.efek, ...isi }));
  const geseran = (judul, sifat, min, max) => h('label', { class: 'geseran-nilai' }, h('span', {}, judul), h('input', { type: 'range', min, max, value: efek[sifat], oninput: e => { catat(`efek-${sifat}-${blok.id}`); pasang({ ...blok.efek, [sifat]: Number(e.target.value) }); segarkanSlide(); } }));
  const slideBerefek = baru => { const slide = salin(slideAktif()); letak(slide, blok.id).isi.efek = baru; return slide; };
  const terpasang = JSON.stringify(blok.efek || null);
  const lebar = lebarGaleri(LEBAR_GALERI_KECIL);
  return [
    h('div', { class: 'galeri' }, Object.entries(EFEK_SIAP).filter(([, [, siap]]) => siap).map(([id, [nama, siap]]) => tombol([gambarNanti(() => slideBerefek(siap), 'contoh', lebar), t(nama)], () => ubah(() => pasang(salin(siap))), { 'aria-pressed': String(JSON.stringify(siap) === terpasang) }))),
    pilihanTurun(t('Shade'), { tanpa: t('None'), ...Object.fromEntries(Object.entries(ARAH_EFEK).map(([id, a]) => [id, t(a.nama)])) }, efek.arah || 'tanpa', arah => setel({ arah: arah === 'tanpa' ? undefined : arah })),
    efek.arah && [
      pilihanTurun(t('Shade color'), { ikut: t('Slide color'), ...tPeta(LATAR) }, efek.warna || 'ikut', warna => setel({ warna: warna === 'ikut' ? undefined : warna })),
      geseran(t('Strength'), 'kuat', 0, 100), efek.arah !== 'penuh' && geseran(t('Reach'), 'jangkau', 20, 100),
    ],
    geseran(t('Blur'), 'blur', 0, 40),
    efek.arah && efek.arah !== 'penuh' && pilihan(t('Blur covers'), { false: t('Whole photo'), true: t('Shaded part') }, Boolean(efek.isBlurIkutArah), b => setel({ isBlurIkutArah: b === 'true' })),
    geseran(t('Brightness'), 'cerah', 40, 160),
    ruas(t('Photo color'), { false: t('Original color'), true: t('Black and white') }, Boolean(efek.isHitamPutih), b => setel({ isHitamPutih: b === 'true' })),
    tombol(t('Use this effect on every photo'), () => { ubah(() => karosel.slide.flatMap(semuaBlok).filter(b => b.jenis === 'gambar').forEach(b => setelGaya(b, { efek: salin(blok.efek), isEfekSendiri: true }))); pesan(t('Effect applied to every photo in this design.')); }),
  ];
}
const BATAS_HURUF_PX = [8, 1000];
const BATAS_GESER_PX = [-320, 320];
const BATAS_CELAH_PX = [0, 268];
const BATAS_TINGGI_GARIS_PX = [1, 400];
const TEPI_AWAL = { tebal: 6, warna: 'aksen' };
const SIFAT_TEKS_ELEMEN = ['peran', 'fontSendiri', 'baris', 'tebal', 'miring', 'kapital', 'ukuran', 'jarakHuruf', 'indentasi', 'jarakParagraf'];
const SIFAT_UKURAN_ELEMEN = ['lebar', 'px', 'tinggiMin', 'tegakIsi', 'jarakBawah'];
const RUAS_TEGAK_ISI = { awal: ['align-start-horizontal', t('Top')], tengah: ['align-center-horizontal', t('Middle')], akhir: ['align-end-horizontal', t('Bottom')] };
// Sizes on the slide's own canvas, read from the drawn element.
function ukurBlok(id) {
  const elemen = document.querySelector(`#panggung [data-blok="${id}"]`);
  return elemen ? { lebar: elemen.offsetWidth, tinggi: elemen.offsetHeight, lebarWadah: elemen.parentElement.clientWidth } : { lebar: 0, tinggi: 0, lebarWadah: 0 };
}

function panelElemen(blok) {
  const setel = isi => ubah(() => setelGaya(blok, isi));
  const pasang = isi => setelGaya(blok, isi);
  const slide = slideAktif();
  const brand = brandAktif();
  const { gaya } = slide;
  const { daftarId } = letak(slide, blok.id);
  const zona = zonaDari(slide, blok.id);
  const rataKolom = isDalamKolom(daftarId) && letak(slide, daftarId.split('.')[0]).isi.rataKolom?.[daftarId.split('.')[1]];
  const rata = cerminRata(rataDipakai(blok, rataKolom || zona.rataSendiri, gaya), slide.balik);
  const isTeks = blok.jenis === 'teks';
  const isDataBaris = Object.hasOwn(FIELD_ELEMEN, blok.jenis);
  const isBerteks = isTeks || isDataBaris || ['tombol', 'daftar', 'grafik'].includes(blok.jenis);
  const tebal = isTeks && isTebalBlok(blok);
  const isFotoZona = blok.jenis === 'gambar' && Boolean(zona.foto);
  const latar = latarBlok(slide, blok.id);
  const kunci = nama => `${nama}-${blok.id}`;
  const terukur = ukurBlok(blok.id);
  const bidang = (tanda, nama, angka, atribut, sifat) => bidangGeser(tanda, nama, angka, atribut, kunci(nama), sifat);
  const semuaSifat = { kolom: ['lebarKolom'], daftar: ['tegakNomor'] }[blok.jenis] || [];
  // A section knows which properties it owns, so its reset and "Reset all styling" agree.
  const resetSifat = (judul, daftarSifat) => {
    semuaSifat.push(...daftarSifat);
    return tombolReset(t('Reset {0}', judul.toLowerCase()), () => isGayaBeda(blok, daftarSifat), () => ubah(() => resetGaya(blok, daftarSifat)));
  };
  const bagianSifat = (judul, daftarSifat, ...isi) => bagian(judul, resetSifat(judul, daftarSifat), ...isi);
  const tambahanSifat = (judul, daftarSifat, isAda, tambah, hapus, ...isi) => tambahan({ judul, isAda, tambah: () => setel(tambah), hapus: () => setel(hapus), reset: resetSifat(judul, daftarSifat) }, ...isi);

  // Position
  const posisi = fieldPosisi(blok);
  const perataan = !['garis', 'ruang', 'kolom', 'grafik', 'linimasa', 'kalender', 'daftar'].includes(blok.jenis) && ruas(t('Alignment'), RUAS_RATA, rata, r => { const asal = cerminRata(r, slide.balik); setel({ rataSendiri: blok.rataSendiri === asal ? null : asal }); }, { asal: t('the slide'), isWarisan: !blok.rataSendiri });
  const sifatPosisi = ['rataSendiri', 'posisi', 'putar'];
  semuaSifat.push(...sifatPosisi);
  const bagianPosisi = bagian(t('Position'), tombolReset(t('Reset position'), () => isGayaBeda(blok, sifatPosisi) || posisi.isBeda(), () => ubah(() => { posisi.reset(); resetGaya(blok, sifatPosisi); })),
    perataan,
    posisi.petak,
    h('div', { class: 'dua-kolom' },
      bidang('move-vertical', t('Nudge up or down'), (blok.posisi || 0) * SATUAN.posisiPx, { batas: BATAS_GESER_PX, petunjuk: t('Moves only this element up or down, in px') }, px => pasang({ posisi: (px || 0) / SATUAN.posisiPx })),
      bidang('triangle-right', t('Rotation'), (blok.putar || 0) * tandaPutar(slide.balik), { batas: BATAS_PUTAR_DERAJAT, petunjuk: t('Rotation in degrees') }, derajat => pasang({ putar: (derajat || 0) * tandaPutar(slide.balik) }))));

  // Size
  const lebarTampil = blok.lebar && terukur.lebarWadah ? Math.round(blok.lebar / 100 * terukur.lebarWadah) : terukur.lebar;
  // Stored as a share of the area or column, so the element keeps fitting when that changes.
  const bidangLebar = !blok.bulat && bidang('W', t('Width'), lebarTampil, { batas: [1, terukur.lebarWadah || 1], petunjuk: t('Width in px on the slide, kept as a share of its area') },
    px => pasang({ lebar: px && terukur.lebarWadah ? Math.round(px / terukur.lebarWadah * 10000) / 100 : undefined }));
  const rasio = rasioTinggiBlok(isDataBaris ? 'gambar' : blok.jenis, karosel.setup);
  const isBertinggiMin = JENIS_BERTINGGI_MIN.includes(blok.jenis);
  const bidangTinggi = () => {
    if (isBertinggiMin) return bidang('H', t('Height'), blok.tinggiMin ?? '', { batas: BATAS_TINGGI_MIN_PX, kosong: t('Auto'), petunjuk: t('Minimum height in px. Empty follows the content, so text is never cut'), sesudah: segarkan }, px => pasang({ tinggiMin: px }));
    if (['gambar', 'grafik', 'ruang'].includes(blok.jenis)) return bidang('H', t('Height'), tinggiEfektif(blok, karosel.setup), { batas: BATAS_TINGGI_PX[blok.jenis], petunjuk: t('Height in px on the slide') }, px => pasang({ px: px && px / rasio, ukuran: 0 }));
    if (isDataBaris) return bidang('H', t('Height'), Math.round((blok.px || terukur.tinggi / rasio) * rasio), { batas: BATAS_TINGGI_PX[blok.jenis], petunjuk: t('Smallest height in px. Rows stretch to fill it') }, px => pasang({ px: px && px / rasio }));
    if (blok.jenis === 'garis') return bidang('H', t('Thickness'), blok.px || terukur.tinggi, { batas: BATAS_TINGGI_GARIS_PX }, px => pasang({ px }));
    // Icons and logos are sized by their height.
    return bidang('H', t('Height'), Math.round(pxDasarBlok(blok, gaya, brand) * naikanBlok(blok)), { batas: BATAS_HURUF_PX }, px => pasang({ px, ukuran: 0 }));
  };
  // The redraw waits for `change`, so the slider being dragged isn't replaced under the pointer.
  const geseranUkuranIcon = () => h('label', { class: 'geseran-nilai' }, h('span', {}, t('Icon size')),
    h('input', { type: 'range', min: BATAS_HURUF_PX[0], max: MAKS_GESERAN_ICON_PX, value: Math.round(pxDasarBlok(blok, gaya, brand) * naikanBlok(blok)), oninput: e => { catat(kunci('ukuran-icon')); pasang({ px: Number(e.target.value), ukuran: 0 }); segarkanSlide(); }, onchange: () => segarkan() }));
  const bagianUkuran = !isFotoZona && bagianSifat(t('Size'), SIFAT_UKURAN_ELEMEN,
    h('div', { class: 'dua-kolom' }, bidangLebar, bidangTinggi()),
    blok.jenis === 'icon' && geseranUkuranIcon(),
    isBertinggiMin && blok.tinggiMin && ruas(t('Content inside the height'), RUAS_TEGAK_ISI, cerminTegak(blok.tegakIsi || 'awal', slide.balik), t => setel({ tegakIsi: cerminTegak(t, slide.balik) })),
    h('div', { class: 'dua-kolom' }, bidang('move-down', t('Space below'), Math.round(Math.max(0, JARAK_BAWAH_PX + (blok.jarakBawah || 0) * SATUAN.jarakPx)), { batas: BATAS_CELAH_PX, petunjuk: t('Space below, in px. It pushes what is under it') }, px => pasang({ jarakBawah: ((px ?? JARAK_BAWAH_PX) - JARAK_BAWAH_PX) / SATUAN.jarakPx }))));

  // Text
  const dasarPx = isBerteks && pxDasarBlok(blok, gaya, brand);
  const barisDasar = tinggiBarisDasar(blok, brand);
  const jarakHuruf = jarakHurufDipakai(blok, gaya, brand) ?? JARAK_HURUF_AWAL[peranBlok(blok)] ?? 0;
  const isOpsiAda = opsiParagraf.has(blok.id) || blok.indentasi || blok.jarakParagraf;
  const bagianTeks = isBerteks && bagianSifat(t('Text'), SIFAT_TEKS_ELEMEN,
    h('div', { class: isTeks ? 'dua-kolom' : 'tumpuk' },
      isTeks && pilihanTurun('', namaPeran, blok.peran, peran => setel({ peran, px: undefined }), t('Text role')),
      pilihanTurun('', { ikut: t('Brand font'), ...petaNama(semuaFont()) }, blok.fontSendiri || 'ikut', f => setel({ fontSendiri: f === 'ikut' ? null : f }), t('Font'))),
    h('div', { class: 'dua-kolom' },
      dasarPx && bidang('a-large-small', t('Font size'), Math.round(dasarPx * naikanBlok(blok)), { batas: BATAS_HURUF_PX, petunjuk: t('Font size in px. Text that doesn’t fit is shrunk on the slide') }, px => pasang({ ukuran: px ? (px / dasarPx - 1) / SATUAN.ukuran : 0 })),
      blok.jenis !== 'grafik' && !isDataBaris && bidang('rows-2', t('Line height'), Math.round((barisDasar + (blok.baris || 0) * SATUAN.baris) * 100) / 100, { batas: BATAS_TINGGI_BARIS, langkah: 0.05 }, x => pasang({ baris: x === undefined ? 0 : (x - barisDasar) / SATUAN.baris })),
      bidang('letter-spacing', t('Letter spacing'), jarakHuruf, { batas: BATAS_JARAK_HURUF, langkah: 0.5, petunjuk: t('Letter spacing, % of the font size. The element beats the slide, the slide beats the brand. Empty follows them') }, x => pasang({ jarakHuruf: x })),
      isTeks && h('div', { class: 'ruas' },
        tombolIcon('letter-b', tebal ? t('Bold. Click for regular') : t('Make bold'), () => setel({ tebal: !tebal }), { 'aria-pressed': String(tebal) }),
        tombolIcon('italic', t('Italic'), () => setel({ miring: !blok.miring }), { 'aria-pressed': String(Boolean(blok.miring)) }),
        tombolIcon('case-upper', t('Uppercase'), () => setel({ kapital: !blok.kapital }), { 'aria-pressed': String(Boolean(blok.kapital)) }))),
    catatanAutoFit(blok),
    isTeks && tombol([gambarIcon(isOpsiAda ? 'chevron-down' : 'chevron-right'), t('More')], () => { if (!opsiParagraf.delete(blok.id)) opsiParagraf.add(blok.id); segarkan(); }, { class: 'lipatan', 'aria-expanded': String(Boolean(isOpsiAda)), disabled: Boolean(blok.indentasi || blok.jarakParagraf) }),
    isTeks && isOpsiAda && h('div', { class: 'dua-kolom' },
      tombol([gambarIcon('list-indent-increase'), t('Indent')], () => setel({ indentasi: !blok.indentasi }), { class: 'berikon', 'aria-pressed': String(Boolean(blok.indentasi)), title: t('Indent the first line') }),
      bidang('pilcrow', t('Paragraph space'), blok.jarakParagraf || 0, { batas: BATAS_JARAK_PARAGRAF, langkah: 0.25, petunjuk: t('Space between paragraphs') }, n => pasang({ jarakParagraf: n || 0 }))));

  // Appearance and add-ons
  const isFotoBersudut = blok.jenis === 'gambar' && !blok.bulat && !isFotoZona;
  const bagianSudut = (isFotoBersudut || blok.jenis === 'tombol') && bagianSifat(t('Appearance'), ['sudut', ...(blok.jenis === 'tombol' ? ['model'] : [])],
    blok.jenis === 'tombol' && ruas(t('Button style'), { penuh: t('Filled'), garis: t('Outline') }, blok.model || 'penuh', model => setel({ model })),
    bidangSudut(kunci('sudut'), blok.sudut, SUDUT_BAWAAN_PX, slide.balik, sudut => pasang({ sudut })));
  const bagianWarna = ['teks', 'icon', 'garis'].includes(blok.jenis) && bagianSifat(t('Color'), ['warna'], papanWarna(blok.warna, warna => setel({ warna }), latar));
  const tepiDipakai = blok.tepi || (blok.bulat ? TEPI_BULAT : null);
  const bagianKotak = isTeks && tambahanSifat(t('Background box'), ['kotak', 'ekor', 'isianKotak', 'sudut', 'tepi'], Boolean(blok.kotak), { kotak: 'netral' }, { kotak: null, ekor: null },
    pilihanTurun(t('Color'), tPeta(SEMUA_LATAR), blok.kotak, kotak => setel({ kotak })),
    bidang('P', t('Padding'), blok.isianKotak ?? '', { batas: BATAS_ISIAN_KOTAK_PX, kosong: '28 36', petunjuk: t('Space inside the box, in px') }, px => pasang({ isianKotak: px })),
    bidangSudut(kunci('sudut'), blok.sudut, SUDUT_BAWAAN_PX, slide.balik, sudut => pasang({ sudut })),
    tambahan({ judul: t('Box border'), isAda: Boolean(blok.tepi?.tebal), tambah: () => setel({ tepi: { ...TEPI_AWAL } }), hapus: () => setel({ tepi: null }) },
      bidangTepi(kunci('tepi'), blok.tepi, latar, tepi => pasang({ tepi }))),
    tambahan({ judul: t('Bubble tail'), isAda: Boolean(blok.ekor), tambah: () => setel({ ekor: cerminPosisi('bawah-kiri', slide.balik) }), hapus: () => setel({ ekor: null }) },
      blok.ekor && pilihanTurun(t('Points'), tPeta(POSISI), cerminPosisi(blok.ekor, slide.balik), ekor => setel({ ekor: cerminPosisi(ekor, slide.balik) }))));
  const bagianTepi = blok.jenis === 'gambar' && !isFotoZona && tambahanSifat(t('Border'), ['tepi'], Boolean(tepiDipakai?.tebal), { tepi: { ...TEPI_AWAL } }, { tepi: blok.bulat ? { tebal: 0 } : null },
    bidangTepi(kunci('tepi'), tepiDipakai, latar, tepi => pasang({ tepi })));
  const bagianEfek = blok.jenis === 'gambar' && tambahanSifat(t('Photo effect'), ['efek', 'isEfekSendiri'], isAdaEfek(blok), { efek: salin(EFEK_SIAP.gelapBawah[1]), isEfekSendiri: true }, { efek: {}, isEfekSendiri: true },
    isAdaEfek(blok) && fieldEfek(blok));

  const susunan = [
    h('div', { class: 'kepala-panel' },
      gambarIcon(ICON_JENIS[blok.jenis]), h('h2', {}, namaBlok(blok)),
      tombolIcon(blok.sembunyi ? 'eye-off' : 'eye', blok.sembunyi ? t('Show again') : t('Hide'), () => setel({ sembunyi: !blok.sembunyi }), { 'aria-pressed': String(Boolean(blok.sembunyi)) }),
      tombolIcon('copy', t('Duplicate'), () => gandaBlok(blok.id)),
      tombolIcon('trash', t('Delete element'), () => hapusBlok(blok.id))),
    h('div', { 'data-field': blok.id }, bagian(t('Content'), null, fieldBlok(blok))),
    blok.jenis === 'gambar' && bagianSifat(t('Photo'), ['bulat', 'fokusX', 'fokusY', 'cermin'],
      h('div', { class: 'dua-kolom' },
        ruas(t('Photo shape'), { false: t('Rectangle'), true: t('Circle') }, Boolean(blok.bulat), b => setel({ bulat: b === 'true' })),
        tombol([gambarIcon('arrow-left-right'), t('Mirror')], () => setel({ cermin: !blok.cermin }), { class: 'berikon', title: t('Mirror photo'), 'aria-pressed': String(Boolean(blok.cermin)) })),
      blok.gambar && berjudul(t('Visible part of the photo'), ['fokusX', 'fokusY'].map(sifat => h('label', { class: 'geseran-nilai' }, h('span', {}, sifat === 'fokusX' ? t('Left to right') : t('Top to bottom')),
        h('input', { type: 'range', min: 0, max: 100, value: blok[sifat] ?? NILAI_BAWAAN[sifat], oninput: e => { catat(kunci(sifat)); pasang({ [sifat]: Number(e.target.value) }); segarkanSlide(); } }))))),
    bagianPosisi, bagianUkuran, bagianTeks, bagianSudut, bagianWarna, bagianKotak, bagianTepi, bagianEfek,
    blok.jenis === 'logo' && bagianSifat(t('Logo'), ['logo'], pilihanTurun(t('Logo'), pilihanLogo(false), blok.logo || karosel.setup.logo, logo => setel({ logo }))),
  ];
  const isAdaBeda = () => isGayaBeda(blok, semuaSifat) || isGayaBeda(zona, ['tegakSendiri', 'rataSendiri']) || Boolean(blok.kolom?.some((_, i) => isKolomBeda(blok, i)));
  const semua = tombolReset(t('Reset all styling'), isAdaBeda, () => ubah(() => {
    posisi.reset();
    resetGaya(blok, semuaSifat);
  }));
  semua.className = 'reset reset-semua';
  semua.append(t('Reset all styling'));
  return [susunan, semua];
}

// ---- Slide ----
function pilihanLogo(isAdaIkut) {
  return { ...(isAdaIkut && { ikut: t('Same as Setup') }), polos: t('Brand name'), nama: t('Brand name with dot'), inisial: t('Initial'), ...petaNama(brandAktif().logo), tanpa: t('No logo') };
}
// A trial stays a trial when reset. Otherwise the reset is one undo step.
function resetGayaSlide(slide, isi) {
  if (coba) return cobaGaya(isi);
  ubah(() => Object.assign(slide.gaya, isi));
}
function panelSlide() {
  const slide = slideTampil();
  const kepala = h('div', { class: 'kepala-panel' }, h('h2', { title: t('These settings affect the whole slide. Click an element to style just that one.') }, t('Slide {0}', aktif + 1)));
  if (!slide.layout) return [kepala, h('div', { class: 'bagian' }, petunjuk(t('Pick a layout first, then style it here.')))];
  const { gaya } = slide;
  const zonaUtama = slide.zona.find(z => !z.foto) || slide.zona[0];
  const tegak = cerminTegak(gaya.tegak || zonaUtama.tegak || 'awal', slide.balik);
  const lebar = lebarGaleri(LEBAR_GALERI_KECIL);
  const resetGayaBagian = (judul, sifat) => tombolReset(t('Reset {0}', judul.toLowerCase()), () => sifat.some(s => (gaya[s] ?? GAYA_AWAL[s]) !== GAYA_AWAL[s]), () => resetGayaSlide(slide, Object.fromEntries(sifat.map(s => [s, GAYA_AWAL[s]]))));
  const bagianGaya = (judul, sifat, ...isi) => bagian(judul, resetGayaBagian(judul, sifat), ...isi);
  const galeri = (opsi, terpakai, gayaDari, pilih) => h('div', { class: 'galeri' }, Object.entries(opsi).map(([id, nama]) =>
    tombol([gambarNanti(() => ({ ...slide, gaya: { ...gaya, ...gayaDari(id) } }), 'contoh', lebar), nama], () => pilih(id), { 'aria-pressed': String(terpakai === id) })));
  // Typed values change the slide, or the trial, without redrawing the panel.
  const pasangGaya = isi => Object.assign(slideTampil().gaya, isi);
  return [
    kepala,
    bagianGaya(t('Color'), ['latar'], galeri(tPeta(SEMUA_LATAR), gaya.latar || slide.latarLayout, latar => ({ latar }), latar => cobaGaya({ latar }))),
    tambahan({ judul: t('Background gradient'), isAda: Boolean(gaya.gradasi), tambah: () => resetGayaSlide(slide, { gradasi: 'turun' }), hapus: () => resetGayaSlide(slide, { gradasi: null }) },
      gaya.gradasi && galeri(Object.fromEntries(Object.entries(GRADASI_LATAR).map(([id, [nama]]) => [id, t(nama)])), gaya.gradasi, gradasi => ({ gradasi }), gradasi => cobaGaya({ gradasi }))),
    bagianGaya(t('Position'), ['tegak', 'rata'], petakRata(t('All content'), { tegak, rata: cerminRata(rataDipakai({ rata: zonaUtama.blok[0]?.rata }, null, gaya), slide.balik), isWarisan: !gaya.tegak && !gaya.rata },
      (t, r) => cobaGaya({ tegak: cerminTegak(t, slide.balik), rata: cerminRata(r, slide.balik) }), t => cobaGaya({ tegak: cerminTegak(t, slide.balik) }))),
    bagianGaya(t('Text'), ['rata', 'jarak', 'jarakHuruf'],
      ruas(t('Alignment'), { bawaan: t('Layout'), ...RUAS_RATA }, cerminRata(gaya.rata, slide.balik) || 'bawaan', r => cobaGaya({ rata: r === 'bawaan' ? null : cerminRata(r, slide.balik) })),
      berjudul(t('Title and text contrast'), ruas(t('Title and text contrast'), { tenang: t('Calm'), pas: t('Normal'), berani: t('Bold') }, gaya.jarak, jarak => cobaGaya({ jarak }))),
      h('div', { class: 'dua-kolom' }, bidangGeser('letter-spacing', t('Letter spacing on this slide'), gaya.jarakHuruf ?? '', { batas: BATAS_JARAK_HURUF, langkah: 0.5, kosong: t('Brand'), petunjuk: t('Letter spacing for every element on this slide, % of the font size. An element’s own value beats it') }, `huruf-${slide.id}`, x => pasangGaya({ jarakHuruf: x ?? null })))),
    bagianGaya(t('Spacing'), ['spasi'], ruas(t('Space between elements'), { rapat: t('Tight'), pas: t('Normal'), longgar: t('Loose') }, gaya.spasi, spasi => cobaGaya({ spasi }))),
    bagianGaya(t('Auto-fit'), ['pasOtomatis'], ruas(t('Shrink content that does not fit'), { true: t('On'), false: t('Off') }, gaya.pasOtomatis !== false, x => cobaGaya({ pasOtomatis: x === 'true' }))),
    !coba && tambahan({ judul: t('Flip'), isAda: Boolean(slide.balik), tambah: () => balikSlide(aktif, 'datar'), hapus: () => ubah(() => { delete slide.balik; }) }, tombolBalik(slide)),
    !coba && bagianPenandaSlide(slide),
    !coba && slide.simpanan.length > 0 && bagian(t('Kept aside'), null, slide.simpanan.map((b, i) => h('div', { class: 'simpanan' },
      h('p', {}, cuplikan(b) || namaBlok(b)),
      h('div', { class: 'dua-kolom' }, tombol(t('Place on slide'), () => ubah(() => { slide.simpanan.splice(i, 1); slide.zona.findLast(z => !z.foto || slide.zona.length === 1)?.blok.push(b); terpilih = b.id; })), tombol(t('Discard'), () => ubah(() => slide.simpanan.splice(i, 1))))))),
  ];
}

// ---- Setup ----
function setelPosisi(yangDigeser, lainnya, posisi) {
  const { setup } = karosel;
  // Two markers in the same corner would overlap, so they swap places.
  if (setup[lainnya] === posisi) setup[lainnya] = setup[yangDigeser];
  setup[yangDigeser] = posisi;
}
// A small picture of the slide: six spots, the chosen one filled.
const petakPosisi = (judul, terpakai, pilih) => h('div', { class: 'petak petak-posisi', role: 'group', 'aria-label': judul, title: `${judul}: ${t(POSISI[terpakai])}` },
  Object.entries(POSISI).map(([id, nama]) => tombol(h('i'), () => pilih(id), { 'aria-pressed': String(id === terpakai), 'aria-label': t(nama), title: t(nama) })));
const SISI_MARGIN = { atas: 'T', kanan: 'R', bawah: 'B', kiri: 'L' };
const NAMA_SISI_MARGIN = { atas: t('Top'), kanan: t('Right'), bawah: t('Bottom'), kiri: t('Left') };
const TEMPLATE_MARGIN = { rapat: [t('Tight'), 0.6], pas: [t('Normal'), 1], lega: [t('Roomy'), 1.25] };
function fieldMargin(setup) {
  const awal = marginAwal(setup);
  const setel = sisi => { setup.margin = { ...setup.margin, [setup.ukuran]: sisi }; };
  const template = Object.fromEntries(Object.entries(TEMPLATE_MARGIN).map(([id, [nama, kali]]) => [id, { nama, sisi: Object.fromEntries(Object.entries(awal).map(([sisi, px]) => [sisi, Math.round(px * kali)])) }]));
  template.sama = { nama: t('Equal'), sisi: Object.fromEntries(Object.keys(awal).map(sisi => [sisi, MARGIN_SAMPING_PX])) };
  for (const m of pustaka.margin) template[m.id] = m;
  const pilihanTemplate = h('div', { class: 'tumpuk' });
  const gambarTemplate = () => {
    const terpakai = marginDipakai(setup);
    const cocok = Object.keys(template).find(id => Object.keys(awal).every(sisi => template[id].sisi[sisi] === terpakai[sisi])) || 'custom';
    const presetSendiri = pustaka.margin.find(m => m.id === cocok);
    pilihanTemplate.replaceChildren(...[
      pilihanTurun(t('Preset'), { ...Object.fromEntries(Object.entries(template).map(([id, { nama }]) => [id, nama])), ...(cocok === 'custom' && { custom: t('Custom') }) }, cocok,
        id => id !== 'custom' && ubah(() => setel(id === 'pas' ? undefined : { ...template[id].sisi }))),
      cocok === 'custom' && tombol([gambarIcon('bookmark-plus'), t('Save as margin preset')], () => tanyaNama(t('Save margin preset'), t('Preset name'), t('My margins'), nama => ubah(() => pustaka.margin.push({ id: idBaru(), nama, sisi: marginDipakai(setup) }))), { class: 'berikon' }),
      presetSendiri && tombol([gambarIcon('trash'), t('Delete preset {0}', presetSendiri.nama)], () => ubah(() => { pustaka.margin = pustaka.margin.filter(m => m.id !== cocok); }), { class: 'berikon' }),
    ].filter(Boolean));
  };
  gambarTemplate();
  const isBeda = () => Object.entries(marginAwal(setup)).some(([sisi, px]) => marginDipakai(setup)[sisi] !== px);
  const bagianMargin = bagian(t('Margins'), tombolReset(t('Reset margins'), isBeda, () => ubah(() => setel(undefined))),
    pilihanTemplate,
    h('div', { class: 'dua-kolom' }, Object.entries(SISI_MARGIN).map(([sisi, tanda]) => bidangGeser(tanda, t('{0} margin', NAMA_SISI_MARGIN[sisi]), marginDipakai(setup)[sisi], { batas: BATAS_MARGIN_PX, langkah: 4 }, `margin-${sisi}`,
      px => { setel({ ...marginDipakai(setup), [sisi]: Math.round(px || 0) }); gambarTemplate(); }))));
  bagianMargin.title = t('Distance from the slide edge to the outermost content, logo or number for this slide size. The dashed line on the slide shows it.');
  return bagianMargin;
}

// What Setup changes. Compared with the last save to know whether there is anything to save.
const potretSetup = () => JSON.stringify([karosel.setup, pustaka.brand, pustaka.font, pustaka.margin]);
let setupTersimpan = '';
// How things were when Setup opened, which is where its brand resets go back to.
let brandSaatSetup = null, brandSetupAwal = null;
function bukaSetup() {
  setupTersimpan = potretSetup();
  brandSaatSetup = new Map(salin(pustaka.brand).map(b => [b.id, b]));
  brandSetupAwal = karosel.setup.brand;
  layarSetup = 'setup';
  coba = sisipan = null;
  isSisiKanan = isPanelTerbuka = true;
  segarkan();
}
function tutupSetup() { layarSetup = null; isSisiKanan = isPanelTerbuka = false; segarkan(); }
async function simpanSetup() { setupTersimpan = potretSetup(); segarkanAtas(); await simpanSekarang(); pesan(t('Setup saved.')); }
function bukaEditBrand(id) {
  const brand = pustaka.brand.find(b => b.id === id);
  if (!brandSaatSetup.has(id)) brandSaatSetup.set(id, salin(brand));
  layarSetup = 'brand';
}

const buatBrand = () => ubah(() => { const baru = { ...salin(brandAktif()), id: idBaru(), nama: namaBrandUnik(t('New brand')), logo: [] }; pustaka.brand.push(baru); pasangBrand(baru.id); bukaEditBrand(baru.id); });
const bukaMenuBrand = (pemicu, brand) => bukaMenu(pemicu, [
  [t('Edit'), () => ubah(() => { pasangBrand(brand.id); bukaEditBrand(brand.id); })],
  [t('Export style'), () => eksporGaya(brand)],
  [], [t('Delete'), () => hapusBrand(brand), { disabled: pustaka.brand.length === 1, title: pustaka.brand.length === 1 ? t('You need at least one brand') : null }],
]);
const kepalaSetup = (judul, kembali) => h('div', { class: 'kepala-panel' },
  kembali && tombolIcon('chevron-left', t('Back to Setup'), kembali),
  h('h2', {}, judul),
  tombol(t('Save'), simpanSetup, { id: 'simpan-setup', class: 'utama', hidden: potretSetup() === setupTersimpan }),
  tombolIcon('x', t('Close setup'), tutupSetup));
// The size picker, grouped as Feed, Story and Presentation.
function pilihUkuran(setup) {
  const kelompokUkuran = Object.groupBy(Object.entries(UKURAN), ([, u]) => u.grup);
  return h('label', { class: 'bidang' }, h('span', {}, t('Size')),
    h('select', { onchange: e => ubah(() => { setup.ukuran = e.target.value; filterUkuran = 'cocok'; }) },
      Object.entries(kelompokUkuran).map(([grup, daftar]) => h('optgroup', { label: t(grup) }, daftar.map(([id, u]) => h('option', { value: id, selected: id === setup.ukuran }, `${t(u.nama)} (${u.lebar} × ${u.tinggi})`))))));
}
function panelSetup() {
  const { setup } = karosel;
  const brand = brandAktif();
  const bagianBrand = bagian(t('Brand'), tombolReset(t('Back to the brand used when Setup opened'), () => brand.id !== brandSetupAwal && pustaka.brand.some(b => b.id === brandSetupAwal), () => gantiBrand(brandSetupAwal)),
    h('div', { class: 'daftar-brand' }, pustaka.brand.map(b => h('div', { class: 'baris-brand', 'data-dipakai': String(b.id === brand.id) },
      tombol([h('span', {}, b.nama), h('span', { class: 'palet' }, Object.values(b.warna).map(w => h('i', { style: { 'background-color': w } })))], () => gantiBrand(b.id), { class: 'kartu-brand', 'aria-pressed': String(b.id === brand.id) }),
      tombolIcon('ellipsis-vertical', t('{0} menu', b.nama), e => bukaMenuBrand(e.currentTarget, b))))),
    h('div', { class: 'dua-kolom' }, tombol([gambarIcon('plus'), t('New brand')], buatBrand, { class: 'berikon' }), tombol([gambarIcon('upload'), t('Import style')], imporGaya, { class: 'berikon' })),
    tombol([gambarIcon('sparkles'), t('Create a style with AI')], bukaAiGaya, { class: 'berikon' }));
  bagianBrand.title = t('To change a brand, open its menu and choose Edit. Export style saves it as a DESIGN.md file.');
  return [
    kepalaSetup(t('Setup for all slides')),
    bagianBrand,
    bagian(t('Slide size'), tombolReset(t('Reset slide size'), () => setup.ukuran !== SETUP_AWAL.ukuran, () => ubah(() => { setup.ukuran = SETUP_AWAL.ukuran; })), pilihUkuran(setup)),
    bagian(t('Reading direction'), null, pilihanTurun('', { ltr: t('Left to right'), rtl: t('Right to left (Arabic)') }, setup.arah || 'ltr', arah => ubah(() => { if (arah === 'rtl') setup.arah = arah; else delete setup.arah; }), t('Reading direction'))),
    bagian(t('On every slide'), null, Object.keys(PENANDA).map(barisPenandaSetup)),
    fieldMargin(setup),
  ];
}

// ---- Edit a brand ----
function fieldWarna(brand) {
  return Object.entries(LATAR).map(([id, nama]) => {
    const setel = hex => { catat(`warna-${id}`); brand.warna[id] = hex; contoh.value = hex; tulisan.value = hex.toUpperCase(); segarkanSlide(); };
    const contoh = h('input', { type: 'color', value: brand.warna[id], 'aria-label': t(nama), oninput: e => setel(e.target.value) });
    const tulisan = h('input', { value: brand.warna[id].toUpperCase(), 'aria-label': t('{0} hex value', t(nama)), maxlength: 7, spellcheck: 'false', onchange: e => {
      const hex = e.target.value.trim().replace(/^#?/, '#');
      if (HEX.test(hex)) setel(hex.toLowerCase()); else e.target.value = brand.warna[id].toUpperCase();
    } });
    return h('div', { class: 'baris-warna' }, contoh, h('span', {}, t(nama)), tulisan);
  });
}
// Stores only what differs from the built-in value, so an untouched brand stays untouched.
function setelPerPeran(brand, sifat, peran, angka, bawaan) {
  const peta = { ...brand[sifat] };
  if (angka === undefined || angka === bawaan) delete peta[peran]; else peta[peran] = angka;
  if (Object.keys(peta).length) brand[sifat] = peta; else delete brand[sifat];
}
function fieldSkala(brand) {
  const bidangUkuran = {};
  const setelJudul = (judulPx, asal) => {
    brand.judulPx = judulPx;
    geseran.value = judulPx;
    for (const [peran, masukan] of Object.entries(bidangUkuran)) if (peran !== asal) masukan.value = pxPeran(peran, brand);
  };
  const [min, max] = BATAS_JUDUL_PX;
  const geseran = h('input', { type: 'range', min, max, value: pxPeran('judul', brand), 'aria-label': t('Title size'), oninput: e => { catat('skala-brand'); setelJudul(Number(e.target.value)); segarkanSlide(); } });
  const urutan = Object.keys(PERAN).sort((a, b) => PERAN[a].turun - PERAN[b].turun);
  return [geseran,
    urutan.map(peran => {
      const nama = t(PERAN[peran].nama);
      const bawaanBaris = TINGGI_BARIS[peran] || TINGGI_BARIS_ISI, bawaanHuruf = JARAK_HURUF_AWAL[peran] || 0;
      const ukuran = bidangGeser('a-large-small', t('{0} size', nama), pxPeran(peran, brand), { batas: [1, 600] }, 'skala-brand', px => setelJudul(judulDariPeran(peran, px || pxPeran(peran, brand)), peran));
      bidangUkuran[peran] = ukuran.querySelector('input');
      return h('div', { class: 'tumpuk skala-peran' }, h('small', {}, nama), h('div', { class: 'tiga-kolom' }, ukuran,
        bidangGeser('rows-2', t('{0} line height', nama), brand.tinggiBaris?.[peran] ?? bawaanBaris, { batas: BATAS_TINGGI_BARIS, langkah: 0.05 }, `baris-${peran}`, x => setelPerPeran(brand, 'tinggiBaris', peran, x, bawaanBaris)),
        bidangGeser('letter-spacing', t('{0} letter spacing', nama), brand.jarakHuruf?.[peran] ?? bawaanHuruf, { batas: BATAS_JARAK_HURUF, langkah: 0.5, petunjuk: t('{0} letter spacing, % of the font size. A slide or an element can override it', nama) }, `huruf-${peran}`, x => setelPerPeran(brand, 'jarakHuruf', peran, x, bawaanHuruf))));
    }),
    petunjuk(t('Changing a size moves the whole scale. Line height and letter spacing are per role.'))];
}
function panelBrand() {
  const brand = brandAktif();
  const awal = brandSaatSetup.get(brand.id);
  const bagianBrand = (judul, sifat, ...isi) => bagian(judul, awal && tombolReset(t('Reset {0} to how it was when Setup opened', judul.toLowerCase()),
    () => JSON.stringify(brand[sifat]) !== JSON.stringify(awal[sifat]), () => ubah(() => { brand[sifat] = salin(awal[sifat]); })), ...isi);
  return [
    kepalaSetup(t('Edit brand'), () => { layarSetup = 'setup'; segarkan(); }),
    bagianBrand(t('Name'), 'nama', h('input', { value: brand.nama, 'aria-label': t('Brand name'), maxlength: 40, oninput: e => { if (!e.target.value.trim()) return; catat('nama-brand'); brand.nama = e.target.value; segarkanSlide(); } })),
    bagianBrand(t('Colors'), 'warna', fieldWarna(brand)),
    bagianBrand(t('Logos'), 'logo',
      brand.logo.map(l => h('div', { class: 'tumpuk kartu-logo' }, h('div', { class: 'baris berkas-brand' },
        h('img', { src: alamatBerkas(l.berkas), alt: '' }),
        h('input', { value: l.nama, 'aria-label': t('Logo name'), maxlength: 40, onchange: e => ubah(() => { l.nama = e.target.value.trim() || l.nama; }) }),
        tombolIcon('trash', t('Delete logo {0}', l.nama), () => hapusLogo(brand, l.id))),
        pilihanTurun(t('On dark slides'), { otomatis: l.isSatuWarna ? t('Turn white automatically') : t('Keep this logo'), ...petaNama(brand.logo.filter(x => x.id !== l.id)) }, l.pasangan || 'otomatis', p => ubah(() => { l.pasangan = p === 'otomatis' ? null : p; })))),
      tombol([gambarIcon('upload'), t('Add logo images')], () => unggahLogo(brand), { class: 'berikon' })),
    bagianBrand(t('Fonts'), 'font',
      Object.entries({ judul: t('Title'), isi: t('Body'), label: t('Label') }).map(([bagianFont, nama]) => pilihanTurun(nama, petaNama(semuaFont()), cariFont(brand.font[bagianFont]).id, f => ubah(() => { brand.font[bagianFont] = f; }))),
      Object.entries({ arabJudul: t('Arabic title'), arabIsi: t('Arabic body') }).map(([bagianFont, nama]) => pilihanTurun(nama, petaNama(semuaFont()), cariFont(brand.font[bagianFont] || FONT_ARAB_AWAL).id, f => ubah(() => { brand.font[bagianFont] = f; }))),
      tombol([gambarIcon('upload'), t('Upload fonts')], unggahFont, { class: 'berikon' }),
      pustaka.font.map(f => h('div', { class: 'baris berkas-brand' }, h('span', { style: { 'font-family': keluargaFont(f) } }, f.nama), tombolIcon('trash', t('Delete font {0}', f.nama), () => ubah(() => { pustaka.font = pustaka.font.filter(x => x.id !== f.id); }), { disabled: pustaka.brand.some(b => Object.values(b.font).includes(f.id)), title: t('A font used by a brand can’t be deleted') })))),
    bagian(t('Text sizes'), tombolReset(t('Reset text sizes'), () => pxPeran('judul', brand) !== JUDUL_PX_AWAL || Boolean(brand.jarakHuruf || brand.tinggiBaris), () => ubah(() => { delete brand.judulPx; delete brand.jarakHuruf; delete brand.tinggiBaris; })), fieldSkala(brand)),
  ];
}

function pasangBrand(id) {
  const { setup } = karosel;
  setup.brand = id;
  const isLogoAda = logo => ['polos', 'nama', 'inisial', 'tanpa'].includes(logo) || brandAktif().logo.some(l => l.id === logo);
  if (!isLogoAda(setup.logo)) setup.logo = brandAktif().logo[0]?.id || 'polos';
  if (setup.logoLama && !isLogoAda(setup.logoLama)) delete setup.logoLama;
}
async function eksporGaya(brand) {
  const alamatLogo = {};
  for (const l of brand.logo) if (berkas.has(l.berkas)) alamatLogo[l.id] = await keDataUrl(berkas.get(l.berkas).blob);
  unduh(new Blob([tulisDesignMd(brand, karosel.setup, alamatLogo)], { type: 'text/markdown' }), `${namaBerkas(brand.nama)}.design.md`);
  const fontUnggahan = [...new Set(Object.values(brand.font))].map(id => pustaka.font.find(f => f.id === id)?.nama).filter(Boolean);
  pesan(fontUnggahan.length ? t('Style exported. Font files aren’t included, so share these separately: {0}.', fontUnggahan.join(', ')) : t('Style exported to your Downloads folder.'));
}
function namaBrandUnik(nama) {
  let unik = nama;
  for (let n = 2; pustaka.brand.some(b => b.nama === unik); n++) unik = `${nama} ${n}`;
  return unik;
}
// Shared by Import style and a pasted AI answer.
async function terapkanGaya(isiDesignMd) {
  const gaya = bacaDesignMd(isiDesignMd);
  const logo = [];
  for (const { nama, alamat, pasangan } of gaya.logo) logo.push({ id: idBaru(), nama, pasangan, berkas: await tambahBerkas(await siapkanFoto(await (await fetch(alamat)).blob())) });
  for (const l of logo) l.pasangan = logo.find(x => x !== l && x.nama === l.pasangan)?.id || null;
  await lengkapiLogo([{ logo }]);
  const [dasar] = BRAND_AWAL;
  const font = { ...dasar.font };
  const fontHilang = new Set();
  for (const [bagian, nama] of Object.entries(gaya.font)) {
    const ada = semuaFont().find(f => f.nama.toLowerCase() === nama.toLowerCase());
    if (ada) font[bagian] = ada.id; else fontHilang.add(nama);
  }
  const brand = { id: idBaru(), nama: namaBrandUnik(gaya.nama), font, logo, warna: { ...dasar.warna, ...gaya.warna }, ...(gaya.judulPx && { judulPx: gaya.judulPx }), ...(gaya.jarakHuruf && { jarakHuruf: gaya.jarakHuruf }), ...(gaya.tinggiBaris && { tinggiBaris: gaya.tinggiBaris }) };
  ubah(() => {
    pustaka.brand.push(brand);
    Object.assign(karosel.setup, gaya.setup);
    const logoFile = logo.find(l => l.nama === gaya.namaLogo);
    if (logoFile) karosel.setup.logo = logoFile.id;
    pasangBrand(brand.id);
  });
  pesan(fontHilang.size ? t('{0} imported. Upload {1} from the brand’s menu under Edit, then pick it. {2} is used for now.', brand.nama, [...fontHilang].join(t(' and ')), semuaFont()[0].nama) : t('{0} imported and applied.', brand.nama));
}
const imporGaya = () => pilihFile('.md,text/markdown', false, async ([file]) => terapkanGaya(await file.text()));
const gantiBrand = id => ubah(() => pasangBrand(id));
function hapusBrand(brand) {
  ubah(() => { pustaka.brand = pustaka.brand.filter(b => b.id !== brand.id); pasangBrand(pustaka.brand[0].id); });
  pesan(t('{0} deleted. By mistake? Click undo.', brand.nama));
}
function hapusLogo(brand, id) {
  ubah(() => {
    brand.logo = brand.logo.filter(l => l.id !== id);
    if (karosel.setup.logo === id) karosel.setup.logo = 'polos';
    if (karosel.setup.logoLama === id) delete karosel.setup.logoLama;
    karosel.slide.forEach(s => { if (s.logo === id) s.logo = null; });
  });
  pesan(t('Logo deleted. By mistake? Click undo.'));
}
const unggahLogo = brand => pilihFile('image/*', true, async daftarFile => {
  const logoBaru = [];
  for (const file of daftarFile) logoBaru.push({ id: idBaru(), nama: file.name.replace(/\.[^.]+$/, ''), berkas: await tambahBerkas(await siapkanFoto(file)) });
  await lengkapiLogo([{ logo: logoBaru }]);
  // The new image is used where a logo shows. A design without one only remembers it.
  ubah(() => { brand.logo.push(...logoBaru); if (brand.id === karosel.setup.brand) karosel.setup[karosel.setup.logo === 'tanpa' ? 'logoLama' : 'logo'] = logoBaru[0].id; });
});
const unggahFont = () => pilihFile('.ttf,.otf,.woff,.woff2', true, async daftarFile => {
  const terbaca = [];
  for (const file of daftarFile) terbaca.push(await siapkanFont(file));
  ubah(() => {
    for (const { keluarga, ragam } of terbaca) {
      let font = pustaka.font.find(f => f.nama === keluarga);
      if (!font) pustaka.font.push(font = { id: idBaru(), nama: keluarga, ragam: [] });
      font.ragam = [...font.ragam.filter(r => r.tebal !== ragam.tebal || r.miring !== ragam.miring), ragam];
    }
    pasangFont();
  });
  pesan(t('Fonts added. Choose them under Title, Body or Label font.'));
});
