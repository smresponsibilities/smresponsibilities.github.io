#!/usr/bin/env python3
"""
Deterministic darkroom, halftone, dither, and print-degradation FX lab.
Pure Python + Pillow (no numpy, no AI image generation).

Processes real CC0 museum plates under public/clickless/round-11/fierce/source/
and existing Clickless campaign/edition plates using physical print algorithms.

Usage:
    python3 scripts/fierce-edition/fx_lab.py [--out DIR]
"""

from __future__ import annotations

import argparse
import math
import os
import random
from collections import deque
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps, features

ROOT = Path(__file__).resolve().parents[2]
SRC_DIR = ROOT / "public/clickless/round-11/fierce/source"
CAMPAIGN_DIR = ROOT / "public/clickless/round-11/campaign"
HERO_DIR = ROOT / "public/clickless/round-11/fierce/hero"
EDITION_DIR = ROOT / "public/clickless/round-11/fierce/edition"

BAYER_8X8 = [
    [0, 32, 8, 40, 2, 34, 10, 42],
    [48, 16, 56, 24, 50, 18, 58, 26],
    [12, 44, 4, 36, 14, 46, 6, 38],
    [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41],
    [51, 19, 59, 27, 49, 17, 57, 25],
    [15, 47, 7, 39, 13, 45, 5, 37],
    [63, 31, 55, 23, 61, 29, 53, 21],
]


def find_font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def hex_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def clamp(v: float, lo: float = 0.0, hi: float = 255.0) -> int:
    return int(lo) if v < lo else (int(hi) if v > hi else int(round(v)))


def make_scurve_lut(black_pt: float, white_pt: float, gamma: float = 1.0, s_strength: float = 0.0) -> list[int]:
    lut = []
    span = max(1.0, white_pt - black_pt)
    for i in range(256):
        x = (i - black_pt) / span
        x = 0.0 if x < 0.0 else (1.0 if x > 1.0 else x)
        x = pow(x, gamma)
        if s_strength > 0.0:
            ss = x * x * (3.0 - 2.0 * x)
            x = x * (1.0 - s_strength) + ss * s_strength
        lut.append(clamp(x * 255.0))
    return lut


def apply_tritone(gray: Image.Image, c0: str, c1: str, c2: str, mid_pos: float = 0.5) -> Image.Image:
    p0, p1, p2 = hex_rgb(c0), hex_rgb(c1), hex_rgb(c2)
    r_lut, g_lut, b_lut = [], [], []
    m = max(0.05, min(0.95, mid_pos))
    for i in range(256):
        t = i / 255.0
        if t <= m:
            u = t / m
            c = [clamp(p0[k] + (p1[k] - p0[k]) * u) for k in range(3)]
        else:
            u = (t - m) / (1.0 - m)
            c = [clamp(p1[k] + (p2[k] - p1[k]) * u) for k in range(3)]
        r_lut.append(c[0])
        g_lut.append(c[1])
        b_lut.append(c[2])
    return Image.merge("RGB", (gray.point(r_lut), gray.point(g_lut), gray.point(b_lut)))


def percentile_bounds(gray: Image.Image, lo_pct: float = 0.02, hi_pct: float = 0.985) -> tuple[int, int]:
    hist = gray.histogram()
    total = sum(hist)
    lo_t, hi_t = total * lo_pct, total * hi_pct
    acc, lo_v = 0, 0
    for i, c in enumerate(hist):
        acc += c
        if acc >= lo_t:
            lo_v = i
            break
    acc, hi_v = 0, 255
    for i, c in enumerate(hist):
        acc += c
        if acc >= hi_t:
            hi_v = i
            break
    return lo_v, max(lo_v + 12, hi_v)


def midtone_toner_noise(gray: Image.Image, sigma: float = 28.0, strength: float = 0.72) -> Image.Image:
    """Midtone-weighted Gaussian toner scatter (preserves deep black and blown paper)."""
    w, h = gray.size
    noise_base = Image.effect_noise((w, h), sigma)
    mask_lut = [clamp(255.0 * (4.0 * (i / 255.0) * (1.0 - i / 255.0)) * strength) for i in range(256)]
    weight = gray.point(mask_lut)
    gb = bytearray(gray.tobytes())
    nb = noise_base.tobytes()
    wb = weight.tobytes()
    for i in range(len(gb)):
        nv = gb[i] + (nb[i] - 128) * (wb[i] / 255.0)
        gb[i] = 0 if nv < 0 else (255 if nv > 255 else int(nv))
    return Image.frombytes("L", (w, h), bytes(gb))


def vertical_streak_noise(size: tuple[int, int], seed: int = 42, amplitude: float = 26.0) -> Image.Image:
    w, h = size
    rng = random.Random(seed)
    col_vals = [128 + rng.gauss(0, amplitude * 0.45) for _ in range(w)]
    for _ in range(max(4, w // 28)):
        cx = rng.randint(0, w - 1)
        strength = rng.uniform(18, 65) * (1 if rng.random() > 0.35 else -1)
        for dx in range(rng.choice([1, 1, 2])):
            if 0 <= cx + dx < w:
                col_vals[cx + dx] -= strength
    row = bytes(clamp(v) for v in col_vals)
    buf = bytearray(w * h)
    for y in range(h):
        buf[y * w:(y + 1) * w] = row
    return Image.frombytes("L", (w, h), bytes(buf))


def horizontal_ink_bleed(size: tuple[int, int], seed: int = 99, density: int = 24) -> Image.Image:
    """Horizontal ink-bleed streaks analogous to SVG feTurbulence baseFrequency='0.01 0.9'."""
    w, h = size
    rng = random.Random(seed)
    buf = bytearray([128] * (w * h))
    for y in range(h):
        val = clamp(128 + rng.gauss(0, density * 0.42))
        off = y * w
        buf[off:off + w] = bytes([val]) * w
        if rng.random() < 0.08:
            x0 = rng.randint(0, max(0, w - 40))
            ln = rng.randint(25, w // 2)
            dark = clamp(val - rng.randint(28, 70))
            for x in range(x0, min(w, x0 + ln)):
                buf[off + x] = dark
    return Image.frombytes("L", (w, h), bytes(buf)).filter(ImageFilter.BoxBlur(1))


def isolate_studio_bg(
    img: Image.Image,
    tol: float = 26.0,
    feather: float = 1.4,
    darken_to: tuple[int, int, int] = (6, 7, 11),
    radial_sweep: bool = False,
    seed_bottom_sides: bool = False,
) -> Image.Image:
    """Flood-fill uniform or radial-vignette studio sweeps from borders."""
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()
    visited = bytearray(w * h)
    bg_mask = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def seed_px(x: int, y: int) -> None:
        idx = y * w + x
        if not visited[idx]:
            visited[idx] = 1
            bg_mask[idx] = 1
            q.append((x, y))

    for x in range(w):
        seed_px(x, 0)
    y_limit = h if seed_bottom_sides else int(h * 0.92)
    for y in range(y_limit):
        seed_px(0, y)
        seed_px(w - 1, y)
    if seed_bottom_sides:
        for x in list(range(0, int(w * 0.16))) + list(range(int(w * 0.84), w)):
            seed_px(x, h - 1)
    if radial_sweep:
        for x in list(range(0, int(w * 0.42))) + list(range(int(w * 0.58), w)):
            seed_px(x, h - 1)

    corners = [px[2, 2], px[w - 3, 2], px[w // 2, 2]]
    ref_r = sum(c[0] for c in corners) / 3.0
    ref_g = sum(c[1] for c in corners) / 3.0
    ref_b = sum(c[2] for c in corners) / 3.0
    tol_sq = tol * tol
    step_tol_sq = (24.0 if radial_sweep else 15.0) ** 2

    while q:
        x, y = q.popleft()
        cr, cg, cb = px[x, y]
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if visited[idx]:
                    continue
                nr, ng, nb = px[nx, ny]
                d_step = (nr - cr) ** 2 + (ng - cg) ** 2 + (nb - cb) ** 2
                if d_step > step_tol_sq:
                    continue
                lum_n = 0.299 * nr + 0.587 * ng + 0.114 * nb
                lum_r = 0.299 * ref_r + 0.587 * ref_g + 0.114 * ref_b
                sat_n = max(nr, ng, nb) - min(nr, ng, nb)
                sat_r = max(ref_r, ref_g, ref_b) - min(ref_r, ref_g, ref_b)
                if radial_sweep:
                    if sat_n <= 13 and lum_n >= 44 and d_step <= 18 ** 2:
                        visited[idx] = 1
                        bg_mask[idx] = 1
                        q.append((nx, ny))
                else:
                    d_ref = (nr - ref_r) ** 2 + (ng - ref_g) ** 2 + (nb - ref_b) ** 2
                    if d_ref <= tol_sq * 2.2 or (abs(sat_n - sat_r) < 15 and abs(lum_n - lum_r) < tol * 3.1):
                        visited[idx] = 1
                        bg_mask[idx] = 1
                        q.append((nx, ny))

    fg = Image.frombytes("L", (w, h), bytes(0 if v else 255 for v in bg_mask))
    if radial_sweep or seed_bottom_sides:
        fg = fg.filter(ImageFilter.MinFilter(3))
    fg = fg.filter(ImageFilter.GaussianBlur(radius=feather))
    return Image.composite(rgb, Image.new("RGB", (w, h), darken_to), fg)


def fx_atropos_xerox(
    img: Image.Image,
    isolate: bool = False,
    radial: bool = False,
    seed_bot: bool = False,
    cut_slash: bool = True,
    gamma: float = 1.0,
    hi_offset: int = -10,
) -> Image.Image:
    src = isolate_studio_bg(img, darken_to=(3, 4, 7), radial_sweep=radial, seed_bottom_sides=seed_bot) if isolate else img.convert("RGB")
    g = ImageOps.grayscale(src).filter(ImageFilter.UnsharpMask(radius=1.8, percent=150, threshold=2))
    lo, hi = percentile_bounds(g, 0.04, 0.97)
    g = g.point(make_scurve_lut(lo - 2, max(lo + 45, hi + hi_offset), gamma=gamma, s_strength=0.60))
    g = midtone_toner_noise(g, sigma=42.0, strength=0.88)
    g = g.point(make_scurve_lut(18, 238, gamma=1.0, s_strength=0.30))
    out = apply_tritone(g, "#05070C", "#0D8CFF", "#F6F9FC", mid_pos=0.49)
    if cut_slash:
        w, h = out.size
        mask = Image.new("L", (w, h), 0)
        ImageDraw.Draw(mask).polygon([(int(w * 0.56), h), (w, int(h * 0.62)), (w, h)], fill=242)
        mask = mask.filter(ImageFilter.GaussianBlur(0.8))
        out = Image.composite(ImageEnhance.Brightness(out).enhance(0.15), out, mask)
    return out


def fx_karborn_leaf(
    img: Image.Image,
    isolate: bool = False,
    radial: bool = False,
    seed_bot: bool = False,
    pigment: str = "gold",
) -> Image.Image:
    src = isolate_studio_bg(img, darken_to=(5, 4, 4), radial_sweep=radial, seed_bottom_sides=seed_bot) if isolate else img.convert("RGB")
    g = ImageOps.grayscale(src).filter(ImageFilter.UnsharpMask(radius=2.0, percent=175, threshold=2))
    lo, hi = percentile_bounds(g, 0.05, 0.97)
    g = g.point(make_scurve_lut(lo + 4, hi - 8, gamma=1.18, s_strength=0.72))
    g = midtone_toner_noise(g, sigma=28.0, strength=0.75)

    out = apply_tritone(g, "#070606", "#3E3831", "#EFE5D1", mid_pos=0.58)
    w, h = out.size
    band = Image.new("L", (w, h), 0)
    poly = [
        (int(w * 0.34), int(h * 0.19)),
        (int(w * 0.94), int(h * 0.04)),
        (int(w * 0.95), int(h * 0.095)),
        (int(w * 0.34), int(h * 0.225)),
    ]
    ImageDraw.Draw(band).polygon(poly, fill=255)
    rn = Image.effect_noise((w, h), 80.0).tobytes()
    bb, gb_raw = band.tobytes(), g.tobytes()
    leaf_col = hex_rgb("#D49B45") if pigment == "gold" else hex_rgb("#CF2D1E")
    hi_col = hex_rgb("#F7D488") if pigment == "gold" else hex_rgb("#F57A5E")
    lb = bytearray(w * h * 3)
    alpha = bytearray(w * h)
    for i in range(w * h):
        bv = bb[i]
        if bv < 10:
            continue
        lum = gb_raw[i]
        if lum < 58 or (rn[i] + lum * 0.65) < 170:
            continue
        alpha[i] = clamp((bv / 255.0) * min(1.0, (lum - 48) / 96.0) * 245)
        t = min(1.0, max(0.0, (lum - 85) / 150.0))
        off = i * 3
        lb[off] = clamp(leaf_col[0] + (hi_col[0] - leaf_col[0]) * t)
        lb[off + 1] = clamp(leaf_col[1] + (hi_col[1] - leaf_col[1]) * t)
        lb[off + 2] = clamp(leaf_col[2] + (hi_col[2] - leaf_col[2]) * t)
    return Image.composite(Image.frombytes("RGB", (w, h), bytes(lb)), out, Image.frombytes("L", (w, h), bytes(alpha)))


def fx_atkinson_1bit(
    img: Image.Image,
    isolate: bool = False,
    radial: bool = False,
    seed_bot: bool = False,
    target_w: int = 215,
    fg_hex: str = "#F1E6D1",
    bg_hex: str = "#070709",
    gamma: float = 0.94,
) -> Image.Image:
    src = isolate_studio_bg(img, darken_to=(2, 2, 3), radial_sweep=radial, seed_bottom_sides=seed_bot) if isolate else img.convert("RGB")
    orig_size = src.size
    sw = max(80, min(target_w, orig_size[0]))
    sh = max(80, int(round(sw * (orig_size[1] / orig_size[0]))))
    g = ImageOps.grayscale(src).resize((sw, sh), Image.Resampling.LANCZOS)
    g = g.filter(ImageFilter.UnsharpMask(radius=1.0, percent=125, threshold=2))
    lo, hi = percentile_bounds(g, 0.03, 0.97)
    g = g.point(make_scurve_lut(lo, hi, gamma=gamma, s_strength=0.45))

    arr = [float(v) for v in g.tobytes()]
    out_bits = bytearray(sw * sh)
    for y in range(sh):
        ro = y * sw
        for x in range(sw):
            idx = ro + x
            old = arr[idx]
            new = 255.0 if old >= 127.5 else 0.0
            out_bits[idx] = 255 if new > 0 else 0
            err = (old - new) * 0.125
            if x + 1 < sw:
                arr[idx + 1] += err
            if x + 2 < sw:
                arr[idx + 2] += err
            if y + 1 < sh:
                n1 = idx + sw
                if x - 1 >= 0:
                    arr[n1 - 1] += err
                arr[n1] += err
                if x + 1 < sw:
                    arr[n1 + 1] += err
            if y + 2 < sh:
                arr[idx + sw * 2] += err

    fg, bg = hex_rgb(fg_hex), hex_rgb(bg_hex)
    buf = bytearray(sw * sh * 3)
    for i, b in enumerate(out_bits):
        buf[i * 3:i * 3 + 3] = bytes(fg if b else bg)
    return Image.frombytes("RGB", (sw, sh), bytes(buf)).resize(orig_size, Image.Resampling.NEAREST)


def fx_bayer_riso(
    img: Image.Image,
    isolate: bool = False,
    radial: bool = False,
    seed_bot: bool = False,
    cell: int = 2,
    paper_hex: str = "#EFE6D5",
    ink_a_hex: str = "#111A3D",
    ink_b_hex: str = "#C82A1E",
    shift: int = 3,
) -> Image.Image:
    src = isolate_studio_bg(img, darken_to=(255, 255, 255), radial_sweep=radial, seed_bottom_sides=seed_bot) if isolate else img.convert("RGB")
    orig_size = src.size
    sw, sh = max(100, orig_size[0] // cell), max(100, orig_size[1] // cell)
    g = ImageOps.grayscale(src).resize((sw, sh), Image.Resampling.LANCZOS)
    g = g.filter(ImageFilter.UnsharpMask(radius=1.0, percent=140, threshold=2))
    lo, hi = percentile_bounds(g, 0.03, 0.96)
    g = g.point(make_scurve_lut(lo, hi, gamma=1.05, s_strength=0.48))

    edges = g.filter(ImageFilter.FIND_EDGES).point(lambda v: clamp(v * 1.4))
    gb, eb = g.tobytes(), edges.tobytes()
    pa, pb = bytearray(sw * sh), bytearray(sw * sh)
    for y in range(sh):
        by = BAYER_8X8[y & 7]
        ro = y * sw
        for x in range(sw):
            idx = ro + x
            if gb[idx] >= 250:
                continue
            darkness = 1.0 - (gb[idx] / 255.0)
            ta = (by[x & 7] + 0.5) / 64.0
            tb = (BAYER_8X8[(y + 3) & 7][(x + 5) & 7] + 0.5) / 64.0
            if darkness > ta * 0.96 + 0.05:
                pa[idx] = 255
            mid_d = max(0.0, min(1.0, (darkness - 0.14) * 1.05 + (eb[idx] / 255.0) * 0.42))
            if mid_d > tb * 1.15 + 0.14 and darkness < 0.88:
                pb[idx] = 255

    pa_s = ImageChops.offset(Image.frombytes("L", (sw, sh), bytes(pa)).resize(orig_size, Image.Resampling.NEAREST), -shift, 1)
    pb_s = ImageChops.offset(Image.frombytes("L", (sw, sh), bytes(pb)).resize(orig_size, Image.Resampling.NEAREST), shift, -1)
    paper, ia, ib = hex_rgb(paper_hex), hex_rgb(ink_a_hex), hex_rgb(ink_b_hex)
    fiber = Image.effect_noise(orig_size, 16.0).tobytes()
    pab, pbb = pa_s.tobytes(), pb_s.tobytes()
    w, h = orig_size
    out = bytearray(w * h * 3)
    for i in range(w * h):
        n = (fiber[i] - 128) * 0.14
        r, gg, b = paper[0] + n, paper[1] + n, paper[2] + n
        if pbb[i]:
            r, gg, b = r * (ib[0] / 255.0) * 0.96, gg * (ib[1] / 255.0) * 0.96, b * (ib[2] / 255.0) * 0.96
        if pab[i]:
            r, gg, b = r * (ia[0] / 255.0) * 0.95, gg * (ia[1] / 255.0) * 0.95, b * (ia[2] / 255.0) * 0.95
        out[i * 3] = clamp(r)
        out[i * 3 + 1] = clamp(gg)
        out[i * 3 + 2] = clamp(b)
    return Image.frombytes("RGB", orig_size, bytes(out))


def fx_sobel_slit(
    img: Image.Image,
    isolate: bool = False,
    radial: bool = False,
    seed_bot: bool = False,
    line_hex: str = "#F4EFE4",
    accent_hex: str = "#E03A26",
    seed: int = 77,
    crosshair_y: float = 0.36,
    threshold: float = 32.0,
) -> Image.Image:
    src = isolate_studio_bg(img, darken_to=(0, 0, 0), radial_sweep=radial, seed_bottom_sides=seed_bot) if isolate else img.convert("RGB")
    g = ImageOps.grayscale(src)
    gs = g.filter(ImageFilter.GaussianBlur(radius=0.9))
    w, h = gs.size
    px = gs.tobytes()

    mag = bytearray(w * h)
    for y in range(1, h - 1):
        ym, y0, yp = (y - 1) * w, y * w, (y + 1) * w
        for x in range(1, w - 1):
            p00, p01, p02 = px[ym + x - 1], px[ym + x], px[ym + x + 1]
            p10, p12 = px[y0 + x - 1], px[y0 + x + 1]
            p20, p21, p22 = px[yp + x - 1], px[yp + x], px[yp + x + 1]
            gx = -p00 + p02 - 2 * p10 + 2 * p12 - p20 + p22
            gy = -p00 - 2 * p01 - p02 + p20 + 2 * p21 + p22
            m = math.sqrt(gx * gx + gy * gy) * 1.05
            mag[y0 + x] = 0 if m < threshold else (255 if m > 255 else int(m))

    lo, hi = percentile_bounds(g, 0.08, 0.97)
    under = g.point(make_scurve_lut(lo + 22, hi, gamma=1.6, s_strength=0.45)).tobytes()
    lc, ac = hex_rgb(line_hex), hex_rgb(accent_hex)
    bg = (4, 5, 8)
    buf = bytearray(w * h * 3)
    for i in range(w * h):
        e = mag[i] / 255.0
        u = (under[i] / 255.0) * (0.13 if e > 0.0 else 0.05)
        t = min(1.0, e * 1.18 + u)
        buf[i * 3] = clamp(bg[0] + (lc[0] - bg[0]) * t)
        buf[i * 3 + 1] = clamp(bg[1] + (lc[1] - bg[1]) * t)
        buf[i * 3 + 2] = clamp(bg[2] + (lc[2] - bg[2]) * t)
    out = Image.frombytes("RGB", (w, h), bytes(buf))

    rng = random.Random(seed)
    for k in range(4):
        sy = int(h * rng.uniform(0.16, 0.84))
        sh = rng.randint(max(2, h // 110), max(6, h // 52))
        dx = rng.choice([-1, 1]) * rng.randint(max(5, w // 44), max(16, w // 16))
        strip = ImageChops.offset(out.crop((0, sy, w, min(h, sy + sh))), dx, 0)
        if k in (1, 3):
            r, gg, b = strip.split()
            r = r.point(lambda v: clamp(v * 1.2 + (24 if v > 55 else 0)))
            gg = gg.point(lambda v: clamp(v * 0.25))
            b = b.point(lambda v: clamp(v * 0.20))
            strip = Image.merge("RGB", (r, gg, b))
        out.paste(strip, (0, sy))

    d = ImageDraw.Draw(out, "RGBA")
    for y in range(0, h, 3):
        d.line([(0, y), (w, y)], fill=(0, 0, 0, 56))
    cy = int(h * crosshair_y)
    d.line([(0, cy), (int(w * 0.13), cy)], fill=(*ac, 230), width=1)
    d.line([(int(w * 0.87), cy), (w, cy)], fill=(*ac, 230), width=1)
    return out


def fx_photocopy_brutal(
    img: Image.Image,
    isolate: bool = False,
    radial: bool = False,
    seed_bot: bool = False,
    ink_hex: str = "#D62D1F",
    paper_hex: str = "#09080A",
    hi_hex: str = "#F3EAE0",
    seed: int = 88,
) -> Image.Image:
    src = isolate_studio_bg(img, darken_to=(2, 2, 3), radial_sweep=radial, seed_bottom_sides=seed_bot) if isolate else img.convert("RGB")
    g = ImageOps.grayscale(src).filter(ImageFilter.UnsharpMask(radius=2.5, percent=220, threshold=1))
    lo, hi = percentile_bounds(g, 0.08, 0.94)
    g = g.point(make_scurve_lut(lo, hi, gamma=1.08, s_strength=0.88))
    g = midtone_toner_noise(g, sigma=48.0, strength=0.95)
    vb = vertical_streak_noise(g.size, seed=seed + 1, amplitude=26.0).tobytes()
    hb = horizontal_ink_bleed(g.size, seed=seed + 2, density=30).tobytes()
    gb = bytearray(g.tobytes())
    for i in range(len(gb)):
        val = gb[i] + (vb[i] - 128) * 0.56 + (hb[i] - 128) * 0.50
        if val < 82:
            val *= 0.20
        elif val > 188:
            val = 236 + (val - 188) * 0.34
        gb[i] = clamp(val)
    out = apply_tritone(Image.frombytes("L", g.size, bytes(gb)), paper_hex, ink_hex, hi_hex, mid_pos=0.49)
    r, gg, b = out.split()
    return Image.merge("RGB", (ImageChops.offset(r, 2, 0), gg, b))


def fx_archival_relief(img: Image.Image, isolate: bool = False, seed_bot: bool = False) -> Image.Image:
    src = isolate_studio_bg(img, darken_to=(10, 9, 9), seed_bottom_sides=seed_bot) if isolate else img.convert("RGB")
    g = ImageOps.grayscale(src).filter(ImageFilter.UnsharpMask(radius=1.2, percent=95, threshold=2))
    lo, hi = percentile_bounds(g, 0.02, 0.985)
    g = g.point(make_scurve_lut(lo, hi, gamma=1.02, s_strength=0.35))
    return apply_tritone(g, "#0B0A09", "#6F6458", "#EFE6D4", mid_pos=0.52)


def run_cli(out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    print(f"Pillow raqm shaping available: {features.check('raqm')}")
    # Sample generation of single repo-safe picks
    jobs = [
        ("basalt-hero-atropos-xerox.webp", CAMPAIGN_DIR / "basalt-hero.webp", lambda im: fx_atropos_xerox(im)),
        ("basalt-hero-atkinson-1bit.png", CAMPAIGN_DIR / "basalt-hero.webp", lambda im: fx_atkinson_1bit(im, target_w=320)),
        ("sandstone-sobel-slit.webp", CAMPAIGN_DIR / "sandstone-poster.webp", lambda im: fx_sobel_slit(im, threshold=34.0)),
        ("ed-sanjaya-atropos.webp", EDITION_DIR / "sanjaya-512.webp", lambda im: fx_atropos_xerox(im)),
        ("ed-astra-karborn-sindoor.webp", EDITION_DIR / "astra-512.webp", lambda im: fx_karborn_leaf(im, pigment="sindoor")),
        ("bhairava-xerox-sindoor.webp", SRC_DIR / "bhairava.jpg", lambda im: fx_photocopy_brutal(im)),
        ("chamunda-atropos-xerox.webp", SRC_DIR / "chamunda.jpg", lambda im: fx_atropos_xerox(im, isolate=True, gamma=1.18, hi_offset=10)),
        # Crop bottom 9% on durga.jpg to remove horizontal museum plinth sweep.
        ("durga-bayer-riso.webp", SRC_DIR / "durga.jpg", lambda im: fx_bayer_riso(im.crop((0, 0, im.width, int(im.height * 0.91))), isolate=True)),
        ("mahakala-atropos-xerox.webp", SRC_DIR / "mahakala.jpg", lambda im: fx_atropos_xerox(im, isolate=True, seed_bot=True, gamma=1.02, hi_offset=-4)),
        ("mask-karborn-sindoor.webp", SRC_DIR / "mask.jpg", lambda im: fx_karborn_leaf(im, isolate=True, radial=True, seed_bot=True, pigment="sindoor")),
    ]
    for name, src, fn in jobs:
        if not src.exists():
            print(f"SKIP missing {src}")
            continue
        im = Image.open(src).convert("RGB")
        if src.parent == CAMPAIGN_DIR:
            im.thumbnail((960, 960), Image.Resampling.LANCZOS)
        res = fn(im)
        dest = out_dir / name
        if name.endswith(".webp"):
            res.save(dest, quality=90, method=6)
        else:
            res.save(dest, optimize=True)
        print(f"Saved {dest} ({dest.stat().st_size // 1024} KB)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Run deterministic print/darkroom FX on Clickless plates.")
    parser.add_argument("--out", type=Path, default=ROOT / "docs/clickless-design-journey/fx-studies/picks")
    args = parser.parse_args()
    run_cli(args.out)


if __name__ == "__main__":
    main()
