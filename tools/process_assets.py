#!/usr/bin/env python3
"""Proses aset gambar: assets/raw/<kode>/ -> assets/build/<kode>/ (WebP kualitas 78).

Karakter (latar lingkungan TIDAK dihapus):
  characters/cNN-nama.jpg / rNN-nama.jpg -> 4:3, 800x600 (common/rare)
  characters/lNN-nama.jpg                -> 2:3, 534x800 (legendary, full art)
  (file di assets/raw/<kode>/ langsung juga diterima)
  cNN-nama-skin1.png           -> skin, rasio sama dengan karakternya
  Jika rasio gambar tidak pas, dipotong di tengah.
Peta:
  maps/a1-1.jpg                -> lebar 768, rasio asli
Semua WebP kualitas 78.

Juga menulis assets/build/<kode>/dims.json (ukuran tiap gambar) untuk crop ikon.
Aturan nama: huruf kecil, ä/ö/ü -> ae/oe/ue, ß -> ss, tanpa spasi.
Setelah ini jalankan: node tools/build.mjs

Pakai: python3 tools/process_assets.py [--force]
"""
import argparse
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "raw"
OUT = ROOT / "assets" / "build"
EXT = (".png", ".jpg", ".jpeg", ".webp")
CHAR_RE = re.compile(r"^([crl])(\d{2})-[a-z0-9]+(-skin\d+)?$")
QUALITY = 78
MAP_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def fit_ratio(img, rw, rh, size):
    """Potong tengah ke rasio rw:rh lalu ubah ke ukuran size (w, h)."""
    return ImageOps.fit(img, size, Image.LANCZOS, centering=(0.5, 0.5))


def process_char(src, dst):
    m = CHAR_RE.match(src.stem)
    img = Image.open(src).convert("RGB")
    if m.group(1) == "l":
        img = fit_ratio(img, 2, 3, (534, 800))
    else:
        img = fit_ratio(img, 4, 3, (800, 600))
    img.save(dst, "WEBP", quality=QUALITY, method=6)
    return img.size


def process_map(src, dst):
    img = Image.open(src).convert("RGB")
    if img.width > 768:
        img = img.resize((768, round(img.height * 768 / img.width)), Image.LANCZOS)
    img.save(dst, "WEBP", quality=QUALITY, method=6)
    return img.size


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="proses ulang walau hasil sudah ada")
    args = ap.parse_args()
    bad = 0
    for lang_dir in sorted(p for p in RAW.iterdir() if p.is_dir() and p.name != "ui"):
        out_dir = OUT / lang_dir.name
        dims_path = out_dir / "dims.json"
        dims = json.loads(dims_path.read_text()) if dims_path.exists() else {}
        jobs = []
        char_files = sorted(lang_dir.glob("*")) + (sorted((lang_dir / "characters").glob("*")) if (lang_dir / "characters").is_dir() else [])
        for src in char_files:
            if src.suffix.lower() not in EXT:
                continue
            m = CHAR_RE.match(src.stem)
            if not m:
                print(f"NAMA SALAH  {src.relative_to(ROOT)}  (contoh: c01-teekroete.png, r08-ampelchamaeleon.png, l01-wolpertinger.png)")
                bad += 1
                continue
            key = m.group(1) + m.group(2) + (m.group(3) or "")
            jobs.append((src, out_dir / (src.stem + ".webp"), key, process_char))
        for src in sorted((lang_dir / "maps").glob("*")) if (lang_dir / "maps").is_dir() else []:
            if src.suffix.lower() not in EXT:
                continue
            if not MAP_RE.match(src.stem):
                print(f"NAMA SALAH  {src.relative_to(ROOT)}  (contoh: a1-1.jpg)")
                bad += 1
                continue
            jobs.append((src, out_dir / "maps" / (src.stem + ".webp"), "map:" + src.stem, process_map))
        for src, dst, key, fn in jobs:
            if dst.exists() and not args.force and dst.stat().st_mtime >= src.stat().st_mtime and key in dims:
                print(f"lewati  {src.relative_to(ROOT)}")
                continue
            dst.parent.mkdir(parents=True, exist_ok=True)
            size = fn(src, dst)
            dims[key] = list(size)
            print(f"ok      {src.relative_to(ROOT)} -> {dst.relative_to(ROOT)} {size[0]}x{size[1]} {dst.stat().st_size // 1024} KB")
        if jobs:
            out_dir.mkdir(parents=True, exist_ok=True)
            dims_path.write_text(json.dumps(dims, indent=1, sort_keys=True))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
