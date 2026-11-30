---
title: "BI-MVT: UX beyond the screen"
type: lecture
category: UX
course: BI-MVT
tags: [ux, design-process, prototyping, accessibility, creative-tech]
languages: [en, cs]
level: Intro
status: Second version, Nov 2026
description: Interactive 90-minute lecture on UX, the design process and interfaces without a screen. A touch sorting game, a design speed-run in pairs, 22 real examples grouped on a whiteboard that can be written on from a second computer, an interface autopsy per table, and an eyes-closed accessibility game. Czech and English slides with presenter view and timers.
open: ./
open_label: Open the slides
---

# BI-MVT: UX beyond the screen

The lecture half of the UX session in BI-MVT (FIT ČVUT). It is built to be interactive: about every ten minutes the
room does something and no talk block is longer than a few minutes. It covers what UX is, a six-step design process the
students run themselves in about 25 minutes, interfaces that are not a classic screen (the room finds the kinds itself,
from real examples), who an interface leaves out, and why testing matters more now that building is cheap. It is followed,
after a short break, by the practice [`workshops/redesign-lab`](../../workshops/redesign-lab/).

Slot: 90 minutes, about 30 students at six tables, with a short break before the practice. Language of the materials:
Czech and English in the same deck (Czech is the default, switch with `L`).

## The plan

| Min | Slide | What the room does |
| --- | --- | --- |
| 1 | Title | Hears the deal: something to do every ten minutes |
| 3 + 2 | Day safari, whiteboard | Pairs walk through their day, find one thing that worked and one that annoyed them, and each writes the annoying one on a client note. Words go on the whiteboard |
| 1 + 7 + 2 | UI or UX? The class decides | A touch sorting game on six statements. Tables vote, a card is dragged to a zone, the answer is revealed. Then the picture of service, UX and UI |
| 3 + 2 | Six steps, pick a brief | The process; each pair picks one of three small briefs (lunch, waking up, getting to school) |
| 4 + 2 + 3 + 1 + 4 + 4 + 3 | Understand, define, sketch, decide, prototype, validate, back to the loop | Pairs design for each other, a clock for each step, ending with who changed their mind |
| 4 | Stretch | A real break with a clock |
| 1 + 2 + 4 + 2 | Real examples: the photos, the vote, group them, deal | 22 examples of non-screen interfaces; nine of them have a photo on a one-minute slide. A counting board: tap a card once for each raised hand, then sort by votes (animated, top three marked). The votes appear on the example notes of the whiteboard, where the presenter groups them; each table is dealt one of seven kinds |
| 7 + 8 | Interface autopsy, show and tell | Each table takes apart a real product of its kind with four questions, then one minute each |
| 3 | What we found | What works and what fails across kinds, on the whiteboard |
| 5 | Building is cheap now | Who built with AI, who tested it? Voice and chat interfaces have no menu |
| 6 + 2 | Close your eyes, the design behind it | Cards from a game for blind players are mixed with normal cards and dealt to students with closed eyes. Discussion of the design behind them |
| 2 + 2 | Hand in your note, one thing to take away | Client notes are collected and sorted by table in the break |
| 0 | Feedback: dot vote (stays up during the break) | On the way out each student taps one green dot (most useful block) and one red dot (cut it) on the Surface. Anonymous; "Copy results" puts the counts on the clipboard |

The minutes in `content.js` add up to 90. The presenter view shows the plan clock, ahead or behind.

## What is here

| Path | What it is |
| --- | --- |
| `README.md` | This page |
| `index.html` | Opens the deck with the shared slide engine |
| `content.js` | All the words: slides, minutes, speaker notes, in both languages, plus the 22 examples and the six sorting statements |
| `../../shared/deck/widgets.js` | The card dealer, the touch sorting game and the vote counting board |
| `../../shared/deck/board.js`, `board.html` | The whiteboard, and the page for a second computer |
| `../../assets/vendor/qrcode.js`, `jsQR.js` | Draw and read the QR codes of the pairing (MIT, Apache 2.0, licences beside them) |
| `../../shared/deck/modalities.js` | The seven interface kinds (shared with the redesign lab) |

## Using it

Open the page (`./`) from the published site or any local web server (`python3 -m http.server` in the repo root, then
`http://localhost:8000/lectures/ux-beyond-the-screen/`). Add `#presenter` for the presenter view: notes, next slide, timer,
plan clock and a button that opens the projector window. A thin plan bar along the bottom of the slides shows the 90 minutes, the current slide and, once the clock is started, whether you are ahead (green) or behind (red). Keys: arrows, space and page keys move, `Home` and `End` jump,
`F` is fullscreen, `L` switches language. See `shared/deck/README.md`.

**Touch screen.** The deck is meant to run on a touch device such as a Surface. The sorting game, the whiteboard and
the dealer work with touch, pen or mouse. The projector window and the presenter window follow each other, and the game
and the whiteboard can be used in either.

**Whiteboard from a second computer.** Pair it once for the whole session, before the lecture, in the presenter view
(`#presenter`): the button "Pair a second computer" under the controls opens a panel. It shows a QR code and a link. Scan the
QR code with the other computer or a phone (or open the link there): the page opens already answering, and shows an
answer code as a QR code too. In the panel press "Scan with camera" and show it the answer, or paste the answer and press
"Connect". Without a camera, move the link and the answer through any chat or notes app. From then on the second computer
follows the slide: when a whiteboard slide opens, the same board opens there, and a change on either side shows on both.
The slides themselves show no pairing buttons (only the plain view, without a presenter view, keeps one on each board).
Do not reload the presenter window, which drops the pairing. There is no server: the two computers connect directly
(WebRTC). A public STUN address is asked only to find the route, so it needs internet and a network that does not block
peer connections. The drawing stays in the browser for 12 hours.

**Feedback.** The last slide is a dot vote on the eight blocks of the lecture, shown on the Surface during the break and taking no
minutes of the plan. It is anonymous and nothing is sent: the counts stay in the browser for 12 hours, and "Copy results" ("Kopírovat
výsledky") copies them as text. The practice has the same for its blocks at its end.

## Materials

For 30 students at 6 tables:

- A4 paper, about 10 sheets per table, a few pens per table.
- Client notes, 30 slips: `../../workshops/redesign-lab/print/client-note-slips.pdf`, 3 copies of the page (also in `en/` and `cs/` folders for one language). The presenter view has a "Print kit" button that says when they are handed out and collected.
- The cards from the game for blind players, mixed with normal playing cards (as many as students, or one per table).
- A touch device with the deck, a projector, optionally a second computer for the whiteboard.

## Editing it

All content is in `content.js`; `L(en, cs)` keeps the two languages of a line together. After an edit run
`python3 scripts/check.py`, `node scripts/audit_slides.js lectures/ux-beyond-the-screen` and click through both languages.

## History

- 2026-11, first version: a short talk-and-task lecture with a "wake someone at 7:00" demo.
- 2026-11, second version, from the first review: a touch game instead of a talk on UI and UX, examples first then kinds,
  an interface autopsy instead of the demo, an AI block, the accessibility game, a whiteboard, Czech first. The ten
  heuristics and the "gained and lost" block were dropped.

## Picture credits

The photos on the slide "Real examples: the photos" are from Unsplash (free licence, credit not required but given). They are
in `assets/examples/` (640 x 480 WebP, cropped from the originals, metadata removed); the credits are also printed on the slide.

| File | Photographer | Unsplash page |
| --- | --- | --- |
| `smartwatch.webp` | Amanz | https://unsplash.com/photos/JlYGMFA3Xaw |
| `atm.webp` | Ali Mkumbwa | https://unsplash.com/photos/OnRPps1wPus |
| `vr-headset.webp` | Jessica Lewis | https://unsplash.com/photos/DeyfdybVQhA |
| `thermostat.webp` | Dan LeFebvre | https://unsplash.com/photos/RFAHj4tI37Y |
| `ticket-machine.webp` | ThaimaaOpas | https://unsplash.com/photos/-i10yVhZ-M8 |
| `smart-ring.webp` | Andrey Matveev | https://unsplash.com/photos/VUmPbOXmUoQ |
| `mixing-desk.webp` | James Kovin | https://unsplash.com/photos/F2h_WbKnX4o |
| `voice-assistant.webp` | Zulfugar Karimov | https://unsplash.com/photos/fEsi8nn6a1g |
| `fitness-band.webp` | Nikita Kostrykin | https://unsplash.com/photos/5--lSW0MiE0 |

## Known limits

- The Czech text has not been read by another Czech speaker.
- The whiteboard pairing and the QR codes are tested between two browsers on one machine, and the picture of the QR code was
  read back by the decoder. The camera scan itself is not tested, and nothing is tested on a school network.
- The accessibility block depends on the cards of the game, which are not in the repository.
- Expert definitions are paraphrased, not quoted.
- Only nine of the 22 examples have a photo (smartwatch, ATM, VR headset, thermostat, ticket machine, smart ring, mixing desk,
  voice assistant, fitness band). Stock photos for the others (the lamp that shows the weather, the light for new mail, the kicked
  car boot, the parking barrier) did not show the thing, so they stay as names. Own photos would do better.
