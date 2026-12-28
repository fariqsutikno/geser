'use strict';

const LAMA_PESAN_MS = 4000;
const JEDA_SIMPAN_MS = 500;
const TINGGI_STRIP_PX = 84;
const RUANG_PANGGUNG_PX = 92;
// A phone trying a layout or style has no element toolbar to leave room for, and needs every pixel.
const RUANG_PANGGUNG_COBA_HP_PX = 24;
const LEBAR_PREVIEW_MAKS_PX = 440;
// Wide slides would be too short to read at the portrait width.
const LEBAR_PREVIEW_LEBAR_MAKS_PX = 760;
// Height the preview dialog needs around the slide.
const RUANG_PREVIEW_PX = 220;
const cari = id => document.getElementById(id);
const HP = matchMedia('(max-width: 820px)');

let diseret = null, jedaPesan, jedaSimpan, isPegangData = false;

function pesan(isi) {
  cari('pesan').textContent = isi;
  cari('pesan').hidden = false;
  clearTimeout(jedaPesan);
  jedaPesan = setTimeout(() => { cari('pesan').hidden = true; }, LAMA_PESAN_MS);
}
function mulaiSeret(e, isi) { e.stopPropagation(); diseret = isi; e.dataTransfer.setData('text/plain', ''); e.dataTransfer.effectAllowed = 'move'; }
function jatuhkan(tujuan) {
  if (coba) return;
  if (diseret?.widget) tambahBlok(diseret.widget, tujuan);
  else if (diseret?.blok) pindahBlok(diseret.blok, tujuan);
  diseret = null;
}
const terimaSeret = (jenis, jatuh) => ({
  ondragover: e => { if (!jenis.some(j => diseret?.[j] != null)) return; e.preventDefault(); e.currentTarget.classList.add('seret'); },
  ondragleave: e => e.currentTarget.classList.remove('seret'),
  ondrop: e => { e.preventDefault(); e.stopPropagation(); jatuh(e); },
});

// ---- Stage ----
function gambarPanggung() {
  const wadah = cari('panggung');
  wadah.replaceChildren();
  const slide = slideTampil();
  const ukuran = UKURAN[karosel.setup.ukuran];
  const lebar = Math.max(120, Math.min(wadah.clientWidth - 48, (wadah.clientHeight - (coba && HP.matches ? RUANG_PANGGUNG_COBA_HP_PX : RUANG_PANGGUNG_PX)) * ukuran.lebar / ukuran.tinggi));
  if (!slide.layout) return wadah.append(h('div', { class: 'kerangka-kosong', style: { width: `${lebar}px`, height: `${lebar * ukuran.tinggi / ukuran.lebar}px` } }, t('Pick a layout for this slide in Layouts.')));
  const bingkai = gambarSlide(slide, ...urutanTayang(aktif), lebar);
  wadah.append(bingkai);
  pasSlide(bingkai);
  cari('peringatan').hidden = bingkai.dataset.muat === 'true';
  if (!coba) wadah.append(gambarLapisan(wadah, bingkai, slide));
}
function gambarLapisan(wadah, bingkai, slide) {
  const lapisan = h('div', { id: 'lapisan' });
  const dasar = wadah.getBoundingClientRect();
  const kotak = elemen => { const r = elemen.getBoundingClientRect(); return { x: r.left - dasar.left, y: r.top - dasar.top, w: r.width, h: r.height }; };
  const elemenBlok = id => bingkai.querySelector(`[data-blok="${id}"]`);
  const letakPilihan = terpilih && letak(slide, terpilih);
  for (const { id, blok } of semuaDaftar(slide)) {
    const elemenDaftar = bingkai.querySelector(`[data-daftar="${id}"]`);
    if (!elemenDaftar || (elemenDaftar.closest('.zona-foto') && blok.length)) continue;
    const luar = kotak(elemenDaftar);
    if (slide.layout === LAYOUT_KOSONG && !blok.length && !semuaBlok(slide).length) {
      const tujuan = { daftarId: id, posisi: 0 };
      // The empty list itself has no height, so the button is centred on its area.
      const ruang = kotak(elemenDaftar.closest('[data-area]') || elemenDaftar);
      lapisan.append(tombol([gambarIcon('plus'), t('Add your first element')], () => { sisipan = tujuan; terpilih = null; tabKiri = 'tambah'; layarSetup = null; isSisiKanan = false; isPanelTerbuka = true; segarkan(); },
        { class: 'berikon elemen-pertama', style: { left: `${ruang.x + ruang.w / 2}px`, top: `${ruang.y + ruang.h / 2}px` }, ...terimaSeret(['widget', 'blok'], () => jatuhkan(tujuan)) }));
      continue;
    }
    const terlihat = posisi => { const elemen = blok[posisi] && elemenBlok(blok[posisi].id); return elemen && kotak(elemen); };
    for (let posisi = 0; posisi <= blok.length; posisi++) {
      const atas = terlihat(posisi - 1), bawah = terlihat(posisi);
      const y = atas && bawah ? (atas.y + atas.h + bawah.y) / 2 : atas ? atas.y + atas.h + 13 : bawah ? bawah.y - 13 : luar.y + luar.h / 2;
      const isDekatPilihan = letakPilihan?.daftarId === id && [letakPilihan.posisi, letakPilihan.posisi + 1].includes(posisi);
      const tujuan = { daftarId: id, posisi };
      const kelas = ['sela', (isDekatPilihan || !blok.length) && 'tetap', sisipan?.daftarId === id && sisipan.posisi === posisi && 'tujuan'].filter(Boolean).join(' ');
      lapisan.append(tombol(h('span', {}, '+'), e => {
        // These gaps lie over an area's empty space, so only the plus adds. A keyboard press has no pointer position.
        if (e.detail && !e.target.closest('span') && blok.length && !isDalamKolom(id)) return pilihArea(Number(id.slice(1)));
        sisipan = tujuan; terpilih = null; tabKiri = 'tambah'; layarSetup = null; isSisiKanan = false; isPanelTerbuka = true; segarkan();
      }, { class: kelas, 'aria-label': t('Add an element here'), style: { left: `${luar.x}px`, top: `${y - 11}px`, width: `${luar.w}px` }, ...terimaSeret(['widget', 'blok'], () => jatuhkan(tujuan)) }));
    }
  }
  if (layarSetup) {
    const tepi = kotak(bingkai);
    const skala = tepi.w / UKURAN[karosel.setup.ukuran].lebar;
    const { atas, kanan, bawah, kiri } = marginDipakai(karosel.setup);
    lapisan.append(h('div', { class: 'garis-margin', style: { left: `${tepi.x + kiri * skala}px`, top: `${tepi.y + atas * skala}px`, width: `${tepi.w - (kiri + kanan) * skala}px`, height: `${tepi.h - (atas + bawah) * skala}px` } }));
  }
  const nomorArea = nomorAreaTerpilih();
  const wadahArea = nomorArea != null && bingkai.querySelector(`[data-area="${nomorArea}"]`);
  if (wadahArea) {
    // Same box and same angle as the area, so the outline turns with it.
    const skala = kotak(bingkai).w / UKURAN[karosel.setup.ukuran].lebar;
    const tepi = kotak(bingkai);
    lapisan.append(h('div', { class: 'kotak-pilih kotak-area', style: { left: `${tepi.x + wadahArea.offsetLeft * skala}px`, top: `${tepi.y + wadahArea.offsetTop * skala}px`, width: `${wadahArea.offsetWidth * skala}px`, height: `${wadahArea.offsetHeight * skala}px`, transform: wadahArea.style.transform || null } }));
  }
  for (const wadah of bingkai.querySelectorAll('[data-area]')) wadah.addEventListener('click', e => { e.stopPropagation(); pilihArea(Number(wadah.dataset.area)); });
  if (letakPilihan && elemenBlok(terpilih)) {
    const r = kotak(elemenBlok(terpilih));
    const tepi = kotak(bingkai);
    const { daftarId, posisi, blok } = letakPilihan;
    lapisan.append(h('div', { class: 'kotak-pilih', style: { left: `${r.x - 5}px`, top: `${r.y - 5}px`, width: `${r.w + 10}px`, height: `${r.h + 10}px` } }),
      h('div', { class: 'alat', style: { right: `${dasar.width - tepi.x - tepi.w}px`, top: `${tepi.y - 40}px` } },
        tombolIcon('arrow-up', t('Move up'), () => pindahBlok(terpilih, { daftarId, posisi: posisi - 1 }), { disabled: posisi === 0 }), tombolIcon('arrow-down', t('Move down'), () => pindahBlok(terpilih, { daftarId, posisi: posisi + 2 }), { disabled: posisi === blok.length - 1 }),
        tombolIcon('copy', t('Duplicate'), () => gandaBlok(terpilih)), tombolIcon('trash', t('Delete'), () => hapusBlok(terpilih))));
  }
  const bukaPenanda = (penanda, idBagian) => penanda?.addEventListener('click', e => {
    e.stopPropagation();
    terpilih = sisipan = layarSetup = null; isSisiKanan = isPanelTerbuka = true;
    segarkan();
    cari(idBagian).scrollIntoView({ block: 'start' });
  });
  bukaPenanda(bingkai.querySelector('.penanda.logo'), 'logo-slide');
  bukaPenanda(bingkai.querySelector('.penanda.nomor-slide'), 'nomor-slide');
  for (const nama of Object.keys(PENANDA).filter(isPenandaTeksNama)) bukaPenanda(bingkai.querySelector(`.penanda.${nama}`), `${nama}-slide`);
  for (const elemen of bingkai.querySelectorAll('[data-blok]')) {
    const id = elemen.dataset.blok;
    elemen.draggable = true;
    elemen.addEventListener('dragstart', e => mulaiSeret(e, { blok: id }));
    elemen.addEventListener('click', e => {
      e.stopPropagation();
      // A click on a list row goes straight to the box of that point.
      const nomorBaris = [...elemen.querySelectorAll('.poin')].indexOf(e.target.closest('.poin'));
      pilihBlok(id);
      if (nomorBaris >= 0) fokusPoin(letak(slide, id).isi, nomorBaris);
    });
  }
  return lapisan;
}
function pilihArea(nomor) {
  terpilih = `z${nomor}`; sisipan = layarSetup = null; isSisiKanan = isPanelTerbuka = true;
  segarkan();
}
function pilihBlok(id) {
  terpilih = id; sisipan = layarSetup = null; isSisiKanan = isPanelTerbuka = true;
  bukaLipatan(id);
  segarkan();
  document.querySelector(`[data-field="${id}"] .ketik`)?.focus();
}

// Empty points aren't drawn, so row numbers on the slide count filled points only.
function fokusPoin(blok, nomorBaris) {
  const terisi = [...(blok.butir || []).keys()].filter(i => isPoinTerisi(blok.butir[i]));
  const nomor = terisi.length ? terisi[nomorBaris] : nomorBaris;
  const sifat = (blok.butir || blok.contoh)?.[nomor]?.judul ? 'judul' : 'isi';
  document.querySelector(`[data-kunci="${blok.id}-${nomor}-${sifat}"]`)?.focus();
}

// ---- Layers ----
const lipatanTertutup = new Set();
const kunciArea = (slide, daftarId) => `${slide.id}-${daftarId}`;
function bukaLipatan(id) {
  const slide = slideAktif();
  const daftarId = letak(slide, id)?.daftarId;
  if (!daftarId) return;
  const induk = isDalamKolom(daftarId) && daftarId.split('.')[0];
  const zona = slide.zona.indexOf(zonaDari(slide, id));
  for (const kunci of [daftarId, induk, kunciArea(slide, `z${zona}`)]) lipatanTertutup.delete(kunci);
}
function panelLapis() {
  const slide = slideTampil();
  if (!slide.zona.length) return [petunjuk(t('The slide’s elements appear here once it has a layout.'))];
  const lipat = (kunci, nama) => {
    const isTertutup = lipatanTertutup.has(kunci);
    return tombolIcon(isTertutup ? 'chevron-right' : 'chevron-down', t(isTertutup ? 'Expand {0}' : 'Collapse {0}', nama), () => { if (isTertutup) lipatanTertutup.delete(kunci); else lipatanTertutup.add(kunci); gambarKiri(); }, { class: 'ikon-saja lipat', 'aria-expanded': String(!isTertutup) });
  };
  const judulGrup = (kunci, nama, tingkat, daftarId) => h('div', { class: 'lapis grup-lapis', style: { '--tingkat': tingkat }, ...terimaSeret(['widget', 'blok'], () => jatuhkan({ daftarId, posisi: 0 })) }, lipat(kunci, nama), h('span', {}, nama));
  const baris = (blok, daftarId, posisi, tingkat) => {
    const nama = cuplikan(blok) || namaBlok(blok);
    return [
      h('div', { class: `lapis ${blok.id === terpilih ? 'terpilih' : ''} ${blok.sembunyi ? 'tersembunyi' : ''}`, draggable: String(!coba), style: { '--tingkat': tingkat }, ondragstart: e => mulaiSeret(e, { blok: blok.id }), ...terimaSeret(['widget', 'blok'], e => { const r = e.currentTarget.getBoundingClientRect(); jatuhkan({ daftarId, posisi: posisi + (e.clientY > r.top + r.height / 2 ? 1 : 0) }); }) },
        blok.kolom ? lipat(blok.id, namaBlok(blok)) : h('span', { class: 'lipat' }),
        tombol([blok.jenis === 'gambar' && blok.gambar ? h('img', { src: alamatBerkas(blok.gambar), alt: '' }) : gambarIcon(ICON_JENIS[blok.jenis]), h('span', {}, nama)], () => pilihBlok(blok.id), { class: 'pilih-lapis', disabled: Boolean(coba), title: namaBlok(blok), 'aria-current': String(blok.id === terpilih) }),
        tombolIcon(blok.sembunyi ? 'eye-off' : 'eye', blok.sembunyi ? t('Show') : t('Hide'), () => ubah(() => { blok.sembunyi = !blok.sembunyi; }), { class: 'ikon-saja mata', disabled: Boolean(coba) })),
      blok.kolom && !lipatanTertutup.has(blok.id) && blok.kolom.map((anak, i) => {
        const id = `${blok.id}.${i}`;
        return [judulGrup(id, t('Column {0}', i + 1), tingkat + 1, id), !lipatanTertutup.has(id) && anak.map((b, n) => baris(b, id, n, tingkat + 2))];
      }),
    ];
  };
  const barisArea = (z, i) => {
    const kunci = kunciArea(slide, `z${i}`), nama = namaArea(z, i), isDipilih = nomorAreaTerpilih() === i;
    return [
      h('div', { class: `lapis grup-lapis ${isDipilih ? 'terpilih' : ''}`, style: { '--tingkat': 0 }, ...terimaSeret(['widget', 'blok'], () => jatuhkan({ daftarId: `z${i}`, posisi: 0 })) },
        lipat(kunci, nama), tombol([gambarIcon(z.foto ? 'image' : 'square-dashed'), h('span', {}, nama)], () => pilihArea(i), { class: 'pilih-lapis', disabled: Boolean(coba), 'aria-current': String(isDipilih) })),
      !lipatanTertutup.has(kunci) && z.blok.map((b, n) => baris(b, `z${i}`, n, 1)),
    ];
  };
  return [
    tombol([gambarIcon('sparkles'), t('Tidy with AI')], () => bukaAiRapi(), { class: 'berikon', disabled: Boolean(coba) || !karosel.slide.some(s => isiUntukAi(s).length), title: t('Keep your text and get a better layout for it') }),
    h('div', { class: 'pohon' }, slide.zona.map(barisArea)),
  ];
}

// ---- Slide strip ----
function gambarKecil(slide, i) {
  const ukuran = UKURAN[karosel.setup.ukuran];
  const lebar = TINGGI_STRIP_PX * ukuran.lebar / ukuran.tinggi;
  return slide.layout ? gambarSlide(slide, ...urutanTayang(i), lebar) : h('div', { class: 'kerangka-kosong kecil', style: { width: `${lebar}px`, height: `${TINGGI_STRIP_PX}px` } }, String(i + 1));
}
function gambarStrip() {
  const strip = cari('strip');
  const gulir = strip.scrollLeft;
  strip.replaceChildren(...karosel.slide.map((slide, i) => h('div', { class: `kartu-slide ${slide.sembunyi ? 'tersembunyi' : ''}`, 'aria-current': String(i === aktif), draggable: 'true', ondragstart: e => mulaiSeret(e, { slide: i }), ...terimaSeret(['slide'], () => { const asal = diseret.slide; diseret = null; if (asal !== i) pindahSlide(asal, i); else segarkan(); }) },
    tombol(gambarKecil(i === aktif ? slideTampil() : slide, i), () => bukaSlide(i), { class: 'buka-slide', 'aria-label': t(slide.sembunyi ? 'Slide {0}, hidden' : 'Slide {0}', i + 1) }),
    slide.sembunyi && tombolIcon('eye-off', t('Show slide {0}', i + 1), () => sembunyikanSlide(i), { class: 'ikon-saja tanda-sembunyi' }),
    tombolIcon('ellipsis-vertical', t('Slide {0} menu', i + 1), e => bukaMenuSlide(e.currentTarget, i), { class: 'ikon-saja menu-slide' }))),
  tombol(t('+ Add slide'), tambahSlide, { class: 'tambah' }));
  strip.querySelectorAll('.bingkai').forEach(pasSlide);
  strip.scrollLeft = gulir;
}
function segarkanKartuAktif() {
  const wadah = cari('strip').children[aktif]?.querySelector('.buka-slide');
  if (!wadah) return;
  const gambar = gambarKecil(slideTampil(), aktif);
  wadah.replaceChildren(gambar);
  if (gambar.matches('.bingkai')) pasSlide(gambar);
}
function bukaMenu(pemicu, isiMenu) {
  const menu = cari('menu');
  menu.replaceChildren(...isiMenu.filter(Boolean).map(entri => { if (entri instanceof Node) return entri; const [nama, kerja, atribut] = entri; return nama ? tombol(nama, () => { menu.hidePopover(); kerja(); }, atribut) : h('hr'); }));
  menu.dataset.pemicu = pemicu.id;
  menu.showPopover();
  const r = pemicu.getBoundingClientRect(), m = menu.getBoundingClientRect();
  gayai(menu, { left: `${Math.max(8, Math.min(r.left, innerWidth - m.width - 8))}px`, top: `${r.bottom + m.height + 8 > innerHeight ? Math.max(8, r.top - m.height - 6) : r.bottom + 6}px` });
  menu.querySelector('button:not(:disabled)')?.focus();
}
const bukaMenuSlide = (pemicu, i) => bukaMenu(pemicu, [
  [t('Duplicate'), () => gandaSlide(i)],
  [karosel.slide[i].sembunyi ? t('Show slide') : t('Hide slide'), () => sembunyikanSlide(i)],
  [], [t('Move left'), () => pindahSlide(i, i - 1), { disabled: i === 0 }], [t('Move right'), () => pindahSlide(i, i + 1), { disabled: i === karosel.slide.length - 1 }],
  [], [t('Flip horizontally'), () => balikSlide(i, 'datar'), { disabled: !karosel.slide[i].layout }], [t('Flip vertically'), () => balikSlide(i, 'tegak'), { disabled: !karosel.slide[i].layout }],
  [], [t('Export this slide'), () => eksporPng([i]), { disabled: !isSlideSiap(karosel.slide[i]) }],
  [], [t('Delete'), () => hapusSlide(i), { disabled: karosel.slide.length === 1 }],
]);

// ---- Try bar, panel ----
function gambarBarCoba() {
  const bar = cari('bar-coba');
  bar.hidden = !coba;
  if (!coba) return;
  const jumlahSisa = coba.slide.simpanan.length;
  bar.replaceChildren(...[
    h('span', {}, coba.jenis === 'layout' ? [t('Trying this layout.'), jumlahSisa && t('{0} {1} of content didn’t fit and will be kept aside.', jumlahSisa, t(jumlahSisa === 1 ? 'piece' : 'pieces'))].filter(Boolean).join(' ') : t('Trying this style.')),
    tombol(t('Cancel'), () => { coba = null; segarkan(); }),
    coba.jenis === 'layout' ? tombol(t('Add as new slide'), () => pakaiCoba('baru')) : tombol(t('Apply to all slides'), () => pakaiCoba('semua')),
    tombol(t('Replace this slide'), () => pakaiCoba('ganti'), { class: 'utama' })]);
}
const TAB_KIRI = { layout: t('Layouts'), tambah: t('Add'), lapis: t('Layers') };
const IKON_TAB = { layout: 'layout-template', tambah: 'plus', lapis: 'layers' };
let kiriTerakhir = '', kananTerakhir = '';
// Redraws one panel and keeps its scroll position while it still shows the same thing.
function isiPanel(wadah, isi, isSama) {
  const gulir = isSama ? wadah.scrollTop : 0;
  lepasGaleri(wadah);
  wadah.replaceChildren(...[isi].flat(Infinity).filter(Boolean));
  wadah.scrollTop = gulir;
}
function gambarKiri() {
  // On a phone, tapping the open tab again folds the panel.
  const tab = (nama, ikon, isDipilih, buka, kelas) => tombol([gambarIcon(ikon), nama], () => { isPanelTerbuka = !(isDipilih && isPanelTerbuka && HP.matches); buka(); sisipan = null; segarkan(); }, { role: 'tab', 'aria-selected': String(isDipilih && (isPanelTerbuka || !HP.matches)), class: kelas });
  const daftarTab = Object.entries(TAB_KIRI).map(([id, nama]) => tab(nama, IKON_TAB[id], tabKiri === id && !(isSisiKanan && HP.matches), () => { tabKiri = id; isSisiKanan = false; }));
  // Style sits before Layers, the tab a phone needs least. It only shows on a phone.
  daftarTab.splice(-1, 0, tab(t('Style'), 'palette', isSisiKanan && !layarSetup && HP.matches, () => { isSisiKanan = true; layarSetup = null; }, 'tab-setelan'));
  // The raised middle button is an action, not a tab: it opens the AI dialog straight away.
  daftarTab.splice(2, 0, tombol([h('span', {}, gambarIcon('sparkles')), t('Tidy AI')], () => bukaAiRapi(), { id: 'tombol-ai', title: t('Tidy with AI') }));
  cari('tab-kiri').replaceChildren(...daftarTab);
  document.querySelector('main').dataset.sisi = isSisiKanan ? 'kanan' : 'kiri';
  document.querySelector('main').toggleAttribute('data-terlipat', !isPanelTerbuka);
  // Setup brings its own title and close button.
  document.querySelector('main').toggleAttribute('data-setup', isSisiKanan && Boolean(layarSetup));
  cari('kepala-laci').replaceChildren(h('h2', {}, isSisiKanan ? t('Style') : TAB_KIRI[tabKiri]),
    tombolIcon('x', t('Close'), () => { isPanelTerbuka = false; sisipan = null; segarkan(); }));
  const sekarang = `${tabKiri}-${aktif}`;
  isiPanel(cari('isi-kiri'), { layout: panelLayout, tambah: panelTambah, lapis: panelLapis }[tabKiri](), sekarang === kiriTerakhir);
  kiriTerakhir = sekarang;
}
function gambarPanel() {
  const blok = !layarSetup && !coba && terpilih && letak(slideAktif(), terpilih)?.isi;
  const area = !layarSetup && !coba && areaTerpilih();
  const sekarang = `${layarSetup}-${aktif}-${blok?.id}-${area && nomorAreaTerpilih()}`;
  isiPanel(cari('panel'), layarSetup ? (layarSetup === 'brand' ? panelBrand() : panelSetup()) : blok ? panelElemen(blok) : area ? panelArea(area, nomorAreaTerpilih()) : panelSlide(), sekarang === kananTerakhir);
  kananTerakhir = sekarang;
}
function segarkanAtas() {
  cari('undo').disabled = !riwayat.length && !coba;
  cari('redo').disabled = !ulangan.length;
  cari('tombol-ai').disabled = Boolean(coba) || !karosel.slide.some(s => isiUntukAi(s).length);
  cari('setup').setAttribute('aria-pressed', String(Boolean(layarSetup)));
  segarkanReset();
  if (cari('simpan-setup')) cari('simpan-setup').hidden = potretSetup() === setupTersimpan;
  if (document.activeElement !== cari('nama')) cari('nama').value = karosel.nama;
  document.title = `${karosel.nama} - Geser`;
}
function segarkanSlide() { gambarPanggung(); if (tabKiri === 'lapis') gambarKiri(); segarkanKartuAktif(); segarkanAtas(); }
function segarkan() {
  // The panel reads sizes from the drawn slide, so the stage comes first.
  gambarBarCoba(); gambarKiri(); gambarStrip(); gambarPanggung(); gambarPanel(); segarkanAtas();
}
function pasangFont() { cari('gaya-font').textContent = semuaFont().map(f => cssFont(f, alamatRagam)).join('\n'); }

// ---- Dialog ----
function bukaDialog(judul, ...isi) {
  const dialog = cari('dialog');
  dialog.replaceChildren(h('div', { class: 'baris judul-panel' }, h('h2', {}, judul), tombolIcon('x', t('Close'), () => dialog.close())), ...isi.flat().filter(Boolean));
  // Keys a previous dialog listened for must not carry over.
  dialog.onkeydown = null;
  dialog.classList.remove('dialog-lebar');
  if (!dialog.open) dialog.showModal();
  return dialog;
}
function tanyaNama(judul, label, awal, sesudah) {
  const masukan = h('input', { value: awal, 'aria-label': label, maxlength: 80, required: true });
  const dialog = bukaDialog(judul, h('form', { class: 'grup', onsubmit: e => { e.preventDefault(); const nama = masukan.value.trim(); if (!nama) return; dialog.close(); sesudah(nama); } }, masukan, tombol(t('Save'), null, { type: 'submit', class: 'utama' })));
  masukan.select();
}
function pilihIcon(sesudah) {
  const kisi = h('div', { class: 'kisi-icon' });
  const keterangan = h('p');
  const cariIcon = kata => {
    const dicari = kata.trim().toLowerCase();
    const kunci = KAMUS_ICON[dicari] || dicari;
    const cocok = !kunci ? ICON_SARAN.filter(nama => nama in ICON_LUCIDE) : Object.keys(ICON_LUCIDE).filter(nama => nama.includes(kunci) || ICON_LUCIDE[nama][1].includes(kunci)).sort((a, b) => b.startsWith(kunci) - a.startsWith(kunci));
    keterangan.textContent = cocok.length ? t(cocok.length > JUMLAH_ICON_TAMPIL ? '{0} icons, showing the {1} best matches' : '{0} icons', cocok.length, JUMLAH_ICON_TAMPIL) : t('No icons found. Try another word.');
    kisi.replaceChildren(...cocok.slice(0, JUMLAH_ICON_TAMPIL).map(nama => tombolIcon(nama, nama, () => { cari('dialog').close(); sesudah(nama); })));
  };
  const masukan = h('input', { type: 'search', placeholder: t('Search icons: calendar, user, money'), 'aria-label': t('Search icons'), oninput: e => cariIcon(e.target.value) });
  bukaDialog(t('Pick an icon'), masukan, keterangan, kisi);
  cariIcon('');
  masukan.focus();
}
// Behaves like Instagram: one slide in view, one step per swipe, arrow or dot.
function bukaPreview() {
  const isi = karosel.slide.map((slide, i) => [slide, i]).filter(([slide]) => isSlideSiap(slide) && !slide.sembunyi);
  if (!isi.length) return pesan(t('There are no slides to preview yet.'));
  const ukuran = UKURAN[karosel.setup.ukuran];
  // Whole pixels, or the scroll position would drift off the slide edges.
  const isMelebar = ukuran.keluarga === 'landscape';
  const lebar = Math.floor(Math.min(isMelebar ? LEBAR_PREVIEW_LEBAR_MAKS_PX : LEBAR_PREVIEW_MAKS_PX, innerWidth - 64, (innerHeight - RUANG_PREVIEW_PX) * ukuran.lebar / ukuran.tinggi));
  const geseran = h('div', { class: 'geseran', style: { width: `${lebar}px` }, tabindex: '0', 'aria-label': t('Swipe through the slides') }, isi.map(([slide, i]) => gambarSlide(slide, ...urutanTayang(i), lebar, 'akhir')));
  let tujuan = 0;
  const nomorTampil = () => Math.round(geseran.scrollLeft / lebar);
  const pindah = nomor => {
    tujuan = Math.max(0, Math.min(isi.length - 1, nomor));
    geseran.scrollTo({ left: tujuan * lebar, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const sebelum = tombolIcon('chevron-left', t('Previous slide'), () => pindah(tujuan - 1), { class: 'ikon-saja arah sebelum' });
  const sesudah = tombolIcon('chevron-right', t('Next slide'), () => pindah(tujuan + 1), { class: 'ikon-saja arah sesudah' });
  const titik = isi.map((_, n) => tombol('', () => pindah(n), { 'aria-label': t('Go to slide {0}', n + 1) }));
  const hitungan = h('p', { class: 'hitungan', role: 'status' });
  const tandai = nomor => {
    for (const [panah, isUjung] of [[sebelum, nomor === 0], [sesudah, nomor === isi.length - 1]]) {
      // A hidden button drops the focus, and with it the arrow keys.
      if (isUjung && document.activeElement === panah) geseran.focus();
      panah.hidden = isUjung;
    }
    titik.forEach((t, n) => t.setAttribute('aria-current', String(n === nomor)));
    hitungan.textContent = `${nomor + 1} / ${isi.length}`;
  };
  geseran.onscroll = () => tandai(nomorTampil());
  geseran.onscrollend = () => { tujuan = nomorTampil(); };
  const dialog = bukaDialog(t('Preview'), h('div', { class: 'jendela-geser' }, geseran, sebelum, sesudah), h('div', { class: 'titik-geser' }, titik), hitungan, h('small', {}, t('Empty elements aren’t shown.')));
  dialog.classList.toggle('dialog-lebar', isMelebar);
  dialog.onkeydown = e => {
    const arah = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!arah) return;
    e.preventDefault();
    pindah(tujuan + arah);
  };
  geseran.querySelectorAll('.bingkai').forEach(pasSlide);
  geseran.scrollLeft = 0;
  tandai(0);
  geseran.focus();
}

// ---- Save, open, export ----
function tulisStatus(isi, isGagal = false) { cari('status').textContent = isi; cari('status').classList.toggle('gagal', isGagal); }
function jadwalkanSimpan() {
  tulisStatus(t('Saving...'));
  clearTimeout(jedaSimpan);
  jedaSimpan = setTimeout(simpanSekarang, JEDA_SIMPAN_MS);
}
async function simpanSekarang() {
  clearTimeout(jedaSimpan);
  jedaSimpan = null;
  if (!isPegangData) return;
  karosel.diubah = Date.now();
  try {
    await Promise.all([tulisDb('desain', karosel.id, bungkusDesain(karosel, pustaka)), tulisDb('pustaka', 'pustaka', pustaka), tulisDb('pustaka', 'terakhir', karosel.id)]);
    if (!jedaSimpan) tulisStatus(t('Saved on this computer'));
  } catch (galat) {
    console.error(galat);
    tulisStatus(t('Not saved. Save it as a file for now.'), true);
  }
}
async function bukaKarosel(baru) {
  await lengkapiLogo(pustaka.brand);
  gantiKarosel(baru);
  pasangFont();
  segarkan();
  await simpanSekarang();
}
async function mulaiBaru() { await simpanSekarang(); await bukaKarosel(karoselBaru(setupUntukBaru(karosel.setup))); }
const bukaFile = () => pilihFile('.geser,application/json', false, async ([file]) => {
  const isi = periksaFile(await file.text());
  await simpanSekarang();
  for (const [id, alamat] of Object.entries(isi.berkas || {})) await tambahBerkas(await (await fetch(alamat)).blob(), id);
  const { karosel: masuk, brandSalinan } = gabungBungkus(isi, false);
  // The design with this id may have changed here since, so the file opens as a copy.
  const isUdahAda = (await kunciDb('desain')).includes(masuk.id);
  await bukaKarosel(isUdahAda ? { ...masuk, id: idBaru() } : masuk);
  pesan(brandSalinan ? t('Opened. The brand in the file differs from yours, so it was added as "{0}".', brandSalinan.nama) : t('{0} opened.', karosel.nama));
});
const namaBerkas = nama => nama.replace(/[\\/:*?"<>|]+/g, '-').trim() || 'geser';
async function simpanSebagai() {
  if (!window.showSaveFilePicker) return tanyaNama(t('Save as'), t('File name'), karosel.nama, async nama => { setelNama(nama); unduh(await buatFile(karosel, pustaka), `${namaBerkas(nama)}.geser`); pesan(t('The file is in your Downloads folder.')); });
  try {
    const tujuan = await showSaveFilePicker({ suggestedName: `${namaBerkas(karosel.nama)}.geser`, types: [{ description: t('Geser design'), accept: { 'application/json': ['.geser'] } }] });
    const tulis = await tujuan.createWritable();
    await tulis.write(await buatFile(karosel, pustaka));
    await tulis.close();
    setelNama(tujuan.name.replace(/\.geser$/, ''));
    pesan(t('Saved as {0}.', tujuan.name));
  } catch (galat) { if (galat.name !== 'AbortError') pesan(t('Couldn’t save: {0}', galat.message)); }
}
function setelNama(nama) { catat('nama'); karosel.nama = nama; segarkanAtas(); }

async function bukaDaftarDesain() {
  await simpanSekarang();
  const desain = (await semuaDb('desain')).sort((a, b) => b.karosel.diubah - a.karosel.diubah);
  const tanggal = new Intl.DateTimeFormat(BAHASA, { dateStyle: 'medium', timeStyle: 'short' });
  bukaDialog(t('My designs'), h('p', {}, t('Stored in this browser, on this computer. For a backup, use Save as .geser.')), h('div', { class: 'daftar-desain' }, desain.map(bungkus => {
    const { karosel: k } = bungkus;
    const isIni = k.id === karosel.id;
    return h('div', { class: 'baris' },
      tombol([h('strong', {}, k.nama), h('small', {}, `${k.slide.length === 1 ? t('1 slide') : t('{0} slides', k.slide.length)}, ${isIni ? t('open now') : tanggal.format(k.diubah)}`)], () => { cari('dialog').close(); if (!isIni) bukaKarosel(gabungBungkus(bungkus, true).karosel); }, { class: 'buka-desain' }),
      tombolIcon('trash', t('Delete {0}', k.nama), () => konfirmasiHapusDesain(k), { disabled: isIni, title: isIni ? t('The open design can’t be deleted') : null }));
  })));
}
const konfirmasiHapusDesain = k => bukaDialog(t('Delete "{0}"?', k.nama), h('p', {}, t('This can’t be undone.')), h('div', { class: 'baris' }, tombol(t('Cancel'), bukaDaftarDesain), tombol(t('Delete design'), async () => { await hapusDb('desain', k.id); bukaDaftarDesain(); }, { class: 'utama' })));

// Kept outside the design storage, because the page needs it before that opens.
const KUNCI_TEMA = 'geser-tema';
function pasangTema(tema) { localStorage.setItem(KUNCI_TEMA, tema); document.documentElement.dataset.tema = tema; }
// Everything on screen is built with t() once, so a reload is the whole switch.
// ponytail: reloading drops the undo history. Redraw in place if people switch mid-edit.
async function pasangBahasa(bahasa) {
  if (bahasa === BAHASA) return;
  await simpanSekarang();
  localStorage.setItem(KUNCI_BAHASA, bahasa);
  location.reload();
}
const bukaMenuFile = pemicu => bukaMenu(pemicu, [
  [t('New'), mulaiBaru], [t('My designs'), bukaDaftarDesain], [], [t('Open .geser file'), bukaFile], [t('Save as .geser'), simpanSebagai], [],
  pilihan(t('Language'), NAMA_BAHASA, BAHASA, pasangBahasa),
  pilihan(t('Theme'), { system: t('System'), light: t('Light'), dark: t('Dark') }, document.documentElement.dataset.tema, tema => { pasangTema(tema); cari('menu').hidePopover(); }),
  h('small', { class: 'versi' }, `Geser ${VERSI_APLIKASI}`),
]);
function bukaMenuExport(pemicu) {
  const siap = slideTayang().filter(i => isSlideSiap(karosel.slide[i]));
  bukaMenu(pemicu, [[t('This slide as PNG'), () => eksporPng([aktif]), { disabled: !isSlideSiap(slideAktif()) }], [t('All slides ({0} PNG in a ZIP)', siap.length), () => eksporPng(siap), { disabled: !siap.length }]]);
}
const jumlahKosong = slide => semuaBlok(slide).filter(b => !b.sembunyi && !isTerisi(b)).length;
function eksporPng(nomorSlide) {
  coba = null;
  const kosong = nomorSlide.filter(i => jumlahKosong(karosel.slide[i]));
  if (!kosong.length) return jalankanEkspor(nomorSlide);
  bukaDialog(t('Some elements are empty'), h('p', {}, t('Slide {0} still has empty elements. Sample text won’t be in the image, and empty photos become plain boxes.', kosong.map(i => i + 1).join(', '))),
    h('div', { class: 'baris' }, tombol(t('Fill them in'), () => { cari('dialog').close(); bukaSlide(kosong[0]); }), tombol(t('Export anyway'), () => { cari('dialog').close(); jalankanEkspor(nomorSlide); }, { class: 'utama' })));
}
async function jalankanEkspor(nomorSlide) {
  cari('export').disabled = true;
  const nama = namaBerkas(karosel.nama);
  try {
    const gambar = [];
    for (const [urutan, i] of nomorSlide.entries()) {
      pesan(t('Creating image {0} of {1}...', urutan + 1, nomorSlide.length));
      gambar.push({ name: `${nama}-${String(urutanTayang(i)[0] + 1).padStart(2, '0')}.png`, blob: await gambarPng(karosel.slide[i], ...urutanTayang(i)) });
    }
    if (gambar.length === 1) unduh(gambar[0].blob, gambar[0].name);
    else unduh(createZip(await Promise.all(gambar.map(async g => ({ name: g.name, bytes: new Uint8Array(await g.blob.arrayBuffer()) })))), `${nama}.zip`);
    pesan(gambar.length === 1 ? t('The PNG is in your Downloads folder.') : t('{0} PNGs are in your Downloads folder.', gambar.length));
  } catch (galat) { console.error(galat); pesan(t('Export failed: {0}', galat.message)); } finally { cari('export').disabled = false; }
}

// ---- Buttons and startup ----
terjemahkanHalaman();
cari('file').append(gambarIcon('menu'));
cari('setup').prepend(gambarIcon('settings'));
cari('preview').prepend(gambarIcon('eye'));
cari('undo').append(gambarIcon('undo-2'));
cari('redo').append(gambarIcon('redo-2'));
cari('undo').onclick = undo;
cari('redo').onclick = redo;
// A second tap on the button closes its menu. The browser has already dismissed it by the time
// `click` fires, so whether it was open has to be read on the way down.
function pasangTombolMenu(id, bukaMenunya) {
  let isTadiTerbuka = false;
  cari(id).onpointerdown = e => { isTadiTerbuka = cari('menu').matches(':popover-open') && cari('menu').dataset.pemicu === e.currentTarget.id; };
  cari(id).onclick = e => {
    if (isTadiTerbuka) cari('menu').hidePopover();
    else bukaMenunya(e.currentTarget);
    isTadiTerbuka = false;
  };
}
pasangTombolMenu('file', bukaMenuFile);
pasangTombolMenu('export', bukaMenuExport);
cari('preview').onclick = bukaPreview;
cari('setup').onclick = () => layarSetup ? tutupSetup() : bukaSetup();
cari('nama').oninput = e => { if (e.target.value.trim()) setelNama(e.target.value); };
cari('nama').onblur = segarkanAtas;
cari('panggung').onclick = e => { if (!e.target.closest('#lapisan') && (terpilih || sisipan)) { terpilih = sisipan = null; segarkan(); } };
cari('pilih-file').onchange = e => terimaFile([...e.target.files]);

document.addEventListener('keydown', e => {
  if (cari('dialog').open || !isPegangData) return;
  const isMengetik = e.target.closest('input, select, [contenteditable]');
  const tombolDitekan = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) {
    const kerja = { z: e.shiftKey ? redo : undo, y: redo, s: simpanSebagai, d: terpilih && !areaTerpilih() && !isMengetik ? () => gandaBlok(terpilih) : null }[tombolDitekan];
    if (!kerja) return;
    e.preventDefault();
    const isDiKetikan = e.target.closest('.ketik');
    kerja();
    if (isDiKetikan && [undo, redo].includes(kerja)) document.querySelector(`[data-field="${terpilih}"] .ketik`)?.focus();
    return;
  }
  if (isMengetik) return;
  if (e.key === t('Delete') && terpilih && !coba) areaTerpilih() ? hapusArea(nomorAreaTerpilih()) : hapusBlok(terpilih);
  if (e.key === 'Escape' && (terpilih || sisipan || coba)) {
    // Out one level at a time: element, then its area, then nothing.
    const slide = slideAktif();
    const nomor = terpilih && !coba && !areaTerpilih() ? slide.zona.indexOf(zonaDari(slide, terpilih)) : -1;
    terpilih = nomor < 0 ? null : `z${nomor}`;
    sisipan = coba = null;
    segarkan();
  }
  if (e.key === 'ArrowRight' && aktif < karosel.slide.length - 1) bukaSlide(aktif + 1);
  if (e.key === 'ArrowLeft' && aktif > 0) bukaSlide(aktif - 1);
});
addEventListener('resize', () => isPegangData && gambarPanggung());
for (const lebar of [HP, PANEL_SEMPIT]) lebar.addEventListener('change', () => isPegangData && segarkan());
document.addEventListener('visibilitychange', () => { if (document.hidden && jedaSimpan) simpanSekarang(); });
addEventListener('pagehide', () => { if (jedaSimpan) simpanSekarang(); });

// Two tabs saving at once would overwrite each other, so only one may hold the storage.
function kunciTab(isRebut) {
  return new Promise((selesai, gagal) => {
    navigator.locks.request('geser', isRebut ? { steal: true } : { ifAvailable: true }, kunci => {
      selesai(Boolean(kunci));
      return kunci && new Promise(() => {});
    }).catch(galat => {
      if (galat.name !== 'AbortError') return gagal(galat);
      isPegangData = false;
      layarPenuh(t('Geser is now in use in another tab'), t('Use it here'), () => location.reload());
    });
  });
}
function layarPenuh(isi, namaTombol, kerja) {
  document.body.classList.add('terkunci');
  cari('layar-penuh').replaceChildren(h('p', {}, isi), tombol(namaTombol, kerja, { class: 'utama' }));
  cari('layar-penuh').hidden = false;
}
async function mulai(isRebut = false) {
  if (!await kunciTab(isRebut)) return layarPenuh(t('Geser is already open in another tab.'), t('Use it here'), () => mulai(true));
  document.body.classList.remove('terkunci');
  cari('layar-penuh').hidden = true;
  await bukaDb();
  navigator.storage?.persist?.();
  await muatBerkas();
  pustaka = { ...pustaka, ...await bacaDb('pustaka', 'pustaka') };
  karosel.setup.brand = brandAktif().id;
  const terakhir = await bacaDb('pustaka', 'terakhir');
  const bungkus = terakhir && await bacaDb('desain', terakhir);
  if (bungkus) gantiKarosel(gabungBungkus(bungkus, true).karosel);
  await lengkapiLogo(pustaka.brand);
  isPegangData = true;
  tulisStatus(bungkus ? t('Saved on this computer') : t('Saves automatically on this computer'));
  pasangFont();
  await Promise.all(Object.values(brandAktif().font).map(id => document.fonts.load(`16px ${keluargaFont(cariFont(id))}`)));
  segarkan();
}
document.fonts.addEventListener('loadingdone', () => isPegangData && gambarPanggung());
mulai().catch(galat => { console.error(galat); layarPenuh(t('Geser couldn’t start: {0}', galat.message), t('Try again'), () => location.reload()); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(galat => console.warn('Offline mode is off:', galat));
