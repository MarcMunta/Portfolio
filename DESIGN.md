---
name: Plano secuencia
description: The page is one continuous shot printed in ASCII characters. Scrolling moves the camera; one wide typeface is set over it.
colors:
  paper: "#f1efe9"
  ink: "#131418"
  room: "#0b0b0e"
  light: "#f4f0e9"
  net-light: "#e6eafb"
  net-dark: "#060a20"
  rutia-light: "#f6ead3"
  cpd-light: "#dff0e7"
  arch-light: "#fbe3cf"
typography:
  name:
    fontFamily: "Mona Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "min(calc((100vw - 2 * gutter) / 7.05), 34vh)"
    fontWeight: 850
    fontStretch: "112%"
    letterSpacing: "-0.045em"
  title:
    fontFamily: "Mona Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(3.25rem, fit to the column, 17rem)"
    fontWeight: 800
    letterSpacing: "-0.035em"
  result:
    fontFamily: "Mona Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 3.5vw, 3.5rem)"
    fontWeight: 500
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Mona Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 450
spacing:
  gutter: "clamp(1.25rem, 4.2vw, 4.5rem)"
---

# Design System: Plano secuencia

## Overview

One shot, no cuts. The camera starts on Marc's face, goes in through the eye, and comes out of it at the end. In between it crosses a neural network, the routes of Rutia, the towers of the data-centre map, an interface, a garment and an arch. Everything is printed with the same 95 characters, and the visitor moves the camera by scrolling.

| Section | Scene | What it shows |
| --- | --- | --- |
| `#hero` | `face` | The portrait; scrolling goes into the eye |
| `#ai`, `#ask` | `net` | A network; a question sends a pulse through it |
| `#app-rutia` | `rutia` | Spain in relief with the routes lit |
| `#app-cpd` | `cpd` | Towers by municipality, height is the score |
| `#frontend` | `screen` | An interface in layers that closes and turns into a phone |
| `#app-klime` | `klime` | The hoodie |
| `#contribute` | `arch` | Stones that close an arch with the last piece |
| `#experience` | `years` | The year being read |
| `#cv` | `calm` | Almost nothing, so the documents lead |
| `#contact` | `farewell` | Back out to the portrait |

Routes, municipalities, scores and years are real data. The relief of Spain, the network and the interface are illustrations.

## Colour

Every scene names five tones the film prints with (`--ground --low --mid --high --accent`) and the colours of its text (`--ink --soft --line --button --on-button --mark`), once for light and once for dark. They live at the top of `globals.css`; the film reads them from there.

- Light theme: ink on coloured paper, and the interface scene is the dark one. Dark theme: light in a dark room, and the interface scene is the white flash.
- When the ground is light the scene is printed (dark is ink, no glow). When it is dark, light draws it.
- Text keeps 4.5:1, and large text 3:1, against its ground in both themes.

## Type

- Mona Sans for everything that is read. Titles open from narrow to wide as they arrive (`font-stretch`); nothing else animates its letters.
- JetBrains Mono exists only inside the canvas. No monospace in the page.
- In copy, `*word*` marks the heavy word (`Weighted`).
- No labels above headings and no numbers before them.

## The portrait

The face has to look like Marc. That rules everything else:

- It is printed flat, in the colours of the photograph, with no relief and no distortion. The light theme lifts the skin a little because characters lay more ink than the tone asks for.
- It is solid. Hair, shirt and shoulders always stay lighter than the dark ground, the space between characters is filled with their own colour, and where text or the edge of the photograph begins the body fades out smoothly. No holes, no torn edges. In code: `whole`, `wash` and `uFade` in `scenes/face.js`.
- On a phone the face takes the room left above the text, so nothing covers it.
- It is always type: the photograph itself never shows through. The pointer only turns the light.
- Any change to the engine or the portrait is checked against the photograph, side by side, in both themes.

## The film

`src/lib/film/` holds the engine, the shaders and one file per scene. `src/components/film/Film.jsx` drives it.

- A scene is rendered at 4 x 6 pixels per cell. Each cell picks the character whose shape is closest, comparing six regions.
- Where one scene takes over from the next, cells join in blocks of 2, 4, 8 and 16 and print one large character: a torn wave of type that travels with the section boundary.
- `data-scene` marks a shot. `data-quiet` keeps characters away from text. `data-mark` pins a label to a point of the scene. `data-year` tells the career scene which year is being read. `data-front` marks where the text starts, so the portrait can use the room above it. `data-fade` text leaves before it reaches the portrait.
- A new text block over a scene needs `data-quiet`, or it will be printed over.
- The films in the profile README (MarcMunta/MarcMunta, `tools/film`) are shot with this engine and these scenes. `cell` in `createFilm` and `frame` in the arch exist for them. After changing a scene, film them again.

## The network that answers

`#ask` runs a small attention network trained for this page: `scripts/ask/` (questions, training) writes `public/models/ask.bin` and `src/lib/ask/card.json`. It chooses among written answers, shows how much each word weighed, and has a topic for what is not in the portfolio. The figures on the page come from the card. `EXAM` in `questions.py` is never used to train or to tune.

## Layout

- On a desktop the text takes one side and the camera frames its subject on the other. Upright screens put the subject above and the text below.
- Up to 1120px the navigation is a full-width menu.
- Keys 1, 2 and 3 go to the projects.

## Motion and fallbacks

- The page plays itself: about two seconds after the portrait appears it goes down on its own, slower where there is more text (some two and a quarter minutes from end to end). A scroll, touch, click or key takes over, and a square button in the right margin (the bottom corner on phones) stops it or sets it going again. It does not start with reduced motion, on a link to a section or when coming back from another page.
- The pause button stops everything that moves on its own; scrolling still moves the camera.
- With reduced motion there is no smoothing, no wave between scenes and no movement of its own.
- When a machine is slow, the sharpness of the characters goes down before the rhythm does.
- Without WebGL2 the opening shows the photograph and each section keeps its ground colour. No content depends on the canvas.
