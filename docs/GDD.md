# Language Gacha — Game Design Document

## Konsep
Game web belajar bahasa asing: RPG + gacha. Bahasa pertama yang dibuat adalah bahasa Jerman, tapi arsitekturnya harus siap untuk bahasa lain.

Tujuan player adalah mengoleksi semua kartu karakter. Karakter adalah makhluk orisinal gabungan 2–3 konsep (contoh: tubuh jagung + kepala komputer + bentuk jaguar). Nama karakter berupa kata majemuk dalam bahasa yang dipelajari (contoh untuk Jerman: Maiskatze), dan kartunya menampilkan kata pembentuknya lengkap dengan artikel (der Mais + die Katze).

Mata uang gacha didapat dengan menyelesaikan stage/dungeon, yang isinya pelajaran bahasa. Target game tamat sekitar 6 bulan kalau dimainkan ±20 menit/hari.

## Koleksi (versi penuh, per bahasa)
- 60 karakter: 36 common, 18 rare, 6 legendary. Plus 20 skin.
- Kartu duplikat jadi "Funken" (shard), dipakai untuk beli skin atau karakter yang belum punya.

## Mata uang & gacha
- Münze: dari stage/dungeon A1–A2 → Banner A (common 80%, rare 20%)
- Sterne: dari stage/dungeon B1–B2 → Banner B (common 50%, rare 38%, legendary 12%, legendary dijamin keluar paling lambat di tarikan ke-15)
- 1 tarikan = 100. Selama karakter di satu rarity belum lengkap, tarikan selalu memberi karakter yang belum dimiliki.
- Reward: clear pertama stage 30, ulang stage 5, boss chapter 100, daily dungeon 20 (maksimal 1x/hari). Bonus awal 300 Münze untuk tutorial.
- Nama mata uang boleh berbeda per bahasa (diatur di file materi bahasa tersebut).

## Pacing (versi penuh)
| Level | Hari | Stage | Tarikan |
|---|---|---|---|
| A1 | 1–50 | 40 | ±30 |
| A2 | 51–100 | 40 | ±20 |
| B1 | 101–145 | 40 | ±25 |
| B2 | 146–180 | 40 | ±25 |

- Satu chapter = 5 stage + 1 boss (lulus kalau benar ≥80%).
- Daily dungeon: soal acak dari materi yang sudah dipelajari, pakai spaced repetition.

## Kesulitan (materi Jerman)
- A1: pilihan ganda, der/die/das, angka, sein/haben. 8 soal, 3 nyawa.
- A2: Perfekt, Dativ, modal verb. Isi titik-titik, susun kata, listening. 10 soal.
- B1: weil/dass/obwohl, Präteritum, Konjunktiv II. Mengetik jawaban, teks bacaan pendek. 12 soal.
- B2: Passiv, Konjunktiv I, nominalisasi. Terjemahan, cari kesalahan, bacaan panjang. 12–15 soal.

Bahasa lain nanti punya daftar materinya sendiri dengan struktur level yang sama.

## UI
- Ikuti gambar referensi: flat vector, peta pulau isometrik dengan node stage, top bar (avatar, nama, mata uang), ikon karakter di sisi layar, bottom nav, tombol CTA oranye besar, laut biru dan daratan hijau pastel.
- Semua UI dibuat dengan kode (HTML/CSS/SVG), bukan gambar.
- Layout portrait, mobile-first, lebar 360–430px.
- Bahasa antarmuka: Indonesia.

## Teknis
- Hasil akhir satu file `index.html` di root repo. Semua aset (gambar, font) ditanam di dalamnya, tanpa CDN saat game berjalan.
- Kode sumber di `src/`, plus build script yang menghasilkan `index.html`. Hasil build di-commit.
- Vanilla JS, tanpa framework.
- Arsitektur multi-bahasa: semua materi pelajaran, daftar karakter, dan nama mata uang disimpan per bahasa di `src/content/<kode-bahasa>/` (mulai dengan `de`). Kode game tidak boleh berisi materi bahasa secara langsung. Mata uang, koleksi, dan progres disimpan per bahasa. Ada layar pilih bahasa (untuk sekarang hanya Jerman yang aktif).
- Font Fredoka (lisensi OFL), ditanam sebagai base64.
- Audio pelafalan pakai Web Speech API dengan kode bahasa dari file materi (`de-DE` untuk Jerman). Efek suara dibuat dengan WebAudio.
- Save di localStorage, plus fitur export/import kode save.
- Menu debug tersembunyi untuk menambah mata uang dan reset progres.

## Ilustrasi kartu (revisi v0.2)
- Semua rarity punya latar lingkungan sendiri. Latar TIDAK dihapus.
- Common dan rare: gambar 4:3, tampil di jendela gambar pada bingkai kartu.
- Legendary: gambar 2:3, full art (nama di atas gambar).
- Ikon kecil (koleksi, avatar, sisi peta) diambil dari crop gambar penuh. Titik crop per karakter di `characters.json` → `"icon": {"x": 50, "y": 52, "s": 55}` (persen: pusat x, pusat y, lebar kotak terhadap lebar gambar). Bisa dikoreksi lewat Debug → "Edit crop ikon".

## Pipeline aset
- Gambar dibuat di luar dan di-upload ke `assets/raw/<kode-bahasa>/`.
- Aturan nama: huruf kecil semua, ä/ö/ü → ae/oe/ue, ß → ss, tanpa spasi.
  - Karakter: `c01-teekroete.png` (common), `r08-ampelchamaeleon.png` (rare), `l01-wolpertinger.png` (legendary)
  - Skin: `c01-teekroete-skin1.png`
  - Peta: `maps/a1-1.jpg`
- `tools/process_assets.py`: memotong tengah ke rasio (4:3 → 640×480, 2:3 → 512×768), peta ke lebar 768, WebP kualitas 80, menulis `dims.json`. `tools/build.mjs` menanamnya ke `index.html`.
- Skin: gambar terpisah, atau variasi warna lewat filter (`"filter"` di data skin) bila gambar belum ada.

## Peta
- Tiap chapter punya gambar pulau (`maps/<id-chapter>.jpg`) sebagai latar. Node stage, label, dan avatar ditempatkan di atasnya dengan koordinat persen di `lessons.json` → `chapter.map.nodes` (urutan: stage 1–5, lalu boss).
- Debug → "Edit node peta": geser node dengan jari, lalu salin koordinat.
- Selama gambar belum ada, dipakai peta SVG sementara.

## Layar soal (revisi v0.2)
- Urutan rapat dari atas ke bawah: ilustrasi → pertanyaan → kata/kalimat → opsi.
- Tombol speaker di bagian berbahasa target pada pertanyaan dan di setiap opsi berbahasa target. Autoplay pelafalan bisa dimatikan di Menu.
- Feedback menampilkan jawaban benar, artinya, dan tombol speaker.
- Ilustrasi: SVG buatan kode (outline tebal, cel shading sederhana) dari library komponen. Tiap kosakata/soal di file materi punya field `"illustration"`.
  - Format: `"sky=morning; clock h=7; person pose=wave; person pose=wave flip"`
  - `sky`: morning, day, evening, night, indoor, none
  - Komponen: `person` (pose=stand|wave|handshake|point-self|point|think|give|receive|shrug, mood=happy|neutral|sad|surprised|sleepy, flip, kid, tie, hs=short|long|bun, shirt=#hex, hair=#hex, tag=teks, bubble=teks), `handshake` (tie), `clock` (h, m), `house`, `bed`, `gift`, `flag` (colors=#a,#b,#c), `globe`, `heart`, `swatch` (color), `count` (n, obj), `noun` (obj=table|chair|dog|apple|cat|lamp|door|flower|book|car|bread|banana|grass|cloud), `sign` (text), `bubble` (text).
  - Soal yang menampilkan kata target dan meminta arti (atau listening) memakai ilustrasi netral supaya jawaban tidak bocor.

## Scope prototipe (bahasa Jerman)
- Peta dengan chapter A1-1:
  - Stage 1: salam (Hallo, Tschüss, Guten Morgen)
  - Stage 2: perkenalan (ich heiße, ich bin, ich komme aus)
  - Stage 3: angka 0–12
  - Stage 4: der/die/das, 15 kata benda dasar
  - Stage 5: warna
  - Boss: campuran semua stage
- Daily dungeon versi sederhana
- Banner A dengan 10 karakter (7 common, 3 rare), sementara pakai placeholder
- Halaman koleksi dan detail kartu
- Save + export/import

## Catatan implementasi prototipe
- Debug menu: ketuk avatar di top bar 5x berturut-turut.
- Funken dari duplikat: common 10, rare 25, legendary 60. Harga beli dengan Funken: common 60, rare 150, legendary 400, skin 50.
- Boss tidak memakai nyawa; lulus jika ≥80% benar. Ulang boss memberi 5.
- Spaced repetition: sistem kotak Leitner per item kosakata (interval 0, 1, 2, 4, 7, 14 hari).
