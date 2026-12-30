"""Build the Fierce Forms editorial editions with Pillow and Inkscape.

Run from any directory. Noto Sans Devanagari and DejaVu Sans are required
for the editable working layouts. The distributed SVGs contain outlined type.
"""
import base64
import io
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageColor, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "public/clickless/round-11/fierce"
OUT = ROOT / "editorial"
INKS = {
    "bhairava": ("#15110e", "#866447", "#f0dcb7"),
    "chamunda": ("#25201d", "#8f7767", "#e8d9bf"),
    "durga": ("#182221", "#697a70", "#e7dfc6"),
    "mahakala": ("#19212a", "#66727f", "#e2ddce"),
}


def tone(source, inks):
    gray = ImageOps.grayscale(source)
    gray = gray.point(lambda value: round(255 * (value / 255) ** 0.83))
    stops = [ImageColor.getrgb(ink) for ink in inks]
    channels = [[], [], []]
    for value in range(256):
        segment = int(value >= 128)
        fraction = (value - 128 * segment) / (128 - segment)
        for channel, curve in enumerate(channels):
            start, end = stops[segment][channel], stops[segment + 1][channel]
            curve.append(round(start + (end - start) * fraction))
    return Image.merge("RGB", tuple(gray.point(curve) for curve in channels))


def photo(image, x, y, width, height):
    with io.BytesIO() as buffer:
        image.save(buffer, format="JPEG", quality=95, subsampling=0)
        data = base64.b64encode(buffer.getvalue()).decode("ascii")
    return (f'<image x="{x}" y="{y}" width="{width}" height="{height}" '
            f'xlink:href="data:image/jpeg;base64,{data}"/>')


def label(x, y, size, color, content, family="DejaVu Sans", extra=""):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" '
            f'font-family="{family}" {extra}>{content}</text>')


def layout(slug, image):
    bone, dark, red = "#f1e6d1", "#15110e", "#a44334"
    hindi = "Noto Sans Devanagari"
    bold = 'font-weight="700"'
    if slug == "bhairava":
        return 960, 740, "Bhairava", 78187, [
            f'<rect width="960" height="740" fill="{dark}"/>',
            photo(image, 195, 42, 744, 647.28),
            label(48, 86, 19, bone, "CLICKLESS / EDITION 01"),
            label(45, 176, 86, bone, "भैरव", hindi, bold),
            f'<path d="M48 207h135M48 665h135" stroke="{red}" stroke-width="3"/>',
            label(48, 633, 28, bone, "BHAIRAVA", extra=bold),
            label(48, 697, 16, bone, "THE MET / 2012.444.2"),
            label(48, 721, 15, bone, "KATHMANDU VALLEY, NEPAL · 16TH CENTURY"),
        ]
    if slug == "chamunda":
        bust = image.crop((67, 28, 434, 487))
        return 700, 900, "Chamunda", 38152, [
            f'<rect width="700" height="900" fill="{bone}"/>',
            photo(bust, 0, 0, 607, 759.16),
            f'<path d="M622 32v700M37 788h626" stroke="{red}" stroke-width="2"/>',
            label(665, 740, 17, dark, "CLICKLESS / EDITION 05", extra='transform="rotate(-90 665 740)"'),
            label(37, 863, 63, dark, "चामुण्डा", hindi, bold),
            label(662, 831, 22, dark, "CHAMUNDA", extra=f'{bold} text-anchor="end"'),
            label(662, 862, 14, dark, "THE MET / 38152 · INDIA", extra='text-anchor="end"'),
            label(662, 882, 14, dark, "10TH–11TH CENTURY", extra='text-anchor="end"'),
        ]
    return 780, 900, "Durga", 719420, [
        '<rect width="780" height="900" fill="#d8d2bf"/>',
        photo(image, 146, 62, 606, 808),
        '<path d="M26 62h100M26 870h100" stroke="#182221" stroke-width="2"/>',
        label(26, 120, 53, "#182221", "दुर्गा", hindi, bold),
        label(94, 539, 54, "#182221", "DURGA", extra=f'{bold} transform="rotate(-90 94 539)"'),
        label(27, 727, 17, "#182221", "CLICKLESS"),
        label(27, 753, 16, "#182221", "EDITION 04"),
        label(27, 814, 15, "#182221", "THE MET"),
        label(27, 838, 15, "#182221", "719420"),
        label(146, 891, 15, "#182221", "EASTERN INDIA, BIHAR · LATE 9TH CENTURY"),
    ]


def main():
    OUT.mkdir(exist_ok=True)
    for slug, inks in INKS.items():
        with Image.open(ROOT / "source" / f"{slug}.jpg") as source:
            image = tone(ImageOps.exif_transpose(source), inks)
        image.save(OUT / f"{slug}-relief.png", optimize=True)
        image.save(OUT / f"{slug}-relief.webp", lossless=True, method=6)
        if slug == "mahakala":
            continue
        width, height, name, object_id, parts = layout(slug, image)
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'width="{width}" height="{height}" viewBox="0 0 {width} {height}">'
            f'<title>{name} / Clickless editorial edition</title>'
            f'<desc>CC0 source photograph, The Met, object {object_id}.</desc>'
            + "".join(parts) + "</svg>"
        )
        with tempfile.TemporaryDirectory() as directory:
            working = Path(directory) / f"{slug}.svg"
            working.write_text(svg, encoding="utf-8")
            subprocess.run(
                ["inkscape", str(working), "--export-text-to-path", "--export-plain-svg",
                 f"--export-filename={OUT / f'{slug}-poster.svg'}"],
                check=True,
            )


if __name__ == "__main__":
    main()
