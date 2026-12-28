'use strict';

// Prompts for making your own layout or style with any AI chat, and the reading of what comes back.
// The answer is untrusted text: every value is checked against a list, a pattern or a range.

const BATAS_AI = { karakter: 20_000, area: 12, blok: 8, poin: 8, huruf: 900, nama: 60 };
const POLA_JARAK = /^(0|auto|var\(--atas\)|var\(--bawah\)|-?\d{1,4}(\.\d{1,2})?(px|%))$/;
const JARAK_MAKS = { px: 1400, '%': 100 };

const LATAR_AI = { light: 'terang', neutral: 'netral', dark: 'gelap', 'second-dark': 'variasi', accent: 'aksen', 'accent-light': 'aksen-muda', 'second-dark-light': 'variasi-muda' };
const MULAI_AI = { top: 'awal', middle: 'tengah', bottom: 'akhir', spread: 'sebar' };
const RATA_AI = { left: 'kiri', center: 'tengah', right: 'kanan' };
const WARNA_AI = { strong: 'kuat', muted: 'redup', accent: 'aksen' };
const DAFTAR_AI = { numbers: 'angka', 'small-numbers': 'nomor', ruled: 'garis', dashed: 'putus', icons: 'icon', checklist: 'ceklis', timeline: 'waktu', table: 'tabel' };
const TABEL_AI = { ruled: 'garis', boxed: 'kotak', zebra: 'zebra' };
const LINIMASA_AI = { dots: 'titik', numbers: 'nomor', line: 'garis' };
const ARAH_AI = { vertical: 'tegak', horizontal: 'datar' };
const STATUS_AI = { done: 'selesai', current: 'kini', upcoming: 'nanti' };
const KALENDER_AI = { month: 'bulan', week: 'minggu' };
const PEKAN_AI = { monday: 'senin', sunday: 'minggu' };
const EKOR_AI = { 'top-left': 'atas-kiri', 'top-center': 'atas-tengah', 'top-right': 'atas-kanan', 'bottom-left': 'bawah-kiri', 'bottom-center': 'bawah-tengah', 'bottom-right': 'bawah-kanan' };
const HINT_TEKS_AI = { sedikit: '1 to 3 text blocks', sedang: '4 to 6 text blocks', banyak: '7 or more text blocks' };
const HINT_PADAT_AI = { lega: 'airy, with only a few words', sedang: 'balanced', padat: 'dense, with a lot to read, like an infographic' };
const GRAFIK_AI = { bars: 'batang', horizontal: 'mendatar', line: 'garis', donut: 'donat' };
const TOMBOL_AI = { filled: 'penuh', outline: 'garis' };

const CONTOH_LAYOUT_AI = {
  name: 'Three reasons and a button', columns: 1, background: 'light',
  areas: [
    { inset: 'var(--atas) 96px 68% 96px', blocks: [{ type: 'text', role: 'label', text: 'Why it matters' }, { type: 'text', role: 'subtitle', text: 'Three reasons to write it down' }] },
    { inset: '36% 96px 26% 96px', background: 'accent-light', corner: 28, padding: '32px 48px', start: 'middle', blocks: [{ type: 'list', model: 'icons', points: [{ title: 'You remember', icon: 'eye' }, { title: 'Others can check', icon: 'users' }, { title: 'Work starts', icon: 'flag' }] }] },
    { inset: '77% 96px var(--bawah) 96px', start: 'bottom', blocks: [{ type: 'button', text: 'Save this', icon: 'bookmark' }] },
  ],
  tags: ['tips', 'list'],
};
// Shown in the prompt and read by the tests, so the examples can't drift from the reader.
const CONTOH_BLOK_AI = [
  { type: 'table', style: 'zebra', header: true, highlightColumn: 2, rows: [['Feature', 'Basic', 'Team'], ['Seats', '1', '5'], ['Support', '[x]', '[v]']] },
  { type: 'timeline', direction: 'vertical', style: 'dots', points: [{ when: 'Mon', title: 'Plan', text: 'Write the goal down.', state: 'done' }, { when: 'Wed', title: 'Build', state: 'current' }] },
  { type: 'calendar', view: 'month', month: 3, year: 2027, weekStart: 'monday', marks: [{ date: 12, label: 'Draft' }] },
  { type: 'text', role: 'large-text', text: 'Who was doing this?', box: 'neutral', tail: 'bottom-left', rotate: -3 },
];
const CONTOH_GAYA_AI = `---
name: "Garden morning"
colors:
  light: "#FAF7EF"
  neutral: "#E9E4D4"
  dark: "#22301F"
  secondary: "#3B5A45"
  primary: "#B4552D"
typography:
  title:
    fontFamily: "Google Sans"
    fontSize: 104px
  body:
    fontFamily: "Google Sans"
  label:
    fontFamily: "Google Sans"
geser:
  logo: name
  logoSize: 0
  logoPosition: bottom-left
  logoOn: first-and-last
  slideNumber: full
  slideNumberPosition: top-left
---

# Garden morning

Warm paper, deep leaf green and one clay accent.
`;

const susunPromptGaya = keinginan => `Write a brand style for an Instagram carousel editor as a DESIGN.md file.

What I want: ${keinginan || 'a calm, readable style that suits most topics'}

Answer with one markdown code block and nothing else. Use exactly this shape:

\`\`\`markdown
${CONTOH_GAYA_AI}\`\`\`

Rules:
- Colors are 6 digit hex. "light" is the page, "dark" is the main text and dark slides, "secondary" is a second dark background, "primary" is the one accent, "neutral" fills cards.
- Text must be readable: at least 4.5:1 contrast between light and dark, between light and secondary, and between primary and light or dark.
- Fonts: "Google Sans", "System serif" or "System mono" are built in. Any other font name works only if I upload its files.
- title fontSize is between ${BATAS_JUDUL_PX.join(' and ')}px for a slide with a 1080px short side.
- logo: name, name-dot, initial or none. logoSize: ${BATAS_UKURAN.join(' to ')}. Positions: top-left, top-center, top-right, bottom-left, bottom-center, bottom-right.
- logoOn: first-and-last or all. slideNumber: full, number, progress or none. The logo and the slide number need different positions.
`;

const PETUNJUK_KELUARGA_AI = { portrait: '', story: ' It is a story: stack things from top to bottom.', landscape: ' It is a presentation slide: it is wide and short, so place things side by side and keep the text short.' };
const susunPromptLayout = (keinginan, { jumlahTeks, kepadatan, ukuran = '4:5' } = {}) => `Design one slide layout for an Instagram carousel editor.

What I want: ${keinginan || 'a clear layout with a title and a few points'}
${HINT_TEKS_AI[jumlahTeks] ? `How much text: ${HINT_TEKS_AI[jumlahTeks]}.\n` : ''}${HINT_PADAT_AI[kepadatan] ? `Density: ${HINT_PADAT_AI[kepadatan]}.\n` : ''}
Answer with one JSON code block and nothing else.

The slide is ${UKURAN[ukuran].lebar} wide and ${UKURAN[ukuran].tinggi} tall.${PETUNJUK_KELUARGA_AI[UKURAN[ukuran].keluarga]} It is built from areas placed by distance from the slide edges.
- "inset": "top right bottom left", like CSS. Values: 0, px, %, auto (bottom only, the area grows with its content), var(--atas) for the top margin, var(--bawah) for the bottom margin. Use 96px for the side margins.
- Everything that is not a photo or a full color block stays inside the margins.
- The logo, page number, series name and handle are added by the editor. Don't draw them.

Top level: "name", "columns" (1, 2 or 3), "background", "areas" (1 to ${BATAS_AI.area}), "tags" (up to ${BATAS_TAG.jumlah} short English words for search).
Area: "inset" (required), "padding", "start" (${Object.keys(MULAI_AI).join(', ')}), "background", "corner" (0 to 200, or a list of 4 for top left, top right, bottom right, bottom left), "rotate" (${BATAS_PUTAR_DERAJAT.join(' to ')}), "photo" (true makes the area a photo, without blocks), "blocks" (up to ${BATAS_AI.blok}).
Backgrounds: ${Object.keys(LATAR_AI).join(', ')}.

Every block has "type" and may have "width" (20 to 100, percent) and "rotate" (${BATAS_PUTAR_DERAJAT.join(' to ')}). By type:
- text: "role" (${Object.values(NAMA_PERAN_MD).join(', ')}), "text" (sample text, **bold** words turn the rest muted, ==words== are highlighted), "align" (${Object.keys(RATA_AI).join(', ')}), "color" (${Object.keys(WARNA_AI).join(', ')}), "uppercase", "letterSpacing" (percent of the font size, ${BATAS_JARAK_HURUF.join(' to ')}), "indent" (first line), "paragraphSpacing" (0 to 4, for text with line breaks), "box" (a background), "tail" (${Object.keys(EKOR_AI).join(', ')}; turns the box into a speech bubble)
- list: "model" (${Object.keys(DAFTAR_AI).join(', ')}), "points": up to ${BATAS_AI.poin} of { "title", "text", "icon" }. For table, "text" is "left | right".
- table: "style" (${Object.keys(TABEL_AI).join(', ')}), "header" (true or false), "rows": up to ${BATAS_TABEL.baris[1]} lists of ${BATAS_TABEL.kolom.join(' to ')} cells, all the same length. "[v]" is a check mark, "[x]" a cross. "highlightColumn" and "highlightRow" count from 0.
- timeline: "direction" (${Object.keys(ARAH_AI).join(', ')}; horizontal fits about 4 points), "style" (${Object.keys(LINIMASA_AI).join(', ')}), "points": up to ${BATAS_TITIK[1]} of { "when", "title", "text", "state" (${Object.keys(STATUS_AI).join(', ')}) }
- calendar: "view" (${Object.keys(KALENDER_AI).join(', ')}), "month" (1 to 12), "year", "weekStart" (${Object.keys(PEKAN_AI).join(', ')}), "date" (week view: any day of the week to show), "marks": { "date", "label" }. Month labels fit about 7 characters.
- chart: "model" (${Object.keys(GRAFIK_AI).join(', ')}), "rows": 2 to ${BATAS_AI.poin} of { "label", "value" }, "unit"
- button: "text", "icon", "style" (${Object.keys(TOMBOL_AI).join(', ')})
- photo: "height" in px, "circle"
- icon: "name" (a Lucide icon name), "size" in px, "color"
- columns: "columns": 2 or 3 lists of blocks side by side, "widths" (one percent per column, 10 to 90). No columns inside columns.
- line
- space: "height" in px

Full example:

\`\`\`json
${JSON.stringify(CONTOH_LAYOUT_AI, null, 2)}
\`\`\`

Examples of the other blocks:
${CONTOH_BLOK_AI.map(b => JSON.stringify(b)).join('\n')}

If I attach a picture, use it for structure only: where things sit, how big they are compared with each other, which parts are cards, columns or color blocks. Turn each part into an area with "inset" in percent of the picture, and each text into a block with the closest role. Write your own short sample text. Don't copy its words, logo or photos; a photo becomes an area with "photo": true.

What makes a good layout:
- One clear idea, and one title bigger than everything else.
- Areas don't overlap, unless one is a card or text on a background.
- Give text room: an area 888px wide and 200px tall holds about two lines of title.
- Put text on a photo only inside an area that has its own background.
- Keep sample text short and concrete. Don't invent statistics.
`;

// ---- Tidying a slide the user already wrote ----
const NAMA_JENIS_AI = { teks: 'text', tombol: 'button', daftar: 'list', grafik: 'chart', tabel: 'table', linimasa: 'timeline' };
const PETUNJUK_HIERARKI_AI = `Work out the hierarchy before designing:
1. Name what kind of slide this is: a hook or cover, one claim with its explanation, problem and solution, steps, a list of equals, a comparison, a definition, numbers or data, a quote, a call to action, or a mix.
2. Give every piece of text a level: 1 the one thing to take away, 2 what supports it, 3 side notes (definitions, sources, extra tips).
3. Let the kind decide level 1, for example the answer in problem and solution, the number in data, the action in a call to action, the question in a hook. It is not always the first or the longest text.

Then show those levels:
- Levels differ clearly in size and weight, not only color. Level 1 stands out most, level 3 is small and clearly apart.
- Pieces on the same level look the same: equal steps, options or list items get equal treatment.
- Highlight one thing only.
- Reading order follows the logic: top to bottom, left to right.
- A title takes at most two lines at full size. If it is longer, give it a smaller role.
- Don't center or right align long paragraphs.`;

// Only what the user typed counts, placeholders are not content.
const isiUntukAi = slide => semuaBlok(slide).filter(b => Object.hasOwn(NAMA_JENIS_AI, b.jenis) && !b.hiasan && isTerisi(b)).map(b => ({
  type: NAMA_JENIS_AI[b.jenis],
  content: b.teks ? teksPolos(b.teks) : b.butir,
}));

const jumlahFotoSlide = slide => semuaBlok(slide).filter(b => b.jenis === 'gambar' && b.gambar).length;

function susunPromptRapi(keinginan, slide, { ukuran = '4:5' } = {}) {
  const jumlahFoto = jumlahFotoSlide(slide);
  const format = susunPromptLayout('', { ukuran });
  return `Lay out a slide I already wrote, so it reads well. Judge the hierarchy first, then design.

My text, in reading order (the field names "judul", "isi", "kapan", "nilai" mean title, text, when, value):
${JSON.stringify(isiUntukAi(slide), null, 1)}
${jumlahFoto ? `The slide has ${jumlahFoto} photo(s). Keep a place for each.\n` : ''}${keinginan ? `What I want: ${keinginan}\n` : ''}
Rules for the text:
- Use every word exactly as written, once. Don't add, remove, translate or fix words. No new headings or labels.
- You may split it into more blocks or turn it into a list. **bold** and ==highlight== work only in "text" blocks and list points, never in tables, charts, timelines or buttons.

Areas must not overlap:
- My text may wrap to more lines than you expect. Put all of it into ONE area from var(--atas) to var(--bawah), as blocks one after another. That can never overlap.
- For things side by side, use a "columns" block inside that area, not a second area. A side note is a "text" block with "box" in its own column.
- Don't leave a big empty area at the top or bottom. Give the area "start": "middle", or "spread" to fill the height. With little text, use bigger roles.
- A lot of text is fine. Make it readable with a clear structure: smaller roles for level 2 and 3, columns, lists, boxes and lines. Never drop words to make room.

One composition that works well for a lot of text, not a rule. Use it when it suits the content, and feel free to do something else:
- "background": "dark". First area: inset "var(--atas) 96px auto 96px", the title and one short lead straight on the dark page, the lead "color": "muted".
- Second area: a card, "background": "light", "corner": 32, "padding": "40px", "start": "spread", inset "<top> 56px 48px 56px", holding all the details as text and lists. Keep detail roles at "body" so they stay readable.
- <top> is a rough px guess of where the first area ends, such as 420. The editor moves the card to the exact spot.
- These two areas are the exception to using one area. With no title or lead to put above, use only the card.

Make it interesting:
- A box is for a tip, an example or side information. The main message and its explanation sit straight on the page.
- Get interest from the content itself: a very large title or number, strong size contrast, columns, a list, lines, a speech bubble, or a slightly tilted ("rotate") tip.

Hierarchy:
${PETUNJUK_HIERARKI_AI}

Add one top level field "advice", a JSON list of 2 to 5 short strings such as ["...", "..."], in the language of my text: the kind of slide, what is level 1 and why, and what you changed.

Format. Follow it, but use my text in place of any sample text:
${format.slice(format.indexOf('Answer with one JSON'))}`;
}

// The single-slide prompt carries every rule, so the whole-carousel one only swaps its opening text and its answer shape.
function susunPromptRapiSemua(keinginan, daftarSlide, opsi) {
  const [pertama] = daftarSlide;
  const satu = susunPromptRapi(keinginan, pertama, opsi);
  const teks = daftarSlide.map((slide, i) => {
    const jumlahFoto = jumlahFotoSlide(slide);
    return `Slide ${i + 1}${jumlahFoto ? ` (has ${jumlahFoto} photo(s), keep a place for each)` : ''}:\n${JSON.stringify(isiUntukAi(slide), null, 1)}`;
  }).join('\n\n');
  return `Lay out every slide of a carousel I already wrote, ${daftarSlide.length} slides in all. Treat them as one set: the same colors and title treatment, but vary the composition so it doesn't feel repetitive.

${teks}

The rules below are written for one slide. Apply them to each slide, using only that slide's own text.
Answer with one JSON code block shaped {"slides": [ ... ]}, holding one layout object (with its own "advice") per slide, in the same order.

${satu.slice(satu.indexOf('Rules for the text:'))}`;
}

// Each entry is read by the single-slide reader, so both paths accept exactly the same layouts.
function bacaLayoutAiSemua(jawaban, jumlah) {
  if (jawaban.length > BATAS_AI.karakter * jumlah) throw new Error(t('That answer is too long. The limit is {0} characters.', BATAS_AI.karakter * jumlah));
  const { slides } = bacaJsonAi(jawaban);
  if (!Array.isArray(slides) || slides.length !== jumlah) throw new Error(t('I expected {0} layouts under "slides". Ask the AI to send every slide.', jumlah));
  return slides.map(slide => () => bacaLayoutAi(JSON.stringify(slide)));
}

// Words as a multiset, so blocks may be reordered and split but never rewritten.
function kataIsi(nilai) {
  if (typeof nilai === 'string') return nilai.replace(/\*\*|==/g, '').split(/[\s|]+/).filter(Boolean);
  if (Array.isArray(nilai)) return nilai.flatMap(kataIsi);
  return ['judul', 'isi', 'kapan', 'nilai'].flatMap(k => kataIsi(nilai?.[k] ?? []));
}
function cekKataSama(slide, tata) {
  const sisa = isiUntukAi(slide).flatMap(b => kataIsi(b.content));
  const tambahan = [];
  for (const kata of semuaBlok({ zona: tata.tata }).flatMap(b => kataIsi(b.contoh ?? []))) {
    const posisi = sisa.indexOf(kata);
    if (posisi < 0) tambahan.push(kata); else sisa.splice(posisi, 1);
  }
  const sebut = (judul, daftar) => daftar.length ? ` ${judul}: ${daftar.slice(0, 8).join(' ')}.` : '';
  if (sisa.length || tambahan.length) throw new Error(t('The AI changed your text.{0} Ask it to use your words exactly, then paste again.', sebut(t('Missing'), sisa) + sebut(t('Added'), tambahan)));
}

// ---- Reading answers ----
function ambilDesignMd(jawaban) {
  const pagar = [...jawaban.matchAll(/```[\w-]*[ \t]*\r?\n([\s\S]*?)```/g)].map(m => m[1]).find(isiPagar => /^---\s*$/m.test(isiPagar));
  const teksMd = pagar || jawaban;
  const awal = teksMd.search(/^---\s*$/m);
  return awal < 0 ? teksMd : teksMd.slice(awal);
}

function periksaKunci(objek, diizinkan, sebutan) {
  if (!objek || typeof objek !== 'object' || Array.isArray(objek)) throw new Error(`${sebutan} must be a { } object.`);
  const asing = Object.keys(objek).find(kunci => !diizinkan.includes(kunci));
  if (asing !== undefined) throw new Error(`${sebutan} has an unknown property "${asing.slice(0, 30)}". Allowed: ${diizinkan.join(', ')}.`);
}
function cocokkan(nilai, peta, sebutan) {
  if (typeof nilai !== 'string' || !Object.hasOwn(peta, nilai)) throw new Error(`${sebutan} must be one of: ${Object.keys(peta).join(', ')}.`);
  return peta[nilai];
}
function teksSah(nilai, sebutan, maks = BATAS_AI.huruf) {
  if (typeof nilai !== 'string' || !nilai.trim() || nilai.length > maks) throw new Error(`${sebutan} must be text of 1 to ${maks} characters.`);
  return nilai;
}
const teksBoleh = (nilai, sebutan) => nilai === undefined || nilai === '' ? '' : teksSah(nilai, sebutan);
function angkaSah(nilai, [min, maks], sebutan) {
  if (typeof nilai !== 'number' || !(nilai >= min && nilai <= maks)) throw new Error(`${sebutan} must be a number from ${min} to ${maks}.`);
  return nilai;
}
function daftarSah(nilai, [min, maks], sebutan) {
  if (!Array.isArray(nilai) || nilai.length < min || nilai.length > maks) throw new Error(`${sebutan} must be a list of ${min} to ${maks}.`);
  return nilai;
}
function iconSah(nilai, sebutan) {
  if (typeof nilai !== 'string' || !Object.hasOwn(ICON_LUCIDE, nilai)) throw new Error(`${sebutan}: there is no icon called "${String(nilai).slice(0, 30)}".`);
  return nilai;
}
function jarakSah(nilai, isInset, sebutan) {
  const bagian = typeof nilai === 'string' ? nilai.trim().split(/\s+/) : [];
  const isSah = bagian.length >= 1 && bagian.length <= 4 && bagian.every(b => POLA_JARAK.test(b)
    && (isInset || (b !== 'auto' && !b.startsWith('-')))
    && Math.abs(parseFloat(b) || 0) <= (JARAK_MAKS[b.endsWith('%') ? '%' : 'px']));
  if (!isSah) throw new Error(`${sebutan} must be 1 to 4 values such as 0, 96px, 40%${isInset ? ', auto' : ''}, var(--atas) or var(--bawah).`);
  if (isInset) {
    const [atas, kanan = atas, bawah = atas, kiri = kanan] = bagian;
    const persen = b => b.endsWith('%') ? parseFloat(b) : 0;
    if (persen(atas) + persen(bawah) >= 100 || persen(kiri) + persen(kanan) >= 100) throw new Error(`${sebutan} leaves no room: opposite sides add up to 100% or more.`);
  }
  return bagian.join(' ');
}

const KUNCI_BLOK = {
  text: ['role', 'text', 'align', 'color', 'uppercase', 'letterSpacing', 'indent', 'paragraphSpacing', 'box', 'tail'], list: ['model', 'points'], chart: ['model', 'rows', 'unit'],
  table: ['style', 'header', 'rows', 'highlightColumn', 'highlightRow'], timeline: ['direction', 'style', 'points'], calendar: ['view', 'month', 'year', 'weekStart', 'date', 'marks'],
  button: ['text', 'icon', 'style'], columns: ['widths', 'columns'], photo: ['height', 'circle'], icon: ['name', 'size', 'color'], line: [], space: ['height'],
};
const BACA_BLOK = {
  text(b, sebutan) {
    const peran = cocokkan(b.role, Object.fromEntries(Object.entries(NAMA_PERAN_MD).map(([id, nama]) => [nama, id])), `${sebutan} role`);
    return {
      jenis: 'teks', peran, contoh: teksSah(b.text, `${sebutan} text`),
      ...(b.align !== undefined && { rata: cocokkan(b.align, RATA_AI, `${sebutan} align`) }),
      ...(b.color !== undefined && { warna: cocokkan(b.color, WARNA_AI, `${sebutan} color`) }),
      ...(b.uppercase === true && { kapital: true }),
      ...(b.letterSpacing !== undefined && { jarakHuruf: angkaSah(b.letterSpacing, BATAS_JARAK_HURUF, `${sebutan} letterSpacing`) }),
      ...(b.indent === true && { indentasi: true }),
      ...(b.paragraphSpacing !== undefined && { jarakParagraf: angkaSah(b.paragraphSpacing, BATAS_JARAK_PARAGRAF, `${sebutan} paragraphSpacing`) }),
      ...(b.box !== undefined && { kotak: cocokkan(b.box, LATAR_AI, `${sebutan} box`) }),
      ...(b.tail !== undefined && { ekor: cocokkan(b.tail, EKOR_AI, `${sebutan} tail`), kotak: b.box === undefined ? 'netral' : cocokkan(b.box, LATAR_AI, `${sebutan} box`) }),
    };
  },
  table(b, sebutan) {
    const contoh = daftarSah(b.rows, BATAS_TABEL.baris, `${sebutan} rows`).map((baris, i) => daftarSah(baris, BATAS_TABEL.kolom, `${sebutan} row ${i + 1}`)
      .map(sel => sel === '' ? '' : teksSah(String(sel), `${sebutan} row ${i + 1} cell`, BATAS_HURUF_SEL)));
    if (contoh.some(baris => baris.length !== contoh[0].length)) throw new Error(`${sebutan}: every row needs the same number of cells.`);
    const nomor = (nilai, maks, nama) => Math.round(angkaSah(nilai, [0, maks - 1], `${sebutan} ${nama}`));
    return {
      jenis: 'tabel', model: cocokkan(b.style ?? 'ruled', TABEL_AI, `${sebutan} style`), isKepala: b.header !== false, contoh,
      ...(b.highlightColumn !== undefined && { sorotKolom: nomor(b.highlightColumn, contoh[0].length, 'highlightColumn') }),
      ...(b.highlightRow !== undefined && { sorotBaris: nomor(b.highlightRow, contoh.length, 'highlightRow') }),
    };
  },
  timeline(b, sebutan) {
    const contoh = daftarSah(b.points, BATAS_TITIK, `${sebutan} points`).map((titik, i) => {
      const nama = `${sebutan} point ${i + 1}`;
      periksaKunci(titik, ['when', 'title', 'text', 'state'], nama);
      return { kapan: teksBoleh(titik.when, `${nama} when`), judul: teksBoleh(titik.title, `${nama} title`), isi: teksBoleh(titik.text, `${nama} text`), status: cocokkan(titik.state ?? 'upcoming', STATUS_AI, `${nama} state`) };
    });
    return { jenis: 'linimasa', model: cocokkan(b.style ?? 'dots', LINIMASA_AI, `${sebutan} style`), arah: cocokkan(b.direction ?? 'vertical', ARAH_AI, `${sebutan} direction`), contoh };
  },
  calendar(b, sebutan) {
    const bulat = (nilai, batas, nama) => Math.round(angkaSah(nilai, batas, `${sebutan} ${nama}`));
    const contoh = daftarSah(b.marks ?? [], BATAS_TANDA, `${sebutan} marks`).map((tanda, i) => {
      const nama = `${sebutan} mark ${i + 1}`;
      periksaKunci(tanda, ['date', 'label'], nama);
      return { tanggal: Math.round(angkaSah(tanda.date, [1, 31], `${nama} date`)), label: teksBoleh(tanda.label, `${nama} label`) };
    });
    return {
      jenis: 'kalender', model: cocokkan(b.view ?? 'month', KALENDER_AI, `${sebutan} view`), bulan: bulat(b.month, [1, 12], 'month'), tahun: bulat(b.year, BATAS_TAHUN, 'year'),
      mulai: cocokkan(b.weekStart ?? 'monday', PEKAN_AI, `${sebutan} weekStart`), contoh, ...(b.date !== undefined && { tanggal: bulat(b.date, [1, 31], 'date') }),
    };
  },
  list(b, sebutan) {
    const contoh = daftarSah(b.points, [1, BATAS_AI.poin], `${sebutan} points`).map((poin, i) => {
      const nama = `${sebutan} point ${i + 1}`;
      periksaKunci(poin, ['title', 'text', 'icon'], nama);
      return { judul: teksBoleh(poin.title, `${nama} title`), isi: teksBoleh(poin.text, `${nama} text`), ...(poin.icon !== undefined && { icon: iconSah(poin.icon, nama) }) };
    });
    return { jenis: 'daftar', model: cocokkan(b.model, DAFTAR_AI, `${sebutan} model`), contoh };
  },
  chart(b, sebutan) {
    const contoh = daftarSah(b.rows, [2, BATAS_AI.poin], `${sebutan} rows`).map((baris, i) => {
      const nama = `${sebutan} row ${i + 1}`;
      periksaKunci(baris, ['label', 'value'], nama);
      return { judul: teksSah(baris.label, `${nama} label`), nilai: teksSah(String(baris.value ?? ''), `${nama} value`, 12) };
    });
    return { jenis: 'grafik', model: cocokkan(b.model, GRAFIK_AI, `${sebutan} model`), contoh, ...(b.unit !== undefined && { satuan: teksSah(b.unit, `${sebutan} unit`, 8) }) };
  },
  button: (b, sebutan) => ({
    jenis: 'tombol', contoh: teksSah(b.text, `${sebutan} text`),
    ...(b.icon !== undefined && { icon: iconSah(b.icon, sebutan) }),
    ...(b.style !== undefined && { model: cocokkan(b.style, TOMBOL_AI, `${sebutan} style`) }),
  }),
  columns(b, sebutan) {
    const isiKolom = daftarSah(b.columns, [2, 3], `${sebutan} columns`).map((kolom, i) => daftarSah(kolom, [1, BATAS_AI.blok], `${sebutan} column ${i + 1}`).map((anak, n) => {
      const nama = `${sebutan} column ${i + 1}, block ${n + 1}`;
      if (anak?.type === 'columns') throw new Error(`${nama}: columns can’t go inside columns.`);
      return bacaBlokAi(anak, nama);
    }));
    const lebar = b.widths !== undefined && daftarSah(b.widths, [isiKolom.length, isiKolom.length], `${sebutan} widths`).map(n => angkaSah(n, [10, 90], `${sebutan} widths`));
    return { jenis: 'kolom', kolom: isiKolom, ...(lebar && { lebarKolom: lebar }) };
  },
  photo: (b, sebutan) => ({ jenis: 'gambar', ...(b.height !== undefined && { px: angkaSah(b.height, BATAS_TINGGI_PX.gambar, `${sebutan} height`) }), ...(b.circle === true && { bulat: true }) }),
  icon: (b, sebutan) => ({
    jenis: 'icon', icon: iconSah(b.name, sebutan),
    ...(b.size !== undefined && { px: angkaSah(b.size, [32, 900], `${sebutan} size`) }),
    ...(b.color !== undefined && { warna: cocokkan(b.color, WARNA_AI, `${sebutan} color`) }),
  }),
  line: () => ({ jenis: 'garis' }),
  space: (b, sebutan) => ({ jenis: 'ruang', ...(b.height !== undefined && { px: angkaSah(b.height, BATAS_TINGGI_PX.ruang, `${sebutan} height`) }) }),
};
function bacaBlokAi(blok, sebutan) {
  const jenis = blok?.type;
  if (typeof jenis !== 'string' || !Object.hasOwn(KUNCI_BLOK, jenis)) throw new Error(`${sebutan} type must be one of: ${Object.keys(KUNCI_BLOK).join(', ')}.`);
  periksaKunci(blok, ['type', 'width', 'rotate', ...KUNCI_BLOK[jenis]], sebutan);
  return {
    ...BACA_BLOK[jenis](blok, sebutan),
    ...(blok.width !== undefined && { lebar: angkaSah(blok.width, [20, 100], `${sebutan} width`) }),
    ...(blok.rotate !== undefined && { putar: angkaSah(blok.rotate, BATAS_PUTAR_DERAJAT, `${sebutan} rotate`) }),
  };
}

function bacaAreaAi(area, sebutan) {
  periksaKunci(area, ['inset', 'padding', 'start', 'background', 'corner', 'rotate', 'photo', 'blocks'], sebutan);
  const blok = daftarSah(area.blocks ?? [], [0, BATAS_AI.blok], `${sebutan} blocks`).map((b, i) => bacaBlokAi(b, `${sebutan}, block ${i + 1}`));
  if (area.photo === true && blok.length) throw new Error(`${sebutan} is a photo, so it can’t have blocks. Put them in another area.`);
  return {
    inset: jarakSah(area.inset, true, `${sebutan} inset`),
    ...(area.photo === true ? { blok: [{ jenis: 'gambar' }], foto: true } : { blok }),
    ...(area.padding !== undefined && { isian: jarakSah(area.padding, false, `${sebutan} padding`) }),
    ...(area.start !== undefined && { tegak: cocokkan(area.start, MULAI_AI, `${sebutan} start`) }),
    ...(area.background !== undefined && { latar: cocokkan(area.background, LATAR_AI, `${sebutan} background`) }),
    ...(area.corner !== undefined && { sudut: Array.isArray(area.corner) ? daftarSah(area.corner, [4, 4], `${sebutan} corner`).map(px => angkaSah(px, BATAS_SUDUT_PX, `${sebutan} corner`)) : angkaSah(area.corner, BATAS_SUDUT_PX, `${sebutan} corner`) }),
    ...(area.rotate !== undefined && { putar: angkaSah(area.rotate, BATAS_PUTAR_DERAJAT, `${sebutan} rotate`) }),
  };
}

function bacaJsonAi(jawaban) {
  const pagar = /```(?:json)?[ \t]*\r?\n([\s\S]*?)```/i.exec(jawaban);
  const sumber = pagar ? pagar[1] : jawaban;
  const awal = sumber.indexOf('{'), akhir = sumber.lastIndexOf('}');
  if (awal < 0 || akhir < awal) throw new Error(t('No JSON found. Paste the answer with the { } block in it.'));
  let tulisan;
  try { tulisan = JSON.parse(sumber.slice(awal, akhir + 1)); } catch (galat) { throw new Error(t('The JSON is broken: {0}', galat.message)); }
  return tulisan;
}

// Returns a layout in the app's own shape, without an id.
function bacaLayoutAi(jawaban) {
  if (jawaban.length > BATAS_AI.karakter) throw new Error(t('That answer is too long. The limit is {0} characters.', BATAS_AI.karakter));
  const tulisan = bacaJsonAi(jawaban);
  periksaKunci(tulisan, ['name', 'columns', 'background', 'areas', 'tags', 'advice'], 'The layout');
  // Advice is only shown, never placed on the slide, so a wrong shape is tidied instead of refusing the layout.
  const saran = [tulisan.advice ?? []].flat().filter(s => typeof s === 'string' && s.trim()).slice(0, BATAS_AI.poin).map(s => s.slice(0, BATAS_AI.huruf));
  const tag = daftarSah(tulisan.tags ?? [], [0, BATAS_TAG.jumlah], 'tags').map(t => teksSah(t, 'a tag', BATAS_TAG.huruf));
  const tata = daftarSah(tulisan.areas, [1, BATAS_AI.area], 'areas').map((area, i) => bacaAreaAi(area, `Area ${i + 1}`));
  return {
    nama: teksSah(tulisan.name, 'name', BATAS_AI.nama).trim(),
    kolom: Math.round(angkaSah(tulisan.columns ?? 1, [1, 3], 'columns')),
    latar: cocokkan(tulisan.background ?? 'light', LATAR_AI, 'background'),
    tata,
    isBergambar: tata.some(z => z.blok.some(b => b.jenis === 'gambar')),
    ...(tag.length && { tag: rapikanTag(tag) }),
    ...(saran.length && { saran }),
  };
}
