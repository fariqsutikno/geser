'use strict';

const PALET_GRAFIK = [85, 60, 40, 26, 16]; // percent of the text color, dark to light
const KELILING_DONAT = 100;

// Accepts both 1,250.5 and 1.250,5: a separator followed by exactly three digits marks thousands.
function angkaPoin(poin) {
  const angka = parseFloat(String(poin.nilai || '').replace(/(?<=[1-9]\d*)[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'));
  return Number.isFinite(angka) ? Math.max(0, angka) : 0;
}
function nomorSorot(butir) {
  const ditandai = butir.findIndex(p => p.sorot);
  if (ditandai >= 0) return ditandai;
  const nilai = butir.map(angkaPoin);
  return nilai.indexOf(Math.max(...nilai));
}
const warnaGrafik = (i, sorot) => i === sorot ? 'var(--aksen)' : 'color-mix(in srgb, var(--tinta) 28%, var(--latar))';
const labelNilai = (poin, blok) => `${poin.nilai || 0}${blok.satuan || ''}`;

const GAMBAR_GRAFIK = {
  batang: (butir, blok, sorot, puncak) => butir.map((p, i) => h('div', { class: 'batang' }, h('b', {}, labelNilai(p, blok)),
    h('div', { class: 'ruang-batang' }, h('i', { style: { height: `${angkaPoin(p) / puncak * 100}%`, 'background-color': warnaGrafik(i, sorot) } })), h('span', {}, p.judul))),
  mendatar: (butir, blok, sorot, puncak) => butir.map((p, i) => h('div', { class: 'mendatar' }, h('div', {}, h('span', {}, p.judul), h('b', {}, labelNilai(p, blok))),
    h('i', { style: { width: `${angkaPoin(p) / puncak * 100}%`, 'background-color': warnaGrafik(i, sorot) } }))),
  garis: (butir, blok, sorot, puncak) => {
    const x = i => (i + 0.5) / butir.length * 100, y = p => 100 - angkaPoin(p) / puncak * 100;
    const garisNaik = bentukSvg('polyline', { points: butir.map((p, i) => `${x(i)},${y(p)}`).join(' '), fill: 'none', stroke: 'currentColor', 'stroke-width': 6, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' });
    return [h('div', { class: 'ruang-garis' }, bentukSvg('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, garisNaik),
      butir.map((p, i) => h('div', { class: 'titik', style: { left: `${x(i)}%`, top: `${y(p)}%`, 'background-color': i === sorot ? 'var(--aksen)' : 'var(--tinta)' } }, h('b', {}, labelNilai(p, blok))))),
      h('div', { class: 'nama-titik' }, butir.map(p => h('span', {}, p.judul)))];
  },
  donat: (butir, blok, sorot) => {
    const jumlah = butir.reduce((total, p) => total + angkaPoin(p), 0) || 1;
    const warna = butir.map((_, i) => i === sorot ? 'var(--aksen)' : `color-mix(in srgb, var(--tinta) ${PALET_GRAFIK[i % PALET_GRAFIK.length]}%, var(--latar))`);
    let mulai = 0;
    const irisan = butir.map((p, i) => {
      const porsi = angkaPoin(p) / jumlah * KELILING_DONAT;
      const lingkar = bentukSvg('circle', { cx: 21, cy: 21, r: KELILING_DONAT / (2 * Math.PI), fill: 'none', 'stroke-width': 8, 'stroke-dasharray': `${porsi} ${KELILING_DONAT - porsi}`, 'stroke-dashoffset': -mulai });
      lingkar.style.stroke = warna[i];
      mulai += porsi;
      return lingkar;
    });
    const donat = bentukSvg('svg', { viewBox: '0 0 42 42', class: 'donat' }, ...irisan);
    return [donat, h('div', { class: 'keterangan-donat' }, butir.map((p, i) => h('div', {}, h('i', { style: { 'background-color': warna[i] } }), h('span', {}, p.judul), h('b', {}, labelNilai(p, blok)))))];
  },
};

function bentukSvg(tag, atribut, ...anak) {
  const elemen = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [nama, isi] of Object.entries(atribut)) elemen.setAttribute(nama, isi);
  elemen.append(...anak);
  return elemen;
}

function gambarGrafik(elemen, blok, { naikan, desain, rasioTinggi }) {
  const butir = isTerisi(blok) ? blok.butir.filter(p => p.judul || p.nilai) : blok.contoh;
  const font = cariFont(blok.fontSendiri || desain.brand.font.isi);
  const puncak = Math.max(...butir.map(angkaPoin)) || 1;
  elemen.classList.add(`grafik-${blok.model}`);
  elemen.dataset.font = font.id;
  gayai(elemen, { 'font-family': keluargaFont(font), '--tinggi-grafik': `calc(${(blok.px || TINGGI_GRAFIK_PX) * naikan * rasioTinggi}px * var(--skala, 1))` });
  elemen.append(...GAMBAR_GRAFIK[blok.model](butir, blok, nomorSorot(butir), puncak));
}
