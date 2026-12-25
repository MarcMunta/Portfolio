"""Builds the CV files the portfolio serves.

The visual edition is designed in Canva. Pass its PDF export with --canva to
replace it; without it, the pages already in output/pdf are used again. The ATS
edition is drawn here, in one column, with the same facts as the Canva pages.
"""

from __future__ import annotations

import argparse
import json
import shutil
from pathlib import Path

import pypdfium2 as pdfium
from pypdf import PdfReader, PdfWriter
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "output" / "pdf"
PUBLIC_CV_DIR = ROOT / "public" / "docs" / "cv"
PUBLIC_PREVIEW_DIR = ROOT / "public" / "docs" / "cv-previews"

# Page of each language in the Canva design. Page 2 is a CV for other kinds of
# work and is not published in the portfolio.
CANVA_PAGES = {"es": 1, "en": 3, "ca": 4}

PAGE_W, PAGE_H = A4
INK = HexColor("#15181A")
BODY = HexColor("#30373A")
LINE = HexColor("#BFC4C4")
TEAL = HexColor("#0F6B6B")

NAME = "Marc Muntané Clarà"
EMAIL = "marcmclara@gmail.com"
PHONE = "+34 661 184 301"
LOCATION = "Vilafranca del Penedès, Barcelona"
GITHUB = "https://github.com/MarcMunta"
LINKEDIN = "https://www.linkedin.com/in/marc-muntan%C3%A9-clar%C3%A0-ab6a0a276/"
PORTFOLIO = "https://marcmunta.github.io/Portfolio/"
RUTIA = "https://marcmunta.github.io/Proyecto-1/"
DATA_CENTRE = "https://marcmunta.github.io/Proyecto-3/"
KLIME = "https://marcmunta.github.io/Klime/"


COPY = {
    "es": {
        "role": "Desarrollador web y multiplataforma",
        "profile_label": "Perfil",
        "stack_label": "Tecnologías",
        "experience_label": "Experiencia",
        "projects_label": "Proyectos",
        "education_label": "Formación",
        "other_label": "Otra experiencia",
        "languages_label": "Idiomas",
        "skills_label": "Competencias",
        "profile": (
            "Desarrollador centrado en frontend y UI/UX. Convierto diseños en productos web y móviles "
            "accesibles y cuidados al detalle, con React, TypeScript y Flutter. Curso el máster en IA y Big Data "
            "y trabajo con Python en datos y modelos. Busco un equipo donde aportar en el diseño y el desarrollo "
            "de interfaces."
        ),
        "stacks": [
            ("Frontend", "React, TypeScript, JavaScript, HTML y CSS"),
            ("Multiplataforma", "Flutter"),
            ("Backend", "Java, Spring Boot, Laravel, FastAPI y API REST"),
            ("Datos e IA", "Python, pandas, SQL y DuckDB"),
            ("Diseño", "UI/UX, prototipado y responsive"),
            ("Sistemas", "Montaje de PC, redes y soporte"),
        ],
        "experience": [
            ("2025–2026", "Desarrollador y consultor UX", "M5 Studio, Cork, Irlanda", "Desarrollo y asesoría de flujos de UX en Flutter para web, Android e iOS. Prácticas Erasmus+, +850 h (+600 h en remoto)."),
            ("2024–2025", "Desarrollador web e informático", "Viascooter, Barcelona", "Desarrollo web y soporte informático, junto con ventas, atención al cliente y recepción. Prácticas de DAW, +350 h."),
            ("2022–2023", "Técnico informático", "Gestinet, Vilafranca del Penedès", "Soporte de software y hardware, redes, ofimática, bases de datos y gestión de empresas. Prácticas de SMX, +350 h."),
        ],
        "projects": [
            ("Rutia", RUTIA, "Reparto de comida fresca: 133 pedidos en 46 rutas, un 59,4 % más barato que un viaje por pedido. En equipo: Python, FastAPI, DuckDB, React, TypeScript."),
            ("¿Dónde construir un CPD?", DATA_CENTRE, "Puntúa las 52 provincias para instalar un centro de datos y estima en cuántos años se recupera la inversión. En equipo: Python, DuckDB, React, MapLibre."),
            ("Klime", KLIME, "Tienda de ropa en tres idiomas, con variantes, favoritos y cesta; el pago es de demostración. Proyecto propio: React, TypeScript, Supabase."),
        ],
        "school": "STUCOM, Barcelona",
        "education": [
            ("2026–2027", "Máster en IA y Big Data (en curso)"),
            ("2025–2026", "Desarrollo de Aplicaciones Multiplataforma (DAM), grado superior"),
            ("2023–2025", "Desarrollo de Aplicaciones Web (DAW), grado superior"),
            ("2021–2023", "Sistemas Microinformáticos y Redes (SMX), grado medio"),
        ],
        "other": [
            ("2022–2024", "Operario de secado", "Cales de Pachs, fábrica de cal, +800 h"),
            ("2023–2024", "Entrenador de niños de 3 a 5 años", "Marc Bartra, 9 meses"),
            ("2021–2022", "Árbitro de primaria", "Consell Esportiu, +100 h"),
        ],
        "languages": "Español (nativo), catalán (nativo), inglés (B2, intermedio alto)",
        "skills": "Comunicación, cooperación, responsabilidad, iniciativa, resolución de problemas, pensamiento crítico",
    },
    "ca": {
        "role": "Desenvolupador web i multiplataforma",
        "profile_label": "Perfil",
        "stack_label": "Tecnologies",
        "experience_label": "Experiència",
        "projects_label": "Projectes",
        "education_label": "Formació",
        "other_label": "Altra experiència",
        "languages_label": "Idiomes",
        "skills_label": "Competències",
        "profile": (
            "Desenvolupador centrat en frontend i UI/UX. Converteixo dissenys en productes web i mòbils "
            "accessibles i cuidats al detall, amb React, TypeScript i Flutter. Curso el màster en IA i Big Data "
            "i treballo amb Python en dades i models. Busco un equip on aportar en el disseny i el desenvolupament "
            "d'interfícies."
        ),
        "stacks": [
            ("Frontend", "React, TypeScript, JavaScript, HTML i CSS"),
            ("Multiplataforma", "Flutter"),
            ("Backend", "Java, Spring Boot, Laravel, FastAPI i API REST"),
            ("Dades i IA", "Python, pandas, SQL i DuckDB"),
            ("Disseny", "UI/UX, prototipatge i responsive"),
            ("Sistemes", "Muntatge de PC, xarxes i suport"),
        ],
        "experience": [
            ("2025–2026", "Desenvolupador i consultor UX", "M5 Studio, Cork, Irlanda", "Desenvolupament i assessorament de fluxos d'UX en Flutter per a web, Android i iOS. Pràctiques Erasmus+, +850 h (+600 h en remot)."),
            ("2024–2025", "Desenvolupador web i informàtic", "Viascooter, Barcelona", "Desenvolupament web i suport informàtic, juntament amb vendes, atenció al client i recepció. Pràctiques de DAW, +350 h."),
            ("2022–2023", "Tècnic informàtic", "Gestinet, Vilafranca del Penedès", "Suport de programari i maquinari, xarxes, ofimàtica, bases de dades i gestió d'empreses. Pràctiques d'SMX, +350 h."),
        ],
        "projects": [
            ("Rutia", RUTIA, "Repartiment de menjar fresc: 133 comandes en 46 rutes, un 59,4 % més barat que un viatge per comanda. En equip: Python, FastAPI, DuckDB, React, TypeScript."),
            ("On construir un CPD?", DATA_CENTRE, "Puntua les 52 províncies per instal·lar un centre de dades i estima en quants anys es recupera la inversió. En equip: Python, DuckDB, React, MapLibre."),
            ("Klime", KLIME, "Botiga de roba en tres idiomes, amb variants, preferits i cistella; el pagament és de demostració. Projecte propi: React, TypeScript, Supabase."),
        ],
        "school": "STUCOM, Barcelona",
        "education": [
            ("2026–2027", "Màster en IA i Big Data (en curs)"),
            ("2025–2026", "Desenvolupament d'Aplicacions Multiplataforma (DAM), grau superior"),
            ("2023–2025", "Desenvolupament d'Aplicacions Web (DAW), grau superior"),
            ("2021–2023", "Sistemes Microinformàtics i Xarxes (SMX), grau mitjà"),
        ],
        "other": [
            ("2022–2024", "Operari d'assecatge", "Cales de Pachs, fàbrica de calç, +800 h"),
            ("2023–2024", "Entrenador de nens de 3 a 5 anys", "Marc Bartra, 9 mesos"),
            ("2021–2022", "Àrbitre de primària", "Consell Esportiu, +100 h"),
        ],
        "languages": "Castellà (natiu), català (natiu), anglès (B2, intermedi alt)",
        "skills": "Comunicació, cooperació, responsabilitat, iniciativa, resolució de problemes, pensament crític",
    },
    "en": {
        "role": "Web and cross-platform developer",
        "profile_label": "Profile",
        "stack_label": "Technologies",
        "experience_label": "Experience",
        "projects_label": "Projects",
        "education_label": "Education",
        "other_label": "Other experience",
        "languages_label": "Languages",
        "skills_label": "Strengths",
        "profile": (
            "Developer focused on frontend and UI/UX. I turn designs into accessible, carefully finished web and "
            "mobile products with React, TypeScript and Flutter. I am studying for a master's in AI and Big Data "
            "and use Python for data and models. I am looking for a team where I can help design and build "
            "interfaces."
        ),
        "stacks": [
            ("Frontend", "React, TypeScript, JavaScript, HTML and CSS"),
            ("Cross-platform", "Flutter"),
            ("Backend", "Java, Spring Boot, Laravel, FastAPI and REST APIs"),
            ("Data and AI", "Python, pandas, SQL and DuckDB"),
            ("Design", "UI/UX, prototyping and responsive"),
            ("Systems", "PC assembly, networks, support"),
        ],
        "experience": [
            ("2025–2026", "Developer and UX consultant", "M5 Studio, Cork, Ireland", "Built and advised on UX flows in Flutter for web, Android and iOS. Erasmus+ internship, 850+ h (600+ h remote)."),
            ("2024–2025", "Web developer and IT support", "Viascooter, Barcelona", "Web development and IT support, along with sales, customer service and reception. DAW internship, 350+ h."),
            ("2022–2023", "IT technician", "Gestinet, Vilafranca del Penedès", "Software and hardware support, networks, office software, databases and business management. SMX internship, 350+ h."),
        ],
        "projects": [
            ("Rutia", RUTIA, "Fresh food delivery: 133 orders in 46 routes, 59.4% cheaper than one trip per order. Team project: Python, FastAPI, DuckDB, React, TypeScript."),
            ("Where to build a data centre?", DATA_CENTRE, "Scores Spain's 52 provinces as data centre sites and estimates the payback period. Team project: Python, DuckDB, React, MapLibre."),
            ("Klime", KLIME, "Clothing store in three languages, with variants, favourites and basket; payment is a demo. Personal project: React, TypeScript, Supabase."),
        ],
        "school": "STUCOM, Barcelona",
        "education": [
            ("2026–2027", "Master's in AI and Big Data (in progress)"),
            ("2025–2026", "Cross-Platform App Development (DAM), higher vocational diploma"),
            ("2023–2025", "Web Application Development (DAW), higher vocational diploma"),
            ("2021–2023", "IT Systems and Networks (SMX), intermediate vocational diploma"),
        ],
        "other": [
            ("2022–2024", "Drying operator", "Cales de Pachs, lime factory, 800+ h"),
            ("2023–2024", "Coach for children aged 3 to 5", "Marc Bartra, 9 months"),
            ("2021–2022", "Primary school referee", "Consell Esportiu, 100+ h"),
        ],
        "languages": "Spanish (native), Catalan (native), English (B2, upper intermediate)",
        "skills": "Communication, teamwork, responsibility, initiative, problem solving, critical thinking",
    },
}


def normalize_value(value):
    if isinstance(value, str):
        return value.replace("–", "-").replace("—", "-").replace("‑", "-")
    if isinstance(value, list):
        return [normalize_value(item) for item in value]
    if isinstance(value, tuple):
        return tuple(normalize_value(item) for item in value)
    if isinstance(value, dict):
        return {key: normalize_value(item) for key, item in value.items()}
    return value


COPY = normalize_value(COPY)


def register_fonts() -> None:
    pdfmetrics.registerFont(TTFont("Body", r"C:\Windows\Fonts\arial.ttf"))
    pdfmetrics.registerFont(TTFont("BodyBold", r"C:\Windows\Fonts\arialbd.ttf"))
    pdfmetrics.registerFontFamily("Body", normal="Body", bold="BodyBold", italic="Body", boldItalic="BodyBold")


class Column:
    """One column of text that runs down the page, with real links."""

    def __init__(self, pdf: canvas.Canvas, scale: float) -> None:
        self.pdf = pdf
        self.scale = scale
        self.x = 46
        self.width = PAGE_W - self.x * 2
        self.y = PAGE_H - 44

    def gap(self, size: float) -> None:
        self.y -= size * self.scale

    def text(self, value: str, *, size: float = 9.6, leading: float = 1.32, font: str = "Body", color=BODY, after: float = 0) -> None:
        size *= self.scale
        style = ParagraphStyle("text", fontName=font, fontSize=size, leading=size * leading, textColor=color, linkUnderline=0)
        item = Paragraph(value, style)
        _, height = item.wrap(self.width, PAGE_H)
        item.drawOn(self.pdf, self.x, self.y - height)
        self.y -= height
        self.gap(after)

    def heading(self, label: str) -> None:
        self.gap(11)
        self.text(label, size=12.4, leading=1.2, font="BodyBold", color=INK, after=3.4)
        self.pdf.setStrokeColor(LINE)
        self.pdf.setLineWidth(0.7)
        self.pdf.line(self.x, self.y, self.x + self.width, self.y)
        self.gap(4.6)


def link(url: str, label: str | None = None) -> str:
    shown = label or url.removeprefix("https://").removeprefix("www.").rstrip("/")
    return f'<a href="{url}" color="{TEAL.hexval().replace("0x", "#")}">{shown}</a>'


def draw_ats_page(path: Path, language: str, scale: float) -> float:
    copy = COPY[language]
    pdf = canvas.Canvas(str(path), pagesize=A4, pageCompression=1, lang=language, invariant=1)
    pdf.setTitle(f"{NAME} - CV")
    pdf.setAuthor(NAME)
    pdf.setSubject(copy["role"])
    pdf.setKeywords(", ".join(value for _, value in copy["stacks"]))
    column = Column(pdf, scale)

    column.text(NAME, size=23, leading=1.12, font="BodyBold", color=INK, after=1.5)
    column.text(copy["role"], size=12.6, leading=1.25, font="BodyBold", color=TEAL, after=4)
    column.text(f'{link(f"mailto:{EMAIL}", EMAIL)} | {PHONE} | {LOCATION}', size=9.4)
    column.text(f'{link(PORTFOLIO)} | {link(GITHUB)} | {link(LINKEDIN, "linkedin.com/in/marc-muntané-clarà-ab6a0a276")}', size=9.4)

    column.heading(copy["profile_label"])
    column.text(copy["profile"])

    column.heading(copy["stack_label"])
    for label, value in copy["stacks"]:
        column.text(f"<b>{label}:</b> {value}", after=0.8)

    column.heading(copy["experience_label"])
    for index, (period, title, company, description) in enumerate(copy["experience"]):
        column.gap(5 if index else 0)
        column.text(f"{title} | {company} | {period}", font="BodyBold", color=INK, after=0.6)
        column.text(description)

    column.heading(copy["projects_label"])
    for index, (name, url, description) in enumerate(copy["projects"]):
        column.gap(5 if index else 0)
        column.text(f"<b>{name}</b> | {link(url)}", color=INK, after=0.6)
        column.text(description)

    column.heading(copy["education_label"])
    for period, title in copy["education"]:
        column.text(f"<b>{title}</b> | {copy['school']} | {period}", after=0.8)

    column.heading(copy["other_label"])
    for period, title, company in copy["other"]:
        column.text(f"<b>{title}</b> | {company} | {period}", after=0.8)

    column.heading(copy["languages_label"])
    column.text(copy["languages"])

    column.heading(copy["skills_label"])
    column.text(copy["skills"])

    pdf.save()
    return column.y


def draw_ats_cv(path: Path, language: str) -> None:
    # The largest type that still leaves a bottom margin like the top one.
    for scale in (1.08, 1.06, 1.04, 1.02, 1.0, 0.98, 0.96, 0.94):
        if draw_ats_page(path, language, scale) >= 38:
            return
    raise RuntimeError(f"The {language} ATS CV does not fit on one page")


def split_canva(source: Path) -> None:
    reader = PdfReader(str(source))
    for language, number in CANVA_PAGES.items():
        page = reader.pages[number - 1]
        if COPY[language]["role"] not in (page.extract_text() or ""):
            raise RuntimeError(f"Page {number} of {source} is not the {language} CV")
        writer = PdfWriter()
        writer.add_page(page)
        writer.add_metadata({"/Title": f"{NAME} - CV", "/Author": NAME, "/Subject": COPY[language]["role"]})
        with (OUTPUT_DIR / f"cv-{language}-visual.pdf").open("wb") as stream:
            writer.write(stream)


def merge_pdfs(paths: list[Path], output: Path, subject: str) -> None:
    writer = PdfWriter()
    for path in paths:
        reader = PdfReader(str(path))
        for page in reader.pages:
            writer.add_page(page)
    writer.add_metadata({
        "/Title": "Marc Muntané Clarà - CV ES CA EN",
        "/Author": "Marc Muntané Clarà",
        "/Subject": subject,
    })
    with output.open("wb") as stream:
        writer.write(stream)


def publish_outputs() -> None:
    PUBLIC_CV_DIR.mkdir(parents=True, exist_ok=True)
    visual_names = {
        "es": "marc-muntane-clara-cv-es.pdf",
        "ca": "marc-muntane-clara-cv-ca.pdf",
        "en": "marc-muntane-clara-cv-en.pdf",
    }
    ats_names = {
        "es": "marc-muntane-clara-cv-es-ats.pdf",
        "ca": "marc-muntane-clara-cv-ca-ats.pdf",
        "en": "marc-muntane-clara-cv-en-ats.pdf",
    }
    for language in COPY:
        shutil.copy2(OUTPUT_DIR / f"cv-{language}-visual.pdf", PUBLIC_CV_DIR / visual_names[language])
        shutil.copy2(OUTPUT_DIR / f"cv-{language}-ats.pdf", PUBLIC_CV_DIR / ats_names[language])

    shutil.copy2(OUTPUT_DIR / "cv-general-visual.pdf", PUBLIC_CV_DIR / "marc-muntane-clara-cv.pdf")
    shutil.copy2(OUTPUT_DIR / "cv-general-ats.pdf", PUBLIC_CV_DIR / "marc-muntane-clara-cv-ats.pdf")


def render_preview_pages(pdf_path: Path, target_dir: Path, prefix: str) -> list[str]:
    target_dir.mkdir(parents=True, exist_ok=True)
    document = pdfium.PdfDocument(str(pdf_path))
    rendered: list[str] = []

    for page_index in range(len(document)):
        page = document[page_index]
        bitmap = page.render(scale=2.0)
        image = bitmap.to_pil().convert("RGB")
        output_path = target_dir / f"{prefix}-page-{page_index + 1}.png"
        image.save(output_path, format="PNG", optimize=True)
        rendered.append(output_path.relative_to(ROOT / "public").as_posix())
        bitmap.close()
        page.close()

    document.close()
    return rendered


def publish_previews() -> None:
    manifest: dict[str, object] = {"version": 2, "formats": {}}
    formats = manifest["formats"]

    for language in COPY:
        language_dir = PUBLIC_PREVIEW_DIR / language
        visual_pages = render_preview_pages(
            PUBLIC_CV_DIR / f"marc-muntane-clara-cv-{language}.pdf",
            language_dir,
            "visual",
        )
        ats_pages = render_preview_pages(
            PUBLIC_CV_DIR / f"marc-muntane-clara-cv-{language}-ats.pdf",
            language_dir,
            "ats",
        )
        shutil.copy2(language_dir / "visual-page-1.png", language_dir / "page-1.png")
        formats[language] = {
            "visual": {
                "pdf": f"docs/cv/marc-muntane-clara-cv-{language}.pdf",
                "pages": visual_pages,
            },
            "ats": {
                "pdf": f"docs/cv/marc-muntane-clara-cv-{language}-ats.pdf",
                "pages": ats_pages,
            },
        }

    general_dir = PUBLIC_PREVIEW_DIR / "general"
    general_visual_pages = render_preview_pages(
        PUBLIC_CV_DIR / "marc-muntane-clara-cv.pdf",
        general_dir,
        "visual",
    )
    general_ats_pages = render_preview_pages(
        PUBLIC_CV_DIR / "marc-muntane-clara-cv-ats.pdf",
        general_dir,
        "ats",
    )
    for page_index, source in enumerate(general_visual_pages, start=1):
        source_path = ROOT / "public" / source
        shutil.copy2(source_path, general_dir / f"page-{page_index}.png")
    formats["general"] = {
        "visual": {
            "pdf": "docs/cv/marc-muntane-clara-cv.pdf",
            "pages": general_visual_pages,
        },
        "ats": {
            "pdf": "docs/cv/marc-muntane-clara-cv-ats.pdf",
            "pages": general_ats_pages,
        },
    }

    PUBLIC_PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    with (PUBLIC_PREVIEW_DIR / "manifest.json").open("w", encoding="utf-8", newline="\n") as stream:
        stream.write(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")


def validate_pdfs(paths: list[Path]) -> None:
    for path in paths:
        reader = PdfReader(str(path))
        if len(reader.pages) != 1:
            raise RuntimeError(f"Expected one page in {path}, found {len(reader.pages)}")
        box = reader.pages[0].mediabox
        if abs(float(box.width) - PAGE_W) > 1.0 or abs(float(box.height) - PAGE_H) > 1.0:
            raise RuntimeError(f"Unexpected page size in {path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Marc Muntané's visual and ATS CVs.")
    parser.add_argument("--canva", type=Path, help="PDF export of the whole Canva design.")
    parser.add_argument("--no-publish", action="store_true", help="Keep outputs only under output/pdf.")
    args = parser.parse_args()

    register_fonts()
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    if args.canva:
        split_canva(args.canva)
    generated: list[Path] = []
    for language in COPY:
        ats_path = OUTPUT_DIR / f"cv-{language}-ats.pdf"
        draw_ats_cv(ats_path, language)
        generated.extend([OUTPUT_DIR / f"cv-{language}-visual.pdf", ats_path])

    validate_pdfs(generated)
    merge_pdfs(
        [OUTPUT_DIR / f"cv-{language}-visual.pdf" for language in ("es", "en", "ca")],
        OUTPUT_DIR / "cv-general-visual.pdf",
        "Multilingual visual curriculum vitae",
    )
    merge_pdfs(
        [OUTPUT_DIR / f"cv-{language}-ats.pdf" for language in ("es", "en", "ca")],
        OUTPUT_DIR / "cv-general-ats.pdf",
        "Multilingual ATS curriculum vitae",
    )
    if not args.no_publish:
        publish_outputs()
        publish_previews()
    print("Generated:")
    for path in [*generated, OUTPUT_DIR / "cv-general-visual.pdf", OUTPUT_DIR / "cv-general-ats.pdf"]:
        print(path)


if __name__ == "__main__":
    main()
