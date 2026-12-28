'use strict';

// Make your own layout or style with any AI chat. Geser only builds the prompt and reads the answer.

const LEBAR_PRATINJAU_AI = 240;
const JEDA_PERIKSA_MS = 250;
const TOLERANSI_TABRAKAN_PX = 1;
const IDE_LAYOUT = [t('Three reasons with an icon each and a button at the bottom'), t('A price table for three services with terms underneath'), t('A giveaway: the prize, four steps to join, and the deadline'), t('A four week plan as a timeline'), t('Before and after, as two speech bubbles')];
const IDE_GAYA = [t('Calm earthy colors for a gardening account'), t('Bold red and white for a campus news page'), t('Soft pastel for a parenting account'), t('Black, white and one yellow accent for design tips')];
const JUMLAH_TEKS_AI = { bebas: t('Any'), sedikit: t('1 to 3'), sedang: t('4 to 6'), banyak: t('7 or more') };
const PADAT_AI = { bebas: t('Any'), lega: t('Airy, a few words'), sedang: t('Balanced'), padat: t('Dense, a lot to read') };

function bukaDialogAi({ judul, ide, contohKeinginan, isian = [], labelTambah = t('Add'), susunPrompt, periksa, tambah, pilihCakupan, keinginanAwal = '' }) {
  const keinginan = h('textarea', { rows: 4, placeholder: contohKeinginan, 'aria-label': t('What you want') });
  keinginan.value = keinginanAwal;
  const jawaban = h('textarea', { rows: 8, 'aria-label': t('The AI’s answer'), placeholder: t('Paste the AI’s whole answer here') });
  const pratinjauPrompt = h('textarea', { rows: 8, readonly: true, 'aria-label': t('Prompt') });
  const keterangan = h('p', { role: 'status', class: 'petunjuk' });
  const galat = h('p', { class: 'galat', role: 'alert' });
  const hasil = h('div', { class: 'hasil-ai' });
  // Some refusals are technical, so hand them to the AI that wrote the answer.
  const labeliSalinGalat = teks => tombolSalinGalat.replaceChildren(gambarIcon('copy'), teks);
  const tombolSalinGalat = tombol('', async () => {
    try {
      await navigator.clipboard.writeText(t('Geser refused your answer: {0} Fix it and send the whole answer again.', galat.textContent));
      labeliSalinGalat(t('Copied. Paste it into your AI chat.'));
    } catch { keterangan.textContent = ''; galat.after(h('p', { class: 'petunjuk catatan-salin' }, t('Couldn’t reach the clipboard. Select the error above and copy it.'))); }
  }, { class: 'berikon' });
  tombolSalinGalat.hidden = true;
  const tombolTambah = tombol(labelTambah, () => simpan(), { class: 'utama', disabled: true });
  let terbaca = null, jedaPeriksa;

  const prompt = () => susunPrompt(keinginan.value.trim());
  const segarkanPrompt = () => { pratinjauPrompt.value = prompt(); keterangan.textContent = ''; };
  const salinPrompt = async () => {
    segarkanPrompt();
    try {
      await navigator.clipboard.writeText(pratinjauPrompt.value);
      keterangan.textContent = t('Prompt copied. Paste it into your AI chat.');
    } catch {
      lipatan.open = true;
      pratinjauPrompt.select();
      keterangan.textContent = t('Couldn’t reach the clipboard. Copy the selected text yourself.');
    }
  };
  const cek = () => {
    terbaca = null;
    galat.textContent = '';
    tombolSalinGalat.hidden = true;
    galat.parentElement.querySelector('.catatan-salin')?.remove();
    hasil.replaceChildren();
    if (jawaban.value.trim()) {
      try {
        terbaca = periksa(jawaban.value);
        hasil.replaceChildren(...terbaca.pratinjau);
      } catch (salah) {
        galat.textContent = salah.message;
        labeliSalinGalat(t('Copy this error for the AI'));
        tombolSalinGalat.hidden = false;
      }
    }
    tombolTambah.disabled = !terbaca;
  };
  const simpan = async () => {
    try {
      await tambah(terbaca);
      cari('dialog').close();
    } catch (salah) { galat.textContent = salah.message; }
  };
  jawaban.oninput = () => { clearTimeout(jedaPeriksa); jedaPeriksa = setTimeout(cek, JEDA_PERIKSA_MS); };
  keinginan.oninput = segarkanPrompt;
  const lipatan = h('details', { ontoggle: segarkanPrompt }, h('summary', {}, t('See the prompt')), pratinjauPrompt);
  const langkah = (nomor, namaLangkah, ...isi) => h('section', { class: 'langkah-ai' }, h('h3', {}, h('span', {}, String(nomor)), namaLangkah), isi);
  // A phone shows one step per screen; a wide screen shows all three and hides these buttons.
  const keLangkah = nomor => {
    dialog.dataset.langkah = nomor;
    posisi.textContent = t('Step {0} of 3', nomor);
    mundur.disabled = nomor === 1;
    lanjut.hidden = nomor === 3;
    dialog.scrollTop = 0;
  };
  const mundur = tombol(t('Back'), () => keLangkah(Number(dialog.dataset.langkah) - 1));
  const lanjut = tombol(t('Next'), () => keLangkah(Number(dialog.dataset.langkah) + 1), { class: 'utama' });
  const posisi = h('span', { role: 'status' });
  const dialog = bukaDialog(judul,
    pilihCakupan?.(() => keinginan.value),
    h('p', {}, t('Geser has no AI inside and sends nothing anywhere. You copy a prompt, paste it into any AI chat you like, and bring the answer back.')),
    langkah(1, t('Describe it'),
      keinginan,
      h('div', { class: 'cip-baris' }, ide.map(x => t(x)).map(x => tombol(x, () => { keinginan.value = x; segarkanPrompt(); }, { class: 'cip' }))),
      isian.length > 0 && h('div', { class: 'dua-kolom' }, isian.map(([namaIsian, pilihanIsian, setel]) => pilihanTurun(namaIsian, pilihanIsian, 'bebas', x => { setel(x); segarkanPrompt(); })))),
    langkah(2, t('Copy the prompt and paste it in any AI chat'),
      h('p', { class: 'petunjuk' }, t('Have a picture of something you like? Attach the screenshot in the same AI chat together with the prompt. The prompt tells the AI how to turn it into this format.')),
      tombol([gambarIcon('copy'), t('Copy prompt')], salinPrompt, { class: 'berikon' }), keterangan, lipatan),
    langkah(3, t('Paste the answer'), jawaban, galat, tombolSalinGalat, hasil, tombolTambah),
    h('div', { class: 'arah-langkah' }, mundur, posisi, lanjut));
  dialog.classList.add('dialog-ai');
  dialog.addEventListener('close', () => dialog.classList.remove('dialog-ai'), { once: true });
  segarkanPrompt();
  keLangkah(1);
  keinginan.focus();
}

// A layout can pass every check and still put an area off the slide or overflow its text, so draw it once.
const JARAK_KARTU_PX = 40;
function isSlideTergambar(slide) {
  const { lebar } = UKURAN[karosel.setup.ukuran];
  const bingkai = gambarSlide(slide, 0, desainAktif(), lebar, 'contoh');
  const ruang = h('div', { class: 'ruang-ekspor' }, bingkai);
  document.body.append(ruang);
  pasSlide(bingkai);
  const tepi = bingkai.getBoundingClientRect();
  const isAreaTampak = [...bingkai.querySelectorAll('.zona')].every(wadah => {
    const k = wadah.getBoundingClientRect();
    return k.width >= 1 && k.height >= 1 && k.right > tepi.left && k.left < tepi.right && k.bottom > tepi.top && k.top < tepi.bottom;
  });
  const isAdaTabrakan = isAreaBertabrakan(bingkai);
  ruang.remove();
  return isAreaTampak && !isAdaTabrakan && bingkai.dataset.muat === 'true';
}
// The AI can't know how tall a title renders, so a card placed under a header is moved to where the header really ends.
function letakkanKartuDiBawahJudul(slide) {
  const [judul, kartu] = slide.zona;
  if (slide.zona.length !== 2 || !kartu.latar || !/ auto \S+$/.test(judul.inset) || !/^\d+px /.test(kartu.inset)) return;
  const bingkai = gambarSlide(slide, 0, desainAktif(), UKURAN[karosel.setup.ukuran].lebar, 'contoh');
  const ruang = h('div', { class: 'ruang-ekspor' }, bingkai);
  document.body.append(ruang);
  const bawahJudul = bingkai.querySelector('.zona').firstElementChild.getBoundingClientRect().bottom - bingkai.getBoundingClientRect().top;
  ruang.remove();
  kartu.inset = kartu.inset.replace(/^\d+px/, `${Math.ceil(bawahJudul + JARAK_KARTU_PX)}px`);
}

// Words must never be covered. A card drawn over another card's empty edge is fine, so cards can be stacked like paper.
// Plain text must stay clear of cards. Empty color blocks and photos are backgrounds, so text may sit on them.
function isAreaBertabrakan(bingkai) {
  const area = [...bingkai.querySelectorAll('.zona:not(.zona-foto)')]
    .filter(wadah => wadah.firstElementChild.childElementCount)
    .map(wadah => ({ isKartu: Boolean(wadah.dataset.latar), kotak: wadah.getBoundingClientRect(), isi: wadah.firstElementChild.getBoundingClientRect() }));
  const isBersinggungan = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > TOLERANSI_TABRAKAN_PX && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > TOLERANSI_TABRAKAN_PX;
  // Later areas are drawn on top, so only they can cover.
  return area.some((bawah, i) => area.slice(i + 1).some(atas =>
    isBersinggungan(bawah.isKartu && !atas.isKartu ? bawah.kotak : bawah.isi, atas.isKartu ? atas.kotak : atas.isi)));
}
function pratinjauSlide(slide, desain) {
  const bingkai = gambarSlide(slide, 0, desain, LEBAR_PRATINJAU_AI, 'contoh');
  queueMicrotask(() => pasSlide(bingkai));
  return bingkai;
}

function bukaAiLayout() {
  const pilihanAi = {};
  bukaDialogAi({
    judul: t('Create a layout with AI'), ide: IDE_LAYOUT, contohKeinginan: t('For example: three reasons with an icon each, and a button at the bottom'),
    isian: [[t('Text blocks'), JUMLAH_TEKS_AI, x => { pilihanAi.jumlahTeks = x; }], [t('How dense'), PADAT_AI, x => { pilihanAi.kepadatan = x; }]],
    susunPrompt: keinginan => susunPromptLayout(keinginan, { ...pilihanAi, ukuran: karosel.setup.ukuran }),
    periksa(teksJawaban) {
      const tata = bacaLayoutAi(teksJawaban);
      if (!isSlideTergambar(terapkanLayout(slideBaru(), tata))) throw new Error(t('This layout doesn’t fit on the slide. Ask the AI for bigger areas or less text, then paste again.'));
      const nama = h('input', { value: tata.nama, maxlength: BATAS_AI.nama, 'aria-label': t('Layout name') });
      const tag = h('input', { value: (tata.tag || []).join(', '), placeholder: t('For example: giveaway, tips'), 'aria-label': t('Tags') });
      return { tata, nama, tag, pratinjau: [pratinjauSlide(terapkanLayout(slideBaru(), tata), desainAktif()), h('div', { class: 'tumpuk' },
        h('label', { class: 'grup' }, h('span', {}, t('Name')), nama), h('label', { class: 'grup' }, h('span', {}, t('Tags, separated by commas')), tag),
        h('p', { class: 'petunjuk' }, t('Found automatically: {0}.', tagLayout({ ...tata, kelompok: 'sendiri' }).map(tag => t(tag)).join(', ') || t('none'))))] };
    },
    tambah({ tata, nama, tag }) {
      const namaBaru = nama.value.trim() || tata.nama;
      hapusFilter();
      filterKelompok = 'sendiri';
      const untuk = keluargaKhusus(karosel.setup.ukuran);
      ubah(() => { pustaka.layout.unshift({ ...tata, nama: namaBaru, tag: rapikanTag(tag.value), id: idBaru(), kelompok: 'sendiri', ...(untuk && { untuk }) }); tabKiri = 'layout'; });
      pesan(t('{0} added under Mine.', namaBaru));
    },
  });
}

const IDE_RAPI = [t('Make the main point stand out more'), t('Put side notes in a small box'), t('Add one icon')];

function rapikanDenganTata(slide, tata) {
  cekKataSama(slide, tata);
  const rapi = susunSlideRapi(slide, tata);
  letakkanKartuDiBawahJudul(rapi);
  if (!isSlideTergambar(rapi)) throw new Error(t('Areas overlap or the text doesn’t fit. Tell the AI: “the areas overlap, stack the text in one area”, then paste again.'));
  return { rapi };
}

function bukaAiRapiSatu(pilihan) {
  const slide = slideAktif();
  bukaDialogAi({
    ...pilihan, judul: t('Tidy with AI'), ide: IDE_RAPI, contohKeinginan: t('Optional: what should stand out. You can leave this empty.'), labelTambah: t('Use on this slide'),
    susunPrompt: keinginan => susunPromptRapi(keinginan, slide, { ukuran: karosel.setup.ukuran }),
    periksa(teksJawaban) {
      const tata = bacaLayoutAi(teksJawaban);
      const { rapi } = rapikanDenganTata(slide, tata);
      return { rapi, pratinjau: [pratinjauSlide(rapi, desainAktif()), h('ul', { class: 'petunjuk' }, (tata.saran || []).map(s => h('li', {}, s)))] };
    },
    tambah({ rapi }) { ubah(() => { karosel.slide[aktif] = rapi; terpilih = sisipan = coba = null; }); },
  });
}

const CAKUPAN_RAPI = { ini: t('This slide'), semua: t('All slides') };
// Switching reopens the dialog for the other scope and keeps what was typed. A slide without text offers no choice.
function bukaAiRapi(cakupan = isiUntukAi(slideAktif()).length ? 'ini' : 'semua', keinginanAwal = '') {
  const pilihCakupan = bacaKeinginan => isiUntukAi(slideAktif()).length > 0
    && ruas(t('Which slides'), CAKUPAN_RAPI, cakupan, baru => bukaAiRapi(baru, bacaKeinginan()));
  (cakupan === 'semua' ? bukaAiRapiSemua : bukaAiRapiSatu)({ pilihCakupan, keinginanAwal });
}

function bukaAiRapiSemua(pilihan) {
  const sasaran = karosel.slide.map((slide, i) => ({ slide, i })).filter(({ slide }) => isiUntukAi(slide).length);
  bukaDialogAi({
    ...pilihan, judul: t('Tidy with AI'), ide: IDE_RAPI, contohKeinginan: t('Optional: what should stand out. You can leave this empty.'), labelTambah: t('Use on all ready slides'),
    susunPrompt: keinginan => susunPromptRapiSemua(keinginan, sasaran.map(s => s.slide), { ukuran: karosel.setup.ukuran }),
    periksa(teksJawaban) {
      const siap = [], gagal = [];
      // One bad slide must not throw away the others, so each is checked on its own.
      bacaLayoutAiSemua(teksJawaban, sasaran.length).forEach((baca, n) => {
        const { slide, i } = sasaran[n];
        try { siap.push({ i, ...rapikanDenganTata(slide, baca()) }); } catch (salah) { gagal.push(t('Slide {0} stays as it is: {1}', i + 1, salah.message)); }
      });
      if (!siap.length) throw new Error(gagal.join(' '));
      return { siap, pratinjau: [...siap.map(({ rapi, i }) => h('figure', {}, pratinjauSlide(rapi, desainAktif()), h('figcaption', { class: 'petunjuk' }, t('Slide {0}', i + 1)))), h('ul', { class: 'galat' }, gagal.map(g => h('li', {}, g)))] };
    },
    tambah({ siap }) { ubah(() => { for (const { i, rapi } of siap) karosel.slide[i] = rapi; terpilih = sisipan = coba = null; }); },
  });
}

function bukaAiGaya() {
  bukaDialogAi({
    judul: t('Create a style with AI'), ide: IDE_GAYA, contohKeinginan: t('For example: calm, earthy colors for a gardening account'),
    susunPrompt: susunPromptGaya,
    periksa(teksJawaban) {
      const isiDesignMd = ambilDesignMd(teksJawaban);
      const gaya = bacaDesignMd(isiDesignMd);
      const [dasar] = BRAND_AWAL;
      const brand = { ...dasar, nama: gaya.nama, warna: { ...dasar.warna, ...gaya.warna }, ...(gaya.judulPx && { judulPx: gaya.judulPx }), jarakHuruf: gaya.jarakHuruf, tinggiBaris: gaya.tinggiBaris };
      const setup = { ...karosel.setup, ...gaya.setup, logo: 'nama' };
      const contoh = terapkanLayout(slideBaru(), LAYOUT.find(l => l.id === 'isi-title-and-body'));
      return { isiDesignMd, pratinjau: [pratinjauSlide(contoh, { setup, brand, jumlah: 5 }), h('div', { class: 'tumpuk' },
        h('strong', {}, gaya.nama),
        h('div', { class: 'palet' }, Object.entries(brand.warna).map(([id, hex]) => h('i', { style: { 'background-color': hex }, title: t(LATAR[id]) }))),
        h('p', { class: 'petunjuk' }, t('Adding creates a new brand and applies it. Your current brands stay.')))] };
    },
    tambah: ({ isiDesignMd }) => terapkanGaya(isiDesignMd),
  });
}
