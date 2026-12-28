'use strict';

// Panel parts for areas, for the table, timeline and calendar elements, and for the series name and handle.

const NAMA_SUMBU = { datar: ['arrow-left-right', t('Flip horizontally')], tegak: ['arrow-up-down', t('Flip vertically')] };
// Flipping has no state of its own besides the two axes, so both are icon buttons.
const tombolBalik = slide => h('div', { class: 'ruas' }, Object.entries(NAMA_SUMBU).map(([sumbu, [namaIcon, nama]]) =>
  tombolIcon(namaIcon, nama, () => balikSlide(aktif, sumbu), { 'aria-pressed': String(Boolean(slide.balik?.[sumbu])) })));

// ---- Area ----
// What the area looks like right now, in slide pixels, read from the drawn slide. Rotation does not count.
function ukurArea(nomor) {
  const wadah = document.querySelector(`#panggung [data-area="${nomor}"]`);
  return wadah && { kiri: wadah.offsetLeft, atas: wadah.offsetTop, lebar: wadah.offsetWidth, tinggi: wadah.offsetHeight, isian: parseFloat(getComputedStyle(wadah).paddingLeft) || 0 };
}
function keKotakPersen({ kiri, atas, lebar, tinggi }) {
  const ukuran = UKURAN[karosel.setup.ukuran];
  const persen = (px, penuh) => Math.round(px / penuh * 10000) / 100;
  return { kiri: persen(kiri, ukuran.lebar), atas: persen(atas, ukuran.tinggi), lebar: persen(lebar, ukuran.lebar), tinggi: persen(tinggi, ukuran.tinggi) };
}
const SIFAT_AREA = { warna: ['latarSendiri'], ukuran: ['ukuranSendiri', 'putar', 'isian'], posisi: ['tegakSendiri', 'rataSendiri'], sudut: ['sudut'], tepi: ['tepi'] };
const BATAS_ISIAN_AREA_PX = [0, 200];
function panelArea(zona, nomor) {
  const slide = slideAktif();
  const balik = slide.balik || {};
  const kotak = ukurArea(nomor);
  if (!kotak) return panelSlide();
  const { lebar, tinggi } = UKURAN[karosel.setup.ukuran];
  const setel = isi => ubah(() => setelGaya(zona, isi));
  const setelKotak = (sifat, px) => {
    const baru = { ...ukurArea(nomor), [sifat]: px };
    setelGaya(zona, { ukuranSendiri: cerminKotak(keKotakPersen(baru), balik) });
  };
  const bidangKotak = (tanda, judul, sifat, batas) => bidangGeser(tanda, t('{0} in pixels', judul), Math.round(kotak[sifat]), { batas: batas.map(Math.round) }, `${sifat}-area-${nomor}`, px => { if (px !== undefined) setelKotak(sifat, px); });
  const [, ukuranMaks] = BATAS_AREA_PERSEN.ukuran, [letakMin, letakMaks] = BATAS_AREA_PERSEN.letak;
  const bagianArea = (judul, daftarSifat, ...isi) => bagian(judul, tombolReset(t('Reset {0}', judul.toLowerCase()), () => isGayaBeda(zona, daftarSifat), () => ubah(() => resetGaya(zona, daftarSifat))), ...isi);
  const latarSlide = slide.gaya.latar || slide.latarLayout || 'terang';
  const latarKini = latarDipakai(zona, latarSlide) || 'tanpa';
  const petakWarna = Object.entries({ tanpa: t('None'), ...tPeta(SEMUA_LATAR) }).map(([id, nama]) =>
    tombol('', () => setel({ latarSendiri: id }), { class: `warna ${id === 'tanpa' ? 'kosong' : ''}`, style: { 'background-color': id === 'tanpa' ? null : hexLatar(brandAktif(), id) }, title: nama, 'aria-label': t('{0} background', nama), 'aria-pressed': String(latarKini === id) }));
  const tegak = tegakDipakai(zona, slide);
  // A layout may draw its own border: 4px, sometimes dashed.
  const tepi = zona.tepi || (zona.garisTepi ? { tebal: TEPI_LAYOUT_PX, warna: 'kuat', isPutus: zona.garisTepi === 'putus' } : null);
  const rata = rataDipakai({ rata: zona.blok[0]?.rata }, zona.rataSendiri, slide.gaya);
  const semuaSifat = Object.values(SIFAT_AREA).flat();
  const semua = tombolReset(t('Reset this area'), () => isGayaBeda(zona, semuaSifat), () => ubah(() => resetGaya(zona, semuaSifat)));
  semua.className = 'reset reset-semua';
  semua.append(t('Reset this area'));
  return [
    h('div', { class: 'kepala-panel' }, gambarIcon(zona.foto ? 'image' : 'square-dashed'), h('h2', {}, namaArea(zona, nomor)),
      tombolIcon('send-to-back', t('Move backward'), () => pindahArea(nomor, -1), { disabled: nomor === 0 }),
      tombolIcon('bring-to-front', t('Move forward'), () => pindahArea(nomor, 1), { disabled: nomor === slide.zona.length - 1 }),
      tombolIcon('copy', t('Duplicate area'), () => gandaArea(nomor, cerminKotak(keKotakPersen(ukurArea(nomor)), balik))),
      tombolIcon('trash', t('Delete area'), () => hapusArea(nomor), { disabled: slide.zona.length === 1 })),
    !zona.foto && bagianArea(t('Color'), SIFAT_AREA.warna, h('div', { class: 'papan-warna' }, petakWarna)),
    bagianArea(t('Size and position'), SIFAT_AREA.ukuran,
      h('div', { class: 'dua-kolom', title: t('Pixels on the {0} × {1} slide, measured before rotation', lebar, tinggi) },
        bidangKotak('X', t('From left'), 'kiri', [lebar * letakMin / 100, lebar * letakMaks / 100]), bidangKotak('Y', t('From top'), 'atas', [tinggi * letakMin / 100, tinggi * letakMaks / 100]),
        bidangKotak('W', t('Width'), 'lebar', [1, lebar * ukuranMaks / 100]), !zona.bundar && bidangKotak('H', t('Height'), 'tinggi', [1, tinggi * ukuranMaks / 100]),
        bidangGeser('triangle-right', t('Rotation'), (zona.putar || 0) * tandaPutar(balik), { batas: BATAS_PUTAR_DERAJAT }, `putar-area-${nomor}`, derajat => setelGaya(zona, { putar: (derajat || 0) * tandaPutar(balik) })),
        !zona.foto && bidangGeser('P', t('Padding'), Math.round(kotak.isian), { batas: BATAS_ISIAN_AREA_PX, petunjuk: t('Space inside the area, in px') }, `isian-area-${nomor}`, px => setelGaya(zona, { isian: `${px || 0}px` })))),
    !zona.bundar && bagianArea(t('Appearance'), SIFAT_AREA.sudut, bidangSudut(`sudut-area-${zona.blok[0]?.id || nomor}`, zona.sudut, 0, balik, sudut => setelGaya(zona, { sudut }))),
    tambahan({ judul: t('Border'), isAda: Boolean(tepi?.tebal), tambah: () => setel({ tepi: { ...TEPI_AWAL } }), hapus: () => setel({ tepi: zona.garisTepi ? { tebal: 0 } : null }),
      reset: tombolReset(t('Reset border'), () => isGayaBeda(zona, SIFAT_AREA.tepi), () => ubah(() => resetGaya(zona, SIFAT_AREA.tepi))) },
      bidangTepi(`tepi-area-${nomor}`, tepi, latarKini === 'tanpa' ? latarSlide : latarKini, baru => setelGaya(zona, { tepi: baru }))),
    !zona.foto && bagianArea(t('Content position'), SIFAT_AREA.posisi,
      petakRata(t('Area'), { tegak: cerminTegak(tegak, balik), rata: cerminRata(rata, balik), isWarisan: !zona.tegakSendiri && !zona.rataSendiri },
        (t, r) => setel({ tegakSendiri: cerminTegak(t, balik), rataSendiri: cerminRata(r, balik) }), t => setel({ tegakSendiri: cerminTegak(t, balik) }))),
    semua,
  ];
}
const TEPI_LAYOUT_PX = 4;
const namaArea = (zona, nomor) => t(zona.foto ? 'Photo area {0}' : 'Area {0}', nomor + 1);

// ---- Table, timeline, calendar ----
// Rows of a list the user can add to, remove from and reorder.
// Editing starts from the sample, so changing one cell doesn't empty the rest of the table.
function barisUrut(blok, butir, i, simpan) {
  const tukarBaris = arah => ubah(() => { [butir[i], butir[i + arah]] = [butir[i + arah], butir[i]]; simpan(); });
  return [
    tombolIcon('arrow-up', t('Move row up'), () => tukarBaris(-1), { disabled: i === 0 }),
    tombolIcon('arrow-down', t('Move row down'), () => tukarBaris(1), { disabled: i === butir.length - 1 }),
  ];
}
function penyuntingButir(blok) {
  const butir = blok.butir || salin(blok.contoh);
  const simpan = () => { blok.butir = butir; if (blok.jenis === 'kalender') blok.pilihanSendiri = true; };
  const ketik = (nilai, contoh, label, setel, atribut) => h('input', { value: nilai, placeholder: contoh || label, 'aria-label': label, maxlength: BATAS_HURUF_SEL, oninput: e => { catat(`${blok.jenis}-${blok.id}`); setel(e.target.value); simpan(); segarkanSlide(); }, ...atribut });
  return { butir, simpan, ketik };
}

function fieldTabel(blok) {
  const { butir, simpan, ketik } = penyuntingButir(blok);
  const jumlahKolom = butir[0].length;
  const [kolomMin, kolomMaks] = BATAS_TABEL.kolom;
  const [barisMin, barisMaks] = BATAS_TABEL.baris;
  const ubahBentuk = kerja => ubah(() => { kerja(); simpan(); });
  const setelKolom = jumlah => ubahBentuk(() => {
    for (const daftarSel of [butir, blok.contoh]) daftarSel.forEach(sel => { sel.length = Math.min(sel.length, jumlah); while (sel.length < jumlah) sel.push(''); });
    if (blok.sorotKolom >= jumlah) delete blok.sorotKolom;
  });
  const nomor = jumlah => Object.fromEntries([['tanpa', t('None')], ...Array.from({ length: jumlah }, (_, i) => [i, String(i + 1)])]);
  const setelSorot = sifat => nilai => ubah(() => { if (nilai === 'tanpa') delete blok[sifat]; else blok[sifat] = Number(nilai); });
  return [
    pilihanTurun(t('Model'), tPeta(MODEL_TABEL), blok.model, model => ubah(() => { blok.model = model; })),
    pilihan(t('First row is a header'), { true: t('Yes'), false: t('No') }, Boolean(blok.isKepala), x => ubah(() => { blok.isKepala = x === 'true'; })),
    pilihanTurun(t('Highlight column'), nomor(jumlahKolom), blok.sorotKolom ?? 'tanpa', setelSorot('sorotKolom')),
    pilihanTurun(t('Highlight row'), nomor(butir.length), blok.sorotBaris ?? 'tanpa', setelSorot('sorotBaris')),
    pilihan(t('Columns'), Object.fromEntries(Array.from({ length: kolomMaks - kolomMin + 1 }, (_, i) => [i + kolomMin, String(i + kolomMin)])), jumlahKolom, n => setelKolom(Number(n))),
    butir.map((sel, i) => h('div', { class: 'poin-ketik' },
      h('div', { class: 'baris' }, h('small', { class: 'nama-baris' }, i === 0 && blok.isKepala ? t('Header') : t('Row {0}', i + 1)), barisUrut(blok, butir, i, simpan),
        tombolIcon('x', t('Delete row'), () => ubahBentuk(() => { butir.splice(i, 1); blok.contoh.splice(i, 1); delete blok.sorotBaris; }), { disabled: butir.length === barisMin })),
      h('div', { class: 'kisi-sel' }, sel.map((tulisan, k) => ketik(tulisan, blok.contoh[i]?.[k], t('Row {0}, column {1}', i + 1, k + 1), x => { sel[k] = x; }))))),
    tombol([gambarIcon('plus'), t('Add row')], () => ubahBentuk(() => { butir.push(Array(jumlahKolom).fill('')); blok.contoh.push(Array(jumlahKolom).fill('')); }), { class: 'berikon', disabled: butir.length >= barisMaks }),
    petunjuk(t('Type [v] for a check mark and [x] for a cross. Wrap words in ** to make them bold.')),
  ];
}

function fieldLinimasa(blok) {
  const { butir, simpan, ketik } = penyuntingButir(blok);
  const [min, maks] = BATAS_TITIK;
  return [
    h('div', { class: 'dua-kolom' },
      pilihanTurun(t('Direction'), tPeta(ARAH_LINIMASA), blok.arah || 'tegak', arah => ubah(() => { blok.arah = arah; })),
      pilihanTurun(t('Model'), tPeta(MODEL_LINIMASA), blok.model, model => ubah(() => { blok.model = model; }))),
    butir.map((titik, i) => h('div', { class: 'poin-ketik' },
      h('div', { class: 'baris' }, ketik(titik.kapan, blok.contoh[i]?.kapan, t('Date or label'), x => { titik.kapan = x; }), barisUrut(blok, butir, i, simpan),
        tombolIcon('x', t('Delete point'), () => ubah(() => { butir.splice(i, 1); blok.contoh.splice(i, 1); simpan(); }), { disabled: butir.length === min })),
      ketik(titik.judul, blok.contoh[i]?.judul, t('Title'), x => { titik.judul = x; }),
      ketik(titik.isi, blok.contoh[i]?.isi, t('Detail (optional)'), x => { titik.isi = x; }),
      ruas(t('State'), tPeta(STATUS_TITIK), titik.status || 'nanti', status => ubah(() => { titik.status = status; simpan(); })))),
    tombol([gambarIcon('plus'), t('Add point')], () => ubah(() => { butir.push({ kapan: '', judul: '', isi: '', status: 'nanti' }); blok.contoh.push({ kapan: t('Next'), judul: t('New point'), isi: '' }); simpan(); }), { class: 'berikon', disabled: butir.length >= maks }),
  ];
}

function fieldKalender(blok) {
  const { butir, simpan, ketik } = penyuntingButir(blok);
  const setel = isi => ubah(() => { Object.assign(blok, isi, { pilihanSendiri: true }); simpan(); });
  const angka = (judul, nilai, [min, maks], pakai) => h('label', { class: 'bidang' }, h('span', {}, judul),
    h('input', { type: 'number', min, max: maks, value: nilai, 'aria-label': judul, onchange: e => pakai(Math.min(maks, Math.max(min, Math.round(Number(e.target.value)) || min))) }));
  const hariBulanIni = [1, jumlahHari(blok.tahun, blok.bulan)];
  return [
    ruas(t('View'), tPeta(MODEL_KALENDER), blok.model, model => setel({ model })),
    h('div', { class: 'dua-kolom' },
      pilihanTurun(t('Month'), Object.fromEntries(NAMA_BULAN.map((nama, i) => [i + 1, t(nama)])), blok.bulan, bulan => setel({ bulan: Number(bulan) })),
      angka(t('Year'), blok.tahun, BATAS_TAHUN, tahun => setel({ tahun }))),
    pilihan(t('Week starts on'), tPeta(AWAL_PEKAN), blok.mulai, mulai => setel({ mulai })),
    blok.model === 'minggu' && angka(t('Show the week of day'), blok.tanggal || 1, hariBulanIni, tanggal => setel({ tanggal })),
    berjudul(t('Marked dates'), h('div', { class: 'tumpuk' }, butir.map((tanda, i) => h('div', { class: 'baris poin-tanda' },
      angka(t('Day'), tanda.tanggal, hariBulanIni, tanggal => ubah(() => { tanda.tanggal = tanggal; simpan(); })),
      ketik(tanda.label || '', t('Label (optional)'), t('Label'), x => { tanda.label = x; }),
      barisUrut(blok, butir, i, simpan),
      tombolIcon('x', t('Delete date'), () => ubah(() => { butir.splice(i, 1); simpan(); })))))),
    tombol([gambarIcon('plus'), t('Add date')], () => ubah(() => { butir.push({ tanggal: 1, label: '' }); simpan(); }), { class: 'berikon', disabled: butir.length >= BATAS_TANDA[1] }),
  ];
}
const FIELD_ELEMEN = { tabel: fieldTabel, linimasa: fieldLinimasa, kalender: fieldKalender };

// ---- The optional things on every slide: logo, slide number, category and handle ----
const tulisanPenanda = (nilai, contoh, label, kunci, setel) => h('input', { value: nilai || '', placeholder: contoh, 'aria-label': label, maxlength: BATAS_HURUF_PENANDA, oninput: e => { catat(kunci); setel(e.target.value); segarkanSlide(); } });
const NAMA_DI_NOMOR = { semua: t('All slides'), ujung: t('First and last'), tengah: t('All but first and last'), pertama: t('First only') };
const bidangUkuranPenanda = (nama, ukuran, kunci, setel) => bidangGeser('a-large-small', t('{0} size', nama), ukuran || 0, { batas: BATAS_UKURAN, petunjuk: t('{0} size. 0 is normal', nama) }, kunci, x => setel(x || 0));

// One add-on row in Setup. Removing keeps its settings, so adding again restores them.
function barisPenandaSetup(nama) {
  const { setup } = karosel;
  const judul = t(PENANDA[nama].nama), { contoh } = PENANDA[nama];
  const isTulisan = isPenandaTeksNama(nama);
  const isAda = isPenandaAktif(setup, nama);
  const isi = isTulisan && { ...PENANDA_TEKS_AWAL[nama], ...setup[nama] };
  const pasangTeks = bagianBaru => { setup[nama] = { ...PENANDA_TEKS_AWAL[nama], ...setup[nama], ...bagianBaru }; };
  const posisi = posisiPenanda(setup, nama);
  const petak = () => petakPosisi(t('{0} position', judul), posisi, baru => ubah(() => {
    if (isTulisan) return pasangTeks({ posisi: baru });
    setelPosisi(nama === 'logo' ? 'posisiLogo' : 'posisiNomor', nama === 'logo' ? 'posisiNomor' : 'posisiLogo', baru);
  }));
  const fields = () => {
    if (nama === 'logo') return [
      pilihanTurun('', Object.fromEntries(Object.entries(pilihanLogo(false)).filter(([id]) => id !== 'tanpa')), setup.logo, logo => ubah(() => { setup.logo = logo; }), t('Logo')),
      bidangUkuranPenanda(judul, setup.ukuranLogo, 'ukuran-logo', x => { setup.ukuranLogo = x; }),
      pilihanTurun('', { ujung: t('First and last'), semua: t('All slides') }, setup.logoDi, logoDi => ubah(() => { setup.logoDi = logoDi; }), t('Show logo on')),
    ];
    if (nama === 'nomor') return [
      pilihanTurun('', Object.fromEntries(Object.entries(tPeta(JENIS_NOMOR)).filter(([id]) => id !== 'tanpa')), setup.nomor, nomor => ubah(() => { setup.nomor = nomor; }), t('Number style')),
      bidangUkuranPenanda(judul, setup.ukuranNomor, 'ukuran-nomor', x => { setup.ukuranNomor = x; }),
      pilihanTurun('', NAMA_DI_NOMOR, setup.nomorDi || 'semua', di => ubah(() => { if (di === 'semua') delete setup.nomorDi; else setup.nomorDi = di; }), t('Show number on')),
    ];
    return [
      pilihanTurun('', tPeta(GAYA_PENANDA), isi.gaya, gaya => ubah(() => pasangTeks({ gaya })), t('{0} style', judul)),
      bidangUkuranPenanda(judul, isi.ukuran, `ukuran-${nama}`, x => pasangTeks({ ukuran: x })),
      pilihanTurun('', tPeta(NAMA_DI_PENANDA), isi.di, di => ubah(() => pasangTeks({ di })), t('Show {0} on', judul.toLowerCase())),
    ];
  };
  const [apa, ukuran, di] = isAda ? fields() : [];
  return tambahan({ judul, isAda, tambah: () => ubah(() => pasangPenanda(setup, nama, brandAktif().logo[0]?.id)), hapus: () => ubah(() => lepasPenanda(setup, nama)) },
    isAda && [
      isTulisan && tulisanPenanda(isi.teks, contoh, t('{0} text', judul), `${nama}-teks`, teks => pasangTeks({ teks })),
      nama === 'akun' && tulisanPenanda(isi.atas, t('Small line above (optional)'), t('Small line above the handle'), 'akun-atas', atas => pasangTeks({ atas })),
      h('div', { class: 'baris-penanda' }, h('div', { class: 'dua-kolom' }, apa, ukuran, di), petak()),
    ]);
}

// Whether Setup plus the slide's own settings would draw it, before this slide hides or forces it.
function isDigambarAwal(slide, nama) {
  const { setup, slide: semua } = karosel;
  if (nama === 'logo') return setup.logo !== 'tanpa' && !slide.logoLayout?.isTanpa && (setup.logoDi === 'semua' || aktif === 0 || aktif === semua.length - 1);
  if (nama === 'nomor') return nomorDipakai({}, setup, aktif, semua.length) !== 'tanpa';
  return !setup[nama]?.mati && DI_PENANDA[{ ...PENANDA_TEKS_AWAL[nama], ...setup[nama] }.di](aktif, semua.length);
}
const isDitambahDiSlide = (slide, nama) => isPenandaTeksNama(nama) ? Boolean(slide[nama]?.tampil || slide[nama]?.teks) : Boolean(slide[nama] && slide[nama] !== 'tanpa');
const KUNCI_PENANDA_SLIDE = { logo: ['logo', 'logoPosisi', 'logoUkuran'], nomor: ['nomor', 'nomorPosisi'], seri: ['seri'], akun: ['akun'] };
const hapusDariSlide = (slide, nama) => ubah(() => { for (const kunci of KUNCI_PENANDA_SLIDE[nama]) delete slide[kunci]; });
function pasangTeksSlide(slide, nama, bagianBaru) {
  const baru = Object.fromEntries(Object.entries({ ...slide[nama], ...bagianBaru }).filter(([, x]) => x !== undefined && x !== ''));
  if (Object.keys(baru).length) slide[nama] = baru; else delete slide[nama];
}
function tambahDiSlide(slide, nama) {
  const { setup } = karosel;
  const posisi = posisiBebas(setup, nama);
  ubah(() => {
    if (isPenandaTeksNama(nama)) return pasangTeksSlide(slide, nama, { tampil: true, teks: setup[nama]?.teks || PENANDA[nama].contoh, posisi });
    if (nama === 'logo') Object.assign(slide, { logo: setup.logoLama || brandAktif().logo[0]?.id || 'polos', logoPosisi: posisi });
    else Object.assign(slide, { nomor: setup.nomorLama || 'lengkap', nomorPosisi: posisi });
  });
}
function setelTampilDiSlide(slide, nama, isTampil) {
  const { setup } = karosel;
  ubah(() => {
    if (isPenandaTeksNama(nama)) return pasangTeksSlide(slide, nama, { tampil: isTampil === isDigambarAwal(slide, nama) ? undefined : isTampil });
    if (!isTampil) slide[nama] = 'tanpa';
    else if (isDigambarAwal(slide, nama)) delete slide[nama];
    else slide[nama] = setup[nama] !== 'tanpa' ? setup[nama] : setup[`${nama}Lama`] || (nama === 'logo' ? 'polos' : 'lengkap');
  });
}

// Per slide: only what Setup has, or what was added to this slide.
function bagianPenandaSlide(slide) {
  const { setup } = karosel;
  const ada = Object.keys(PENANDA).filter(nama => isPenandaAktif(setup, nama) || isDitambahDiSlide(slide, nama));
  const lainnya = Object.keys(PENANDA).filter(nama => !ada.includes(nama));
  const tambah = lainnya.length > 0 && tombolIcon('plus', t('Add to this slide only'), e => bukaMenu(e.currentTarget, lainnya.map(nama => [t(PENANDA[nama].nama), () => tambahDiSlide(slide, nama)])), { class: 'ikon-saja kecil' });
  return h('section', { class: `bagian ${ada.length ? '' : 'tertutup'}` }, h('div', { class: 'kepala-bagian' }, h('h3', {}, t('Logo, number & handle')), tambah), ada.map(nama => barisPenandaSlide(slide, nama)));
}
function barisPenandaSlide(slide, nama) {
  const { setup } = karosel;
  const judul = t(PENANDA[nama].nama), { icon: namaIcon, contoh } = PENANDA[nama];
  const isTampil = Boolean(document.querySelector(`#panggung .penanda.${nama === 'nomor' ? 'nomor-slide' : nama}`));
  const isHanyaSlide = !isPenandaAktif(setup, nama);
  const kepala = h('div', { class: 'kepala-bagian' }, gambarIcon(namaIcon), h('span', { class: 'nama-penanda' }, judul),
    !isHanyaSlide && tombolReset(t('Reset {0} on this slide', judul.toLowerCase()), () => KUNCI_PENANDA_SLIDE[nama].some(k => slide[k] != null), () => hapusDariSlide(slide, nama)),
    tombolIcon(isTampil ? 'eye' : 'eye-off', t(isTampil ? 'Hide {0} on this slide' : 'Show {0} on this slide', judul.toLowerCase()), () => setelTampilDiSlide(slide, nama, !isTampil), { class: 'ikon-saja kecil' }),
    isHanyaSlide && tombolIcon('minus', t('Remove {0} from this slide', judul.toLowerCase()), () => hapusDariSlide(slide, nama), { class: 'ikon-saja kecil' }));
  const baris = h('div', { class: 'penanda-slide', id: `${nama}-slide` }, kepala);
  if (!isTampil) return baris;
  const teksPenanda = isPenandaTeksNama(nama) && { ...PENANDA_TEKS_AWAL[nama], ...setup[nama], ...slide[nama] };
  const { posisiLogo, posisiNomor, ukuranLogo } = penandaSlide(slide, setup);
  const posisi = { logo: posisiLogo, nomor: posisiNomor }[nama] || teksPenanda.posisi;
  const petak = petakPosisi(t('{0} position on this slide', judul), posisi, baru => ubah(() => {
    if (isPenandaTeksNama(nama)) pasangTeksSlide(slide, nama, { posisi: baru });
    else slide[`${nama}Posisi`] = baru;
  }));
  const fields = () => {
    if (nama === 'logo') return [
      pilihanTurun('', Object.fromEntries(Object.entries(pilihanLogo(!isHanyaSlide)).filter(([id]) => id !== 'tanpa')), slide.logo || 'ikut', logo => ubah(() => { slide.logo = logo === 'ikut' ? null : logo; }), t('Logo on this slide')),
      bidangUkuranPenanda(judul, ukuranLogo, `ukuran-logo-${slide.id}`, x => { slide.logoUkuran = x; }),
    ];
    if (nama === 'nomor') return pilihanTurun('', Object.fromEntries(Object.entries({ ...(!isHanyaSlide && { ikut: t('Same as Setup') }), ...tPeta(JENIS_NOMOR) }).filter(([id]) => id !== 'tanpa')), slide.nomor || 'ikut', nomor => ubah(() => { if (nomor === 'ikut') delete slide.nomor; else slide.nomor = nomor; }), t('Number style on this slide'));
    return tulisanPenanda(slide[nama]?.teks, setup[nama]?.teks || contoh, t('{0} text on this slide', judul), `${nama}-slide`, teks => pasangTeksSlide(slide, nama, { teks }));
  };
  baris.append(h('div', { class: 'baris-penanda' }, h('div', { class: 'tumpuk' }, fields()), petak));
  return baris;
}
