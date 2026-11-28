from pathlib import Path
import os

import numpy as np
from PIL import Image, ImageDraw


ROOT = Path(os.environ.get("EMBERBOUND_TEXTURE_OUTPUT", Path(__file__).resolve().parents[1] / "public" / "textures"))
SIZE = 2048
BIOMES = [
    ("emberfield", ((62, 132, 69), (103, 170, 75), (153, 193, 87), (201, 207, 116))),
    ("whisperwood", ((34, 94, 61), (48, 132, 76), (78, 159, 88), (130, 181, 107))),
    ("moonlit-creek", ((41, 119, 123), (57, 157, 148), (101, 184, 159), (166, 209, 177))),
    ("gear-ruins", ((119, 99, 69), (157, 126, 77), (187, 155, 91), (214, 188, 119))),
    ("summit", ((128, 68, 60), (169, 87, 59), (202, 119, 64), (232, 165, 80))),
]


def noise_layer(rng, size):
    side = max(2, int(size))
    image = Image.fromarray(rng.integers(0, 256, (side, side), dtype=np.uint8))
    return np.asarray(image.resize((SIZE, SIZE), Image.Resampling.BICUBIC), dtype=np.float32) - 128


def main():
    ROOT.mkdir(parents=True, exist_ok=True)
    for index, (name, palette) in enumerate(BIOMES):
        rng = np.random.default_rng(3401 + index * 97)
        macro = noise_layer(rng, 28) / 128.0
        broad = noise_layer(rng, 105) / 128.0
        detail = noise_layer(rng, 430) / 128.0
        field = np.clip(0.5 + macro * 0.62 + broad * 0.16, 0, 1)
        light = broad * 3.5 + detail * 1.8

        rgb = np.empty((SIZE, SIZE, 3), dtype=np.uint8)
        stops = [0.0, 0.3, 0.68, 1.0]
        for channel in range(3):
            colors = [tone[channel] for tone in palette]
            rgb[:, :, channel] = np.clip(np.interp(field, stops, colors) + light, 0, 255)

        albedo = Image.fromarray(rgb, "RGB")
        accents = ImageDraw.Draw(albedo)
        accent_colors = [palette[1], palette[2], palette[3]]
        for _ in range(520):
            x, y = int(rng.integers(0, SIZE)), int(rng.integers(0, SIZE))
            radius = int(rng.integers(2, 7))
            color = accent_colors[int(rng.integers(0, len(accent_colors)))]
            if index == 3:
                accents.polygon([(x, y), (x + radius * 2, y - 1), (x + radius, y + radius)], fill=color)
            else:
                accents.ellipse((x - radius, y - radius // 2, x + radius, y + radius // 2), fill=color)
        albedo.save(ROOT / f"{name}-albedo.jpg", quality=93, optimize=True, subsampling=0)

        bump = np.clip(128 + macro * 22 + broad * 18 + detail * 12, 0, 255).astype(np.uint8)
        Image.fromarray(bump, "L").save(ROOT / f"{name}-bump.png", optimize=False)
        print(f"Created {name} terrain maps")


if __name__ == "__main__":
    main()

