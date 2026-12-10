---
name: Del ruido a la forma
description: One cloud of points drawn in ASCII behind a README-set page; it opens as noise and each section gives it the shape of a real project.
colors:
  paper: "#eeece5"
  paper-raised: "#e5e2d9"
  ink: "#131312"
  ink-soft: "#2c2b28"
  muted: "#5f5c55"
  rule: "rgba(19, 19, 18, 0.15)"
  rule-strong: "rgba(19, 19, 18, 0.42)"
  signal: "#d9431a"
  signal-text: "#b23510"
  on-signal: "#ffffff"
  field-ink: "#1a1a18"
  dark-paper: "#0c0c0b"
  dark-paper-raised: "#161614"
  dark-ink: "#eae8df"
  dark-ink-soft: "#cfccc2"
  dark-muted: "#9b988e"
  dark-rule: "rgba(234, 232, 223, 0.14)"
  dark-rule-strong: "rgba(234, 232, 223, 0.4)"
  dark-signal: "#ff6a3d"
  dark-signal-text: "#ff7a50"
  dark-on-signal: "#0c0c0b"
  dark-field-ink: "#eae8df"
typography:
  display:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "clamp(2.6rem, 5.6vw, 5.4rem)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "clamp(2.1rem, 4.6vw, 4rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
  title:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "clamp(1.75rem, 2.9vw, 2.6rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  figure:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "clamp(1.6rem, 2.6vw, 2.35rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "\"tnum\" 1"
  lead:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.3vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
  control:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.85rem"
    fontWeight: 500
    lineHeight: 1
rounded:
  none: "0px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3.5rem)"
  gap: "clamp(1rem, 2vw, 2rem)"
  shell: "1440px"
  header: "64px"
  section: "clamp(6rem, 16vh, 11rem)"
components:
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.control}"
    rounded: "{rounded.none}"
    padding: "0 1.25rem"
    height: "48px"
  button-ink-hover:
    backgroundColor: "{colors.signal-text}"
    textColor: "{colors.on-signal}"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.none}"
    padding: "0 1.25rem"
    height: "48px"
  button-outline-hover:
    textColor: "{colors.signal-text}"
  nav-toggle:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 0.7rem"
    height: "36px"
  tag:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.3rem 0.6rem"
  figure-caption:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
  figure-caption-label:
    textColor: "{colors.signal-text}"
    typography: "{typography.label}"
---

# Design System: Del ruido a la forma

## Overview

**Creative North Star: "The README Figure"**

The whole site is one instrument: a single cloud of points (14,000 on wide screens, 7,000 under 700px) lives on a fixed WebGL canvas behind the page and is drawn as ASCII in the site's own mono face. It opens as noise, gathers into a portrait, and every section after that asks the same points to take the shape of a real piece of work: Rutia's routes over the provinces, the data-centre map's scored municipalities as bars, a Klime garment, a product window, a forecast with its uncertainty band, a stack of services, a trajectory helix, the academic record, and finally the MM signature. Switching sections is a physical morph (each point chases its target on a damped spring), not a cut.

The page around the field is set like a GitHub README: JetBrains Mono for headings, labels, figures and controls; Schibsted Grotesk only for running prose; box-drawing rules, `+` corner marks, `>` and `[ ]` cursor glyphs, square corners, hairline rules, and one accent that is the field's own signal colour. Figures are captioned like a paper ("fig. N" in the accent, then a plain sentence that interpolates live numbers such as the point count or the 46 routes). Density is calm: half the grid is prose and evidence, the other half is the drawing.

Light and dark are equal citizens (warm paper with near-black ink, or near-black paper with warm-white ink), chosen from the stored preference or the system. Everything decorative degrades: with reduced motion the field holds still and text does not decode; without WebGL the field is switched off and the stages collapse to their content.

**Key Characteristics:**
- One shared point cloud, one figure per section, morphing between them.
- Glyph-measured ASCII: tones from ` .:-=+*#%@`, line glyphs `-/|\` where points run in one direction, digits under the cursor lens.
- Mono for structure, grotesk for prose; no third face.
- One accent (signal vermilion) shared by the field and the interface.
- Square corners, hairline rules, zero shadows.
- Trilingual parity (ES / CA / EN); every caption and label exists in all three.

## Colors

Warm paper and near-black ink, with a single vermilion signal that belongs to the field and is borrowed sparingly by the interface.

### Primary
- **Signal Vermilion** (`signal`; dark `dark-signal`): the field's accent ink. Travelling pulses on routes, the forecast and its band, viable CPD sites, status lights, the lens rim; in the interface it is the scroll-progress bar, the section-rule `+`, the active nav `>`, the focus ring, text selection, the caret and the active CV-language underline. Fills and strokes only.
- **Signal Text** (`signal-text`; dark `dark-signal-text`): the darker sibling that passes contrast as text on paper. Used for "fig. N" labels, the hero role line, project numbers, log periods, `+` bullets, `[ ]` around the active language, and every hover state that turns text or a button to the accent.

### Neutral
- **Paper** (`paper`; dark `dark-paper`): the page and the solid ground behind any block that must stay legible over the field (index rows, tags, outline buttons, the email block).
- **Raised Paper** (`paper-raised`; dark `dark-paper-raised`): the single tonal step up; hover on index and selector rows, the CV preview stage, image frames.
- **Ink** (`ink`; dark `dark-ink`): headings, primary text, the solid button, the brand mark.
- **Soft Ink** (`ink-soft`; dark `dark-ink-soft`): secondary prose (descriptions, evidence, tags, the hero hint).
- **Muted** (`muted`; dark `dark-muted`): mono metadata, nav links at rest, captions, `dt` labels.
- **Rule / Strong Rule** (`rule`, `rule-strong` and dark variants): hairlines. `rule` separates rows; `rule-strong` opens and closes a block and draws the corner marks and the box-drawing section rule.
- **Field Ink** (`field-ink`; dark `dark-field-ink`): the colour the WebGL atlas is stamped in, read from CSS at runtime, drawn at 0.88 opacity on light and 0.92 on dark.

### Named Rules
**The One Signal Rule.** Vermilion is the only hue in the system, and it is the field's colour first. The interface uses it for state (active, focus, hover, progress) and for figure numbering, never as a fill area larger than a button.

**The Text-Grade Accent Rule.** When the accent is text, use `signal-text`, not `signal`; `signal` is reserved for strokes, bars, fills and glyphs where contrast against paper is not a reading problem.

**The Photo-Only Colour Rule.** The only full colour on the page is the photograph: the lens reveals the portrait's own colour behind its digits, and project screenshots develop from ASCII into the real image. The system never invents other hues.

## Typography

**Display Font:** JetBrains Mono (400, 500, 700 via next/font, `--font-mono`), with ui-monospace, SFMono-Regular, Menlo, Consolas, monospace
**Body Font:** Schibsted Grotesk (400, 500, 600 via next/font, `--font-sans`), with system-ui, sans-serif
**Label/Mono Font:** JetBrains Mono, the same face the field's glyph atlas is rasterised in

**Character:** The mono face is the world itself: the same glyphs draw the portrait, the headings and every label, so type and image are one material. Schibsted carries only sentences a person reads for meaning, which keeps long prose humane.

### Hierarchy
- **Display** (700, clamp(2.6rem, 5.6vw, 5.4rem), 0.98, -0.04em): the name in the hero only, one line per word-group, decoding in on load. Under 600px it drops to clamp(2.2rem, 11vw, 3rem).
- **Headline** (700, clamp(2.1rem, 4.6vw, 4rem), 1, -0.04em): section titles and the contact heading (clamp(2.4rem, 5vw, 4.6rem)); balanced wrap; decode out of the glyph ramp when they enter view.
- **Title** (700, clamp(1.75rem, 2.9vw, 2.6rem) to clamp(2rem, 3.8vw, 3.4rem), ~1, -0.04em): project titles, discipline titles, the master's card, the CV summary heading.
- **Figure** (700, clamp(1.6rem, 2.6vw, 2.35rem), 1, tabular numerals): the three project facts, labelled underneath in muted mono.
- **Lead** (Schibsted 400, clamp(1.0625rem, 1.3vw, 1.1875rem), 1.55): section and project summaries, max 56 to 58ch. The hero thesis runs larger (clamp(1.2rem, 1.65vw, 1.5rem), 1.38).
- **Body** (Schibsted 400, 1.0625rem, 1rem under 600px, 1.6): running text, max 46 to 52ch.
- **Label** (mono 400 to 500, 0.7 to 0.8rem): captions, metadata, `dt`, nav (0.8125rem), periods. Sentence or lower case, default tracking.

### Named Rules
**The Two Voices Rule.** Mono for anything structural (headings, labels, numbers, controls, captions); Schibsted for prose sentences. A heading is never set in the grotesk and a paragraph is never set in mono.

**The Tight Mono Rule.** Mono at heading size always takes -0.04em tracking and weight 700; at label size it keeps default tracking.

## Layout

A centred shell of `min(1440px, 100%)` with a fluid gutter and a fluid column gap. Every major block is a 12-column grid split roughly in half: prose and evidence on one side, a figure stage on the other. Projects alternate sides (odd rows prose-left, even rows prose-right); experience puts the stage at the end, education at the start, expertise keeps the stage left with disciplines in columns 8 to 12. The fixed header is 64px (58px under 900px), translucent paper with a 12px backdrop blur, a hairline bottom rule and a 2px scroll-driven signal progress line.

Stages are empty reserved boxes: the WebGL canvas behind the page draws the figure into their rectangle. On desktop they are sticky (top: header + 7 to 9vh, height 100svh minus header minus 18 to 22vh, max 720 to 820px), so the figure holds while its section scrolls past; expertise disciplines are each ~82svh tall so each one switches the figure in turn. Vertical rhythm is generous: sections open with `clamp(6rem, 16vh, 11rem)`, projects sit `clamp(7rem, 18vh, 13rem)` apart.

Responsive behaviour:
- **≤1100px:** nav links collapse into a 44px menu button; the open menu is a full-width paper sheet of 52px mono rows divided by rules; theme and motion toggles shrink to 40px squares.
- **≤900px:** every grid becomes one column; stages stop being sticky and become inline boxes (72vw tall, 260 to 520px) placed above their prose; the hero stacks the portrait (46svh, min 300px) above the copy, with the availability status under the actions; expertise moves a 68vw stage into each discipline; the key hint and scroll cue disappear.
- **≤700px (phones):** a figure between paragraphs is a grey smudge at this size, so the field changes role. The portrait opens the page as a poster: an edge-to-edge stage (60svh, 340 to 560px) whose figure covers it (`--field-fit: cover` crops the photo's empty sides), with the name rising into the shoulders over a 2.5rem fade of paper and a touch hint above it; a finger on the portrait moves the lens, which wanders on its own again 1.6s after the finger lifts. Every other section except the contact lists the fixed screen stage (`#stage-screen`, the viewport under the header) last in its `data-stage`, and its own frames are hidden, so its figure is drawn across the whole screen behind the text at 0.2 opacity (0.22 dark; `html[data-field-stage='screen']`). Each time that backdrop changes, `FieldLabel` shows its caption for 4.2s in a paper chip at the foot of the screen. The signature keeps its frame at full strength, so the page ends on Marc's mark as it began on his face.
- **≤600px:** body drops to 1rem; the header contact chip and brand wordmark hide; hero actions go full width; the signature stage gains a 4.5rem bottom margin so its caption clears the footer; spec rows and log entries stack label over value.

### Named Rules
**The Half-and-Half Rule.** A section that has a figure gives it half the grid and never overlaps text onto it; prose sits on solid paper beside the drawing, not on top of it. Phones are the one exception, and only at backdrop strength: there the figure is a 0.2-opacity texture behind the text, never an inked drawing under it.

## Elevation & Depth

Flat. There are no drop shadows anywhere. Depth comes from three things only: the z-order of the fixed field (z 0) under the content (z 1) under the header (z 50); one tonal step (`paper` to `paper-raised`); and hairline rules. The only `box-shadow` values in the build are inset hairlines acting as borders (the header and open-menu bottom rules, the 2px signal underline on the active CV language).

### Named Rules
**The Paper Ground Rule.** Any block that must be read over the field (index rows, tags, buttons, the email block, the master's card) gets a solid `paper` background, not a blur or a shadow. The header is the one translucent surface (84% paper, 12px blur).

## Shapes

Every corner is square (0px). Form is drawn with characters: `+` marks at the four corners of each figure stage (mono 0.875rem, `rule-strong`, offset half an em outside the box), a section rule made of a signal `+` followed by a run of `─` box-drawing characters, `+` bullets for evidence and facts, `>` for active rows and links, `[ ]` around the active language, `↳` before the hero hint. Lines are 1px hairlines; the only heavier lines are the 2px progress bar and the 2px ASCII-image scan line, both in signal. The brand mark is the MM monogram drawn as a single route (square caps, miter joins) ending in a signal dot; the field's last figure draws the same path.

## Components

### The ASCII Field (signature)
A fixed full-viewport WebGL canvas (three.js) rendered in three passes. Pass 1 draws every point as one pixel into a target where one pixel is one character cell, accumulating ink (alpha), accent share (red) and doubled-angle direction (green and blue). Pass 2 decides each cell: a line glyph (`-` `/` `|` `\`) where the points run coherently in one direction, otherwise a tone glyph chosen from a 32-step lookup sorted by the measured ink coverage of each glyph in the mono face; under the cursor lens (118px radius on desktop, 84px under 700px) cells become digits and, on the portrait, reveal the photo's own colour, with a drawn rim so the lens reads as a lens. Pass 3 stamps each cell from a glyph atlas rasterised at weight 500 in the site's mono font, coloured `field-ink` mixed toward `signal`. Forms carry per-point weight, signal, arc (for travelling pulses) and direction. On touch the lens wanders the portrait by itself.

The portrait is not a live photo: `scripts/gen_portrait.py` crops the source to head and shoulders, flood-fills away the light wall, feathers the shoulders out and writes one 256x512 texture (top half colour for the lens; bottom half tone, subject mask and Sobel edge strength), so contours become line glyphs and skin stays quiet.

### Figure Stage and Caption
- **Frame:** an empty `figure` with four `+` corner marks; no border, no fill.
- **Caption:** below the frame, mono 0.75rem in `muted`, led by "fig. N" in `signal-text`, followed by one plain sentence that may interpolate live numbers; the sentence decodes in.
- **Field off:** the stage collapses to auto height, loses its corners and the caption flows statically.

### Decode Text
Headings, the hero name and captions resolve out of the scramble set `·:-=+*#%@01`. The real text is always in the DOM for assistive technology; only an `aria-hidden` copy scrambles, and only when motion is on.

### Buttons
- **Shape:** square (0px), 48px tall, 1px ink border, mono 0.85rem weight 500, trailing 17 to 18px line icon.
- **Primary (`button-ink`):** ink fill, paper text. Hover turns fill and border to `signal-text` with `on-signal` text.
- **Outline (`button-outline`):** paper fill, ink text and border. Hover turns border and text to `signal-text`.
- **Hover motion:** the icon nudges 2px up and right on the house ease; colour transitions at 0.2s.
- **Header contact:** a compact 36px ink chip with the same hover.

### Tags
Stack and skill chips: 1px `rule` border, paper fill, mono 0.75rem in `ink-soft`, 0.3rem by 0.6rem padding, 0.4rem gaps, square.

### Index and Selector Rows
The project index and the CV format selector are rule-divided mono rows. Hover lifts to `paper-raised` (the index also gains 0.75rem inline padding); the active row is marked with a `>` in `signal-text` before its key. The experience log uses the same row language with a 13ch period column in `signal-text` and tabular numerals.

### Navigation
Mono 0.8125rem links in `muted`; hover and active go to `ink`, and the active link grows a signal `>` to its left. The language switch is lowercase `ca es en` with the active one bracketed `[es]` in `signal-text`. Pause and theme are 36px bordered square toggles with a small signal glyph; the motion toggle gains a signal border when pressed.

### Project Facts
A three-column strip between two strong rules, columns divided by hairlines; each cell is a Figure-scale number above a muted mono label.

### ASCII Image
Project screenshots and the CV preview print first as ASCII on a 2D canvas and then develop top to bottom behind a 2px signal scan line, finishing as the real image inside a 1px `rule` frame.

## Do's and Don'ts

### Do:
- **Do** give every new section one figure for the shared point cloud and a "fig. N" caption with a plain-sentence description in all three languages.
- **Do** set headings, labels, numbers and controls in JetBrains Mono (700 and -0.04em at heading size) and prose in Schibsted Grotesk.
- **Do** use `signal-text` for accent text and `signal` for strokes, bars and glyphs.
- **Do** keep corners square and separate content with 1px `rule` / `rule-strong` hairlines.
- **Do** put solid `paper` behind any block that is read over the field.
- **Do** draw structure with characters: `+` corners, `─` rules, `+` bullets, `>` active markers, `[ ]` for the active option.
- **Do** keep every effect optional: honour `prefers-reduced-motion` and the in-page pause, keep real text in the DOM under decoded copy, and let `data-field="off"` collapse stages cleanly.
- **Do** keep touch targets at 44px minimum on phones.

### Don't:
- **Don't** add a second accent hue, gradients or glows; the photograph is the only full colour on the page.
- **Don't** add drop shadows or rounded corners.
- **Don't** overlay prose on a figure stage or place a figure inside a card.
- **Don't** set prose paragraphs in mono or headings in the grotesk.
- **Don't** add mono labels above headings as section kickers; a section opens with its rule and its title.
- **Don't** draw a section's picture as a static image or SVG illustration when the field can draw it; it is a form of the shared cloud.
