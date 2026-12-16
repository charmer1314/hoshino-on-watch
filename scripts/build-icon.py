"""Generate the original Hoshino-style halo icon (PNG + SVG source)."""

from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "assets"
SIZE = 512
SCALE = 4
S = SIZE * SCALE


def px(value: float) -> float:
    return value * S


def draw_icon() -> Image.Image:
    canvas = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(canvas)
    c = px(0.5)

    def ring(radius: float, width: float, colour: tuple[int, int, int, int]) -> None:
        r = px(radius)
        box = (c - r, c - r, c + r, c + r)
        d.ellipse(box, outline=colour, width=max(1, round(px(width))))

    pink = (227, 106, 138, 255)
    pink_mid = (227, 106, 138, 200)
    ring(0.31, 0.040, pink)
    ring(0.22, 0.026, pink_mid)
    ring(0.13, 0.036, pink)

    # Eye-of-Horus style side protrusions.
    wing_w = px(0.034)
    y = c
    for x1, x2 in ((0.19, 0.09), (0.81, 0.91)):
        d.line((px(x1), y, px(x2), y), fill=pink, width=round(wing_w))
        radius = wing_w / 2
        d.ellipse((px(x2) - radius, y - radius, px(x2) + radius, y + radius), fill=pink)

    # Heterochromia pupil: viewer-left gold, viewer-right blue.
    r = px(0.068)
    d.pieslice((c - r, c - r, c + r, c + r), 90, 270, fill=(228, 164, 63, 255))
    d.pieslice((c - r, c - r, c + r, c + r), -90, 90, fill=(70, 128, 194, 255))
    # Hairline seam and soft highlight keep the split legible at small sizes.
    d.line((c, c - r, c, c + r), fill=(255, 248, 243, 235), width=max(1, round(px(0.010))))
    hr = px(0.020)
    hx, hy = c - px(0.028), c - px(0.030)
    d.ellipse((hx - hr, hy - hr, hx + hr, hy + hr), fill=(255, 255, 255, 120))

    return canvas.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


def svg_source() -> str:
    return """<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36" role="img" aria-label="Hoshino halo">
  <g fill="none" stroke="#e36a8a" stroke-linecap="round">
    <circle cx="18" cy="18" r="11.16" stroke-width="1.44"/>
    <circle cx="18" cy="18" r="7.92" stroke-width="0.94" opacity="0.78"/>
    <circle cx="18" cy="18" r="4.68" stroke-width="1.30"/>
    <path d="M6.84 18H3.24M29.16 18h3.60" stroke-width="1.22"/>
  </g>
  <path d="M15.56 18a2.44 2.44 0 0 1 2.44-2.44V20.44A2.44 2.44 0 0 1 15.56 18Z" fill="#e4a43f"/>
  <path d="M20.44 18a2.44 2.44 0 0 1-2.44 2.44V15.56A2.44 2.44 0 0 1 20.44 18Z" fill="#4680c2"/>
  <path d="M18 15.56v4.88" stroke="#fff8f3" stroke-width="0.36" stroke-linecap="round" opacity="0.92"/>
  <circle cx="16.99" cy="16.92" r="0.72" fill="#fff" opacity="0.46"/>
</svg>
"""


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    icon = draw_icon()
    icon.save(OUT / "plugin-icon.png")
    icon.resize((256, 256), Image.Resampling.LANCZOS).save(OUT / "plugin-icon-256.png")
    (OUT / "plugin-icon.svg").write_text(svg_source(), encoding="utf-8")
    print("wrote", OUT / "plugin-icon.png", "and SVG source")


if __name__ == "__main__":
    main()
