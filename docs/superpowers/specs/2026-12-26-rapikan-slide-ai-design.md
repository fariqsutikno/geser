# Rapikan slide dengan AI (rancangan pendek)

## Maksud
Slide sudah ada teksnya, tapi susunannya belum enak dibaca. AI luar memberi saran hirarki dan layout, lalu Geser memasangnya.

## Alur
1. Buka slide, tekan **Rapikan dengan AI**.
2. **Copy prompt**, tempel di chat AI mana pun. Screenshot slide boleh dilampirkan.
3. Tempel balik jawabannya. Muncul **saran** dari AI (apa yang diubah dan kenapa) dan **preview**.
4. Tekan pakai, slide berganti susunan. Bisa di-undo.

## Isi prompt
- Teks slide sekarang, berurutan, beserta jenisnya (teks, list, ikon, dan seterusnya).
- Aturan format layout Geser (dipakai ulang dari Create with AI).
- Aturan hirarki: AI menentukan dulu jenis slide-nya (hook, klaim dan penjelasan, masalah dan solusi, langkah, daftar setara, perbandingan, definisi, angka, kutipan, ajakan), lalu memberi tiap teks tingkat 1 sampai 3. Yang jadi tingkat 1 mengikuti jenisnya; yang setingkat tampil setara.

## Aturan
- Kata-kata tidak boleh diubah, ditambah, atau dihapus. AI boleh memecah teks, memberi bold, dan menyorot. Geser memeriksa ini dan menolak jawaban yang mengubah teks.
- AI boleh menambah ikon, garis, kotak, dan jarak.
- Foto yang sudah ada tetap terbawa.
- Tidak ada AI di dalam app dan tidak ada data yang dikirim oleh Geser.
- Satu slide sekali jalan.

## Pendekatan
1. **AI menyusun layout bebas (dipilih).** Paling fleksibel, kadang jawabannya ditolak dan harus diulang.
2. AI memilih dari layout yang sudah ada. Hampir selalu rapi, variasinya terbatas. Tidak dipilih.

## Bukan tujuan
Merapikan seluruh karosel sekaligus, menulis ulang teks, dan sambungan API AI.

## Diserahkan ke pembuat
Letak tombol, bentuk tampilan saran, dan cara membandingkan teks (abaikan spasi, baris baru, dan tanda bold).
