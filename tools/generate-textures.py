from pathlib import Path
import os

import numpy as np
from PIL import Image


ROOT = Path(os.environ.get("EMBERBOUND_TEXTURE_OUTPUT", Path(__file__).resolve().parents[1] / "public" / "textures"))
SIZE = 2048
BIOMES = [
    ("emberfield", (112, 139, 76)),
    ("whisperwood", (61, 103, 61)),
    ("moonlit-creek", (80, 132, 119)),
    ("gear-ruins", (130, 119, 91)),
    ("summit", (151, 109, 77)),
]


def noise_layer(rng, size):
    side = max(2, int(size))
    image = Image.fromarray(rng.integers(0, 256, (side, side), dtype=np.uint8))
    return np.asarray(image.resize((SIZE, SIZE), Image.Resampling.BICUBIC), dtype=np.float32) - 128


def main():
    ROOT.mkdir(parents=True, exist_ok=True)
    for index, (name, color) in enumerate(BIOMES):
        rng = np.random.default_rng(3401 + index * 97)
        macro = noise_layer(rng, 48)
        broad = noise_layer(rng, 160)
        detail = noise_layer(rng, 512)
        grain = rng.integers(0, 256, (SIZE, SIZE), dtype=np.uint8).astype(np.float32) - 128

        terrain = np.clip(128 + macro * 0.55 + broad * 0.35 + detail * 0.24 + grain * 0.17, 0, 255)
        rgb = np.empty((SIZE, SIZE, 3), dtype=np.uint8)
        for channel, base in enumerate(color):
            shade = terrain - 128
            tint = (macro - 128) * (0.08 if channel == 1 else 0.035)
            rgb[:, :, channel] = np.clip(base + shade * (0.48 + channel * 0.02) + tint, 0, 255)

        Image.fromarray(rgb, "RGB").save(ROOT / f"{name}-albedo.jpg", quality=91, optimize=True, subsampling=0)
        bump = np.clip(128 + macro * 0.20 + broad * 0.32 + detail * 0.62 + grain * 0.20, 0, 255).astype(np.uint8)
        Image.fromarray(bump, "L").save(ROOT / f"{name}-bump.png", optimize=False)
        print(f"Created {name} terrain maps")


if __name__ == "__main__":
    main()
