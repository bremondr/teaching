#!/usr/bin/env python3
"""Builds the print kit of the "Redesign lab" workshop (BI-MVT practice).

    python3 workshops/redesign-lab/print-src/build_print.py                 # writes the PDFs into ../print/ (bilingual), ../print/en/ and ../print/cs/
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

LANG = "bi"   # "bi" (English and Czech together), "en" or "cs": set by build_set()


def t(en, cs, sep=" · "):
    """A short label: both languages, or one."""
    return f"{en}{sep}{cs}" if LANG == "bi" else (en if LANG == "en" else cs)


def tl(en, cs):
    """A label with the second language in grey italics (bilingual) or alone."""
    return f'<b>{en}</b> <i>/ {cs}</i>' if LANG == "bi" else f'<b>{en if LANG == "en" else cs}</b>'


def body2(v):
    """A text from briefs.json: English with the Czech under it, or one language."""
    return f'{H(v["en"])}<i>{H(v["cs"])}</i>' if LANG == "bi" else H(v[LANG])


def L(v):
    """A cover text: English then Czech (bilingual), or one language."""
    return f'{H(v["en"])}<br><i>{H(v["cs"])}</i>' if LANG == "bi" else H(v["en"] if LANG == "en" else v["cs"])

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
.mono .f{font-size:12pt}.mono .ttl{font-size:21pt}.mono .task{font-size:12.6pt}.mono .f u,.mono .task u{font-size:8pt}.mono .lab{font-size:8.6pt}.mono .sl{font-size:7.4pt}.mono .m{font-size:7.8pt}.mono .foot{font-size:7.6pt}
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


def brief_card(b, kinds, x, y):
    kind = kinds[b["kind"]]
    c = COLOURS[b["kind"]]

    def fld(label_en, label_cs, key):
        return f'<div class="f"><u>{t(label_en, label_cs)}</u>{body2(b[key])}</div>'

    return (f'<div class="card" style="left:{x}mm;top:{y}mm;--c:{c}"><div class="frame">'
            f'<div class="band"><span>{t(H(kind["en"]).upper(), H(kind["cs"]).upper())}</span><b>{b["code"]}</b></div>'
            f'<div class="body"><div class="ttl">{body2(b["title"])}</div>'
            f'{fld("Where", "Kde", "where")}{fld("Who", "Kdo", "who")}{fld("What goes wrong", "Co nefunguje", "wrong")}'
            f'<div class="task"><u>{t("VISITOR’S TASK", "ÚKOL PRO NÁVŠTĚVNÍKA")}</u>{body2(b["task"])}</div>'
            f'<div class="foot">{t("Redesign how it works.", "Přepracujte, jak to funguje.")}</div>'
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
    return f'<div class="lab">{tl(en, cs)}</div>'


def field(en, cs, lines, text=None, h=7):
    if text is None:
        body = "".join(f'<div class="ln" style="height:{h}mm"></div>' for _ in range(lines))
    else:
        body = f'<div class="fl" style="height:{lines * h}mm;line-height:{h}mm;background-size:100% {h}mm">{H(text)}</div>'
    return lab(en, cs) + body


SUB_IC = {"bi": "KARTA ROZHRANÍ · one per round · a stranger must be able to use your idea from this card and the prototype",
          "en": "one per round · a stranger must be able to use your idea from this card and the prototype",
          "cs": "jedna za kolo · cizí člověk musí podle této karty a prototypu umět váš nápad použít"}


def interface_card(y, ex=None):
    g = (lambda k: ex.get(k, "")) if ex else (lambda k: None)

    def meta(en, cs, key):
        v = g(key)
        label = f'{en} <i>/ {cs}</i>' if LANG == "bi" else (en if LANG == "en" else cs)
        return f'<div class="m">{label}<div>{H(v) if v else ""}</div></div>'
    r1 = "☑" if ex else "☐"
    ok = "☑" if ex else "☐"
    title = "KARTA ROZHRANÍ" if LANG == "cs" else "INTERFACE CARD"
    stranger = {"en": ["A stranger did the visitor’s task without help"], "cs": ["Cizí člověk zvládl úkol bez pomoci"],
                "bi": ["A stranger did the visitor’s task without help", "Cizí člověk zvládl úkol bez pomoci"]}[LANG]
    foot = "".join(f'<span class="{"v" if ex else ""}">{ok} {x}</span>' for x in stranger)
    return (f'<div class="ic" style="top:{y}mm"><div class="fr">'
            f'<div class="top"><div><div class="t">{title}</div><div class="s">{SUB_IC[LANG]}</div></div>'
            f'<div class="m" style="min-width:36mm">{t("Round", "Kolo", " / ")} &nbsp; {r1} 1 &nbsp; ☐ 2</div></div>'
            f'<div class="meta">{meta("Team", "Tým", "team")}{meta("Client or brief", "Klient nebo zadání", "brief")}{meta("Kind of interface", "Typ rozhraní", "kind")}{meta("Idea name", "Název nápadu", "name")}</div>'
            f'{field("How does the user start?", "Jak uživatel začne?", 2, g("start"))}'
            f'{field("How does the user know it worked?", "Jak uživatel pozná, že to zafungovalo?", 2, g("worked"))}'
            f'{field("What happens when it goes wrong?", "Co se stane, když se něco pokazí?", 2, g("wrong"))}'
            f'{field("Round 2 only: what changed since round 1, and why?", "Jen 2. kolo: co se změnilo od 1. kola a proč?", 2, g("changed"))}'
            f'<div class="three"><div>{field("I like", "Líbí se mi", 2, g("like"))}</div>'
            f'<div>{field("I wish", "Chybí mi", 2, g("wish"))}</div><div>{field("What if", "Co kdyby", 2, g("whatif"))}</div></div>'
            f'<div class="foot">{foot}</div>'
            f'</div></div>')


def interface_page(ex=None):
    ex = EXAMPLE_CS if (ex and LANG == "cs") else ex
    cut = '<div class="cut" style="top:148.5mm;left:0;width:210mm;border-top-width:.3mm"></div>'
    cards = interface_card(0, ex) + interface_card(148.5, ex)
    return f'<style>{CSS}{CARD_CSS}</style><div class="page">{cards}{cut}</div>'


EXAMPLE = dict(
    team="Example", brief="Bus stop passenger (example)", kind="Ambient and calm", name="The glowing pole",
    start="Walk up to the stop. Nothing to press, nothing to read: the pole already shows a colour.",
    worked="Green glow: a bus in under 3 min. Amber: 3 to 8 min. Off: none soon. A soft chime when it is 1 min away.",
    wrong="Sensor lost: slow red blink, never ‘off’ (off must mean ‘no bus’). No bus for 20 min: blue pulse.",
    changed="", like="Nobody looked at a phone", wish="Colours alone exclude colour-blind visitors", whatif="the pole hummed the minutes?")


EXAMPLE_CS = dict(
    team="Příklad", brief="Pasažér na zastávce (příklad)", kind="Okolní a nenápadné", name="Svítící sloup",
    start="Přijdete na zastávku. Nic nemačkáte, nic nečtete: sloup už ukazuje barvu.",
    worked="Zelená záře: autobus za méně než 3 min. Oranžová: za 3 až 8 min. Zhasnuto: nic brzy nejede. Tiché cinknutí, když je autobus minutu daleko.",
    wrong="Senzor vypadl: pomalé červené blikání, nikdy ne „zhasnuto“ (zhasnuto musí znamenat „žádný autobus“). Žádný autobus 20 min: modré pulzování.",
    changed="", like="Nikdo se nedíval do telefonu", wish="Samotné barvy vylučují lidi s poruchou barevného vidění", whatif="sloup bzučel, kolik minut zbývá?")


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
        return f'<div class="sl">{tl(en, cs)}</div>' + "".join('<div class="sln"></div>' for _ in range(n))
    head = {"bi": 'CLIENT NOTE <i>· Poznámka klienta</i>', "en": "CLIENT NOTE", "cs": "POZNÁMKA KLIENTA"}[LANG]
    return (f'<div class="slip" style="left:{x}mm;top:{y}mm"><div class="sf"><div class="st">{head}</div>'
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
        return f'<div style="flex:1"><div class="lab">{tl(en, cs)}</div>' + "".join('<div class="ln" style="height:7mm"></div>' for _ in range(round(h / 7))) + "</div>"
    sub = {"bi": "answer these four questions as a team, then share · odpovězte na čtyři otázky v týmu a pak je sdílejte",
           "en": "answer these four questions as a team, then share", "cs": "odpovězte na čtyři otázky v týmu a pak je sdílejte"}[LANG]
    foot = {"bi": "Our client would use it · Náš klient by to používal:  ☐ yes / ano   ☐ maybe / možná   ☐ no / ne",
            "en": "Our client would use it:  ☐ yes   ☐ maybe   ☐ no", "cs": "Náš klient by to používal:  ☐ ano   ☐ možná   ☐ ne"}[LANG]
    return (f'<div class="ic" style="top:{y}mm"><div class="fr">'
            f'<div class="top"><div><div class="t">DEBRIEF</div><div class="s">{sub}</div></div>'
            f'<div class="m" style="min-width:60mm">{t("Team", "Tým", " / ")}<div></div></div></div>'
            f'<div class="three" style="grid-template-columns:1fr 1fr;gap:5mm 7mm;margin-top:1mm">'
            f'{box("What changed?", "Co se změnilo?")}{box("What surprised us?", "Co nás překvapilo?")}'
            f'{box("What is still unclear?", "Co je stále nejasné?")}{box("Do we have a customer?", "Máme zákazníka?")}</div>'
            f'<div class="foot"><span>{foot}</span></div>'
            f'</div></div>')


def debrief_page():
    cut = '<div class="cut" style="top:148.5mm;left:0;width:210mm;border-top-width:.3mm"></div>'
    return f'<style>{CSS}{CARD_CSS}</style><div class="page">{debrief_card(0)}{debrief_card(148.5)}{cut}</div>'


# ---------------------------------------------------------------- cover page and merge
def cover(rows):
    items = "".join(f'<tr><td><b>{n}</b><br><small>{L(w)}</small></td><td>{pg}</td><td>{L(how)}<br><small>{L(use)}</small></td></tr>' for n, w, pg, how, use in rows)
    title = {"bi": "Redesign lab: print kit", "en": "Redesign lab: print kit", "cs": "Redesign lab: sada k tisku"}[LANG]
    sub = {"bi": "Sada k tisku · BI-MVT practice · print at 100 percent, not “fit to page”", "en": "BI-MVT practice · print at 100 percent, not “fit to page”",
           "cs": "Praktické cvičení BI-MVT · tiskněte na 100 %, ne „přizpůsobit stránce“"}[LANG]
    foot_en = "Quantities are for 30 students in 6 teams of 5. Cut along the dashed lines. Colour: campus briefs are teal, everyday briefs are orange. Nothing else needs printing: the interface kinds are on the slides."
    foot_cs = "Množství platí pro 30 studentů v 6 týmech po 5. Stříhejte po přerušovaných čarách. Barvy: zadání z kampusu jsou tyrkysová, každodenní oranžová. Nic dalšího se netiskne: typy rozhraní jsou na slidech."
    foot = {"bi": foot_en + "<br>" + foot_cs, "en": foot_en, "cs": foot_cs}[LANG]
    return (f'<style>{CSS}table{{border-collapse:collapse;width:176mm;margin-top:8mm}}td{{border-bottom:.25mm solid #9aa7ae;padding:3mm 2mm;font-size:11pt;vertical-align:top}}small{{color:#556}}</style>'
            f'<div class="page"><div style="position:absolute;left:17mm;top:18mm;width:176mm"><div style="font-size:26pt;font-weight:700;color:#2f4550">{title}</div>'
            f'<div style="color:#556;font-size:11pt;margin-top:2mm">{sub}</div>'
            f'<table>{items}</table><p style="font-size:10.5pt;margin-top:8mm">{foot}</p></div></div>')


def pdf_pages(path):
    out = subprocess.run(["pdfinfo", str(path)], capture_output=True, text=True, check=True).stdout
    return int(next(l.split()[1] for l in out.splitlines() if l.startswith("Pages:")))


def both(en, cs):
    """A cover text in one or both languages (L() picks; bilingual shows English then Czech)."""
    return {"en": en, "cs": cs}


def build_set(lang, dest, data):
    global LANG
    LANG = lang
    work = OUT / lang
    work.mkdir(parents=True, exist_ok=True)
    dest.mkdir(parents=True, exist_ok=True)
    parts = {"brief-cards-a6": brief_pages(data), "interface-card-a5": interface_page(),
             "interface-card-example-a5": interface_page(EXAMPLE), "client-note-slips": client_note_page(), "debrief-card-a5": debrief_page()}
    cls = ' class="mono"' if lang != "bi" else ""
    doc = lambda body: f'<!doctype html><html><head><meta charset="utf-8"></head><body{cls}>{body}</body></html>'
    for name, body in parts.items():
        (work / f"{name}.html").write_text(doc(body), encoding="utf-8")
    subprocess.run(["node", str(HERE / "render.js"), str(work), *parts], check=True)
    n = {name: pdf_pages(work / f"{name}.pdf") for name in parts}
    rows = [
        ("client-note-slips.pdf", both("Client notes for the lecture, 10 slips per page", "Poznámky klienta pro přednášku, 10 lístků na stránku"), f"{n['client-note-slips']}",
         both("3 copies of the page: 30 slips, one per student.", "3 kopie stránky: 30 lístků, jeden na studenta."), both("Lecture: handed out at the day safari, collected at the end.", "Přednáška: rozdají se při dnešním safari a na konci se vyberou.")),
        ("brief-cards-a6.pdf", both("16 brief cards, A6, 4 per page, cut apart (campus and everyday)", "16 karet zadání, A6, 4 na stránku, rozstříhat (kampus a každodenní)"), f"{n['brief-cards-a6']}",
         both("1 set, the fallback for a team without a usable client note.", "1 sada, záloha pro tým bez použitelné poznámky klienta."), both("Practice: slide “Your client”, only if a team has no usable note.", "Cvičení: slide „Váš klient“, jen když tým nemá použitelnou poznámku.")),
        ("interface-card-a5.pdf", both("The card each team fills in, A5 landscape, 2 per page", "Karta, kterou tým vyplňuje, A5 na šířku, 2 na stránku"), f"{n['interface-card-a5']}",
         both("6 copies of the page: 12 cards, 2 per team (one per round).", "6 kopií stránky: 12 karet, 2 na tým (jedna za kolo)."), both("Practice: filled in after each build (interface card 1 and 2).", "Cvičení: vyplňuje se po každé stavbě (karta rozhraní 1 a 2).")),
        ("debrief-card-a5.pdf", both("The debrief card, A5 landscape, 2 per page", "Karta debriefu, A5 na šířku, 2 na stránku"), f"{n['debrief-card-a5']}",
         both("3 copies of the page: one card per team.", "3 kopie stránky: jedna karta na tým."), both("Practice: at the debrief at the end.", "Cvičení: při debriefu na konci.")),
        ("interface-card-example-a5.pdf", both("A filled-in example (a bus stop)", "Vyplněný příklad (zastávka)"), f"{n['interface-card-example-a5']}",
         both("1 copy, optional: show it for 30 seconds.", "1 kopie, volitelné: ukažte ji na 30 sekund."), both("Practice: when the interface card 1 is handed out.", "Cvičení: při rozdání karty rozhraní 1.")),
    ]
    (work / "cover.html").write_text(doc(cover(rows)), encoding="utf-8")
    subprocess.run(["node", str(HERE / "render.js"), str(work), "cover"], check=True)
    for name in parts:
        shutil.copy(work / f"{name}.pdf", dest / f"{name}.pdf")
    subprocess.run(["pdfunite", *[str(work / f"{k}.pdf") for k in ["cover", *parts]], str(dest / "print-kit-all.pdf")], check=True)
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dest", default=str(HERE.parent / "print"))
    dest = Path(ap.parse_args().dest)
    data = json.loads((HERE / "briefs.json").read_text(encoding="utf-8"))
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    for lang, sub in (("bi", dest), ("en", dest / "en"), ("cs", dest / "cs")):
        n = build_set(lang, sub, data)
        print("wrote the", lang, "set:", ", ".join(f"{k}.pdf ({v})" for k, v in n.items()), "and print-kit-all.pdf into", sub)


if __name__ == "__main__":
    sys.exit(main())
