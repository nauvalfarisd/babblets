# CLAUDE.md — Babblets

Spesifikasi lengkap: `docs/GDD.md`. Baca sebelum mengubah apa pun.

## Aturan kerja
- User hanya bisa akses dari HP dan mengetes lewat GitHub Pages: https://nauvalfarisd.github.io/babblets/
- Claude menulis semua kode. Tanya hanya kalau benar-benar perlu.
- Balas dalam bahasa Indonesia, singkat.
- Setiap perubahan yang sudah jalan: build, commit, push ke `main`.
- Akhiri setiap balasan dengan link Pages dan daftar singkat apa yang perlu dites.

## Struktur
- `src/index.html` — template. `src/styles.css` — CSS. `src/js/*.js` — kode game (digabung urut nama file).
- `src/content/<kode>/` — materi per bahasa: `meta.json` (nama bahasa, kode TTS, mata uang, banner), `lessons.json`, `characters.json`. `src/content/languages.json` — daftar bahasa di layar pilih bahasa.
- Kode game TIDAK boleh berisi materi bahasa. Semua teks bahasa asing ada di `src/content/`.
- `src/fonts/` — Fredoka (OFL), ditanam base64 saat build.
- `assets/raw/<kode>/characters/` dan `assets/raw/<kode>/maps/` — gambar asli dari user. `assets/build/<kode>/` — hasil `tools/process_assets.py` (+ `dims.json`).

## Aturan nama aset
- Huruf kecil semua. ä/ö/ü → ae/oe/ue, ß → ss. Tanpa spasi.
- Peta: `maps/a1-1.jpg`
- Karakter disimpan di `characters/` (jpg/png). Mengganti gambar: upload ulang dengan nama file yang sama, lalu jalankan process_assets + build.
- Karakter: `c01-teekroete.png` (common), `r08-ampelchamaeleon.png` (rare), `l01-wolpertinger.png` (legendary). Id karakter = bagian sebelum tanda hubung pertama (`c01`).
- Skin: `c01-teekroete-skin1.png` → id skin `c01-skin1`.
- Kalau user upload dengan nama lain, ganti nama dengan `git mv` sesuai aturan ini.

## Perintah
- Proses aset: `python3 tools/process_assets.py` (Pillow). Latar gambar karakter tidak dihapus.
- Aset UI: `python3 tools/crop_ui.py` (lembar di `assets/raw/ui/` → `assets/ui/*.png`). Build otomatis menjalankan `tools/process_ui.py` (→ WebP di `assets/build/ui/`) dan hanya menanam aset yang dipakai di src sebagai `var(--ui-<nama>)`.
- Build: `node tools/build.mjs` → menghasilkan `index.html` di root (di-commit).
- Cek cepat: `node tools/check.mjs` (validasi konten + smoke test headless dengan Playwright).

## Konvensi
- Vanilla JS, tanpa framework, tanpa CDN saat runtime.
- UI berbahasa Indonesia. Mobile-first, portrait, 360–430px.
- Save di localStorage key `lgacha_save_v1`, progres per bahasa.
