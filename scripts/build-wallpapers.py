"""Build the six Hoshino wallpaper assets used by the skin.

The source illustrations are supplied by the user under ``星野美图``.  Each
wallpaper is a 2560x1440 composition: a softly blurred, base-colour-tinted
ambient field, a right-aligned sharp plate of the original artwork, and a
gentle colour veil that keeps the application's reading column calm.  The
original artwork is never upscaled beyond its natural height, and artwork
signatures remain part of the source plate.
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

TARGET = (2560, 1440)
LIGHT_BASE = (255, 247, 241)
DARK_BASE = (20, 18, 31)

# Horizontal veil profile from left to right: (position, alpha).  The sharp
# character plate is right-aligned, so the subject stays outside the densest
# part of the veil while the sidebar / reading column stays calm.
VEIL_STOPS = ((0.00, 0.90), (0.28, 0.80), (0.46, 0.50), (0.59, 0.17), (0.69, 0.0), (1.0, 0.0))


def smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def horizontal_mask(width: int, height: int, stops: tuple[tuple[float, float], ...]) -> Image.Image:
    xs = np.linspace(0.0, 1.0, width, dtype=np.float32)
    positions = np.array([stop[0] for stop in stops], dtype=np.float32)
    alphas = np.array([stop[1] for stop in stops], dtype=np.float32)
    row = np.interp(xs, positions, alphas)
    alpha = np.tile(row, (height, 1))
    return Image.fromarray(np.round(alpha * 255.0).astype(np.uint8), "L")


def colour_overlay(size: tuple[int, int], colour: tuple[int, int, int], mask: Image.Image) -> Image.Image:
    overlay = Image.new("RGBA", size, (*colour, 255))
    overlay.putalpha(mask)
    return overlay


def make_wallpaper(source: Path, base: tuple[int, int, int], is_dark: bool, *, ambient: float) -> Image.Image:
    photo = ImageOps.exif_transpose(Image.open(source)).convert("RGB")
    width, height = photo.size

    # Ambient field: soft, tinted, full-bleed copy.
    background = ImageOps.fit(photo, TARGET, Image.Resampling.LANCZOS, centering=(0.5, 0.38))
    background = background.filter(ImageFilter.GaussianBlur(56))
    background = ImageEnhance.Color(background).enhance(0.62 if not is_dark else 0.68)
    background = ImageEnhance.Brightness(background).enhance(0.92 if not is_dark else 0.64)
    background = background.convert("RGBA")
    wash = Image.new("RGBA", TARGET, (*base, 255))
    wash.putalpha(120 if not is_dark else 150)
    background = Image.alpha_composite(background, wash)

    # Sharp plate: original height, right edge anchored.  Landscape plates
    # stay wider; portrait plates leave a broad ambient left side.
    plate_width = round(width * (TARGET[1] / height))
    plate = photo.resize((plate_width, TARGET[1]), Image.Resampling.LANCZOS)
    plate = ImageEnhance.Color(plate).enhance(1.03 if not is_dark else 0.94)
    if is_dark:
        plate = ImageEnhance.Brightness(plate).enhance(0.88)

    # Fade the plate's left edge into the ambient field so the seam is soft.
    fade_width = min(plate_width * 0.26, 560.0)
    xs = np.linspace(0.0, 1.0, plate_width, dtype=np.float32)
    plate_alpha = smoothstep(0.0, fade_width / max(plate_width, 1), xs)
    plate_mask = Image.fromarray(np.round(np.tile(plate_alpha, (TARGET[1], 1)) * 255.0).astype(np.uint8), "L")
    plate.putalpha(plate_mask)

    foreground = background.copy()
    foreground.alpha_composite(plate, (TARGET[0] - plate_width, 0))

    # Reading-column veil: base-colour wash fading to transparent before the
    # right-hand subject.  A small extra wash at very top and bottom keeps the
    # title bars and composer band legible once surfaces become translucent.
    veil_mask = horizontal_mask(*TARGET, VEIL_STOPS)
    veil_mask = veil_mask.point(lambda value: int(value * ambient))
    foreground = Image.alpha_composite(
        foreground,
        colour_overlay(TARGET, base, veil_mask),
    )
    top_bottom = Image.new("RGBA", TARGET, (0, 0, 0, 0))
    tb = np.zeros((TARGET[1], TARGET[0]), dtype=np.float32)
    ys = np.linspace(0.0, 1.0, TARGET[1], dtype=np.float32)
    tb += (1.0 - smoothstep(0.0, 0.16, ys))[:, None] * (0.22 if not is_dark else 0.30)
    tb += smoothstep(0.78, 1.0, ys)[:, None] * (0.32 if not is_dark else 0.42)
    tb_mask = Image.fromarray(np.round(np.clip(tb, 0.0, 1.0) * 255.0).astype(np.uint8), "L")
    top_bottom = colour_overlay(TARGET, base, tb_mask)
    foreground = Image.alpha_composite(foreground, top_bottom)
    return foreground.convert("RGB")


ASSETS = (
    # file name, source, base colour, dark?, ambient strength
    ("light-desert.webp", "小鸟游星野 (185).jpg", LIGHT_BASE, False, 1.0),
    ("light-desk.webp", "AI_1794740872500.png", LIGHT_BASE, False, 1.0),
    ("light-rooftop.webp", "AI_1793725889429.png", LIGHT_BASE, False, 1.0),
    ("dark-city.webp", "小鸟游星野 (177).jpg", DARK_BASE, True, 1.0),
    ("dark-shore.webp", "AI_1792307104575.png", DARK_BASE, True, 1.0),
    ("dark-festival.webp", "AI_1788628442302.png", DARK_BASE, True, 1.0),
)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, default=Path(r"C:\Users\charmer\Downloads\Mobile Devices\星野美图"))
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parent.parent / "assets" / "runtime")
    args = parser.parse_args()

    args.out.mkdir(parents=True, exist_ok=True)
    for name, source_name, base, is_dark, ambient in ASSETS:
        source = args.source / source_name
        wallpaper = make_wallpaper(source, base, is_dark, ambient=ambient)
        target = args.out / name
        wallpaper.save(target, "WEBP", quality=82, method=6)
        print(f"{name}: {target.stat().st_size / 1024:.1f} KiB")


if __name__ == "__main__":
    main()
