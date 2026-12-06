#!/usr/bin/env python3
"""Ubah aset UI assets/ui/*.png (hasil tools/crop_ui.py) -> assets/build/ui/*.webp.

- Diperkecil ke 75% (cukup tajam untuk HP, ukuran index.html tetap kecil).
- Turunan otomatis:
  glyph-<nama>.webp   ikon tanpa ubin kayu (ikon-peta -> glyph-peta), untuk bottom nav
  bar-progres-kosong  bar progres tanpa isi hijau (isi dibuat kode)
Dipanggil otomatis oleh tools/build.mjs kalau ada PNG yang lebih baru.
Pakai: python3 tools/process_ui.py [--force]
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "ui"
OUT = ROOT / "assets" / "build" / "ui"
SCALE = 0.75
QUALITY = 86
GLYPHS = ["peta", "dungeon", "gacha", "koleksi", "profil", "pengaturan", "suara-on", "suara-off"]


def glyph(im):
    """Buang ubin kayu di belakang ikon: flood dari cincin dalam ubin, sisakan gambar di tengah."""
    a = np.array(im.convert("RGBA")).astype(float)
    h, w = a.shape[:2]
    rgb = a[..., :3]
    y0, x0 = int(h * .2), int(w * .2)
    ring = np.zeros((h, w), bool)
    ring[y0:h - y0, x0:x0 + 4] = 1; ring[y0:h - y0, w - x0 - 4:w - x0] = 1
    ring[y0:y0 + 4, x0:w - x0] = 1; ring[h - y0 - 4:h - y0, x0:w - x0] = 1
    ref = np.median(rgb[ring], axis=0)
    d = np.sqrt(((rgb - ref) ** 2).sum(-1))
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    tile = (d < 70) | ((r > 215) & (g > 175) & (b > 110) & (r - b > 40) & (r - b < 140))
    lab, _ = ndimage.label(tile)
    seeds = np.unique(lab[ring & tile]); seeds = seeds[seeds > 0]
    sizes = ndimage.sum(np.ones_like(lab), lab, seeds)
    bg = np.isin(lab, seeds[sizes > h * w * 0.02])
    bg = ndimage.binary_closing(bg, iterations=1)
    inner = ndimage.binary_fill_holes(bg) & ~bg
    inner = ndimage.binary_opening(inner, iterations=1)
    lk, n = ndimage.label(inner)
    if n:
        sz = ndimage.sum(inner, lk, range(1, n + 1))
        inner = np.isin(lk, [i + 1 for i, s in enumerate(sz) if s > sz.max() * 0.12])
    a[..., 3] = np.minimum(ndimage.gaussian_filter(inner.astype(float), 0.8) * 255, a[..., 3])
    o = Image.fromarray(a.astype("uint8"))
    return o.crop(o.getbbox())


def bar_empty(im):
    """Ambil 36% kanan (tanpa isi hijau), cerminkan ke kiri: bar kosong yang simetris."""
    w, h = im.size
    k = int(w * 0.36)
    right = im.crop((w - k, 0, w, h))
    out = Image.new("RGBA", (2 * k, h))
    out.paste(right.transpose(Image.FLIP_LEFT_RIGHT), (0, 0))
    out.paste(right, (k, 0))
    return out


def save(im, name):
    im = im.resize((max(1, round(im.width * SCALE)), max(1, round(im.height * SCALE))), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", "WEBP", quality=QUALITY, method=6)


def main():
    force = "--force" in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    n = 0
    for src in sorted(SRC.glob("*.png")):
        name = src.stem
        dst = OUT / f"{name}.webp"
        if not force and dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
            continue
        im = Image.open(src).convert("RGBA")
        save(im, name); n += 1
        if name.startswith("ikon-") and name[5:] in GLYPHS:
            save(glyph(im), "glyph-" + name[5:])
        if name == "bar-progres":
            save(bar_empty(im), "bar-progres-kosong")
    print(f"aset UI: {n} diproses -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
