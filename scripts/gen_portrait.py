"""Builds the texture the ASCII field reads to draw the hero portrait.

Input:  public/images/profile/marc-muntane.jpg (460x460 photo on a light wall)
Output: public/images/profile/marc-ascii.png, 256x512, opaque:
        rows   0..255  the photo in colour (what the lens reveals)
        rows 256..511  R = tone (local contrast, 0 black .. 1 white)
                       G = subject mask (0 wall .. 1 person, feathered)
                       B = edge strength (Sobel on the tone, 0..1)

The wall is removed by flood-filling the light, unsaturated pixels that touch
the border; the shoulders fade out at the bottom so the bust dissolves into
the page instead of ending on a hard crop.

Run:  python scripts/gen_portrait.py [--preview out.png]
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'public/images/profile/marc-muntane.jpg'
TARGET = ROOT / 'public/images/profile/marc-ascii.png'
SIZE = 256
# Square crop around head and shoulders (x, y, side) in source pixels, so the
# face gets as many character cells as the stage allows.
CROP = (24, 12, 416)


def subject_mask(rgb: np.ndarray) -> np.ndarray:
    lum = rgb @ np.array([0.299, 0.587, 0.114])
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    warmth = rgb[..., 0] - rgb[..., 2]
    # The wall is light and neutral (slightly warm near the floor, slightly
    # blue in the shadow); skin is clearly red over blue.
    wall = (lum > 0.45) & (sat < 0.14) & (warmth < 0.12)

    labels, _ = ndimage.label(wall)
    border = np.unique(np.concatenate([labels[0, :], labels[:, 0], labels[:, -1]]))
    border = border[border > 0]
    background = np.isin(labels, border)

    # Wall-coloured pixels never belong to the person, even when the flood
    # fill could not reach them (the strip over the shoulders); enclosed ones,
    # like the whites of the eyes, come back with the hole filling below.
    lit_wall = (lum > 0.62) & (sat < 0.16) & (warmth < 0.16)
    person = ~background & ~wall & ~lit_wall
    person = ndimage.binary_opening(person, iterations=2)
    person = ndimage.binary_closing(person, iterations=3)
    person = ndimage.binary_fill_holes(person)

    # Keep the largest blob only (stray dark specks on the wall go away).
    labels, count = ndimage.label(person)
    if count > 1:
        sizes = ndimage.sum(person, labels, range(1, count + 1))
        person = labels == (int(np.argmax(sizes)) + 1)

    mask = ndimage.gaussian_filter(person.astype(float), 1.2)

    # Dissolve the shoulders towards the bottom edge.
    height = mask.shape[0]
    rows = np.linspace(0, 1, height)[:, None]
    fade = np.clip((0.99 - rows) / 0.24, 0, 1) ** 1.6
    return np.clip(mask * fade, 0, 1), person


def local_tone(rgb: np.ndarray, mask: np.ndarray) -> np.ndarray:
    lum = rgb @ np.array([0.299, 0.587, 0.114])
    # Unsharp-style local contrast so brows, eyes, nostrils and lips read in
    # ten glyphs, then stretch the subject to the full range.
    blur = ndimage.gaussian_filter(lum, 14)
    detail = lum + 0.9 * (lum - blur)
    inside = mask > 0.5
    low, high = np.percentile(detail[inside], [1.5, 99.2])
    tone = np.clip((detail - low) / (high - low), 0, 1)
    return tone


def edges(tone: np.ndarray, mask: np.ndarray, person: np.ndarray) -> np.ndarray:
    # Features inside the subject, plus the silhouette of the head; the faded
    # shoulders get no outline, so the bust dissolves instead of ending on a rule.
    smooth = ndimage.gaussian_filter(tone, 1.2)
    inner = np.hypot(ndimage.sobel(smooth, axis=1), ndimage.sobel(smooth, axis=0))
    inner *= ndimage.binary_erosion(person, iterations=4)
    outline = ndimage.gaussian_filter(person.astype(float), 1.5)
    outline = np.hypot(ndimage.sobel(outline, axis=1), ndimage.sobel(outline, axis=0))
    rows = np.linspace(0, 1, person.shape[0])[:, None]
    outline *= np.clip((0.78 - rows) / 0.1, 0, 1)
    inner /= np.percentile(inner[person], 99.5) or 1
    outline /= outline.max() or 1
    # The features are carried by tone; only the silhouette and the strongest
    # inner edges (brows, eyes, lips) are drawn as lines.
    return np.clip(np.maximum(np.clip(inner - 0.55, 0, 1) * 1.6, outline), 0, 1)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--preview', type=Path)
    args = parser.parse_args()

    x, y, side = CROP
    photo = Image.open(SOURCE).convert('RGB').crop((x, y, x + side, y + side))
    rgb = np.asarray(photo, dtype=float) / 255
    mask, person = subject_mask(rgb)
    tone = local_tone(rgb, mask)
    edge = edges(tone, mask, person)

    def fit(channel: np.ndarray) -> np.ndarray:
        image = Image.fromarray(np.uint8(np.clip(channel, 0, 1) * 255))
        return np.asarray(image.resize((SIZE, SIZE), Image.LANCZOS), dtype=np.uint8)

    colour = np.asarray(photo.resize((SIZE, SIZE), Image.LANCZOS), dtype=np.uint8)
    data = np.stack([fit(tone), fit(mask), fit(edge)], axis=2)
    sheet = np.concatenate([colour, data], axis=0)
    Image.fromarray(sheet).save(TARGET, optimize=True)
    print(f'wrote {TARGET.relative_to(ROOT)} {sheet.shape[1]}x{sheet.shape[0]}')

    if args.preview:
        # Light-theme and dark-theme ink side by side, for checking the mask.
        light = (1 - tone) * mask
        dark = (0.16 + 0.84 * tone) * mask
        strip = np.concatenate([mask, light, dark, edge], axis=1)
        Image.fromarray(np.uint8(strip * 255)).save(args.preview)
        print(f'preview {args.preview}')


if __name__ == '__main__':
    main()
