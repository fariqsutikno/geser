'use strict';

const SKALA_MIN = 0.4;
const LANGKAH_SKALA = 0.04;
const TINGGI_FOTO_PX = 420;
const TINGGI_ICON_PX = 120;
const TINGGI_GRAFIK_PX = 460;
const TINGGI_LOGO_PX = 56;
const TINGGI_RUANG_PX = 80;
const TINGGI_ACUAN_PX = 1350;
const RUANG_TEPI_PX = 330;
// How much of the brand color goes into a pale background, the rest is the Light color.
const PORSI_PUCAT = 0.24;
const LANGKAH_PUCAT = 0.04;
const KONTRAS_TEKS_MIN = 4.5;
const BATAS_TINGGI_PX = { gambar: [80, 1600], grafik: [120, 1200], ruang: [8, 1200], tabel: [80, 1200], linimasa: [80, 1200], kalender: [80, 1200] };
const BATAS_PUTAR_DERAJAT = [-45, 45];
const INDENTASI_EM = 1.8;
const JARAK_PARAGRAF_EM = 0.55;
const BATAS_JARAK_PARAGRAF = [0, 4];
const EKOR_PX = 30;
// A marker group at the side gives way when something sits in the middle of the same edge.
const LEBAR_PENANDA_PX = { longgar: 430, sempit: 270 };
const DI_PENANDA = { semua: () => true, ujung: (i, jumlah) => i === 0 || i === jumlah - 1, tengah: (i, jumlah) => i > 0 && i < jumlah - 1, pertama: i => i === 0 };
const NAMA_DI_PENANDA = { semua: 'All slides', ujung: 'First and last', tengah: 'All but first and last', pertama: 'First only' };
const GAYA_PENANDA = { polos: 'Plain', kotak: 'Small box', mono: 'Mono label' };
const PENANDA_TEKS_AWAL = { seri: { posisi: 'atas-kanan', di: 'semua', gaya: 'polos' }, akun: { posisi: 'bawah-kanan', di: 'semua', gaya: 'polos' } };
const BATAS_HURUF_PENANDA = 48;
// Margins run from the slide edge to the outermost thing. Where a logo or number sits there, content starts after this room.
const RUANG_PENANDA_PX = { atas: 98, bawah: 90 };
const LOGO_KE_TEPI_BAWAH_PX = 14;
const MARGIN_SAMPING_PX = 96;
const BATAS_MARGIN_PX = [0, 400];
const BATAS_UKURAN = [-8, 20];
// Size of one element in the same steps, wider because it is typed as a font size in px.
const BATAS_UKURAN_BLOK = [-12, 120];
const BATAS_LEBAR_PERSEN = [1, 100];
const BATAS_TINGGI_MIN_PX = [16, 3000];
const BATAS_TEPI_PX = [0, 60];
const BATAS_ISIAN_KOTAK_PX = [0, 200];
// Letter spacing in percent of the font size, line height as a multiple of it.
const BATAS_JARAK_HURUF = [-10, 20];
const BATAS_TINGGI_BARIS = [0.6, 3];
const JARAK_HURUF_AWAL = { raksasa: -4.5, judul: -2.5, subjudul: -1 };
// The text role whose brand settings an element without a role follows.
const PERAN_JENIS = { tombol: 'paragraf', daftar: 'paragraf', grafik: 'keterangan', tabel: 'keterangan', linimasa: 'keterangan', kalender: 'keterangan' };
const SUDUT_BAWAAN_PX = 16;
const TEPI_BULAT = { tebal: 10, warna: 'aksen' };
const JENIS_BERTINGGI_MIN = ['teks', 'tombol', 'daftar', 'kolom'];
const TOLERANSI_LEBAR_PX = 14;
const JARAK_BAWAH_PX = 28;
// What one step of the plus and minus buttons means.
const SATUAN = { ukuran: 0.08, posisiPx: 8, jarakPx: 12, baris: 0.1 };
const TEGAK = { awal: 'flex-start', tengah: 'center', akhir: 'flex-end', sebar: 'flex-start' };
const RATA = { kiri: 'left', tengah: 'center', kanan: 'right', penuh: 'justify' };
const KONTRAS_HIERARKI = { tenang: [0.84, 1.06], pas: [1, 1], berani: [1.18, 0.95] };
const KERAPATAN = { rapat: 0.5, pas: 1, longgar: 1.7 };
const TINGGI_BARIS = { raksasa: 0.92, judul: 1.06, subjudul: 1.2, judulkecil: 1.25 };
const TINGGI_BARIS_ISI = 1.38;
// ke: the way a shade fades out. Both ends and edges are drawn differently, see lukisGradasi.
const ARAH_EFEK = { silangKanan: { nama: 'Top right and bottom left', sudut: ['atas-kanan', 'bawah-kiri'] }, silangKiri: { nama: 'Top left and bottom right', sudut: ['atas-kiri', 'bawah-kanan'] }, bawah: { nama: 'Bottom', ke: 'to top' }, atas: { nama: 'Top', ke: 'to bottom' }, kiri: { nama: 'Left', ke: 'to right' }, kanan: { nama: 'Right', ke: 'to left' }, dua: { nama: 'Top and bottom' }, tepi: { nama: 'Edges' }, penuh: { nama: 'Whole photo' } };
const EFEK_BAWAAN = { kuat: 80, jangkau: 60, blur: 0, cerah: 100 };
const EFEK_SIAP = {
  tanpa: ['None', null],
  gelapBawah: ['Dark bottom', { arah: 'bawah', warna: 'gelap', kuat: 88, jangkau: 65 }],
  gelapAtas: ['Dark top', { arah: 'atas', warna: 'gelap', kuat: 88, jangkau: 65 }],
  gelapDua: ['Dark top and bottom', { arah: 'dua', warna: 'gelap', kuat: 85, jangkau: 70 }],
  gelapKiri: ['Dark left', { arah: 'kiri', warna: 'gelap', kuat: 88, jangkau: 75 }],
  gelapTepi: ['Dark edges', { arah: 'tepi', warna: 'gelap', kuat: 80, jangkau: 70 }],
  gelapSilangKanan: ['Dark top right and bottom left', { arah: 'silangKanan', warna: 'gelap', kuat: 90, jangkau: 80 }],
  gelapSilangKiri: ['Dark top left and bottom right', { arah: 'silangKiri', warna: 'gelap', kuat: 90, jangkau: 80 }],
  redup: ['Dim', { arah: 'penuh', warna: 'gelap', kuat: 50 }],
  terangBawah: ['Light bottom', { arah: 'bawah', warna: 'terang', kuat: 100, jangkau: 65 }],
  kabut: ['Light wash', { arah: 'penuh', warna: 'terang', kuat: 65 }],
  aksenBawah: ['Accent bottom', { arah: 'bawah', warna: 'aksen', kuat: 95, jangkau: 70 }],
  aksen: ['Accent tint', { arah: 'penuh', warna: 'aksen', kuat: 60, isHitamPutih: true }],
  blur: ['Soft blur', { blur: 14 }],
  blurRedup: ['Blur and dim', { arah: 'penuh', warna: 'gelap', kuat: 50, blur: 18 }],
  blurBawah: ['Blurred bottom', { arah: 'bawah', warna: 'gelap', kuat: 60, jangkau: 70, blur: 24, isBlurIkutArah: true }],
  hitamPutih: ['Black and white', { isHitamPutih: true }],
};
// Below this strength a shade is too weak to read a logo or number on, so they keep their box.
const KUAT_TERBACA = 45;
const GRADASI_LATAR = {
  turun: ['Fade down', 'linear-gradient(to bottom, var(--latar) 30%, color-mix(in srgb, var(--latar) 72%, var(--campur)))'],
  sudut: ['Corner glow', 'radial-gradient(circle at 100% 0, color-mix(in srgb, var(--latar) 62%, var(--campur)), var(--latar) 62%)'],
  silangKanan: ['Top right and bottom left', 'radial-gradient(circle at 100% 0, color-mix(in srgb, var(--latar) 62%, var(--campur)), transparent 55%), radial-gradient(circle at 0 100%, color-mix(in srgb, var(--latar) 62%, var(--campur)), transparent 55%)'],
  silangKiri: ['Top left and bottom right', 'radial-gradient(circle at 0 0, color-mix(in srgb, var(--latar) 62%, var(--campur)), transparent 55%), radial-gradient(circle at 100% 100%, color-mix(in srgb, var(--latar) 62%, var(--campur)), transparent 55%)'],
  dasar: ['Bottom glow', 'radial-gradient(ellipse 110% 60% at 50% 104%, color-mix(in srgb, var(--latar) 62%, var(--campur)), var(--latar))'],
};
const WARNA_TEKS = { kuat: '--tinta', redup: '--redup', aksen: '--aksen', terang: '--w-terang', netral: '--w-netral', gelap: '--w-gelap', variasi: '--w-variasi' };
const FONT_BAWAAN = [
  { id: 'google', nama: 'Google Sans', ragam: [{ alamat: 'fonts/GoogleSans.ttf', tebal: '400 700' }, { alamat: 'fonts/GoogleSansItalic.ttf', tebal: '400 700', miring: true }] },
  { id: 'amiri', nama: 'Amiri (Arabic)', ragam: [{ alamat: 'fonts/Amiri-Regular.ttf', tebal: '400' }, { alamat: 'fonts/Amiri-Bold.ttf', tebal: '700' }] },
  { id: 'serif', nama: 'System serif', keluarga: 'serif', ragam: [] },
  { id: 'mono', nama: 'System mono', keluarga: 'monospace', ragam: [] },
];

const TINGGI_BAWAAN_PX = { gambar: TINGGI_FOTO_PX, grafik: TINGGI_GRAFIK_PX, ruang: TINGGI_RUANG_PX };
const naikanBlok = blok => Math.max(0.1, 1 + (blok.ukuran || 0) * SATUAN.ukuran);
// Shorter slides shrink photos and charts, so what is stored is the height at the reference size.
const rasioTinggiBlok = (jenis, setup) => jenis === 'ruang' ? 1 : Math.min(1, (UKURAN[setup.ukuran].tinggi - RUANG_TEPI_PX) / (TINGGI_ACUAN_PX - RUANG_TEPI_PX));
const tinggiEfektif = (blok, setup) => Math.round((blok.px || TINGGI_BAWAAN_PX[blok.jenis]) * naikanBlok(blok) * rasioTinggiBlok(blok.jenis, setup));
const peranBlok = blok => blok.peran || PERAN_JENIS[blok.jenis];
const pxDasarTeks = (blok, gaya, brand) => {
  const peran = blok.peran || 'paragraf';
  const [besar, kecil] = KONTRAS_HIERARKI[gaya.jarak];
  return pxTeks({ peran, px: blok.px }, brand) * (['raksasa', 'judul'].includes(peran) ? besar : kecil);
};
// The font, icon or logo size in px before the element's own Size is applied, or null where Size means nothing.
function pxDasarBlok(blok, gaya, brand) {
  if (blok.jenis === 'icon') return blok.px || TINGGI_ICON_PX;
  if (blok.jenis === 'logo') return blok.px || TINGGI_FOTO_PX / 4;
  if (blok.jenis === 'teks' || blok.jenis === 'tombol') return pxDasarTeks(blok, gaya, brand);
  return ['daftar', 'tabel', 'linimasa', 'kalender'].includes(blok.jenis) ? pxPeran(PERAN_JENIS[blok.jenis], brand) : null;
}
// The closest wins: the element, then the slide, then the brand's role. null means the stylesheet decides.
const jarakHurufDipakai = (blok, gaya, brand) => blok.jarakHuruf ?? gaya.jarakHuruf ?? brand.jarakHuruf?.[peranBlok(blok)] ?? null;
const tinggiBarisDasar = (blok, brand) => blok.tinggi || brand.tinggiBaris?.[peranBlok(blok)] || TINGGI_BARIS[blok.peran] || TINGGI_BARIS_ISI;
// A corner radius is one number, or [top left, top right, bottom right, bottom left].
const cssSudut = sudut => [sudut].flat().map(px => `${px}px`).join(' ');
function cerminSudut(sudut, balik) {
  if (!Array.isArray(sudut)) return sudut;
  let [kiriAtas, kananAtas, kananBawah, kiriBawah] = sudut;
  if (balik?.datar) [kiriAtas, kananAtas, kananBawah, kiriBawah] = [kananAtas, kiriAtas, kiriBawah, kananBawah];
  if (balik?.tegak) [kiriAtas, kananAtas, kananBawah, kiriBawah] = [kiriBawah, kananBawah, kananAtas, kiriAtas];
  return [kiriAtas, kananAtas, kananBawah, kiriBawah];
}
const cssTepi = ({ tebal, warna = 'kuat', isPutus }) => tebal ? `${tebal}px ${isPutus ? 'dashed' : 'solid'} ${cssWarna(warna)}` : 'none';

function h(tag, atribut = {}, ...anak) {
  const elemen = document.createElement(tag);
  for (const [nama, isi] of Object.entries(atribut)) {
    if (isi === false || isi == null) continue;
    if (nama.startsWith('on')) elemen.addEventListener(nama.slice(2), isi);
    else if (nama === 'style') gayai(elemen, isi);
    else elemen.setAttribute(nama, isi === true ? '' : isi);
  }
  elemen.append(...anak.flat(Infinity).filter(a => a != null && a !== false));
  return elemen;
}
// setProperty per property, so an imported file can’t smuggle in other CSS.
function gayai(elemen, gaya) {
  for (const [sifat, isi] of Object.entries(gaya)) if (isi != null) elemen.style.setProperty(sifat, isi);
  return elemen;
}

function gambarIcon(nama) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  for (const [atribut, isi] of Object.entries({ class: 'ikon', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(atribut, isi);
  const [bentuk] = (Object.hasOwn(ICON_LUCIDE, nama) && ICON_LUCIDE[nama]) || ICON_LUCIDE.circle;
  for (const [tag, atribut] of bentuk) {
    const garisIcon = document.createElementNS(NS, tag);
    for (const [namaAtribut, isi] of Object.entries(atribut)) garisIcon.setAttribute(namaAtribut, isi);
    svg.append(garisIcon);
  }
  return svg;
}

function kecerahan(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function kontras(a, b) {
  const [terang, gelap] = [kecerahan(a), kecerahan(b)].sort((x, y) => y - x);
  return (terang + 0.05) / (gelap + 0.05);
}

function campurHex(warna, dasar, porsi) {
  const kanal = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5].map(i => Math.round(kanal(warna, i) * porsi + kanal(dasar, i) * (1 - porsi)).toString(16).padStart(2, '0')).join('')}`;
}
// The one place a background id becomes a color. Unknown ids, say from an edited file, fall back to Light.
function hexLatar(brand, id) {
  const w = brand.warna;
  if (Object.hasOwn(w, id)) return w[id];
  if (!Object.hasOwn(LATAR_PUCAT, id)) return w.terang;
  let porsi = PORSI_PUCAT, hex = campurHex(w[LATAR_PUCAT[id].dari], w.terang, porsi);
  // A very dark Light or a weak Dark color needs a paler mix to stay readable.
  while (porsi > 0 && Math.max(kontras(hex, w.gelap), kontras(hex, w.terang)) < KONTRAS_TEKS_MIN) {
    porsi = Math.max(0, porsi - LANGKAH_PUCAT);
    hex = campurHex(w[LATAR_PUCAT[id].dari], w.terang, porsi);
  }
  return hex;
}

function warnaPermukaan(brand, latar) {
  const w = brand.warna;
  const hex = hexLatar(brand, latar);
  const tinta = kontras(w.gelap, hex) >= kontras(w.terang, hex) ? w.gelap : w.terang;
  return {
    '--latar': hex, '--tinta': tinta,
    '--redup': latar === 'aksen' || latar === 'netral' || Object.hasOwn(LATAR_PUCAT, latar) ? tinta : `color-mix(in srgb, ${tinta} 74%, ${hex})`,
    '--aksen': latar === 'aksen' || latar === 'aksen-muda' ? tinta : w.aksen,
    '--netral': latar === 'netral' ? w.terang : w.netral,
  };
}
const cssWarna = warna => warna.startsWith('#') ? warna : `var(${WARNA_TEKS[warna]})`;

const semuaFont = () => [...FONT_BAWAAN, ...pustaka.font];
const cariFont = id => semuaFont().find(f => f.id === id) || FONT_BAWAAN[0];
const keluargaFont = font => font.keluarga || `'geser-${font.id}', sans-serif`;
const cssMuka = (keluarga, r, alamatRagam, tambahan = '') => `@font-face{font-family:'${keluarga}';src:url("${alamatRagam(r)}");font-weight:${r.tebal};font-style:${r.miring ? 'italic' : 'normal'}${tambahan}}`;
// Every font also gets an Arabic-only twin, so it can sit in front of a Latin font without taking over its letters.
const UNICODE_ARAB = 'U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF';
const cssFont = (font, alamatRagam) => font.ragam.flatMap(r => [cssMuka(`geser-${font.id}`, r, alamatRagam), cssMuka(`geser-arab-${font.id}`, r, alamatRagam, `;unicode-range:${UNICODE_ARAB}`)]).join('\n');
const alamatRagam = r => r.alamat || alamatBerkas(r.berkas);

const FONT_ARAB_AWAL = 'amiri';
const HURUF_ARAB = /\p{Script=Arabic}/u;
const DIAWALI_ARAB = /^[^\p{L}]*\p{Script=Arabic}/u;
// Harakat above and below need more room than Latin line heights give.
const TINGGI_BARIS_ARAB_MIN = 1.7;
const isAdaArab = isi => HURUF_ARAB.test(isi);
// peran is the brand's Latin font slot: titles take the Arabic title font, everything else the Arabic body font.
function pasangArab(elemen, isi, brand, peran = 'isi') {
  if (!isAdaArab(isi)) return;
  const font = cariFont(brand.font[peran === 'judul' ? 'arabJudul' : 'arabIsi'] || FONT_ARAB_AWAL);
  const keluarga = font.keluarga || `'geser-arab-${font.id}'`;
  elemen.classList.add('arab');
  elemen.dataset.fontArab = font.id;
  elemen.style.fontFamily = `${keluarga}, ${elemen.style.fontFamily}`;
  if (DIAWALI_ARAB.test(isi)) elemen.setAttribute('dir', 'rtl');
}

const cssGarisTeks = p => [p.garisBawah && 'underline', p.coret && 'line-through'].filter(Boolean).join(' ') || null;
function tulisPotongan(elemen, potongan, isTebalBawaan, isMiringBawaan) {
  for (const p of potongan) {
    const isMiring = p.miring ?? isMiringBawaan;
    elemen.append(h('span', { class: [isMiring && 'miring', p.stabilo && 'stabilo'].filter(Boolean).join(' ') || null, style: { 'font-weight': (p.tebal ?? isTebalBawaan) ? 700 : 400, 'font-style': isMiring ? 'italic' : 'normal', color: p.warna ? cssWarna(p.warna) : null, 'text-decoration': cssGarisTeks(p), 'text-decoration-thickness': '0.06em', 'text-underline-offset': '0.14em' } }, p.isi));
  }
}

const warnaEfek = (efek, latar, brand) => Object.hasOwn(brand.warna, efek.warna || '') ? efek.warna : latar;
function lukisGradasi({ arah, jangkau = EFEK_BAWAAN.jangkau }, pekat, sedang) {
  const lurus = (ke, sampai) => `linear-gradient(${ke}, ${pekat}, ${sedang} ${sampai * 0.45}%, transparent ${sampai}%)`;
  if (arah === 'penuh') return `linear-gradient(${pekat}, ${pekat})`;
  if (arah === 'dua') return `${lurus('to top', jangkau * 0.7)}, ${lurus('to bottom', jangkau * 0.5)}`;
  // "to bottom left" starts in the top right corner, so each pair lists where the two shades end up.
  if (arah === 'silangKanan') return `${lurus('to bottom left', jangkau * 0.6)}, ${lurus('to top right', jangkau * 0.6)}`;
  if (arah === 'silangKiri') return `${lurus('to bottom right', jangkau * 0.6)}, ${lurus('to top left', jangkau * 0.6)}`;
  if (arah === 'tepi') return `radial-gradient(ellipse at center, transparent ${100 - jangkau}%, ${pekat} 110%)`;
  return lurus(ARAH_EFEK[arah].ke, jangkau);
}
function isiFoto(blok, { latar, desain, balik }) {
  const efek = cerminEfek({ ...EFEK_BAWAAN, ...blok.efek }, balik);
  const isBerarah = Object.hasOwn(ARAH_EFEK, efek.arah || '');
  const isBlurSebagian = efek.blur > 0 && efek.isBlurIkutArah && isBerarah && efek.arah !== 'penuh';
  const lembar = (blur, gaya) => h('img', { src: alamatBerkas(blok.gambar), alt: '', style: {
    'object-position': `${blok.fokusX ?? 50}% ${blok.fokusY ?? 50}%`, transform: blok.cermin ? 'scaleX(-1)' : null,
    filter: [blur && `blur(${blur}px)`, efek.isHitamPutih && 'grayscale(1)', efek.cerah !== 100 && `brightness(${efek.cerah}%)`].filter(Boolean).join(' ') || null,
    // Blur fades out at the edges, so a blurred photo is drawn larger than its frame.
    ...(blur && { position: 'absolute', inset: `${-2 * blur}px`, width: `calc(100% + ${4 * blur}px)`, height: `calc(100% + ${4 * blur}px)` }), ...gaya } });
  const warna = `var(--w-${warnaEfek(efek, latar, desain.brand)})`;
  const campur = kuat => `color-mix(in srgb, ${warna} ${kuat}%, transparent)`;
  return [
    blok.gambar && lembar(isBlurSebagian ? 0 : efek.blur),
    blok.gambar && isBlurSebagian && lembar(efek.blur, { 'mask-image': lukisGradasi(cerminEfek(efek, { datar: blok.cermin }), '#000', '#000c') }),
    isBerarah && h('i', { class: 'efek', style: { 'background-image': lukisGradasi(efek, campur(efek.kuat), campur(efek.kuat * 0.6)) } }),
  ];
}

const potonganContoh = blok => typeof blok.contoh === 'string' ? dariMarkah(blok.contoh) : blok.contoh || [{ isi: 'Write here' }];
const isTebalBlok = blok => blok.tebal ?? PERAN[blok.peran]?.tebal ?? true;
const isPoinTerisi = poin => Boolean(poin.judul || poin.isi);
function isTerisi(blok) {
  if (blok.jenis === 'gambar') return Boolean(blok.gambar);
  if (blok.jenis === 'daftar') return Boolean(blok.butir?.some(isPoinTerisi));
  if (blok.jenis === 'grafik') return Boolean(blok.butir?.some(p => p.nilai));
  if (blok.jenis === 'tabel') return Boolean(blok.butir?.some(baris => baris.some(sel => sel.trim())));
  if (blok.jenis === 'linimasa') return Boolean(blok.butir?.some(p => p.kapan || p.judul || p.isi));
  // A calendar has no empty state, so its sample counts as sample until the user edits it.
  if (blok.jenis === 'kalender') return Boolean(blok.pilihanSendiri);
  if (blok.jenis === 'teks' || blok.jenis === 'tombol') return Boolean(blok.teks && teksPolos(blok.teks).trim());
  return true;
}

const GAMBAR_JENIS = {
  grafik(elemen, blok, konteks) { gambarGrafik(elemen, blok, konteks); },
  teks(elemen, blok, konteks) { gambarTeks(elemen, elemen, blok, konteks); },
  tombol(elemen, blok, konteks) {
    const isiTombol = h('span');
    elemen.append(h('span', { class: `badan-tombol ${blok.model === 'garis' ? 'bergaris' : ''}` }, blok.icon && gambarIcon(blok.icon), isiTombol));
    gambarTeks(elemen, isiTombol, { peran: 'paragraf', tebal: true, ...blok }, konteks);
  },
  gambar(elemen, blok, konteks) {
    const { naikan, rasioTinggi, mode } = konteks;
    elemen.classList.toggle('bulat', Boolean(blok.bulat));
    gayai(elemen, { '--tinggi-foto': `calc(${(blok.px || TINGGI_FOTO_PX) * naikan * rasioTinggi}px * var(--skala, 1))` });
    if (!blok.gambar && mode !== 'akhir') elemen.append(h('span', {}, 'Photo'));
    elemen.append(...isiFoto(blok, konteks).filter(Boolean));
  },
  icon(elemen, blok, { naikan }) {
    gayai(elemen, { '--tinggi-icon': `calc(${(blok.px || TINGGI_ICON_PX) * naikan}px * var(--skala, 1))`, color: cssWarna(blok.warna || 'kuat') });
    elemen.append(gambarIcon(blok.icon));
  },
  logo(elemen, blok, { naikan, desain }) { elemen.append(bentukLogo(blok.logo || desain.setup.logo, desain.brand, (blok.px || TINGGI_FOTO_PX / 4) * naikan) || h('span', { class: 'logo-kosong' }, 'No logo')); },
  garis(elemen, blok) { gayai(elemen, { 'background-color': cssWarna(blok.warna || 'kuat'), opacity: blok.warna ? 1 : 0.35 }); },
  ruang(elemen, blok, { naikan }) { gayai(elemen, { height: `${(blok.px || TINGGI_RUANG_PX) * naikan}px` }); },
  kolom(elemen, blok, konteks) {
    const lebar = blok.lebarKolom || blok.kolom.map(() => 1);
    gayai(elemen, { 'grid-template-columns': (konteks.balik?.datar ? [...lebar].reverse() : lebar).map(n => `minmax(0, ${n}fr)`).join(' ') });
    const isiKolom = blok.kolom.map((anak, i) => h('div', { class: 'isi-kolom', 'data-daftar': `${blok.id}.${i}`, style: { 'justify-content': TEGAK[cerminTegak(blok.tegakKolom?.[i] || 'awal', konteks.balik)] } }, anak.map(b => gambarBlok(b, { ...konteks, rataInduk: blok.rataKolom?.[i] || konteks.rataInduk }))));
    elemen.append(...(konteks.balik?.datar ? isiKolom.reverse() : isiKolom));
  },
  daftar(elemen, blok, { naikan, desain }) {
    elemen.classList.add(`model-${blok.model}`);
    const font = cariFont(blok.fontSendiri || desain.brand.font.isi);
    elemen.dataset.font = font.id;
    gayai(elemen, { '--naikan': naikan, 'font-family': keluargaFont(font), 'line-height': tinggiBarisDasar(blok, desain.brand) + (blok.baris || 0) * SATUAN.baris });
    const butir = isTerisi(blok) ? blok.butir.filter(isPoinTerisi) : blok.contoh || [{ judul: 'Point one', isi: '' }];
    butir.forEach((poin, i) => elemen.append(h('div', { class: 'poin' }, isiPoin(blok.model, poin, i))));
    pasangArab(elemen, butir.map(p => `${p.judul || ''} ${p.isi || ''}`).join(' ').trim(), desain.brand);
  },
};

function isiPoin(model, poin, i) {
  if (model === 'tabel') return [h('b', {}, poin.judul), ...selTabel(poin).map(sel => h(i ? 'p' : 'b', {}, sel))];
  const tulis = (tag, sifat, isTebal) => { const elemen = h(tag); tulisPotongan(elemen, potonganPoin(poin, sifat), isTebal, false); return elemen; };
  return [
    (model === 'angka' || model === 'nomor') && h('span', { class: 'nomor' }, String(i + 1)),
    model === 'icon' && gambarIcon(poin.icon || 'circle'),
    model === 'ceklis' && gambarIcon('check'),
    h('div', {}, poin.judul && tulis('b', 'judul', true), poin.isi && tulis('p', 'isi', false)),
  ];
}
const selTabel = poin => { const [kiri = '', kanan = ''] = (poin.isi || '').split('|'); return [kiri.trim(), kanan.trim()]; };

function gambarTeks(elemen, tujuan, blok, { gaya, naikan, desain }) {
  const peran = PERAN[blok.peran];
  const ukuran = pxDasarTeks(blok, gaya, desain.brand) * naikan;
  const font = cariFont(blok.fontSendiri || desain.brand.font[peran.font]);
  const barisDasar = tinggiBarisDasar(blok, desain.brand);
  elemen.classList.add(blok.peran);
  const potongan = isTerisi(blok) ? blok.teks : potonganContoh(blok);
  const isiTeks = teksPolos(potongan);
  elemen.classList.toggle('vertikal', Boolean(blok.vertikal));
  elemen.dataset.font = font.id;
  gayai(elemen, {
    'font-family': keluargaFont(font), 'font-size': `calc(${ukuran}px * var(--skala, 1))`, 'line-height': Math.max(0.6, (isAdaArab(isiTeks) ? Math.max(barisDasar, TINGGI_BARIS_ARAB_MIN) : barisDasar) + (blok.baris || 0) * SATUAN.baris),
    color: blok.warna ? cssWarna(blok.warna) : null, 'text-transform': blok.kapital ? 'uppercase' : null,
  });
  if (blok.kotak) {
    elemen.classList.add('berkotak');
    gayai(elemen, warnaPermukaan(desain.brand, blok.kotak));
  }
  pasangArab(elemen, isiTeks, desain.brand, peran.font);
  tulisAlinea(tujuan, potongan, blok);
}
// Runs split at line breaks, so each paragraph can have its own indent and spacing.
function pecahAlinea(potongan) {
  const alinea = [[]];
  for (const p of potongan) p.isi.split('\n').forEach((isi, i) => {
    if (i) alinea.push([]);
    if (isi) alinea.at(-1).push({ ...p, isi });
  });
  // Enter at the end of the editor leaves line breaks behind. As paragraphs they would pad the box with invisible lines.
  while (alinea.length > 1 && !alinea.at(-1).some(p => p.isi.trim())) alinea.pop();
  return alinea;
}
function tulisAlinea(tujuan, potongan, blok) {
  const tulis = (wadah, isi) => tulisPotongan(wadah, isi, isTebalBlok(blok), Boolean(blok.miring));
  if (!blok.indentasi && !blok.jarakParagraf) return tulis(tujuan, potongan);
  for (const isiAlinea of pecahAlinea(potongan)) {
    const alinea = h('span', { class: 'alinea', style: { 'text-indent': blok.indentasi ? `${INDENTASI_EM}em` : null, 'margin-top': tujuan.childElementCount ? `${(blok.jarakParagraf || 0) * JARAK_PARAGRAF_EM}em` : null } });
    tulis(alinea, isiAlinea);
    if (!isiAlinea.length) alinea.append('\u00a0');
    tujuan.append(alinea);
  }
}

// Flipping is applied while drawing, so the stored slide stays as it was and flipping twice is a true return.
const tukar = (isi, pasangan) => Object.hasOwn(pasangan, isi) ? pasangan[isi] : isi;
const cerminRata = (rata, balik) => balik?.datar ? tukar(rata, { kiri: 'kanan', kanan: 'kiri' }) : rata;
const cerminTegak = (tegak, balik) => balik?.tegak ? tukar(tegak, { awal: 'akhir', akhir: 'awal' }) : tegak;
function cerminPosisi(posisi, balik) {
  const [tepi, sisi] = posisi.split('-');
  return `${balik?.tegak ? tukar(tepi, { atas: 'bawah', bawah: 'atas' }) : tepi}-${cerminRata(sisi, balik)}`;
}
// "top right bottom left". A margin name belongs to its edge, so it is renamed when it changes sides.
function cerminJarak(jarak, balik) {
  if (!jarak || !(balik?.datar || balik?.tegak)) return jarak;
  let [atas, kanan = atas, bawah = atas, kiri = kanan] = jarak.split(' ');
  if (balik.datar) [kanan, kiri] = [kiri, kanan];
  if (balik.tegak) [atas, bawah] = [bawah, atas].map(sisi => tukar(sisi, { 'var(--atas)': 'var(--bawah)', 'var(--bawah)': 'var(--atas)' }));
  return `${atas} ${kanan} ${bawah} ${kiri}`;
}
// An area the user moved or resized, in percent of the slide.
function cerminKotak(kotak, balik) {
  return { ...kotak, kiri: balik?.datar ? 100 - kotak.kiri - kotak.lebar : kotak.kiri, atas: balik?.tegak ? 100 - kotak.atas - kotak.tinggi : kotak.atas };
}
const tandaPutar = balik => Boolean(balik?.datar) === Boolean(balik?.tegak) ? 1 : -1;
function cerminEfek(efek, balik) {
  if (!efek?.arah) return efek;
  let { arah } = efek;
  if (balik?.datar) arah = tukar(arah, { kiri: 'kanan', kanan: 'kiri', silangKanan: 'silangKiri', silangKiri: 'silangKanan' });
  if (balik?.tegak) arah = tukar(arah, { atas: 'bawah', bawah: 'atas', silangKanan: 'silangKiri', silangKiri: 'silangKanan' });
  return { ...efek, arah };
}

// rataInduk is what the column, or else the section, around the element asks for.
const rataDipakai = (blok, rataInduk, gaya) => blok.rataSendiri || rataInduk || gaya.rata || blok.rata || 'kiri';

function gambarBlok(blok, konteks) {
  const { gaya, mode, rataInduk } = konteks;
  if (blok.sembunyi || (mode === 'akhir' && !isTerisi(blok) && blok.jenis !== 'gambar')) return null;
  const { balik } = konteks;
  const rataAsal = rataDipakai(blok, rataInduk, gaya);
  // A side fixed by the layout gives way once the user positions the column or section.
  const rata = cerminRata(rataAsal, balik);
  const sisi = cerminRata((!rataInduk && blok.sisi) || (rataAsal === 'penuh' ? 'kiri' : rataAsal), balik);
  const ekor = blok.kotak && blok.ekor && cerminPosisi(blok.ekor, balik);
  const jarakBawah = Math.max(0, JARAK_BAWAH_PX + (blok.jarakBawah || 0) * SATUAN.jarakPx) * KERAPATAN[gaya.spasi] + (ekor?.startsWith('bawah') ? EKOR_PX : 0);
  const putar = [blok.posisi && `translateY(${blok.posisi * SATUAN.posisiPx}px)`, blok.putar && `rotate(${blok.putar * tandaPutar(balik)}deg)`, blok.vertikal && 'rotate(180deg)'].filter(Boolean).join(' ');
  const elemen = h('div', { class: `blok ${blok.jenis}`, 'data-blok': blok.id, style: {
    'text-align': RATA[rata], 'margin-bottom': `${jarakBawah}px`, 'margin-top': ekor?.startsWith('atas') ? `${EKOR_PX}px` : null, transform: putar || null,
    width: blok.lebar && !blok.bulat ? `${blok.lebar}%` : null, 'margin-left': sisi === 'kiri' ? null : 'auto', 'margin-right': sisi === 'tengah' ? 'auto' : null, 'align-self': blok.vertikal && balik?.datar ? 'flex-end' : null,
  } });
  if (mode === 'edit' && !isTerisi(blok)) elemen.classList.add('contoh');
  GAMBAR_JENIS[blok.jenis](elemen, blok, { ...konteks, naikan: naikanBlok(blok) });
  gayaBlok(elemen, blok, konteks);
  // Left is only the default, so for right-to-left text it means "where the line starts". A choice the user made stays.
  if (rata === 'kiri' && !blok.rataSendiri && (konteks.isRtl || elemen.getAttribute('dir') === 'rtl')) elemen.style.textAlign = konteks.isRtl ? 'right' : 'start';
  if (ekor) elemen.dataset.ekor = ekor;
  if (blok.tegakNomor) elemen.dataset.nomor = blok.tegakNomor;
  // A mirrored right-aligned list or timeline moves its markers to the right too.
  if (balik?.datar && rata === 'kanan') elemen.classList.add('dicerminkan');
  return elemen;
}

// What the user sets on any element. Untouched elements get no inline style, so the stylesheet stays in charge.
function gayaBlok(elemen, blok, { gaya, desain, balik }) {
  const jarakHuruf = peranBlok(blok) && jarakHurufDipakai(blok, gaya, desain.brand);
  if (jarakHuruf != null) gayai(elemen, { 'letter-spacing': `${jarakHuruf / 100}em` });
  if (blok.tinggiMin && JENIS_BERTINGGI_MIN.includes(blok.jenis)) gayai(elemen, { 'min-height': `${blok.tinggiMin}px`, 'align-content': { awal: 'start', tengah: 'center', akhir: 'end' }[cerminTegak(blok.tegakIsi || 'awal', balik)] });
  if (blok.jenis === 'garis' && blok.px) gayai(elemen, { height: `${blok.px}px` });
  // A button's box is its inner span, the other boxes are the element itself.
  const kotak = blok.jenis === 'tombol' ? elemen.querySelector('.badan-tombol') : elemen;
  if (blok.sudut != null && !blok.bulat) gayai(kotak, { 'border-radius': cssSudut(cerminSudut(blok.sudut, balik)) });
  if (blok.tepi) gayai(kotak, { border: cssTepi(blok.tepi) });
  // The bubble tail is drawn apart from the box, so it needs the border handed to it.
  if (blok.tepi?.tebal && blok.kotak && blok.ekor) {
    elemen.dataset.tepi = '';
    gayai(elemen, { '--tebal-tepi': `${blok.tepi.tebal}px`, '--warna-tepi': cssWarna(blok.tepi.warna || 'kuat') });
  }
  if (blok.kotak && blok.isianKotak != null) gayai(elemen, { padding: `${blok.isianKotak}px` });
}

function bentukLogo(pilihanLogo, brand, tinggiPx) {
  if (pilihanLogo === 'tanpa') return null;
  const font = cariFont(brand.font.judul);
  const gaya = { '--tinggi-logo': `${tinggiPx}px`, 'font-family': keluargaFont(font) };
  const gambarLogo = brand.logo.find(l => l.id === pilihanLogo);
  if (gambarLogo) {
    const pasangan = brand.logo.find(l => l.id === gambarLogo.pasangan);
    return h('img', { class: 'logo', src: alamatBerkas(gambarLogo.berkas), alt: brand.nama, style: gaya, 'data-satu-warna': gambarLogo.isSatuWarna, 'data-pasangan': pasangan && alamatBerkas(pasangan.berkas) });
  }
  if (pilihanLogo === 'inisial') return h('span', { class: 'logo inisial', 'data-font': font.id, style: gaya }, brand.nama[0].toUpperCase());
  return h('span', { class: 'logo', 'data-font': font.id, style: gaya }, brand.nama, pilihanLogo === 'nama' && h('i', {}, '.'));
}

// Marker sizes use the same steps as the logo. Untouched markers get no variable at all.
const besarPenanda = ukuran => ukuran ? Math.max(0.2, 1 + ukuran * SATUAN.ukuran) : null;
const nomorDipakai = (slide, setup, i, jumlah) => slide.nomor || (DI_PENANDA[setup.nomorDi || 'semua'](i, jumlah) ? setup.nomor : 'tanpa');
function gambarNomor(jenis, setup, i, jumlah, brand) {
  if (jenis === 'tanpa') return null;
  const besar = besarPenanda(setup.ukuranNomor);
  if (jenis === 'garis') return h('span', { class: 'nomor-slide progres', style: { '--maju': `${((i + 1) / jumlah) * 100}%`, '--besar': besar } });
  const duaAngka = n => String(n).padStart(2, '0');
  const font = cariFont(brand.font.label);
  return h('span', { class: 'nomor-slide', dir: 'ltr', 'data-font': font.id, style: { 'font-family': keluargaFont(font), '--besar': besar } }, jenis === 'lengkap' ? `${duaAngka(i + 1)} / ${duaAngka(jumlah)}` : String(i + 1));
}

const isAdaPenandaDi = (setup, tepi) => (setup.logo !== 'tanpa' && setup.posisiLogo.startsWith(tepi)) || (setup.nomor !== 'tanpa' && setup.posisiNomor.startsWith(tepi));
function marginAwal(setup) {
  const { atas, bawah } = UKURAN[setup.ukuran];
  return {
    atas: isAdaPenandaDi(setup, 'atas') ? atas - RUANG_PENANDA_PX.atas : atas, kanan: MARGIN_SAMPING_PX,
    bawah: isAdaPenandaDi(setup, 'bawah') ? bawah - LOGO_KE_TEPI_BAWAH_PX : bawah, kiri: MARGIN_SAMPING_PX,
  };
}
// Stored per slide size, because Story needs far more room at the top and bottom than Feed.
const marginDipakai = setup => ({ ...marginAwal(setup), ...setup.margin?.[setup.ukuran] });

// Px distances touching the left or right slide edge follow the margin. Mid-slide gaps and frames (one value) stay as they are.
function ikutMargin(jarak, inset = jarak) {
  if (!jarak?.includes(' ')) return jarak;
  const sisi = jarak.split(' ');
  const [, insetKanan, , insetKiri = insetKanan] = inset.split(' ');
  const [atas, kanan, bawah = atas, kiri = kanan] = sisi;
  const ikut = (nilai, tepi, insetTepi) => /^\d+px$/.test(nilai) && (jarak === inset || parseFloat(insetTepi) === 0) ? `var(--${tepi})` : nilai;
  return [atas, ikut(kanan, 'kanan', insetKanan), bawah, ikut(kiri, 'kiri', insetKiri)].join(' ');
}

// What is set on the slide wins, then what the layout asks for, then Setup.
function penandaSlide(slide, setup, isLogoTampil = true) {
  const posisiLogo = slide.logoPosisi || slide.logoLayout?.posisi || setup.posisiLogo;
  const [tepi, sisi] = posisiLogo.split('-');
  const posisiNomor = slide.nomorPosisi || setup.posisiNomor;
  return {
    posisiLogo, posisiNomor: isLogoTampil && posisiLogo === posisiNomor ? `${tepi}-${sisi === 'kanan' ? 'kiri' : 'kanan'}` : posisiNomor,
    ukuranLogo: slide.logoUkuran ?? slide.logoLayout?.ukuran ?? setup.ukuranLogo ?? 0,
  };
}

function taruhPenanda(penanda, posisi) {
  const [tepi, sisi] = posisi.split('-');
  return gayai(penanda, {
    [tepi === 'atas' ? 'top' : 'bottom']: `var(--margin-${tepi})`,
    ...(sisi === 'kiri' ? { left: 'var(--kiri)' } : sisi === 'kanan' ? { right: 'var(--kanan)' } : { left: '50%', transform: 'translateX(-50%)' }),
  });
}

// Series name and handle: Setup decides, one slide may hide or change them.
function penandaTeks(nama, slide, setup, i, jumlah) {
  const isi = { ...PENANDA_TEKS_AWAL[nama], ...setup[nama], ...slide[nama] };
  const isTampil = slide[nama]?.tampil ?? (!setup[nama]?.mati && DI_PENANDA[isi.di](i, jumlah));
  return isi.teks?.trim() && isTampil ? isi : null;
}
function gambarPenandaTeks(nama, { teks: tulisan, atas, gaya, ukuran }, brand) {
  const font = gaya === 'mono' ? cariFont('mono') : cariFont(brand.font.label);
  return h('span', { class: `penanda-teks ${nama} gaya-${gaya}`, 'data-font': font.id, style: { 'font-family': keluargaFont(font), '--besar': besarPenanda(ukuran) } },
    atas?.trim() && h('small', {}, atas), h('b', {}, tulisan));
}
// Markers that share a position sit next to each other in one group.
function taruhSemuaPenanda(kanvas, daftarPenanda) {
  const perPosisi = new Map();
  for (const [elemen, posisi] of daftarPenanda) {
    if (!elemen) continue;
    elemen.classList.add('penanda');
    elemen.dataset.posisi = posisi;
    perPosisi.set(posisi, [...perPosisi.get(posisi) || [], elemen]);
  }
  for (const [posisi, anggota] of perPosisi) {
    const [tepi, sisi] = posisi.split('-');
    const lebar = LEBAR_PENANDA_PX[sisi === 'tengah' || !perPosisi.has(`${tepi}-tengah`) ? 'longgar' : 'sempit'];
    for (const elemen of anggota) if (elemen.classList.contains('penanda-teks')) elemen.style.maxWidth = `${lebar}px`;
    kanvas.append(taruhPenanda(anggota.length > 1 ? h('div', { class: `gugus-penanda ${sisi}` }, anggota) : anggota[0], posisi));
  }
}

// mode: 'edit' (sample text dimmed), 'contoh' (gallery), 'akhir' (empty elements left out)
function gambarSlide(slide, i, desain, lebar, mode = 'edit') {
  const { setup, brand, jumlah } = desain;
  const ukuran = UKURAN[setup.ukuran];
  const skala = lebar / ukuran.lebar;
  const latar = slide.gaya.latar || slide.latarLayout || 'terang';
  const pilihanLogo = slide.logo || (!slide.logoLayout?.isTanpa && (setup.logoDi === 'semua' || i === 0 || i === jumlah - 1) ? setup.logo : 'tanpa');
  const balik = slide.balik || {};
  const logoLayout = slide.logoLayout?.posisi ? { ...slide.logoLayout, posisi: cerminPosisi(slide.logoLayout.posisi, balik) } : slide.logoLayout;
  const penanda = penandaSlide({ ...slide, logoLayout }, setup, pilihanLogo !== 'tanpa');
  const isRtl = setup.arah === 'rtl';
  const arahPosisi = posisi => posisi && isRtl ? cerminPosisi(posisi, { datar: true }) : posisi;
  const { ukuranLogo } = penanda;
  const posisiLogo = arahPosisi(penanda.posisiLogo), posisiNomor = arahPosisi(penanda.posisiNomor);
  const seri = penandaTeks('seri', slide, setup, i, jumlah);
  const akun = penandaTeks('akun', slide, setup, i, jumlah);
  const tinggiLogo = TINGGI_LOGO_PX * (1 + ukuranLogo * SATUAN.ukuran);
  const logo = bentukLogo(pilihanLogo, brand, tinggiLogo);
  const nomor = gambarNomor(nomorDipakai(slide, setup, i, jumlah), setup, i, jumlah, brand);
  const isLogoDi = tepi => Boolean(logo) && posisiLogo.startsWith(tepi);
  const isNomorDi = tepi => Boolean(nomor) && posisiNomor.startsWith(tepi);
  const ruangPenanda = tepi => RUANG_PENANDA_PX[tepi] + (isLogoDi(tepi) ? Math.max(0, tinggiLogo - TINGGI_LOGO_PX) : 0);
  const isTeksDi = tepi => [seri, akun].some(p => p?.posisi.startsWith(tepi));
  const permukaanStabilo = warnaPermukaan(brand, 'aksen-muda');
  const margin = marginDipakai(setup);
  const kanvas = h('div', { class: 'kanvas', dir: isRtl ? 'rtl' : null, style: {
    width: `${ukuran.lebar}px`, height: `${ukuran.tinggi}px`, transform: `scale(${skala})`, '--margin-atas': `${margin.atas}px`, '--margin-bawah': `${margin.bawah}px`, '--kanan': `${margin.kanan}px`, '--kiri': `${margin.kiri}px`,
    '--atas': `${margin.atas + (isAdaPenandaDi(setup, 'atas') || isLogoDi('atas') || isNomorDi('atas') || isTeksDi('atas') ? ruangPenanda('atas') : 0)}px`, '--bawah': `${margin.bawah + (isLogoDi('bawah') || isNomorDi('bawah') || isTeksDi('bawah') ? ruangPenanda('bawah') : 0)}px`,
    '--stabilo': permukaanStabilo['--latar'], '--stabilo-tinta': permukaanStabilo['--tinta'],
    ...Object.fromEntries(Object.keys(SEMUA_LATAR).map(id => [`--w-${id}`, hexLatar(brand, id)])), ...warnaPermukaan(brand, latar), '--campur': latar === 'aksen' ? 'var(--w-terang)' : 'var(--w-aksen)', 'background-image': GRADASI_LATAR[slide.gaya.gradasi]?.[1],
    '--px-paragraf': `${pxPeran('paragraf', brand)}px`, '--px-keterangan': `${pxPeran('keterangan', brand)}px`,
  } });
  const konteks = { gaya: slide.gaya, mode, desain, latar, balik, isRtl, rasioTinggi: rasioTinggiBlok('gambar', setup) };
  slide.zona.forEach((z, nomorZona) => {
    const latarZona = latarDipakai(z, latar);
    const inset = cerminJarak(z.inset, balik);
    const kotak = z.ukuranSendiri && cerminKotak(z.ukuranSendiri, balik);
    const wadah = h('div', { class: 'zona', 'data-area': nomorZona, 'data-latar': latarZona, style: { inset: ikutMargin(inset), padding: ikutMargin(cerminJarak(z.isian, balik), inset), 'justify-content': TEGAK[cerminTegak(tegakDipakai(z, slide), balik)], ...(latarZona && { ...warnaPermukaan(brand, latarZona), 'background-color': 'var(--latar)' }) } },
      h('div', { class: 'isi-zona', 'data-daftar': `z${nomorZona}` }, z.blok.map(b => gambarBlok(b, { ...konteks, rataInduk: z.rataSendiri }))));
    // A circle keeps its own height.
    if (kotak) gayai(wadah, { top: `${kotak.atas}%`, left: `${kotak.kiri}%`, right: 'auto', bottom: 'auto', width: `${kotak.lebar}%`, height: z.bundar ? 'auto' : `${kotak.tinggi}%` });
    wadah.classList.toggle('zona-foto', Boolean(z.foto));
    const efek = z.foto && cerminEfek(z.blok[0]?.efek, balik);
    if (efek?.arah && (efek.kuat ?? EFEK_BAWAAN.kuat) >= KUAT_TERBACA) {
      wadah.dataset.teduh = { dua: 'atas bawah', tepi: 'penuh' }[efek.arah] || ARAH_EFEK[efek.arah]?.sudut?.join(' ') || efek.arah;
      gayai(wadah, warnaPermukaan(brand, warnaEfek(efek, latar, brand)));
    }
    wadah.classList.toggle('bundar', Boolean(z.bundar));
    if (z.garisTepi) wadah.classList.add('bertepi', z.garisTepi);
    gayai(wadah, { 'border-radius': z.sudut ? cssSudut(cerminSudut(z.sudut, balik)) : null, transform: z.putar ? `rotate(${z.putar * tandaPutar(balik)}deg)` : null, border: z.tepi ? cssTepi(z.tepi) : null });
    wadah.classList.toggle('sebar', tegakDipakai(z, slide) === 'sebar');
    kanvas.append(wadah);
  });
  taruhSemuaPenanda(kanvas, [
    [nomor, posisiNomor], [seri && gambarPenandaTeks('seri', seri, brand), arahPosisi(seri?.posisi)],
    [akun && gambarPenandaTeks('akun', akun, brand), arahPosisi(akun?.posisi)], [logo, posisiLogo],
  ]);
  return h('div', { class: 'bingkai', 'data-pas': slide.gaya.pasOtomatis === false ? 'mati' : null, style: { width: `${lebar}px`, height: `${ukuran.tinggi * skala}px` } }, kanvas);
}
const tegakDipakai = (z, slide) => z.tegakSendiri || slide.gaya.tegak || z.tegak || 'awal';
// A zone in the same color as the slide would vanish, so it gets flipped. A color the user picked is taken as is.
function latarDipakai(z, latar) {
  if (z.latarSendiri) return z.latarSendiri === 'tanpa' ? undefined : z.latarSendiri;
  return z.latar === latar ? (latar === 'terang' ? 'gelap' : 'terang') : z.latar;
}

function pasSlide(bingkai) {
  let isMuat = true;
  // Rotation and nudges are decoration: they must not count as overflow.
  bingkai.classList.add('mengukur');
  for (const wadah of bingkai.querySelectorAll('.zona:not(.zona-foto)')) {
    const isi = wadah.firstElementChild;
    const gaya = getComputedStyle(wadah);
    const tinggi = wadah.style.top === 'auto' ? Infinity : wadah.clientHeight - parseFloat(gaya.paddingTop) - parseFloat(gaya.paddingBottom);
    const isLuber = () => isi.offsetHeight > tinggi + 1 || [isi, ...isi.querySelectorAll('.isi-kolom, .poin > *, .sel, .isi-titik, .hari-kal')].some(e => e.scrollWidth > e.clientWidth + TOLERANSI_LEBAR_PX && e.clientWidth);
    let skala = 1;
    while (bingkai.dataset.pas !== 'mati' && isLuber() && skala > SKALA_MIN) {
      skala -= LANGKAH_SKALA;
      isi.style.setProperty('--skala', skala);
    }
    if (isLuber()) isMuat = false;
  }
  bingkai.classList.remove('mengukur');
  for (const penanda of bingkai.querySelectorAll('.penanda')) warnaiPenanda(penanda, bingkai);
  bingkai.querySelectorAll('img.logo').forEach(sesuaikanLogo);
  bingkai.dataset.muat = isMuat;
  return bingkai;
}
// Single-color logos follow the text: white on dark surfaces, black on light ones.
function sesuaikanLogo(logo) {
  const isPermukaanGelap = kecerahan(getComputedStyle(logo).getPropertyValue('--tinta').trim()) > 0.5;
  if (logo.dataset.pasangan) { if (isPermukaanGelap) logo.src = logo.dataset.pasangan; return; }
  if (logo.dataset.satuWarna != null) logo.style.filter = `brightness(0)${isPermukaanGelap ? ' invert(1)' : ''}`;
}
function warnaiPenanda(penanda, bingkai) {
  const kotak = penanda.getBoundingClientRect();
  const x = kotak.left + kotak.width / 2, y = kotak.top + kotak.height / 2;
  for (const wadah of bingkai.querySelectorAll('.zona-foto, .zona[data-latar]')) {
    const z = wadah.getBoundingClientRect();
    if (x < z.left || x > z.right || y < z.top || y > z.bottom) continue;
    const teduh = wadah.dataset.teduh?.split(' ') || [];
    const isTerbaca = ['penuh', penanda.dataset.posisi, ...penanda.dataset.posisi.split('-')].some(letakTeduh => teduh.includes(letakTeduh));
    penanda.classList.toggle('di-foto', wadah.classList.contains('zona-foto') && !isTerbaca);
    if (teduh.length && !isTerbaca) continue;
    for (const nama of ['--latar', '--tinta', '--redup', '--aksen']) {
      const warna = wadah.style.getPropertyValue(nama);
      if (warna) penanda.style.setProperty(nama, warna);
    }
  }
}
