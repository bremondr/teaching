---
title: "BI-MVT: Redesign lab"
type: workshop
category: UX
course: BI-MVT
tags: [ux, design-process, prototyping, creative-tech]
languages: [en, cs]
level: Intro
status: First version, Nov 2026
description: 90-minute practice in two rounds. Teams of five redesign a real campus or everyday thing for an interface that is not a screen (voice, gesture, tangible, VR, watch and more), test it silently with strangers, then rebuild it for a second kind. Bilingual facilitation deck with timers and card dealer, plus a small print kit.
open: ./
open_label: Open the facilitation deck
---

# BI-MVT: Redesign lab

The practice half of the UX session in BI-MVT (FIT ČVUT). It follows the lecture
[`ux-beyond-the-screen`](../../lectures/ux-beyond-the-screen/) and uses what students saw there: a six-step design
process and seven kinds of interface that are not a screen. Teams of five draw a brief (a real thing that works badly: an
entrance gate, a parcel locker, a pedestrian crossing), get an interface kind, understand the user by interviewing other
students, sketch, build a paper or role-play prototype and test it with strangers who stay silent as hosts. Then they
take the next team's kind and do the same thing again, and compare.

Slot: 90 minutes, about 30 students at 6 tables. Language of the materials: English and Czech in the same deck
(switch with `L`) and on the printed cards. There is no twist round: the second round is the twist.

## The plan

| Min | Slide | What the room does |
| --- | --- | --- |
| 3 | Welcome | Three rules: make something testable, use paper, watch don't explain |
| 4 + 2 | Draw a brief, deal round 1 | Each team draws a brief card and gets an interface kind |
| 3 + 5 + 3 | Understand, interviews, define | Questions, two students interview others, one sentence about the user |
| 3 + 4 | Sketch alone, choose together | Four ideas each, then one path in four boxes |
| 10 + 4 | Build round 1, interface card | A prototype that a stranger can try, and the card that explains it |
| 5 + 5 | Test round 1 | Half of the team visits the next table, then they swap; hosts stay silent |
| 3 + 2 | I like, I wish, what if; pass the kind on | Notes from the test; each table takes the kind of the table before |
| 10 + 4 | Build round 2, interface card 2 | The same problem for a new kind; what changed since round 1 |
| 6 + 6 | Test round 2 | Visitors from a table two further along, again silent hosts |
| 4 + 4 | Compare the rounds, collect | Gains and losses; cards, photos and feedback notes handed in |

The minutes in `content.js` add up to 90. The presenter view shows the plan clock, ahead or behind.

## What is here

| Path | What it is |
| --- | --- |
| `index.html`, `content.js` | The facilitation deck: slides, minutes, speaker notes, English and Czech |
| `print/` | The print kit as PDFs (see below) |
| `print-src/` | Sources of the print kit and the script that builds the PDFs |
| `../../shared/deck/` | The slide engine, the card dealer and the seven interface kinds (shared with the lecture) |

## Running it

The deck is static: no build step and no server code. Open `workshops/redesign-lab/` on the published site, or run
`python3 -m http.server` in the repo root and open `http://localhost:8000/workshops/redesign-lab/`. Add `#presenter` for
the presenter view on your laptop (notes, next slide, timer, plan clock, button for the projector window).
Keys: arrows, space, `Home`/`End`, `F` fullscreen, `L` language.

The projector window follows the presenter window in the same browser, also for the card dealer. The deal is
kept in the browser for 12 hours, so a reload does not lose it, and the "round 2" slide reads it from there.
Use the same browser for both slides. Up to seven tables can be dealt (seven kinds).

## Print kit (`print/`)

| File | Pages | What |
| --- | --- | --- |
| [`print-kit-all.pdf`](print/print-kit-all.pdf) | 6 | Everything below in one file, with a cover page that says what to print |
| [`brief-cards-a6.pdf`](print/brief-cards-a6.pdf) | 3 | 12 brief cards, A6, 4 per page: six campus (teal), six everyday (orange); each has the visitor's task |
| [`interface-card-a5.pdf`](print/interface-card-a5.pdf) | 1 | The interface card, A5 landscape, 2 per page; print 6 copies for 6 teams and 2 rounds |
| [`interface-card-example-a5.pdf`](print/interface-card-example-a5.pdf) | 1 | A filled-in example (a bus stop, kind "ambient and calm") |

Print at 100 percent, not "fit to page". The interface kinds are shown on the slides only. The PDFs are built
from [`print-src/`](print-src/README.md): change the sources, not the PDFs.

## Materials

For 30 students at 6 tables (6 teams of 5). Hosts and visitors split each team in two.

| Item | Quantity |
| --- | --- |
| Brief cards (`brief-cards-a6.pdf`, cut) | 1 set, 12 cards |
| Interface cards (`interface-card-a5.pdf`, cut in two) | 6 pages = 12 cards, 2 per team |
| The example card | 1 |
| A4 paper | about 60 sheets |
| Pens and markers | a handful per table |
| Sticky notes | 30, plus one for feedback per student |
| Tape, scissors | 1 each per table |
| Paper cups, string, cardboard, anything to fake with | a small box per table |
| A projector and a laptop with the deck | 1 |

A table needs to be movable so that half a team can sit with the visited table. Wall space for the brief and the
problem sentence is useful but not needed.

## Editing it

Change `content.js`, not the engine; `L(en, cs)` keeps the two languages of a line together. After an edit run
`node scripts/audit_slides.js workshops/redesign-lab` and click through both languages. For the cards: edit
`print-src/briefs.json`, run the build, look at every page.

## Known limits

- Never run with a real class yet. The timings are a plan; the facilitator should expect to shorten the tests first.
- The Czech text has not been read by another Czech speaker.
- The dealer keeps its state in `localStorage`; two decks in one browser at once may interfere (reset on the deal slide).
- The interface kinds use emoji, which look different on different systems.
- The cards name no brand or real person; the `C` briefs speak of "a faculty" so that they fit another faculty too.
