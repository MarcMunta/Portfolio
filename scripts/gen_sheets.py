"""Builds the pictures the film prints its scenes from.

    marc    public/images/profile/marc-muntane.jpg   (the hero portrait)
    hoodie  Klime's own product photo                (the Klime chapter)
    spain   src/data/plotGeometry.js                 (the ground of both maps)

The first two are one WebP of 2x2 square panels:

    photo | tone      photo: the picture itself, kept for reference
    mask  | depth     tone:  0 black .. 1 white, ready for engraving
                      mask:  subject 1, wall 0
                      depth: a soft relief, so the figure can turn a little

Tone, mask and depth are plain greys, so lossy chroma never touches them. Spain
is a lossless picture: red is the height of the ground, green is land.

Run:  python scripts/gen_sheets.py [--klime <Klime repo>] [--only spain]
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/images/film'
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

    # A portrait has to look like the person, so the tones stay those of the
    # photo. It is read through a red filter, as portrait film was: skin and
    # lips come out smooth and light, with no blotches to amplify.
    grey = rgb @ np.array([0.66, 0.27, 0.07])
    tone = np.clip((grey - 0.07) / 0.76, 0, 1) ** 0.92
    tone += 0.55 * (grey - ndimage.gaussian_filter(grey, 5)) + 0.18 * (grey - ndimage.gaussian_filter(grey, 26))

    # Hair is nearly black in the photo. Its own strands are lifted, so there
    # is hair to see on a dark ground too.
    dark = (ndimage.gaussian_filter(grey, 1.6) < 0.34) & person
    dark[232:] = False
    hair = ndimage.gaussian_filter(largest(ndimage.binary_opening(dark, iterations=2)).astype(float), 2.2)
    strands = grey - ndimage.gaussian_filter(grey, 5)
    lifted = 0.2 + 0.62 * ndimage.gaussian_filter(grey, 2.4) + 2.4 * strands
    tone = np.clip(tone * (1 - hair) + lifted * hair, 0, 1)

    # Loose hairs around the head: darker than the wall right next to them.
    around = ndimage.binary_dilation(person, iterations=13) & ~person
    around[205:] = False
    wall_near = ndimage.maximum_filter(ndimage.gaussian_filter(lum, 1), 15)
    loose = around * np.clip((wall_near - lum - 0.1) / 0.3, 0, 1)
    tone = np.where(loose > mask, 0.42, tone)
    mask = np.maximum(mask, loose)

    depth = inflate(person, 95)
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


# The mountain ranges as crest lines (longitude, latitude), with how high and
# how wide each one stands. A relief to read the map by, not a survey.
RANGES = [
    (1.0, 0.13, [(-1.8, 43.05), (-0.5, 42.8), (0.7, 42.65), (1.5, 42.5), (2.4, 42.35)]),
    (0.85, 0.11, [(-6.9, 42.9), (-5.9, 43.05), (-4.85, 43.17), (-4, 43.05), (-3.2, 43)]),
    (0.62, 0.11, [(-6.8, 42.8), (-6.5, 42.35), (-6.9, 42.1)]),
    (0.36, 0.16, [(-8.2, 43.2), (-7.6, 42.7), (-7.6, 42.2)]),
    (0.86, 0.09, [(-6.6, 40.3), (-5.75, 40.25), (-5.1, 40.3), (-4.2, 40.65), (-3.7, 40.95), (-3.1, 41.2)]),
    (0.72, 0.14, [(-3.2, 42.2), (-2.8, 42), (-1.9, 41.75), (-1.6, 41.1), (-1.4, 40.6), (-0.7, 40.35)]),
    (0.5, 0.13, [(-2.1, 40.7), (-1.9, 40.1), (-1.4, 39.8)]),
    (0.45, 0.08, [(-5.4, 39.5), (-4.9, 39.55), (-4.2, 39.5)]),
    (0.42, 0.1, [(-6.7, 38), (-5.6, 38.2), (-4.4, 38.4), (-3.2, 38.45)]),
    (0.92, 0.11, [(-5.3, 36.75), (-4.4, 37), (-3.3, 37.08), (-2.5, 37.2), (-2.3, 37.9), (-1.5, 38.1), (-0.5, 38.6)]),
    (0.4, 0.08, [(0.4, 41), (1.2, 41.4), (2.3, 41.8)]),
]


def spain() -> None:
    """The plot's Spain, centred, one unit from its middle to its north coast."""
    source = (ROOT / 'src/data/plotGeometry.js').read_text(encoding='utf-8')
    plot = json.loads(source[source.index('{') : source.rindex('}') + 1])
    shapes = [
        np.array(re.findall(r'-?\d*\.?\d+', part), dtype=float).reshape(-1, 2)
        for province in plot['provinces']
        for part in re.findall(r'M[^M]*', province['d'])
    ]
    points = np.concatenate(shapes)
    low, high = points.min(axis=0), points.max(axis=0)
    centre, half = (low + high) / 2, (high[1] - low[1]) / 2
    pad = 0.05
    reach_x, reach_y = (high[0] - low[0]) / 2 / half + pad, 1 + pad
    width = 640
    height = round(width * reach_y / reach_x)

    fine = 3
    land = Image.new('L', (width * fine, height * fine))
    pen = ImageDraw.Draw(land)
    for shape in shapes:
        at = (shape - centre) / half
        line = [((x / reach_x + 1) / 2 * width * fine, (y / reach_y + 1) / 2 * height * fine) for x, y in at]
        pen.polygon(line, fill=255)
        pen.line([*line, line[0]], fill=255, width=4)
    land = np.asarray(land.resize((width, height), Image.LANCZOS), dtype=float) / 255

    x = ((np.arange(width) + 0.5) / width * 2 - 1) * reach_x
    y = -((np.arange(height) + 0.5) / height * 2 - 1) * reach_y
    x, y = np.meshgrid(x, y)

    def noise(a, b):
        ia, ib = np.floor(a), np.floor(b)
        fa, fb = a - ia, b - ib
        fa, fb = fa * fa * (3 - 2 * fa), fb * fb * (3 - 2 * fb)
        cell = lambda i, j: np.mod(np.sin(i * 127.1 + j * 311.7) * 43758.5453, 1)
        top = cell(ia, ib) * (1 - fa) + cell(ia + 1, ib) * fa
        foot = cell(ia, ib + 1) * (1 - fa) + cell(ia + 1, ib + 1) * fa
        return top * (1 - fb) + foot * fb

    ridge = lambda a, b: (1 - np.abs(noise(a, b) * 2 - 1)) * 0.62 + (1 - np.abs(noise(a * 2.2, b * 2.2) * 2 - 1)) * 0.38
    bounds = plot['bounds']
    ground = 0.08 + noise(x * 3 + 9, y * 3) * 0.1
    rough = 0.6 + 0.5 * ridge(x * 6, y * 6)
    for tall, wide, crest in RANGES:
        line = [
            (
                ((lon - bounds['lonMin']) * bounds['k'] * bounds['scale'] - centre[0]) / half,
                -((bounds['latMax'] - lat) * bounds['scale'] - centre[1]) / half,
            )
            for lon, lat in crest
        ]
        nearest = np.full_like(x, np.inf)
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            dx, dy = bx - ax, by - ay
            t = np.clip(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
            nearest = np.minimum(nearest, (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2)
        ground += tall * np.exp(-nearest / (wide * wide)) * rough
    ground = ndimage.gaussian_filter(ground, 1.2)

    sheet = np.zeros((height, width, 3), dtype=np.uint8)
    sheet[..., 0] = np.clip(ground / 1.6, 0, 1) * 255
    sheet[..., 1] = land * 255
    target = OUT / 'spain.webp'
    Image.fromarray(sheet).save(target, lossless=True, method=6)
    print(f'wrote {target.relative_to(ROOT)} {target.stat().st_size // 1024} KB, reach {reach_x:.4f} x {reach_y:.4f}')


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--klime', type=Path, default=ROOT.parent / 'Klime')
    parser.add_argument('--only', choices=['marc', 'hoodie', 'spain'])
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    if args.only in (None, 'marc'):
        write('marc', *portrait())
    if args.only in (None, 'hoodie'):
        write('hoodie', *hoodie(args.klime))
    if args.only in (None, 'spain'):
        spain()


if __name__ == '__main__':
    main()
