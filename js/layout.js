'use strict';

// keluarga: layouts are made for a family of shapes, not for one size. grup: how the size picker groups them.
const UKURAN = {
  '4:5': { nama: 'Feed 4:5', grup: 'Feed', keluarga: 'portrait', lebar: 1080, tinggi: 1350, atas: 170, bawah: 150 },
  '3:4': { nama: 'Feed 3:4', grup: 'Feed', keluarga: 'portrait', lebar: 1080, tinggi: 1440, atas: 170, bawah: 150 },
  '1:1': { nama: 'Square 1:1', grup: 'Feed', keluarga: 'portrait', lebar: 1080, tinggi: 1080, atas: 160, bawah: 96 },
  '9:16': { nama: 'Story 9:16', grup: 'Story', keluarga: 'story', lebar: 1080, tinggi: 1920, atas: 310, bawah: 260 },
  '16:9': { nama: 'Presentation 16:9', grup: 'Presentation', keluarga: 'landscape', lebar: 1920, tinggi: 1080, atas: 150, bawah: 120 },
  '4:3': { nama: 'Presentation 4:3', grup: 'Presentation', keluarga: 'landscape', lebar: 1440, tinggi: 1080, atas: 150, bawah: 120 },
};
const NAMA_KELUARGA = { portrait: 'Feed', story: 'Story', landscape: 'Presentation' };
// Layouts without `untuk` were drawn for portrait slides. These ran out of room on the listed size when measured.
// Long-read layouts with 80 to 130 words, drawn for 4:5 and 3:4 only.
const LAYOUT_TEKS_PENUH = [
  'editorial-stacked-color-bands', 'editorial-lead-and-two-columns', 'editorial-staggered-columns', 'editorial-paragraphs-with-rules',
  'editorial-icon-column-and-text', 'editorial-question-and-long-answer', 'editorial-quote-and-why-it-matters', 'editorial-indented-article',
  'editorial-side-note-column', 'editorial-photo-column-and-staggered-text', 'info-stat-grid-with-notes', 'info-numbered-process',
  'info-pyramid-with-notes', 'info-budget-split', 'info-cause-and-effect', 'info-cheat-sheet-grid',
  'info-decision-path', 'info-table-with-a-takeaway', 'info-two-small-tables', 'info-rate-card-with-notes',
];
const TERLALU_PADAT_MELEBAR = [
  'promo-price-comparison-table', 'cover-middle-band', 'gambar-before-and-after-slider', 'banding-expectation-and-reality',
  'banding-pros-and-cons-with-totals', 'banding-myth-list', 'kutipan-book-or-podcast-pick', 'promo-coupon',
  'promo-giveaway', 'info-anatomy-of-a-desk', 'info-feature-matrix-under-a-band', 'promo-winner-announcement',
];
// Dense layouts drawn for the taller feed sizes, which shrink on a square or a wide slide.
const PADAT_TEGAK_MELEBAR = [
  'banding-matched-rows-and-a-verdict', 'banding-before-after-and-why', 'banding-myth-and-fact-pairs',
  'banding-options-in-a-boxed-table', 'info-two-number-cards', 'info-funnel',
  'langkah-timeline-under-a-header-band', 'langkah-milestones-with-columns', 'langkah-roadmap-by-quarter',
  'langkah-ingredients-table-and-method', 'langkah-reading-notes', 'acara-content-calendar', 'acara-event-month-with-details',
  'acara-weekly-habit-plan', 'promo-prize-list', 'promo-giveaway-rules',
  'langkah-day-schedule-with-a-side-panel',
];
const PADAT_TEGAK_PERSEGI = [
  'banding-matched-rows-and-a-verdict', 'banding-before-after-and-why', 'banding-options-in-a-boxed-table', 'banding-myth-and-fact-pairs',
  'info-two-number-cards', 'info-funnel',
  'info-anatomy-of-a-desk',
  'info-feature-matrix-under-a-band',
  'langkah-timeline-under-a-header-band', 'langkah-milestones-with-columns', 'langkah-roadmap-by-quarter', 'langkah-ingredients-table-and-method',
  'langkah-formula-and-example', 'langkah-reading-notes', 'acara-content-calendar', 'acara-event-month-with-details',
  'acara-weekly-habit-plan', 'promo-prize-list', 'promo-giveaway-rules', 'promo-winner-announcement',
  'langkah-day-schedule-with-a-side-panel',
];
const TIDAK_MUAT_MELEBAR = [...TERLALU_PADAT_MELEBAR, ...PADAT_TEGAK_MELEBAR];
const TIDAK_MUAT = {
  '9:16': ['editorial-icon-column-and-text'],
  '1:1': [...PADAT_TEGAK_PERSEGI, ...LAYOUT_TEKS_PENUH],
  '16:9': [...TIDAK_MUAT_MELEBAR, ...LAYOUT_TEKS_PENUH], '4:3': [...TIDAK_MUAT_MELEBAR, ...LAYOUT_TEKS_PENUH],
};
// A layout that declares `untuk` (a list of families) is trusted. Pure: nothing is read from the screen.
function cocokUkuran(layout, ukuran) {
  if (layout.untuk) return layout.untuk.includes(UKURAN[ukuran].keluarga);
  return !TIDAK_MUAT[ukuran]?.includes(layout.id);
}
// Shown first among the matches: layouts drawn for this family.
const isKhususUkuran = (layout, ukuran) => Boolean(layout.untuk?.includes(UKURAN[ukuran].keluarga));

const LATAR = { terang: 'Light', netral: 'Neutral', gelap: 'Dark', variasi: 'Second dark', aksen: 'Accent' };
// Pale backgrounds are mixed from a brand color, so they are not part of LATAR: brands and files only store those five.
const LATAR_PUCAT = { 'aksen-muda': { nama: 'Accent, light', dari: 'aksen' }, 'variasi-muda': { nama: 'Second dark, light', dari: 'variasi' } };
const SEMUA_LATAR = { ...LATAR, ...Object.fromEntries(Object.entries(LATAR_PUCAT).map(([id, p]) => [id, p.nama])) };

const BATAS_SUDUT_PX = [0, 200];
// Where a user may drag an area, in percent of the slide. Areas may bleed off the edges.
const BATAS_AREA_PERSEN = { letak: [-200, 200], ukuran: [1, 300] };

const RASIO_EMAS = (1 + Math.sqrt(5)) / 2;
const JUDUL_PX_AWAL = 104;
const BATAS_JUDUL_PX = [60, 200];
// turun: how many times the Title size is divided by the golden ratio. Half steps fill the gaps in between.
const PERAN = {
  raksasa: { nama: 'Giant', turun: -1, font: 'judul', tebal: true },
  judul: { nama: 'Title', turun: 0, font: 'judul', tebal: true },
  subjudul: { nama: 'Subtitle', turun: 1, font: 'judul', tebal: true },
  judulkecil: { nama: 'Small title', turun: 2, font: 'judul', tebal: true },
  besar: { nama: 'Large text', turun: 1.5, font: 'isi', tebal: false },
  paragraf: { nama: 'Body', turun: 2, font: 'isi', tebal: false },
  keterangan: { nama: 'Caption', turun: 2.5, font: 'isi', tebal: false },
  label: { nama: 'Label', turun: 3, font: 'label', tebal: false },
};
const pxPeran = (peran, brand) => Math.round((brand.judulPx || JUDUL_PX_AWAL) / RASIO_EMAS ** PERAN[peran].turun);
const judulDariPeran = (peran, px) => Math.min(BATAS_JUDUL_PX[1], Math.max(BATAS_JUDUL_PX[0], Math.round(px * RASIO_EMAS ** PERAN[peran].turun)));
// Only Giant may ask for its own px (display numbers), and it still snaps to the nearest golden ratio step.
function pxTeks({ peran, px }, brand) {
  if (peran !== 'raksasa' || !px) return pxPeran(peran, brand);
  const naik = Math.round(Math.log(px / (JUDUL_PX_AWAL * RASIO_EMAS)) / Math.log(RASIO_EMAS));
  return Math.round(pxPeran(peran, brand) * RASIO_EMAS ** Math.max(0, naik));
}

// The plain starting brand. Personal styles live in styles/*.design.md and are imported from Setup.
const BRAND_AWAL = [
  { id: 'awal', nama: 'Your brand', font: { judul: 'google', isi: 'google', label: 'google' }, logo: [], warna: { terang: '#FFFFFF', netral: '#E4E8E5', gelap: '#15191A', variasi: '#12372A', aksen: '#0A8F63' } },
];

const KELOMPOK = {
  dasar: 'Basic',  cover: 'Cover', editorial: 'Editorial', info: 'Infographic', polos: 'Plain text', isi: 'Title + text', langkah: 'Steps', daftar: 'Lists', banding: 'Compare', tanya: 'Q&A',
  angka: 'Numbers', grafik: 'Charts', kutipan: 'Quotes & reviews', gambar: 'Images', promo: 'Selling', acara: 'Events', profil: 'Profile', penutup: 'Call to action', arab: 'Arabic & dalil', story: 'Story', presentasi: 'Presentation', kosong: 'Blank',
};

const M = '96px', A = 'var(--atas)', B = 'var(--bawah)';
const UTUH = `${A} ${M} ${B} ${M}`;
const PENUH = `${A} ${M} ${B}`;

const teks = (peran, contoh, lain) => ({ jenis: 'teks', peran, contoh, ...lain });
const judul = (contoh, lain) => teks('judul', contoh, lain);
const paragraf = (contoh = PARAGRAF, lain) => teks('paragraf', contoh, lain);
const foto = lain => ({ jenis: 'gambar', ...lain });
const icon = (nama, lain) => ({ jenis: 'icon', icon: nama, ...lain });
const garis = () => ({ jenis: 'garis' });
const tombolAjakan = contoh => ({ jenis: 'tombol', contoh });
const kolom = (...isi) => ({ jenis: 'kolom', kolom: isi });
const daftar = (model, butir, lain) => ({ jenis: 'daftar', model, contoh: butir.map(([judulPoin, isi, namaIcon]) => ({ judul: judulPoin, isi: isi || '', icon: namaIcon })), ...lain });
const DATA_CONTOH = [['Mon', '3'], ['Tue', '5'], ['Wed', '4'], ['Thu', '9'], ['Fri', '6']];
const grafik = (model, barisData = DATA_CONTOH, lain) => ({ jenis: 'grafik', model, contoh: barisData.map(([nama, nilai]) => ({ judul: nama, nilai })), ...lain });
const zona = (inset, blok, lain) => ({ inset, blok, ...lain });
const kartu = (inset, blok, lain) => zona(inset, blok, { isian: '56px', sudut: 28, latar: 'netral', ...lain });
const lingkaran = (inset, blok, lain) => zona(inset, blok, { bundar: true, tegak: 'tengah', isian: '72px', ...lain });
const zonaFoto = (inset, lain) => ({ inset, blok: [foto(lain)], foto: true });
// rows: arrays of cell text, the first one is the header.
const tabel = (model, rows, lain) => ({ jenis: 'tabel', model, isKepala: true, contoh: rows, ...lain });
// points: [when, title, detail, state]
const linimasa = (model, arah, titik, lain) => ({ jenis: 'linimasa', model, arah, contoh: titik.map(([kapan, judulTitik, isi, status = 'nanti']) => ({ kapan, judul: judulTitik, isi: isi || '', status })), ...lain });
// marks: [day of month, short label]
const kalender = (model, tahun, bulan, tanda, lain) => ({ jenis: 'kalender', model, tahun, bulan, mulai: 'senin', contoh: tanda.map(([tanggal, label]) => ({ tanggal, label: label || '' })), ...lain });
const balon = (contoh, lain) => teks('besar', contoh, { kotak: 'netral', ekor: 'bawah-kiri', ...lain });

const PARAGRAF = 'Tidy notes let everyone read back what was said. But work only moves when one person knows the others are waiting on them.';
const PARAGRAF_DUA = 'While that name is blank, even perfect notes are just an archive. Everyone agrees and nobody starts.';
const PARAGRAF_TIGA = 'Try it the other way round. Write the name first, then the decision.';
const PARAGRAF_PENDEK = 'A person, not a team.';
const TIGA_POIN = [['One name', 'A person, not a team.', 'user'], ['One date', 'When to check again.', 'calendar'], ['One proof', 'A sign other people can see.', 'eye']];

// Layouts where the logo from Setup would land on a photo, or off the axis of centered content.
const LOGO_LAYOUT = {
  'cover-title-on-a-photo': { posisi: 'atas-kiri' }, 'cover-title-on-a-blurred-photo': { posisi: 'atas-tengah' }, 'cover-full-photo-and-panel': { posisi: 'atas-kanan' }, 'cover-frame': { posisi: 'bawah-tengah' }, 'cover-big-circle': { posisi: 'atas-tengah' },
  'cover-magazine-cover': { posisi: 'bawah-kanan' }, 'cover-corner-block': { posisi: 'atas-kanan' }, 'cover-offset-photo': { posisi: 'atas-kiri' }, 'cover-collage-and-title': { posisi: 'bawah-kanan' }, 'cover-half-photo': { posisi: 'bawah-kiri' },
  'gambar-full-photo': { posisi: 'atas-kanan' }, 'gambar-photo-at-the-bottom': { posisi: 'atas-kanan' }, 'gambar-three-photos-in-a-row': { posisi: 'atas-kanan' }, 'gambar-photo-on-the-side': { posisi: 'atas-kanan' },
  'gambar-one-large-two-small': { posisi: 'bawah-kanan' }, 'kutipan-quote-and-photo': { posisi: 'bawah-kanan' }, 'daftar-photo-and-points': { posisi: 'bawah-kanan' }, 'kutipan-quote-on-a-blurred-photo': { posisi: 'atas-tengah' },
  'penutup-follow': { posisi: 'bawah-tengah' }, 'penutup-large-logo': { isTanpa: true },
  'story-product-and-price': { posisi: 'atas-kanan' }, 'story-behind-the-scenes': { posisi: 'atas-kiri' }, 'story-photo-with-a-small-line': { posisi: 'atas-kiri' }, 'story-before-and-after-photos': { posisi: 'atas-tengah' },
  'presentasi-title-slide-with-a-photo': { posisi: 'atas-kiri' }, 'presentasi-title-text-and-photo': { posisi: 'atas-kanan' }, 'presentasi-full-photo-with-a-caption': { posisi: 'atas-kanan' },
};
const LAYOUT = [];
// untuk (optional, last): the families a layout was drawn for, such as ['landscape'].
function kelompok(id, daftarLayout) {
  for (const [nama, jumlahKolom, tata, latar = 'terang', tag, untuk] of daftarLayout) {
    const idLayout = `${id}-${nama.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    LAYOUT.push({ id: idLayout, nama, kelompok: id, kolom: jumlahKolom, latar, tata, tag, ...(untuk && { untuk }), logo: LOGO_LAYOUT[idLayout], isBergambar: JSON.stringify(tata).includes('"gambar"') });
  }
}

// The predictable ones: plain title and text at every start position, and columns that each start where you want.
const TEGAK_DASAR = { awal: 'top', tengah: 'middle', akhir: 'bottom' };
const RATA_DASAR = { kiri: 'left', tengah: 'center', kanan: 'right' };
const hurufBesar = kata => kata[0].toUpperCase() + kata.slice(1);
const silang = (a, b) => a.flatMap(x => b.map(y => [x, y]));
const JUDUL_DASAR = 'Tidy isn’t the same as done.';
const kolomDasar = (inset, tegak, judulKolom, isi) => zona(inset, [teks('subjudul', judulKolom), paragraf(isi)], { tegak });
kelompok('dasar', [
  ...silang(Object.keys(TEGAK_DASAR), Object.keys(RATA_DASAR)).map(([tegak, rata]) =>
    [`${hurufBesar(TEGAK_DASAR[tegak])} ${RATA_DASAR[rata]}`, 1, [zona(UTUH, [judul(JUDUL_DASAR, { rata }), paragraf(PARAGRAF_DUA, { rata })], { tegak })]]),
  ['Title top, text bottom', 1, [zona(UTUH, [judul(JUDUL_DASAR), paragraf(PARAGRAF_DUA)], { tegak: 'sebar' })]],
  ['Centered, title top, text bottom', 1, [zona(UTUH, [judul(JUDUL_DASAR, { rata: 'tengah' }), paragraf(PARAGRAF_DUA, { rata: 'tengah' })], { tegak: 'sebar' })]],
  ...Object.keys(TEGAK_DASAR).map(tegak => [`Right half, ${TEGAK_DASAR[tegak]}`, 1, [kolomDasar(`${A} ${M} ${B} 44%`, tegak, JUDUL_DASAR, PARAGRAF_DUA)]]),
  ...silang(Object.keys(TEGAK_DASAR), Object.keys(TEGAK_DASAR)).map(([kiri, kanan]) =>
    [kiri === kanan ? `Two columns, both ${TEGAK_DASAR[kiri]}` : `Left ${TEGAK_DASAR[kiri]}, right ${TEGAK_DASAR[kanan]}`, 2, [kolomDasar(`${A} 52% ${B} ${M}`, kiri, 'Notes', PARAGRAF_DUA), kolomDasar(`${A} ${M} ${B} 52%`, kanan, 'Actions', PARAGRAF_TIGA)]]),
  ...Object.entries({ 'Three columns, top': ['awal', 'awal', 'awal'], 'Three columns, middle': ['tengah', 'tengah', 'tengah'], 'Three columns, bottom': ['akhir', 'akhir', 'akhir'], 'Three columns, going down': ['awal', 'tengah', 'akhir'], 'Three columns, going up': ['akhir', 'tengah', 'awal'] }).map(([nama, tegakKolom]) =>
    [nama, 3, [[`${A} 67% ${B} ${M}`, 'Name', PARAGRAF_PENDEK], [`${A} 37% ${B} 37%`, 'Date', 'When to check again.'], [`${A} ${M} ${B} 67%`, 'Proof', 'A sign others can see.']].map(([inset, nama, isi], i) =>
      zona(inset, [teks('judulkecil', nama), paragraf(isi)], { tegak: tegakKolom[i] }))]),
]);

kelompok('cover', [
  ['Title at the bottom', 1, [zona(UTUH, [judul('Meetings keep going. **Decisions don’t.**')], { tegak: 'akhir' })]],
  ['Title on a photo', 1, [zonaFoto('0', { efek: { arah: 'dua', kuat: 90, jangkau: 80 } }), zona(UTUH, [judul('Nobody saw this part'), teks('besar', 'What a normal Tuesday looks like.', { warna: 'kuat' })], { tegak: 'akhir' })], 'gelap'],
  ['Title on a blurred photo', 1, [zonaFoto('0', { efek: { arah: 'penuh', kuat: 55, blur: 18 } }), zona(UTUH, [judul('Slow down for a minute', { rata: 'tengah' }), paragraf('A short read before the week starts.', { rata: 'tengah', warna: 'kuat' })], { tegak: 'tengah' })], 'gelap'],
  ['Title and subtitle', 1, [zona(`${A} ${M} 40% ${M}`, [judul('Neat notes, stuck work')]), zona(`64% ${M} ${B} 34%`, [garis(), teks('besar', 'Why meeting decisions rarely turn into action.')], { tegak: 'akhir' })]],
  ['Uppercase poster', 1, [zona(UTUH, [judul('We met. **Nothing moved.**', { kapital: true })])], 'gelap'],
  ['Giant word', 1, [zona(UTUH, [teks('besar', 'Next meeting, write'), teks('raksasa', 'one name', { px: 330 }), paragraf('next to every decision.', { rata: 'kanan' })], { tegak: 'sebar' })], 'aksen'],
  ['Giant number', 1, [zona(`${A} 0 42% -24px`, [teks('raksasa', '7', { px: 900 })]), zona(`68% ${M} ${B} 40%`, [teks('subjudul', 'meeting habits that keep work stuck')], { tegak: 'akhir' })], 'aksen'],
  ['Full photo and panel', 1, [zonaFoto('0'), zona(`auto 16% ${B} 0`, [teks('subjudul', 'Everyone agreed. Nobody started.'), teks('keterangan', 'Notes from the meeting room')], { latar: 'terang', isian: `56px 64px 56px ${M}` })]],
  ['Half photo', 2, [zonaFoto('0 0 0 50%'), zona(`${A} 53% ${B} 72px`, [teks('subjudul', 'Full room, empty desk'), teks('keterangan', 'Problem, unpacked')], { tegak: 'sebar' })], 'gelap'],
  ['Portrait and title', 1, [zona(`${A} ${M} 60% ${M}`, [foto({ bulat: true, px: 340 })]), zona(`42% ${M} ${B} ${M}`, [judul('I stopped taking notes'), paragraf('Here’s what happened.')], { tegak: 'akhir' })]],
  ['Frame', 1, [zona('48px', [judul('One decision, one name', { rata: 'tengah' }), teks('keterangan', 'A note for team leads', { rata: 'tengah' })], { latar: 'terang', tegak: 'tengah', isian: '96px 64px' })], 'gelap'],
  ['Middle band', 1, [zona(`${A} ${M} 66% ${M}`, [teks('besar', 'Why work gets stuck')]), zona('36% 0 28% 0', [judul('Because nobody owns it')], { latar: 'aksen', tegak: 'tengah', isian: `0 ${M}` }), zona(`76% ${M} ${B} ${M}`, [teks('keterangan', 'And how to fix it today')])]],
  ['Corner block', 1, [zona(`${A} ${M} 62% ${M}`, [teks('besar', 'Before your next meeting')]), zona('42% 0 0 34%', [judul('Read this first')], { latar: 'aksen', tegak: 'akhir', isian: `64px 64px ${B}` })]],
  ['Two sides', 2, [zona('0 50% 0 0', [teks('subjudul', 'What looks busy')], { tegak: 'awal', isian: `${A} 40px ${B} 72px` }), zona('0 0 0 50%', [teks('subjudul', 'What actually moves')], { latar: 'gelap', tegak: 'akhir', isian: `${A} 40px ${B} 56px` })]],
  ['Photo above, title below', 1, [zonaFoto('0 0 42% 0'), zona(`61% ${M} ${B} ${M}`, [judul('Third meeting today')], { tegak: 'akhir' })], 'gelap'],
  ['Offset photo', 2, [zonaFoto('0 0 34% 38%'), zona(`${A} 66% 36% 72px`, [teks('label', 'Story')]), zona(`68% ${M} ${B} 72px`, [teks('subjudul', 'Three weeks, no meetings')], { tegak: 'akhir' })]],
  ['Question mark', 2, [zona(`${A} 0 ${B} 56%`, [teks('raksasa', '?', { px: 860, warna: 'aksen' })]), zona(`${A} 42% ${B} ${M}`, [teks('subjudul', 'Who owns this')], { tegak: 'akhir' })], 'gelap'],
  ['Number and title', 2, [zona(`${A} 58% ${B} 72px`, [teks('raksasa', '5', { px: 440 })], { tegak: 'akhir' }), zona(`${A} 72px ${B} 46%`, [teks('subjudul', 'signs your meeting should be a message')], { tegak: 'akhir' })], 'netral'],
  ['Contents cover', 1, [zona(UTUH, [judul('A short guide to meetings'), daftar('garis', [['Before'], ['During'], ['After']])], { tegak: 'sebar' })], 'gelap'],
  ['Crossed-out myth', 1, [zona(UTUH, [teks('besar', [{ isi: 'Meetings take an hour', coret: true }]), judul('Fifteen minutes is enough')], { tegak: 'akhir' })]],
  ['Opening quote', 1, [zona(UTUH, [judul('“I’ll let you know.”'), teks('besar', 'The sentence that slowly kills projects.')], { tegak: 'sebar' })], 'aksen'],
  ['Vertical title', 2, [zona('0 68% 0 0', [teks('raksasa', 'Stop', { vertikal: true })], { latar: 'aksen', tegak: 'akhir', isian: `${A} 0 ${B} 72px` }), zona(`${A} ${M} ${B} 40%`, [judul('before you burn out'), garis(), teks('keterangan', 'Seven signs you’ve taken on too much.')], { tegak: 'sebar' })]],
  ['Tilted card', 1, [kartu('20% 14% 24% 14%', [teks('label', 'Old notes')], { putar: -7 }), kartu('22% 12% 22% 12%', [judul('What work never teaches you'), teks('keterangan', 'Five things, two minutes')], { latar: 'gelap', putar: 3, tegak: 'sebar', isian: '72px' })]],
  ['Magazine cover', 3, [zona(`${A} ${M} 66% ${M}`, [teks('raksasa', 'FOCUS'), garis()]), zonaFoto(`34% ${M} 34% ${M}`), zona(`69% ${M} ${B} ${M}`, [kolom([teks('keterangan', 'Why you get distracted')], [teks('keterangan', 'The two-hour morning rule')], [teks('keterangan', 'How to say not now')])])]],
  ['Stepped words', 1, [zona(`${A} 30% 66% ${M}`, [judul('Start.')]), zona(`38% 14% 46% 26%`, [judul('Fail.')]), zona(`57% 0 0 42%`, [judul('Repeat.'), teks('keterangan', 'Keep going until it works.')], { latar: 'aksen', isian: `64px ${M} ${B} 64px`, tegak: 'sebar' })]],
  ['Big circle', 1, [lingkaran('17% 8% auto 8%', [teks('label', 'Short guide', { rata: 'tengah' }), judul('Handling your first paycheck', { rata: 'tengah' })], { latar: 'gelap', isian: '96px' })], 'netral'],
  ['Note window', 1, [zona(`18% ${M} 74% ${M}`, [teks('label', 'todays-note.txt')], { latar: 'gelap', tegak: 'tengah', isian: '0 40px' }), zona(`26% ${M} 20% ${M}`, [judul('Small things I learned too late')], { garisTepi: 'penuh', tegak: 'akhir', isian: '56px 40px' })], 'netral'],
  ['Incoming chat', 1, [zona(`${A} ${M} 48% ${M}`, [teks('paragraf', 'Hey, are you busy?', { kotak: 'netral', lebar: 62 }), teks('paragraf', 'It’ll be quick', { kotak: 'netral', lebar: 56 }), teks('paragraf', 'Sure, what’s up?', { kotak: 'aksen', lebar: 46, sisi: 'kanan' })]), zona(`56% 0 0 0`, [judul('How to say no without the guilt')], { latar: 'gelap', tegak: 'akhir', isian: `64px ${M} ${B}` })]],
  ['Collage and title', 2, [zonaFoto('0 40% 58% 0'), zonaFoto('0 0 72% 61%'), zonaFoto('29% 0 34% 61%'), zona('43% 40% 0 0', [judul('A day in a small kitchen')], { latar: 'aksen', tegak: 'akhir', isian: `48px 40px ${B} ${M}` }), zona(`67% ${M} ${B} 64%`, [teks('keterangan', 'From 4 am until closing.')])]],
  ['Icon off the edge', 1, [zona('-6% -14% 48% 34%', [icon('clock', { px: 820, warna: 'aksen' })]), zona(`56% ${M} ${B} ${M}`, [judul('Where does your time leak?')], { tegak: 'akhir' })], 'gelap'],
]);

kelompok('polos', [
  ['Large text', 1, [zona(UTUH, [teks('subjudul', PARAGRAF, { tebal: false })], { tegak: 'akhir' })]],
  ['Full text', 1, [zona(UTUH, [paragraf(PARAGRAF), paragraf(PARAGRAF_DUA), paragraf(PARAGRAF_TIGA), paragraf(PARAGRAF), paragraf(PARAGRAF_DUA)])]],
  ['Two paragraphs', 1, [zona(UTUH, [teks('besar', PARAGRAF), garis(), teks('besar', PARAGRAF_DUA)], { tegak: 'sebar' })]],
  ['Two text columns', 2, [zona(`${A} 52% ${B} ${M}`, [paragraf(`${PARAGRAF} ${PARAGRAF_DUA}`)]), zona(`${A} ${M} ${B} 52%`, [paragraf(`${PARAGRAF_TIGA} ${PARAGRAF}`)])]],
  ['Three text columns', 3, [zona(UTUH, [kolom([teks('keterangan', PARAGRAF)], [teks('keterangan', PARAGRAF_DUA)], [teks('keterangan', PARAGRAF)])], { tegak: 'akhir' })]],
  ['Drop cap', 2, [zona(`${A} 70% 50% ${M}`, [teks('raksasa', 'S', { px: 440, warna: 'aksen' })]), zona(`${A} ${M} 50% 38%`, [paragraf('ometimes it isn’t the work that stops you. It’s not knowing what the work is for. Tired with a purpose feels different.')], { tegak: 'tengah' }), zona(`54% ${M} ${B} ${M}`, [paragraf(PARAGRAF_DUA), paragraf(PARAGRAF_TIGA)])]],
  ['Growing text', 1, [zona(UTUH, [teks('keterangan', 'It starts as a small habit.'), paragraf('Then it’s how you work.'), teks('besar', 'Then it’s how you think.'), teks('subjudul', 'Then it’s who you are.')], { tegak: 'sebar' })]],
  ['Text on a card', 1, [kartu(`${A} ${M} ${B} ${M}`, [paragraf(PARAGRAF), paragraf(PARAGRAF_DUA), teks('judulkecil', 'Start by writing the name.')], { latar: 'terang', tegak: 'tengah', isian: '72px' })], 'netral'],
  ['Letter', 1, [zona(UTUH, [teks('label', 'To anyone just starting,'), garis(), paragraf(PARAGRAF), paragraf(PARAGRAF_DUA), paragraf('Yours,'), teks('judulkecil', 'Alex')], { tegak: 'sebar' })]],
  ['One sentence', 1, [zona('0 0 0 5%', [teks('subjudul', 'You’re not short on time. You say yes too often.')], { latar: 'terang', tegak: 'tengah', isian: `${A} ${M} ${B} 72px` })], 'aksen'],
]);

kelompok('isi', [
  ['Title and body', 1, [zona(UTUH, [judul('Notes help you remember. **They don’t get it done.**'), paragraf()], { tegak: 'akhir' })]],
  ['Title and two columns', 2, [zona(`${A} ${M} 52% ${M}`, [judul('Tidy isn’t the same as **done.**')]), zona(`52% 52% ${B} ${M}`, [garis(), teks('judulkecil', 'Notes'), paragraf(PARAGRAF)]), zona(`52% ${M} ${B} 52%`, [garis(), teks('judulkecil', 'Actions'), paragraf(PARAGRAF_DUA)])]],
  ['Title and three columns', 3, [zona(`${A} 20% 50% ${M}`, [judul('Every decision needs three things')]), zona(`56% ${M} ${B} ${M}`, [kolom([garis(), teks('judulkecil', 'Name'), teks('keterangan', 'A person, not a team.')], [garis(), teks('judulkecil', 'Date'), teks('keterangan', 'When to check, not when it’s perfect.')], [garis(), teks('judulkecil', 'Proof'), teks('keterangan', 'A sign other people can see.')])])]],
  ['Title on the side', 2, [zona(`${A} 64% ${B} 72px`, [teks('judulkecil', 'A memory aid')]), zona(`${A} ${M} ${B} 40%`, [paragraf(PARAGRAF), paragraf(PARAGRAF_DUA)])]],
  ['Title on a color block', 1, [zona('0 0 42% 0', [judul('Nobody owns the follow-up')], { tegak: 'akhir', latar: 'gelap', isian: `${A} ${M} 72px` }), zona(`63% ${M} ${B} ${M}`, [paragraf()])]],
  ['Big title and footnote', 1, [zona(`${A} ${M} 42% ${M}`, [judul('It’s Friday and nobody has started')]), zona(`64% ${M} ${B} 44%`, [garis(), paragraf(PARAGRAF_DUA)], { tegak: 'akhir' })]],
  ['Text and side note', 2, [zona(`${A} 22% 50% ${M}`, [teks('subjudul', 'Notes are a memory aid')], { tegak: 'akhir' }), zona(`55% 68% ${B} ${M}`, [garis(), teks('keterangan', 'If everyone takes notes, who decides?')]), zona(`55% ${M} ${B} 38%`, [paragraf()])]],
  ['Stepped paragraphs', 2, [zona(`${A} 36% 50% ${M}`, [teks('judulkecil', 'At first'), paragraf(PARAGRAF)]), zona(`52% ${M} ${B} 36%`, [teks('judulkecil', 'In the end'), paragraf(PARAGRAF_DUA)], { tegak: 'akhir' })]],
  ['Word definition', 1, [zona(`${A} ${M} 56% ${M}`, [teks('label', 'noun'), teks('raksasa', 'pause')], { tegak: 'akhir' }), zona(`47% ${M} ${B} ${M}`, [garis(), teks('besar', 'Empty time you leave empty on purpose.'), teks('keterangan', 'Example: she took a ten-minute pause after the meeting before opening her laptop.', { miring: true })], { tegak: 'sebar' })]],
  ['Text and key point', 1, [zona(`${A} ${M} 42% ${M}`, [teks('subjudul', 'Why plans fall apart'), paragraf(PARAGRAF_DUA)]), kartu(`62% ${M} ${B} ${M}`, [teks('label', 'The point'), teks('judulkecil', 'A plan without a name is just a hope.')], { latar: 'aksen', tegak: 'sebar', isian: '48px' })]],
  ['Problem and solution', 1, [kartu(`${A} 22% 48% ${M}`, [teks('label', 'The problem'), teks('besar', 'Everything looks important.')], {}), kartu(`46% ${M} ${B} 22%`, [teks('label', 'Try this'), teks('subjudul', 'Pick the one that hurts most if it’s late.')], { latar: 'gelap', tegak: 'sebar' })]],
  ['Chapter divider', 1, [zona('0 0 36% 0', [teks('raksasa', '02', { px: 900 })], { latar: 'aksen', tegak: 'akhir', isian: `${A} ${M} 0` }), zona(`69% ${M} ${B} ${M}`, [judul('The hard part')])], 'gelap'],
  ['One point per card', 1, [zona(`${A} ${M} 74% ${M}`, [teks('label', 'Sign 3 of 7')]), kartu(`22% ${M} ${B} ${M}`, [icon('zap', { px: 160 }), judul('You’re working but not moving'), paragraf('The calendar is full and the list never shrinks.')], { latar: 'gelap', tegak: 'sebar', isian: '72px' })]],
  ['Three stacked cards', 1, [kartu(`${A} 16% 62% ${M}`, [teks('judulkecil', 'What you know'), teks('keterangan', 'Habits, skills, experience.')], { sudut: 20, isian: '40px' }), kartu(`40% 12% 38% 13%`, [teks('judulkecil', 'What you know you don’t know'), teks('keterangan', 'You can look this up.')], { latar: 'variasi', sudut: 20, isian: '40px' }), kartu(`64% ${M} ${B} 17%`, [teks('judulkecil', 'What you don’t notice'), teks('keterangan', 'You need other people for this.')], { latar: 'aksen', sudut: 20, isian: '40px' })]],
  ['Glossary: two terms', 1, [zona(`${A} ${M} 74% ${M}`, [teks('subjudul', 'Two words people mix up')]), kartu(`30% ${M} 39% ${M}`, [teks('judulkecil', 'Urgent'), paragraf('Needs an answer today.')], { tegak: 'tengah' }), kartu(`63% ${M} ${B} ${M}`, [teks('judulkecil', 'Important'), paragraf('Changes something once it’s done.')], { latar: 'aksen-muda', tegak: 'tengah', isian: '32px 56px' })]],
]);

kelompok('gambar', [
  ['Photo fading into text', 1, [zonaFoto('0', { efek: { arah: 'bawah', kuat: 100, jangkau: 80 } }), zona(`62% ${M} ${B} ${M}`, [teks('subjudul', 'The room before anyone arrived'), paragraf('Ten chairs, one screen, and no agenda.', { warna: 'kuat' })], { tegak: 'akhir' })]],
  ['Full photo', 1, [zonaFoto('0')]],
  ['Photo on top', 1, [zonaFoto('0 0 46% 0'), zona(`58% ${M} ${B} ${M}`, [teks('subjudul', 'Monday morning, three meetings'), paragraf('Everyone came, everyone took notes, everyone agreed.')])]],
  ['Photo at the bottom', 1, [zona(`${A} ${M} 55% ${M}`, [judul('Three meetings, **zero decisions.**')]), zonaFoto('50% 0 0 0')]],
  ['Photo on the side', 2, [zonaFoto(`${A} 54% 0 0`), zona(`${A} 72px ${B} 51%`, [teks('subjudul', 'First one in'), paragraf(PARAGRAF_DUA)], { tegak: 'akhir' })], 'variasi'],
  ['Photo and two columns', 2, [zonaFoto('0 0 48% 0'), zona(`57% ${M} ${B} ${M}`, [kolom([paragraf(PARAGRAF)], [paragraf(PARAGRAF_DUA)])])]],
  ['Small photo, big title', 2, [zona(`${A} ${M} 36% ${M}`, [judul('Someone took notes. Nobody started.')]), zonaFoto('66% 0 0 56%'), zona(`68% 50% ${B} ${M}`, [teks('keterangan', 'Second floor meeting room, Monday morning')], { tegak: 'akhir' })]],
  ['Photo and caption', 1, [zonaFoto(`${A} ${M} 30% ${M}`), zona(`73% ${M} ${B} ${M}`, [teks('keterangan', 'Monday morning. Three meetings, one room, and nobody left with a task.')])]],
  ['Two photos', 2, [zonaFoto(`${A} 36% 44% 0`), zonaFoto('34% 0 26% 67%'), zona(`62% 36% ${B} ${M}`, [teks('subjudul', 'Same room, two weeks later')])]],
  ['Three photos in a row', 3, [zona(`${A} ${M} 62% ${M}`, [judul('Three rooms, one problem')]), zonaFoto('44% 67.2% 0 0'), zonaFoto('44% 33.6% 0 33.6%'), zonaFoto('44% 0 0 67.2%')]],
  ['One large, two small', 2, [zonaFoto('0 0 42% 0'), zonaFoto('59.2% 66% 0 0'), zonaFoto('59.2% 32% 0 35%'), zona(`62% 40px ${B} 70.5%`, [teks('keterangan', 'Monday, Wednesday, Friday. Same people.')])]],
  ['Four photo grid', 2, [zonaFoto('0 50.4% 50.3% 0'), zonaFoto('0 0 50.3% 50.4%'), zonaFoto('50.3% 50.4% 0 0'), zonaFoto('50.3% 0 0 50.4%')]],
  ['Polaroid', 1, [kartu('15% 16% 18% 16%', [foto({ px: 700 }), paragraf('Day one. No idea what I was doing.', { rata: 'tengah' })], { latar: 'terang', putar: -4, sudut: 8, isian: '40px 40px 32px', tegak: 'sebar' })], 'gelap'],
  ['Phone screen and story', 2, [zona(`${A} 50% ${B} ${M}`, [teks('subjudul', 'The new look'), paragraf('Show one part and explain it here.')], { tegak: 'sebar' }), { ...zonaFoto(`13% ${M} 13% 54%`), sudut: 56, garisTepi: 'penuh' }]],
  ['Stacked photos', 1, [zonaFoto(`12% 30% 50% ${M}`), { ...zonaFoto(`34% ${M} 31% 40%`), putar: 3 }, zona(`74% ${M} ${B} ${M}`, [teks('judulkecil', 'Before and after the rebuild')])], 'netral'],
  ['Before and after slider', 2, [zonaFoto('0 50% 28% 0'), zonaFoto('0 0 28% 50%'), zona('0 49.6% 28% 49.6%', [], { latar: 'gelap' }), lingkaran('30% 43.5% auto 43.5%', [icon('chevrons-left-right', { px: 72, rata: 'tengah' })], { latar: 'gelap', isian: '16px' }), zona(`75% ${M} ${B} ${M}`, [kolom([teks('label', 'Before'), teks('judulkecil', 'Cables everywhere')], [teks('label', 'After'), teks('judulkecil', 'One clean desk')])], { tegak: 'tengah' })]],
]);

kelompok('langkah', [
  ['Diagonal steps', 1, [
    zona(`${A} 46% 58% ${M}`, [teks('label', 'Step 1'), teks('subjudul', 'Write the name')]),
    zona(`38% 26% 36% 28%`, [teks('label', 'Step 2'), teks('subjudul', 'Set a date')]),
    zona('62% 0 0 46%', [teks('label', 'Step 3'), teks('subjudul', 'Check together')], { latar: 'aksen', isian: `56px ${M} ${B} 56px` })]],
  ['One step, full slide', 2, [zona('0 62% 0 0', [teks('raksasa', '1', { px: 700 })], { latar: 'aksen', tegak: 'akhir', isian: `${A} 0 ${B} ${M}` }), zona(`${A} ${M} ${B} 46%`, [teks('subjudul', 'Turn off notifications'), paragraf('All of them, not just the noisy ones. Turn them back on at lunch.')], { tegak: 'sebar' })]],
  ['Step and photo', 1, [zonaFoto('0 0 42% 0'), kartu(`48% 62% 34% ${M}`, [teks('raksasa', '2')], { latar: 'aksen', sudut: 0, isian: '24px 40px', tegak: 'tengah' }), zona(`69% ${M} ${B} ${M}`, [teks('judulkecil', 'Slice it thin'), paragraf('So it all cooks at the same time.')])]],
  ['Vertical timeline', 1, [zona(UTUH, [teks('label', 'Project story'), judul('How the handbook got written'), linimasa('titik', 'tegak', [['Week 1', 'Collect questions', 'Every question a new person asked went into one page.', 'selesai'], ['Week 2', 'Answer the top ten', 'Short answers first, long ones only when asked.', 'selesai'], ['Week 3', 'Let someone new read it', 'Where they stopped, we rewrote.', 'kini'], ['Week 4', 'Put a name on it', 'One owner who updates it monthly.']]), teks('keterangan', 'Sample story')], { tegak: 'sebar' })], 'terang', ['infographic', 'story']],
  ['Horizontal timeline', 1, [zona(`${A} ${M} 55% ${M}`, [teks('subjudul', 'From idea to **first customer**'), paragraf('Four small steps. Each one has to be finished before the next starts.')]), zona(`52% ${M} ${B} ${M}`, [linimasa('nomor', 'datar', [['Jan', 'Listen', 'Ten short talks.', 'selesai'], ['Feb', 'Sketch', 'One page offer.', 'selesai'], ['Mar', 'Test', 'Three paying tries.', 'kini'], ['Apr', 'Open', 'Tell everyone.']])], { tegak: 'tengah' })], 'terang', ['infographic', 'process']],
  ['Timeline', 1, [zona(UTUH, [teks('subjudul', 'A week after the meeting'), daftar('waktu', [['Monday', 'Everyone agrees.'], ['Wednesday', 'Everyone waits.'], ['Friday', 'We notice nobody started.']])], { tegak: 'sebar' })]],
  ['Four steps', 2, [zona(`${A} ${M} 72% ${M}`, [teks('subjudul', 'Coffee at home')]), ...[['1', 'Grind', '30%', '51%', '44%', M, 'netral'], ['2', 'Brew', '30%', M, '44%', '51%', 'netral'], ['3', 'Wait', '58%', '51%', B, M, 'netral'], ['4', 'Drink', '58%', M, B, '51%', 'aksen']].map(([angka, nama, atas, kanan, bawah, kiri, latar]) => kartu(`${atas} ${kanan} ${bawah} ${kiri}`, [judul(angka), teks('judulkecil', nama)], { latar, tegak: 'sebar', isian: '32px 40px' }))]],
  ['Rising stairs', 3, [zona(`${A} 36% 62% ${M}`, [teks('subjudul', 'Slow, but going up')]), zona('66% 66.6% 0 0', [teks('judulkecil', 'Try')], { latar: 'netral', isian: `40px 24px ${B} ${M}` }), zona('48% 33.3% 0 33.3%', [teks('judulkecil', 'Regular'), teks('keterangan', 'Two weeks')], { latar: 'variasi', isian: `40px 24px ${B} 40px` }), zona('24% 0 0 66.6%', [teks('judulkecil', 'Fluent'), teks('keterangan', 'Two months')], { latar: 'aksen', isian: `40px 24px ${B} 40px` })]],
  ['Horizontal flow', 3, [zona(`${A} ${M} 56% ${M}`, [judul('From idea to done')]), zona(`50% ${M} ${B} ${M}`, [kolom(...[['pencil', 'Write', 'Everything first.'], ['list-checks', 'Pick', 'Just one.'], ['send', 'Send', 'Today.']].map(([namaIcon, nama, isi]) => [icon(namaIcon), garis(), teks('judulkecil', nama), teks('keterangan', isi)]))], { tegak: 'tengah' })], 'gelap'],
  ['Recipe: ingredients and steps', 2, [zona(`${A} ${M} 72% ${M}`, [teks('label', 'Recipe'), teks('subjudul', 'Fried rice for one')]), kartu(`31% 60% ${B} ${M}`, [teks('label', 'Ingredients'), paragraf('1 plate cold rice\n2 eggs\n2 shallots\nSoy sauce')], { isian: '32px' }), zona(`31% ${M} ${B} 44%`, [daftar('waktu', [['Fry', 'Shallots until golden.'], ['Scramble', 'Eggs in the same pan.'], ['Toss', 'Rice and sauce, high heat.']])])]],
  ['Levels', 1, [zona(`${A} ${M} 74% ${M}`, [teks('subjudul', 'Which level are you on?')]), ...[['Notice', `30% 46% 58% ${M}`, 'netral'], ['Try', `44% 32% 44% ${M}`, 'aksen-muda'], ['Repeat', `58% 18% 30% ${M}`, 'variasi-muda'], ['Teach', `72% ${M} ${B} ${M}`, 'aksen']].map(([nama, letakBatang, latar], i) => kartu(letakBatang, [teks('judulkecil', `Level ${i + 1}: ${nama}`)], { latar, sudut: 16, tegak: 'tengah', isian: '0 32px' }))]],
]);

kelompok('daftar', [
  ['Big numbers', 1, [zona(UTUH, [teks('subjudul', 'Every decision needs three things'), daftar('angka', TIGA_POIN)], { tegak: 'sebar' })]],
  ['Ruled list', 1, [zona(`${A} ${M} 62% ${M}`, [judul('Three things for Monday')]), zona(`44% ${M} ${B} 30%`, [daftar('garis', TIGA_POIN)], { tegak: 'akhir' })], 'gelap'],
  ['Icon list', 1, [zona(UTUH, [teks('subjudul', 'What every decision needs'), daftar('icon', TIGA_POIN)], { tegak: 'sebar' })]],
  ['Checklist', 1, [zona(UTUH, [judul('Before the meeting ends'), daftar('ceklis', [['A name'], ['A date'], ['Proof it’s done'], ['Everyone heard it']])], { tegak: 'sebar' })], 'netral'],
  ['Three icon columns', 3, [zona(`${A} ${M} 56% ${M}`, [judul('Name, date, proof')]), zona(`52% ${M} ${B} ${M}`, [kolom(...TIGA_POIN.map(([nama, isi, namaIcon]) => [icon(namaIcon), teks('judulkecil', nama), teks('keterangan', isi)]))], { tegak: 'akhir' })]],
  ['Four point grid', 2, [
    zona('0 50% 50% 0', [teks('judulkecil', 'One name'), paragraf(PARAGRAF_PENDEK)], { tegak: 'akhir', isian: `${A} 40px 56px 72px` }),
    zona('0 0 50% 50%', [teks('judulkecil', 'One date'), paragraf('When to check again.')], { latar: 'netral', tegak: 'akhir', isian: `${A} 40px 56px 56px` }),
    zona('50% 50% 0 0', [teks('judulkecil', 'One proof'), paragraf('Others can see it.')], { latar: 'gelap', isian: `56px 40px ${B} 72px` }),
    zona('50% 0 0 50%', [teks('judulkecil', 'One place'), paragraf('So nothing gets lost.')], { latar: 'variasi', isian: `56px 40px ${B} 56px` })]],
  ['Layered bands', 1, [
    zona('0 0 78% 0', [teks('judulkecil', 'The task is late')], { tegak: 'akhir', isian: `0 ${M} 40px` }),
    zona('22% 0 60% 0', [teks('judulkecil', 'Everyone thought someone else had it')], { latar: 'netral', tegak: 'tengah', isian: `0 ${M}` }),
    zona('40% 0 42% 0', [teks('judulkecil', 'No owner was written down')], { latar: 'variasi', tegak: 'tengah', isian: `0 ${M}` }),
    zona('58% 0 0 0', [judul('Nobody owns it')], { latar: 'gelap', isian: `64px ${M} ${B}` })]],
  ['Checklist card', 1, [zona(`${A} ${M} 70% ${M}`, [teks('subjudul', 'Before you leave')]), kartu(`28% 13% ${B} 13%`, [daftar('ceklis', [['Wallet and keys'], ['Water bottle'], ['Charger'], ['Tell someone at home']])], { latar: 'terang', putar: -2, tegak: 'tengah', isian: '56px' })], 'netral'],
  ['Two lists', 2, [zona(`${A} ${M} 68% ${M}`, [teks('subjudul', 'What’s in my work bag')]), zona(`34% ${M} ${B} ${M}`, [kolom([teks('label', 'Every day'), daftar('garis', [['Laptop'], ['Notebook'], ['Earphones'], ['Pen']])], [teks('label', 'If needed'), daftar('garis', [['HDMI cable'], ['Jacket'], ['Umbrella'], ['Medicine']])])])]],
  ['Three color cards', 3, [zona(`${A} ${M} 62% ${M}`, [judul('Three kinds of tired')]), kartu(`42% 67% ${B} ${M}`, [icon('zap'), teks('judulkecil', 'Body'), teks('keterangan', 'Needs sleep.')], { tegak: 'sebar', isian: '32px' }), kartu(`42% 35.5% ${B} 35.5%`, [icon('target'), teks('judulkecil', 'Mind'), teks('keterangan', 'Needs a break.')], { latar: 'gelap', tegak: 'sebar', isian: '32px' }), kartu(`42% ${M} ${B} 67%`, [icon('heart'), teks('judulkecil', 'Heart'), teks('keterangan', 'Needs a talk.')], { latar: 'aksen', tegak: 'sebar', isian: '32px' })]],
  ['Photo and points', 2, [zonaFoto('0 60% 0 0'), zona(`${A} ${M} ${B} 46%`, [teks('subjudul', 'What I check each morning'), daftar('garis', [['The weather'], ['One main task'], ['Who’s waiting on me']])], { tegak: 'sebar' })]],
  ['Ranking', 1, [zona('0 0 58% 0', [teks('label', 'Number one'), judul('Enough sleep')], { latar: 'aksen', tegak: 'akhir', isian: `${A} ${M} 56px` }), zona('42% 0 36% 0', [teks('subjudul', '2. Walking')], { latar: 'netral', tegak: 'tengah', isian: `0 ${M}` }), zona(`67% ${M} ${B} ${M}`, [teks('judulkecil', '3. Regular meals'), paragraf('4. Fewer notifications')])]],
]);

const BANDING_KIRI = [['Who', 'The team will handle it'], ['When', 'As soon as possible'], ['Done when', 'It looks fine']];
const BANDING_KANAN = [['Who', 'Rina owns it'], ['When', 'Thursday, 10 am'], ['Done when', 'Draft is sent']];
kelompok('banding', [
  ['Left and right split', 2, [zona('0 50% 0 0', [teks('subjudul', 'Vague', { tebal: false }), daftar('garis', BANDING_KIRI)], { tegak: 'sebar', isian: `${A} 40px ${B} 72px` }), zona('0 0 0 50%', [teks('subjudul', 'Clear'), daftar('garis', BANDING_KANAN)], { latar: 'gelap', tegak: 'sebar', isian: `${A} 40px ${B} 56px` })]],
  ['Top and bottom split', 1, [zona('0 0 56% 0', [judul('Meetings keep going', { tebal: false })], { tegak: 'akhir', isian: `${A} ${M} 64px` }), zona('44% 0 0 0', [judul('Decisions don’t')], { latar: 'gelap', isian: `64px ${M} ${B}` })]],
  ['Before and after', 1, [zona('0 0 50% 0', [teks('label', 'Before'), teks('besar', '“The team will handle it, as soon as possible.”')], { latar: 'netral', tegak: 'akhir', isian: `${A} ${M} 72px` }), zona('50% 0 0 0', [teks('label', 'After'), teks('subjudul', '“Rina owns it. We check Thursday at 10.”')], { isian: `72px ${M} ${B}` })]],
  ['Small versus big', 1, [zona(`${A} ${M} 66% ${M}`, [teks('label', 'Before'), teks('besar', 'The team will handle it.')]), zona('37% 0 0 0', [teks('label', 'After'), judul('Rina, Thursday at 10')], { latar: 'gelap', isian: `64px ${M} ${B}` })]],
  ['Two photos compared', 2, [zonaFoto('0 50.3% 34% 0'), zonaFoto('0 0 34% 50.3%'), zona(`69% ${M} ${B} ${M}`, [kolom([teks('judulkecil', 'Week one'), paragraf('Everyone took notes.')], [teks('judulkecil', 'Week three'), paragraf('Everyone owns one.')])])]],
  ['Three options', 3, [
    zona('0 66.6% 0 0', [teks('raksasa', 'A'), teks('judulkecil', 'Stay quiet'), teks('keterangan', 'Safe, but nothing changes.')], { tegak: 'sebar', isian: `${A} 32px ${B} 64px` }),
    zona('0 33.3% 0 33.3%', [teks('raksasa', 'B'), teks('judulkecil', 'Remind'), teks('keterangan', 'Works while you’re there.')], { latar: 'netral', tegak: 'sebar', isian: `${A} 32px ${B} 40px` }),
    zona('0 0 0 66.6%', [teks('raksasa', 'C'), teks('judulkecil', 'Name it'), teks('keterangan', 'Works without you.')], { latar: 'aksen', tegak: 'sebar', isian: `${A} 32px ${B} 40px` })]],
  ['Simple table', 3, [zona(UTUH, [teks('subjudul', 'Two ways to end a meeting'), daftar('tabel', [['', 'Vague | Clear'], ['Who', 'Team | Rina'], ['When', 'Soon | Thursday'], ['Done when', 'If okay | Draft sent']])], { tegak: 'sebar' })]],
  ['Myth and fact', 1, [kartu(`${A} 18% 52% ${M}`, [teks('label', 'Myth'), teks('besar', [{ isi: 'Multitasking saves time', coret: true }])], { putar: -3 }), kartu(`46% ${M} ${B} 16%`, [teks('label', 'Fact'), teks('subjudul', 'You’re only switching focus.')], { latar: 'gelap', tegak: 'sebar', putar: 2 })]],
  ['Do and don’t', 2, [zona(`${A} ${M} 72% ${M}`, [teks('subjudul', 'When giving feedback')]), kartu(`30% 51% ${B} ${M}`, [icon('check', { px: 100 }), teks('judulkecil', 'Do'), daftar('garis', [['Give an example'], ['Leave time to reply']])], { tegak: 'sebar', isian: '40px' }), kartu(`30% ${M} ${B} 51%`, [icon('x', { px: 100 }), teks('judulkecil', 'Don’t'), daftar('garis', [['In front of others'], ['Bring up the past']])], { latar: 'gelap', tegak: 'sebar', isian: '40px' })]],
  ['Two overlapping circles', 2, [lingkaran(`15% 33% auto ${M}`, [teks('judulkecil', 'What you like')], { garisTepi: 'penuh', tegak: 'awal', isian: '150px 110px 0 110px' }), lingkaran(`42% ${M} auto 33%`, [teks('judulkecil', 'What people need', { rata: 'kanan' })], { garisTepi: 'penuh', tegak: 'akhir', isian: '0 110px 120px 190px' }), zona('47% 36% 40% 36%', [teks('judulkecil', 'Start here', { rata: 'tengah', warna: 'aksen' })], { tegak: 'tengah' })]],
  ['Expectation and reality', 2, [zonaFoto('0 50.3% 26% 0'), zona('0 0 26% 50.3%', [teks('label', 'Reality'), judul('Three hours picking a font')], { latar: 'gelap', tegak: 'akhir', isian: `${A} 0 56px 56px` }), zona(`77% ${M} ${B} ${M}`, [teks('keterangan', 'Expectation: one hour, all done.')])]],
  ['Pros and cons with totals', 2, [zona(`${A} ${M} 74% ${M}`, [teks('subjudul', 'Should we meet daily?')]), zona(`30% 52% 30% ${M}`, [teks('label', 'Pros'), daftar('ceklis', [['Quick answers'], ['Fewer surprises']])]), zona(`30% ${M} 30% 52%`, [teks('label', 'Cons'), daftar('garis', [['Breaks focus'], ['Same news twice'], ['Runs long']])]), kartu(`73% 52% ${B} ${M}`, [teks('judulkecil', '2 for', { rata: 'tengah' })], { latar: 'aksen-muda', tegak: 'tengah', isian: '24px' }), kartu(`73% ${M} ${B} 52%`, [teks('judulkecil', '3 against', { rata: 'tengah' })], { tegak: 'tengah', isian: '24px' })]],
  ['Myth list', 1, [zona(`${A} ${M} 74% ${M}`, [teks('subjudul', 'Three myths about focus')]), ...[[`27% ${M} 53% ${M}`, 'Busy means productive', 'Busy only means busy.'], [`49% ${M} 31% ${M}`, 'You can do two things', 'You switch between them.'], [`71% ${M} ${B} ${M}`, 'Breaks waste time', 'They keep the next hour usable.']].map(([letakKartu, mitos, fakta]) => kartu(letakKartu, [teks('judulkecil', [{ isi: mitos, coret: true }]), paragraf(fakta)], { tegak: 'tengah', isian: '16px 40px' }))]],
  ['Comparison table', 3, [zona(UTUH, [teks('label', 'Pick what fits'), judul('Basic or Team?'), tabel('garis', [['Feature', 'Basic', 'Team'], ['Seats', '1', '5'], ['Projects', '3', 'Unlimited'], ['Comments', '[v]', '[v]'], ['Version history', '[x]', '[v]'], ['Priority help', '[x]', '[v]']], { sorotKolom: 2 }), teks('keterangan', 'Sample data. Check current plans before you post.')], { tegak: 'sebar' })], 'terang', ['infographic', 'pricing']],
  ['Before and after chat', 2, [zona(`${A} ${M} 62% ${M}`, [teks('subjudul', 'Same question, **two weeks apart**')]), zona(`40% 52% ${B} ${M}`, [teks('label', 'Before'), balon('“Who was doing this again?”'), teks('keterangan', 'Three people thought it was someone else.')], { tegak: 'akhir' }), zona(`40% ${M} ${B} 52%`, [teks('label', 'After'), balon('“Mine. Friday, 3 pm.”', { kotak: 'aksen', ekor: 'bawah-kanan' }), teks('keterangan', 'One name next to every line.')], { tegak: 'akhir' })], 'terang', ['story', 'bubble', 'before and after']],
]);

kelompok('tanya', [
  ['One question, one answer', 1, [zona('0 0 52% 0', [teks('label', 'Often asked'), teks('subjudul', 'Is it too late for me to start?')], { latar: 'netral', tegak: 'akhir', isian: `${A} ${M} 56px` }), zona(`54% ${M} ${B} ${M}`, [teks('judulkecil', 'No.', { warna: 'aksen' }), paragraf('You’re only late compared with the old plan. Make a new one.')], { tegak: 'awal' })]],
  ['Q and A letters', 2, [zona(`${A} 74% 52% ${M}`, [teks('raksasa', 'Q')]), zona(`${A} ${M} 52% 32%`, [teks('besar', 'Where do I start?')]), zona(`52% 74% ${B} ${M}`, [teks('raksasa', 'A', { warna: 'aksen' })]), zona(`52% ${M} ${B} 32%`, [teks('judulkecil', 'With the one you’re avoiding.'), paragraf('It usually matters most.')])]],
  ['Three questions', 1, [zona(UTUH, [teks('subjudul', 'Common questions'), daftar('garis', [['How do I pay?', 'By transfer, in full, up front.'], ['Can I cancel?', 'Yes, up to 3 days before.'], ['Is there a recording?', 'Yes, for a week.']])], { tegak: 'sebar' })]],
  ['Q&A as a chat', 1, [zona(UTUH, [teks('besar', 'What’s different from the old one?', { kotak: 'netral', lebar: 80 }), paragraf('It’s lighter, and you don’t sign up again.', { kotak: 'aksen', lebar: 80, sisi: 'kanan' }), teks('besar', 'Will I lose my old files?', { kotak: 'netral', lebar: 80 }), paragraf('No. Everything moves over.', { kotak: 'aksen', lebar: 64, sisi: 'kanan' })], { tegak: 'tengah' })], 'gelap'],
  ['Quiz with four options', 2, [zona(`${A} ${M} 58% ${M}`, [teks('label', 'Quick quiz'), teks('subjudul', 'What gets a meeting moving?')]), ...[['A', 'A longer agenda', `44% 51% 36% ${M}`], ['B', 'One named owner', `44% ${M} 36% 51%`], ['C', 'More people', `66% 51% ${B} ${M}`], ['D', 'A second meeting', `66% ${M} ${B} 51%`]].map(([huruf, jawaban, letakKartu]) => kartu(letakKartu, [teks('subjudul', huruf, { warna: 'aksen' }), teks('paragraf', jawaban)], { tegak: 'sebar', isian: '28px 32px' }))]],
]);

kelompok('angka', [
  ['Number off the edge', 1, [zona(`${A} 0 45% -36px`, [teks('raksasa', '70%', { px: 540 })]), zona(`62% ${M} ${B} 38%`, [teks('besar', 'of meeting decisions have no owner.'), teks('label', 'Sample data')], { tegak: 'akhir' })]],
  ['Number and explanation', 1, [zona(UTUH, [teks('raksasa', '15', { px: 460 }), teks('subjudul', 'minutes is enough'), paragraf('As long as you decide things instead of repeating reports.')], { tegak: 'akhir' })], 'gelap'],
  ['Two numbers', 2, [zona('0 50% 0 0', [teks('raksasa', '12', { px: 280 }), teks('judulkecil', 'people came')], { tegak: 'akhir', isian: `${A} 32px ${B} 72px` }), zona('0 0 0 50%', [teks('raksasa', '1', { px: 280 }), teks('judulkecil', 'person started')], { latar: 'aksen', tegak: 'akhir', isian: `${A} 32px ${B} 56px` })]],
  ['Three stacked numbers', 1, [zona(UTUH, [teks('raksasa', '3', { tebal: false }), paragraf('meetings every Monday'), garis(), teks('raksasa', '12', { tebal: false }), paragraf('people in the room'), garis(), teks('raksasa', '0', { warna: 'aksen' }), paragraf('who knew where to start')], { tegak: 'sebar' })]],
  ['Three numbers in a row', 3, [zona(`${A} ${M} 55% ${M}`, [judul('One week in numbers')]), zona(`52% ${M} ${B} ${M}`, [kolom(...[['3', 'meetings'], ['12', 'people'], ['0', 'follow-ups']].map(([angka, satuan]) => [garis(), teks('raksasa', angka), paragraf(satuan)]))], { tegak: 'akhir' })]],
  ['Proportion', 1, [zona('0 0 32% 0', [teks('raksasa', '70%', { px: 400 }), teks('besar', 'have no owner')], { latar: 'gelap', tegak: 'akhir', isian: `${A} ${M} 64px` }), zona('68% 0 0 0', [judul('30%'), paragraf('have a clear name')], { latar: 'netral', isian: `56px ${M} 0` })]],
  ['Number in a circle', 1, [lingkaran('13% 20% auto 20%', [teks('raksasa', '3x', { px: 280, rata: 'tengah' })], { latar: 'aksen', isian: '24px' }), zona(`66% ${M} ${B} ${M}`, [teks('subjudul', 'more opens when the title is clear', { rata: 'tengah' })])]],
  ['Four number grid', 2, [
    zona('0 50% 50% 0', [teks('raksasa', '12'), paragraf('clients')], { tegak: 'akhir', isian: `${A} 32px 56px ${M}` }),
    zona('0 0 50% 50%', [teks('raksasa', '40'), paragraf('projects')], { latar: 'gelap', tegak: 'akhir', isian: `${A} 32px 56px 56px` }),
    zona('50% 50% 0 0', [teks('raksasa', '3'), paragraf('years')], { latar: 'netral', isian: `56px 32px ${B} ${M}` }),
    zona('50% 0 0 50%', [teks('raksasa', '1'), paragraf('person')], { latar: 'aksen', isian: `56px 32px ${B} 56px` })]],
]);

const PORSI_CONTOH = [['Repeating reports', '55'], ['Debate', '30'], ['Deciding', '15']];
kelompok('grafik', [
  ['Title and bars', 1, [zona(UTUH, [teks('subjudul', 'Thursday has the most meetings'), grafik('batang'), teks('keterangan', 'Source: sample data')], { tegak: 'sebar' })]],
  ['Title and horizontal bars', 1, [zona(UTUH, [teks('subjudul', 'Where meeting time goes'), grafik('mendatar', PORSI_CONTOH, { satuan: '%' }), teks('keterangan', 'Source: sample data')], { tegak: 'sebar' })]],
  ['Title and line chart', 1, [zona(UTUH, [teks('subjudul', 'Busier towards Friday'), grafik('garis'), teks('keterangan', 'Source: sample data')], { tegak: 'sebar' })], 'gelap'],
  ['Title and donut', 1, [zona(UTUH, [teks('subjudul', 'Very little goes to deciding'), grafik('donat', PORSI_CONTOH, { satuan: '%' }), teks('keterangan', 'Source: sample data')], { tegak: 'sebar' })]],
  ['Big number and chart', 1, [zona('0 0 56% 0', [teks('raksasa', '55%', { px: 340 }), teks('besar', 'of the time goes to repeating reports')], { latar: 'gelap', tegak: 'akhir', isian: `${A} ${M} 56px` }), zona(`50% ${M} ${B} ${M}`, [grafik('mendatar', PORSI_CONTOH, { satuan: '%' })], { tegak: 'akhir' })]],
  ['Chart and explanation', 1, [zona(`${A} ${M} 42% ${M}`, [grafik('batang')]), zona(`64% ${M} ${B} ${M}`, [teks('judulkecil', 'Why Thursday?'), paragraf('That’s when everyone notices Friday is close.')], { tegak: 'akhir' })]],
]);

const KUTIP = (lain) => teks('raksasa', '“', { isiAwal: '“', hiasan: true, px: 340, warna: 'aksen', tinggi: 0.72, ...lain });
kelompok('kutipan', [
  ['Quote on a blurred photo', 1, [zonaFoto('0', { efek: { arah: 'penuh', kuat: 60, blur: 20 } }), zona(UTUH, [teks('subjudul', '“I kept waiting for someone else to say it.”', { rata: 'tengah' }), teks('keterangan', 'Team lead', { rata: 'tengah', warna: 'kuat' })], { tegak: 'tengah' })], 'gelap'],
  ['Large quote', 1, [zona(UTUH, [KUTIP(), judul('If everyone is taking notes, **who is deciding?**'), teks('keterangan', 'Meeting attendee, name withheld')], { tegak: 'akhir' })]],
  ['Quote and portrait', 1, [zona(`${A} ${M} 62% ${M}`, [foto({ bulat: true, px: 335 })]), zona(`42% ${M} ${B} ${M}`, [judul('“I thought they were doing it.”'), teks('keterangan', 'Team member')], { tegak: 'akhir' })], 'netral'],
  ['Quote and photo', 2, [zonaFoto('0 58% 0 0'), zona(`${A} 72px ${B} 47%`, [KUTIP({ px: 260 }), teks('subjudul', 'Nobody asked again until Friday.'), teks('keterangan', 'Team lead')], { tegak: 'akhir' })]],
  ['Conversation', 1, [zona(UTUH, [teks('paragraf', 'Is yesterday’s thing moving?', { kotak: 'netral', lebar: 72 }), teks('paragraf', 'Weren’t you on it?', { kotak: 'gelap', lebar: 72, sisi: 'kanan' }), teks('paragraf', 'I thought the other team was.', { kotak: 'netral', lebar: 72 }), teks('paragraf', 'Okay, so nobody.', { kotak: 'aksen', lebar: 72, sisi: 'kanan' })], { tegak: 'akhir' })]],
  ['Quote and source', 1, [zona('0 0 34% 0', [teks('besar', '“Put the original sentence here, in full, with its meaning intact.”')], { latar: 'netral', tegak: 'akhir', isian: `${A} ${M} 64px` }), zona(`71% ${M} ${B} ${M}`, [kolom([teks('label', 'Source'), teks('judulkecil', 'Book title')], [teks('label', 'Page'), teks('judulkecil', '000')])])]],
  ['Review card', 1, [kartu(`${A} ${M} ${B} ${M}`, [KUTIP({ px: 280 }), teks('besar', 'Put your customer’s words here, exactly as they said them.'), kolom([foto({ bulat: true, px: 200 })], [teks('judulkecil', 'Their name'), teks('keterangan', 'Where they work')])], { latar: 'terang', tegak: 'sebar', isian: '72px' })], 'netral'],
  ['Three reviews', 1, [zona(`${A} ${M} 74% ${M}`, [teks('subjudul', 'What they say')]), kartu(`25% 18% 57% ${M}`, [paragraf('First review.'), teks('label', 'Name')], { isian: '36px 40px', tegak: 'sebar' }), kartu(`45% ${M} 37% 18%`, [paragraf('Second review.'), teks('label', 'Name')], { latar: 'gelap', isian: '36px 40px', tegak: 'sebar' }), kartu(`65% 18% 17% ${M}`, [paragraf('Third review.'), teks('label', 'Name')], { latar: 'aksen', isian: '36px 40px', tegak: 'sebar' })]],
  ['Quote over a photo', 1, [zonaFoto('0 0 30% 0'), kartu(`48% ${M} ${B} ${M}`, [teks('subjudul', '“I just want to leave on time.”'), teks('keterangan', 'Employee, second year')], { latar: 'gelap', tegak: 'sebar' })]],
  ['Book or podcast pick', 2, [zona(`${A} ${M} 76% ${M}`, [teks('label', 'This week’s pick'), teks('judulkecil', 'Worth your evening')]), zonaFoto(`26% 56% 32% ${M}`), zona(`26% ${M} 32% 48%`, [teks('subjudul', 'Title goes here'), teks('keterangan', 'Author or host')], { tegak: 'tengah' }), kartu(`71% ${M} ${B} ${M}`, [paragraf('Why it’s worth it, in two lines.')], { latar: 'aksen-muda', tegak: 'tengah', isian: '32px 48px' })]],
]);

// Quran 94:5, 20:114 and Bukhari 1, copied from their sources. Don't retype them.
const NIAT = 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ';
const NIAT_LANJUT = 'وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى';
const SUMBER_NIAT = 'HR. Bukhari no. 1';
kelompok('arab', [
  ['Arabic quote', 1, [zona(UTUH, [judul('فَإِنَّ مَعَ الْعُسْرِ يُسْرًا', { rata: 'tengah' }), garis(), teks('keterangan', 'QS. Asy-Syarh: 5', { rata: 'tengah' })], { tegak: 'tengah' })], 'gelap'],
  ['Dalil and translation', 1, [zona(UTUH, [teks('label', 'Dalil'), judul('وَقُل رَّبِّ زِدْنِي عِلْمًا', { rata: 'tengah' }), garis(), teks('besar', '“Ya Tuhanku, tambahkanlah ilmu kepadaku.”', { rata: 'tengah' }), teks('keterangan', 'QS. Thaha: 114', { rata: 'tengah' })], { tegak: 'tengah' })]],
  ['Sentence commentary', 1, [zona(`${A} ${M} 64% ${M}`, [teks('subjudul', `==${NIAT}==، ${NIAT_LANJUT}`, { rata: 'tengah' })], { latar: 'netral', tegak: 'tengah', isian: '40px' }), zona(`40% ${M} ${B} ${M}`, [judul(NIAT, { rata: 'tengah' }), garis(), paragraf('Maksudnya: nilai sebuah amal kembali kepada niat pelakunya.'), teks('keterangan', SUMBER_NIAT)], { tegak: 'awal' })]],
  ['Vocabulary table', 1, [zona(UTUH, [judul(NIAT, { rata: 'tengah' }), tabel('garis', [['Kata', 'Arti'], ['إِنَّمَا', 'hanyalah'], ['الْأَعْمَالُ', 'amal-amal'], ['بِ', 'dengan'], ['النِّيَّاتِ', 'niat-niat']]), teks('keterangan', SUMBER_NIAT)], { tegak: 'sebar' })]],
  ['Full Arabic', 1, [zona(UTUH, [teks('subjudul', NIAT), daftar('nomor', [[NIAT_LANJUT], ['فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبُهَا'], ['أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا'], ['فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ']]), teks('keterangan', 'رَوَاهُ الْبُخَارِيُّ')], { tegak: 'sebar' })]],
  ['Lessons from a dalil', 1, [zona(`0 0 62% 0`, [teks('subjudul', NIAT, { rata: 'tengah' }), teks('keterangan', SUMBER_NIAT, { rata: 'tengah' })], { latar: 'gelap', tegak: 'akhir', isian: `${A} ${M} 56px` }), zona(`42% ${M} ${B} ${M}`, [daftar('angka', [['Niat dulu', 'Periksa tujuan sebelum beramal.'], ['Amal yang sama', 'Nilainya bisa berbeda karena niat.'], ['Luruskan lagi', 'Niat perlu dijaga sepanjang amal.']])])]],
]);

kelompok('promo', [
  ['Product and price', 2, [zonaFoto('0 0 38% 0'), zona(`66% 44% ${B} ${M}`, [teks('judulkecil', 'Product name'), teks('keterangan', 'One sentence on what it does.')]), kartu(`56% ${M} 24% 60%`, [teks('label', 'Price'), teks('subjudul', '$00')], { latar: 'aksen', sudut: 0, isian: '40px', tegak: 'sebar' })]],
  ['Discount', 1, [lingkaran('8% -14% auto 42%', [teks('raksasa', '00%', { px: 280, rata: 'tengah' }), teks('judulkecil', 'off', { rata: 'tengah' })], { latar: 'aksen', isian: '40px' }), zona(`68% ${M} ${B} ${M}`, [teks('subjudul', 'Only until Sunday'), paragraf('Put the terms here.')], { tegak: 'akhir' })], 'gelap'],
  ['Three plans', 3, [zona(`${A} ${M} 70% ${M}`, [teks('subjudul', 'Pick your plan')]), ...[['Try', '$0', `36% 67% ${B} ${M}`, 'netral'], ['Regular', '$00', `30% 35.5% ${B} 35.5%`, 'aksen'], ['Team', '$00', `36% ${M} ${B} 67%`, 'netral']].map(([nama, harga, inset, latar]) => kartu(inset, [teks('judulkecil', nama), teks('besar', harga), teks('keterangan', 'List what they get here.')], { latar, tegak: 'sebar', isian: '40px 32px' }))]],
  ['Coupon', 1, [zona(`${A} ${M} 58% ${M}`, [judul('For reading this far')]), zona(`48% ${M} 26% ${M}`, [teks('label', 'Use code', { rata: 'tengah' }), judul('YOURCODE', { rata: 'tengah' })], { garisTepi: 'putus', sudut: 28, tegak: 'tengah', isian: '40px' }), zona(`77% ${M} ${B} ${M}`, [teks('keterangan', 'Valid until this date.', { rata: 'tengah' })])], 'aksen'],
  ['Product benefits', 2, [zona(`${A} ${M} 70% ${M}`, [teks('subjudul', 'Why people come back')]), zonaFoto(`32% 54% ${B} ${M}`), zona(`32% ${M} ${B} 52%`, [daftar('icon', [['Light', '', 'zap'], ['Durable', '', 'shield-check'], ['We deliver', '', 'truck']])], { tegak: 'tengah' })]],
  ['Announcement', 1, [zona('0 0 60% 0', [icon('megaphone', { px: 260 })], { latar: 'aksen', tegak: 'akhir', isian: `${A} ${M} 48px` }), zona(`45% ${M} ${B} ${M}`, [judul('We’re closed for now'), paragraf('From when to when, and what happens to orders.')], { tegak: 'sebar' })]],
  ['Job opening', 1, [zona('0 0 46% 0', [teks('label', 'We’re hiring'), judul('Content writer')], { latar: 'gelap', tegak: 'akhir', isian: `${A} ${M} 56px` }), zona(`59% ${M} ${B} ${M}`, [kolom([teks('label', 'Work from'), teks('judulkecil', 'Anywhere')], [teks('label', 'Start'), teks('judulkecil', 'Next month')]), { ...tombolAjakan('Send your portfolio'), icon: 'arrow-right' }], { tegak: 'sebar' })]],
  ['Price table', 2, [zona(UTUH, [teks('label', 'Price list'), judul('What it costs'), tabel('zebra', [['Service', 'Time', 'Price'], ['Logo check', '2 days', '$40'], ['Slide cleanup', '3 days', '$90'], ['Full deck', '1 week', '$240'], ['Template pack', '1 week', '$180'], ['Team workshop', '1 day', '$350']], { sorotBaris: 3 }), paragraf('Every job starts with a 20 minute call. **You pay after you’ve seen the draft.**')], { tegak: 'sebar' })], 'terang', ['pricing', 'infographic']],
  ['Giveaway', 2, [zona('0 0 64% 0', [teks('label', 'Giveaway'), teks('raksasa', 'Win a desk kit'), teks('keterangan', 'Notebook, two pens and a timer. Three winners.', { warna: 'kuat' })], { latar: 'aksen', tegak: 'akhir', isian: `${A} ${M} 32px` }), zona(`38% ${M} 25% ${M}`, [teks('label', 'How to join'), daftar('nomor', [['Follow this account', 'So we can message you.'], ['Save this post', 'You’ll want the date.'], ['Comment your worst meeting', 'One sentence is enough.'], ['Tag one friend', 'Who needs a quiet desk too.']], { ukuran: -3 })], { tegak: 'tengah' }), zona(`75% ${M} ${B} ${M}`, [kolom([teks('label', 'Deadline'), teks('judulkecil', '31 March, 23:59')], [teks('label', 'Terms'), teks('keterangan', 'One entry per account. We message the winners.')])], { tegak: 'akhir' })], 'terang', ['giveaway', 'event']],
  ['Price comparison table', 3, [zona(`${A} ${M} 74% ${M}`, [teks('subjudul', 'Basic or Team?')]), kartu(`29% ${M} 27% ${M}`, [daftar('tabel', [['', 'Basic | Team'], ['Price', '$00 | $00'], ['Seats', '1 | 5'], ['Help', 'Email | Chat']])], { tegak: 'tengah', isian: '16px 40px' }), zona(`76% ${M} ${B} ${M}`, [{ ...tombolAjakan('Pick a plan at link in bio'), rata: 'tengah' }], { tegak: 'akhir' })]],
]);

kelompok('acara', [
  ['Big date', 2, [zona('0 0 48% 0', [teks('raksasa', '24', { px: 700 })], { latar: 'aksen', tegak: 'akhir', isian: `${A} ${M} 0` }), zona(`56% ${M} ${B} ${M}`, [teks('subjudul', 'Writing class for beginners'), kolom([teks('label', 'Time'), teks('judulkecil', '09:00')], [teks('label', 'Place'), teks('judulkecil', 'Online')])], { tegak: 'sebar' })]],
  ['Schedule', 1, [zona(`${A} ${M} 72% ${M}`, [teks('subjudul', 'Schedule')]), zona(`30% ${M} ${B} ${M}`, [daftar('waktu', [['09:00', 'Introduction'], ['09:30', 'Lesson'], ['11:00', 'Practice'], ['12:00', 'Q&A']])])], 'gelap'],
  ['Speaker', 2, [zonaFoto('0 0 34% 40%'), zona(`${A} 64% 40% ${M}`, [teks('label', 'Speaker', { vertikal: true })]), kartu(`56% 30% ${B} ${M}`, [teks('subjudul', 'Speaker name'), teks('keterangan', 'What they’ll cover, in one sentence.')], { latar: 'aksen', sudut: 0, tegak: 'sebar', isian: '48px' })]],
  ['Ticket', 2, [zona(`${A} ${M} 62% ${M}`, [judul('Seats are limited')]), kartu(`44% 36% 24% ${M}`, [teks('label', 'Event name'), teks('judulkecil', 'Saturday, 10:00'), teks('keterangan', 'Where it is')], { latar: 'terang', tegak: 'sebar', isian: '40px' }), kartu(`44% ${M} 24% 64.5%`, [teks('label', 'Row'), judul('A1')], { latar: 'gelap', tegak: 'sebar', isian: '40px' })], 'netral'],
  ['When, where, what to bring', 1, [zonaFoto('0 0 66% 0'), zona(`39% ${M} ${B} ${M}`, [teks('subjudul', 'What you need to know'), daftar('icon', [['When', 'Day, date, time.', 'calendar'], ['Where', 'Address or link.', 'map-pin'], ['Bring', 'Laptop and notebook.', 'briefcase']])], { tegak: 'sebar' })]],
  ['Week at a glance', 3, [zona(`${A} ${M} 74% ${M}`, [teks('subjudul', 'This week’s plan')]), ...[['Mon', 'Plan'], ['Tue', 'Draft'], ['Wed', 'Draft'], ['Thu', 'Review'], ['Fri', 'Send'], ['Sat', 'Rest'], ['Sun', 'Rest'], ['Goal', 'One page']].map(([hari, agenda], i) => {
    const kolomKe = i % 4;
    return kartu(`${i < 4 ? '30%' : '58%'} ${[`71.7%`, '50.7%', '29.8%', M][kolomKe]} ${i < 4 ? '43.5%' : B} ${[M, '29.8%', '50.7%', '71.7%'][kolomKe]}`, [teks('label', hari), teks('keterangan', agenda)], { latar: i === 7 ? 'aksen' : 'netral', sudut: 20, tegak: 'sebar', isian: '24px 20px' });
  })]],
  ['Month calendar', 1, [zona(UTUH, [teks('label', 'Plan ahead'), judul('Dates to keep'), kalender('bulan', 2027, 3, [[1, 'Start'], [12, 'Draft'], [19, 'Review'], [31, 'Launch']]), teks('keterangan', 'Save this so you don’t miss one.')], { tegak: 'sebar' })], 'terang', ['infographic', 'schedule']],
  ['Weekly plan', 1, [zona(UTUH, [teks('subjudul', 'One week, **one thing a day**'), kalender('minggu', 2027, 3, [[8, 'Write the goal in one line'], [9, 'Cut the task list in half'], [10, 'Finish the hardest part'], [11, 'Ask one person to check it'], [12, 'Send it before lunch']], { tanggal: 8 }), teks('keterangan', 'Weekend: nothing, on purpose.')], { tegak: 'sebar' })], 'terang', ['tips', 'schedule']],
  ['Location card with map', 1, [zona('24% -10% 72% -10%', [], { latar: 'terang', putar: -12 }), zona('-6% 26% 38% 69%', [], { latar: 'terang', putar: 14 }), zona(`${A} ${M} 52% ${M}`, [icon('map-pin', { px: 240, warna: 'aksen', rata: 'tengah' })], { tegak: 'tengah' }), kartu(`54% ${M} ${B} ${M}`, [teks('subjudul', 'The reading corner'), paragraf('Second floor, above the bakery.\nOpen Tuesday to Sunday.'), teks('label', 'Search the name in your map app')], { latar: 'aksen-muda', tegak: 'sebar' })], 'netral'],
]);

kelompok('profil', [
  ['Introduction', 2, [zona('0 0 50% 0', [foto({ bulat: true, px: 360 })], { latar: 'aksen', tegak: 'akhir', isian: `${A} ${M} 56px` }), zona(`54% ${M} ${B} ${M}`, [judul('Hi, I’m Alex'), paragraf('One sentence on what you do, and who for.')], { tegak: 'awal' })]],
  ['Business card', 1, [kartu(`24% ${M} 32% ${M}`, [teks('subjudul', 'Your name'), kolom([teks('label', 'Work'), teks('keterangan', 'Your field')], [teks('label', 'Contact'), teks('keterangan', '@yourhandle')])], { latar: 'terang', putar: -3, tegak: 'sebar', isian: '64px' })], 'variasi'],
  ['Team of three', 3, [zona(`${A} ${M} 62% ${M}`, [judul('Who made this')]), zona(`44% ${M} ${B} ${M}`, [kolom(...[['Name one', 'Design'], ['Name two', 'Writing'], ['Name three', 'Code']].map(([nama, tugas]) => [foto({ px: 330 }), teks('judulkecil', nama), teks('keterangan', tugas)]))], { tegak: 'akhir' })]],
  ['What I do', 1, [zona('0 0 0 0', [teks('label', 'I can help with'), judul('Writing'), garis(), judul('Design'), garis(), judul('Course materials'), teks('keterangan', 'Send a DM to talk.')], { tegak: 'sebar', isian: PENUH })], 'gelap'],
]);

kelompok('penutup', [
  ['Message and button', 1, [zona(UTUH, [judul('Write one name. Tomorrow morning.'), tombolAjakan('Send to your team')], { tegak: 'sebar' })], 'aksen'],
  ['Portrait and message', 1, [zona(`${A} ${M} 58% 50%`, [foto({ bulat: true, sisi: 'kanan', px: 390 })]), zona(`50% ${M} ${B} ${M}`, [teks('raksasa', 'Save'), teks('besar', 'this for Monday’s meeting.')], { tegak: 'akhir' })]],
  ['Point summary', 1, [zona('0 0 60% 0', [judul('What to remember')], { latar: 'gelap', tegak: 'akhir', isian: `${A} ${M} 64px` }), zona(`45% ${M} ${B} ${M}`, [daftar('ceklis', [['One name'], ['One date'], ['One proof']])])]],
  ['Question', 1, [kartu(`${A} 14% 44% ${M}`, [teks('subjudul', 'On your team, who usually starts first?')], { latar: 'terang', tegak: 'tengah' }), kartu(`66% ${M} ${B} 38%`, [paragraf('Tell me in the comments.')], { latar: 'aksen', tegak: 'tengah', isian: '40px' })], 'variasi'],
  ['Large logo', 1, [zona(UTUH, [{ jenis: 'logo', px: 150, rata: 'tengah' }, teks('keterangan', 'One work problem, unpacked weekly', { rata: 'tengah' })], { tegak: 'tengah' })]],
  ['Save, send, comment', 1, [zona(UTUH, [judul('Useful? Don’t just read it.'), daftar('icon', [['Save', 'For Monday’s meeting.', 'bookmark'], ['Send', 'To someone who books a lot of meetings.', 'send'], ['Comment', 'Tell me about your worst meeting.', 'message-circle']])], { tegak: 'sebar' })]],
  ['Three actions', 3, [zona(`${A} ${M} 52% ${M}`, [judul('Before you swipe away')]), zona(`54% ${M} ${B} ${M}`, [kolom(...[['heart', 'Like'], ['bookmark', 'Save'], ['send', 'Share']].map(([namaIcon, nama]) => [icon(namaIcon, { px: 130 }), teks('judulkecil', nama)]))], { tegak: 'akhir' })], 'gelap'],
  ['Follow', 1, [zona(UTUH, [foto({ bulat: true, px: 320, rata: 'tengah' }), teks('subjudul', '@yourhandle', { rata: 'tengah' }), paragraf('One work problem, unpacked every week.', { rata: 'tengah' }), { ...tombolAjakan('Follow'), icon: 'user-plus', rata: 'tengah' }], { tegak: 'tengah' })]],
  ['Link in bio', 1, [zona(UTUH, [icon('link', { px: 200 }), judul('Full story at the link in bio'), { ...tombolAjakan('Open profile'), icon: 'arrow-up-right' }], { tegak: 'sebar' })], 'netral'],
  ['Comment a keyword', 1, [zona(`${A} ${M} 60% ${M}`, [teks('besar', 'Want the notes template? Comment')]), zona('40% 0 0 0', [teks('raksasa', 'NOTES', { px: 280 }), paragraf('I’ll send it by DM.')], { latar: 'aksen', tegak: 'akhir', isian: `64px ${M} ${B}` })]],
  ['Sign up now', 2, [zona('0 0 46% 0', [teks('label', 'Online class'), judul('15-minute meetings')], { latar: 'gelap', tegak: 'akhir', isian: `${A} ${M} 64px` }), zona(`58% ${M} ${B} ${M}`, [kolom([teks('label', 'When'), teks('judulkecil', 'Saturday, 10:00')], [teks('label', 'Cost'), teks('judulkecil', 'Free')]), { ...tombolAjakan('Sign up at link in bio'), icon: 'arrow-right' }], { tegak: 'sebar' })]],
  ['Photo and message', 1, [zonaFoto('0 0 44% 0'), zona(`60% ${M} ${B} ${M}`, [teks('subjudul', 'Let’s talk about your team'), { ...tombolAjakan('Send a DM'), icon: 'message-circle' }], { tegak: 'sebar' })]],
  ['To be continued', 1, [zona(UTUH, [teks('label', 'Next week'), judul('How to decline a meeting without making enemies'), { ...tombolAjakan('Follow so you don’t miss it'), model: 'garis' }], { tegak: 'sebar' })], 'variasi'],
  ['Save card', 1, [kartu('13% 12% 33% 12%', [teks('label', 'Summary'), daftar('angka', [['Pick one'], ['Name it'], ['Check Thursday']])], { latar: 'terang', putar: -2, tegak: 'sebar' }), zona(`73% ${M} ${B} ${M}`, [teks('judulkecil', 'Save this for when you need it.')])], 'aksen'],
  ['Choose A or B', 2, [zona('0 50% 0 0', [teks('raksasa', 'A', { px: 440 }), teks('judulkecil', 'Early work')], { tegak: 'sebar', isian: `${A} 32px ${B} ${M}` }), zona('0 0 0 50%', [teks('raksasa', 'B', { px: 440 }), teks('judulkecil', 'Late work. Comment your pick.')], { latar: 'aksen', tegak: 'sebar', isian: `${A} 32px ${B} 56px` })]],
  ['Thank you and credits', 3, [zona(`${A} ${M} 46% ${M}`, [judul('Thank you for reading', { rata: 'tengah' }), paragraf('Send it to someone who needs it.', { rata: 'tengah' })], { tegak: 'akhir' }), zona(`62% ${M} ${B} ${M}`, [garis(), kolom([teks('label', 'Words'), teks('keterangan', 'Your name')], [teks('label', 'Photos'), teks('keterangan', 'Photographer')], [teks('label', 'Sources'), teks('keterangan', 'Where it’s from')])], { tegak: 'akhir' })]],
]);

kelompok('kosong', [
  ['One column', 1, [zona(UTUH, [])]],
  ['Two columns', 2, [zona(`${A} 52% ${B} ${M}`, []), zona(`${A} ${M} ${B} 52%`, [])]],
  ['Three columns', 3, [zona(`${A} 66% ${B} 72px`, []), zona(`${A} 36% ${B} 36%`, []), zona(`${A} 72px ${B} 66%`, [])]],
]);

// ---- Text-dense and infographic layouts ----
// Three levels on each: one dominant thing, a second reading step, then muted detail.
const label = (contoh, lain) => teks('label', contoh, lain);
const keterangan = (contoh, lain) => teks('keterangan', contoh, lain);
const besar = (contoh, lain) => teks('besar', contoh, lain);
const subjudul = (contoh, lain) => teks('subjudul', contoh, lain);
const judulkecil = (contoh, lain) => teks('judulkecil', contoh, lain);
const raksasa = (contoh, lain) => teks('raksasa', contoh, lain);
const catatan = (nama, isi) => [judulkecil(nama), keterangan(isi)];
const rincian = (nama, isi) => [label(nama), keterangan(isi)];
// A list that stays at the detail level.
const daftarKecil = (model, butir) => daftar(model, butir, { ukuran: -3 });
// A full-width color band between two heights, in percent of the slide. The outer bands keep clear of the markers.
const pita = (atas, bawah, blok, lain) => zona(`${atas}% 0 ${100 - bawah}% 0`, blok, { tegak: 'tengah', isian: `${atas ? '32px' : A} ${M} ${bawah < 100 ? '32px' : B}`, ...lain });

kelompok('editorial', [
  ['Stacked color bands', 1, [
    pita(0, 42, [label('Working notes'), judul('A plan you can refuse.')], { latar: 'aksen', tegak: 'akhir' }),
    pita(42, 67, [judulkecil('Why vague plans pass'), keterangan('Most plans are written to sound agreeable. Every line is broad enough that nobody has to object, so nobody does. Three months later the team learns that each person pictured a different project, and the calendar is already gone.')]),
    pita(67, 100, [besar('Put the thing you are dropping at the top of the page.', { warna: 'kuat' }), keterangan('If nobody argues with that line, you have not chosen anything yet. Rewrite it until someone does, then keep what survives.')], { latar: 'netral' })], 'terang', ['editorial', 'article']],
  ['Lead and two columns', 2, [
    zona(`${A} ${M} 62% ${M}`, [judul('Good feedback arrives **early.**'), keterangan('While the work is still cheap to change, a small note can save a week. After launch the same note is only a regret.')], { tegak: 'tengah' }),
    kartu(`40% 40% 18% ${M}`, [judulkecil('What helps'), keterangan('Point at one line or one screen. Say what you expected to see there and what you saw instead. Then stop, and let the maker suggest the fix before you offer yours.')], { latar: 'aksen-muda', isian: '36px' }),
    zona(`40% ${M} 18% 62%`, [judulkecil('What doesn’t'), keterangan('A general mood about the whole thing, sent the night before it ships, with no example and no time left to act.')], { isian: '36px 0 0' }),
    zona(`83% ${M} ${B} ${M}`, [garis(), keterangan('Ask for comments at the first rough draft.', { warna: 'kuat' })], { tegak: 'akhir' })], 'terang', ['editorial', 'feedback']],
  ['Staggered columns', 2, [
    zona(`${A} 12% 68% ${M}`, [judul('Your inbox can wait **90 minutes.**')], { tegak: 'tengah' }),
    zona(`34% 54% 21% ${M}`, [judulkecil('Start with the inbox'), keterangan('You feel caught up by ten. In fact other people have chosen your morning for you. The hard task moves to the afternoon, when you are tired, and often it moves again to tomorrow.')]),
    kartu(`39% ${M} 21% 49%`, [judulkecil('Start with one task'), keterangan('One thing that matters is finished before anyone asks for anything. Messages still get answered, only later and in one batch, which is usually faster than replying all day.')], { isian: '36px' }),
    zona(`80% ${M} ${B} ${M}`, [garis(), keterangan('Try it for five working days. Write down what broke, if anything did.', { warna: 'kuat' })], { tegak: 'akhir' })], 'netral', ['editorial', 'compare']],
  ['Paragraphs with rules', 1, [zona(UTUH, [
    raksasa('Draft 2'), besar('is the one your reader gets.', { warna: 'kuat' }), garis(),
    keterangan('Draft one is for finding out what you think. It starts too early, repeats itself and hides the point somewhere in paragraph four. That is fine, because nobody else has to read it.'), garis(),
    keterangan('Draft two moves the point to the top, cuts the warm-up and keeps only the example that does the most work.'), garis(),
    keterangan('Still long? Read it aloud. Your mouth trips over the sentences your eyes were happy to skip, and those are the ones to fix.'), garis(),
    keterangan('Then send it. A third draft rarely changes the answer.', { warna: 'kuat' })], { tegak: 'sebar' })], 'terang', ['editorial', 'writing']],
  ['Icon column and text', 1, [
    zona(`${A} ${M} 82% ${M}`, [label('Before you send the message')], { tegak: 'akhir' }),
    kartu(`19% ${M} 49% ${M}`, [icon('user', { px: 64 }), subjudul('Who has to act?'), keterangan('Name one person in the first line. A message to a whole group is easy to read and easy to leave for somebody else.')], { latar: 'aksen', tegak: 'sebar', isian: '40px 56px' }),
    zona(`52% ${M} ${B} ${M}`, [daftarKecil('icon', [
      ['By when?', 'Give a day and a time. “Soon” usually gets read as sometime next week.', 'calendar'],
      ['What does done look like?', 'Describe it in one sentence, so the reply can simply be yes.', 'circle-check']]), garis(), keterangan('Read it once as the busiest person on the list would, then fix the first line.', { warna: 'kuat' })], { tegak: 'sebar' })], 'terang', ['editorial', 'checklist']],
  ['Question and long answer', 1, [
    pita(0, 42, [label('A reader asks'), judul('“How do I say no and still care?”')], { latar: 'variasi', tegak: 'akhir' }),
    zona(`45% ${M} ${B} ${M}`, [
      besar('Say what you are protecting.', { warna: 'kuat' }),
      keterangan('“I can’t take this” ends the talk. “I can’t take this and still finish Friday’s report” starts one, because the other person can now see the trade and may even move the deadline for you.\nThen offer something small that you will really do: a first look on Monday, a name of someone with room, or a later date.\nDo not promise the small thing just to soften the no. A missed favor costs more trust than a clear refusal.', { jarakParagraf: 1 })], { tegak: 'sebar' })], 'terang', ['editorial', 'faq']],
  ['Quote and why it matters', 2, [
    pita(0, 48, [label('Sample quote from a project review'), judul('“We agreed on the goal. Not on who starts.”')], { latar: 'aksen', tegak: 'akhir' }),
    zona(`51% 54% 18% ${M}`, [judulkecil('What happened'), keterangan('The meeting ended with nods. Each person then waited for someone else to open the file, and a week passed before anyone noticed it was still empty.')]),
    zona(`51% ${M} 18% 52%`, [judulkecil('What to do'), keterangan('Before people leave, say the first move out loud, give it one owner and put a date beside it. It takes about a minute and saves a week of polite waiting.')]),
    zona(`82% ${M} ${B} ${M}`, [garis(), keterangan('Agreement is not a plan until somebody has the next step.', { warna: 'kuat' })], { tegak: 'akhir' })], 'terang', ['editorial', 'story']],
  ['Indented article', 1, [zona(UTUH, [
    label('Field notes · Part 2'), judul('The quiet cost of “quick” calls'), garis(),
    keterangan('A fifteen minute call is rarely fifteen minutes. There is the minute before, spent stopping, and the ten after, spent finding your place again.\nFour of them in a day leave no stretch long enough for work that needs thought. People then do that work at night and wonder why the week felt so full.\nBatch them. Two short windows a day are enough for most teams, and anything urgent can still reach you by phone.', { indentasi: true, jarakParagraf: 1 }), garis(),
    keterangan('Guard one long block each morning.', { warna: 'kuat' })], { tegak: 'sebar' })], 'netral', ['editorial', 'article']],
  ['Side note column', 2, [
    zona(`${A} 37% ${B} ${M}`, [label('Keep a decision log'), raksasa('1 page'), besar('is enough to stop repeating old arguments.', { warna: 'kuat' }), keterangan('For each choice, write the date, what you picked, what you turned down and what would change your mind.'), keterangan('The last part matters most. When the facts change, anyone can reopen the question without blaming the person who decided.')], { tegak: 'sebar' }),
    zona(`0 0 0 67%`, [judulkecil('Keep it short'), keterangan('Five lines for each decision, written the same day.'), garis(), judulkecil('One home'), keterangan('A shared page everyone can search, never a chat thread.'), garis(), judulkecil('Look back'), keterangan('Read it monthly and mark what aged badly.')], { latar: 'netral', tegak: 'akhir', isian: `${A} 36px ${B} 36px` })], 'terang', ['editorial', 'tips']],
  ['Photo column and staggered text', 2, [
    zona(`${A} ${M} 65% ${M}`, [judul('“Now I plan just two weeks.”'), keterangan('A sample interview with a solo designer about planning.')], { tegak: 'tengah' }),
    zonaFoto(`37% 52% ${B} ${M}`),
    zona(`37% ${M} 37% 52%`, [keterangan('I used to plan the whole year in one long sheet. Then one client moved their launch, and by spring every row below it was wrong. I spent more time repairing the plan than doing the work in it.')]),
    zona(`65% ${M} ${B} 52%`, [garis(), keterangan('Short plans get rewritten every other Friday. Nobody defends the old one, and saying no to new work is easier because I can see what it would push out.', { warna: 'kuat' })], { tegak: 'akhir' })], 'terang', ['editorial', 'interview']],
]);

kelompok('banding', [
  ['Matched rows and a verdict', 2, [
    zona(`${A} ${M} 74% ${M}`, [besar('Two kinds of status update')], { tegak: 'tengah' }),
    zona('27% 52% 41% 0', [label('The diary'), daftarKecil('putus', [['All you did'], ['Monday first'], ['Risk hidden']])], { isian: `32px 32px 0 ${M}` }),
    zona('27% 0 41% 50%', [label('The signal'), daftarKecil('putus', [['What changed'], ['Risk first'], ['One clear ask']])], { latar: 'netral', isian: `32px ${M} 0 40px` }),
    pita(59, 100, [judul('Only the second gets read.'), keterangan('Spend the reader’s minute on what they can act on.')], { latar: 'aksen' })], 'terang', ['infographic', 'work']],
  ['Do and don’t bands', 3, [
    pita(0, 63, [label('Running a short meeting · Do this'), judul('Send the question a day early.'), kolom([...catatan('Decide first', 'Updates can be read beforehand.')], [...catatan('Name owners', 'One name and date on each line.')])], { latar: 'aksen-muda', tegak: 'sebar' }),
    pita(63, 100, [label('Not this'), kolom([keterangan('Extra invites who sit quietly and lose an hour.')], [keterangan('Side topics. Park them on a shared list.')], [keterangan('Running over, so the next meeting starts tired.')])])], 'terang', ['infographic', 'meeting']],
  ['Before, after and why', 1, [
    zona(`${A} ${M} 75% ${M}`, [label('Before'), keterangan('“Just circling back on that thing. Thoughts?”')], { garisTepi: 'putus', sudut: 24, tegak: 'tengah', isian: '8px 40px' }),
    zona(`26% ${M} 44% ${M}`, [label('After'), judul('“Pick A or B by Thursday.”'), keterangan('“No answer means I go with A.”', { warna: 'kuat' })], { latar: 'aksen-muda', sudut: 24, tegak: 'tengah', isian: '16px 40px' }),
    zona(`56.5% ${M} ${B} ${M}`, [label('Why it works'), daftarKecil('nomor', [['One reader, not a crowd'], ['A choice between two things'], ['A default, so silence still moves']])], { tegak: 'akhir' })], 'terang', ['before and after', 'writing']],
  ['Options in a boxed table', 3, [
    zona(`${A} ${M} 64% ${M}`, [label('Three ways to edit a video'), judul('Pick freelance **if you post weekly.**')], { tegak: 'tengah' }),
    zona(`36% ${M} 26% ${M}`, [tabel('kotak', [['', 'Do it', 'Freelance', 'Studio'], ['Cost', '$0', '$120', '$600'], ['Your time', '9 h', '2 h', '1 h'], ['Ready in', '1 day', '4 days', '2 wks'], ['Captions', '[x]', '[v]', '[v]']], { sorotKolom: 2, ukuran: -1 })], { tegak: 'tengah' }),
    zona(`75% ${M} ${B} ${M}`, [keterangan('Sample data for a four minute video. Do it yourself only while you are still learning what you like.')], { tegak: 'akhir' })], 'terang', ['table', 'infographic']],
  ['Myth and fact pairs', 2, [
    zona(`${A} ${M} 74% ${M}`, [besar('Three myths about sleep and work')], { tegak: 'tengah' }),
    kartu(`26% ${M} 39% ${M}`, [label('Myth'), keterangan([{ isi: 'Late nights show commitment.', coret: true }]), judul('They show up as rework.')], { latar: 'aksen', tegak: 'sebar', isian: '40px 48px' }),
    zona(`63% ${M} ${B} ${M}`, [
      garis(), kolom([keterangan([{ isi: 'Weekends repay lost sleep.', coret: true }])], [keterangan('A lie-in helps mood, not the week already lost.', { warna: 'kuat' })]),
      garis(), kolom([keterangan([{ isi: 'Some need only four hours.', coret: true }])], [keterangan('Very few do. Most are used to being tired.', { warna: 'kuat' })])], { tegak: 'sebar' })], 'terang', ['myth', 'health']],
]);

kelompok('info', [
  ['Two number cards', 2, [
    zona(`${A} ${M} 72% ${M}`, [subjudul('Post less, hear more')], { tegak: 'tengah' }),
    kartu(`29% 66% 25% ${M}`, [label('Before'), judul('21'), keterangan('replies a week, on 7 posts')], { tegak: 'sebar', isian: '32px' }),
    kartu(`29% ${M} 25% 36%`, [label('After'), raksasa('48', { px: 440 }), judulkecil('replies a week, on 3 posts')], { latar: 'aksen', tegak: 'sebar', isian: '40px 48px' }),
    zona(`76% ${M} ${B} ${M}`, [keterangan('The spare days went into answering comments. Sample data, made up for this layout.')], { tegak: 'akhir' })]],
  ['Stat grid with notes', 2, [zona(UTUH, [
    label('One month of a small newsletter · sample data'), raksasa('1,240'), besar('readers, up 90 after one guest mention', { warna: 'kuat' }), garis(),
    kolom([judulkecil('46%'), keterangan('opened it, about the same as last month')], [judulkecil('31'), keterangan('wrote back, mostly to the closing question')], [judulkecil('4 h'), keterangan('to write, edit and send each issue')]),
    garis(), judulkecil('What it means'), keterangan('Growth came from one outside mention, so it may not repeat. Replies are the better signal: they rose in the weeks that ended with a plain question and fell when the issue ended with links.'),
    keterangan('Next month: keep the question, cut the links.', { warna: 'kuat' })], { tegak: 'sebar' })], 'terang', ['statistic', 'report']],
  ['Numbered process', 1, [
    zona(`${A} ${M} 79% ${M}`, [subjudul('Four steps, **no chasing.**')], { tegak: 'tengah' }),
    zona(`22% ${M} 19% ${M}`, [daftarKecil('nomor', [['Write the request', 'Use one short form, not a chat thread. Say who it is for and why now.'], ['Agree on the size', 'Anything over three days gets split into parts that can ship alone.'], ['Show a rough draft', 'Do it within three days, so a wrong turn costs little to undo.'], ['Ship and note', 'Record what ran long, why it did, and use that for the next estimate.']])], { tegak: 'sebar' }),
    zona(`82% ${M} ${B} ${M}`, [garis(), keterangan('No owner, no progress. Name one person per request.', { warna: 'kuat' })], { tegak: 'akhir' })], 'terang', ['process', 'how to']],
  ['Funnel', 1, [
    zona(`${A} ${M} 66% ${M}`, [raksasa('3.8%', { rata: 'tengah' }), besar('of visitors sign up', { rata: 'tengah', warna: 'kuat' })], { tegak: 'tengah' }),
    ...[['1,000 saw the headline', 36, 9, 'netral'], ['420 scrolled further', 45.5, 15, 'aksen'], ['95 opened the form', 55, 21, 'netral'], ['38 signed up', 64.5, 27, 'netral']].map(([isi, atas, sisi, latar]) => zona(`${atas}% ${sisi}% ${91.5 - atas}% ${sisi}%`, [keterangan(isi, { rata: 'tengah', warna: 'kuat' })], { latar, sudut: 16, tegak: 'tengah', isian: '0 16px' })),
    zona(`75% ${M} ${B} ${M}`, [keterangan('Fix the biggest drop first: most visitors never scroll. Sample data.', { rata: 'tengah' })], { tegak: 'akhir' })], 'terang', ['statistic', 'marketing']],
  ['Pyramid with notes', 2, [
    zona(`${A} ${M} 73% ${M}`, [judul('Ask last.'), keterangan('Trust builds from the bottom up, one layer at a time.', { warna: 'kuat' })], { tegak: 'tengah' }),
    ...[['Ask', 'Invite people to buy or join. State one clear offer, once, with a price.', 29, 17, 61, 'netral'], ['Proof', 'Show finished work, including what went wrong and how you put it right.', 42, 13, 57, 'netral'], ['Help', 'Answer real questions in public, fully, without sending people off elsewhere.', 55, 9, 53, 'netral'], ['Show up', 'Post on the same days each week, even when the post is small.', 68, 5, 49, 'aksen']].flatMap(([nama, isi, atas, kiri, kanan, latar]) => [
      zona(`${atas}% ${kanan}% ${88 - atas - 1}% ${kiri}%`, [judulkecil(nama, { rata: 'tengah' })], { latar, sudut: 12, tegak: 'tengah', isian: '0 8px' }),
      zona(`${atas}% ${M} ${88 - atas - 1}% 54%`, [keterangan(isi)], { tegak: 'tengah' })]),
    zona(`83% ${M} ${B} ${M}`, [garis(), keterangan('Expect to spend most of the year on the two lowest layers.')], { tegak: 'akhir' })], 'terang', ['pyramid', 'marketing']],
  ['Budget split', 2, [
    zona(`${A} ${M} 68% ${M}`, [label('Share of one month’s pay for rent and bills · sample data'), raksasa('45%')], { tegak: 'tengah' }),
    zona(`31% ${M} 40% ${M}`, [grafik('mendatar', [['Rent, power and bills', '45'], ['Food and household things', '20'], ['Everything else', '35']], { satuan: '%', ukuran: -4 })], { tegak: 'tengah' }),
    zona(`60.5% ${M} ${B} ${M}`, [keterangan('A share this large leaves little room for surprises. One repair or one late invoice can eat the whole savings line for that month.'), kolom([judulkecil('Save first'), keterangan('Move it on payday, before any spending starts.')], [judulkecil('Check rent'), keterangan('Compare local prices two months before you renew.')]), garis(), keterangan('Change one line at a time, then watch a full month.', { warna: 'kuat' })], { tegak: 'sebar' })], 'terang', ['budget', 'money', 'ratio']],
  ['Cause and effect', 2, [
    zona(`${A} ${M} 78% ${M}`, [subjudul('Why the launch slipped')], { tegak: 'tengah' }),
    zona(`22% 56% 22% ${M}`, [['Late copy', 'The text arrived two days before launch, so design waited on empty boxes.'], ['One reviewer', 'Every change queued behind one busy person for approval.'], ['No test day', 'Customers found the broken form before the team did.']].flatMap(([nama, isi], i) => [...(i ? [garis()] : []), judulkecil(nama), keterangan(isi)]), { tegak: 'sebar' }),
    kartu(`22% ${M} 22% 48%`, [label('Result'), raksasa('7', { px: 272 }), judulkecil('days late'), keterangan('The team worked two weekends, and the follow-up email to early buyers never went out.')], { latar: 'aksen', tegak: 'sebar', isian: '40px' }),
    zona(`80% ${M} ${B} ${M}`, [garis(), keterangan('Next time: freeze the text a week early, name a second reviewer and keep one full day for testing before anything is announced.', { warna: 'kuat' })], { tegak: 'akhir' })], 'terang', ['process', 'review']],
  ['Anatomy of a desk', 3, [
    zona(`${A} ${M} 74% ${M}`, [judul('A calm desk')], { tegak: 'tengah' }),
    zonaFoto(`27% ${M} 37% ${M}`),
    zona(`65% ${M} ${B} ${M}`, [kolom([...rincian('1. Light', 'From the side, no glare.')], [...rincian('2. Paper', 'One notebook, open.')]), kolom([...rincian('3. Screen', 'Top edge at eye height.')], [...rincian('4. Space', 'Room for the task now.')])], { tegak: 'akhir' })], 'netral', ['anatomy', 'tips']],
  ['Cheat sheet grid', 2, [
    zona(`${A} ${M} 76% ${M}`, [label('Save this'), subjudul('Email cheat sheet')], { tegak: 'tengah' }),
    kartu(`24% ${M} 44.5% ${M}`, [label('The subject line does most of the work'), subjudul('“Approve: May budget”'), keterangan('Put the action first and the topic second. A reader scanning a full inbox should know what you want without opening it.', { warna: 'kuat' })], { latar: 'aksen', tegak: 'sebar', isian: '32px 48px' }),
    zona(`58% ${M} ${B} ${M}`, [kolom([judulkecil('First line'), keterangan('What you need and by when. Greetings can stay short.')], [judulkecil('Middle'), keterangan('Three short points at most. Link the long detail.')]), garis(), kolom([judulkecil('Ending'), keterangan('Repeat the one ask and say what happens next.')], [judulkecil('Before sending'), keterangan('Read it on a phone and cut what you skip.')])], { tegak: 'sebar' })], 'terang', ['cheat sheet', 'email']],
  ['Decision path', 2, [
    zona(`${A} ${M} 71% ${M}`, [judul('Meet, or just write?', { rata: 'tengah' })], { tegak: 'tengah' }),
    zona(`30% 56% 18% ${M}`, [judulkecil('Meet if'), daftarKecil('garis', [['Opinions are split'], ['The topic is sensitive'], ['You need fresh ideas']]), keterangan('Book 25 minutes and send the question a day early, so people arrive with a view.')], { tegak: 'sebar', isian: '24px 0' }),
    kartu(`30% ${M} 18% 48%`, [judulkecil('Write if (usual)'), daftarKecil('garis', [['It is an update'], ['One person decides'], ['A link explains it']]), keterangan('Keep it to five lines and give a reply date. Say what you will do if nobody answers.', { warna: 'kuat' })], { latar: 'aksen-muda', tegak: 'sebar', isian: '24px 36px' }),
    zona(`82% ${M} ${B} ${M}`, [keterangan('Still unsure? Write first. A meeting can always follow, and it will be much shorter.', { rata: 'tengah' })], { tegak: 'akhir' })], 'terang', ['decision', 'flowchart', 'meeting']],
  ['Table with a takeaway', 3, [zona(UTUH, [
    label('Only two hours a week?'), judul('Make one carousel.'), keterangan('Choose a format by what the reader should do next, then by how long you really have. A format you can finish beats a better one that stays in drafts.'),
    tabel('garis', [['Format', 'Best for', 'Effort'], ['Single image', 'One idea', '20 min'], ['Carousel', 'A lesson', '2 hours'], ['Short video', 'A demo', '3 hours']], { sorotBaris: 2, ukuran: -1 }),
    judulkecil('Why the carousel'), keterangan('It gives a lesson enough room, people can return to it, and you can fix one slide without filming again. Times are sample estimates for one person.')], { tegak: 'sebar' })], 'terang', ['table', 'social media']],
  ['Feature matrix under a band', 3, [
    pita(0, 39, [label('Note apps, compared'), judul('Paper to think, phone to store.')], { latar: 'variasi', tegak: 'akhir' }),
    zona(`43% ${M} ${B} ${M}`, [tabel('garis', [['Need', 'Paper', 'Phone', 'Laptop'], ['Fast to open', '[v]', '[v]', '[x]'], ['Easy to search', '[x]', '[v]', '[v]'], ['Good for drawing', '[v]', '[x]', '[x]'], ['Shared with a team', '[x]', '[v]', '[v]'], ['No alerts', '[v]', '[x]', '[x]']], { ukuran: -1 })], { tegak: 'tengah' })], 'terang', ['table', 'compare']],
  ['Two small tables', 3, [zona(UTUH, [
    label('Smallest body text on a slide'), raksasa('32 px'), keterangan('Sample values for a slide that is 1080 pixels wide. A phone shows it at about a third of that size, so text that looks fine on your desk can vanish.'),
    judulkecil('Picture sizes'), tabel('garis', [['Use', 'Ratio', 'Pixels'], ['Portrait', '4:5', '1080 × 1350']], { ukuran: -2 }),
    judulkecil('Text sizes'), tabel('garis', [['Part', 'Smallest', 'Better'], ['Heading', '60 px', '90 px'], ['Body', '32 px', '40 px']], { ukuran: -2 }),
    keterangan('Check each app’s current limits before you export, then view one finished slide on your own phone.', { warna: 'kuat' })], { tegak: 'sebar' })], 'terang', ['table', 'design', 'cheat sheet']],
  ['Rate card with notes', 3, [
    zona(`${A} ${M} 79% ${M}`, [subjudul('Workshop packages')], { tegak: 'tengah' }),
    kartu(`20% ${M} 45% ${M}`, [label('Most booked · Half day'), raksasa('$420', {}), judulkecil('4 hours, up to 16 people'), keterangan('Enough time to teach one method, practise it on real work and leave with a first draft ready to test.')], { latar: 'aksen', tegak: 'sebar', isian: '32px 48px' }),
    zona(`55.5% ${M} 25% ${M}`, [tabel('garis', [['Other', 'Length', 'Price'], ['Intro', '90 min', '$150'], ['Full day', '7 hours', '$760'], ['Series', '4 weeks', '$1,900']], { ukuran: -2 })], { tegak: 'tengah' }),
    zona(`76% ${M} ${B} ${M}`, [keterangan('Every package includes a workbook and one follow-up call two weeks later. Travel is billed separately. To book, send two possible dates, your group size and the problem you want solved. Sample prices.')], { tegak: 'akhir' })], 'netral', ['table', 'pricing']],
]);

kelompok('langkah', [
  ['Timeline under a header band', 1, [
    pita(0, 36, [label('How we run a small project'), judul('Ten days, five stops.')], { latar: 'gelap', tegak: 'akhir' }),
    zona(`36.5% ${M} ${B} ${M}`, [linimasa('nomor', 'tegak', [['Day 1', 'Kick off', '', 'selesai'], ['Day 3', 'Rough version', '', 'selesai'], ['Day 6', 'One review', '', 'kini'], ['Day 9', 'Fixes', ''], ['Day 10', 'Hand over', '']], { ukuran: -3 })], { tegak: 'sebar' })], 'terang', ['timeline', 'infographic', 'process']],
  ['Milestones with columns', 3, [
    zona(`${A} ${M} 60% ${M}`, [label('A first year of a side shop'), raksasa('4 months', { px: 168 }), besar('from the first idea to the first sale', { warna: 'kuat' })], { tegak: 'tengah' }),
    zona(`42% ${M} 33% ${M}`, [linimasa('titik', 'datar', [['Jan', 'Idea', 'Ten chats.', 'selesai'], ['Apr', 'First sale', 'One product.', 'kini'], ['Aug', 'Repeat', 'Same buyers.', 'selesai'], ['Dec', 'Hire help', 'Two days.', 'selesai']], { ukuran: -1 })], { tegak: 'tengah' }),
    zona(`69.5% ${M} ${B} ${M}`, [garis(), kolom([...rincian('What worked', 'Asking every buyer why.')], [...rincian('What didn’t', 'Five launches at once.')], [...rincian('Next', 'One page of answers.')])], { tegak: 'akhir' })], 'terang', ['timeline', 'story', 'infographic']],
  ['Roadmap by quarter', 2, [
    zona(`${A} ${M} 77% ${M}`, [label('Roadmap for the year · sample plan')], { tegak: 'akhir' }),
    kartu(`24% ${M} 39% ${M}`, [label('Now · Quarter 2'), judul('Fix the basics.'), besar('Sign-up and search work without help.')], { latar: 'aksen', tegak: 'sebar', isian: '40px 48px' }),
    zona(`62% ${M} ${B} ${M}`, [linimasa('garis', 'datar', [['Q1', 'Listen', 'Twenty talks.', 'selesai'], ['Q2', 'Basics', 'In progress.', 'kini'], ['Q3', 'Sharing', 'Most asked.'], ['Q4', 'Speed', 'No new screens.']], { ukuran: -1 }), keterangan('Finish a quarter before starting the next.')], { tegak: 'sebar' })], 'terang', ['timeline', 'roadmap', 'infographic']],
  ['Day schedule with a side panel', 2, [
    zona('0 56% 0 0', [label('Saturday workshop'), judul('Focus day'), keterangan('Come early, leave with a draft. Bring a laptop and one idea.', { warna: 'kuat' })], { latar: 'aksen', tegak: 'sebar', isian: `${A} 40px ${B} ${M}` }),
    zona(`${A} ${M} ${B} 49%`, [linimasa('titik', 'tegak', [['09:00', 'Arrive', ''], ['09:30', 'Pick a topic', 'One sentence.'], ['10:00', 'Write', 'Phones away.'], ['12:00', 'Lunch', ''], ['13:00', 'Swap drafts', 'In pairs.'], ['15:00', 'Finish', 'Read one part.']], { ukuran: -2 })], { tegak: 'sebar' })], 'terang', ['timeline', 'schedule', 'event']],
  ['Ingredients table and method', 2, [
    pita(0, 39, [label('Recipe for a weekly review'), raksasa('30 min'), besar('every Friday', { warna: 'kuat' })], { latar: 'aksen', tegak: 'akhir' }),
    zona(`40.5% 64% ${B} ${M}`, [label('You need'), tabel('garis', [['Item', 'Qty'], ['Calendar', '1'], ['Task list', '1'], ['Pen', '1'], ['Tea', '1 cup']], { ukuran: -2 })]),
    zona(`40.5% ${M} ${B} 42%`, [label('Method'), daftar('nomor', [['Empty your notes', 'Task it or bin it.'], ['Look back', 'What moved?'], ['Choose one', 'The one that matters.']], { ukuran: -4 })])], 'terang', ['recipe', 'how to', 'productivity']],
  ['Formula and example', 3, [
    zona(`${A} ${M} 77% ${M}`, [label('A formula for a clear request')], { tegak: 'akhir' }),
    kartu(`25% ${M} 41% ${M}`, [judul('Context\n+ ask\n+ date')], { latar: 'gelap', tegak: 'tengah', isian: '24px 56px' }),
    zona(`60% ${M} 27% ${M}`, [kolom([...rincian('Context', 'Why it matters now.')], [...rincian('Ask', 'The one thing to do.')], [...rincian('Date', 'Last useful day.')])], { tegak: 'tengah' }),
    pita(74, 100, [keterangan('“The printer closes Friday. Can you approve the poster by Wednesday?”', { warna: 'kuat' })], { latar: 'netral' })], 'terang', ['formula', 'how to', 'writing']],
  ['Reading notes', 2, [
    zona(`${A} ${M} 61% ${M}`, [label('Reading notes · Chapter 3'), judul('Attention follows ==your setup.==')], { tegak: 'tengah' }),
    zona(`44% 40% ${B} ${M}`, [paragraf('A phone on the table takes focus even when it stays dark. Moving it to another room costs nothing.'), keterangan('I will test it for one week and count how often I reach for it.')]),
    zona(`44% ${M} ${B} 66%`, [...rincian('Ask', 'Does this hold in a noisy office?'), garis(), ...rincian('Try', 'Phone in the hall, 9 to 11.'), garis(), ...rincian('Check', 'Count pages read.')], { tegak: 'sebar' })], 'netral', ['study', 'notes', 'reading']],
]);

kelompok('acara', [
  ['Content calendar', 3, [
    zona(`${A} ${M} 67% ${M}`, [raksasa('9 posts'), besar('Tuesdays and Thursdays, plus one offer', { warna: 'kuat' })], { tegak: 'tengah' }),
    zona(`33% ${M} ${B} ${M}`, [kalender('bulan', 2027, 3, [[2], [4], [9], [11], [16], [18], [23], [25], [30]], { ukuran: -2 })], { tegak: 'tengah' })], 'terang', ['calendar', 'content', 'social media']],
  ['Event month with details', 2, [
    pita(0, 30, [label('Free · Tuesdays at 18:30'), judul('April evenings')], { latar: 'gelap', tegak: 'akhir' }),
    zona(`32% ${M} ${B} ${M}`, [kalender('bulan', 2027, 4, [[6], [13], [20], [27]], { ukuran: -2 })], { tegak: 'tengah' })], 'terang', ['calendar', 'event', 'schedule']],
  ['Weekly habit plan', 1, [
    zona(`${A} ${M} 65% ${M}`, [raksasa('10 pages', { px: 168 }), besar('a day, for one week', { warna: 'kuat' })], { tegak: 'tengah' }),
    zona(`36% ${M} ${B} ${M}`, [tabel('garis', [['Day', 'Today'], ['Mon', 'Choose a short book'], ['Tue', 'Read at breakfast'], ['Wed', 'Read on the bus'], ['Thu', 'Write one line about it'], ['Fri', 'Tell a friend'], ['Sat', 'Catch up if you missed'], ['Sun', 'Rest, or reread']], { sorotBaris: 4 })], { tegak: 'tengah' })], 'netral', ['calendar', 'habit', 'study']],
]);

kelompok('promo', [
  ['Prize list', 1, [
    zona(`${A} ${M} 77% ${M}`, [label('Giveaway · open to all followers')], { tegak: 'akhir' }),
    kartu(`24% ${M} 43% ${M}`, [label('First prize'), judul('A desk lamp and a study kit'), keterangan('One winner, drawn on 1 May.', { warna: 'kuat' })], { latar: 'aksen', tegak: 'sebar', isian: '40px 48px' }),
    zona(`58% ${M} 25% ${M}`, [daftarKecil('garis', [['2nd: two notebooks and pens'], ['3rd: one notebook and stickers']])], { tegak: 'tengah' }),
    pita(75, 100, [besar('Closes 30 April, 21:00', { warna: 'kuat' })], { latar: 'netral' })], 'terang', ['giveaway', 'prize']],
  ['Giveaway rules', 1, [
    zona(`${A} ${M} 63% ${M}`, [label('Giveaway rules · enter before'), raksasa('30 April', { px: 168 }), besar('at 21:00', { warna: 'kuat' })], { tegak: 'tengah' }),
    zona(`38% ${M} 26% ${M}`, [daftarKecil('icon', [['One entry each', 'Extra comments add nothing.', 'user'], ['Public account', 'We need to see you.', 'eye'], ['Comment your pick', 'One sentence is enough.', 'message-circle']])], { tegak: 'sebar' }),
    pita(73, 100, [keterangan('Watch for fakes. We never ask for payment or codes.', { warna: 'kuat' })], { latar: 'netral' })], 'terang', ['giveaway', 'rules']],
  ['Winner announcement', 3, [
    pita(0, 55, [icon('party-popper', { px: 120, rata: 'tengah' }), label('First prize goes to', { rata: 'tengah' }), judul('@sample_one', { rata: 'tengah' }), keterangan('Study kit, ticket 018', { rata: 'tengah', warna: 'kuat' })], { latar: 'variasi', tegak: 'akhir' }),
    zona(`57% ${M} 27% ${M}`, [tabel('garis', [['Also winning', 'Winner', 'Ticket'], ['Notebooks', '@sample_two', '#112'], ['Stickers', '@sample_three', '#207']], { ukuran: -1 })], { tegak: 'tengah' }),
    zona(`74% ${M} ${B} ${M}`, [keterangan('Reply to our message by Friday to claim it.', { rata: 'tengah' })], { tegak: 'akhir' })], 'terang', ['giveaway', 'winner', 'announcement']],
]);

// ---- Story 9:16 ----
// Instagram covers the top and bottom of a story, so words stay between --atas and --bawah. Only photos and colors go under.
// Stories are read on a phone and slides from the back of a room, so their quiet labels are a step up.
const penanda = (contoh, lain) => label(contoh, { ukuran: 3, ...lain });
const untukKeluarga = (keluarga, daftarLayout) => daftarLayout.map(([nama, jumlahKolom, tata, latar = 'terang', tag]) => [nama, jumlahKolom, tata, latar, tag, [keluarga]]);
kelompok('story', untukKeluarga('story', [
  ['Big announcement', 1, [zona(UTUH, [penanda('Announcement'), raksasa('New home.', { px: 272 }), besar('New address from 1 June. Same hours, same team.', { warna: 'kuat' }), keterangan('Details in our next post.')], { tegak: 'sebar' })], 'terang', ['announcement']],
  ['Question with sticker space', 1, [
    zona(`${A} ${M} 57% ${M}`, [penanda('Your turn', { rata: 'tengah' }), raksasa('What slows your week?', { rata: 'tengah' })], { tegak: 'akhir' }),
    zona(`74% ${M} ${B} ${M}`, [keterangan('Type your answer in the box above.', { rata: 'tengah', warna: 'kuat' })], { tegak: 'akhir' })], 'aksen', ['question', 'sticker']],
  ['This or that', 1, [
    pita(0, 40, [penanda('This', { rata: 'tengah' }), raksasa('Early bird', { rata: 'tengah' })], { latar: 'aksen', tegak: 'akhir' }),
    pita(60, 100, [raksasa('Night owl', { rata: 'tengah' }), penanda('or that', { rata: 'tengah' })], { latar: 'gelap', tegak: 'awal' })], 'terang', ['poll', 'sticker', 'compare']],
  ['Countdown', 1, [
    zona(`${A} ${M} 34% ${M}`, [penanda('Doors open in', { rata: 'tengah' }), raksasa('3', { px: 712, rata: 'tengah' }), judul('days', { rata: 'tengah' })], { tegak: 'tengah' }),
    zona(`76% ${M} ${B} ${M}`, [keterangan('Saturday, 10:00. Add the reminder sticker here.', { rata: 'tengah' })], { tegak: 'akhir' })], 'gelap', ['countdown', 'sticker', 'event']],
  ['New post teaser', 1, [
    zona(`${A} ${M} 63% ${M}`, [penanda('New post'), raksasa('End on time.')], { tegak: 'akhir' }),
    { ...zonaFoto(`41% 150px 27% 150px`), sudut: 40, garisTepi: 'penuh' },
    zona(`76% ${M} ${B} ${M}`, [besar('Tap to read all seven slides.', { rata: 'tengah', warna: 'kuat' })], { tegak: 'akhir' })], 'netral', ['teaser', 'announcement']],
  ['Quote of the day', 1, [zona(UTUH, [KUTIP(), raksasa('Start before it is perfect.'), penanda('Name Surname')], { tegak: 'tengah' })], 'netral', ['quote']],
  ['Tip of the day', 1, [zona(UTUH, [penanda('Tip of the day'), raksasa('01', { px: 440 }), judul('Write the next step before you stop.'), paragraf('Before you close the laptop, note one small action for tomorrow. Starting gets easier.')], { tegak: 'sebar' })], 'terang', ['tips']],
  ['Three quick tips', 1, [
    zona(`${A} ${M} 62% ${M}`, [penanda('Save this'), raksasa('Calmer Mondays')], { tegak: 'akhir' }),
    zona(`43% ${M} ${B} ${M}`, [daftar('nomor', [['Pick one task', 'Do it before opening chat.'], ['Block an hour', 'Put it in the calendar.'], ['Say no once', 'Protect what you picked.']])], { tegak: 'sebar' })], 'terang', ['tips', 'list']],
  ['Product and price', 1, [
    zonaFoto('0 0 42% 0'),
    zona(`61% ${M} ${B} ${M}`, [penanda('New in the shop'), subjudul('Desk lamp, warm light'), raksasa('$24'), keterangan('Sample price. Tap the link to order.')], { tegak: 'sebar' })], 'terang', ['product', 'pricing']],
  ['Sale', 1, [zona(UTUH, [penanda('This weekend only', { rata: 'tengah' }), raksasa('30%', { px: 440, rata: 'tengah' }), judul('off everything', { rata: 'tengah' }), { ...tombolAjakan('Use code SAMPLE30'), rata: 'tengah' }, keterangan('Ends Sunday at midnight. Sample offer.', { rata: 'tengah' })], { tegak: 'sebar' })], 'aksen', ['sale', 'discount']],
  ['Event invitation', 1, [
    zona(`${A} ${M} 44% ${M}`, [penanda('You are invited'), raksasa('Short talks night'), besar('Three speakers, ten minutes each.')], { tegak: 'tengah' }),
    zona(`60% ${M} ${B} ${M}`, [garis(), kolom([...rincian('Date', '12 May')], [...rincian('Time', '18:30')], [...rincian('Place', 'Room 2')]), garis(), keterangan('Reply to this story to save a seat.', { warna: 'kuat' })], { tegak: 'sebar' })], 'gelap', ['event', 'invitation']],
  ['Giveaway', 1, [
    zona(`${A} ${M} 56% ${M}`, [penanda('Giveaway'), raksasa('Win a study kit'), besar('Three winners, drawn on 1 May.', { warna: 'kuat' })], { tegak: 'tengah' }),
    kartu(`46.5% ${M} ${B} ${M}`, [daftar('nomor', [['Follow this account', 'So we can reach you.'], ['Reply with your pick', 'One word is enough.'], ['Share this story', 'Tag one friend.']])], { latar: 'terang', tegak: 'tengah' })], 'aksen-muda', ['giveaway', 'prize']],
  ['Before and after photos', 1, [
    zonaFoto('0 0 50.2% 0'), zonaFoto('50.2% 0 0 0'),
    kartu(`40% 62% 51.5% ${M}`, [judulkecil('Before', { rata: 'tengah' })], { latar: 'terang', tegak: 'tengah', isian: '16px', sudut: 16 }),
    kartu(`51.5% ${M} 40% 62%`, [judulkecil('After', { rata: 'tengah' })], { latar: 'aksen', tegak: 'tengah', isian: '16px', sudut: 16 })], 'terang', ['before after', 'compare']],
  ['Testimonial', 1, [
    zona(`${A} ${M} 74% ${M}`, [penanda('What people say')], { tegak: 'akhir' }),
    kartu(`28% ${M} ${B} ${M}`, [judul('“I finally finish my week on Friday.”'), paragraf('The short checklist did more than any app I tried.'), kolom([foto({ bulat: true, px: 160 })], [judulkecil('Name Surname'), keterangan('Sample review')])], { latar: 'terang', tegak: 'sebar', isian: '64px' })], 'variasi', ['testimonial', 'quote']],
  ['Behind the scenes', 1, [
    zonaFoto('0', { efek: { arah: 'bawah', kuat: 95, jangkau: 65 } }),
    zona(UTUH, [penanda('Behind the scenes', { warna: 'kuat' }), raksasa('First orders'), besar('Late night, good music, too much tape.', { warna: 'kuat' })], { tegak: 'akhir' })], 'gelap', ['photo', 'behind the scenes']],
  ['Schedule today', 1, [
    zona(`${A} ${M} 66% ${M}`, [penanda('Today · sample plan'), raksasa('Open day')], { tegak: 'akhir' }),
    zona(`36.5% ${M} ${B} ${M}`, [linimasa('titik', 'tegak', [['10:00', 'Doors open', 'Coffee at the front.', 'selesai'], ['11:00', 'Studio tour', 'Twenty minutes.', 'kini'], ['13:00', 'Short class', 'Bring a notebook.'], ['16:00', 'Closing', 'Last orders.']], { ukuran: 3 })], { tegak: 'sebar' })], 'terang', ['schedule', 'event', 'timeline']],
  ['Link prompt', 1, [
    zona(`${A} ${M} 48% ${M}`, [penanda('One page, free download', { rata: 'tengah' }), raksasa('Free planner', { rata: 'tengah' })], { tegak: 'akhir' }),
    zona(`55% ${M} 30% ${M}`, [icon('arrow-down', { px: 180, rata: 'tengah' })], { tegak: 'awal' }),
    zona(`76% ${M} ${B} ${M}`, [keterangan('Put your link sticker in the space above.', { rata: 'tengah' })], { tegak: 'akhir' })], 'netral', ['link', 'sticker', 'call to action']],
  ['Questions as a chat', 1, [zona(UTUH, [
    penanda('Asked a lot'),
    balon('Do you ship abroad?', { ekor: 'bawah-kiri', lebar: 80 }), paragraf('Yes, to most countries. It takes about two weeks.', { kotak: 'aksen', lebar: 80, sisi: 'kanan' }),
    balon('Can I return it?', { lebar: 70 }), paragraf('Within 30 days, unused.', { kotak: 'aksen', lebar: 64, sisi: 'kanan' }),
    keterangan('Ask yours with the question sticker.', { rata: 'tengah' })], { tegak: 'sebar' })], 'terang', ['faq', 'question', 'bubble']],
  ['Thank you', 1, [zona(UTUH, [raksasa('Thank\nyou', { px: 272, rata: 'tengah' }), besar('10,000 of you. We read every message.', { rata: 'tengah', warna: 'kuat' })], { tegak: 'tengah' })], 'aksen', ['thanks']],
  ['Photo with a small line', 1, [
    zonaFoto('0', { efek: { arah: 'bawah', kuat: 70, jangkau: 35 } }),
    zona(`62% ${M} ${B} ${M}`, [besar('Sunday', { warna: 'kuat' }), raksasa('Slow start.')], { tegak: 'akhir' })], 'gelap', ['photo', 'minimal']],
]));

// ---- Presentation 16:9 and 4:3 ----
// Widths are percentages so both shapes share one layout.
const kepalaSlide = (bawah, judulSlide) => zona(`${A} ${M} ${100 - bawah}% ${M}`, [judul(judulSlide)]);
kelompok('presentasi', untukKeluarga('landscape', [
  ['Title slide, left', 1, [
    zona(`${A} 16% 40% ${M}`, [penanda('Team update · Quarter 2'), judul('Fewer meetings, more finished work')], { tegak: 'akhir' }),
    zona(`66% ${M} ${B} ${M}`, [garis(), kolom([judulkecil('Name Surname'), keterangan('Role')], [keterangan('12 May')], [])], { tegak: 'akhir' })], 'terang', ['title slide']],
  ['Title slide with a photo', 2, [
    zona(`${A} 46% ${B} ${M}`, [penanda('Product review'), judul('One place for every order'), besar('What we built this spring.'), keterangan('Name Surname · Role')], { tegak: 'sebar' }),
    zonaFoto('0 0 0 58%')], 'terang', ['title slide', 'photo']],
  ['Title slide, big words', 1, [
    zona(`${A} ${M} 34% ${M}`, [raksasa('Ship small.', { px: 272 }), besar('A working plan for the next six weeks.', { warna: 'kuat' })], { tegak: 'akhir' }),
    zona('72% 0 0 0', [kolom([keterangan('Name Surname', { warna: 'kuat' })], [keterangan('Team name')], [keterangan('May', { rata: 'kanan' })])], { latar: 'netral', tegak: 'tengah', isian: `24px ${M} ${B}` })], 'aksen', ['title slide']],
  ['Agenda', 2, [
    zona(`${A} 60% ${B} ${M}`, [penanda('Agenda'), judul('Four topics, 30 minutes')], { tegak: 'awal' }),
    zona(`${A} ${M} ${B} 46%`, [daftar('nomor', [['Where we are', 'Numbers since March.'], ['What got in the way', 'Two blockers.'], ['Plan for next quarter', 'Three bets.'], ['Decisions we need', 'Budget and owner.']])], { tegak: 'sebar' })], 'terang', ['agenda']],
  ['Section divider, number', 2, [
    zona(`${A} 56% ${B} ${M}`, [raksasa('02', { px: 440 })], { tegak: 'akhir' }),
    zona(`${A} ${M} ${B} 50%`, [penanda('Part two'), judul('What customers told us')], { tegak: 'akhir' })], 'aksen', ['section']],
  ['Section divider, side band', 2, [
    zona('0 63% 0 0', [penanda('Part three'), raksasa('Next')], { latar: 'gelap', tegak: 'sebar', isian: `${A} 48px ${B} ${M}` }),
    zona(`${A} ${M} ${B} 43%`, [judul('Three bets for the autumn'), paragraf('Each one has an owner, a budget and a date to stop.')], { tegak: 'tengah' })], 'terang', ['section']],
  ['One big statement', 1, [zona(`${A} 8% ${B} ${M}`, [raksasa('Most delays start with an unnamed owner.'), keterangan('From 20 project reviews. Sample data.')], { tegak: 'tengah' })], 'gelap', ['statement']],
  ['Title, text and photo', 2, [
    zonaFoto('0 54% 0 0'),
    zona(`${A} ${M} ${B} 52%`, [judul('Support replies got faster'), paragraf('We moved the common answers into one page. New staff can reply on day one.'), keterangan('Sample story')], { tegak: 'tengah' })], 'terang', ['photo']],
  ['Full photo with a caption', 1, [
    zonaFoto('0'),
    kartu(`60% 46% ${B} ${M}`, [subjudul('The new workshop'), keterangan('Open since April, room for twelve.')], { latar: 'gelap', tegak: 'tengah', isian: '32px 48px' })], 'netral', ['photo']],
  ['Two columns', 2, [
    kepalaSlide(36, 'Writing beats meeting for updates'),
    zona(`43% 46% ${B} ${M}`, [garis(), besar('A written update is read when the reader is ready, and can be found again next month.', { warna: 'kuat' })]),
    zona(`43% ${M} ${B} 60%`, [garis(), paragraf('Meet when opinions differ. Write when you only need people to know.')])], 'terang', ['two columns']],
  ['Three columns', 3, [
    zona(`${A} ${M} 72% ${M}`, [besar('Three questions keep a project moving', { warna: 'kuat' })]),
    zona(`40% ${M} ${B} ${M}`, [kolom(...[['Who?', 'One owner', 'A person who can say yes or no.'], ['When?', 'One date', 'The day we look again.'], ['How?', 'One proof', 'Something anyone can open.']].map(([tanya, nama, isi]) => [garis(), judul(tanya), judulkecil(nama), keterangan(isi)]))], { tegak: 'akhir' })], 'terang', ['three columns']],
  ['Comparison with a pick', 2, [
    kepalaSlide(36, 'Hosting it ourselves costs more time'),
    zona(`38% 62% ${B} ${M}`, [penanda('Host it ourselves'), daftarKecil('garis', [['Cheaper each month'], ['A day of work each week']])]),
    kartu(`38% ${M} ${B} 42%`, [penanda('Our pick · Managed service'), judul('Pay a little, sleep well'), paragraf('Updates and backups are included.')], { latar: 'aksen-muda', tegak: 'sebar', isian: '24px 56px' })], 'terang', ['compare', 'versus']],
  ['Big number', 2, [
    zona(`${A} 36% ${B} ${M}`, [raksasa('48%', { px: 440 })], { tegak: 'tengah' }),
    zona(`${A} ${M} ${B} 66%`, [subjudul('of orders now arrive the next day'), keterangan('Up from 30% in January. Sample data.')], { tegak: 'tengah' })], 'terang', ['statistic', 'big number']],
  ['Three numbers', 3, [
    kepalaSlide(36, 'The second quarter in three numbers'),
    zona(`46% 68% ${B} ${M}`, [garis(), judul('1,240'), keterangan('active customers')], { tegak: 'tengah' }),
    kartu(`38% 34% ${B} 34%`, [raksasa('92%'), judulkecil('stayed with us')], { latar: 'aksen', tegak: 'sebar', isian: '40px' }),
    zona(`46% ${M} ${B} 70%`, [garis(), judul('4 h'), keterangan('to answer, on average. Sample data.')], { tegak: 'tengah' })], 'terang', ['statistic', 'report']],
  ['Chart with a takeaway', 2, [
    zona(`${A} 62% ${B} ${M}`, [penanda('Orders by month'), judul('June was our best month'), keterangan('Sample data.')], { tegak: 'sebar' }),
    zona(`${A} ${M} ${B} 44%`, [grafik('batang', [['Jan', '32'], ['Feb', '35'], ['Mar', '41'], ['Apr', '44'], ['May', '52'], ['Jun', '68']], { px: 520 })], { tegak: 'akhir' })], 'terang', ['chart']],
  ['Two charts', 2, [
    kepalaSlide(36, 'Sales moved online, support did not'),
    zona(`39% 54% ${B} ${M}`, [judulkecil('Sales by channel'), grafik('donat', [['Online', '62'], ['Shop', '28'], ['Phone', '10']], { satuan: '%', px: 300 })], { tegak: 'sebar' }),
    zona(`39% ${M} ${B} 54%`, [judulkecil('Support, sample data'), grafik('mendatar', [['Phone', '48'], ['Email', '34'], ['Chat', '18']], { satuan: '%', ukuran: -2 })], { tegak: 'sebar' })], 'terang', ['chart', 'two columns']],
  ['Table with a highlight', 3, [
    kepalaSlide(36, 'The team plan covers what we need'),
    zona(`38% ${M} ${B} ${M}`, [tabel('garis', [['Plan', 'Seats', 'Storage', 'Support', 'Per month'], ['Starter', '3', '10 GB', 'Email', '$0'], ['Team', '10', '100 GB', 'Chat', '$40'], ['Company', '50', '1 TB', 'Phone', '$180']], { sorotBaris: 2 }), keterangan('Sample prices.')], { tegak: 'sebar' })], 'terang', ['table', 'pricing']],
  ['Timeline', 3, [
    zona(`${A} 30% 56% ${M}`, [judul('Live in four months')]),
    zona(`56% ${M} ${B} ${M}`, [linimasa('titik', 'datar', [['March', 'Research', 'Talk to twenty users.', 'selesai'], ['April', 'Prototype', 'Test with five.', 'selesai'], ['May', 'Pilot', 'One team, real work.', 'kini'], ['June', 'Launch', 'Open to all.']])], { tegak: 'tengah' })], 'terang', ['timeline', 'roadmap']],
  ['Process in four steps', 3, [
    kepalaSlide(36, 'A request takes four steps'),
    ...[['1', 'Ask', 'One form.', 96], ['2', 'Size', 'Same day.', 0], ['3', 'Draft', 'Three days.', 0], ['4', 'Ship', 'With a note.', 0]].map(([angka, nama, isi], i) =>
      kartu(`44% ${[`73%`, '51%', '29%', M][i]} ${B} ${[M, '29%', '51%', '73%'][i]}`, [judul(angka), judulkecil(nama), keterangan(isi)], { latar: i ? 'netral' : 'aksen', tegak: 'sebar', isian: '40px 32px', sudut: 20 }))], 'terang', ['process', 'how to']],
  ['Quote', 1, [zona(`${A} 12% ${B} ${M}`, [KUTIP({ px: 270 }), judul('It is the first tool the whole team opens without being asked.'), keterangan('Name Surname, Role. Sample quote.')], { tegak: 'tengah' })], 'netral', ['quote', 'testimonial']],
  ['Team', 3, [
    kepalaSlide(36, 'Who to ask about the launch'),
    zona(`39% ${M} ${B} ${M}`, [kolom(...[['Price', 'product'], ['Design', 'design'], ['Bugs', 'support']].map(([urusan, peran]) => [foto({ bulat: true, px: 300 }), judul(urusan), keterangan(`Name Surname, ${peran}`)]))], { tegak: 'akhir' })], 'terang', ['team']],
  ['Screenshot with notes', 2, [
    kepalaSlide(36, 'The dashboard answers three questions'),
    { ...zonaFoto(`39% 36% ${B} ${M}`), sudut: 20, garisTepi: 'penuh' },
    zona(`39% ${M} ${B} 68%`, [...rincian('1. Top row', 'What needs action today.'), garis(), ...rincian('2. Chart', 'Is it getting better?'), garis(), ...rincian('3. List', 'Who is working on what.')], { tegak: 'sebar' })], 'netral', ['product', 'screenshot']],
  ['Pricing', 3, [
    kepalaSlide(36, 'Most teams choose Team'),
    ...[['Starter', '$0', `46% 68% ${B} ${M}`, 'netral'], ['Team', '$40', `39% 35% ${B} 35%`, 'aksen'], ['Company', '$180', `46% ${M} ${B} 68%`, 'netral']].map(([nama, harga, inset, latar]) =>
      kartu(inset, [judulkecil(nama), judul(harga), keterangan('Per month. Sample price.')], { latar, tegak: 'sebar', isian: '40px' }))], 'terang', ['pricing']],
  ['Problem and solution', 2, [
    zona(`${A} 60% ${B} ${M}`, [penanda('The problem'), besar('Requests arrive in five places and some are never seen.')], { tegak: 'tengah' }),
    zona('0 0 0 46%', [penanda('The fix'), judul('One inbox with one owner each day'), keterangan('Trial it for two weeks with one team.', { warna: 'kuat' })], { latar: 'gelap', tegak: 'tengah', isian: `${A} ${M} ${B} 64px` })], 'terang', ['problem', 'solution']],
  ['Roadmap: now, next, later', 3, [
    kepalaSlide(36, 'Fix the basics before adding more'),
    kartu(`39% 40% ${B} ${M}`, [penanda('Now'), judul('Search and sign-up'), paragraf('Faster results, fewer fields.')], { latar: 'aksen-muda', tegak: 'sebar', isian: '40px 48px' }),
    zona(`39% 22% ${B} 63%`, [...rincian('Next', 'Shared lists.'), keterangan('Export to file.')]),
    zona(`39% ${M} ${B} 81%`, [...rincian('Later', 'Mobile app.'), keterangan('More languages.')])], 'terang', ['roadmap', 'timeline']],
  ['Questions and answers', 2, [
    zona(`${A} 58% ${B} ${M}`, [judul('Questions we expect'), keterangan('Ask more at any time.')], { tegak: 'sebar' }),
    zona(`${A} ${M} ${B} 46%`, [daftar('garis', [['Will my data move?', 'Yes, over one weekend.'], ['Do we need training?', 'One 30 minute session.'], ['Can we go back?', 'For 60 days, with nothing lost.']], { ukuran: -2 })], { tegak: 'sebar' })], 'terang', ['faq', 'question']],
  ['The ask', 2, [
    zona(`${A} 50% ${B} ${M}`, [penanda('What we need'), raksasa('$40k', { px: 272 }), besar('to run the pilot until December', { warna: 'kuat' })], { tegak: 'tengah' }),
    zona(`${A} ${M} ${B} 54%`, [judulkecil('Where it goes'), grafik('mendatar', [['People', '24'], ['Tools', '10'], ['Research', '6']], { satuan: 'k' }), keterangan('Sample budget.')], { tegak: 'tengah' })], 'terang', ['budget', 'money']],
  ['Case study', 3, [
    pita(0, 46, [penanda('Case study · sample'), judul('A bakery cut waste by a third')], { latar: 'variasi', tegak: 'akhir' }),
    zona(`52% ${M} ${B} ${M}`, [kolom([...rincian('Before', 'Bread was baked by habit, and a lot was thrown out.')], [...rincian('What changed', 'A daily count, and orders closed at noon.')], [penanda('Result'), judul('-34%'), keterangan('waste in eight weeks')])])], 'terang', ['case study', 'report']],
  ['Closing with contact', 3, [
    zona(`${A} 30% 44% ${M}`, [penanda('Thank you'), judul('Let us start with one team')], { tegak: 'akhir' }),
    zona(`66% ${M} ${B} ${M}`, [garis(), kolom([...rincian('Name', 'Name Surname')], [...rincian('Email', 'name@example.com')], [...rincian('Next step', 'Pick a date this week.')])], { tegak: 'akhir' })], 'gelap', ['contact', 'closing']],
  ['Thank you', 1, [zona(`${A} ${M} 34% ${M}`, [raksasa('Thank you.', { px: 272 })], { tegak: 'akhir' }), zona(`68% ${M} ${B} ${M}`, [garis(), besar('Questions?', { warna: 'kuat' })])], 'aksen', ['closing', 'thanks']],
]));

// Text in these layouts must stay readable on a phone or a projector, so their small blocks are raised to a floor.
// Sizes are px on the slide's own canvas. A saved design keeps the sizes it was made with.
const PX_TERKECIL = { feed: { catatan: 28, isi: 32 }, story: { catatan: 36, isi: 42 }, presentasi: { catatan: 30, isi: 36 }, teksPenuh: { catatan: 26, isi: 30 } };
const PX_TANGGAL_KALENDER = 24;
const LAYOUT_PADAT = [
  'banding-matched-rows-and-a-verdict', 'banding-do-and-don-t-bands', 'banding-before-after-and-why', 'banding-options-in-a-boxed-table',
  'banding-myth-and-fact-pairs', 'langkah-timeline-under-a-header-band', 'langkah-milestones-with-columns', 'langkah-roadmap-by-quarter',
  'langkah-day-schedule-with-a-side-panel', 'langkah-ingredients-table-and-method', 'langkah-formula-and-example', 'langkah-reading-notes',
  'acara-content-calendar', 'acara-event-month-with-details', 'acara-weekly-habit-plan', 'promo-prize-list', 'promo-giveaway-rules', 'promo-winner-announcement',
];
const JENIS_CATATAN = ['tabel', 'grafik', 'linimasa', 'kalender'];
// What a block's smallest letters are, as a share of its font size. See .isi-titik small, .nama-hari and .hari-kal small in css/slide.css.
function pxMinimumBlok(blok, { catatan, isi }) {
  if (blok.jenis === 'linimasa') return catatan / 0.85;
  if (blok.jenis === 'kalender') return Math.max(catatan / 0.8, blok.contoh.some(tanda => tanda.label) ? PX_TANGGAL_KALENDER / 0.62 : 0);
  if (JENIS_CATATAN.includes(blok.jenis) || ['label', 'keterangan'].includes(blok.peran)) return catatan;
  return isi;
}
function naikkanTeksKecil(blok, minimum) {
  if (blok.jenis === 'kolom') return blok.kolom.flat().forEach(b => naikkanTeksKecil(b, minimum));
  if (!['teks', 'tombol', 'daftar', ...JENIS_CATATAN].includes(blok.jenis) || ['raksasa', 'judul'].includes(blok.peran)) return;
  const peran = blok.peran || (JENIS_CATATAN.includes(blok.jenis) ? 'keterangan' : 'paragraf');
  // One step of the size control is 8%, the same as SATUAN.ukuran in slide.js.
  const langkah = Math.ceil((pxMinimumBlok(blok, minimum) / pxPeran(peran, {}) - 1) / 0.08);
  blok.ukuran = Math.max(blok.ukuran || 0, langkah);
}
for (const layout of LAYOUT) {
  const isTeksPenuh = LAYOUT_TEKS_PENUH.includes(layout.id);
  if (isTeksPenuh) layout.tag = ['dense', ...layout.tag];
  const keluarga = ['story', 'presentasi'].includes(layout.kelompok) ? layout.kelompok : isTeksPenuh ? 'teksPenuh' : /^info-/.test(layout.id) || LAYOUT_PADAT.includes(layout.id) ? 'feed' : null;
  if (keluarga) layout.tata.forEach(z => z.blok.forEach(b => naikkanTeksKecil(b, PX_TERKECIL[keluarga])));
}

// The gallery follows the order of the Type list.
const URUTAN_KELOMPOK = Object.keys(KELOMPOK);
LAYOUT.sort((a, b) => URUTAN_KELOMPOK.indexOf(a.kelompok) - URUTAN_KELOMPOK.indexOf(b.kelompok));

// The blank one-area layout is offered first, as "Empty". Its id stays, because saved slides point at it.
const LAYOUT_KOSONG = 'kosong-one-column';
LAYOUT.unshift(...LAYOUT.splice(LAYOUT.findIndex(l => l.id === LAYOUT_KOSONG), 1));
LAYOUT[0].nama = 'Empty';
// An empty slide counts only once it shows something.
const isSlideSiap = slide => Boolean(slide.layout) && (slide.layout !== LAYOUT_KOSONG || Boolean(slide.gaya.latar || slide.gaya.gradasi)
  || slide.zona.some(z => z.blok.length || (z.latarSendiri && z.latarSendiri !== 'tanpa') || z.tepi?.tebal));

// ---- Tags ----
// Purpose words shared by a whole category. A layout may add its own `tag` on top.
const TAG_KELOMPOK = {
  dasar: ['simple', 'plain', 'position'], cover: ['first slide', 'hook', 'opening', 'headline'], polos: ['text only', 'paragraph', 'article', 'story'], isi: ['heading', 'body', 'explain', 'glossary', 'definition'],
  editorial: ['editorial', 'article', 'text', 'long read'], info: ['infographic', 'data', 'diagram'],
  langkah: ['how to', 'tutorial', 'process', 'guide', 'recipe', 'tips'], daftar: ['bullet', 'tips', 'points', 'checklist'], banding: ['versus', 'vs', 'compare', 'difference', 'before after', 'pros cons', 'myth'], tanya: ['faq', 'question', 'answer'],
  angka: ['statistic', 'stat', 'percent', 'data', 'number', 'infographic'], grafik: ['graph', 'data', 'bar', 'donut', 'line', 'infographic'], kutipan: ['testimonial', 'review', 'feedback', 'recommendation'], gambar: ['picture', 'image'],
  promo: ['pricing', 'sale', 'product', 'offer', 'discount', 'shop'], acara: ['event', 'schedule', 'date', 'webinar', 'class', 'agenda', 'location'], profil: ['about me', 'bio', 'introduction', 'team'], arab: ['arabic', 'arab', 'dalil', 'quran', 'hadith', 'syarh', 'rtl'], penutup: ['cta', 'call to action', 'last slide', 'follow', 'save', 'share', 'thanks'], story: ['story', 'vertical'], presentasi: ['presentation', 'deck', 'slides'], kosong: ['empty'], sendiri: [],
};
// Ordered by usefulness: the first ones are the chips shown before "More tags".
const TAG_CEPAT = ['dense', 'infographic', 'editorial', 'table', 'timeline', 'calendar', 'giveaway', 'photo', 'chart', 'list', 'quote', 'two columns', 'tips', 'pricing', 'story', 'event', 'minimal', 'dark'];
const BATAS_TAG = { jumlah: 10, huruf: 24 };
const HURUF_PADAT = 260;
const HURUF_SEPI = 60;
const TAG_JENIS = { daftar: 'list', tabel: 'table', linimasa: 'timeline', kalender: 'calendar', grafik: 'chart', tombol: 'button', icon: 'icon', gambar: 'photo' };

// What a layout shows is read from its structure, so nobody has to remember to tag it.
function tagTurunan(tata, latar) {
  const semua = [];
  const telusuri = blok => blok.forEach(b => { semua.push(b); b.kolom?.forEach(telusuri); });
  tata.forEach(z => telusuri(z.blok));
  const hitungHuruf = isi => typeof isi === 'string' ? isi.length : isi && typeof isi === 'object' ? Object.entries(isi).reduce((jumlah, [kunci, x]) => jumlah + (['icon', 'status', 'warna'].includes(kunci) ? 0 : hitungHuruf(x)), 0) : 0;
  const huruf = semua.reduce((jumlah, b) => jumlah + (b.hiasan ? 0 : hitungHuruf(b.contoh)), 0);
  const jumlahKolom = Math.max(0, ...semua.map(b => b.kolom?.length || 0));
  return [
    huruf >= HURUF_PADAT && 'dense',
    huruf <= HURUF_SEPI && semua.length <= 2 && 'minimal',
    ['gelap', 'variasi'].includes(latar) && 'dark',
    ...semua.map(b => TAG_JENIS[b.jenis]),
    semua.some(b => b.kotak && b.ekor) && 'bubble',
    semua.some(b => b.peran === 'raksasa' && /\d/.test(typeof b.contoh === 'string' ? b.contoh : '')) && 'big number',
    jumlahKolom === 2 && 'two columns',
    jumlahKolom === 3 && 'three columns',
    tata.some(z => z.sudut != null && !z.foto) && 'cards',
  ].filter(Boolean);
}
function tagLayout(l) {
  const dariKolom = l.kolom === 2 ? ['two columns'] : l.kolom === 3 ? ['three columns'] : [];
  return [...new Set([...tagTurunan(l.tata, l.latar), ...dariKolom, ...(l.kelompok === 'kutipan' ? ['quote'] : []), ...TAG_KELOMPOK[l.kelompok] || [], ...l.tag || []])];
}
// Every word has to match, so more words narrow the results.
function isCariCocok(l, kata, tagDipilih = []) {
  const tag = tagLayout(l);
  const sumber = `${l.nama} ${KELOMPOK[l.kelompok] || 'Mine'} ${tag.join(' ')}`.toLowerCase();
  return tagDipilih.every(t => tag.includes(t)) && kata.toLowerCase().split(/\s+/).every(k => sumber.includes(k));
}
// From a typed "a, b" or a list, to the stored form.
const rapikanTag = isi => [...new Set((Array.isArray(isi) ? isi : String(isi).split(',')).map(t => String(t).trim().toLowerCase().slice(0, BATAS_TAG.huruf)).filter(Boolean))].slice(0, BATAS_TAG.jumlah);
