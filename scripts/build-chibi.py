"""Build the Q-version Hoshino crop and embed it in skin.css.

The source artwork is the user-supplied pack file `1780417811282.png` (a
transparent-background full-body chibi).  The same upper-body sticker is used
at two display sizes: the blank-home brand mark (34px) and the compact
composer companion (28px).  It is embedded as a data URI so the decoration
needs no extra request and does not change the Host asset allowlist.

Run from anywhere:

    python scripts/build-chibi.py
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import io
import os
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path(r"C:\Users\charmer\Downloads\Mobile Devices\星野美图\1780417811282.png")
CSS_PATH = ROOT / "assets" / "runtime" / "skin.css"
ART_DIR = ROOT / "assets" / "chibi"

START_MARKER = "/* BEGIN generated Q-version artwork (scripts/build-chibi.py) */"
END_MARKER = "/* END generated Q-version artwork */"

# Head, halo, arms and upper torso of the source figure.  The crop keeps the
# face recognizable at the host's compact sizes without showing legs.
ART_CROP = (160, 0, 500, 340)
ART_EDGE = 180


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    source_override = os.environ.get("HOSHINO_CHIBI_SOURCE")
    parser.add_argument(
        "--source",
        type=Path,
        default=Path(source_override) if source_override else SOURCE,
        help="path to the transparent-background chibi source image",
    )
    args = parser.parse_args()
    source = args.source.expanduser()
    if not source.is_file():
        raise SystemExit(f"source artwork missing: {source}")
    source_bytes = source.read_bytes()
    source_digest = hashlib.sha256(source_bytes).hexdigest()
    art = Image.open(source).convert("RGBA")
    ART_DIR.mkdir(parents=True, exist_ok=True)

    sticker = art.crop(ART_CROP).resize((ART_EDGE, ART_EDGE), Image.Resampling.LANCZOS)
    art_path = ART_DIR / "chibi-art.webp"
    buf = io.BytesIO()
    sticker.save(buf, format="WEBP", quality=88, method=6, alpha_quality=100)
    art_bytes = buf.getvalue()
    art_path.write_bytes(art_bytes)
    art_uri = "data:image/webp;base64," + base64.b64encode(art_bytes).decode("ascii")

    css = CSS_PATH.read_text(encoding="utf-8")
    if START_MARKER not in css or END_MARKER not in css:
        raise SystemExit("generated-art markers missing from skin.css")
    before, rest = css.split(START_MARKER, 1)
    _, after = rest.split(END_MARKER, 1)
    generated = (
        "body[data-hoshino-watch] {\n"
        f'  --how-chibi-art: url("{art_uri}");\n'
        "}\n"
    )
    CSS_PATH.write_text(
        before + START_MARKER + "\n" + generated + END_MARKER + after,
        encoding="utf-8",
        newline="\n",
    )

    print(f"source sha256: {source_digest}")
    print(f"sticker {sticker.size} -> {art_path} ({len(art_bytes) / 1024:.1f} KiB)")
    print(f"skin.css now {CSS_PATH.stat().st_size / 1024:.1f} KiB")


if __name__ == "__main__":
    main()
