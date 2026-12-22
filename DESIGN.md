---
name: Dos tintas
description: A run of posters on coloured paper, each with a lit 3D figure printed in ASCII with a dark ink and a light one.
colors:
  signal-paper: "#f04a1d"
  signal-ink: "#0e0a08"
  signal-title: "#fff6ea"
  paper: "#eeeeec"
  paper-ink: "#0e0e0d"
  paper-accent: "#c2340c"
  night-paper: "#0e0e0d"
  night-ink: "#f0eee8"
  night-accent: "#ff6a3d"
  stone-paper: "#b3b4b0"
  stone-ink: "#0e0e0d"
  stone-accent: "#7d1f02"
typography:
  display:
    fontFamily: "Special Gothic Expanded One, Arial Black, sans-serif"
    fontSize: "clamp(2.3rem, 7vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.96
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Special Gothic Expanded One, Arial Black, sans-serif"
    fontSize: "clamp(1.4rem, 2.9vw, 2.6rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1.1rem, 1.5vw, 1.35rem)"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  caption:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3.5rem)"
  gap: "clamp(1rem, 2.4vw, 2.5rem)"
  shell: "1600px"
  header: "64px"
components:
  button-solid:
    backgroundColor: "{colors.paper-ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0 1.35rem"
    height: "52px"
  button-line:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
    padding: "0 1.35rem"
    height: "52px"
---

# Design System: Dos tintas

## Overview

The page is a run of posters on coloured paper. On each sheet a lit 3D scene is printed as text in two inks, the way a drawing on toned paper uses charcoal and chalk: whatever is darker than the paper is printed in the dark ink, whatever is lighter in the light one, and the paper itself is the middle tone. It opens with Marc's face on vermilion and closes on the same paper with his monogram cut in solid.

Two materials carry everything. The figures are fine grain (JetBrains Mono, about 20,000 characters per window). The headings are the opposite: solid slabs in Special Gothic Expanded One. Schibsted Grotesk sets every sentence.

## Papers

A sheet is any element with `data-ground`. It redefines the text colours and, as `--field-*`, the inks and the lightness (`--field-tone`) its figures are printed with. The engine reads them from CSS, so a figure crossing from one sheet to the next changes ink at the edge. The header copies the paper it passes over (`data-over`).

| Paper | Where | Light theme | Dark theme |
|---|---|---|---|
| `signal` | Hero, Systems, Contact | Vermilion, black text, cream titles | Near black, vermilion titles; mid tones print in vermilion |
| `paper` | Index, CPD, Experience, CV | Neutral white, black text | Charcoal, bone text |
| `night` | Rutia, Data, Education | Near black, bone text | Black |
| `stone` | Klime, Product | Mid grey, printed with black and white | Dark grey |

Rules:
- Body text keeps 4.5:1 on its paper. Cream on vermilion is 3.4:1, so it is only for titles.
- `--accent` is the accent as text; `--signal` is a fill, for the hover of index rows and links.
- Vermilion is the only hue. Screenshots and the photograph under the lens bring their own colours.

## Type

- **Slab** (`--font-slab`): name, section and project titles, figures, places in the log, the email. Never below 1.1rem, never above 6rem, tracking -0.02 to -0.03em.
- **Text** (`--font-body`): everything read as a sentence, plus navigation, buttons and labels. Measure under 60ch.
- **Mono** (`--font-code`): figure captions, periods, keys. It is the type the figures are printed with, so it is never a heading and never prose.

No labels above headings: a section opens with its title.

## Layout

- Shell of 1600px with a fluid gutter. Papers and figures run edge to edge.
- **Hero:** the portrait fills the right 56% and is cropped by the bottom edge. The name reaches the face without covering it.
- **Chapters:** each application has a full-screen poster (title top left, summary and actions bottom left, data bottom right, figure behind) and then a body with the real screen at full width, the evidence and the role. Text never sits on a figure.
- **Disciplines:** three papers side by side; the one under the pointer or holding focus grows. The text column has a fixed width, so it does not reflow while the panels move.
- **Experience and studies:** typography only. Not every section needs a figure.
- **Up to 1180px** the navigation moves into the menu and the contact buttons wrap.
- **Up to 900px** posters stack: title, figure across the whole width, caption, data, summary. Figures stay at full strength, never as a backdrop behind text.
- **Up to 600px** main actions go full width and the brand is reduced to the monogram.

Separation is by paper and by rules: 3px to open a block, 1.5px between rows. No shadows, no radius, no cards.

## The field

`src/components/ascii/AsciiField.jsx` finds the stages (`data-figure`) and the papers (`data-ground`) and hands their rectangles to `src/lib/ascii/engine.js` every frame. The canvas is fixed between the papers (z -1) and the text (z 1), so a section must not create a stacking context.

1. **Scene.** Each visible figure renders its own small scene at 4x6 pixels per character: light in red, accent in green, how assembled it is in blue, coverage in alpha.
2. **Cells.** Each cell is compared with its paper to choose the ink, split in six regions, and given the printable ASCII character whose own ink is closest to those six values.
3. **Print.** Characters are stamped from an atlas set in JetBrains Mono 600 over a thin wash of the same ink, which gives masses their weight.

Figures live in `src/lib/ascii/figures/` and are built when first needed or while the page is idle:
- **0 Portrait and 3 Klime:** a photograph with a soft relief, so they turn a few degrees and catch the light (`scripts/gen_sheets.py`).
- **1 Rutia:** the real routes over a relief of Spain. The ranges are placed by hand as an illustration, not a survey.
- **2 CPD:** the 28 scored municipalities as towers; height is the score, vermilion the viable ones.
- **4 Product, 5 Data, 6 Systems, 7 Signature:** lit solids. The data series are an illustration.

Motion:
- A figure gathers out of drifting characters in 1.5s when a third of its stage is on screen, and lets go when it leaves.
- Figures sway slowly and lean towards the pointer.
- On the portrait the pointer is a lens on the original photograph. On touch the lens follows the finger, and crosses the face by itself when nobody holds it.
- The pause button and `prefers-reduced-motion` hold everything still, fully assembled.
- Without WebGL the hero shows a still print (`src/app/portrait.webp`) and the other stages close up.

## Components

- **Buttons:** 52px, square, 1.5px border. Solid inverts on hover, line fills with ink.
- **Rows** (index, master projects, CV format): full-width, separated by rules; on hover the row fills and its content steps in.
- **ASCII image:** screenshots print as characters and develop top to bottom behind a vermilion line.
- **Caption:** "fig. N" plus one sentence that says what the figure is, in the three languages. It decodes when it enters view; headings do not.

## Do

- Give a new figure real data or a real object, light it, and check that it reads at 390px.
- Choose the paper first: it decides the inks.
- Write every caption and label in Spanish, Catalan and English.

## Don't

- Don't put text over a figure, or a figure behind text.
- Don't add a second hue, gradients, shadows, rounded corners or glass.
- Don't set headings in mono or prose in slab.
- Don't add a figure to a section that is a list.
