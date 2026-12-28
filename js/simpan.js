'use strict';

const NAMA_DB = 'geser';
const VERSI_DB = 1;
const VERSI_FILE = 1;
const SISI_FOTO_MAKS_PX = 2160;
const MUTU_FOTO = 0.92;
const HEX = /^#[0-9a-f]{6}$/i;
const POSISI_PENANDA = ['atas-kiri', 'atas-tengah', 'atas-kanan', 'bawah-kiri', 'bawah-tengah', 'bawah-kanan'];
const JENIS_NOMOR = { lengkap: '01 / 09', angka: '1', garis: 'Progress bar', tanpa: 'No number' };
// Where content sits inside an element that was given a minimum height.
const NAMA_TEGAK_ISI = { awal: 'Top', tengah: 'Middle', akhir: 'Bottom' };

let db;
const berkas = new Map();
const alamatBerkas = id => berkas.get(id)?.alamat || '';

function bukaDb() {
  return new Promise((selesai, gagal) => {
    const permintaan = indexedDB.open(NAMA_DB, VERSI_DB);
    permintaan.onupgradeneeded = () => ['berkas', 'desain', 'pustaka'].forEach(toko => permintaan.result.createObjectStore(toko));
    permintaan.onsuccess = () => { db = permintaan.result; selesai(); };
    permintaan.onerror = () => gagal(permintaan.error);
  });
}
function transaksi(toko, mode, kerja) {
  return new Promise((selesai, gagal) => {
    const t = db.transaction(toko, mode);
    const permintaan = kerja(t.objectStore(toko));
    t.oncomplete = () => selesai(permintaan.result);
    t.onerror = t.onabort = () => gagal(t.error);
  });
}
const bacaDb = (toko, kunci) => transaksi(toko, 'readonly', t => t.get(kunci));
const semuaDb = toko => transaksi(toko, 'readonly', t => t.getAll());
const kunciDb = toko => transaksi(toko, 'readonly', t => t.getAllKeys());
const tulisDb = (toko, kunci, isi) => transaksi(toko, 'readwrite', t => t.put(isi, kunci));
const hapusDb = (toko, kunci) => transaksi(toko, 'readwrite', t => t.delete(kunci));

async function tambahBerkas(blob, id = crypto.randomUUID()) {
  if (!berkas.has(id)) {
    await tulisDb('berkas', id, blob);
    berkas.set(id, { blob, alamat: URL.createObjectURL(blob) });
  }
  return id;
}
// Safe to delete at startup because only one tab may hold the storage (see kunciTab).
async function muatBerkas() {
  const terpakai = JSON.stringify([await semuaDb('desain'), await semuaDb('pustaka')]);
  for (const id of await kunciDb('berkas')) {
    if (!terpakai.includes(id)) { await hapusDb('berkas', id); continue; }
    const blob = await bacaDb('berkas', id);
    berkas.set(id, { blob, alamat: URL.createObjectURL(blob) });
  }
}

async function siapkanFoto(file) {
  const contoh = new Image();
  contoh.src = URL.createObjectURL(file);
  try { await contoh.decode(); } catch { throw new Error(t('Can’t read that image. Use JPG, PNG, WebP or SVG.')); } finally { URL.revokeObjectURL(contoh.src); }
  const perkecilan = SISI_FOTO_MAKS_PX / Math.max(contoh.naturalWidth, contoh.naturalHeight);
  if (perkecilan >= 1 || file.type === 'image/svg+xml') return file;
  const kanvas = new OffscreenCanvas(Math.round(contoh.naturalWidth * perkecilan), Math.round(contoh.naturalHeight * perkecilan));
  const peta = await createImageBitmap(file);
  kanvas.getContext('2d').drawImage(peta, 0, 0, kanvas.width, kanvas.height);
  return kanvas.convertToBlob({ type: 'image/webp', quality: MUTU_FOTO });
}

const SISI_CONTOH_LOGO_PX = 64;
const SELISIH_WARNA_MAKS = 48;
// Only transparent logos in black, white or gray are safe to recolor.
async function isLogoSatuWarna(blob) {
  const logo = new Image();
  logo.src = URL.createObjectURL(blob);
  await logo.decode();
  const lukisan = new OffscreenCanvas(SISI_CONTOH_LOGO_PX, SISI_CONTOH_LOGO_PX).getContext('2d');
  lukisan.drawImage(logo, 0, 0, SISI_CONTOH_LOGO_PX, SISI_CONTOH_LOGO_PX);
  URL.revokeObjectURL(logo.src);
  const piksel = lukisan.getImageData(0, 0, SISI_CONTOH_LOGO_PX, SISI_CONTOH_LOGO_PX).data;
  let isAdaTransparan = false;
  let paling = [255, 0];
  for (let i = 0; i < piksel.length; i += 4) {
    if (piksel[i + 3] < 128) { isAdaTransparan = true; continue; }
    if (piksel[i + 3] < 250) continue;
    const rgb = [piksel[i], piksel[i + 1], piksel[i + 2]];
    if (Math.max(...rgb) - Math.min(...rgb) > SELISIH_WARNA_MAKS) return false;
    paling = [Math.min(paling[0], ...rgb), Math.max(paling[1], ...rgb)];
  }
  return isAdaTransparan && paling[1] - paling[0] <= SELISIH_WARNA_MAKS;
}
async function lengkapiLogo(daftarBrand) {
  for (const l of daftarBrand.flatMap(b => b.logo)) if (l.isSatuWarna == null && berkas.has(l.berkas)) l.isSatuWarna = await isLogoSatuWarna(berkas.get(l.berkas).blob).catch(() => false);
}

const KETEBALAN = [[/thin|hairline/i, 100], [/extra ?light|ultra ?light/i, 200], [/light/i, 300], [/medium/i, 500], [/semi ?bold|demi/i, 600], [/extra ?bold|ultra/i, 800], [/bold/i, 700], [/black|heavy/i, 900]];
async function siapkanFont(file) {
  const isi = await file.arrayBuffer();
  const nama = file.name.replace(/\.[^.]+$/, '');
  const keluarga = nama.split(/[-_[]/)[0].replace(/([a-z])([A-Z])/g, '$1 $2') || 'Font';
  try { await new FontFace('geser-uji', isi).load(); } catch { throw new Error(t('Can’t read {0}. Use TTF, OTF, WOFF or WOFF2.', file.name)); }
  const isVariabel = isFontVariabel(new DataView(isi)) || /variable|wght/i.test(nama);
  const tebal = isVariabel ? '100 900' : String(KETEBALAN.find(([pola]) => pola.test(nama))?.[1] || 400);
  return { keluarga, ragam: { berkas: await tambahBerkas(new Blob([isi], { type: 'font/ttf' })), tebal, miring: /italic|oblique/i.test(nama) } };
}
function isFontVariabel(isi) {
  const jumlahTabel = isi.getUint16(4);
  for (let i = 0; i < jumlahTabel; i++) {
    const letakTabel = 12 + i * 16;
    if (letakTabel + 4 > isi.byteLength) return false;
    if (isi.getUint32(letakTabel) === 0x66766172) return true; // 'fvar'
  }
  return false;
}

function keDataUrl(blob) {
  return new Promise((selesai, gagal) => {
    const pembaca = new FileReader();
    pembaca.onload = () => selesai(pembaca.result);
    pembaca.onerror = () => gagal(pembaca.error);
    pembaca.readAsDataURL(blob);
  });
}

// A design travels with its brand and fonts, so it stays intact even after that brand is deleted.
function bungkusDesain(karosel, pustaka) {
  const brand = [pustaka.brand.find(b => b.id === karosel.setup.brand) || pustaka.brand[0]];
  const jejak = JSON.stringify([karosel, brand]);
  return { karosel, brand, font: pustaka.font.filter(f => jejak.includes(f.id)) };
}
async function buatFile(karosel, pustaka) {
  const bungkus = bungkusDesain(karosel, pustaka);
  const jejak = JSON.stringify(bungkus);
  const isiBerkas = {};
  for (const [id, { blob }] of berkas) if (jejak.includes(id)) isiBerkas[id] = await keDataUrl(blob);
  return new Blob([JSON.stringify({ format: 'geser', versi: VERSI_FILE, ...bungkus, berkas: isiBerkas })], { type: 'application/json' });
}

function periksaFile(teksFile) {
  let isi;
  try { isi = JSON.parse(teksFile); } catch { throw new Error(t('This isn’t a Geser file.')); }
  if (isi?.format !== 'geser') throw new Error(t('This isn’t a Geser file.'));
  if (isi.versi > VERSI_FILE) throw new Error(t('This file was made with a newer version of Geser.'));
  const isBlokSah = b => typeof b?.id === 'string' && Object.hasOwn(GAMBAR_JENIS, b.jenis)
    && (b.jenis !== 'teks' || Object.hasOwn(PERAN, b.peran)) && (!b.teks || (Array.isArray(b.teks) && b.teks.every(p => typeof p.isi === 'string')))
    && (b.jenis !== 'daftar' || (b.butir || []).every(poin => Object.values(poin?.kaya || {}).every(runs => Array.isArray(runs) && runs.every(p => typeof p?.isi === 'string'))))
    && (b.jenis !== 'grafik' || (Object.hasOwn(GAMBAR_GRAFIK, b.model) && Array.isArray(b.contoh) && b.contoh.length))
    && (b.jenis !== 'kolom' || (Array.isArray(b.kolom) && b.kolom.every(anak => Array.isArray(anak) && anak.every(isBlokSah))))
    && (!Object.hasOwn(isElemenSah, b.jenis) || isElemenSah[b.jenis](b))
    && isBoleh(b.putar, p => isRentang(p, BATAS_PUTAR_DERAJAT)) && isBoleh(b.jarakParagraf, n => isRentang(n, BATAS_JARAK_PARAGRAF))
    && isBoleh(b.ekor, e => POSISI_PENANDA.includes(e)) && [b.indentasi, b.cermin].every(isBolehBoolean)
    && isBoleh(b.lebar, n => isRentang(n, BATAS_LEBAR_PERSEN)) && isBoleh(b.tinggiMin, n => isRentang(n, BATAS_TINGGI_MIN_PX)) && isBoleh(b.tegakIsi, t => Object.hasOwn(NAMA_TEGAK_ISI, t)) && isBoleh(b.tegakNomor, t => Object.hasOwn(NAMA_TEGAK_ISI, t))
    && isBoleh(b.ukuran, n => isRentang(n, BATAS_UKURAN_BLOK)) && isBoleh(b.jarakHuruf, n => isRentang(n, BATAS_JARAK_HURUF))
    && isBoleh(b.sudut, isSudutSah) && isBoleh(b.tepi, isTepiSah) && isBoleh(b.isianKotak, n => isRentang(n, BATAS_ISIAN_KOTAK_PX));
  const isBoleh = (isi, isCocok) => isi == null || isCocok(isi);
  const isSudutSah = s => Array.isArray(s) ? s.length === 4 && s.every(px => isRentang(px, BATAS_SUDUT_PX)) : isRentang(s, BATAS_SUDUT_PX);
  const isWarnaSah = w => typeof w === 'string' && (Object.hasOwn(WARNA_TEKS, w) || HEX.test(w));
  const isTepiSah = t => typeof t === 'object' && isRentang(t.tebal, BATAS_TEPI_PX) && isBoleh(t.warna, isWarnaSah) && isBolehBoolean(t.isPutus);
  const isBolehBoolean = isi => isBoleh(isi, x => typeof x === 'boolean');
  const isRentang = (angka, [min, maks]) => typeof angka === 'number' && angka >= min && angka <= maks;
  const isKotakSah = k => isRentang(k.kiri, BATAS_AREA_PERSEN.letak) && isRentang(k.atas, BATAS_AREA_PERSEN.letak) && isRentang(k.lebar, BATAS_AREA_PERSEN.ukuran) && isRentang(k.tinggi, BATAS_AREA_PERSEN.ukuran);
  const isZonaSah = z => Array.isArray(z.blok) && z.blok.every(isBlokSah)
    && isBoleh(z.latarSendiri, l => l === 'tanpa' || Object.hasOwn(SEMUA_LATAR, l)) && isBoleh(z.ukuranSendiri, isKotakSah)
    && isBoleh(z.putar, p => isRentang(p, BATAS_PUTAR_DERAJAT)) && isBoleh(z.sudut, isSudutSah) && isBoleh(z.tepi, isTepiSah);
  const isTulisanSah = isi => isBoleh(isi, t => typeof t === 'string' && t.length <= BATAS_HURUF_PENANDA);
  const isUkuranPenandaSah = u => isBoleh(u, n => isRentang(n, BATAS_UKURAN));
  const isPenandaSah = p => isBoleh(p, x => typeof x === 'object' && isTulisanSah(x.teks) && isTulisanSah(x.atas) && isBolehBoolean(x.tampil) && isBolehBoolean(x.mati) && isUkuranPenandaSah(x.ukuran)
    && isBoleh(x.posisi, v => POSISI_PENANDA.includes(v)) && isBoleh(x.di, v => Object.hasOwn(DI_PENANDA, v)) && isBoleh(x.gaya, v => Object.hasOwn(GAYA_PENANDA, v)));
  const isNomorSah = n => isBoleh(n, v => Object.hasOwn(JENIS_NOMOR, v));
  const isSetupPenandaSah = setup => isNomorSah(setup.nomorLama) && isUkuranPenandaSah(setup.ukuranNomor) && isBoleh(setup.nomorDi, v => Object.hasOwn(DI_PENANDA, v))
    && isBoleh(setup.logoLama, l => typeof l === 'string' && l.length <= BATAS_HURUF_PENANDA);
  const isBalikSah = balik => isBoleh(balik, x => typeof x === 'object' && [x.datar, x.tegak].every(isBolehBoolean));
  const isSlideSah = s => s?.gaya && Array.isArray(s.simpanan) && s.simpanan.every(isBlokSah) && Array.isArray(s.zona) && s.zona.every(isZonaSah)
    && isBalikSah(s.balik) && isPenandaSah(s.seri) && isPenandaSah(s.akun)
    && isNomorSah(s.nomor) && isBoleh(s.nomorPosisi, v => POSISI_PENANDA.includes(v)) && isBoleh(s.gaya.jarakHuruf, n => isRentang(n, BATAS_JARAK_HURUF));
  const isPerPeranSah = (peta, batas) => isBoleh(peta, x => typeof x === 'object' && Object.entries(x).every(([peran, n]) => Object.hasOwn(PERAN, peran) && isRentang(n, batas)));
  const isBrandSah = b => typeof b?.id === 'string' && typeof b.nama === 'string' && b.nama && b.font && Array.isArray(b.logo) && (b.judulPx == null || (b.judulPx >= BATAS_JUDUL_PX[0] && b.judulPx <= BATAS_JUDUL_PX[1])) && Object.keys(LATAR).every(w => HEX.test(b.warna?.[w]))
    && isPerPeranSah(b.jarakHuruf, BATAS_JARAK_HURUF) && isPerPeranSah(b.tinggiBaris, BATAS_TINGGI_BARIS);
  const isFontSah = f => /^[\w-]+$/.test(f?.id) && typeof f.nama === 'string' && Array.isArray(f.ragam) && f.ragam.every(r => /^[\d ]+$/.test(r.tebal));
  const [marginMin, marginMaks] = BATAS_MARGIN_PX;
  const isMarginSah = margin => Object.values(margin || {}).every(sisi => Object.values(sisi || {}).every(px => px >= marginMin && px <= marginMaks));
  const { karosel, brand, font, berkas: isiBerkas } = isi;
  const isSah = Array.isArray(karosel?.slide) && karosel.slide.length && karosel.slide.every(isSlideSah) && Object.hasOwn(UKURAN, karosel.setup?.ukuran) && isSetupPenandaSah(karosel.setup) && isMarginSah(karosel.setup.margin) && isPenandaSah(karosel.setup.seri) && isPenandaSah(karosel.setup.akun)
    && Array.isArray(brand) && brand.length === 1 && brand.every(isBrandSah) && Array.isArray(font) && font.every(isFontSah)
    && Object.values(isiBerkas || {}).every(alamat => /^data:(image|font)\//.test(alamat));
  if (!isSah) throw new Error(t('This file is damaged and can’t be opened.'));
  return isi;
}

function unduh(blob, nama) {
  const tautan = h('a', { href: URL.createObjectURL(blob), download: nama });
  tautan.click();
  setTimeout(() => URL.revokeObjectURL(tautan.href), 60_000);
}
