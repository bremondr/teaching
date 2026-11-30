#!/usr/bin/env python3
"""Builds the print kit of the "Redesign lab" workshop (BI-MVT practice).

    python3 workshops/redesign-lab/print-src/build_print.py                 # writes the PDFs into ../print/
    python3 workshops/redesign-lab/print-src/build_print.py --dest /tmp/x   # writes them somewhere else

What it does:
  1. writes one HTML file per PDF into print-src/out/ (ignored by git);
  2. renders each HTML file to an A4 PDF with Chromium (render.js, Playwright);
  3. builds a cover page that says what to print, with page numbers;
  4. merges cover + all PDFs into print-kit-all.pdf (pdfunite from poppler-utils).

Sources: briefs.json (the 16 brief cards, English and Czech) and this file (the layout, the interface card and
its filled-in example, the cover). Needs: Python 3, Node with Playwright and Chromium, poppler-utils and the
fonts Carlito and Liberation Sans.
"""
import argparse
import html
import json
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
H = html.escape

CSS = """
@page{size:A4;margin:0}*{box-sizing:border-box}
body{margin:0;font-family:"Carlito","Liberation Sans",sans-serif;color:#14202a}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always}
.cut{position:absolute;border:0 dashed #9aa;pointer-events:none}
.cv{position:absolute;inset:0}
i{color:#556}
"""

# ---------------------------------------------------------------- brief cards (A6, 4 per page)
BRIEF_CSS = """
.card{position:absolute;width:105mm;height:148.5mm}
.frame{position:absolute;inset:5mm;border:.9mm solid var(--c);border-radius:2mm;display:flex;flex-direction:column;overflow:hidden}
.band{background:var(--c);color:#fff;display:flex;justify-content:space-between;align-items:baseline;padding:1.6mm 3.5mm;font-weight:700;font-size:9pt;letter-spacing:.6pt}
.band b{font-size:15pt;letter-spacing:0}
.body{padding:2.6mm 3.6mm 2mm;display:flex;flex-direction:column;flex:1}
.ttl{font-size:19pt;font-weight:700;line-height:1.05;color:var(--c)}
.ttl i{display:block;font-size:11.5pt;font-weight:400;margin-top:.6mm}
.f{margin-top:3.4mm;font-size:10.4pt;line-height:1.15}
.f u{display:block;text-decoration:none;font-size:7.2pt;font-weight:700;letter-spacing:.5pt;color:var(--c);text-transform:uppercase;margin-bottom:.4mm}
.f i{display:block;font-size:9pt;margin-top:.5mm}
.task{margin-top:auto;border:.35mm solid var(--c);border-radius:1.5mm;padding:2.2mm 2.8mm;font-size:11pt;line-height:1.15}
.task u{display:block;text-decoration:none;font-size:7.2pt;font-weight:700;letter-spacing:.5pt;color:var(--c);margin-bottom:.4mm}
.task i{display:block;font-size:9.2pt;margin-top:.4mm}
.foot{font-size:7pt;color:#556;margin-top:2mm;line-height:1.15}
"""
COLOURS = {"campus": "#1d5f73", "everyday": "#b4501a"}


def tr(v, key="en"):
    return H(v[key])


def brief_card(b, kinds, x, y):
    kind = kinds[b["kind"]]
    c = COLOURS[b["kind"]]

    def fld(label_en, label_cs, key):
        return (f'<div class="f"><u>{label_en} · {label_cs}</u>{tr(b[key])}<i>{tr(b[key], "cs")}</i></div>')

    return (f'<div class="card" style="left:{x}mm;top:{y}mm;--c:{c}"><div class="frame">'
            f'<div class="band"><span>{H(kind["en"]).upper()} · {H(kind["cs"]).upper()}</span><b>{b["code"]}</b></div>'
            f'<div class="body"><div class="ttl">{tr(b["title"])}<i>{tr(b["title"], "cs")}</i></div>'
            f'{fld("Where", "Kde", "where")}{fld("Who", "Kdo", "who")}{fld("What goes wrong", "Co nefunguje", "wrong")}'
            f'<div class="task"><u>VISITOR’S TASK · ÚKOL PRO NÁVŠTĚVNÍKA</u>{tr(b["task"])}<i>{tr(b["task"], "cs")}</i></div>'
            f'<div class="foot">Redesign how it works. · Přepracujte, jak to funguje.</div>'
            f'</div></div></div>')


def brief_pages(data):
    kinds, briefs = data["kinds"], data["briefs"]
    pages = []
    for p in range(0, len(briefs), 4):
        cards = "".join(brief_card(b, kinds, 105 * (i % 2), 148.5 * (i // 2)) for i, b in enumerate(briefs[p:p + 4]))
        cuts = ('<div class="cut" style="left:105mm;top:0;height:297mm;border-left-width:.3mm"></div>'
                '<div class="cut" style="top:148.5mm;left:0;width:210mm;border-top-width:.3mm"></div>')
        pages.append(f'<div class="page">{cards}{cuts}</div>')
    return f"<style>{CSS}{BRIEF_CSS}</style>" + "".join(pages)


# ---------------------------------------------------------------- interface card (A5 landscape, 2 per page)
CARD_CSS = """
.ic{position:absolute;left:0;width:210mm;height:148.5mm}
.fr{position:absolute;inset:5mm;border:.9mm solid #2f4550;border-radius:2mm;padding:3.2mm 5mm;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:4mm}
.t{font-size:16pt;font-weight:700;letter-spacing:.8pt;color:#2f4550;line-height:1}
.s{font-size:6.6pt;color:#556;margin-top:.8mm}
.meta{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:3mm;margin-top:2mm}
.m{font-size:6.8pt;line-height:1.1}.m i{color:#556}
.m div{border-bottom:.25mm solid #14202a;min-height:5.2mm;font-size:8.6pt;color:#1d3fa8;font-style:italic;padding-top:.6mm}
.lab{font-size:7.6pt;margin-top:2.4mm;line-height:1.1}.lab b{font-weight:700}
.ln{border-bottom:.2mm solid #9aa7ae}
.fl{font-size:9pt;color:#1d3fa8;font-style:italic;background-image:linear-gradient(to bottom,transparent calc(100% - .2mm),#9aa7ae 0)}
.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4mm}
.foot{display:flex;justify-content:space-between;font-size:6.6pt;margin-top:auto;padding-top:1mm;border-top:.2mm solid #2f4550;color:#33444d}
.foot .v{color:#1d3fa8}
"""


def lab(en, cs):
    return f'<div class="lab"><b>{en}</b> <i>/ {cs}</i></div>'


def field(en, cs, lines, text=None, h=7):
    if text is None:
        body = "".join(f'<div class="ln" style="height:{h}mm"></div>' for _ in range(lines))
    else:
        body = f'<div class="fl" style="height:{lines * h}mm;line-height:{h}mm;background-size:100% {h}mm">{H(text)}</div>'
    return lab(en, cs) + body


def interface_card(y, ex=None):
    g = (lambda k: ex.get(k, "")) if ex else (lambda k: None)

    def meta(en, cs, key):
        v = g(key)
        return f'<div class="m">{en} <i>/ {cs}</i><div>{H(v) if v else ""}</div></div>'
    r1, r2 = ("☑", "☐") if ex else ("☐", "☐")
    ok = "☑" if ex else "☐"
    return (f'<div class="ic" style="top:{y}mm"><div class="fr">'
            f'<div class="top"><div><div class="t">INTERFACE CARD</div>'
            f'<div class="s">KARTA ROZHRANÍ · one per round · a stranger must be able to use your idea from this card and the prototype</div></div>'
            f'<div class="m" style="min-width:36mm">Round / Kolo &nbsp; {r1} 1 &nbsp; {r2} 2</div></div>'
            f'<div class="meta">{meta("Team", "Tým", "team")}{meta("Client or brief", "Klient nebo zadání", "brief")}{meta("Kind of interface", "Typ rozhraní", "kind")}{meta("Idea name", "Název nápadu", "name")}</div>'
            f'{field("How does the user start?", "Jak uživatel začne?", 2, g("start"))}'
            f'{field("How does the user know it worked?", "Jak uživatel pozná, že to zafungovalo?", 2, g("worked"))}'
            f'{field("What happens when it goes wrong?", "Co se stane, když se něco pokazí?", 2, g("wrong"))}'
            f'{field("Round 2 only: what changed since round 1, and why?", "Jen 2. kolo: co se změnilo od 1. kola a proč?", 2, g("changed"))}'
            f'<div class="three"><div>{field("I like", "Líbí se mi", 2, g("like"))}</div>'
            f'<div>{field("I wish", "Chybí mi", 2, g("wish"))}</div><div>{field("What if", "Co kdyby", 2, g("whatif"))}</div></div>'
            f'<div class="foot"><span class="{"v" if ex else ""}">{ok} A stranger did the visitor’s task without help</span>'
            f'<span class="{"v" if ex else ""}">{ok} Cizí člověk zvládl úkol bez pomoci</span></div>'
            f'</div></div>')


def interface_page(ex=None):
    cut = '<div class="cut" style="top:148.5mm;left:0;width:210mm;border-top-width:.3mm"></div>'
    cards = interface_card(0, ex) + interface_card(148.5, ex)
    return f'<style>{CSS}{CARD_CSS}</style><div class="page">{cards}{cut}</div>'


EXAMPLE = dict(
    team="Example", brief="Bus stop passenger (example)", kind="Ambient and calm", name="The glowing pole",
    start="Walk up to the stop. Nothing to press, nothing to read: the pole already shows a colour.",
    worked="Green glow: a bus in under 3 min. Amber: 3 to 8 min. Off: none soon. A soft chime when it is 1 min away.",
    wrong="Sensor lost: slow red blink, never ‘off’ (off must mean ‘no bus’). No bus for 20 min: blue pulse.",
    changed="", like="Nobody looked at a phone", wish="Colours alone exclude colour-blind visitors", whatif="the pole hummed the minutes?")


# ---------------------------------------------------------------- client note slips (10 per page) and debrief card
SLIP_CSS = """
.slip{position:absolute;width:105mm;height:59.4mm}
.sf{position:absolute;inset:3.5mm;border:.6mm solid #2f4550;border-radius:2mm;padding:2.2mm 3.2mm;display:flex;flex-direction:column}
.st{font-size:10.5pt;font-weight:700;letter-spacing:.6pt;color:#2f4550;line-height:1}.st i{font-weight:400;font-size:8pt;letter-spacing:0}
.sl{font-size:6.4pt;margin-top:1.6mm;line-height:1.1}.sl i{color:#556}
.sln{border-bottom:.2mm solid #9aa7ae;height:5.2mm}
"""


def client_slip(x, y):
    def f(en, cs, n):
        return f'<div class="sl"><b>{en}</b> <i>/ {cs}</i></div>' + "".join('<div class="sln"></div>' for _ in range(n))
    return (f'<div class="slip" style="left:{x}mm;top:{y}mm"><div class="sf"><div class="st">CLIENT NOTE <i>· Poznámka klienta</i></div>'
            f'{f("Name and table", "Jméno a stůl", 1)}{f("Device or service", "Zařízení nebo služba", 1)}'
            f'{f("What annoys me", "Co mě štve", 2)}{f("The thing I try to do with it (the visitor’s task)", "Co se tím snažím udělat (úkol návštěvníka)", 2)}'
            f'</div></div>')


def client_note_page():
    slips = "".join(client_slip(105 * (i % 2), 59.4 * (i // 2)) for i in range(10))
    cuts = ('<div class="cut" style="left:105mm;top:0;height:297mm;border-left-width:.3mm"></div>' +
            "".join(f'<div class="cut" style="top:{59.4 * r}mm;left:0;width:210mm;border-top-width:.3mm"></div>' for r in range(1, 5)))
    return f'<style>{CSS}{SLIP_CSS}</style><div class="page">{slips}{cuts}</div>'


def debrief_card(y):
    def box(en, cs, h=34):
        return f'<div style="flex:1"><div class="lab"><b>{en}</b> <i>/ {cs}</i></div>' + "".join('<div class="ln" style="height:7mm"></div>' for _ in range(round(h / 7))) + "</div>"
    return (f'<div class="ic" style="top:{y}mm"><div class="fr">'
            f'<div class="top"><div><div class="t">DEBRIEF</div><div class="s">answer these four questions as a team, then share · odpovězte na čtyři otázky v týmu a pak je sdílejte</div></div>'
            f'<div class="m" style="min-width:60mm">Team / Tým<div></div></div></div>'
            f'<div class="three" style="grid-template-columns:1fr 1fr;gap:5mm 7mm;margin-top:1mm">'
            f'{box("What changed?", "Co se změnilo?")}{box("What surprised us?", "Co nás překvapilo?")}'
            f'{box("What is still unclear?", "Co je stále nejasné?")}{box("Do we have a customer?", "Máme zákazníka?")}</div>'
            f'<div class="foot"><span>Our client would use it · Náš klient by to používal:  ☐ yes / ano   ☐ maybe / možná   ☐ no / ne</span></div>'
            f'</div></div>')


def debrief_page():
    cut = '<div class="cut" style="top:148.5mm;left:0;width:210mm;border-top-width:.3mm"></div>'
    return f'<style>{CSS}{CARD_CSS}</style><div class="page">{debrief_card(0)}{debrief_card(148.5)}{cut}</div>'


# ---------------------------------------------------------------- cover page and merge
def cover(rows):
    items = "".join(f'<tr><td><b>{n}</b><br><small>{H(w)}</small></td><td>{pg}</td><td>{H(how)}</td></tr>' for n, w, pg, how in rows)
    return (f'<style>{CSS}table{{border-collapse:collapse;width:176mm;margin-top:8mm}}td{{border-bottom:.25mm solid #9aa7ae;padding:3mm 2mm;font-size:11pt;vertical-align:top}}small{{color:#556}}</style>'
            f'<div class="page"><div style="position:absolute;left:17mm;top:18mm;width:176mm"><div style="font-size:26pt;font-weight:700;color:#2f4550">Redesign lab: print kit</div>'
            f'<div style="color:#556;font-size:11pt;margin-top:2mm">Sada k tisku · BI-MVT practice · print at 100 percent, not “fit to page”</div>'
            f'<table>{items}</table>'
            f'<p style="font-size:10.5pt;margin-top:8mm">Quantities are for 30 students in 6 teams of 5. Cut along the dashed lines. '
            f'Colour: campus briefs are teal, everyday briefs are orange. Nothing else needs printing: the interface kinds are on the slides.</p></div></div>')


def pdf_pages(path):
    out = subprocess.run(["pdfinfo", str(path)], capture_output=True, text=True, check=True).stdout
    return int(next(l.split()[1] for l in out.splitlines() if l.startswith("Pages:")))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dest", default=str(HERE.parent / "print"))
    dest = Path(ap.parse_args().dest)
    data = json.loads((HERE / "briefs.json").read_text(encoding="utf-8"))
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    dest.mkdir(parents=True, exist_ok=True)
    parts = {"brief-cards-a6": brief_pages(data), "interface-card-a5": interface_page(),
             "interface-card-example-a5": interface_page(EXAMPLE), "client-note-slips": client_note_page(), "debrief-card-a5": debrief_page()}
    doc = lambda body: f'<!doctype html><html><head><meta charset="utf-8"></head><body>{body}</body></html>'
    for name, body in parts.items():
        (OUT / f"{name}.html").write_text(doc(body), encoding="utf-8")
    subprocess.run(["node", str(HERE / "render.js"), str(OUT), *parts], check=True)
    n = {name: pdf_pages(OUT / f"{name}.pdf") for name in parts}
    rows = [
        ("client-note-slips.pdf", "Client notes for the lecture, 10 slips per page", f"{n['client-note-slips']} page", "3 copies of the page: 30 slips, one per student."),
        ("brief-cards-a6.pdf", "16 brief cards, A6, 4 per page, cut apart (campus and everyday)", f"{n['brief-cards-a6']} pages", "1 set, the fallback for a team without a usable client note."),
        ("interface-card-a5.pdf", "The card each team fills in, A5 landscape, 2 per page", f"{n['interface-card-a5']} page", "6 copies of the page: 12 cards, 2 per team (one per round)."),
        ("debrief-card-a5.pdf", "The debrief card, A5 landscape, 2 per page", f"{n['debrief-card-a5']} page", "3 copies of the page: one card per team."),
        ("interface-card-example-a5.pdf", "A filled-in example (a bus stop)", f"{n['interface-card-example-a5']} page", "1 copy, optional: show it for 30 seconds."),
    ]
    (OUT / "cover.html").write_text(doc(cover(rows)), encoding="utf-8")
    subprocess.run(["node", str(HERE / "render.js"), str(OUT), "cover"], check=True)
    order = ["cover", *parts]
    for name in parts:
        shutil.copy(OUT / f"{name}.pdf", dest / f"{name}.pdf")
    subprocess.run(["pdfunite", *[str(OUT / f"{k}.pdf") for k in order], str(dest / "print-kit-all.pdf")], check=True)
    print("wrote", ", ".join(f"{k}.pdf ({n.get(k, 1)})" for k in order[1:]), "and print-kit-all.pdf into", dest)


if __name__ == "__main__":
    sys.exit(main())
