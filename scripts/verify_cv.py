from __future__ import annotations

import json
import re
from pathlib import Path

import pdfplumber
from PIL import Image
from pypdf import PdfReader

from generate_cv import (
    COPY,
    EMAIL,
    GITHUB,
    LINKEDIN,
    OUTPUT_DIR,
    PAGE_H,
    PAGE_W,
    PHONE,
    PORTFOLIO,
    PUBLIC_CV_DIR,
    PUBLIC_PREVIEW_DIR,
)


ROOT = Path(__file__).resolve().parents[1]
LANGUAGES = ("es", "ca", "en")
FORMATS = ("visual", "ats")
FORBIDDEN_COPY = ("08720", "maps.google", "objetivo laboral", "soft skills", "atlas", "fichestu")


def assert_pdf_contract(path: Path, *, expected_pages: int) -> None:
    if not path.exists() or path.stat().st_size < 10_000:
        raise AssertionError(f"Missing or unexpectedly small PDF: {path}")

    reader = PdfReader(str(path))
    if len(reader.pages) != expected_pages:
        raise AssertionError(f"Expected {expected_pages} page(s) in {path}, found {len(reader.pages)}")

    for page in reader.pages:
        box = page.mediabox
        if abs(float(box.width) - PAGE_W) > 1.0 or abs(float(box.height) - PAGE_H) > 1.0:
            raise AssertionError(f"Unexpected page size in {path}")


def squeeze(value: str) -> str:
    # Canva writes the apostrophe as one of two typographic characters.
    return "".join(value.replace("–", "-").replace("’", "'").replace("ʼ", "'").split()).lower()


def assert_localized_pdf(language: str, variant: str) -> None:
    path = OUTPUT_DIR / f"cv-{language}-{variant}.pdf"
    assert_pdf_contract(path, expected_pages=1)

    with pdfplumber.open(path) as document:
        page = document.pages[0]
        text = page.extract_text() or ""
        lower_text = text.lower()
        sizes = [float(char["size"]) for char in page.chars if char.get("text", "").strip()]

    for forbidden in FORBIDDEN_COPY:
        if forbidden in lower_text:
            raise AssertionError(f"Forbidden legacy copy '{forbidden}' found in {path}")
    if not sizes or min(sizes) < 8.5:
        raise AssertionError(f"Body copy below 8.5pt in {path}: {min(sizes) if sizes else 'no text'}")

    # Both editions promise the same facts, so both are checked against them.
    copy = COPY[language]
    facts = [copy["role"], PHONE, EMAIL]
    facts += [part for period, title, company, _ in copy["experience"] for part in (period, title, company.split(",")[0])]
    facts += [part for period, title, company in copy["other"] for part in (period, title, company.split(",")[0])]
    facts += [name for name, _, _ in copy["projects"]]
    facts += [part for period, title in copy["education"] for part in (period, title)]
    facts += [term for _, terms in copy["stacks"] for term in re.split(r", | y | i | and ", terms)]
    plain = squeeze(text)
    missing = [fact for fact in facts if squeeze(fact) not in plain]
    if missing:
        raise AssertionError(f"Missing in {path}: {missing}")

    annotation_urls = {
        str(annotation.get_object().get("/A", {}).get("/URI", ""))
        for annotation in PdfReader(str(path)).pages[0].get("/Annots", [])
        if annotation.get_object().get("/A")
    }
    expected_urls = {f"mailto:{EMAIL}", GITHUB, LINKEDIN, PORTFOLIO, *(url for _, url, _ in copy["projects"])}
    missing_urls = expected_urls - annotation_urls
    if missing_urls:
        raise AssertionError(f"Missing working link targets in {path}: {sorted(missing_urls)}")

    if variant == "ats":
        order = ("profile", "stack", "experience", "projects", "education", "other", "languages", "skills")
        lines = text.splitlines()
        positions = [lines.index(copy[f"{section}_label"]) if copy[f"{section}_label"] in lines else -1 for section in order]
        if -1 in positions or positions != sorted(positions):
            raise AssertionError(f"ATS reading order is not stable in {path}: {positions}")


def assert_published_files() -> None:
    for language in LANGUAGES:
        public_names = {
            "visual": f"marc-muntane-clara-cv-{language}.pdf",
            "ats": f"marc-muntane-clara-cv-{language}-ats.pdf",
        }
        for variant, public_name in public_names.items():
            output_path = OUTPUT_DIR / f"cv-{language}-{variant}.pdf"
            public_path = PUBLIC_CV_DIR / public_name
            if output_path.read_bytes() != public_path.read_bytes():
                raise AssertionError(f"Published PDF is stale: {public_path}")

            preview_path = PUBLIC_PREVIEW_DIR / language / f"{variant}-page-1.png"
            with Image.open(preview_path) as image:
                if image.width < 1_000 or image.height < 1_400:
                    raise AssertionError(f"Preview resolution is too small: {preview_path} ({image.size})")

    general_pairs = (
        (OUTPUT_DIR / "cv-general-visual.pdf", PUBLIC_CV_DIR / "marc-muntane-clara-cv.pdf"),
        (OUTPUT_DIR / "cv-general-ats.pdf", PUBLIC_CV_DIR / "marc-muntane-clara-cv-ats.pdf"),
    )
    for output_path, public_path in general_pairs:
        assert_pdf_contract(output_path, expected_pages=3)
        if output_path.read_bytes() != public_path.read_bytes():
            raise AssertionError(f"Published multilingual PDF is stale: {public_path}")

    manifest = json.loads((PUBLIC_PREVIEW_DIR / "manifest.json").read_text(encoding="utf-8"))
    if manifest.get("version") != 2:
        raise AssertionError("CV preview manifest must use schema version 2")
    if set(manifest.get("formats", {})) != {"es", "ca", "en", "general"}:
        raise AssertionError("CV preview manifest does not list every language and general pack")


def main() -> None:
    for language in LANGUAGES:
        for variant in FORMATS:
            assert_localized_pdf(language, variant)
    assert_published_files()
    print("CV verification passed: 6 localized PDFs, 2 multilingual packs, links, reading order, and previews.")


if __name__ == "__main__":
    main()
