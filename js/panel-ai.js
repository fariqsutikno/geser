'use strict';

// Make your own layout or style with any AI chat. Geser only builds the prompt and reads the answer.

const LEBAR_PRATINJAU_AI = 240;
const JEDA_PERIKSA_MS = 250;
const TOLERANSI_TABRAKAN_PX = 1;
const IDE_LAYOUT = ['Three reasons with an icon each and a button at the bottom', 'A price table for three services with terms underneath', 'A giveaway: the prize, four steps to join, and the deadline', 'A four week plan as a timeline', 'Before and after, as two speech bubbles'];
const IDE_GAYA = ['Calm earthy colors for a gardening account', 'Bold red and white for a campus news page', 'Soft pastel for a parenting account', 'Black, white and one yellow accent for design tips'];
const JUMLAH_TEKS_AI = { bebas: 'Any', sedikit: '1 to 3', sedang: '4 to 6', banyak: '7 or more' };
const PADAT_AI = { bebas: 'Any', lega: 'Airy, a few words', sedang: 'Balanced', padat: 'Dense, a lot to read' };

function bukaDialogAi({ judul, ide, contohKeinginan, isian = [], labelTambah = 'Add', susunPrompt, periksa, tambah }) {
  const keinginan = h('textarea', { rows: 4, placeholder: contohKeinginan, 'aria-label': 'What you want' });
  const jawaban = h('textarea', { rows: 8, 'aria-label': 'The AI’s answer', placeholder: 'Paste the AI’s whole answer here' });
  const pratinjauPrompt = h('textarea', { rows: 8, readonly: true, 'aria-label': 'Prompt' });
  const keterangan = h('p', { role: 'status', class: 'petunjuk' });
  const galat = h('p', { class: 'galat', role: 'alert' });
  const hasil = h('div', { class: 'hasil-ai' });
  const tombolTambah = tombol(labelTambah, () => simpan(), { class: 'utama', disabled: true });
  let terbaca = null, jedaPeriksa;

  const prompt = () => susunPrompt(keinginan.value.trim());
  const segarkanPrompt = () => { pratinjauPrompt.value = prompt(); keterangan.textContent = ''; };
  const salinPrompt = async () => {
    segarkanPrompt();
    try {
      await navigator.clipboard.writeText(pratinjauPrompt.value);
      keterangan.textContent = 'Prompt copied. Paste it into your AI chat.';
    } catch {
      lipatan.open = true;
      pratinjauPrompt.select();
      keterangan.textContent = 'Couldn’t reach the clipboard. Copy the selected text yourself.';
    }
  };
  const cek = () => {
    terbaca = null;
    galat.textContent = '';
    hasil.replaceChildren();
    if (jawaban.value.trim()) {
      try {
        terbaca = periksa(jawaban.value);
        hasil.replaceChildren(...terbaca.pratinjau);
      } catch (salah) { galat.textContent = salah.message; }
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
  const lipatan = h('details', { ontoggle: segarkanPrompt }, h('summary', {}, 'See the prompt'), pratinjauPrompt);
  const langkah = (nomor, namaLangkah, ...isi) => h('section', { class: 'langkah-ai' }, h('h3', {}, h('span', {}, String(nomor)), namaLangkah), isi);
  const dialog = bukaDialog(judul,
    h('p', {}, 'Geser has no AI inside and sends nothing anywhere. You copy a prompt, paste it into any AI chat you like, and bring the answer back.'),
    langkah(1, 'Describe it',
      keinginan,
      h('div', { class: 'cip-baris' }, ide.map(x => tombol(x, () => { keinginan.value = x; segarkanPrompt(); }, { class: 'cip' }))),
      isian.length > 0 && h('div', { class: 'dua-kolom' }, isian.map(([namaIsian, pilihanIsian, setel]) => pilihanTurun(namaIsian, pilihanIsian, 'bebas', x => { setel(x); segarkanPrompt(); })))),
    langkah(2, 'Copy the prompt and paste it in any AI chat',
      h('p', { class: 'petunjuk' }, 'Have a picture of something you like? Attach the screenshot in the same AI chat together with the prompt. The prompt tells the AI how to turn it into this format.'),
      tombol([gambarIcon('copy'), 'Copy prompt'], salinPrompt, { class: 'berikon' }), keterangan, lipatan),
    langkah(3, 'Paste the answer', jawaban, galat, hasil, tombolTambah));
  dialog.classList.add('dialog-ai');
  dialog.addEventListener('close', () => dialog.classList.remove('dialog-ai'), { once: true });
  segarkanPrompt();
  keinginan.focus();
}

// A layout can pass every check and still put an area off the slide or overflow its text, so draw it once.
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
// Areas with something in them must not cover each other. A card counts with its whole box, plain text only where it is.
// Empty color blocks and photos are backgrounds, so text may sit on them.
function isAreaBertabrakan(bingkai) {
  const kotak = [...bingkai.querySelectorAll('.zona:not(.zona-foto)')]
    .filter(wadah => wadah.firstElementChild.childElementCount)
    .map(wadah => (wadah.dataset.latar ? wadah : wadah.firstElementChild).getBoundingClientRect());
  return kotak.some((a, i) => kotak.slice(i + 1).some(b =>
    Math.min(a.right, b.right) - Math.max(a.left, b.left) > TOLERANSI_TABRAKAN_PX && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > TOLERANSI_TABRAKAN_PX));
}
function pratinjauSlide(slide, desain) {
  const bingkai = gambarSlide(slide, 0, desain, LEBAR_PRATINJAU_AI, 'contoh');
  queueMicrotask(() => pasSlide(bingkai));
  return bingkai;
}

function bukaAiLayout() {
  const pilihanAi = {};
  bukaDialogAi({
    judul: 'Create a layout with AI', ide: IDE_LAYOUT, contohKeinginan: 'For example: three reasons with an icon each, and a button at the bottom',
    isian: [['Text blocks', JUMLAH_TEKS_AI, x => { pilihanAi.jumlahTeks = x; }], ['How dense', PADAT_AI, x => { pilihanAi.kepadatan = x; }]],
    susunPrompt: keinginan => susunPromptLayout(keinginan, { ...pilihanAi, ukuran: karosel.setup.ukuran }),
    periksa(teksJawaban) {
      const tata = bacaLayoutAi(teksJawaban);
      if (!isSlideTergambar(terapkanLayout(slideBaru(), tata))) throw new Error('This layout doesn’t fit on the slide. Ask the AI for bigger areas or less text, then paste again.');
      const nama = h('input', { value: tata.nama, maxlength: BATAS_AI.nama, 'aria-label': 'Layout name' });
      const tag = h('input', { value: (tata.tag || []).join(', '), placeholder: 'For example: giveaway, tips', 'aria-label': 'Tags' });
      return { tata, nama, tag, pratinjau: [pratinjauSlide(terapkanLayout(slideBaru(), tata), desainAktif()), h('div', { class: 'tumpuk' },
        h('label', { class: 'grup' }, h('span', {}, 'Name'), nama), h('label', { class: 'grup' }, h('span', {}, 'Tags, separated by commas'), tag),
        h('p', { class: 'petunjuk' }, `Found automatically: ${tagLayout({ ...tata, kelompok: 'sendiri' }).join(', ') || 'none'}.`))] };
    },
    tambah({ tata, nama, tag }) {
      const namaBaru = nama.value.trim() || tata.nama;
      hapusFilter();
      filterKelompok = 'sendiri';
      const untuk = keluargaKhusus(karosel.setup.ukuran);
      ubah(() => { pustaka.layout.unshift({ ...tata, nama: namaBaru, tag: rapikanTag(tag.value), id: idBaru(), kelompok: 'sendiri', ...(untuk && { untuk }) }); tabKiri = 'layout'; });
      pesan(`${namaBaru} added under Mine.`);
    },
  });
}

const IDE_RAPI = ['Make the main point stand out more', 'Put side notes in a small box', 'Add one icon'];

function bukaAiRapi() {
  const slide = slideAktif();
  bukaDialogAi({
    judul: 'Tidy this slide with AI', ide: IDE_RAPI, contohKeinginan: 'Optional: what should stand out. You can leave this empty.', labelTambah: 'Use on this slide',
    susunPrompt: keinginan => susunPromptRapi(keinginan, slide, { ukuran: karosel.setup.ukuran }),
    periksa(teksJawaban) {
      const tata = bacaLayoutAi(teksJawaban);
      cekKataSama(slide, tata);
      const rapi = susunSlideRapi(slide, tata);
      if (!isSlideTergambar(rapi)) throw new Error('Areas overlap or the text doesn’t fit. Tell the AI: “the areas overlap, stack the text in one area”, then paste again.');
      return { rapi, pratinjau: [pratinjauSlide(rapi, desainAktif()), h('ul', { class: 'petunjuk' }, (tata.saran || []).map(s => h('li', {}, s)))] };
    },
    tambah({ rapi }) { ubah(() => { karosel.slide[aktif] = rapi; terpilih = sisipan = coba = null; }); },
  });
}

function bukaAiGaya() {
  bukaDialogAi({
    judul: 'Create a style with AI', ide: IDE_GAYA, contohKeinginan: 'For example: calm, earthy colors for a gardening account',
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
        h('div', { class: 'palet' }, Object.entries(brand.warna).map(([id, hex]) => h('i', { style: { 'background-color': hex }, title: LATAR[id] }))),
        h('p', { class: 'petunjuk' }, 'Adding creates a new brand and applies it. Your current brands stay.'))] };
    },
    tambah: ({ isiDesignMd }) => terapkanGaya(isiDesignMd),
  });
}
