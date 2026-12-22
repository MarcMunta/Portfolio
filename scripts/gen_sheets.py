"""Builds the sheets the ASCII field reads for its two photographic figures.

    marc    public/images/profile/marc-muntane.jpg   (the hero portrait)
    hoodie  Klime's own product photo                (the Klime chapter)

Each sheet is one WebP of 2x2 square panels:

    photo | tone      photo: the picture itself, shown inside the lens
    mask  | depth     tone:  0 black .. 1 white, stretched for two-ink printing
                      mask:  subject 1, wall 0
                      depth: a soft relief, so the figure can turn a little

Tone, mask and depth are plain greys, so lossy chroma never touches them.

Run:  python scripts/gen_sheets.py [--klime <Klime repo>]
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/images/ascii'
PANEL = 512
LUMA = np.array([0.299, 0.587, 0.114])


def largest(mask: np.ndarray) -> np.ndarray:
    labels, count = ndimage.label(mask)
    if count < 2:
        return mask
    sizes = ndimage.sum(mask, labels, range(1, count + 1))
    return labels == (int(np.argmax(sizes)) + 1)


def flood_background(wall: np.ndarray) -> np.ndarray:
    """Wall pixels connected to the top or the sides of the picture."""
    labels, _ = ndimage.label(wall)
    border = np.unique(np.concatenate([labels[0, :], labels[:, 0], labels[:, -1]]))
    return np.isin(labels, border[border > 0])


def sigmoid(x, centre, slope):
    return 1 / (1 + np.exp(-(x - centre) * slope))


def inflate(mask: np.ndarray, reach: float) -> np.ndarray:
    """A pillow over the subject: 0 at the silhouette, 1 a `reach` inside it."""
    distance = ndimage.distance_transform_edt(mask > 0.5) / reach
    return ndimage.gaussian_filter(np.sqrt(np.clip(distance, 0, 1)), reach * 0.12)


def bump(shape, x, y, sx, sy):
    yy, xx = np.mgrid[0 : shape[0], 0 : shape[1]]
    return np.exp(-(((xx - x) / sx) ** 2 + ((yy - y) / sy) ** 2) / 2)


def portrait():
    photo = Image.open(ROOT / 'public/images/profile/marc-muntane.jpg').convert('RGB')
    rgb = np.asarray(photo, dtype=float) / 255
    lum = rgb @ LUMA
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    warmth = rgb[..., 0] - rgb[..., 2]

    # The wall is light and neutral; skin is clearly red over blue.
    wall = (lum > 0.45) & (sat < 0.14) & (warmth < 0.12)
    lit_wall = (lum > 0.62) & (sat < 0.16) & (warmth < 0.16)
    person = ~flood_background(wall) & ~wall & ~lit_wall
    person = ndimage.binary_closing(ndimage.binary_opening(person, iterations=2), iterations=3)
    person = largest(ndimage.binary_fill_holes(person))
    person[-6:] = person[-7]  # the shirt runs on past the foot of the picture
    mask = np.clip((ndimage.gaussian_filter(person.astype(float), 0.9) - 0.35) / 0.3, 0, 1)

    # Local contrast at two scales, then an S-curve centred on the skin, so
    # skin sits on the ground's own tone and light and shadow part from it.
    # Hair and shirt are nearly black: their own detail is lifted separately.
    fine = lum - ndimage.gaussian_filter(lum, 4.5)
    broad = lum - ndimage.gaussian_filter(lum, 27)
    raw = lum + 1.2 * fine + 0.5 * broad
    low, high = sigmoid(np.array([0.05, 0.78]), 0.43, 7)
    tone = (sigmoid(raw, 0.43, 7) - low) / (high - low)
    dark = np.clip((0.3 - ndimage.gaussian_filter(lum, 3)) / 0.18, 0, 1)
    strands = ndimage.gaussian_filter(lum, 0.8) - ndimage.gaussian_filter(lum, 6)
    tone = np.clip(tone + dark * strands * 5.5, 0, 1)

    depth = inflate(person, 95) * 0.8
    depth += 0.2 * bump(lum.shape, 229, 214, 17, 27) + 0.06 * bump(lum.shape, 230, 278, 30, 12)
    return photo, tone, mask, np.clip(depth, 0, 1)


def hoodie(klime: Path):
    photo = Image.open(klime / 'assets/products/nivel-hoodie-v2.png').convert('RGB')
    width, height = photo.size
    square = Image.new('RGB', (height, height), photo.getpixel((5, 5)))
    square.paste(photo, ((height - width) // 2, 0))
    photo = square.crop((90, 60, height - 90, height - 120)).resize((700, 700), Image.LANCZOS)
    rgb = np.asarray(photo, dtype=float) / 255
    lum = rgb @ LUMA

    cloth = ~flood_background(lum > 0.78)
    cloth = largest(ndimage.binary_opening(ndimage.binary_fill_holes(cloth & (lum < 0.72)), iterations=2))
    mask = np.clip((ndimage.gaussian_filter(cloth.astype(float), 1.1) - 0.35) / 0.3, 0, 1)

    # The photo is flat studio light. Its folds are amplified and a key light
    # from the upper left is added over the inflated shape.
    inside = np.where(cloth, lum, np.nan)
    level = np.nanmedian(inside)
    filled = np.where(cloth, lum, level)
    folds = ndimage.gaussian_filter(filled, 1.8) - ndimage.gaussian_filter(filled, 24)
    depth = inflate(cloth, 88)
    relief = ndimage.gaussian_filter(depth, 5)
    gy, gx = np.gradient(relief)
    key = -(gx * 0.75 + gy * 0.65)
    key /= np.percentile(np.abs(key[cloth]), 97) or 1
    tone = 0.5 + folds * 5.2 + np.clip(key, -1.2, 1.2) * 0.26 + (filled - level) * 0.9
    return photo, np.clip(tone, 0, 1), mask, np.clip(depth + folds * 1.2, 0, 1)


def write(name: str, photo: Image.Image, tone, mask, depth) -> None:
    def grey(channel):
        image = Image.fromarray(np.uint8(np.clip(channel, 0, 1) * 255))
        return image.resize((PANEL, PANEL), Image.LANCZOS).convert('RGB')

    sheet = Image.new('RGB', (PANEL * 2, PANEL * 2))
    sharp = photo.resize((PANEL, PANEL), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2, 120, 2))
    sheet.paste(sharp, (0, 0))
    sheet.paste(grey(tone), (PANEL, 0))
    sheet.paste(grey(mask), (0, PANEL))
    sheet.paste(grey(depth), (PANEL, PANEL))
    target = OUT / f'{name}.webp'
    sheet.save(target, quality=86, method=6)
    print(f'wrote {target.relative_to(ROOT)} {target.stat().st_size // 1024} KB')


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--klime', type=Path, default=ROOT.parent / 'Klime')
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    write('marc', *portrait())
    write('hoodie', *hoodie(args.klime))


if __name__ == '__main__':
    main()
