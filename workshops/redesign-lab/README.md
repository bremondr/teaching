---
title: "BI-MVT: Redesign lab"
type: workshop
category: UX
course: BI-MVT
tags: [ux, design-process, prototyping, ai, creative-tech]
languages: [en, cs]
level: Intro
status: Second version, Nov 2026
description: 90-minute practice in two rounds. Teams of five design for a real client, a student from the table before them, using an interface kind that is not a screen. They test with silent hosts, improve their own prototype (paper or an AI tool) and test again, then debrief. Czech and English facilitation deck with timers, plus a print kit.
open: ./
open_label: Open the facilitation deck
---

# BI-MVT: Redesign lab

The practice half of the UX session in BI-MVT (FIT ČVUT). It follows the lecture
[`ux-beyond-the-screen`](../../lectures/ux-beyond-the-screen/) after a short break, with the same tables. In the lecture
every student wrote a client note: something they are annoyed by, and what they try to do with it. In the practice each
team designs for the client of the table before it. The team interviews that student, builds a paper or role-play
prototype in the interface kind its table was dealt, and tests it with strangers who watch while the hosts stay silent.
The client is one of the visitors. In round 2 the team improves its own prototype, on paper or in a tool such as an AI
assistant, and tests again. The end is a debrief, not a presentation.

Slot: 90 minutes, about 30 students at 6 tables. Language of the materials: Czech and English in the same deck
(Czech is the default, switch with `L`) and on the printed cards. Nothing is graded.

## The plan

| Min | Slide | What the room does |
| --- | --- | --- |
| 3 | Welcome | Three rules: design for a real client, make something testable, watching beats explaining |
| 4 + 2 | Your client, your kind | Each team gets the client notes of the table before and picks one (or draws a brief card). The kind is the one dealt in the lecture |
| 3 + 5 + 3 | Understand, interview, define | Five questions; two or three members interview the client at the table before; one sentence about the client |
| 3 + 4 | Sketch alone, choose together | Four ideas each; the team picks one and draws the client's path in four boxes |
| 10 + 4 | Build round 1, interface card | A prototype a stranger can try; the A5 card that explains it |
| 5 + 5 | Test round 1 | Half the team visits the next table, then they swap. Hosts stay silent. The client is among the visitors, next to their teammates |
| 5 | Read the notes | Visitors' notes, hosts' notes and the client's verdict. Pick the one thing to fix first |
| 11 + 3 | Improve it, interface card 2 | The team fixes its prototype, on paper or in a tool, and writes what changed since round 1 |
| 6 + 6 | Test round 2 | Visitors from a table two further along, so each prototype has four visits from two different teams. The client does not test in this round |
| 5 + 3 | Debrief, collect | What changed, what surprised us, what is still unclear, do we have a customer; cards, photos, and one sticky note per student: I like, I wish, what if (about the whole session) |
| 0 | Feedback: dot vote (stays up while the room empties) | Each student taps one green dot (most useful block) and one red dot (cut it) on the Surface, anonymously; "Copy results" copies the counts |

The minutes in `content.js` add up to 90. The presenter view shows the plan clock, ahead or behind. There is no move to another
team's prototype: every team keeps its own.

## How the clients work

- In the lecture each student fills a client note (name and table, device or service, what annoys, what they try to
  do). The facilitator collects them and sorts them into piles by table in the break.
- The team at table N gets the notes of table N−1 (table 1 gets those of the last table). It picks one. That student is
  the client and sits at the table before.
- The interview is the client plus one more student who uses the same thing. The client is also a visitor in test
  round 1, because the visitors of table N come from table N−1, and tells the team whether it works for them.
- The "what they try to do" line of the note is the visitor's task in the tests.
- A team with no usable note draws one of the 16 brief cards (8 campus, 8 everyday), which also name a task.

## What is here

| Path | What it is |
| --- | --- |
| `index.html`, `content.js` | The facilitation deck: slides, minutes, speaker notes, Czech and English |
| `print/` | The print kit as PDFs (see below) |
| `print-src/` | Sources of the print kit and the script that builds the PDFs |
| `../../shared/deck/` | The slide engine, the card dealer and the seven interface kinds (shared with the lecture) |

## Running it

The deck is static: no build step and no server code. Open `workshops/redesign-lab/` on the published site, or run
`python3 -m http.server` in the repo root and open `http://localhost:8000/workshops/redesign-lab/`. Add `#presenter` for
the presenter view on your laptop (notes, next slide, timer, plan clock, button for the projector window). The slides carry a thin plan bar along the bottom: the current slide and, once the clock is started, ahead (green) or behind (red).
Keys: arrows, space, `Home`/`End`, `F` fullscreen, `L` language.

The kinds slide reads the deal made in the lecture (it is kept in the browser for 12 hours), so the tables keep their
kind. Press Reset on it to deal again if people have moved. Use the same browser for both sessions.

## Print kit (`print/`)

The kit comes in three language versions with the same file names: `print/` (Czech and English together on every card),
`print/cs/` (Czech only) and `print/en/` (English only). The single-language cards use larger type.

| File | Pages | What |
| --- | --- | --- |
| `print-kit-all.pdf` | 9 | Everything below in one file, with a cover page that says what to print, how many copies and when each part is used |
| `client-note-slips.pdf` | 1 | The client note, 10 slips per page. For the lecture. Print 3 copies for 30 students |
| `brief-cards-a6.pdf` | 4 | 16 brief cards, A6, 4 per page: eight campus (teal), eight everyday (orange). A fallback; each has a visitor's task |
| `interface-card-a5.pdf` | 1 | The interface card, A5 landscape, 2 per page. Print 6 copies: 12 cards, one per team and round |
| `debrief-card-a5.pdf` | 1 | The four debrief questions, A5 landscape, 2 per page. Print 3 copies |
| `interface-card-example-a5.pdf` | 1 | A filled-in example (a bus stop, kind "ambient and calm") |

Print at 100 percent, not "fit to page". The interface kinds are shown on the slides only. The PDFs are built
from [`print-src/`](print-src/README.md): change the sources, not the PDFs.

**In the presenter view.** The button "Print kit" ("Tisk") under the controls opens a checklist: every printed item, the number of
copies, what to prepare, and at which slide it is used (a click on the slide name jumps there). The slides where something
printed is handed out or collected also carry a highlighted "Print" line at the top of the speaker notes. The same button
is in the lecture's presenter view for the client notes.

## Materials

For 30 students at 6 tables (6 teams of 5). Hosts and visitors split each team in two.

| Item | Quantity |
| --- | --- |
| Client notes (from the lecture, sorted by table) | 30 |
| Brief cards (`brief-cards-a6.pdf`, cut) | 1 set, 16 cards |
| Interface cards (`interface-card-a5.pdf`, cut in two) | 6 pages = 12 cards, 2 per team |
| Debrief cards (`debrief-card-a5.pdf`, cut in two) | 3 pages = 6 cards |
| The example card | 1 |
| A4 paper | about 60 sheets |
| Pens and markers | a handful per table |
| Sticky notes | 30, for the feedback at the end |
| Tape, scissors | 1 each per table |
| Paper cups, string, cardboard, anything to fake with | a small box per table |
| Laptops | as many as the students bring; any tool they know for round 2 |
| A projector and a laptop or touch device with the deck | 1 |

Tables must be movable, so that half a team can sit with the visited table.

## Editing it

Change `content.js`, not the engine; `L(en, cs)` keeps the two languages of a line together. After an edit run
`node scripts/audit_slides.js workshops/redesign-lab` and click through both languages. For the cards: edit
`print-src/briefs.json` or `print-src/build_print.py`, run the build, look at every page.

## History

- 2026-11, first version: two rounds, with round 2 on a second interface kind.
- 2026-11, second version, from the first review: clients are students from the table before (with printed briefs as a
  fallback), round 2 improves the team's own prototype and may use AI tools, the end is a debrief with a customer question.

## Known limits

- Never run with a real class yet. The timings are a plan; expect to shorten the tests first.
- The Czech text has not been read by another Czech speaker.
- The client notes only work if the lecture and the practice are the same day with the same tables.
- The deal is kept in `localStorage`; two decks in one browser at once may interfere (use Reset).
- The interface kinds use emoji, which look different on different systems.
