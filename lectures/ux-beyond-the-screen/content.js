// UX beyond the screen: all the words of the lecture, English and Czech side by side.
// Edit this file, not the engine. Every slide: id, min (planned minutes, they add up to the 90 minute slot),
// kicker (small label), title (used in the outline), body (HTML) or render, notes (HTML, presenter view only).
// Timers: <div class="dk-timer" data-seconds="180"></div>. The plan clock in the presenter view compares the real time with `min`.
// Interactive slides: the sorting game (DeckWidgets.sorter), whiteboards (DeckBoard.mount) and the card dealer (DeckWidgets.dealer).

(function () {
  "use strict";
  var Q = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>';
  function L(en, cs) { return { en: en, cs: cs }; }
  function timer(sec) { return '<div class="dk-timer" data-seconds="' + sec + '"></div>'; }
  function ul(a) { return "<ul>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }
  function ol(a) { return "<ol>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>"; }
  function call(t) { return '<div class="dk-callout">' + Q + '<p class="dk-big">' + t + "</p></div>"; }
  function cols(a, b) { return '<div class="dk-cols"><div>' + a + "</div><div>" + b + "</div></div>"; }
  function notes(en, cs) { return L("<p>" + en.join("</p><p>") + "</p>", "<p>" + cs.join("</p><p>") + "</p>"); }
  function step(en, cs, enList, csList, sec) { return { en: cols("<h2>" + en + "</h2>" + ul(enList), timer(sec)), cs: cols("<h2>" + cs + "</h2>" + ul(csList), timer(sec)) }; }

  var K = {
    warm: L("Warm-up", "Rozehřátí"), ux: L("What is UX", "Co je UX"), proc: L("Design process", "Designový proces"),
    beyond: L("Beyond the screen", "Mimo obrazovku"), access: L("Who is left out", "Kdo zůstane stranou"), wrap: L("Wrap-up", "Závěr")
  };

  // 22 real examples, in a mixed order on purpose: the room groups them into kinds.
  var EXAMPLES = [
    ["⌚", "Smartwatch", "Chytré hodinky"], ["🏧", "ATM", "Bankomat"], ["🗣️", "Smart speaker", "Chytrý reproduktor"], ["🥽", "VR headset game", "Hra ve VR headsetu"],
    ["🎛️", "Thermostat dial", "Kolečko termostatu"], ["💡", "Lamp that shows the weather", "Lampa ukazující počasí"], ["🖐️", "Touchless tap", "Bezdotykový kohoutek"],
    ["🎫", "Ticket machine", "Automat na jízdenky"], ["📱", "AR game on a phone", "AR hra v telefonu"], ["🚗", "Car voice control", "Hlasové ovládání v autě"],
    ["🧸", "Figurine music player", "Přehrávač s figurkami"], ["💍", "Smart ring", "Chytrý prsten"], ["🛒", "Self-checkout", "Samoobslužná pokladna"],
    ["🎮", "Motion games", "Pohybové hry"], ["📬", "Light that glows when mail comes", "Světlo při nové poště"], ["🎚️", "Mixing desk", "Mixážní pult"],
    ["🕶️", "AR glasses", "AR brýle"], ["🎙️", "Voice assistant in the phone", "Hlasový asistent v telefonu"], ["🦶", "Car boot opened by a kick", "Kufr auta otevřený kopnutím"],
    ["📷", "Parking barrier with a camera", "Závora s kamerou"], ["📿", "Fitness band that vibrates", "Fitness náramek, který vibruje"], ["🔊", "Light that turns red when it is loud", "Světlo, které zčervená při hluku"]
  ];
  var VOTE_ITEMS = EXAMPLES.map(function (e, i) { return { id: "e" + i, mark: e[0], text: { en: e[1], cs: e[2] } }; });
  // Photos for nine of the examples (Unsplash, free licence). Credits are shown on the slide and in the README.
  var PHOTOS = [
    { i: 0, f: "smartwatch", by: "Amanz", alt: L("A smartwatch on a wrist showing a notification", "Chytré hodinky na zápěstí s notifikací") },
    { i: 1, f: "atm", by: "Ali Mkumbwa", alt: L("A hand pressing the keypad of an ATM", "Ruka mačkající klávesnici bankomatu") },
    { i: 3, f: "vr-headset", by: "Jessica Lewis", alt: L("A boy wearing a VR headset", "Chlapec s VR headsetem na hlavě") },
    { i: 4, f: "thermostat", by: "Dan LeFebvre", alt: L("A round thermostat on a wall showing 63", "Kulatý termostat na zdi ukazující 63") },
    { i: 7, f: "ticket-machine", by: "ThaimaaOpas", alt: L("A ticket machine at a station", "Automat na jízdenky na nádraží") },
    { i: 11, f: "smart-ring", by: "Andrey Matveev", alt: L("Fingers holding a black smart ring", "Prsty držící černý chytrý prsten") },
    { i: 15, f: "mixing-desk", by: "James Kovin", alt: L("A mixing desk with faders and glowing buttons", "Mixážní pult s fadery a svítícími tlačítky") },
    { i: 17, f: "voice-assistant", by: "Zulfugar Karimov", alt: L("A phone showing an AI assistant asking what it can help with", "Telefon s AI asistentem, který se ptá, s čím pomoci") },
    { i: 20, f: "fitness-band", by: "Nikita Kostrykin", alt: L("A black fitness band with a small screen", "Černý fitness náramek s malým displejem") }
  ];
  function photoGallery(lang) {
    var tile = "position:relative;overflow:hidden;border-radius:12px;background:var(--stage-dim);aspect-ratio:4/3;margin:0";
    var cap = "position:absolute;left:0;right:0;bottom:0;padding:22px 12px 8px;font-size:26px;line-height:1.1;font-weight:700;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.78))";
    var h = PHOTOS.map(function (ph) {
      return '<figure style="' + tile + '"><img src="' + ((window.PHOTO_DATA && window.PHOTO_DATA[ph.f]) || "assets/examples/" + ph.f + ".webp") + '" alt="' + ph.alt[lang].replace(/"/g, "&quot;") + '" style="width:100%;height:100%;object-fit:cover;display:block">' +
        '<figcaption style="' + cap + '">' + EXAMPLES[ph.i][lang === "cs" ? 2 : 1] + '</figcaption></figure>';
    }).join("");
    h += '<div style="' + tile + ';display:flex;align-items:center;justify-content:center;text-align:center;font-size:30px;font-weight:700;padding:12px">' + (lang === "cs" ? "+ 13 dalších na dalším slidu" : "+ 13 more on the next slide") + '</div>';
    var credit = (lang === "cs" ? "Fotografie: Unsplash, " : "Photos: Unsplash, ") + PHOTOS.map(function (ph) { return ph.by; }).join(", ");
    return '<h2>' + (lang === "cs" ? "Skutečné příklady" : "Real examples") + '</h2><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px">' + h + '</div>' +
      '<p style="margin:8px 0 0;font-size:16px;opacity:.7">' + credit + '</p>';
  }
  // The notes for the grouping board are made when the board opens, so that the votes just counted are on them.
  function seedWithVotes() {
    var v = window.DeckWidgets.readVotes("mvt-examples");
    return EXAMPLES.map(function (e, i) { var n = v["e" + i] || 0, tail = n ? " · " + n + "×" : "";
      return { text: { en: e[0] + " " + e[1] + tail, cs: e[0] + " " + e[2] + tail }, c: n ? "hi" : "dim" }; });
  }

  var SORT_ZONES = [{ id: "ui", label: L("UI", "UI") }, { id: "both", label: L("Both", "Obojí") }, { id: "ux", label: L("UX only", "Jen UX") }];
  var SORT_CARDS = [
    { id: "s1", answer: "both", text: L("The button is green", "Tlačítko je zelené"), why: L("The colour is UI. Contrast and meaning make it UX.", "Barva je UI. Kontrast a význam jsou UX.") },
    { id: "s2", answer: "ux", text: L("The canteen queue takes 15 minutes", "Fronta v kantýně trvá 15 minut"), why: L("No interface at all, and it is still your experience.", "Žádné rozhraní, a přesto je to váš zážitek.") },
    { id: "s3", answer: "both", text: L("The error says “Something went wrong”", "Chyba říká „Něco se pokazilo“"), why: L("Words are interface. The feeling afterwards is UX.", "Slova jsou rozhraní. Pocit po přečtení je UX.") },
    { id: "s4", answer: "both", text: L("The app loads for 8 seconds", "Aplikace se načítá 8 sekund"), why: L("Speed is not drawn anywhere, but you feel it.", "Rychlost nikde nenakreslíte, ale cítíte ji.") },
    { id: "s5", answer: "ux", text: L("The barista gets your name wrong", "Barista si splete vaše jméno"), why: L("A service. There is no interface.", "Služba. Žádné rozhraní tu není.") },
    { id: "s6", answer: "both", text: L("The icon is too small to tap", "Ikona je příliš malá na klepnutí"), why: L("A UI choice with a direct UX cost.", "Rozhodnutí v UI s přímou cenou v UX.") }
  ];
  var BOARD_NOTE_EN = "Write with the pen, add notes, move them. Pair another computer to write from there.";

  // Buttons of the presenter view: the pairing of a second computer lives there, not on the slides.
  window.LECTURE_PRESENTER_TOOLS = [
    { id: "pair", label: L("Pair a second computer", "Spárovat druhý počítač"),
      render: function (box, ctx) { return window.DeckBoard.mount(box, ctx, { key: "__pair", pairOnly: true, free: true }); } }
  ];

  // The blocks of the lecture, for the dot vote on the "feedback" slide.
  var FEEDBACK_ITEMS = [
    { id: "l1", min: 6, label: L("Day safari", "Dnešní safari") },
    { id: "l2", min: 10, label: L("UI or UX? The game", "UI, nebo UX? Hra") },
    { id: "l3", min: 26, label: L("Design process in pairs", "Designový proces ve dvojicích") },
    { id: "l4", min: 9, label: L("Real examples: vote and group", "Skutečné příklady: hlasování a seskupení") },
    { id: "l5", min: 15, label: L("Interface autopsy and show and tell", "Rozbor rozhraní a ukázky") },
    { id: "l6", min: 3, label: L("What we found", "Co jsme zjistili") },
    { id: "l7", min: 5, label: L("Building is cheap now (AI)", "Stavět je dnes levné (AI)") },
    { id: "l8", min: 8, label: L("Eyes-closed game", "Hra se zavřenýma očima") }
  ];

  // What is printed for the lecture, and when it is used (shown in the presenter view, button "Print kit").
  var PRINT_ITEMS = [
    { name: L("Client notes", "Poznámky klienta"), file: "workshops/redesign-lab/print/client-note-slips.pdf (and en/, cs/)",
      copies: L("3 copies of the page = 30 slips", "3 kopie stránky = 30 lístků"),
      prep: L("Cut the pages into slips before the lecture, one per student.", "Před přednáškou rozstříhejte stránky na lístky, jeden na studenta."),
      uses: [{ slide: "safari", label: L("Day safari", "Dnešní safari"), text: L("Hand out one slip per student. Each writes ONE annoyance and the thing they try to do.", "Rozdejte každému jeden lístek. Každý napíše JEDNU věc, která ho štve, a co se tím snaží udělat.") },
             { slide: "bridge", label: L("Hand in your note", "Odevzdejte poznámku"), text: L("Collect the slips. In the break sort them into piles by table: the team at table N gets the notes of table N−1.", "Vyberte lístky. O přestávce je roztřiďte do hromádek podle stolů: tým u stolu N dostane poznámky ze stolu N−1.") }] },
    { name: L("Cards of the game for blind players, and playing cards", "Karty ze hry pro nevidomé a hrací karty"), file: "",
      copies: L("yours, not in the print kit", "vaše, nejsou v tiskové sadě"),
      prep: L("Mix the normal cards with the game’s cards. One per student, or one per table if you have fewer.", "Smíchejte běžné karty s kartami ze hry. Jedna na studenta, nebo na stůl, máte-li jich méně."),
      uses: [{ slide: "access-a", label: L("Close your eyes", "Zavřete oči"), text: L("Deal the cards to students with closed eyes; they say the number.", "Rozdejte karty studentům se zavřenýma očima; řeknou číslo.") }] }
  ];
  window.LECTURE_PRESENTER_TOOLS.push({ id: "print", label: L("Print kit", "Tisk"),
    render: function (box, ctx) { return window.DeckWidgets.printList(box, ctx, PRINT_ITEMS, { heading: L("Print: what is used when (lecture)", "Tisk: co a kdy se použije (přednáška)") }); } });

  window.LECTURE_SLIDES = [
    { id: "open", min: 1, center: true, kicker: K.warm, title: L("UX beyond the screen", "UX mimo obrazovku"),
      body: L('<h1>UX beyond the screen</h1><p>Interactive lecture · BI-MVT</p><p class="dk-small">You will use a pen today, not only your ears.</p>',
              '<h1>UX mimo obrazovku</h1><p>Interaktivní přednáška · BI-MVT</p><p class="dk-small">Dnes budete používat tužku, ne jen uši.</p>'),
      notes: notes(["Welcome. Say the deal: about every ten minutes the room does something, nothing is graded, nobody has to draw well. The lecture and the practice are one session with a short break between them.",
                    "Tables stay as they are. Every table needs A4 paper and pens. Hand out the printed client notes (print kit of the redesign lab): each student writes on one later in this block, and these notes become the clients of the practice. Plan: day safari, UI or UX game, the design process in pairs, real examples of non-screen interfaces, an accessibility game, a break.",
                    "Setup check: the deck runs on your Surface (touch). If you want to write on the whiteboards from a second computer, pair it now in the presenter view (button “Pair a second computer”, left, under the controls), once for the whole session."],
                   ["Přivítání. Řekněte pravidla hry: zhruba po deseti minutách si místnost něco vyzkouší, nic se nehodnotí a nikdo nemusí umět kreslit. Přednáška a cvičení jsou jedna lekce s krátkou pauzou mezi nimi.",
                    "Stoly zůstávají, jak jsou. Každý stůl potřebuje papíry A4 a propisky. Rozdejte vytištěné poznámky klienta (tisková sada Redesign lab): každý student jednu napíše později v tomto bloku a tyto poznámky se stanou klienty cvičení. Plán: safari po dni, hra UI nebo UX, designový proces ve dvojicích, skutečné příklady rozhraní bez obrazovky, hra o přístupnosti, pauza.",
                    "Kontrola techniky: prezentace běží na Surface (dotyk). Chcete-li psát z druhého počítače, spárujte ho teď v zobrazení pro přednášejícího (tlačítko „Spárovat druhý počítač“ vlevo pod ovládáním), jednou pro celou lekci."]) },

    { id: "safari", min: 3, kicker: K.warm, title: L("Day safari", "Dnešní safari"),
      body: L(cols("<h2>Day safari</h2>" + ul(["In pairs, walk through your day so far: from the alarm to this room", "Find one thing that worked and one that annoyed you", "Write what annoys you on a client note"]), timer(180)),
              cols("<h2>Dnešní safari</h2>" + ul(["Ve dvojicích projděte dnešní den od budíku po tuto místnost", "Najděte jednu věc, která fungovala, a jednu, která vás štvala", "To, co vás štve, napište na poznámku klienta"]), timer(180))),
      notes: notes(["Start the 3 minute clock. Prompt: alarm, shower, breakfast, transport, door, ticket, coffee machine, the building. Not only apps: a door, a kettle, a ticket gate count.",
                    "The client note is a printed slip: name, table number, the device or service, what annoys me, the thing I try to do with it. Each student writes ONE. You collect them at the end of the lecture; in the break you sort them into piles by table, and in the practice the team at table N gets the notes of table N−1. Say this now, so that students pick something they can explain.",
                    "Examples to suggest if they are stuck: the printer, the dorm laundry, a ticket machine, the lecture-hall projector, a smart speaker that does not understand them, the self-checkout."],
                   ["Spusťte 3minutové odpočítávání. Nápověda: budík, sprcha, snídaně, doprava, dveře, jízdenka, kávovar, budova. Nejen aplikace: dveře, konvice nebo turniket se počítají.",
                    "Poznámka klienta je vytištěný lístek: jméno, číslo stolu, zařízení nebo služba, co mě štve, co se tím snažím udělat. Každý student napíše JEDNU. Na konci přednášky je vyberete, o přestávce je roztřídíte na hromádky podle stolů a v praktickém cvičení dostane tým u stolu N poznámky ze stolu N−1. Řekněte to hned, ať si vyberou něco, co umí vysvětlit.",
                    "Příklady, pokud se zasekli: tiskárna, kolejní prádelna, automat na jízdenky, projektor v sále, chytrý reproduktor, který jim nerozumí, samoobslužná pokladna."]) },

    { id: "board-safari", min: 2, kicker: K.warm, title: L("What worked, what annoyed", "Co fungovalo, co štvalo"),
      render: function (box, ctx) { return window.DeckBoard.mount(box, ctx, { key: "safari", heading: L("Worked · Annoyed", "Fungovalo · Štvalo"), seed: [{ text: L("✓ worked", "✓ fungovalo"), x: 20, y: 12, c: "hi" }, { text: L("✗ annoyed", "✗ štvalo"), x: 620, y: 12, c: "bad" }] }); },
      notes: notes(["Three or four pairs call out what they found, 30 seconds each. You write each on a note (the pen works too) and move it under ✓ or ✗. You can write from the Surface here, or from a second computer once it is paired in the presenter view (“Pair a second computer”); it then follows the slide by itself.",
                    "Look for the words the room uses: confusing, obvious, annoying, comfortable. Point out that most of the annoying things are not screens."],
                   ["Tři nebo čtyři dvojice řeknou, co našly, každá 30 sekund. Zapíšete každé na Post-it (funguje i pero) a přesunete pod ✓ nebo ✗. Můžete psát na Surface, nebo z druhého počítače, pokud je spárovaný v zobrazení pro přednášejícího („Spárovat druhý počítač“); pak sleduje slide sám.",
                    "Všímejte si slov, která místnost používá: matoucí, zřejmé, otravné, pohodlné. Upozorněte, že většina otravných věcí nejsou obrazovky."]) },

    { id: "sort-intro", min: 1, kicker: K.ux, title: L("UI or UX?", "UI, nebo UX?"),
      body: L(call("UI or UX? You decide."), call("UI, nebo UX? Rozhodnete vy.")),
      notes: notes(["Explain the game in one minute. Six statements. For each one every table decides in secret: UI (what you see or touch), UX only (an experience with no interface at all), or both. Write U, B or X on paper. One table drags the card on the touch screen, we reveal.",
                    "Tables that are right keep a point on their paper."],
                   ["Hru vysvětlete za minutu. Šest tvrzení. U každého se každý stůl potají rozhodne: UI (to, co vidíte nebo čeho se dotknete), jen UX (zážitek bez jakéhokoli rozhraní), nebo obojí. Napíšou na papír U, B nebo X. Jeden stůl přetáhne kartu na dotykové obrazovce a odhalíme.",
                    "Stoly, které mají pravdu, si zapíší bod."]) },

    { id: "sort-game", min: 7, kicker: K.ux, title: L("The sorting game", "Třídicí hra"),
      render: function (box, ctx) { return window.DeckWidgets.sorter(box, ctx, { key: "mvt-lecture", heading: L("Drag it where it belongs", "Přetáhněte to, kam to patří"), zones: SORT_ZONES, cards: SORT_CARDS }); },
      notes: notes(["Run the six cards one at a time: tables write their letter (20 seconds), call a table number, that table drags the card to a zone on the Surface (the room may object), press ‘Reveal next’ and read the reason aloud. ‘Reveal all’ if you are short of time. ‘Reset’ for a second class.",
                    "Edge cases invite argument (is a green button ‘both’?). Let two tables defend their view for 20 seconds before you reveal. The window on the projector follows the Surface, and either one can be touched."],
                   ["Projděte šest karet po jedné: stoly napíšou své písmeno (20 sekund), vyvolejte číslo stolu, ten přetáhne kartu do zóny na Surface (místnost může protestovat), stiskněte „Odhalit další“ a přečtěte důvod nahlas. „Odhalit vše“, pokud chybí čas. „Znovu“ pro další skupinu.",
                    "Hraniční případy vyvolávají spor (je zelené tlačítko „obojí“?). Nechte dva stoly hájit svůj názor 20 sekund, než odhalíte. Okno na projektoru sleduje Surface a dotknout se lze obou."]) },

    { id: "sort-rings", min: 2, kicker: K.ux, title: L("UI inside UX", "UI uvnitř UX"),
      body: L(cols("<h2>UI is the part you touch.</h2><p>UX is everything you go through: before, during and after.</p>",
                   '<div style="border:5px solid var(--stage-hi);border-radius:28px;padding:22px;display:grid;gap:14px"><div class="dk-small">Service</div><div style="border:5px solid var(--stage-fg);border-radius:22px;padding:18px;display:grid;gap:12px"><div class="dk-small">UX</div><div style="border:5px solid var(--stage-dim);border-radius:16px;padding:14px"><b style="font-size:40px">UI</b></div></div></div>'),
              cols("<h2>UI je to, čeho se dotýkáte.</h2><p>UX je váš zážitek či zkušenost z té interakce.</p>",
                   '<div style="border:5px solid var(--stage-hi);border-radius:28px;padding:22px;display:grid;gap:14px"><div class="dk-small">Služba</div><div style="border:5px solid var(--stage-fg);border-radius:22px;padding:18px;display:grid;gap:12px"><div class="dk-small">UX</div><div style="border:5px solid var(--stage-dim);border-radius:16px;padding:14px"><b style="font-size:40px">UI</b></div></div></div>')),
      notes: notes(["The picture is the map of what the game just showed: the queue and the barista live in the outer ring, the button colour in the inner one. Say plainly that it is a simplification: experts define UX in slightly different words (Nielsen Norman Group: all aspects of the person’s interaction with the company, its services and its products). Paraphrase, do not read a definition.",
                    "Bridge: you do not get a good experience by decorating the UI. You need a process. That is the next 26 minutes."],
                   ["Obrázek je mapa toho, co hra právě ukázala: fronta a barista leží ve vnějším kruhu, barva tlačítka ve vnitřním. Řekněte otevřeně, že jde o zjednodušení: odborníci definují UX trochu jinými slovy (Nielsen Norman Group: všechny aspekty interakce člověka s firmou, jejími službami a produkty). Parafrázujte, definici nečtěte.",
                    "Přechod: dobré UX nevytvoříte ozdobením UI. Potřebujete proces. A to je dalších 26 minut."]) },

    { id: "proc", min: 3, kicker: K.proc, title: L("Six steps, one loop", "Šest kroků, jeden cyklus"),
      body: L(cols("<h2>Design is a loop</h2><p>We run all six steps now, in pairs, in about 25 minutes.</p>", ol(["Understand", "Define", "Sketch", "Decide", "Prototype", "Validate"])),
              cols("<h2>Design je cyklus</h2><p>Teď projdeme všech šest kroků, ve dvojicích, zhruba za 25 minut.</p>", ol(["Pochopit", "Definovat", "Skicovat", "Rozhodnout", "Prototypovat", "Ověřit"]))),
      notes: notes(["Keep it short. Draw the arrow from step 6 back to step 1 on a flipchart or the board: validation sends you back. Each step has one method that we use right now.",
                    "The pairs are the pairs from the safari. A person without a partner joins a pair and becomes the observer."],
                   ["Buďte stručný. Na flipchart nebo tabuli nakreslete šipku z kroku 6 zpět na krok 1: ověření vás posílá zpátky. Ke každému kroku použijeme jednu metodu.",
                    "Dvojice jsou ze safari. Kdo nemá partnera, přidá se k dvojici a bude pozorovatel."]) },

    { id: "brief", min: 2, kicker: K.proc, title: L("Pick a brief", "Vyberte si zadání"),
      body: { en: "<h2>Design it for your partner</h2><p>Pick one together:</p>" + ul(["A better lunch on a school day", "A better way to wake up", "A better way to get to school"]),
              cs: "<h2>Navrhněte to pro svého partnera</h2><p>Společně si vyberte jedno:</p>" + ul(["Lepší oběd ve školním dni", "Lepší způsob, jak se vzbudit", "Lepší cesta do školy"]) },
      notes: notes(["Each pair picks one of the three. The partner is the user: you cannot design for them without asking. The three briefs all work without any research, and the second one (waking up) is not a screen problem by nature, which sets up the examples later.",
                    "If a pair has a task of its own that is just as small, let them use it."],
                   ["Každá dvojice si vybere jedno ze tří. Partner je uživatel: bez zeptání se pro něj nedá navrhovat. Všechna tři zadání fungují bez jakéhokoli výzkumu a druhé (vstávání) není ze své podstaty problém obrazovky, což připraví příklady později.",
                    "Má-li dvojice vlastní, stejně malé zadání, nechte ji ho použít."]) },

    { id: "understand", min: 4, kicker: K.proc, title: L("1 Understand", "1 Pochopit"),
      body: step("1 Understand", "1 Pochopit", ["Interview your partner: 2 minutes each", "“Tell me about the last time you did this.”", "Ask why. Do not suggest solutions."], ["Veďte rozhovor s partnerem: každý 2 minuty", "„Vyprávěj mi o posledním případu.“", "Ptejte se proč. Nenavrhujte řešení."], 120),
      notes: notes(["Run the clock twice: A interviews B, then swap. Say ‘switch’ loudly. Walk round and listen; the typical mistake is solving (‘you should try…’) or asking yes/no questions. Remind them: why, tell me more, what happened next.",
                    "Each person writes down three things the partner said that surprised them."],
                   ["Spusťte odpočet dvakrát: A ptá se B, pak výměna. Hlasitě řekněte „výměna“. Procházejte a poslouchejte; typická chyba je řešení („zkus…“) nebo otázky na ano/ne. Připomeňte: proč, řekni mi víc, co se stalo potom.",
                    "Každý si zapíše tři věci, které ho u partnera překvapily."]) },

    { id: "define", min: 2, kicker: K.proc, title: L("2 Define", "2 Definovat"),
      body: { en: cols("<h2>2 Define</h2><p>Finish the sentence about your partner:</p><p class=\"dk-big\" style=\"font-size:42px\">… needs a way to ______ because ______.</p>", timer(120)),
              cs: cols("<h2>2 Definovat</h2><p>Dokončete větu o svém partnerovi:</p><p class=\"dk-big\" style=\"font-size:42px\">… potřebuje způsob, jak ______, protože ______.</p>", timer(120)) },
      notes: notes(["One sentence per person, read to the partner. The ‘because’ is the insight and must come from what the partner said. Good: ‘needs a way to eat in 20 minutes because the queue eats half the break’. Weak: ‘needs a better canteen’ (already a solution)."],
                   ["Jedna věta na člověka, přečtená partnerovi. Část „protože“ je poznatek a musí vycházet z toho, co partner řekl. Dobře: „potřebuje způsob, jak se najíst za 20 minut, protože fronta sežere půlku přestávky“. Slabě: „potřebuje lepší kantýnu“ (to už je řešení)."]) },

    { id: "sketch", min: 3, kicker: K.proc, title: L("3 Sketch", "3 Skicovat"),
      body: step("3 Sketch", "3 Skicovat", ["Fold the paper into four boxes", "Four different ideas, one per box", "Silly is allowed. Words and arrows too."], ["Přeložte papír na čtyři políčka", "Čtyři různé nápady, jeden do každého", "Šílené nápady jsou vítány. Slova a šipky taky."], 180),
      notes: notes(["Show how to fold the sheet. Aim for four really different ideas, not four versions of one. Call ‘one minute left’. If someone says they cannot draw: stick figures and boxes are enough."],
                   ["Ukažte, jak se papír přeloží. Cílem jsou čtyři skutečně odlišné nápady, ne čtyři verze jednoho. Zavolejte „ještě minuta“. Kdo říká, že neumí kreslit: stačí panáčci a krabice."]) },

    { id: "decide", min: 1, kicker: K.proc, title: L("4 Decide", "4 Rozhodnout"),
      body: step("4 Decide", "4 Rozhodnout", ["Show your four sketches", "Your partner picks one (or combines two)", "The user decides, not the designer"], ["Ukažte partnerovi své čtyři skici", "Partner vybere jednu (nebo spojí dvě)", "Rozhoduje uživatel, ne designér"], 60),
      notes: notes(["The shortest step and the one teams skip. One minute, the partner points."], ["Nejkratší krok, který týmy rády přeskočí. Jedna minuta, partner ukáže prstem."]) },

    { id: "proto", min: 4, kicker: K.proc, title: L("5 Prototype", "5 Prototypovat"),
      body: step("5 Prototype", "5 Prototypovat", ["Make it testable in 4 minutes", "Paper, cups, a pen, role play: anything", "It only has to survive 2 minutes of use"], ["Za 4 minuty to udělejte tak, aby se to dalo vyzkoušet", "Papír, kelímky, tužka, hraní rolí: cokoli", "Stačí, aby to vydrželo 2 minuty používání"], 240),
      notes: notes(["A prototype is a question you can hold. Examples: a paper menu, a card with a QR code, a person who plays the ‘lunch assistant’. Call the time at 2 minutes and 1 minute."],
                   ["Prototyp je otázka, kterou lze držet v ruce. Příklady: papírové menu, karta s QR kódem, člověk, který hraje „obědového asistenta“. Zavolejte čas ve 2 minutách a v 1 minutě."]) },

    { id: "validate", min: 4, kicker: K.proc, title: L("6 Validate", "6 Ověřit"),
      body: step("6 Validate", "6 Ověřit", ["Your partner tries your prototype", "You watch and stay silent", "Write down where they hesitate"], ["Partner vyzkouší váš prototyp", "Vy pozorujete a mlčíte", "Zapište si, kde partner zaváhal"], 120),
      notes: notes(["Run twice, 2 minutes each. ‘Stay silent’ is hard: do not explain, do not help, watch hands and face. This is the same silent-host rule as in the practice."],
                   ["Spusťte dvakrát po 2 minutách. „Mlčet“ je těžké: nevysvětlujte, nepomáhejte, sledujte ruce a obličej. Je to stejné pravidlo tichého hostitele jako v praktickém cvičení."]) },

    { id: "loop", min: 3, kicker: K.proc, title: L("Back to the loop", "Zpět do cyklu"),
      body: L(call("Who changed their mind after the test?"), call("Kdo po testu změnil názor?")),
      notes: notes(["Hands up: who would now change the idea? Who learned that the problem was different from step 2? Land it: 25 minutes, six steps, an idea tested on a real person. Sketches were cheap, so changing them is cheap. That is the loop. Pairs keep their paper."],
                   ["Zvedněte ruku: kdo by teď nápad změnil? Kdo zjistil, že problém byl jiný než v kroku 2? Zakončete: 25 minut, šest kroků, nápad vyzkoušený na skutečném člověku. Skici byly levné, takže jejich změna je levná. To je cyklus. Dvojice si papíry nechají."]) },

    { id: "stretch", min: 4, kicker: K.beyond, title: L("Stretch", "Protažení"),
      body: L('<h2>Stretch</h2><p>Four minutes. Stand up, talk, get water.</p>' + timer(240), '<h2>Protáhněte se</h2><p>Čtyři minuty. Vstaňte, popovídejte si, napijte se.</p>' + timer(240)),
      notes: notes(["A real break. Move on only when the clock is at zero. If the session is behind, shorten to two minutes rather than skip it."], ["Skutečná pauza. Pokračujte, až když odpočet dojde na nulu. Je-li lekce za plánem, zkraťte na dvě minuty, ale nevynechávejte ji."]) },

    { id: "ex-photos", min: 1, kicker: K.beyond, title: L("Real examples: the photos", "Skutečné příklady: fotky"),
      body: L(photoGallery("en"), photoGallery("cs")),
      notes: notes(["Do not name the kinds yet. Flip through the photos in one minute: ‘who has touched one of these?’ Nine of the 22 examples have a photo; the rest are on the next slide as names only. The photos are only here to wake the room up, the vote follows."],
                   ["Zatím nepojmenovávejte typy. Za minutu projděte fotky: „kdo se něčeho z toho dotkl?“ Devět z 22 příkladů má fotku, zbytek je na dalším slidu jen jako názvy. Fotky slouží jen k probuzení sálu, hned potom následuje hlasování."]) },

    { id: "ex-intro", min: 2, kicker: K.beyond, title: L("Real examples: the vote", "Skutečné příklady: hlasování"),
      render: function (box, ctx) { return window.DeckWidgets.voter(box, ctx, { key: "mvt-examples", items: VOTE_ITEMS, heading: L("Which of these have you used?", "Co z toho jste použili?"), hint: L("Tap once for every raised hand", "Klepněte jednou za každou zvednutou ruku") }); },
      notes: notes(["Do not say the word ‘kinds’ yet. Read the examples out, one by one, ask ‘who used this in the last week?’ and tap the card once for every raised hand (count aloud, or have a student tap). The bars grow as you go. Undo takes back the last tap; it works on the Surface and in either window.",
                    "When you are through, press ‘Sort by votes’: the cards move into ranking order and the top three are marked. Voice, watches and the ticket machine usually win, VR and ambient lose. The votes are carried to the next slide, where they appear on the example notes (for example ‘· 14×’).",
                    "Phones are not needed: this counts hands. Ask for one more example from the room that is not on the list; add it on the next slide’s board."],
                   ["Zatím neříkejte slovo „typy“. Čtěte příklady jeden po druhém, ptejte se „kdo to použil tento týden?“ a za každou zvednutou ruku klepněte jednou na kartu (můžete počítat nahlas, nebo nechat klepat studenta). Sloupce rostou. „Zpět“ vrátí poslední klepnutí; funguje na Surface i v obou oknech.",
                    "Až skončíte, stiskněte „Seřadit podle hlasů“: karty se animovaně přeskládají do pořadí a první tři se označí. Obvykle vyhrávají hlas, hodinky a automat na jízdenky, prohrávají VR a okolní rozhraní. Hlasy se přenesou na další slide, kde se objeví na Post-itech s příklady (například „· 14×“).",
                    "Telefony nejsou potřeba: počítají se ruce. Zeptejte se na jeden další příklad z místnosti, který na seznamu není; přidáte ho na tabuli na dalším slidu."]) },

    { id: "ex-group", min: 4, kicker: K.beyond, title: L("Group them", "Seskupte je"),
      render: function (box, ctx) { return window.DeckBoard.mount(box, ctx, { key: "groups", seed: seedWithVotes, seedCols: 6, small: true }); },
      notes: notes(["Now you group the 22 notes on the Surface: ask the room ‘what belongs together, and why?’ and drag the notes into groups. Draw a circle around a group with the pen and write its name on a note. Expect the room to find roughly these kinds: watches and wearables, special devices (ATM, ticket machine, self-checkout), VR and AR, voice, gesture, tangible (dials, figurines, mixing desk), ambient (light and glow). If the room finds a different split, use theirs and say where it differs.",
                    "Tip: the same board is on the second computer too. A student can come to the Surface, or you can group from your seat."],
                   ["Teď seskupíte 22 Post-itů na Surface: zeptejte se místnosti „co patří k sobě a proč?“ a přetahujte Post-ity do skupin. Perem kolem skupiny nakreslete kruh a napište její název na Post-it. Čekejte zhruba tyto typy: hodinky a nositelná zařízení, speciální zařízení (bankomat, automat na jízdenky, samoobslužná pokladna), VR a AR, hlas, gesta, hmatatelné (kolečka, figurky, mixážní pult), okolní (světlo a záře). Pokud místnost najde jiné členění, použijte její a řekněte, v čem se liší.",
                    "Tip: stejná tabule je i na druhém počítači. Student může přijít k Surface, nebo můžete skupiny dělat ze svého místa."]) },

    { id: "deal", min: 2, kicker: K.beyond, title: L("Your table’s kind", "Typ rozhraní vašeho stolu"),
      render: function (box, ctx) {
        return window.DeckWidgets.dealer(box, ctx, { key: "mvt-lecture", cards: window.UXModalities, heading: L("Your table’s kind", "Typ rozhraní vašeho stolu"), hint: L("Press the button for the first table", "Stiskněte tlačítko pro první stůl") });
      },
      notes: notes(["Press once per table, in table order. Seven kinds, six tables: one stays spare. This is the list from the grouping; if the room found a different split, let the tables pick a group from the board instead. Each table reads its card out loud and keeps its kind for the rest of the lecture and for the practice.",
                    "Tell the tables: now think of one real product of your kind that someone at the table knows. You take it apart next."],
                   ["Stiskněte jednou za každý stůl v pořadí stolů. Sedm typů, šest stolů: jeden zůstane navíc. Je to seznam ze seskupování; pokud místnost našla jiné členění, nechte stoly vybrat skupinu z tabule. Každý stůl přečte svou kartu nahlas a drží si svůj typ po zbytek přednášky i v praktickém cvičení.",
                    "Řekněte stolům: teď vymyslete jeden skutečný produkt svého typu, který někdo u stolu zná. Hned ho rozebereme."]) },

    { id: "autopsy", min: 7, kicker: K.beyond, title: L("Interface autopsy", "Rozbor rozhraní"),
      body: L(cols("<h2>Take it apart</h2><p>One real product of your kind. Four questions:</p>" + ol(["How do you start it?", "How do you know it worked?", "What happens when it goes wrong?", "Who is left out?"]), timer(420)),
              cols("<h2>Rozeberte to</h2><p>Jeden skutečný produkt typu zařízení/rozhraní vašeho stolu. Čtyři otázky:</p>" + ol(["Jak ho spustíte?", "Jak poznáte, že to zafungovalo?", "Co se stane, když se něco pokazí?", "Kdo zůstane stranou?"]), timer(420))),
      notes: notes(["Each table writes the name of its example at the top of a paper and answers the four questions in 6 minutes. The first three are the same fields as the interface card in the practice, on purpose.",
                    "Starters if a table cannot think of one: watches (smartwatch, fitness band), special devices (ATM, ticket machine, self-checkout), VR and AR (a headset game, AR glasses), voice (smart speaker, car voice control), gesture (touchless tap, motion game), tangible (thermostat dial, mixing desk), ambient (a lamp that glows when mail comes). Walk round; prompt with ‘what would a stranger do first?’ when a table only describes the product."],
                   ["Každý stůl napíše název svého příkladu nahoru na papír a za 6 minut odpoví na čtyři otázky. První tři jsou záměrně stejná pole jako karta rozhraní v praktickém cvičení.",
                    "Nápověda, když stůl nic nevymyslí: hodinky (chytré hodinky, fitness náramek), speciální zařízení (bankomat, automat na jízdenky, samoobslužná pokladna), VR a AR (hra v headsetu, AR brýle), hlas (chytrý reproduktor, hlasové ovládání v autě), gesta (bezdotykový kohoutek, pohybová hra), hmatatelné (kolečko termostatu, mixážní pult), okolní (lampa, která svítí při nové poště). Procházejte místností; když stůl jen popisuje produkt, zeptejte se „co by udělal cizí člověk jako první?“"]) },

    { id: "autopsy-show", min: 8, kicker: K.beyond, title: L("Show and tell", "Ukázky"),
      body: L(cols("<h2>One minute each</h2>" + ul(["Name your example", "One thing it does well", "One thing that fails or leaves someone out"]), timer(60)),
              cols("<h2>Minuta pro každý stůl</h2>" + ul(["Řekněte, co jste rozebrali", "Jedna věc, kterou dělá dobře", "Jedna věc, která selhává nebo někoho vynechává"]), timer(60))),
      notes: notes(["Reset and start the 60 second clock for each table. Stop them at zero. Others may ask one question. Write the failures and the people who are left out on a flipchart or the board; the next slide uses them.",
                    "Six tables take about 7 minutes with changeovers."],
                   ["Pro každý stůl odpočet vynulujte a spusťte na 60 sekund. Na nule je zastavte. Ostatní mohou položit jednu otázku. Selhání a lidi, kteří zůstali stranou, pište na flipchart nebo tabuli; další slide je použije.",
                    "Šest stolů zabere i s přechody asi 7 minut."]) },

    { id: "debrief", min: 3, kicker: K.beyond, title: L("What we found", "Co jsme zjistili"),
      render: function (box, ctx) { return window.DeckBoard.mount(box, ctx, { key: "debrief", heading: L("What works. What fails.", "Co funguje. Co selhává."), seed: [{ text: L("✓ works", "✓ funguje"), x: 20, y: 12, c: "hi" }, { text: L("✗ fails or leaves someone out", "✗ selhává nebo někoho vynechává"), x: 560, y: 12, c: "bad" }] }); },
      notes: notes(["Sort what the tables said into the two columns on the board. Ask: what repeats across kinds? Typical: no feedback (did it work?), nothing to see so no way to know what is possible, errors that cannot be undone, people left out.",
                    "Land it: the screen used to give feedback, choices and undo for free. When it goes, someone has to design them back in. That is what the practice is about."],
                   ["Řekněte, co stoly řekly, a roztřiďte to do dvou sloupců na tabuli. Zeptejte se: co se opakuje napříč typy? Typicky: žádná zpětná vazba (povedlo se?), nic k vidění, takže nevíte, co je možné, chyby, které nelze vzít zpět, vynechaní lidé.",
                    "Zakončete: obrazovka dřív dávala zpětnou vazbu, nabídku i krok zpět zdarma. Když zmizí, někdo to musí navrhnout znovu. O tom je praktické cvičení."]) },

    { id: "ai", min: 5, kicker: K.wrap, title: L("Building is cheap now", "Stavět je dnes levné"),
      body: L(cols("<h2>Building got cheap.</h2><h2>Being wrong did not.</h2>", ul(["An app takes minutes with AI", "A voice or chat has no menu to read", "So: what do you test, and with whom?"])),
              cols("<h2>Stavění zlevnilo.</h2><h2>Omyl ne.</h2>", ul(["Aplikace vznikne s AI za minuty", "Hlas nebo chat nemá menu ke čtení", "Takže: co testujete a s kým?"]))),
      notes: notes(["Ask: ‘Who built something with AI in the last month?’ Hands. ‘Who tested it with someone who did not build it?’ Fewer hands. Then show a chat or voice interface you like or dislike and ask: how does a new user know what it can do?",
                    "Land it: the faster we can build, the more it matters to find out early whether anyone needs it and whether it works for them. Keep it to the one question; do not start a debate about AI."],
                   ["Zeptejte se: „Kdo za poslední měsíc něco postavil s AI?“ Ruce. „Kdo to otestoval s někým, kdo to nestavěl?“ Méně rukou. Pak ukažte chat nebo hlasové rozhraní, které se vám líbí nebo nelíbí, a zeptejte se: jak nový uživatel pozná, co umí?",
                    "Zakončete: čím rychleji umíme stavět, tím víc záleží na tom, abychom včas zjistili, zda to někdo potřebuje a zda mu to funguje. Držte se jedné otázky; nezačínejte debatu o AI."]) },

    { id: "access-a", min: 6, kicker: K.access, title: L("Close your eyes", "Zavřete oči"),
      body: L(cols("<h2>Close your eyes</h2><p>I deal a card. Tell me its number.</p>", timer(300)),
              cols("<h2>Zavřete oči</h2><p>Dám vám kartu. Řekněte mi její číslo.</p>", timer(300))),
      notes: notes(["Everyone closes their eyes. You deal a card to each person (or each table, if you have fewer cards) and ask them to tell you its number. Mix normal playing cards with the cards from the game for blind players, so that the room feels the difference. Some will guess right, some will not, and some will quickly find how.",
                    "Let them open their eyes for the reveal. Ask: which cards could you read? Why? What was different about them?",
                    "Practical: decide beforehand how many cards you have and whether the room does it all at once or table by table."],
                   ["Všichni zavřou oči. Každému člověku (nebo stolu, máte-li méně karet) dáte kartu a zeptáte se na její číslo. Smíchejte běžné hrací karty s kartami ze hry pro nevidomé, ať místnost pocítí rozdíl. Někdo uhádne, někdo ne, a někdo rychle přijde na to, jak na to.",
                    "Při odhalení nechte otevřít oči. Zeptejte se: které karty jste uměli přečíst? Proč? V čem byly jiné?",
                    "Prakticky: předem se rozhodněte, kolik karet máte a zda to místnost udělá naráz, nebo stůl po stole."]) },

    { id: "access-b", min: 2, kicker: K.access, title: L("The design behind it", "Design za tím"),
      body: L("<h2>What did the design give you instead of sight?</h2>" + ul(["Which cards could you read, and why?", "Who else does an app leave out?"]),
              "<h2>Co vám design dal místo zraku?</h2>" + ul(["Které karty jste uměli přečíst a proč?", "Koho ještě aplikace vynechává?"])),
      notes: notes(["Discuss the design behind the game’s cards: what carries the number when sight is gone (touch, shape, texture)? Then turn it around: which parts of an app, a ticket machine or a voice assistant would be impossible for a blind user, a deaf user, someone with a tremor? Link back to the fourth autopsy question: who is left out?"],
                   ["Probereme design karet ze hry: co nese číslo, když zmizí zrak (hmat, tvar, struktura)? Pak to otočte: které části aplikace, automatu na jízdenky nebo hlasového asistenta by byly nemožné pro nevidomého, neslyšícího, někoho s třesem rukou? Navažte na čtvrtou otázku rozboru: kdo zůstane stranou?"]) },

    { id: "bridge", min: 2, kicker: K.wrap, title: L("Hand in your note, then the break", "Odevzdejte poznámku, pak pauza"),
      body: L("<h2>Next: the redesign lab</h2>" + ul(["Hand in your client note", "A short break", "Then you design for a real client, and test it"]),
              "<h2>Dál: Redesign lab</h2>" + ul(["Odevzdejte poznámku klienta", "Krátká pauza", "Pak navrhujete pro skutečného klienta a testujete"])),
      notes: notes(["Collect the client notes now. In the break sort them into piles by table number: the team at table N will get the notes written at table N−1. Check that every note has the device or service, what annoys the person, and the thing they try to do; those are the brief.",
                    "Tell the room when the practice starts."],
                   ["Vyberte poznámky klientů. O přestávce je roztřiďte do hromádek podle čísla stolu: tým u stolu N dostane poznámky napsané u stolu N−1. Zkontrolujte, že každá obsahuje zařízení nebo službu, co člověka štve a co se snaží udělat; to je zadání.",
                    "Řekněte místnosti, kdy cvičení začíná."]) },

    { id: "end", min: 2, kicker: K.wrap, title: L("One thing to take away", "Co si odnesete"),
      body: L(call("One sentence: what will you do differently when you design something?"), call("Jedna věta: co uděláte jinak, až budete něco navrhovat?")),
      notes: notes(["Each student writes one sentence on the back of today’s paper; those who want read it. Ask for questions. Thank the room. Hand in the client note on the way out."],
                   ["Každý student napíše jednu větu na zadní stranu dnešního papíru; kdo chce, přečte ji. Zeptejte se, zda mají otázky. Poděkujte. Poznámku klienta odevzdají při odchodu."]) },

    { id: "feedback", min: 0, kicker: K.wrap, title: L("Feedback: dot vote", "Zpětná vazba: tečky"),
      render: function (box, ctx) { return window.DeckWidgets.dotVote(box, ctx, { key: "mvt-lecture-feedback", items: FEEDBACK_ITEMS,
        heading: L("Most useful, and what to cut?", "Co bylo nejužitečnější a co vyřadit?"),
        hint: L("On your way to the break: one green dot and one red dot. Anonymous.", "Cestou na pauzu: jedna zelená a jedna červená tečka. Anonymně.") }); },
      notes: notes(["Leave this slide up during the break, on the Surface (it needs no minutes in the plan). On the way out each student picks green (most useful) or red (cut it) and taps one block, then the other colour and another block. It is anonymous and quick, and takes about 20 seconds each. Say the rule once: one green and one red per person.",
                    "When the break ends, read the result aloud in 20 seconds. The red blocks are what to cut or shorten next time. “Copy results” puts the counts on the clipboard as text; paste them into the vault note before you close the page. The counts are also kept in the browser for 12 hours, and the Reset button clears them."],
                   ["Nechte tento slide zobrazený o přestávce na Surface (v plánu nemá žádné minuty). Cestou ven si každý student vybere zelenou (nejužitečnější) nebo červenou (vyřadit) a klepne na jeden blok, pak na druhou barvu a jiný blok. Je to anonymní a rychlé, asi 20 sekund na člověka. Pravidlo řekněte jednou: jedna zelená a jedna červená na člověka.",
                    "Až přestávka skončí, přečtěte výsledek nahlas za 20 sekund. Červené bloky jsou to, co příště zkrátit nebo vynechat. „Kopírovat výsledky“ dá čísla do schránky jako text; vložte je do poznámky ve vaultu, než stránku zavřete. Počty se také 12 hodin pamatují v prohlížeči a tlačítko Znovu je smaže."]) }
  ];
  // A highlighted "Print" line at the top of the speaker notes of the slides where something printed is used.
  function addPrint(slides, id, en, cs) {
    slides.forEach(function (sl) { if (sl.id === id) { sl.notes = { en: '<p class="dk-print"><b>Print:</b> ' + en + "</p>" + sl.notes.en, cs: '<p class="dk-print"><b>Tisk:</b> ' + cs + "</p>" + sl.notes.cs }; } });
  }
  addPrint(window.LECTURE_SLIDES, "open", "before the lecture, print 3 copies of the client-note page (30 slips) and cut them: workshops/redesign-lab/print/client-note-slips.pdf.", "před přednáškou vytiskněte 3 kopie stránky s poznámkami klienta (30 lístků) a rozstříhejte je: workshops/redesign-lab/print/client-note-slips.pdf.");
  addPrint(window.LECTURE_SLIDES, "safari", "hand out the client-note slips now, one per student.", "rozdejte teď lístky s poznámkou klienta, jeden na studenta.");
  addPrint(window.LECTURE_SLIDES, "access-a", "not in the kit: your game cards mixed with playing cards.", "není v sadě: vaše karty ze hry smíchané s hracími kartami.");
  addPrint(window.LECTURE_SLIDES, "bridge", "collect the client-note slips now and sort them by table in the break.", "vyberte teď lístky s poznámkou klienta a o přestávce je roztřiďte podle stolů.");
})();
