#!/usr/bin/env python3
"""Ubah aset UI assets/ui/*.png (hasil tools/crop_ui.py) -> assets/build/ui/*.webp.

- Diperkecil ke 75% (cukup tajam untuk HP, ukuran index.html tetap kecil).
- Turunan otomatis:
  glyph-<nama>.webp   ikon tanpa ubin kayu (ikon-peta -> glyph-peta), untuk bottom nav
  bar-progres-kosong  bar progres tanpa isi hijau (isi dibuat kode)
  panel-besar-polos   panel besar tanpa tombol X di pojok kanan atas
- assets/raw/ui/logo.png -> latar putih dibuang, ruang kosong dipotong -> assets/ui/logo.png
- assets/raw/ui/bg-*.png -> assets/build/ui/bg-*.webp (lebar maks 1080, kualitas 75, tidak diperbesar)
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


def panel_plain(im):
    """Cerminkan separuh kiri ke kanan: tombol X di pojok kanan atas hilang."""
    w, h = im.size
    out = im.copy()
    left = im.crop((0, 0, w // 2, h))
    out.paste(left.transpose(Image.FLIP_LEFT_RIGHT), (w - w // 2, 0))
    return out


def logo_alpha(src, dst):
    """Buang latar putih yang tersambung ke tepi gambar, haluskan tepi, potong ruang kosong."""
    a = np.array(Image.open(src).convert("RGB")).astype(float)
    mn = a.min(-1)
    sat = a.max(-1) - mn
    white = (mn > 225) & (sat < 26)
    lab, _ = ndimage.label(white)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    # pita tepi 2px: alpha dari seberapa putih pikselnya
    band = ndimage.binary_dilation(bg, iterations=2) & ~bg
    alpha = np.where(bg, 0.0, 255.0)
    soft = np.clip((255 - mn) / (255 - 170), 0, 1) * 255
    alpha[band] = soft[band]
    rgba = np.dstack([a, alpha]).astype("uint8")
    im = Image.fromarray(rgba, "RGBA")
    im = im.crop(im.getbbox())
    im.save(dst)


def save(im, name):
    im = im.resize((max(1, round(im.width * SCALE)), max(1, round(im.height * SCALE))), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", "WEBP", quality=QUALITY, method=6)


def main():
    force = "--force" in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    n = 0
    raw = ROOT / "assets" / "raw" / "ui"
    fresh = lambda src, dst: force or not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime
    if (raw / "logo.png").exists() and fresh(raw / "logo.png", SRC / "logo.png"):
        logo_alpha(raw / "logo.png", SRC / "logo.png"); print("logo -> assets/ui/logo.png")
    for src in sorted(raw.glob("bg-*.png")):
        dst = OUT / (src.stem + ".webp")
        if fresh(src, dst):
            im = Image.open(src).convert("RGB")
            if im.width > 1080:
                im = im.resize((1080, round(im.height * 1080 / im.width)), Image.LANCZOS)
            im.save(dst, "WEBP", quality=75, method=6); n += 1
    for src in sorted(SRC.glob("*.png")):
        name = src.stem
        dst = OUT / f"{name}.webp"
        if not force and dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
            continue
        im = Image.open(src).convert("RGBA")
        if name == "logo":
            im.thumbnail((720, 720), Image.LANCZOS)
            im.save(dst, "WEBP", quality=QUALITY, method=6); n += 1
            continue
        save(im, name); n += 1
        if name.startswith("ikon-") and name[5:] in GLYPHS:
            save(glyph(im), "glyph-" + name[5:])
        if name == "panel-besar":
            save(panel_plain(im), "panel-besar-polos")
        if name == "bar-progres":
            save(bar_empty(im), "bar-progres-kosong")
    print(f"aset UI: {n} diproses -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
