'use strict';

// Rich text is stored as runs: [{ isi, tebal?, miring?, garisBawah?, coret?, stabilo?, warna? }]. Missing properties follow the text role.
const SIFAT_TEKS = ['tebal', 'miring', 'garisBawah', 'coret', 'stabilo', 'warna'];

const teksPolos = potongan => potongan.map(p => p.isi).join('');
const isSegaya = (a, b) => SIFAT_TEKS.every(sifat => a[sifat] === b[sifat]);

function rapikanPotongan(potongan) {
  const rapi = [];
  for (const p of potongan) {
    if (!p.isi) continue;
    if (rapi.length && isSegaya(rapi.at(-1), p)) rapi.at(-1).isi += p.isi;
    else rapi.push({ ...p });
  }
  return rapi;
}

// A list point keeps plain text in `judul` and `isi`, and its formatting beside them in `kaya`.
// The formatting only counts while it still spells the same text.
function potonganPoin(poin, sifat) {
  const polos = poin[sifat] || '', kaya = poin.kaya?.[sifat];
  if (kaya && teksPolos(kaya) === polos) return kaya;
  if (/\*\*|==/.test(polos)) return dariMarkah(polos);
  return polos ? [{ isi: polos }] : [];
}

// Sample text markup: **bold words** (the rest turns muted) and ==highlighted words==.
function dariMarkah(markah) {
  const isAdaTebal = markah.includes('**');
  let isTebal = false, isStabilo = false;
  return rapikanPotongan(markah.split(/(\*\*|==)/).flatMap(isi => {
    if (isi === '**') { isTebal = !isTebal; return []; }
    if (isi === '==') { isStabilo = !isStabilo; return []; }
    return [{ isi, ...(isAdaTebal && { tebal: isTebal, warna: isTebal ? 'kuat' : 'redup' }), ...(isStabilo && { stabilo: true }) }];
  }));
}

function ubahRentang(potongan, awal, akhir, sifatBaru) {
  let posisi = 0;
  const terpotong = potongan.flatMap(p => {
    const mulai = Math.max(0, awal - posisi), selesai = Math.min(p.isi.length, akhir - posisi);
    posisi += p.isi.length;
    if (mulai >= selesai) return [p];
    return [{ ...p, isi: p.isi.slice(0, mulai) }, { ...p, ...sifatBaru, isi: p.isi.slice(mulai, selesai) }, { ...p, isi: p.isi.slice(selesai) }];
  });
  return rapikanPotongan(terpotong);
}

function isRentangBersifat(potongan, awal, akhir, sifat, bawaan) {
  let posisi = 0;
  return potongan.every(p => {
    const mulai = posisi;
    posisi += p.isi.length;
    return posisi <= awal || mulai >= akhir || Boolean(p[sifat] ?? bawaan);
  });
}

function tekankanRentang(potongan, awal, akhir) {
  const panjang = teksPolos(potongan).length;
  return ubahRentang(ubahRentang(potongan, 0, panjang, { tebal: false, warna: 'redup' }), awal, akhir, { tebal: true, warna: 'kuat' });
}
