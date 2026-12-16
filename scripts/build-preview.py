"""Build the standalone, self-contained preview HTML for the skin."""

from __future__ import annotations

import argparse
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT.parent / "hoshino-on-watch-preview.html"

LIGHT_LABELS = (
    ("light-desert.webp", "light-desert", "阿拜多斯夕阳"),
    ("light-desk.webp", "light-desk", "课桌午睡"),
    ("light-rooftop.webp", "light-rooftop", "天台黄昏"),
)
DARK_LABELS = (
    ("dark-city.webp", "dark-city", "星夜城市"),
    ("dark-shore.webp", "dark-shore", "星海"),
    ("dark-festival.webp", "dark-festival", "祭典灯火"),
)


def data_uri(path: Path, mime: str) -> str:
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def build_head_code() -> str:
    icon = ROOT / "assets" / "plugin-icon-256.png"
    return data_uri(icon, "image/png")


def build_slides() -> str:
    runtime = ROOT / "assets" / "runtime"
    slides = {"light": [], "dark": []}
    for group, entries, prefix in (("light", LIGHT_LABELS, "light"), ("dark", DARK_LABELS, "dark")):
        for filename, slide_id, label in entries:
            slides[group].append({
                "id": slide_id,
                "label": label,
                "data": data_uri(runtime / filename, "image/webp"),
            })
    return json.dumps(slides, ensure_ascii=False, separators=(",", ":"))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args()

    template = (ROOT / "scripts" / "preview.template.html").read_text(encoding="utf-8")
    skin_css = (ROOT / "assets" / "runtime" / "skin.css").read_text(encoding="utf-8")
    script = (ROOT / "scripts" / "preview.js").read_text(encoding="utf-8")
    icon_uri = build_head_code()
    slides_json = build_slides()

    html = template
    html = html.replace("//__PREVIEW_SCRIPT__", script)
    html = html.replace("__SKIN_CSS__", skin_css)
    html = html.replace("__ICON_DATA_URI__", icon_uri)
    html = html.replace("__SLIDES_JSON__", slides_json)
    unused = [token for token in ("__SKIN_CSS__", "__ICON_DATA_URI__", "__SLIDES_JSON__", "//__PREVIEW_SCRIPT__") if token in html]
    if unused:
        raise SystemExit(f"unresolved placeholders: {unused}")

    args.out.write_text(html, encoding="utf-8", newline="\n")
    print(f"wrote {args.out} ({args.out.stat().st_size / 1024:.1f} KiB)")


if __name__ == "__main__":
    main()
