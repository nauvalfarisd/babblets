# Babblets — Game Design Document

Nama game: **Babblets**. Dipakai di judul halaman, layar awal, dan belakang kartu.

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

## Kartu (revisi v0.3)
Desain final: `docs/kartu-referensi.html` (CSS dan struktur ditiru, gambar dan teks diisi dari data karakter).
- Common: bingkai mint tebal dengan outline goyang.
- Rare: bingkai foil emas tipis, gambar 4:3 utuh, garis emas lurus, bintang berkelip.
- Legendary: full art 2:3, hologram mengikuti jari dan kemiringan HP, panel kaca. Punya tab "Legende" bila ada teks legenda.
- Belakang kartu: biru gelap dengan pola siluet, medali bintang emas, nama game di pita.
- Isi depan: nama, kata pembentuk lengkap dengan artikel (der biru, die merah, das hijau) + arti, kalimat contoh + terjemahan, habitat, level, nomor kartu (#001 / 60). Nomor urut global: common 1–34, rare 35–54, legendary 55–60.
- Satu desain belakang untuk semua rarity, supaya rarity tidak ketahuan sebelum dibalik. Saat gacha, rarity diumumkan lewat warna cahaya: hijau (common), emas (rare), pelangi (legendary).
- Implementasi: `src/js/08-card.js` + bagian "Kartu Babblets" di `src/styles.css`. Kartu digambar 340px lalu diskalakan.
- Tanpa ikon speaker. Suara diputar dengan mengetuk nama, kata, kalimat, atau habitat. Ketuk bagian lain kartu untuk membalik.

## Gambar karakter
- Semua gambar punya latar sendiri. Latar tidak dihapus.
- Common dan rare 4:3, legendary 2:3. Diubah ke WebP ±800px (800×600 / 534×800), kualitas 78.
- Ikon kecil (koleksi, avatar, sisi peta) = crop wajah dari gambar penuh. Titik crop di `characters.json` → `"icon": {"x", "y", "s"}` (persen: pusat x, pusat y, lebar kotak terhadap lebar gambar). Koreksi lewat Debug → "Edit crop ikon".

## Aturan habitat
- Setiap karakter punya habitat yang berbeda (tidak boleh dobel dalam satu bahasa).
- Common diselang-seling: dalam ruangan ↔ luar ruangan, kota ↔ alam, dan musim yang berbeda, supaya ilustrasinya tidak berulang.
- Habitat ditulis dalam bahasa target lengkap dengan artikel (contoh: die Küche, der Bahnhof). Legendary boleh memakai habitat khusus (contoh: Legende aus Bayern).

## Karakter Jerman saat ini (Banner A)
| Id | Nama | Kata pembentuk | Habitat |
|---|---|---|---|
| c01 | Teekröte | der Tee + die Kröte | die Küche |
| c02 | Brezelschlange | die Brezel + die Schlange | die Bäckerei |
| c03 | Kaktusigel | der Kaktus + der Igel | der Garten |
| c04 | Sockenmaus | die Socke + die Maus | die Wäscheleine |
| c05 | Lampenmotte | die Lampe + die Motte | der See |
| c06 | Käseschnecke | der Käse + die Schnecke | die Alm |
| c07 | Toasterente | der Toaster + die Ente | der Flohmarkt |
| c08 | Strandkorbrobbe | der Strandkorb + die Robbe | der Strand |
| c09 | Radierhamster | der Radiergummi + der Hamster | die Schule |
| c10 | Kastanienbär | die Kastanie + der Bär | der Park |
| c11 | Stiefelfrosch | der Stiefel + der Frosch | der Bauernhof |
| r08 | Ampelchamäleon | die Ampel + das Chamäleon | die Kreuzung |
| r09 | Kofferkrabbe | der Koffer + die Krabbe | der Bahnhof |
| r10 | Weckereule | der Wecker + die Eule | die Dächer |
| r11 | Heinzelmännchen | das Heinzelmännchen | die Schneiderei |
| l01 | Wolpertinger | der Hase + das Geweih + die Flügel | Legende aus Bayern (hanya lewat debug untuk sekarang) |
| l02 | Lorelei | der Felsen + die Harfe + das Lied | Legende vom Rhein (hanya lewat debug untuk sekarang) |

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
- Banner A: 11 common (c01–c11) + 4 rare (r08–r11). Legendary l01 dan l02 hanya lewat menu debug.
- Halaman koleksi dan detail kartu
- Save + export/import

## Catatan implementasi prototipe
- Debug menu: ketuk avatar di top bar 5x berturut-turut.
- Funken dari duplikat: common 10, rare 25, legendary 60. Harga beli dengan Funken: common 60, rare 150, legendary 400, skin 50.
- Boss tidak memakai nyawa; lulus jika ≥80% benar. Ulang boss memberi 5.
- Spaced repetition: sistem kotak Leitner per item kosakata (interval 0, 1, 2, 4, 7, 14 hari).

## UI (revisi v0.4)
- Semua UI memakai aset gambar dari `assets/ui/` (117 komponen, dipotong dari 10 lembar dengan `tools/crop_ui.py`).
- Panel, tombol, pill, label, jawaban, dan ubin dipasang sebagai 9-slice (CSS border-image), jadi satu aset untuk semua ukuran.
- Teks dan angka selalu ditulis kode di atas aset: Fredoka, cokelat tua #4a2c17. Tombol oranye: teks putih dengan bayangan cokelat.
- Tombol ditekan: turun 3px dan sedikit gelap. Nonaktif: aset *-nonaktif.
- Bottom nav: ikon (tanpa ubinnya) di dalam slot-kosong; tab aktif memakai ubin kuning (kalender-hari-ini).
- Isi hijau bar progres dan pancaran gacha dibuat kode.

## Revisi v0.5
- Ilustrasi soal: figur selalu hewan lucu (beruang, rubah, kucing, ayam, burung hantu), tidak pernah manusia. Kata `person` di materi digambar sebagai hewan; pilih dengan `animal=bear|fox|cat|chicken|owl`, kalau tidak ada dipilih dari warna baju.
- Avatar pemain: ikon karakter pilihan / karakter pertama yang dimiliki, atau kapsul kalau belum punya.
- Layar pembuka (bg-pembuka + logo melayang + tombol Mulai) sebelum pilih bahasa/peta.
- Latar layar: Dungeon, Gacha, Koleksi, Profil memakai bg-* (cover). Peta tetap gambar pulau.
- Tab Profil: bingkai profil, 3 kartu favorit, statistik (kartu, stage, streak harian). Pengaturan dan debug lewat tombol roda gigi di top bar.
- Mode tes (gacha gratis) default mati, hanya dari menu debug.
- Koleksi: gambar penuh (cover) di jendela kartu; kartu terkunci tampil gelap abu-abu.

## Revisi v0.6
- Aturan aset UI: aset yang mengandung lingkaran atau bentuk tetap (lencana profil, pill mata uang, tombol bulat, showcase) tidak boleh di-stretch atau 9-slice ke rasio lain; rasio dikunci sesuai gambar asli. 9-slice hanya untuk panel dan tombol polos. Tombol/label berbentuk pil memakai tinggi asli dan satu baris, supaya ujungnya tetap setengah lingkaran. `tools/check.mjs` gagal kalau rasio kotak vs gambar meleset >10% atau kotak 9-slice lebih kecil dari slice-nya.
- Mini-card 3:4 (showcase profil, banner gacha, koleksi): bingkai common mint tebal, rare emas tipis, legendary hologram; ilustrasi penuh object-fit cover dengan fokus di titik `icon`; nama di pita bawah.
- Ketuk avatar di top bar sekali → Profil; 5 kali → debug.

## Revisi v0.7
- Kartu yang belum dimiliki tidak pernah menampilkan gambar karakter (juga tidak versi blur/siluet): bingkai sesuai rarity + slot polos (aset kartu-terkunci) + "???".
- Koleksi diurutkan common → rare → legendary, lalu nomor kartu.
- Peta tanpa ikon karakter di sisi kiri/kanan.
