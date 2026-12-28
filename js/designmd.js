'use strict';

// Reads and writes a brand as DESIGN.md (github.com/google-labs-code/design.md): YAML tokens on top, prose below.
// What that format has no place for (margins, logo and number settings) goes in its own `geser` key.
const VERSI_DESIGN_MD = 'alpha';

const NAMA_WARNA_MD = { terang: 'light', netral: 'neutral', gelap: 'dark', variasi: 'secondary', aksen: 'primary' };
// Names other DESIGN.md files use for the same job, tried in order.
const WARNA_LUAR = { terang: ['surface', 'background', 'canvas'], netral: ['surface-container', 'surface-variant', 'muted'], gelap: ['on-surface', 'text', 'ink'], variasi: ['tertiary'], aksen: ['accent'] };
const NAMA_PERAN_MD = { raksasa: 'giant', judul: 'title', subjudul: 'subtitle', judulkecil: 'small-title', besar: 'large-text', paragraf: 'body', keterangan: 'caption', label: 'label' };
const FONT_LUAR = { judul: /^(title|headline|heading|display|h1)/, isi: /^(body|paragraph|text)/, label: /^(label|caption)/ };
const NILAI_MD = {
  logo: { polos: 'name', nama: 'name-dot', inisial: 'initial', tanpa: 'none' },
  posisi: { 'atas-kiri': 'top-left', 'atas-tengah': 'top-center', 'atas-kanan': 'top-right', 'bawah-kiri': 'bottom-left', 'bawah-tengah': 'bottom-center', 'bawah-kanan': 'bottom-right' },
  logoDi: { ujung: 'first-and-last', semua: 'all' },
  nomor: { lengkap: 'full', angka: 'number', garis: 'progress', tanpa: 'none' },
  di: { semua: 'all', ujung: 'first-and-last', tengah: 'middle', pertama: 'first' },
  gaya: { polos: 'plain', kotak: 'box', mono: 'mono' },
};
const KUNCI_PENANDA_MD = { seri: 'series', akun: 'handle' };
function tulisPenandaMd(setup) {
  return Object.entries(KUNCI_PENANDA_MD).flatMap(([nama, kunci]) => {
    if (!setup[nama]?.teks?.trim() || setup[nama].mati) return [];
    const isi = { ...PENANDA_TEKS_AWAL[nama], ...setup[nama] };
    return [`  ${kunci}: ${JSON.stringify(isi.teks)}`, ...(isi.atas?.trim() ? [`  ${kunci}Above: ${JSON.stringify(isi.atas)}`] : []), ...(isi.ukuran ? [`  ${kunci}Size: ${isi.ukuran}`] : []),
      `  ${kunci}Position: ${NILAI_MD.posisi[isi.posisi]}`, `  ${kunci}On: ${NILAI_MD.di[isi.di]}`, `  ${kunci}Style: ${NILAI_MD.gaya[isi.gaya]}`];
  }).map(baris => `${baris}\n`).join('');
}
function bacaPenandaMd(geser) {
  return Object.fromEntries(Object.entries(KUNCI_PENANDA_MD).flatMap(([nama, kunci]) => {
    const tulisan = isi => typeof isi === 'string' ? isi.slice(0, BATAS_HURUF_PENANDA) : undefined;
    if (!tulisan(geser[kunci])) return [];
    const isi = { teks: tulisan(geser[kunci]), atas: tulisan(geser[`${kunci}Above`]), ukuran: ukuranPenandaMd(geser[`${kunci}Size`]), posisi: kunciDari(NILAI_MD.posisi, geser[`${kunci}Position`]), di: kunciDari(NILAI_MD.di, geser[`${kunci}On`]), gaya: kunciDari(NILAI_MD.gaya, geser[`${kunci}Style`]) };
    return [[nama, Object.fromEntries(Object.entries(isi).filter(([, x]) => x !== undefined))]];
  }));
}
const SISI_MD = ['atas', 'kanan', 'bawah', 'kiri'];
function ukuranPenandaMd(tulisan) {
  const ukuran = parseFloat(tulisan);
  return ukuran >= BATAS_UKURAN[0] && ukuran <= BATAS_UKURAN[1] ? ukuran : undefined;
}
// Dimensions as the spec writes them: letterSpacing in em, lineHeight as a plain multiple.
const letterSpacingMd = persen => `${Math.round(persen * 100) / 10000}em`;
// Returns the values that differ from the built-in ones, so an untouched style stays untouched.
function bacaPerPeran(tipografi) {
  const jarakHuruf = {}, tinggiBaris = {};
  for (const [peran, nama] of Object.entries(NAMA_PERAN_MD)) {
    const token = Object(tipografi[nama]);
    const [, angka, satuan] = /^\s*(-?\d*\.?\d+)\s*(em|px|%)?\s*$/.exec(token.letterSpacing ?? '') || [];
    if (angka !== undefined) {
      const persen = satuan === 'px' ? angka / parseFloat(token.fontSize) * 100 : satuan === '%' ? Number(angka) : angka * 100;
      const bulat = Math.round(persen * 100) / 100;
      if (bulat >= BATAS_JARAK_HURUF[0] && bulat <= BATAS_JARAK_HURUF[1] && bulat !== (JARAK_HURUF_AWAL[peran] || 0)) jarakHuruf[peran] = bulat;
    }
    const baris = /^\s*(\d*\.?\d+)\s*(em)?\s*$/.exec(token.lineHeight ?? '')?.[1];
    const tinggi = Number(baris);
    if (tinggi >= BATAS_TINGGI_BARIS[0] && tinggi <= BATAS_TINGGI_BARIS[1] && tinggi !== (TINGGI_BARIS[peran] || TINGGI_BARIS_ISI)) tinggiBaris[peran] = tinggi;
  }
  return { ...(Object.keys(jarakHuruf).length && { jarakHuruf }), ...(Object.keys(tinggiBaris).length && { tinggiBaris }) };
}
const kunciDari = (peta, nilai) => Object.keys(peta).find(kunci => peta[kunci] === nilai);
const namaAman = nama => nama.replace(/[[\]"\n]/g, '').trim();

function tulisDesignMd(brand, setup, alamatLogo = {}) {
  const petik = isi => JSON.stringify(String(isi));
  const namaLogo = id => namaAman(brand.logo.find(l => l.id === id)?.nama || '');
  const warna = Object.entries(NAMA_WARNA_MD).map(([id, nama]) => `  ${nama}: ${petik(brand.warna[id].toUpperCase())}`);
  const tipografi = Object.entries(PERAN).map(([id, p]) => `  ${NAMA_PERAN_MD[id]}:\n    fontFamily: ${petik(cariFont(brand.font[p.font]).nama)}\n    fontSize: ${pxPeran(id, brand)}px\n    fontWeight: ${p.tebal ? 700 : 400}\n    lineHeight: ${brand.tinggiBaris?.[id] || TINGGI_BARIS[id] || TINGGI_BARIS_ISI}\n    letterSpacing: ${letterSpacingMd(brand.jarakHuruf?.[id] ?? JARAK_HURUF_AWAL[id] ?? 0)}`);
  const margin = Object.entries(setup.margin || {}).filter(([, sisi]) => sisi).map(([ukuran, sisi]) => `    ${petik(ukuran)}: ${petik(SISI_MD.map(s => sisi[s]).join(' '))}`);
  const logo = brand.logo.filter(l => alamatLogo[l.id]).map(l => `![${namaAman(l.nama)}](${alamatLogo[l.id]}${l.pasangan ? ` "on dark: ${namaLogo(l.pasangan)}"` : ''})`);
  return `---
version: ${VERSI_DESIGN_MD}
name: ${petik(brand.nama)}
description: "Instagram carousel style, made with Geser"
colors:
${warna.join('\n')}
typography:
${tipografi.join('\n')}
geser:
  logo: ${petik(NILAI_MD.logo[setup.logo] || namaLogo(setup.logo))}
  logoSize: ${setup.ukuranLogo}
  logoPosition: ${NILAI_MD.posisi[setup.posisiLogo]}
  logoOn: ${NILAI_MD.logoDi[setup.logoDi]}
  slideNumber: ${NILAI_MD.nomor[setup.nomor]}
  slideNumberPosition: ${NILAI_MD.posisi[setup.posisiNomor]}${setup.ukuranNomor ? `\n  slideNumberSize: ${setup.ukuranNomor}` : ''}${setup.nomorDi ? `\n  slideNumberOn: ${NILAI_MD.di[setup.nomorDi]}` : ''}
${tulisPenandaMd(setup)}${margin.length ? `  margins: # top right bottom left, in px, per slide size\n${margin.join('\n')}\n` : ''}---

# ${brand.nama}

## Colors

- **Light** is the default slide background and the text color on dark slides.
- **Neutral** fills cards and empty photo areas.
- **Dark** is the main text color and the default dark slide.
- **Secondary** is a second dark background, for variety.
- **Primary** is the accent. Use it for one thing per slide.

## Typography

Sizes are for a slide with a 1080px short side. Every size is the title size divided or multiplied by the golden ratio (1.618), in full or half steps. In Geser, only the title size is read back; the rest is worked out from it.
${logo.length ? `\n## Logos\n\n${logo.join('\n\n')}\n` : ''}`;
}

// ponytail: reads nested "key: value" maps only, which is all DESIGN.md tokens use. Lists and multi-line strings are skipped.
function bacaYaml(baris) {
  const akar = Object.create(null);
  const tumpukan = [{ inden: -1, isi: akar }];
  for (const b of baris) {
    const cocok = /^(\s*)("[^"]*"|'[^']*'|[^\s:#"'][^:#]*):(?:\s+("(?:[^"\\]|\\.)*"|'[^']*'|[^#\s](?:[^#]|\S#)*))?\s*(?:\s#.*)?$/.exec(b);
    if (!cocok) continue;
    const [, spasi, kunciMentah, nilai] = cocok;
    const kunci = kunciMentah.replace(/^["']|["']$/g, '').trim();
    while (tumpukan.at(-1).inden >= spasi.length) tumpukan.pop();
    const wadah = tumpukan.at(-1).isi;
    if (nilai == null) tumpukan.push({ inden: spasi.length, isi: wadah[kunci] = Object.create(null) });
    else wadah[kunci] = nilai.startsWith('"') ? bacaPetik(nilai) : nilai.trim().replace(/^'|'$/g, '');
  }
  return akar;
}
function bacaPetik(nilai) { try { return JSON.parse(nilai); } catch { return nilai.slice(1, -1); } }

function hexPenuh(nilai) {
  const hex = typeof nilai === 'string' ? nilai.trim() : '';
  if (HEX.test(hex)) return hex;
  return /^#[0-9a-f]{3}$/i.test(hex) ? `#${[...hex.slice(1)].map(h => h + h).join('')}` : null;
}

// Returns names for fonts and logos, not ids: the caller matches them with what this library has.
function bacaDesignMd(isiFile) {
  const bagian = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)/.exec(isiFile);
  if (!bagian) throw new Error(t('This isn’t a DESIGN.md file. It should start with a --- block.'));
  const token = bacaYaml(bagian[1].split(/\r?\n/));
  const warnaFile = Object(token.colors);
  const warna = {};
  for (const [id, nama] of Object.entries(NAMA_WARNA_MD)) {
    const hex = [nama, ...WARNA_LUAR[id]].map(n => hexPenuh(warnaFile[n])).find(Boolean);
    if (hex) warna[id] = hex;
  }
  if (!Object.keys(warna).length) throw new Error(t('No usable colors in this file. Geser reads hex colors such as primary: "#0A8F63".'));
  const tipografi = Object(token.typography);
  const font = {};
  for (const [bagianFont, pola] of Object.entries(FONT_LUAR)) {
    const nama = Object.entries(tipografi).find(([kunci, t]) => pola.test(kunci) && typeof t?.fontFamily === 'string')?.[1].fontFamily;
    if (nama) font[bagianFont] = nama.split(',')[0].replace(/["']/g, '').trim();
  }
  const geser = token.geser && typeof token.geser === 'object' ? token.geser : null;
  // Other files describe web pages, where a 48px title is normal. On a slide that would be tiny.
  const judulPx = geser ? parseFloat(tipografi.title?.fontSize) : NaN;
  const logo = [...bagian[2].matchAll(/!\[([^\]\n]*)\]\((data:image\/[\w.+-]+;base64,[\w+/=]+)(?: "on dark: ([^"\n]*)")?\)/g)].map(([, nama, alamat, pasangan]) => ({ nama: nama || 'Logo', alamat, pasangan }));
  return {
    nama: (typeof token.name === 'string' && token.name.trim().slice(0, 40)) || t('Imported style'), warna, font, logo, ...bacaPerPeran(tipografi),
    judulPx: Number.isFinite(judulPx) ? judulDariPeran('judul', judulPx) : undefined,
    setup: geser ? bacaSetupMd(geser) : {}, namaLogo: geser?.logo,
  };
}

function bacaSetupMd(geser) {
  const setup = {
    logo: kunciDari(NILAI_MD.logo, geser.logo), posisiLogo: kunciDari(NILAI_MD.posisi, geser.logoPosition), logoDi: kunciDari(NILAI_MD.logoDi, geser.logoOn),
    nomor: kunciDari(NILAI_MD.nomor, geser.slideNumber), posisiNomor: kunciDari(NILAI_MD.posisi, geser.slideNumberPosition),
  };
  const ukuranLogo = parseFloat(geser.logoSize);
  if (ukuranLogo >= BATAS_UKURAN[0] && ukuranLogo <= BATAS_UKURAN[1]) setup.ukuranLogo = ukuranLogo;
  if (setup.posisiLogo === setup.posisiNomor) delete setup.posisiNomor;
  setup.ukuranNomor = ukuranPenandaMd(geser.slideNumberSize);
  setup.nomorDi = kunciDari(NILAI_MD.di, geser.slideNumberOn);
  setup.margin = {};
  for (const [ukuran, tertulis] of Object.entries(Object(geser.margins))) {
    const sisi = String(tertulis).trim().split(/\s+/).map(Number);
    const isSah = Object.hasOwn(UKURAN, ukuran) && sisi.length === SISI_MD.length && sisi.every(px => px >= BATAS_MARGIN_PX[0] && px <= BATAS_MARGIN_PX[1]);
    if (isSah) setup.margin[ukuran] = Object.fromEntries(SISI_MD.map((s, i) => [s, sisi[i]]));
  }
  return { ...Object.fromEntries(Object.entries(setup).filter(([, isi]) => isi != null)), ...bacaPenandaMd(geser) };
}
