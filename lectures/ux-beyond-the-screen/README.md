---
title: "BI-MVT: UX beyond the screen"
type: lecture
category: UX
course: BI-MVT
tags: [ux, design-process, prototyping, creative-tech]
languages: [en, cs]
level: Intro
status: First version, Nov 2026
description: Interactive 90-minute lecture on UX, the design process and interfaces without a screen. Short talks alternate with table tasks, a six-step design speed-run in pairs and a demo round with voice, gesture, VR and other interface kinds. Bilingual slides with presenter view and timers.
open: ./
open_label: Open the slides
---

# BI-MVT: UX beyond the screen

The lecture half of the UX session in BI-MVT (FIT ČVUT), built to be interactive: no talk block is
longer than about eight minutes, and about every ten minutes the room does something. It covers what
UX is, a six-step design process the students run themselves in 25 minutes, and interfaces that are not
a classic screen. It is followed by the practice, [`workshops/redesign-lab`](../../workshops/redesign-lab/).

Slot: 90 minutes, about 30 students at tables. Language of the materials: English and Czech
in the same deck (switch with `L`).

## The plan

| Min | Slide | What the room does |
| --- | --- | --- |
| 1 | Title | Hears the deal: something to do every 10 minutes |
| 6 | Room safari | Pairs find one good and one annoying thing in the room |
| 4 + 4 | UI, UX or both? | Tables vote on five statements, then see the picture |
| 3 | Six steps, one loop | Sees the process |
| 1 + 5 + 3 + 4 + 2 + 5 + 5 | Understand, define, sketch, decide, prototype, validate | Pairs design a better school lunch for each other, with a clock for each step |
| 3 | Back to the loop | Who changed their mind after the test? |
| 4 | Stretch | A real break |
| 5 + 2 | Seven kinds of interface, deal | Hands up for what they used this week; each table gets one kind |
| 8 + 10 | Wake someone at 7:00, demos | Tables prepare a 60 second demo using only their kind; the room names one gain and one loss |
| 5 | Gained and lost | Compares the board list with the typical gains and losses |
| 5 + 2 + 3 | Ten heuristics, next, take-away | Tables pick the heuristic their kind bent most; one sentence to take away |

The minutes in `content.js` add up to 90. The presenter view shows the plan clock: ahead or behind.

## What is here

| Path | What it is |
| --- | --- |
| `README.md` | This page |
| `index.html` | Opens the deck with the shared slide engine |
| `content.js` | All the words: slides, minutes, speaker notes, English and Czech |
| `../../shared/deck/widgets.js` | The card dealer used on the "deal" slide |
| `../../shared/deck/modalities.js` | The seven interface kinds (shared with the redesign lab) |

## Using it

Open the page (`./`) from the published site or a local web server (`python3 -m http.server` in the repo
root, then `http://localhost:8000/lectures/ux-beyond-the-screen/`). Add `#presenter` for the presenter view:
notes, next slide, timer, plan clock and a button that opens the projector window. Keys: arrows, space and
page keys move, `Home` and `End` jump, `F` is fullscreen, `L` switches language. See `shared/deck/README.md`.

In the demo round and the card dealer the projector window follows the presenter window.

## Materials

For 30 students at 6 or 7 tables:

- A4 paper, about 10 sheets per table (sketches and prototypes), a few pens per table.
- Sticky notes for the last slide (optional, the back of a sheet works).
- A projector and a laptop; a visible clock or the presenter view for the time.
- Nothing needs printing.

## Editing it

All content is in `content.js`; `L(en, cs)` keeps the two languages of a line together. After an edit run
`python3 scripts/check.py`, `node scripts/audit_slides.js lectures/ux-beyond-the-screen` and click through both languages.

## Known limits

- The Czech text has not been read by another Czech speaker.
- The seven interface kinds use emoji, which look different on different systems.
- Expert definitions are paraphrased, not quoted.
- The practice is [`workshops/redesign-lab`](../../workshops/redesign-lab/); the lecture ends by pointing to it.
