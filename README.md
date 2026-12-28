<div align="center">

<img src="assets/ikon.svg" width="72" height="72" alt="Geser icon">

# Geser

**Make Instagram carousels, stories and presentation slides on your own computer, then export them as PNG.**

Supports Arabic text, with automatic right to left. The interface is in English or Indonesian.

No account, no upload, no packages to install. *Geser* is Indonesian for "swipe".

[![License: MIT](https://img.shields.io/badge/license-MIT-0A8F63)](LICENSE)
![Dependencies: none](https://img.shields.io/badge/dependencies-none-0A8F63)
![Python 3](https://img.shields.io/badge/python-3-12372A)
![306 layouts](https://img.shields.io/badge/layouts-306-12372A)

[Cara pakai](#cara-pakai-bahasa-indonesia) · [Quick start](#quick-start) · [Install](#install-it-and-use-it-offline) · [Features](#features) · [First carousel](#make-your-first-carousel) · [Create with AI](#create-a-layout-with-ai) · [How it works](#how-it-works) · [Changelog](#changelog) · [Contributing](#contributing)

<img src="docs/images/hero.webp" alt="Five finished slides side by side: a photo cover, an article in color bands, a comparison table, a month calendar and a story countdown">

<img src="docs/images/demo.gif" width="720" alt="Walkthrough: pick a layout, write the text, switch layouts and brand styles, add a logo, tidy all slides with AI, then export as PNG">

</div>

## Cara pakai (Bahasa Indonesia)

Geser dipakai untuk membuat carousel, story, dan slide di komputer sendiri. Tampilannya berbahasa Inggris; untuk bahasa Indonesia, buka menu kiri atas lalu pilih **Language > Indonesia**.

### Cara 1: buka di web (paling gampang)

1. Buka **[fariqsutikno.github.io/geser](https://fariqsutikno.github.io/geser/)** di Chrome atau Brave. Tidak perlu download atau install Python.
2. Mau seperti aplikasi? Klik ikon **Install** di address bar.

Setelah pernah dibuka sekali, Geser bisa dipakai tanpa internet.

### Cara 2: jalankan di komputer sendiri

Butuh Python 3 dan browser Chrome, Chromium, atau Brave. Sudah dites di Linux; di Windows dan macOS belum.

1. Di halaman GitHub ini klik **Code > Download ZIP**, lalu ekstrak.
2. Buka terminal di folder hasil ekstrak, jalankan `python3 run.py` (Windows: `py run.py`).

### Membuat desain

1. Klik **Setup** untuk memilih ukuran dan brand (warna, font).
2. Pilih layout di **Layouts**, klik teksnya, lalu ganti dengan tulisanmu.
3. **+ Add slide** untuk menambah slide, **Preview** untuk melihat, **Export** untuk jadi gambar PNG.

Di HP, panel terbuka sebagai laci dari bawah, dan slide pindah ke atasnya supaya setiap perubahan langsung terlihat.

**Mendukung teks Arab:** arah kanan-ke-kiri otomatis, dengan font Arab sendiri. [Detail di bawah](#arabic-text-and-right-to-left).

### Menyimpan: seperti Word, bukan seperti Google Docs atau Canva

Geser tidak menyimpan ke cloud atau akun. Supaya pekerjaanmu aman, simpan sebagai file: tekan **Ctrl+S** (atau menu kiri atas > **Save as .geser**). Simpan lagi setiap selesai mengubah. Untuk membukanya, pilih **Open .geser file**.

Geser memang menyimpan draf sementara di browser, tetapi draf itu hilang kalau data situs dihapus dan tidak bisa dibuka dari browser atau komputer lain. Anggap file `.geser` sebagai simpanan yang sebenarnya.

## Why Geser

- **Private.** Your text, photos and fonts stay on your computer. Geser sends nothing.
- **Works offline.** After you download it, or after your first visit to a hosted copy, it needs no internet. Only **Create with AI** uses an outside service.
- **No account, no build.** Plain HTML, CSS and JavaScript, served by a small Python script or any static host.
- **Layouts you can change.** A layout is a start, not a locked template. Move, add, hide and restyle anything.
- **Set up your brand once.** Colors, fonts, logos and margins apply to every slide.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/editor-dark.webp">
  <img src="docs/images/editor-light.webp" alt="The Geser editor: layouts on the left, a photo cover with a selected title in the middle, text settings on the right and the slide strip below">
</picture>

## Features

### 306 layouts, with search

<img src="docs/images/layouts.webp" alt="Eight layouts: a giant word cover, an icon list, an article with side notes, a feature table, a timeline, a month calendar, a bar chart and a large quote">

- Search by name, category or tag, then narrow by type, number of columns, or with and without images.
- The gallery shows the layouts that suit your slide size, and **Empty** comes first. Switch **Made for** to **All sizes** to see the rest.
- Changing the layout keeps your content. What does not fit is kept aside, not deleted.
- Star your favorites, or save your own slide as a layout.

<details>
<summary>All 21 categories</summary>

| Category | Layouts | Category | Layouts |
|---|---:|---|---:|
| Basic | 28 | Numbers | 8 |
| Cover | 30 | Charts | 6 |
| Plain text | 10 | Quotes & reviews | 10 |
| Title + text | 15 | Images | 16 |
| Editorial | 10 | Selling | 13 |
| Infographic | 14 | Events | 12 |
| Steps | 18 | Profile | 4 |
| Lists | 12 | Call to action | 16 |
| Compare | 20 | Blank | 3 |
| Q&A | 5 | Story | 20 |
| Presentation | 30 | Arabic & dalil | 6 |
| **Total** | **306** | | |

</details>

### An editor with layers

- **Layouts**, **Add** and **Layers** on the left, settings for what you selected on the right.
- Drag elements to reorder them or put them in columns. Areas have their own size, position, color, corners and order.
- Set width and height in px, one corner radius or four, and letter spacing for the brand, a slide or one element (the closest one wins).
- Extras such as boxes, borders, bubble tails, photo effects and background gradients stay out of the way until you add them with a plus.
- Rotate an element or area, and flip a whole layout sideways or upside down without mirroring words or photos.
- Undo, redo, and reset buttons that go back to what the layout set.
- Light, dark or system theme.
- English or Indonesian: top left menu > **Language**. English is the default. Menus, buttons, messages and layout names change; sample text in layouts and AI prompts stay in English. Switching reloads the page, which clears the undo history.
- On a phone, panels open as drawers above a tab bar, and the slide moves into the room above the drawer so you see each change.

**Elements:** title, body, label, image, icon (Lucide), number, list, 2 or 3 columns, chart (bars, horizontal bars, line, donut), table, timeline, calendar (month or week), speech bubble, button, line, space and logo.

### One design, any brand

<img src="docs/images/brands.webp" alt="The same sign-up slide in three brands: black and white with green, warm cream with a serif font, and deep violet with monospace labels">

- A brand holds five colors, fonts for title, body and label, letter spacing, logos and a title size. The other text sizes follow from it by the golden ratio.
- Keep several brands and switch between them. Upload your own TTF, OTF, WOFF or WOFF2 fonts.
- Share a brand as a [DESIGN.md](#brands-and-designmd) file.

### Photo effects

<img src="docs/images/photo-effects.webp" alt="One photo cover with eight effects: none, dark bottom, two crossed corner shades, accent tint, blur and dim, black and white, and dark edges">

- Add an effect to a photo with the plus next to **Photo effect**.
- Presets for shades, tints, blur and black and white.
- Adjust shade direction, color, strength and reach, plus blur and brightness.
- Apply one photo's effect to every photo in the design.

### Preview like a swipe

<img src="docs/images/preview-swipe.webp" width="320" alt="Animation of the preview dialog stepping through six slides">

- One slide in view, one step per swipe, arrow key or dot.
- Sample text and empty elements are left out, as in the export.

### Arabic text and right to left

- Six layouts in **Arabic & dalil**: quote, dalil with translation, sentence commentary, vocabulary table, full Arabic and lessons from a dalil.
- Text that starts with an Arabic letter reads right to left on its own. Arabic letters use the Arabic font, Latin letters keep the brand font.
- **Setup > Reading direction** mirrors the slide number, logo, lists and tables for a whole carousel.
- A brand has its own **Arabic title** and **Arabic body** fonts. [Amiri](https://github.com/aliftype/amiri) is built in.
- DESIGN.md styles do not carry the Arabic font choice yet. `.geser` files do.
- Text sizes follow the same scale as Latin text.
- Check any Quran, hadith or explanation before you share it, including the sample text in these layouts.

## Quick start

**In the browser:** open [fariqsutikno.github.io/geser](https://fariqsutikno.github.io/geser/). To run it on your own computer instead, read on.

**You need** Python 3 and a recent Chromium-based browser (Chrome, Chromium, Brave and similar).

```bash
git clone https://github.com/fariqsutikno/geser.git
cd geser
python3 run.py
```

Or choose **Code > Download ZIP** on the repository page, unzip it, and run `python3 run.py` inside the folder.

This starts a server at `http://localhost:4180` that only your computer can reach, then opens Geser.

| System | Command | Status |
|---|---|---|
| Linux | `python3 run.py` | Tested |
| macOS | `python3 run.py` | Not tested |
| Windows | `py run.py` or `python run.py` | Not tested |

If `brave-browser`, `google-chrome` or `chromium` is on your PATH, Geser opens in its own window. Otherwise it opens in your default browser. If that browser is not Chromium-based, open the address in one that is.

> [!IMPORTANT]
> Only Chromium-based browsers are tested. Geser runs in one tab at a time and has no cloud sync.

### Stop the server

The server keeps running after you close the window.

```bash
# Linux and macOS
pkill -f "run.py server"
```

```powershell
# Windows PowerShell (not tested)
Stop-Process -Id (Get-NetTCPConnection -LocalPort 4180 -State Listen).OwningProcess
```

To keep it in your terminal instead, run `python3 run.py server`, open the address yourself, and press Ctrl+C when you are done.

<details>
<summary>Optional: add Geser to the Linux application menu</summary>

Save this as `~/.local/share/applications/geser.desktop` and replace `/path/to/geser` with your folder.

```ini
[Desktop Entry]
Type=Application
Name=Geser
Comment=Instagram carousel maker
Exec=python3 "/path/to/geser/run.py"
Icon=/path/to/geser/assets/ikon.svg
Terminal=false
Categories=Graphics;
```

</details>

## Install it and use it offline

Open [fariqsutikno.github.io/geser](https://fariqsutikno.github.io/geser/) in Chrome or a similar browser, then choose **Install** in the address bar to get Geser in its own window.

After one visit it opens without internet, and it loads the newest version whenever you are online.

To host your own copy with GitHub Pages: open **Settings > Pages** in your repository, choose **Deploy from a branch**, then `main` and `/ (root)`. Any other HTTPS static host works too.

## Make your first carousel

1. Open **Setup**. Choose a brand and a slide size: Feed 4:5 (1080×1350) or 3:4 (1080×1440), Square 1:1 (1080×1080), Story 9:16 (1080×1920), or Presentation 16:9 (1920×1080) or 4:3 (1440×1080). To change colors and fonts, open the menu next to the brand and choose **Edit**. Press **Save**.
2. In **Layouts**, pick a layout for the first slide.
3. Click an element, on the slide or in **Layers**, and type or add a photo in the right panel. Tab moves to the next text.
4. Press **+ Add slide** and pick the next layout. If the slide already has content, a new layout is first shown as a trial: replace the slide, add it as a new slide, or cancel.
5. Press **Preview** to swipe through.
6. Press **Export**.

The slide menu in the strip duplicates, hides, moves, flips and deletes slides. A hidden slide stays editable but is left out of the preview, the export of all slides and the page numbering. **My designs** in the top left menu lists your other carousels.

## Text-heavy and infographic slides

Click a tag under the search box, or type it: `dense`, `infographic`, `editorial`, `table`, `timeline`, `calendar`, `chart`.

| You want to show | Start with | Elements to use |
|---|---|---|
| An article or explanation | Editorial | Title, body, label, line |
| Numbers with notes | Infographic, Numbers | Number, list, columns |
| Who has what | tag `table` | Table: ruled, boxed or zebra, highlight a row or column |
| A process or history | tag `timeline` | Timeline: vertical or horizontal, mark done and current |
| Dates | tag `calendar` | Calendar: month or week, with labelled days |
| Data | Charts | Chart |

Tips:

- Select words to make them bold, highlight them or color them.
- Content that does not fit its area is shrunk. Turn **Auto-fit** off on a slide to keep sizes as they are.
- A warning appears when text no longer fits. Shorten it or try another layout.
- One title bigger than everything else reads better than five things of equal size.

## Create a layout with AI

Geser has no AI inside. It writes a prompt for you, and you take it to whatever AI chat you like.

<img src="docs/images/create-with-ai.webp" width="560" alt="The Create a layout with AI dialog: a request, the copy prompt button, a pasted answer, and a preview of the new layout with its name and tags">

1. In **Layouts**, press **Create with AI**.
2. Describe the slide. For example: *Three morning checks with an icon each, and a button at the bottom.* Optionally choose how many text blocks and how dense.
3. Press **Copy prompt** and paste it into your AI chat. If you have a picture of a layout you like, attach it there too.
4. Paste the whole answer back into Geser.
5. Check the preview, set a name and tags, and press **Add**. The layout appears under **Mine**.

Geser checks every value in the answer and says what is wrong if it refuses it. Ask the AI to fix that and paste again.

## Brands and DESIGN.md

One [DESIGN.md](https://github.com/google-labs-code/design.md) file holds a brand: colors, fonts, text sizes, logos, margins, and the logo, slide number, series and handle settings. A trimmed example:

```yaml
---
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
geser:
  logo: name
  logoPosition: bottom-left
  slideNumber: full
  slideNumberPosition: top-left
---
```

- **Import:** Setup > Import style
- **Export:** the menu next to a brand > **Export style**
- **Create with AI:** Setup > **Create a style with AI** works like the layout dialog and adds a new brand.

DESIGN.md files from other tools also import: Geser reads their hex colors and font names and uses its defaults for the rest. Font files are not stored in a style, so share them separately. [`styles/default.design.md`](styles/default.design.md) is a full example.

## Logo, slide number, series and handle

A new design has none of these. In **Setup**, under **On every slide**, add the ones you want: **Logo**, **Slide number**, **Category or series** (for example, Career stories) and **Handle** (`@yourname`, with an optional small line above).

Each has a position, a size and a setting for which slides show it. Series and handle also have a style (plain, small box or mono label), and the slide number can read `01 / 09`, `1` or show a progress bar. A single slide can override this.

## Keyboard shortcuts

On macOS, use Cmd in place of Ctrl.

| Keys | Action |
|---|---|
| Ctrl+Z | Undo |
| Ctrl+Shift+Z or Ctrl+Y | Redo |
| Ctrl+S | Save as a .geser file |
| Ctrl+D | Duplicate the selected element |
| Delete | Delete the selected element or area |
| Esc | Cancel a trial, or step out: element, area, nothing |
| Left, Right | Previous or next slide |
| Ctrl+B, Ctrl+I, Ctrl+U | Bold, italic, underline while typing |

## Export

**Export** saves this slide as a PNG, or all slides that have a layout as PNGs in a ZIP, at the full slide size. Presentation slides export as PNG images too: there is no PDF export or slideshow mode. Files go to your Downloads folder. Sample text is never exported, and Geser warns you first if elements are still empty.

## Your work, backups and privacy

Designs save automatically in your browser's storage (IndexedDB) on this computer, not in the Geser folder. They belong to one browser profile and one address, such as `http://localhost:4180` or your hosted copy. Another browser, profile or address shows an empty Geser. To move a design, save it as a `.geser` file and open it there.

> [!WARNING]
> Clearing site data for that address deletes your work. Updating or moving the Geser folder does not.

**Back up** with the top left menu > **Save as .geser**. The file has the design, its brand, and the photos, logos and fonts it uses. It does not have your other designs, saved layouts, favorites or margin presets. Open it with **Open .geser file**.

**Privacy.** Nothing leaves your computer through Geser. It has no analytics and loads no outside files. The local server listens on your computer only. With a hosted copy, your browser downloads the app from that host, and your designs stay in your browser. If you use **Create with AI**, you send the copied prompt, and anything you attach, to that AI service yourself.

### Tidy a slide you already wrote

In **Layers**, press **Tidy with AI**, then choose **This slide** or **All slides** at the top. Copy the prompt into any AI chat, paste the answer back, read its advice and check the preview. Your words must come back unchanged, or the answer is refused. **All slides** covers every slide with text in one prompt. A slide that fails a check stays as it was, and one Undo brings everything back.

## How it works

```mermaid
flowchart LR
  L["Layout data<br>layout.js"] --> S["Your slide<br>keadaan.js"]
  B["Brand<br>DESIGN.md"] --> D
  S --> D["gambarSlide<br>slide.js"]
  D --> V["Screen"]
  D --> E["PNG export<br>ekspor.js"]
  S <--> I["Browser storage<br>simpan.js"]
```

1. A layout is a list of areas on the slide, each holding elements.
2. Picking one copies those areas into the slide and moves your content into them.
3. `gambarSlide` builds ordinary HTML at the slide's full size and scales it for the screen.
4. Export builds the same HTML with images, fonts and CSS embedded, wraps it in an SVG `foreignObject`, draws it on a canvas and saves a PNG.

`run.py` serves the folder and `index.html` loads the scripts in `js/` in order. There is no build step.

Scripts are in `js/` and styles in `css/`.

| File | What it owns |
|---|---|
| `run.py` | Local server and window |
| `sw.js`, `manifest.json` | Offline copy and installing |
| `layout.js` | Slide sizes, text roles, default brand, layouts, categories and tags |
| `teks.js` | Rich text |
| `slide.js` | Drawing one slide, fonts, photo effects, logo and markers |
| `grafik.js` | Charts |
| `elemen.js` | Tables, timelines and calendars |
| `simpan.js` | Browser storage, photos, fonts, .geser files |
| `designmd.js` | Reading and writing DESIGN.md |
| `prompt.js` | AI prompts, and checking the answers |
| `ekspor.js`, `zip.js` | PNG export and ZIP writer |
| `keadaan.js` | App state, undo, edits to slides |
| `panel.js`, `panel-elemen.js`, `panel-ai.js` | Side panels, Setup and the AI dialogs |
| `editor.js` | Stage, layers, slide strip, menus, shortcuts, startup |
| `css/slide.css`, `css/editor.css` | Look of slides and of the editor |
| `icon.js` | Lucide icons |
| `tests/tes.js` | Tests |

## Make it your own

- **Layouts:** save a slide in the app, or add one to `layout.js` ([how](CONTRIBUTING.md#adding-a-layout)).
- **Styles:** export your brand as a `.design.md` file ([how](CONTRIBUTING.md#adding-a-style)).

## Tests

```bash
node tests/tes.js
```

It needs Node.js 19 or newer and prints `All tests passed.` when everything is fine. You do not need Node.js to use Geser.

## Troubleshooting and FAQ

<details>
<summary>Port 4180 is already in use</summary>

If another program is on that port, `run.py` thinks Geser is running and opens whatever is there. Stop the other program. You can also change `PORT` in `run.py`, but designs are tied to the address, so save .geser backups first.

</details>

<details>
<summary>"Geser is already open in another tab."</summary>

Only one tab can use the storage at a time, so two tabs do not overwrite each other. Close the other one, or choose **Use it here**.

</details>

<details>
<summary>My designs are gone</summary>

Check that you use the same browser, profile and address as before. `localhost` and `127.0.0.1` count as different addresses.

</details>

<details>
<summary>An uploaded font looks wrong or has no bold</summary>

Geser guesses family, weight and italic from the file name, such as `Name-Bold.ttf` or `Name-Italic.ttf`. Keep names like that and upload each weight you need, then pick the font under the brand's **Edit**.

</details>

<details>
<summary>An imported style uses another font than I expected</summary>

Style files do not contain fonts. Upload the font, then pick it.

</details>

<details>
<summary>Text is hard to read on my photo</summary>

A photo effect shades the photo but does not change the color of your text. Pick a slide color that suits the shade (Dark for a dark shade), or choose another effect.

</details>

<details>
<summary>Can I use it on a phone?</summary>

Yes, through the [hosted copy](https://fariqsutikno.github.io/geser/). The server from `run.py` only accepts connections from the same computer. The phone view has mostly been checked at phone size on a computer, so reports from real devices help.

</details>

## Changelog

The version number is at the bottom of the top left menu.

### 0.4.0 (2026-12-28)

**New**

- Indonesian interface, next to English.
- **Tidy with AI** for one slide or all slides.
- Hide and show slides.
- Phone layout: tab bar with drawers, and AI dialogs step by step.
- Rich text in lists, and marker alignment.
- Column width control, an **Auto-fit** switch for each slide, and an icon size slider.

**Improved**

- On a phone, the slide stays in view above an open drawer.
- Layout filters fold into one button beside the search, and previews fill their columns.
- **Save slide** is now **Save layout**, the slide menu is grouped, and the light theme is warmer.

**Fixed**

- On a phone, the icon picker and other dialogs no longer run off the screen.
- On a phone, Setup opens with one header and its drawer closes fully.
- Line breaks at the end of a text no longer count as paragraphs.

### 0.3.0 (2026-12-26)

- Works offline after one visit, and installs as an app from any static host.

### 0.2.0 (2026-12-26)

- Arabic text, right-to-left slides and six dalil layouts.

### 0.1.0 (2026-12-26)

- First release.

## Contributing

Layouts, styles, bug reports and code are welcome. Some good places to start:

- Try Geser on macOS or Windows and report what happens.
- Try Firefox or Safari and list what breaks.
- Add a layout to a small category, such as Profile or Q&A.
- Share a style file.
- Use it with only a keyboard or a screen reader and report where you get stuck.

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and conventions.

## License and credits

- Code: [MIT License](LICENSE)
- Google Sans: [SIL Open Font License](fonts/OFL.txt)
- Amiri: [SIL Open Font License](fonts/OFL-Amiri.txt), from [aliftype/amiri](https://github.com/aliftype/amiri)
- Icons: [Lucide](https://lucide.dev), ISC License, included in `icon.js`
- Style format: [DESIGN.md](https://github.com/google-labs-code/design.md)
