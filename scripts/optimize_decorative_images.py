"""Build-only derivatives of decorative PNGs; never modify source assets."""
from pathlib import Path
from PIL import Image
import json

root = Path(__file__).resolve().parents[1]
brand = root / "public" / "brand"
report = []
for name in ("hero-robot-reading", "robot-skills"):
    source, target = brand / f"{name}.png", brand / f"{name}.webp"
    with Image.open(source) as original:
        image = original.convert("RGBA" if "A" in original.getbands() or "transparency" in original.info else "RGB")
        image.thumbnail((1280, 1280), Image.Resampling.LANCZOS)
        image.save(target, format="WEBP", quality=86, method=6)
        with Image.open(target) as check:
            check.verify()
        before, after = source.stat().st_size, target.stat().st_size
        if after >= before:
            raise RuntimeError(f"WebP derivative did not reduce bytes: {name}")
        report.append({"asset": name, "source_bytes": before, "webp_bytes": after, "size": list(image.size)})
print("IMAGE_OPTIMIZATION " + json.dumps(report))
