'use strict';

const cacheAlamat = new Map();
function alamatTertanam(alamat) {
  if (!cacheAlamat.has(alamat)) cacheAlamat.set(alamat, fetch(alamat).then(jawaban => {
    if (!jawaban.ok) throw new Error(t('Can’t read {0}', alamat));
    return jawaban.blob();
  }).then(keDataUrl));
  return cacheAlamat.get(alamat);
}

async function cssTertanam(bingkai) {
  const isAdaMiring = Boolean(bingkai.querySelector('.miring'));
  const daftarFont = new Set([...bingkai.querySelectorAll('[data-font]')].map(e => e.dataset.font));
  for (const e of bingkai.querySelectorAll('[data-font-arab]')) daftarFont.add(e.dataset.fontArab);
  let css = await (await fetch('css/slide.css')).text();
  for (const id of daftarFont) {
    const ragam = cariFont(id).ragam.filter(r => isAdaMiring || !r.miring);
    const alamat = new Map(await Promise.all(ragam.map(async r => [r, await alamatTertanam(alamatRagam(r))])));
    css += cssFont({ id, ragam }, r => alamat.get(r));
  }
  return css;
}

async function gambarPng(slide, i, desain) {
  const ukuran = UKURAN[desain.setup.ukuran];
  const bingkai = gambarSlide(slide, i, desain, ukuran.lebar, 'akhir');
  const ruang = h('div', { class: 'ruang-ekspor' }, bingkai);
  document.body.append(ruang);
  try {
    await Promise.all([document.fonts.ready, ...[...bingkai.querySelectorAll('img')].map(g => g.decode())]);
    pasSlide(bingkai);
    for (const g of bingkai.querySelectorAll('img')) g.src = await alamatTertanam(g.src);
    const css = h('style', {}, await cssTertanam(bingkai));
    bingkai.prepend(css);
    bingkai.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ukuran.lebar}" height="${ukuran.tinggi}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(bingkai)}</foreignObject></svg>`;
    const gambar = new Image();
    gambar.src = await keDataUrl(new Blob([svg], { type: 'image/svg+xml' }));
    await gambar.decode();
    const kanvas = h('canvas', { width: ukuran.lebar, height: ukuran.tinggi });
    kanvas.getContext('2d').drawImage(gambar, 0, 0);
    return await new Promise((selesai, gagal) => kanvas.toBlob(png => png ? selesai(png) : gagal(new Error(t('The image could not be created.'))), 'image/png'));
  } finally { ruang.remove(); }
}
