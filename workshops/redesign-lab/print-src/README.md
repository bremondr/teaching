# Print kit sources

The PDFs in `../print/` are built from the files in this folder. Change a card here, run one command, and the
PDFs come out again.

## Rebuild

```
python3 workshops/redesign-lab/print-src/build_print.py
```

It writes the five single PDFs and `print-kit-all.pdf` three times: into `../print/` (Czech and English together), `../print/en/` and `../print/cs/` (one language, larger type). To try a change without touching those
files, give it another folder: `build_print.py --dest /tmp/kit`.

You need Python 3 (standard library only), Node with Playwright and its Chromium (`require("playwright")` must
work), `pdfunite` and `pdfinfo` from poppler-utils, and the fonts Carlito and Liberation Sans. With other fonts the
text wraps a little differently, so check every page before printing.

## What is where

| File | What it makes |
| --- | --- |
| `briefs.json` | The 16 brief cards: kind (campus or everyday), code, title, where, who, what goes wrong and the visitor's task, in English and Czech |
| `build_print.py` (`LANG`, `build_set`) | The layout of the brief cards (A6, 4 per page), the interface card (A5 landscape, 2 per page) and its filled-in example, the cover page and the merge |
| `render.js` | HTML to PDF with Chromium |
| `out/` | Working files (HTML and PDFs). Not in git |

## Changing things

- A brief: edit `briefs.json` (keep a short title and one line each; the card has room for about three lines per field), rebuild.
- Card colours: `COLOURS` in `build_print.py` (teal for campus, orange for everyday).
- The words on the interface card are in `interface_card()`. The slides refer to its fields ("how does the user
  start?", "how do they know it worked?"); keep them in step with `../content.js`.
- After any change open `print-kit-all.pdf` and look at every page. Print one page first at 100 percent.

## Languages

`build_print.py` builds each set with `LANG` = `bi`, `en` or `cs`. Texts in `briefs.json` carry both languages; the labels of the cards are
written as pairs in `build_print.py` and picked by the helpers `t`, `tl`, `body2`, `L`. The filled-in example has its own Czech text (`EXAMPLE_CS`).
The cover page also says when each part is used; keep it in step with the `Print kit` panel in `../content.js`.
