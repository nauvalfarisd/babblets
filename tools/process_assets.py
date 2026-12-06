#!/usr/bin/env python3
"""Proses gambar karakter: assets/raw/<kode>/cNN-nama.png -> assets/build/<kode>/cNN-nama.webp

Langkah: hapus latar putih (flood fill dari tepi, jadi putih di dalam karakter aman),
potong ruang kosong, kecilkan ke maks 512px, simpan WebP kualitas 80.
Setelah ini jalankan: node tools/build.mjs

Pakai: python3 tools/process_assets.py [--threshold 235] [--force]
"""
import argparse
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "raw"
OUT = ROOT / "assets" / "build"
MAX = 512


def remove_white_bg(img, threshold):
    img = img.convert("RGBA")
    w, h = img.size
    px = img.load()
    near_white = lambda p: p[0] >= threshold and p[1] >= threshold and p[2] >= threshold
    mask = Image.new("L", (w, h), 255)
    mp = mask.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if not near_white(px[x, y]):
            continue
        mp[x, y] = 0
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    # Haluskan tepi supaya tidak bergerigi
    mask = mask.filter(ImageFilter.GaussianBlur(0.8))
    r, g, b, a = img.split()
    a = Image.composite(a, Image.new("L", (w, h), 0), mask)
    img.putalpha(a)
    return img


def process(src, dst, threshold):
    img = Image.open(src)
    img = remove_white_bg(img, threshold)
    bbox = img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox:
        img = img.crop(bbox)
    img.thumbnail((MAX, MAX), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, "WEBP", quality=80, method=6)
    return img.size


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--threshold", type=int, default=235, help="nilai RGB minimal yang dianggap putih")
    ap.add_argument("--force", action="store_true", help="proses ulang walau hasil sudah ada")
    args = ap.parse_args()
    files = sorted(p for p in RAW.glob("*/*") if p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"))
    if not files:
        print("Tidak ada gambar di assets/raw/<kode>/")
        return 0
    for src in files:
        dst = OUT / src.parent.name / (src.stem.lower() + ".webp")
        if dst.exists() and not args.force and dst.stat().st_mtime >= src.stat().st_mtime:
            print(f"lewati  {src.relative_to(ROOT)}")
            continue
        size = process(src, dst, args.threshold)
        print(f"ok      {src.relative_to(ROOT)} -> {dst.relative_to(ROOT)} {size[0]}x{size[1]} {dst.stat().st_size // 1024} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
