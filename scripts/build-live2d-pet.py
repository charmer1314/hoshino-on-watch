"""Build the small Live2D pet assets from the user's model folder.

The user's original model is kept outside this package.  This script produces
the files the bundled Web viewer serves:

* a renamed copy of the .moc3, physics and display metadata;
* 2K copies of the four 4K texture sheets (the pet is displayed at roughly
  200px, so 4K textures would waste a lot of GPU memory);
* expressions that combine the model's usual school-uniform look with a face,
  because the browser ExpressionManager holds one expression at a time;
* a model3.json that lists those expressions and enables automatic eye blink.

Run:

    python scripts/build-live2d-pet.py
    python scripts/build-live2d-pet.py --source "D:\\path\\to\\live2d" --texture-size 2048
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = Path(r"D:\07-下载与文件\星野live2d")
OUT = ROOT / "assets" / "live2d" / "model"
TEXTURE_EDGE = 2048

# The author's VTube model defaults to the school uniform when Param38 and
# Param45 are both -1.  Each face expression is combined with these deltas so
# switching a facial expression never drops her back to the base outfit.
UNIFORM = [
    {"Id": "Param38", "Value": -1, "Blend": "Add"},
    {"Id": "Param45", "Value": -1, "Blend": "Add"},
]

# final name -> source expression basename (without .exp3.json)
FACES = {
    "happy": "n,n",
    "starry": "星星",
    "surprised": "0.0",
    "blank": "1.1",
    "sleepy": "-.-",
    "tease": "v.v",
    "sad": "t.t",
    "cry": "哭",
    "dizzy": "晕",
    "egg": "荷包蛋",
    "wink": "rmouce",
    "wince": "lmouce ",
    "tears": "眼泪",
    "mouth": "mouth",
}


def write_json(path: Path, value: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--source",
        type=Path,
        default=Path(os.environ["HOSHINO_LIVE2D_SOURCE"]) if os.environ.get("HOSHINO_LIVE2D_SOURCE") else DEFAULT_SOURCE,
        help="folder containing the user's <name>.moc3 and model3 files",
    )
    parser.add_argument("--texture-size", type=int, default=TEXTURE_EDGE)
    args = parser.parse_args()
    source: Path = args.source.expanduser()
    if not source.is_dir():
        raise SystemExit(f"Live2D source folder missing: {source}")

    moc3 = source / "星野.moc3"
    physics = source / "星野.physics3.json"
    cdi = source / "星野.cdi3.json"
    texture_dir = source / "星野.4096"
    for required in (moc3, physics, cdi, texture_dir):
        if not required.exists():
            raise SystemExit(f"missing expected model asset: {required}")

    expressions: list[dict[str, str]] = []
    face_params = {"idle": UNIFORM}
    for name, source_name in FACES.items():
        face_file = source / f"{source_name}.exp3.json"
        if not face_file.is_file():
            raise SystemExit(f"missing source expression: {face_file}")
        data = json.loads(face_file.read_text(encoding="utf-8"))
        params = list(data.get("Parameters", []))
        seen = {p.get("Id") for p in params}
        for item in UNIFORM:
            if item["Id"] not in seen:
                params.append(dict(item))
        face_params[name] = params

    # Rebuild generated subfolders so stale files cannot linger.
    OUT.mkdir(parents=True, exist_ok=True)
    for sub in ("textures", "expressions"):
        target = OUT / sub
        if target.exists():
            shutil.rmtree(target)
        target.mkdir(parents=True, exist_ok=True)

    shutil.copyfile(moc3, OUT / "hoshino.moc3")
    shutil.copyfile(physics, OUT / "hoshino.physics3.json")
    shutil.copyfile(cdi, OUT / "hoshino.cdi3.json")

    for old in ("hoshino.model3.json",):
        (OUT / old).unlink(missing_ok=True)

    for index, src in enumerate(sorted(texture_dir.glob("texture_*.png"))):
        if src.name != f"texture_{index:02d}.png":
            continue
        with Image.open(src) as image:
            rgba = image.convert("RGBA")
            side = args.texture_size
            if rgba.size != (side, side):
                rgba = rgba.resize((side, side), Image.Resampling.LANCZOS)
            rgba.save(OUT / "textures" / src.name, optimize=True)

    for name, params in face_params.items():
        file_name = f"{name}.exp3.json"
        write_json(OUT / "expressions" / file_name, {"Type": "Live2D Expression", "Parameters": params})
        expressions.append({"Name": name, "File": f"expressions/{file_name}"})

    model = {
        "Version": 3,
        "FileReferences": {
            "Moc": "hoshino.moc3",
            "Textures": [
                "textures/texture_00.png",
                "textures/texture_01.png",
                "textures/texture_02.png",
                "textures/texture_03.png",
            ],
            "Physics": "hoshino.physics3.json",
            "DisplayInfo": "hoshino.cdi3.json",
            "Expressions": expressions,
        },
        "Groups": [
            {"Target": "Parameter", "Name": "EyeBlink", "Ids": ["ParamEyeLOpen", "ParamEyeROpen"]},
            {"Target": "Parameter", "Name": "LipSync", "Ids": []},
        ],
    }
    write_json(OUT / "hoshino.model3.json", model)
    print(f"generated {OUT} with {len(expressions)} expressions, textures at {args.texture_size}px")


if __name__ == "__main__":
    main()
