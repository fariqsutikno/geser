# Contributing to Geser

## Help without writing code

- **Layouts.** Build a slide in the app, then describe it or attach a screenshot in a feature request. Saved layouts stay in your browser, so someone has to add it to `layout.js` for others to get it.
- **Styles.** Set up a brand, export its style, and send the `.design.md` file.
- **Bug reports.** Say what you did, what you expected and what happened. Name your browser and operating system.
- **Testing.** Reports from macOS, Windows, Firefox and Safari help, because those have not been tested.

## Setup

You need Python 3, a Chromium-based browser, and Node.js 19 or newer for the tests.

```bash
git clone https://github.com/fariqsutikno/geser.git
cd geser
python3 run.py
node tests/tes.js
```

There is no build step. Edit a file and reload the window.

Geser saves designs in the browser. Back up anything you care about as a .geser file before you try changes to storage code.

## Code conventions

- No build step and no dependencies. Scripts live in `js/`, styles in `css/`, tests in `tests/`. Plain scripts that share one global scope. The order of the `<script>` tags in `index.html` matters.
- Names in the code are Indonesian. Interface text and comments are in English.
- Wrap interface text in `t()` and add the Indonesian line to `js/bahasa.js`. Use `{0}` for values. Slide contents, sample text and AI prompts are not translated.
- User text goes into the page as text nodes only (`h()` does this for you). Do not use `innerHTML`.
- Set styles from data with `gayai()`, one property at a time, so an imported file cannot add other CSS.
- Imported files are untrusted. Validate them where they are read (`periksaFile`, `bacaDesignMd`).
- Give values with units a named constant, such as `JEDA_SIMPAN_MS`.
- Comments say why, not what.
- A new file of logic without DOM setup must also be added to the list in `tests/tes.js`.

### Glossary

| Name | Meaning |
|------|---------|
| `karosel` | carousel, the open design |
| `pustaka` | library: brands, fonts, saved layouts, margin presets |
| `tata` | layout (of a slide) |
| `zona` | zone, an area of a slide |
| `blok` | block, one element |
| `teks`, `judul`, `paragraf` | text, title, paragraph |
| `gambar` | image; as a verb prefix, draw (`gambarSlide`) |
| `foto`, `garis`, `kolom`, `daftar` | photo, line, column, list |
| `tabel`, `linimasa`, `kalender`, `balon` | table, timeline, calendar, speech bubble |
| `kelompok` | layout category |
| `balik`, `putar` | flip, rotate |
| `penanda`, `seri`, `akun` | slide marker, series name, handle |
| `tombol` | button |
| `peran` | text role (Title, Body and so on) |
| `warna`, `latar` | color, background |
| `rata`, `tegak` | horizontal alignment, vertical position |
| `kiri`, `kanan`, `atas`, `bawah` | left, right, top, bottom |
| `awal`, `tengah`, `akhir` | start, middle, end |
| `isi` | content, fill |
| `contoh` | sample |
| `ukuran`, `nomor` | size, number |
| `ubah` | change (undoable) |
| `catat` | record an undo step |
| `segarkan` | redraw |
| `pilih`, `tambah`, `hapus`, `ganda`, `pindah` | pick, add, delete, duplicate, move |
| `simpan`, `muat`, `unduh` | save, load, download |
| `berkas` | file |
| `semua` | all |
| `is...` | yes or no value |

## Adding a layout

Layouts are data in `layout.js`. Layouts are added in `kelompok(id, [...])` calls (a category can have more than one), and each entry is:

```js
[name, numberOfColumns, zones, background, tags, untuk]
```

`background` is optional and defaults to `'terang'`. The other values are `'netral'`, `'gelap'`, `'variasi'` and `'aksen'`. `tags` is an optional list of short English words for search.

`untuk` is an optional list of the size families a layout was drawn for: `'story'`, `'landscape'` (presentation) or `'portrait'` (feed and square). `cocokUkuran` uses it to decide which layouts the gallery shows for a slide size. Without it, a layout counts as drawn for portrait slides and shows on the other sizes too, except where `TIDAK_MUAT` in `layout.js` lists it.

Many tags are found automatically from what a layout holds (`tagTurunan`) or from its category (`TAG_KELOMPOK`), so only add the ones that cannot be guessed. The tag buttons under the search box come from `TAG_CEPAT`. A new category needs a name in `KELOMPOK`.

This is a real entry from the `cover` group:

```js
['Title and subtitle', 1, [zona(`${A} ${M} 40% ${M}`, [judul('Neat notes, stuck work')]), zona(`64% ${M} ${B} 34%`, [garis(), teks('besar', 'Why meeting decisions rarely turn into action.')], { tegak: 'akhir' })]],
```

- It has two zones. The first argument of `zona` is a CSS `inset`: top, right, bottom, left.
- `A` and `B` are the top and bottom margins, and `M` is the side margin. Use them at the slide edges so the margins from Setup apply.
- The second argument is the list of blocks, built with helpers such as `judul`, `paragraf`, `teks`, `foto`, `daftar`, `grafik`, `tabel`, `linimasa`, `kalender`, `balon`, `icon`, `garis` and `kolom`.
- The third argument holds zone options, such as `tegak: 'akhir'` to start from the bottom, or `latar` for a zone color.

Rules that `node tests/tes.js` checks:

- The id is made from the group and name (`cover-title-and-subtitle`) and must be unique.
- At most 3 columns.
- Text roles and icon names must exist. Only the `raksasa` (giant) role may set its own `px`.
- Outside the `dasar` (Basic) group, a layout must differ in shape. Changing only alignment, sample text or color is not a new layout.
- Changing to any layout must not lose content.
- The total number of layouts is asserted. Update that number in `tests/tes.js`, and the counts and badge in `README.md`.

If the logo would cover a photo, add an entry to `LOGO_LAYOUT`.

Then open the app, try the layout in every slide size it is meant for, with long text and with a logo, and export a PNG.

## Adding an element type

An element has to be known in a few places. Search for `linimasa` to see a full example:

- `WIDGET` in `keadaan.js` puts it in the **Add** tab.
- `GAMBAR_JENIS` draws it. It starts in `slide.js`, and `elemen.js` adds tables, timelines and calendars. Without an entry, `periksaFile` rejects files that use it.
- `isElemenSah` in `elemen.js` checks the data of those three in opened files.
- `panel-elemen.js` edits their data, and `panel.js` holds the element names and icons.
- `prompt.js` lets an AI answer use it, with every value checked.
- Add tests in `tests/tes.js`.

## Adding a style

1. In the app, open **Setup**, then the menu next to the brand, and choose **Edit**.
2. Open the menu next to the brand and choose **Export style**.
3. Put the file in `styles/` as `name.design.md`.
4. Import it again to check that it looks the same.

The app does not list the `styles/` folder. People import the file themselves. A style can contain logo images, so only share logos you have the right to share, and remove personal brand assets you do not want public. Fonts are not included in the file.

## Pull requests

- Keep each pull request to one change.
- Run `node tests/tes.js`.
- Say what changed and why.
- Add a screenshot or exported PNG for visible changes.
- Say which browser and operating system you tried.
- Name the source and license of any asset you add.

Contributions are released under the [MIT License](LICENSE).
