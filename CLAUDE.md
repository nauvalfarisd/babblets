# CLAUDE.md

Spesifikasi lengkap: `docs/GDD.md`. Baca sebelum mengubah apa pun.

## Aturan kerja
- User hanya bisa akses dari HP dan mengetes lewat GitHub Pages: https://nauvalfarisd.github.io/language-gacha/
- Claude menulis semua kode. Tanya hanya kalau benar-benar perlu.
- Balas dalam bahasa Indonesia, singkat.
- Setiap perubahan yang sudah jalan: build, commit, push ke `main`.
- Akhiri setiap balasan dengan link Pages dan daftar singkat apa yang perlu dites.

## Struktur
- `src/index.html` — template. `src/styles.css` — CSS. `src/js/*.js` — kode game (digabung urut nama file).
- `src/content/<kode>/` — materi per bahasa: `meta.json` (nama bahasa, kode TTS, mata uang, banner), `lessons.json`, `characters.json`. `src/content/languages.json` — daftar bahasa di layar pilih bahasa.
- Kode game TIDAK boleh berisi materi bahasa. Semua teks bahasa asing ada di `src/content/`.
- `src/fonts/` — Fredoka (OFL), ditanam base64 saat build.
- `assets/raw/<kode>/cNN-nama.png` — gambar karakter asli (latar putih).
- `assets/build/<kode>/cNN.webp` — hasil `tools/process_assets.py`.

## Perintah
- Proses aset: `python3 tools/process_assets.py` (Pillow).
- Build: `node tools/build.mjs` → menghasilkan `index.html` di root (di-commit).
- Cek cepat: `node tools/check.mjs` (validasi konten + smoke test headless dengan Playwright).

## Konvensi
- Vanilla JS, tanpa framework, tanpa CDN saat runtime.
- UI berbahasa Indonesia. Mobile-first, portrait, 360–430px.
- Save di localStorage key `lgacha_save_v1`, progres per bahasa.
