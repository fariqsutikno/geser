// Run: node tests/tes.js
const assert = require('node:assert');
const { existsSync, readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

const AKAR = join(__dirname, '..');
const DIPAKAI = ['bahasa.js', 'icon.js', 'layout.js', 'teks.js', 'slide.js', 'grafik.js', 'elemen.js', 'simpan.js', 'designmd.js', 'prompt.js', 'zip.js'];
const kode = DIPAKAI.map(nama => readFileSync(join(AKAR, 'js', nama), 'utf8')).join('\n')
  + readFileSync(join(AKAR, 'js', 'keadaan.js'), 'utf8').replaceAll("'use strict';", '');
const geser = new Function('segarkan', 'jadwalkanSimpan', 'pesan', 'pasangFont', `${kode}
  return { pecahAlinea, LATAR_PUCAT, hexLatar, warnaPermukaan, kontras, susunPromptLayout, susunPromptGaya, bacaLayoutAi, ambilDesignMd, CONTOH_LAYOUT_AI, CONTOH_GAYA_AI, tinggiEfektif, rataDipakai, tulisDesignMd, bacaDesignMd, BRAND_AWAL, LOGO_LAYOUT, penandaSlide, ikutMargin, marginDipakai, pxPeran, pxTeks, judulDariPeran, angkaPoin, nomorSorot, LAYOUT, PERAN, ICON_LUCIDE, KELOMPOK, dariMarkah, ubahRentang, isRentangBersifat, tekankanRentang, teksPolos, terapkanLayout, slideBaru, semuaBlok, semuaDaftar, periksaFile, bungkusDesain,
    susunPromptRapi, susunPromptRapiSemua, bacaLayoutAiSemua, cekKataSama, susunSlideRapi, bagiLebarKolom, setelGaya, isGayaBeda, resetGaya, isKolomBeda, resetKolom, ubah, undo, redo, tambahBlok, pindahBlok, simpanJadiLayout, pilihLayout, pakaiCoba, gabungBungkus, balikSlide, cerminJarak, cerminKotak, cerminPosisi, cerminRata, cerminTegak, kisiBulan, hariSepekan, tagLayout, isCariCocok, rapikanTag, CONTOH_BLOK_AI, isElemenSah, dariMarkah, latarDipakai, penandaTeks, hapusArea, gandaArea, pindahArea, UKURAN, LAYOUT_KOSONG, TIDAK_MUAT, cocokUkuran, isSlideSiap, sembunyikanSlide, urutanTayang, keluargaKhusus, karoselBaru, setupUntukBaru, isPenandaAktif, pasangPenanda, lepasPenanda, cerminSudut, jarakHurufDipakai, keadaan: () => ({ karosel, pustaka, aktif, coba, riwayat }) };`)(() => {}, () => {}, () => {}, () => {});
const layout = id => geser.LAYOUT.find(l => l.id === id);

// Rich text
const potongan = geser.ubahRentang([{ isi: 'one two six' }], 4, 7, { tebal: true });
assert.deepEqual(potongan, [{ isi: 'one ' }, { isi: 'two', tebal: true }, { isi: ' six' }]);
assert.deepEqual(geser.ubahRentang(potongan, 0, 11, { tebal: undefined }).map(p => p.isi), ['one two six']);
assert(geser.isRentangBersifat(potongan, 4, 7, 'tebal', false) && !geser.isRentangBersifat(potongan, 3, 7, 'tebal', false));
assert.equal(geser.ubahRentang(potongan, 4, 7, { warna: 'aksen' })[1].tebal, true, 'color must not drop bold');

// Line breaks left at the end of a text are not paragraphs
assert.deepEqual(geser.pecahAlinea([{ isi: 'a\n\nb\n' }, { isi: ' \n' }]), [[{ isi: 'a' }], [], [{ isi: 'b' }]]);

// Alignment: element, then column or section, then slide, then layout
const blokRata = { rataSendiri: 'kanan', rata: 'tengah' };
assert.equal(geser.rataDipakai(blokRata, 'tengah', { rata: 'penuh' }), 'kanan');
assert.equal(geser.rataDipakai({ rata: 'tengah' }, 'kanan', { rata: 'penuh' }), 'kanan');
assert.equal(geser.rataDipakai({ rata: 'tengah' }, undefined, { rata: 'penuh' }), 'penuh');
assert.equal(geser.rataDipakai({ rata: 'tengah' }, null, { rata: null }), 'tengah');
assert.equal(geser.rataDipakai({}, null, {}), 'kiri');

// Column widths
assert.deepEqual(geser.bagiLebarKolom([50, 50], 0, 30), [30, 70]);
assert.deepEqual(geser.bagiLebarKolom([50, 25, 25], 0, 40), [40, 30, 30]);
assert.deepEqual(geser.bagiLebarKolom([50, 50], 0, 99), [90, 10]);

// Margins
const setupUji = { ukuran: '4:5', logo: 'nama', posisiLogo: 'bawah-kiri', nomor: 'lengkap', posisiNomor: 'atas-kiri' };
assert.deepEqual(geser.marginDipakai(setupUji), { atas: 72, kanan: 96, bawah: 136, kiri: 96 });
assert.equal(geser.marginDipakai({ ...setupUji, margin: { '4:5': { kiri: 40 }, '9:16': { kiri: 10 } } }).kiri, 40);
assert.equal(geser.ikutMargin('58% 96px 0 52%'), '58% var(--kanan) 0 52%');
assert.equal(geser.ikutMargin('0 40px 0 72px', '0 50% 0 0'), '0 40px 0 var(--kiri)', 'mid-slide gaps stay');
assert.equal(geser.ikutMargin('A 96px B', '0 0 42% 0'), 'A var(--kanan) B var(--kiri)');
assert.equal(geser.ikutMargin('A 0 45% -36px'), 'A 0 45% -36px');

// Golden ratio scale
const brandUji = { judulPx: 110 };
assert.deepEqual(['raksasa', 'judul', 'subjudul', 'paragraf', 'label'].map(p => geser.pxPeran(p, brandUji)), [178, 110, 68, 42, 26]);
assert.equal(geser.judulDariPeran('paragraf', 42), 110);
assert.equal(geser.judulDariPeran('label', 500), 200, 'clamped');
assert.equal(geser.pxTeks({ peran: 'judul', px: 150 }, brandUji), 110, 'own px is ignored');
assert.equal(geser.pxTeks({ peran: 'raksasa', px: 330 }, {}), 272);
for (const l of geser.LAYOUT) assert(!/"peran":"(?!raksasa)[^}]*"px"/.test(JSON.stringify(l.tata)), `${l.id}: sizes must come from the scale`);

// Charts
assert.deepEqual(['1.250,5', '1,250.5', '1,250', '0.125', '3,5', '12%', '', '-4', '2.5'].map(nilai => geser.angkaPoin({ nilai })), [1250.5, 1250.5, 1250, 0.125, 3.5, 12, 0, 0, 2.5]);
assert.equal(geser.nomorSorot([{ nilai: '2' }, { nilai: '9' }]), 1);
assert.equal(geser.nomorSorot([{ nilai: '2', sorot: true }, { nilai: '9' }]), 0);

// Layouts
assert.equal(geser.LAYOUT.length, 306);
assert.equal(new Set(geser.LAYOUT.map(l => l.id)).size, 306);
for (const [kelompok, jumlah, keluarga] of [['story', 20, 'story'], ['presentasi', 30, 'landscape']]) {
  const anggota = geser.LAYOUT.filter(l => l.kelompok === kelompok);
  assert(anggota.length === jumlah && anggota.every(l => l.untuk.join() === keluarga), kelompok);
}
for (const l of geser.LAYOUT) {
  assert(l.kolom <= 3 && geser.KELOMPOK[l.kelompok], l.id);
  const slide = geser.terapkanLayout(geser.slideBaru(), l);
  for (const b of geser.semuaBlok(slide)) {
    assert(b.jenis !== 'teks' || geser.PERAN[b.peran], `${l.id}: ${b.peran}`);
    for (const p of b.jenis === 'daftar' ? b.contoh : []) assert(!p.icon || geser.ICON_LUCIDE[p.icon], `${l.id}: ${p.icon}`);
    assert(!b.icon || geser.ICON_LUCIDE[b.icon], `${l.id}: ${b.icon}`);
  }
}

// Outside Basic, a different start position or alignment alone is not a new layout
const bentuk = l => JSON.stringify(l.tata, (kunci, isi) => ['tegak', 'rata', 'contoh', 'warna', 'latar', 'sisi'].includes(kunci) ? undefined : isi);
const bentukTerpakai = new Map();
for (const l of geser.LAYOUT.filter(l => l.kelompok !== 'dasar')) { assert(!bentukTerpakai.has(bentuk(l)), `${l.id} is a twin of ${bentukTerpakai.get(bentuk(l))}`); bentukTerpakai.set(bentuk(l), l.id); }

// Changing layouts must never lose content
let slide = geser.terapkanLayout(geser.slideBaru(), layout('isi-title-and-three-columns'));
geser.semuaBlok(slide).filter(b => b.jenis === 'teks').forEach((b, i) => { b.teks = [{ isi: `isi ${i}` }]; });
const hitungIsi = s => [...geser.semuaBlok(s), ...s.simpanan].filter(b => b.teks && !b.hiasan).map(b => geser.teksPolos(b.teks)).sort();
const isiAwal = hitungIsi(slide);
for (const l of geser.LAYOUT) { slide = geser.terapkanLayout(slide, l); assert.deepEqual(hitungIsi(slide), isiAwal, l.id); }

// Every icon the app uses must exist in the pack
const gabungKode = daftar => daftar.map(nama => readFileSync(join(AKAR, 'js', nama), 'utf8')).join('\n');
const kodeEditor = gabungKode(['panel.js', 'editor.js', 'keadaan.js']);
const kodePanelBaru = gabungKode(['panel-elemen.js', 'panel-ai.js']);
const namaIcon = [...(kodeEditor + kodePanelBaru).matchAll(/(?:gambarIcon|tombolIcon|icon)\('([\w-]+)'/g), ...kodeEditor.matchAll(/: \['([\w-]+)', '/g)].map(m => m[1])
  .concat(kodeEditor.match(/ICON_SARAN = '(.*?)'/)[1].split(' '), [...kodeEditor.match(/ICON_JENIS = \{(.*?)\}/)[1].matchAll(/'([\w-]+)'/g)].map(m => m[1]));
assert.deepEqual(namaIcon.filter(nama => !geser.ICON_LUCIDE[nama]), []);

// Logo per slide: slide first, then layout, then Setup. The number steps aside when they meet.
for (const id of Object.keys(geser.LOGO_LAYOUT)) assert(layout(id), id);
assert.deepEqual(geser.penandaSlide({ logoLayout: { posisi: 'atas-kiri' } }, setupUji), { posisiLogo: 'atas-kiri', posisiNomor: 'atas-kanan', ukuranLogo: 0 });
assert.deepEqual(geser.penandaSlide({ logoLayout: { posisi: 'atas-kiri' }, logoPosisi: 'bawah-kanan', logoUkuran: 3 }, setupUji), { posisiLogo: 'bawah-kanan', posisiNomor: 'atas-kiri', ukuranLogo: 3 });

// A photo keeps an effect the user picked, and drops one that only came with the layout
const slideFoto = geser.terapkanLayout(geser.slideBaru(), layout('cover-title-on-a-photo'));
const fotoAsal = geser.semuaBlok(slideFoto).find(b => b.jenis === 'gambar');
fotoAsal.gambar = 'berkas';
const efekSesudah = () => geser.semuaBlok(geser.terapkanLayout(slideFoto, layout('gambar-full-photo'))).find(b => b.gambar).efek;
assert.equal(efekSesudah(), undefined);
Object.assign(fotoAsal, { efek: { blur: 9 }, isEfekSendiri: true });
assert.deepEqual(efekSesudah(), { blur: 9 });

// Undo, redo, trying a layout as a new slide
geser.pilihLayout(layout('isi-title-and-body'));
geser.tambahBlok('judul', { daftarId: 'z0', posisi: 0 });
const jumlahBlok = () => geser.semuaBlok(geser.keadaan().karosel.slide[0]).length;
assert.equal(jumlahBlok(), 3);
geser.undo(); assert.equal(jumlahBlok(), 2);
geser.redo(); assert.equal(jumlahBlok(), 3);
geser.ubah(() => { geser.semuaBlok(geser.keadaan().karosel.slide[0])[0].teks = [{ isi: 'Halo' }]; });
geser.pilihLayout(layout('cover-title-at-the-bottom'));
geser.pakaiCoba('baru');
assert.equal(geser.keadaan().karosel.slide.length, 2);
assert.equal(geser.keadaan().karosel.slide[0].layout, 'isi-title-and-body');
geser.tambahBlok('kolom3', { daftarId: 'z0', posisi: 0 });
const { karosel, pustaka } = geser.keadaan();
const wadahKolom = geser.semuaBlok(karosel.slide[1]).find(b => b.kolom);
geser.pindahBlok(wadahKolom.id, { daftarId: `${wadahKolom.id}.0`, posisi: 0 });
assert.equal(geser.semuaBlok(karosel.slide[1]).filter(b => b.kolom).length, 1);
geser.simpanJadiLayout('Coba');
assert(geser.semuaBlok({ zona: geser.keadaan().pustaka.layout[0].tata }).every(b => !b.id && !b.asli));

// Reset goes back to what the layout gave, not to blank
const blokGaya = geser.terapkanLayout(geser.slideBaru(), layout('dasar-middle-center')).zona[0].blok[0];
const sifatGaya = ['rata', 'peran', 'ukuran', 'warna'];
assert(!geser.isGayaBeda(blokGaya, sifatGaya), 'layout values are not user changes');
geser.setelGaya(blokGaya, { peran: 'label', warna: 'aksen', ukuran: 2 });
geser.setelGaya(blokGaya, { peran: 'raksasa' });
assert(geser.isGayaBeda(blokGaya, sifatGaya));
geser.resetGaya(blokGaya, sifatGaya);
assert.deepEqual([blokGaya.peran, blokGaya.rata, blokGaya.warna, blokGaya.ukuran], ['judul', 'tengah', undefined, undefined]);
geser.setelGaya(blokGaya, { ukuran: 1 });
geser.setelGaya(blokGaya, { ukuran: 0 });
assert(!geser.isGayaBeda(blokGaya, ['ukuran']), 'back to the starting value');
// Designs saved before `asli` clear only what a layout never sets
const blokLama = { jenis: 'teks', peran: 'judul', warna: 'aksen', ukuran: 3, fokusX: 10 };
assert(geser.isGayaBeda(blokLama, ['ukuran']) && !geser.isGayaBeda(blokLama, ['warna', 'peran']));
geser.resetGaya(blokLama, ['ukuran', 'warna', 'fokusX']);
assert.deepEqual([blokLama.ukuran, blokLama.fokusX, blokLama.warna], [undefined, undefined, 'aksen']);
const indukUji = { asli: {} };
geser.setelGaya(indukUji, { tegakKolom: ['akhir', 'tengah'] });
geser.resetKolom(indukUji, 0);
assert.deepEqual(indukUji.tegakKolom, ['awal', 'tengah']);
assert(!geser.isKolomBeda(indukUji, 0) && geser.isKolomBeda(indukUji, 1));

// .geser files
const file = { format: 'geser', versi: 1, ...geser.bungkusDesain(karosel, pustaka), berkas: {} };
assert.equal(geser.periksaFile(JSON.stringify(file)).karosel.id, karosel.id);
assert.throws(() => geser.periksaFile('halo'), /isn’t a Geser file/);
assert.throws(() => geser.periksaFile(JSON.stringify({ ...file, versi: 99 })), /newer version/);
assert.throws(() => geser.periksaFile(JSON.stringify({ ...file, berkas: { x: 'https://example.test/a.png' } })), /damaged/);
const brandLain = structuredClone(file); brandLain.brand[0].warna.aksen = '#112233';
assert.equal(geser.gabungBungkus(brandLain, false).brandSalinan.nama, 'Your brand (from file)');
assert.equal(geser.gabungBungkus(file, false).brandSalinan, null);
// DESIGN.md: what is written reads back the same, and files from other tools work
const setupGaya = { logo: 'l1', ukuranLogo: 1.25, posisiLogo: 'atas-kanan', logoDi: 'semua', nomor: 'garis', posisiNomor: 'bawah-kiri', margin: { '4:5': { atas: 40, kanan: 50, bawah: 60, kiri: 70 } } };
const brandGaya = { ...structuredClone(geser.BRAND_AWAL[0]), nama: 'A "quoted": brand #1', judulPx: 120, logo: [{ id: 'l1', nama: 'Black', pasangan: 'l2' }, { id: 'l2', nama: 'White' }] };
const gaya = geser.bacaDesignMd(geser.tulisDesignMd(brandGaya, setupGaya, { l1: 'data:image/png;base64,AAAA', l2: 'data:image/png;base64,BBBB' }));
assert.equal(gaya.nama, brandGaya.nama);
assert.deepEqual(gaya.warna, brandGaya.warna);
assert.deepEqual(gaya.font, { judul: 'Google Sans', isi: 'Google Sans', label: 'Google Sans' });
assert.equal(gaya.judulPx, 120);
assert.deepEqual(gaya.logo, [{ nama: 'Black', alamat: 'data:image/png;base64,AAAA', pasangan: 'White' }, { nama: 'White', alamat: 'data:image/png;base64,BBBB', pasangan: undefined }]);
assert.equal(gaya.namaLogo, 'Black');
const { logo: _logo, ...setupTanpaLogo } = setupGaya;
assert.deepEqual(gaya.setup, setupTanpaLogo);
const gayaLuar = geser.bacaDesignMd("---\nname: Heritage\ncolors:\n  primary: '#b8422e' # clay\n  surface: \"#FFF\"\ntypography:\n  headline-lg:\n    fontFamily: Public Sans, sans-serif\n    fontSize: 48px\n---\n## Overview\n");
assert.deepEqual([gayaLuar.nama, gayaLuar.warna, gayaLuar.font, gayaLuar.judulPx, gayaLuar.setup], ['Heritage', { aksen: '#b8422e', terang: '#FFFFFF' }, { judul: 'Public Sans' }, undefined, {}]);
assert.deepEqual(geser.bacaDesignMd('---\ncolors:\n  primary: "#000000"\ngeser:\n  logoSize: 999\n  margins:\n    "4:5": "1 2 3"\n    "9:9": "1 2 3 4"\n---\n').setup, { margin: {} });
assert.throws(() => geser.bacaDesignMd('# Hello'), /DESIGN.md/);
assert.throws(() => geser.bacaDesignMd('---\nname: x\n---\n'), /No usable colors/);
// The default example style must stay importable
assert.equal(geser.bacaDesignMd(readFileSync(join(AKAR, 'styles', 'default.design.md'), 'utf8')).nama, 'Default');
// Pale backgrounds stay readable, with the built-in brand and with an imported style
const gayaContoh = geser.bacaDesignMd(readFileSync(join(AKAR, 'styles', 'default.design.md'), 'utf8'));
for (const brand of [geser.BRAND_AWAL[0], { warna: { ...geser.BRAND_AWAL[0].warna, ...gayaContoh.warna } }]) {
  for (const id of Object.keys(geser.LATAR_PUCAT)) {
    const permukaan = geser.warnaPermukaan(brand, id);
    assert.match(permukaan['--latar'], /^#[0-9a-f]{6}$/);
    assert(geser.kontras(permukaan['--latar'], permukaan['--tinta']) >= 4.5, id);
  }
  assert.equal(geser.hexLatar(brand, 'toString'), brand.warna.terang, 'unknown ids fall back to Light');
}

// Heights: an untouched block shows what it looks like now, on every slide size
assert.equal(geser.tinggiEfektif({ jenis: 'gambar' }, { ukuran: '4:5' }), 420);
assert.equal(geser.tinggiEfektif({ jenis: 'gambar' }, { ukuran: '1:1' }), 309);
assert.equal(geser.tinggiEfektif({ jenis: 'ruang', ukuran: 25 }, { ukuran: '1:1' }), 240);

// The examples inside the AI prompts work as answers
const contohAi = JSON.stringify(geser.CONTOH_LAYOUT_AI);
assert(geser.susunPromptLayout('a quiz').includes('a quiz') && geser.susunPromptGaya('calm').includes(geser.CONTOH_GAYA_AI));
const tataAi = geser.bacaLayoutAi(`Sure, here it is:\n\`\`\`json\n${contohAi}\n\`\`\`\nEnjoy.`);
assert.deepEqual(geser.bacaLayoutAi(`Here: ${contohAi} done`), tataAi);
assert(geser.semuaBlok(geser.terapkanLayout(geser.slideBaru(), tataAi)).length >= 3);
const gayaAi = geser.bacaDesignMd(geser.ambilDesignMd(`Here you go:\n\`\`\`markdown\n${geser.CONTOH_GAYA_AI}\`\`\`\n`));
assert.equal(Object.keys(gayaAi.warna).length, 5);
assert(gayaAi.judulPx && gayaAi.setup.nomor);
assert.equal(geser.bacaDesignMd(geser.ambilDesignMd(`Of course.\n\n${geser.CONTOH_GAYA_AI}`)).nama, gayaAi.nama);

// Broken or hostile layout answers are refused with a reason
const rusak = (ubahContoh, pola) => { const salinan = structuredClone(geser.CONTOH_LAYOUT_AI); ubahContoh(salinan); assert.throws(() => geser.bacaLayoutAi(JSON.stringify(salinan)), pola); };
assert.throws(() => geser.bacaLayoutAi('no json here'), /No JSON/);
assert.throws(() => geser.bacaLayoutAi('{ "name": '), /JSON/);
assert.throws(() => geser.bacaLayoutAi(`{"name":"${'x'.repeat(30000)}"}`), /too long/);
rusak(t => { t.style = 'x'; }, /unknown property "style"/);
rusak(t => { t.areas[0].inset = '0; background: url(https://example.test)'; }, /inset/);
rusak(t => { t.areas[0].inset = '0 60% 0 60%'; }, /no room/);
rusak(t => { t.areas[0].padding = '9999px'; }, /padding/);
rusak(t => { t.areas = []; }, /areas/);
rusak(t => { t.areas = Array(40).fill(t.areas[0]); }, /areas/);
rusak(t => { t.areas[0].blocks[0].type = 'script'; }, /type/);
rusak(t => { t.areas[0].blocks[0].role = 'constructor'; }, /role/);
rusak(t => { t.areas[0].blocks[0].onclick = 'x'; }, /unknown property/);
rusak(t => { t.areas[0].blocks[0].text = 'x'.repeat(999); }, /text/);
rusak(t => { t.areas[0].blocks = [{ type: 'icon', name: '__proto__' }]; }, /icon/);
rusak(t => { t.areas[0].blocks = [{ type: 'chart', model: 'bars', rows: [] }]; }, /rows/);
rusak(t => { t.areas[0].rotate = '45deg'; }, /rotate/);
rusak(t => { t.background = 'url(x)'; }, /background/);
assert.throws(() => geser.bacaLayoutAi(contohAi.replace('"name":', '"__proto__":{},"name":')), /unknown property/);

// Flipping: mirrored values return on the second flip, and the slide is stored exactly as before
for (const balik of [{ datar: true }, { tegak: true }, { datar: true, tegak: true }]) {
  for (const jarak of ['var(--atas) 96px var(--bawah) 96px', '0 58% 0 0', '20% 14% 24% 12%']) assert.equal(geser.cerminJarak(geser.cerminJarak(jarak, balik), balik), jarak);
  const kotak = { kiri: 10, atas: 20, lebar: 30, tinggi: 40 };
  assert.deepEqual(geser.cerminKotak(geser.cerminKotak(kotak, balik), balik), kotak);
  assert.equal(geser.cerminPosisi(geser.cerminPosisi('atas-kiri', balik), balik), 'atas-kiri');
}
assert.equal(geser.cerminJarak('72px', { datar: true, tegak: true }), '72px 72px 72px 72px');
assert.equal(geser.cerminJarak('var(--atas) 96px 40% 0', { tegak: true }), '40% 96px var(--bawah) 0');
assert.equal(geser.cerminJarak('var(--atas) 96px 40% 0', { datar: true }), 'var(--atas) 0 40% 96px');
assert.deepEqual([geser.cerminRata('kiri', { datar: true }), geser.cerminRata('penuh', { datar: true }), geser.cerminTegak('awal', { tegak: true }), geser.cerminTegak('sebar', { tegak: true })], ['kanan', 'penuh', 'akhir', 'sebar']);
const sebelumBalik = JSON.stringify(geser.keadaan().karosel.slide[0]);
geser.balikSlide(0, 'datar');
assert.deepEqual(geser.keadaan().karosel.slide[0].balik, { datar: true });
geser.balikSlide(0, 'datar');
assert.equal(JSON.stringify(geser.keadaan().karosel.slide[0]), sebelumBalik, 'flip twice equals the original');

// Calendar math: leap February, both week starts, weeks across months
const feb = geser.kisiBulan(2028, 2, 'senin');
assert.equal(feb.flat().filter(Boolean).length, 29);
assert.deepEqual(feb[0], [0, 1, 2, 3, 4, 5, 6], '1 Feb 2028 is a Tuesday');
assert.deepEqual(geser.kisiBulan(2028, 2, 'minggu')[0], [0, 0, 1, 2, 3, 4, 5]);
assert.equal(geser.kisiBulan(2027, 2, 'senin').flat().filter(Boolean).length, 28);
assert.deepEqual(geser.hariSepekan(2027, 3, 1, 'senin').map(h => h.tanggal), [1, 2, 3, 4, 5, 6, 7]);
assert.deepEqual(geser.hariSepekan(2027, 3, 1, 'minggu').map(h => [h.tanggal, h.bulan])[0], [28, 2]);
assert.deepEqual(geser.hariSepekan(2027, 2, 31, 'senin').map(h => h.namaHari)[0], 'Mon', 'a day past the month end is clamped');

// Table, timeline and calendar validation
const tabelSah = { jenis: 'tabel', model: 'garis', contoh: [['a', 'b'], ['c', 'd']] };
assert(geser.isElemenSah.tabel(tabelSah));
for (const salah of [{ contoh: [['a']] }, { contoh: [['a', 'b'], ['c']] }, { contoh: [[1, 2]] }, { model: 'x' }, { butir: 'x' }, { contoh: Array(30).fill(['a', 'b']) }, { sorotKolom: '1' }]) assert(!geser.isElemenSah.tabel({ ...tabelSah, ...salah }), JSON.stringify(salah));
const lini = { jenis: 'linimasa', model: 'titik', arah: 'tegak', contoh: [{ judul: 'a', status: 'kini' }] };
assert(geser.isElemenSah.linimasa(lini) && !geser.isElemenSah.linimasa({ ...lini, contoh: [{ status: 'x' }] }) && !geser.isElemenSah.linimasa({ ...lini, arah: 'x' }) && !geser.isElemenSah.linimasa({ ...lini, contoh: [] }));
const kal = { jenis: 'kalender', model: 'bulan', bulan: 2, tahun: 2028, mulai: 'senin', contoh: [{ tanggal: 29 }] };
assert(geser.isElemenSah.kalender(kal) && !geser.isElemenSah.kalender({ ...kal, bulan: 13 }) && !geser.isElemenSah.kalender({ ...kal, tahun: 1e9 }) && !geser.isElemenSah.kalender({ ...kal, contoh: [{ tanggal: 40 }] }));

// Tags and search
assert(geser.tagLayout(layout('banding-comparison-table')).includes('table'));
assert(geser.tagLayout(layout('promo-giveaway')).includes('giveaway'));
assert(geser.isCariCocok(layout('promo-giveaway'), 'give list'));
assert(!geser.isCariCocok(layout('promo-giveaway'), 'give calendar'));
assert(geser.isCariCocok(layout('acara-month-calendar'), '', ['calendar', 'infographic']) && !geser.isCariCocok(layout('acara-month-calendar'), '', ['table']));
assert.deepEqual(geser.rapikanTag(' Tips, tips , Give Away,'), ['tips', 'give away']);

// Highlight markup
assert.deepEqual(geser.dariMarkah('a ==b== c'), [{ isi: 'a ' }, { isi: 'b', stabilo: true }, { isi: ' c' }]);

// Areas: a picked color is taken as is, deleting keeps what the user wrote
assert.equal(geser.latarDipakai({ latar: 'terang' }, 'terang'), 'gelap');
assert.equal(geser.latarDipakai({ latar: 'netral', latarSendiri: 'terang' }, 'terang'), 'terang');
assert.equal(geser.latarDipakai({ latar: 'netral', latarSendiri: 'tanpa' }, 'terang'), undefined);

// Markers are off until set, and a slide can hide or change them
const setupSeri = { seri: { teks: 'Stories', di: 'ujung' } };
assert.equal(geser.penandaTeks('seri', {}, {}, 0, 3), null);
assert.equal(geser.penandaTeks('seri', {}, setupSeri, 1, 3), null);
assert.equal(geser.penandaTeks('seri', {}, setupSeri, 2, 3).posisi, 'atas-kanan');
assert.equal(geser.penandaTeks('seri', { seri: { tampil: false } }, setupSeri, 0, 3), null);
assert.equal(geser.penandaTeks('seri', { seri: { tampil: true, teks: 'Other' } }, setupSeri, 1, 3).teks, 'Other');
const gayaPenanda = geser.bacaDesignMd(geser.tulisDesignMd(geser.BRAND_AWAL[0], { ...geser.keadaan().karosel.setup, seri: { teks: 'Career: "stories"' }, akun: { teks: '@you', atas: 'Written by', posisi: 'bawah-kiri', di: 'tengah', gaya: 'kotak' } }));
assert.deepEqual([gayaPenanda.setup.seri.teks, gayaPenanda.setup.akun], ['Career: "stories"', { teks: '@you', atas: 'Written by', posisi: 'bawah-kiri', di: 'tengah', gaya: 'kotak' }]);

// New fields in a file are checked, and an old design without them still opens unchanged
const berkasAsli = JSON.stringify(file);
assert.equal(JSON.stringify({ ...geser.periksaFile(berkasAsli), }), berkasAsli);
const jahat = ubahFile => { const salinan = JSON.parse(berkasAsli); ubahFile(salinan.karosel, salinan.karosel.slide[0]); assert.throws(() => geser.periksaFile(JSON.stringify(salinan)), /damaged/, ubahFile.toString()); };
jahat((k, s) => { s.zona[0].latarSendiri = 'url(x)'; });
jahat((k, s) => { s.zona[0].ukuranSendiri = { kiri: '0;x', atas: 0, lebar: 1, tinggi: 1 }; });
jahat((k, s) => { s.zona[0].putar = 999; });
jahat((k, s) => { s.zona[0].blok[0].putar = '1deg) scale(9'; });
jahat((k, s) => { s.zona[0].blok[0].ekor = 'x'; });
jahat((k, s) => { s.zona[0].blok[0].jarakParagraf = 1e9; });
jahat((k, s) => { s.zona[0].blok.push({ id: 'x', jenis: 'tabel', model: 'garis', contoh: 'x' }); });
jahat((k, s) => { s.balik = { datar: 'ya' }; });
jahat((k, s) => { s.seri = { teks: 'x'.repeat(999) }; });
jahat(k => { k.setup.akun = { teks: 'a', posisi: 'tengah' }; });
jahat(k => { k.setup.seri = { gaya: 'x' }; });

// Tidy with AI keeps the user's words
const slideTulis = geser.terapkanLayout(geser.slideBaru(), layout('isi-title-and-body'));
const [judulTulis, isiTulis] = geser.semuaBlok(slideTulis).filter(b => b.jenis === 'teks');
judulTulis.teks = [{ isi: 'Upload less' }];
isiTulis.teks = [{ isi: 'Turn it into Markdown first.' }];
assert(geser.susunPromptRapi('', slideTulis).includes('Turn it into Markdown first.'));
const jawabRapi = isi => geser.bacaLayoutAi(JSON.stringify({ name: 'Tidy', advice: ['Solution first.'], areas: [{ inset: 'var(--atas) 96px var(--bawah) 96px', blocks: [{ type: 'text', role: 'title', text: 'Upload less' }, { type: 'text', role: 'body', text: isi }] }] }));
const tataRapi = jawabRapi('**Turn** it into Markdown first.');
geser.cekKataSama(slideTulis, tataRapi);
assert.throws(() => geser.cekKataSama(slideTulis, jawabRapi('Turn it into Markdown.')), /changed your text. Missing: Markdown first./);
const slideRapi = geser.susunSlideRapi(slideTulis, tataRapi);
assert.deepEqual(geser.semuaBlok(slideRapi).map(b => geser.teksPolos(b.teks)), ['Upload less', 'Turn it into Markdown first.']);
assert(slideRapi.layout && !slideRapi.simpanan.length);
assert.equal(geser.susunSlideRapi({ ...slideTulis, gaya: { ...slideTulis.gaya, tegak: 'awal' } }, tataRapi).gaya.tegak, null);

const kolomAi = geser.bacaLayoutAi(JSON.stringify({ name: 'Cols', areas: [{ inset: '0', blocks: [{ type: 'columns', widths: [60, 40], columns: [[{ type: 'text', role: 'body', text: 'Upload less' }], [{ type: 'text', role: 'body', text: 'Turn it into Markdown first.' }]] }] }] }));
geser.cekKataSama(slideTulis, kolomAi);
assert.deepEqual(geser.susunSlideRapi(slideTulis, kolomAi).zona[0].blok[0].lebarKolom, [60, 40]);

assert.deepEqual(geser.bacaLayoutAi(JSON.stringify({ name: 'x', advice: 'One paragraph.', areas: [{ inset: '0' }] })).saran, ['One paragraph.']);

// Tidy all slides: one prompt, one answer, each layout read like a single one
const promptSemua = geser.susunPromptRapiSemua('', [slideTulis, slideTulis]);
assert(promptSemua.includes('Slide 2:') && promptSemua.includes('"slides"'));
const duaTata = geser.bacaLayoutAiSemua(JSON.stringify({ slides: [{ name: 'a', areas: [{ inset: '0' }] }, { name: 'b', areas: [] }] }), 2);
assert.equal(duaTata[0]().nama, 'a');
assert.throws(() => duaTata[1](), /areas/);
assert.throws(() => geser.bacaLayoutAiSemua('{"slides":[]}', 2), /expected 2 layouts/);

// New AI fields, and the block examples in the prompt
const jawabanBaru = geser.bacaLayoutAi(JSON.stringify({ name: 'All new', areas: [{ inset: 'var(--atas) 96px var(--bawah) 96px', blocks: geser.CONTOH_BLOK_AI }], tags: ['Giveaway'] }));
assert.deepEqual(jawabanBaru.tag, ['giveaway']);
for (const b of jawabanBaru.tata[0].blok) assert(!geser.isElemenSah[b.jenis] || geser.isElemenSah[b.jenis](b), b.jenis);
for (const salah of [{ type: 'table', rows: [['a', 'b'], ['c']] }, { type: 'timeline', points: [] }, { type: 'calendar', month: 13, year: 2027 }, { type: 'text', role: 'body', text: 'x', rotate: 90 }, { type: 'text', role: 'body', text: 'x', tail: 'left' }]) {
  assert.throws(() => geser.bacaLayoutAi(JSON.stringify({ name: 'x', areas: [{ inset: '0', blocks: [salah] }] })), Error, JSON.stringify(salah));
}
// Old designs: fields they never had stay absent, so their markers and layout don't move
const setupLama = { ukuran: '4:5', brand: karosel.setup.brand, logo: 'nama', ukuranLogo: 0, posisiLogo: 'bawah-kiri', logoDi: 'ujung', nomor: 'lengkap', posisiNomor: 'atas-kiri' };
const fileLama = JSON.stringify({ ...file, karosel: { ...file.karosel, id: 'lama', setup: setupLama } });
const dibuka = geser.gabungBungkus(geser.periksaFile(fileLama), false).karosel.setup;
assert.deepEqual(dibuka, setupLama);
assert(geser.isPenandaAktif(dibuka, 'logo') && geser.isPenandaAktif(dibuka, 'nomor') && !geser.isPenandaAktif(dibuka, 'seri'));

// New designs start without markers, and removing one keeps its settings
const setupBaru = geser.karoselBaru({}).setup;
for (const nama of ['logo', 'nomor', 'seri', 'akun']) assert(!geser.isPenandaAktif(setupBaru, nama), nama);
const setupPenanda = geser.setupUntukBaru({ ...setupLama, seri: { teks: 'Seri', posisi: 'atas-kanan' } });
for (const nama of ['logo', 'nomor', 'seri', 'akun']) assert(!geser.isPenandaAktif(setupPenanda, nama), nama);
for (const nama of ['logo', 'nomor', 'seri']) geser.pasangPenanda(setupPenanda, nama, 'polos');
assert.deepEqual([setupPenanda.logo, setupPenanda.nomor, setupPenanda.seri.teks], ['nama', 'lengkap', 'Seri']);
const setupPenuh = geser.karoselBaru({}).setup;
for (const nama of ['logo', 'nomor', 'seri', 'akun']) geser.pasangPenanda(setupPenuh, nama, 'polos');
const posisiDipakai = [setupPenuh.posisiLogo, setupPenuh.posisiNomor, setupPenuh.seri.posisi, setupPenuh.akun.posisi];
assert.equal(new Set(posisiDipakai).size, 4, `each added marker takes a free spot: ${posisiDipakai}`);

// Corners mirror with the flip, and back
const sudutUji = [1, 2, 3, 4];
assert.deepEqual(geser.cerminSudut(sudutUji, { datar: true }), [2, 1, 4, 3]);
assert.deepEqual(geser.cerminSudut(sudutUji, { tegak: true }), [4, 3, 2, 1]);
assert.deepEqual(geser.cerminSudut(geser.cerminSudut(sudutUji, { datar: true, tegak: true }), { datar: true, tegak: true }), sudutUji);
assert.equal(geser.cerminSudut(12, { datar: true }), 12);

// Letter spacing: element, then slide, then brand role
const brandHuruf = { jarakHuruf: { judul: -3 } };
const blokHuruf = { jenis: 'teks', peran: 'judul' };
assert.equal(geser.jarakHurufDipakai({ ...blokHuruf, jarakHuruf: 5 }, { jarakHuruf: 2 }, brandHuruf), 5);
assert.equal(geser.jarakHurufDipakai(blokHuruf, { jarakHuruf: 0 }, brandHuruf), 0);
assert.equal(geser.jarakHurufDipakai(blokHuruf, { jarakHuruf: null }, brandHuruf), -3);
assert.equal(geser.jarakHurufDipakai(blokHuruf, {}, {}), null, 'untouched text keeps the stylesheet value');
const gayaHuruf = geser.bacaDesignMd(geser.tulisDesignMd({ ...brandGaya, jarakHuruf: { judul: -3, paragraf: 2 }, tinggiBaris: { judul: 1.3 } }, setupGaya, {}));
assert.deepEqual(gayaHuruf.jarakHuruf, { judul: -3, paragraf: 2 });
assert.deepEqual(gayaHuruf.tinggiBaris, { judul: 1.3 });

// Sizes, and which layouts they offer
assert.deepEqual([geser.UKURAN['16:9'].lebar, geser.UKURAN['16:9'].tinggi, geser.UKURAN['4:3'].lebar, geser.UKURAN['4:3'].tinggi], [1920, 1080, 1440, 1080]);
assert.equal(geser.cocokUkuran({ id: 'x', untuk: ['landscape'] }, '16:9'), true);
assert.equal(geser.cocokUkuran({ id: 'x', untuk: ['landscape'] }, '4:5'), false);
assert.equal(geser.cocokUkuran({ id: 'x' }, '4:5'), true);
for (const id of Object.values(geser.TIDAK_MUAT).flat()) assert(layout(id), `TIDAK_MUAT: ${id}`);
assert.equal(geser.keluargaKhusus('4:5'), null);
assert.deepEqual(geser.keluargaKhusus('16:9'), ['landscape']);

// The Empty layout comes first and only counts once it has something
assert.equal(geser.LAYOUT[0].id, geser.LAYOUT_KOSONG);
assert.equal(geser.LAYOUT[0].nama, 'Empty');
const slideKosong = geser.terapkanLayout(geser.slideBaru(), geser.LAYOUT[0]);
assert.equal(geser.isSlideSiap(slideKosong), false);
assert.equal(geser.isSlideSiap({ ...slideKosong, gaya: { ...slideKosong.gaya, latar: 'aksen' } }), true);
slideKosong.zona[0].blok.push({ id: 'x', jenis: 'teks', peran: 'judul' });
assert.equal(geser.isSlideSiap(slideKosong), true);

// New fields from a file are checked
const blokPertama = s => s.zona[0].blok[0];
for (const rusak of [{ tinggiMin: 1e9 }, { tegakIsi: 'x' }, { sudut: [1, 2, 3] }, { sudut: '4px;x' }, { tepi: { tebal: 4, warna: 'url(x)' } }, { isianKotak: -1 }, { jarakHuruf: '1em' }, { ukuran: 1e9 }, { lebar: '50%' }]) {
  const salinan = JSON.parse(berkasAsli);
  Object.assign(blokPertama(salinan.karosel.slide[0]), rusak);
  assert.throws(() => geser.periksaFile(JSON.stringify(salinan)), /damaged/, JSON.stringify(rusak));
}
jahat((k, s) => { s.zona[0].tepi = { tebal: 1e9 }; });
jahat((k, s) => { s.zona[0].sudut = [0, 0, 0, 1e9]; });
jahat((k, s) => { s.nomor = 'x'; });
jahat((k, s) => { s.nomorPosisi = 'x'; });
jahat((k, s) => { s.gaya.jarakHuruf = 1e9; });
jahat(k => { k.setup.nomorDi = 'x'; });
jahat(k => { k.setup.ukuran = '2:1'; });
jahat(k => { k.setup.ukuranNomor = 'x'; });

// A hidden slide leaves the numbering of the others
const jumlahSlide = geser.keadaan().karosel.slide.length;
geser.sembunyikanSlide(0);
assert.equal(geser.urutanTayang(1)[0], 0);
assert.equal(geser.urutanTayang(1)[1].jumlah, jumlahSlide - 1);
geser.sembunyikanSlide(0);
assert.equal(geser.urutanTayang(1)[0], 1);

// Offline: the service worker must list every file the app loads
const sw = readFileSync(join(AKAR, 'sw.js'), 'utf8');
const BERKAS_APP = new Function('self', `${sw}; return BERKAS_APP;`)({ addEventListener() {} });
const dimuat = [...readFileSync(join(AKAR, 'index.html'), 'utf8').matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]);
const fontAda = readdirSync(join(AKAR, 'fonts')).filter(f => f.endsWith('.ttf')).map(f => `fonts/${f}`);
assert.deepEqual([...dimuat, ...fontAda].filter(f => !BERKAS_APP.includes(f)), []);
for (const f of BERKAS_APP) assert(existsSync(join(AKAR, f)), `${f} is listed in sw.js but missing`);

// Every interface text has an Indonesian line, so nothing is left half translated.
const sumberBahasa = readFileSync(join(AKAR, 'js', 'bahasa.js'), 'utf8');
const { TERJEMAHAN, t } = new Function(`${sumberBahasa}; return { TERJEMAHAN, t };`)();
const teksDipakai = readdirSync(join(AKAR, 'js')).filter(nama => nama !== 'bahasa.js')
  .flatMap(nama => [...readFileSync(join(AKAR, 'js', nama), 'utf8').matchAll(/(?<![\w.])t\('((?:[^'\\]|\\.)*)'/g)].map(cocok => cocok[1]));
const tanpaTerjemahan = [...teksDipakai, ...geser.LAYOUT.map(l => l.nama), ...Object.values(geser.KELOMPOK)].filter(teks => !Object.hasOwn(TERJEMAHAN, teks));
assert.deepEqual([...new Set(tanpaTerjemahan)], [], 'add these to js/bahasa.js');
assert.equal(t('Slide {0}', 3), 'Slide 3', 'English is the default');

console.log('All tests passed.');
