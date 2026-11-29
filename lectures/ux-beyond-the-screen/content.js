// UX beyond the screen: all the words of the lecture, English and Czech side by side.
// Edit this file, not the engine. Every slide: id, min (planned minutes, they add up to the 90 minute slot),
// kicker (small label), title (used in the outline), body (HTML) or render, notes (HTML, presenter view only).
// Timers: <div class="dk-timer" data-seconds="180"></div>. The plan clock in the presenter view compares the real time with `min`.

(function () {
  "use strict";
  var Q = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>';
  function L(en, cs) { return { en: en, cs: cs }; }
  function timer(sec, id) { return '<div class="dk-timer" data-seconds="' + sec + '"' + (id ? ' data-id="' + id + '"' : "") + "></div>"; }
  function ul(a) { return "<ul>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }
  function ol(a) { return "<ol>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>"; }
  function call(t) { return '<div class="dk-callout">' + Q + '<p class="dk-big">' + t + "</p></div>"; }
  function cols(a, b) { return '<div class="dk-cols"><div>' + a + "</div><div>" + b + "</div></div>"; }
  function notes(en, cs) { return L("<p>" + en.join("</p><p>") + "</p>", "<p>" + cs.join("</p><p>") + "</p>"); }

  var K = {
    warm: L("Warm-up", "Rozehřátí"), ux: L("What is UX", "Co je UX"), proc: L("Design process", "Designový proces"),
    beyond: L("Beyond the screen", "Mimo obrazovku"), wrap: L("Wrap-up", "Závěr")
  };

  var H10 = [
    ["Visibility of system status", "Viditelnost stavu systému"], ["Match with the real world", "Soulad se skutečným světem"],
    ["User control and freedom", "Kontrola a svoboda uživatele"], ["Consistency and standards", "Konzistence a standardy"],
    ["Error prevention", "Prevence chyb"], ["Recognition, not recall", "Rozpoznání místo vzpomínání"],
    ["Flexibility and efficiency", "Flexibilita a efektivita"], ["Minimalist design", "Minimalistický design"],
    ["Help with errors", "Pomoc při chybách"], ["Help and documentation", "Nápověda a dokumentace"]
  ];
  function tenList(lang) {
    var i = lang === "cs" ? 1 : 0, half = H10.map(function (h) { return "<li>" + h[i] + "</li>"; });
    return '<div class="dk-cols"><ol class="dk-small" start="1">' + half.slice(0, 5).join("") + '</ol><ol class="dk-small" start="6">' + half.slice(5).join("") + "</ol></div>";
  }

  // The tour of seven interface types: a list from the shared modality data.
  function tour(box, ctx) {
    var lang = ctx.lang === "cs" ? "cs" : "en";
    var h = document.createElement("h2"); h.textContent = lang === "cs" ? "Sedm druhů rozhraní bez klasické obrazovky" : "Seven kinds of interface that are not a screen"; box.appendChild(h);
    var u = document.createElement("ul");
    window.UXModalities.forEach(function (m) {
      var li = document.createElement("li"); li.style.fontSize = "30px";
      var b = document.createElement("b"); b.textContent = m.mark + " " + m.title[lang] + ": ";
      li.appendChild(b); li.appendChild(document.createTextNode(m.eg[lang])); u.appendChild(li);
    });
    box.appendChild(u);
    var q = document.createElement("p"); q.className = "dk-small"; q.style.marginTop = "14px";
    q.textContent = lang === "cs" ? "Zvedněte ruku u těch, které jste tento týden použili." : "Hands up for every one you used this week.";
    box.appendChild(q);
  }

  window.LECTURE_SLIDES = [
    { id: "open", min: 1, kicker: K.warm, title: L("UX beyond the screen", "UX mimo obrazovku"),
      body: L('<h1>UX beyond the screen</h1><p>Interactive lecture · BI-MVT</p><p class="dk-small">You will use a pen today, not only your ears.</p>',
              '<h1>UX mimo obrazovku</h1><p>Interaktivní přednáška · BI-MVT</p><p class="dk-small">Dnes budete používat tužku, ne jen uši.</p>'),
      notes: notes(["Welcome. Say the deal: about every 10 minutes you will do something, nothing is graded and nobody has to draw well.",
                    "Tables stay as they are. Each table needs paper (A4, several sheets), a few pens, and later sticky notes if you have them. Show the plan in one sentence: UX, then the design process in 25 minutes, then interfaces without screens."],
                   ["Přivítání. Řekněte pravidla hry: zhruba po deseti minutách si něco zkusíte, nic se nehodnotí a nikdo nemusí umět kreslit.",
                    "Stoly zůstávají, jak jsou. Každý stůl potřebuje papíry A4 (víc archů), pár propisek a později lepicí papírky, pokud je máte. Plán jednou větou: UX, pak designový proces za 25 minut, pak rozhraní bez obrazovek."]) },

    { id: "safari", min: 6, kicker: K.warm, title: L("Room safari", "Safari po místnosti"),
      body: L(cols("<h2>Room safari</h2>" + ul(["In pairs, look around this room.", "Find one thing that works well and one that annoys you.", "Why? Who is it designed for?"]), timer(180)),
              cols("<h2>Safari po místnosti</h2>" + ul(["Ve dvojicích se podívejte kolem sebe.", "Najděte jednu věc, která funguje dobře, a jednu, která vás štve.", "Proč? Pro koho je navržená?"]), timer(180))),
      notes: notes(["Start the 3 minute clock. Typical finds: the door that needs a push or a pull, the projector remote, the light switches, the window blinds, the chairs.",
                    "After the clock take 3 or 4 pairs, 30 seconds each. Write the words they use on the board: confusing, obvious, annoying, comfortable. Those are experience words, and we use them in the next slides.",
                    "Tip: ask one pair for an object nobody designed for them. That prepares the point that every interface has a user it was made for."],
                   ["Spusťte 3minutové odpočítávání. Obvyklé nálezy: dveře, u kterých nevíte, jestli tlačit, nebo táhnout, dálkový ovladač projektoru, vypínače, žaluzie, židle.",
                    "Po odpočtu vezměte 3 až 4 dvojice, každou na 30 sekund. Slova, která použijí, pište na tabuli: matoucí, zřejmé, otravné, pohodlné. To jsou slova o zážitku a použijeme je v dalších slidech.",
                    "Tip: zeptejte se jedné dvojice na věc, která nebyla navržená pro ně. Připravíte tím poznatek, že každé rozhraní má uživatele, pro kterého vzniklo."]) },

    { id: "uiux-task", min: 4, kicker: K.ux, title: L("UI, UX or both?", "UI, UX, nebo obojí?"),
      body: L("<h2>UI, UX or both?</h2><p>Each table writes <b>UI</b>, <b>UX</b> or <b>both</b> for each line. You have 2 minutes.</p>" + ol(["The button is green", "The canteen queue takes 15 minutes", "The error says “Something went wrong”", "The app loads for 8 seconds", "The barista gets your name wrong"]),
              "<h2>UI, UX, nebo obojí?</h2><p>Každý stůl napíše ke každému řádku <b>UI</b>, <b>UX</b> nebo <b>obojí</b>. Máte 2 minuty.</p>" + ol(["Tlačítko je zelené", "Fronta v kantýně trvá 15 minut", "Chybová hláška říká „Něco se pokazilo“", "Aplikace se načítá 8 sekund", "Barista si splete vaše jméno"])),
      notes: notes(["Let tables argue; the disagreement is the point. Take answers by show of hands per line, do not give the answer yet.",
                    "Where it lands: 1 both (the colour is UI, but contrast and meaning are UX), 2 UX only (no interface at all, the queue is still your experience), 3 both (words are interface, and the feeling afterwards is UX), 4 both (speed is not drawn anywhere, but you feel it), 5 UX only (service, no interface).",
                    "Do not explain more than a sentence per line. The next slide gives the picture."],
                   ["Nechte stoly hádat se, právě nesouhlas je cílem. Odpovědi zjistěte zvednutím ruky ke každému řádku, správnou odpověď zatím neříkejte.",
                    "Kam to spadá: 1 obojí (barva je UI, ale kontrast a význam jsou UX), 2 jen UX (žádné rozhraní tu není, fronta je přesto váš zážitek), 3 obojí (slova jsou rozhraní, pocit po přečtení je UX), 4 obojí (rychlost nikde nenakreslíte, ale cítíte ji), 5 jen UX (služba, žádné rozhraní).",
                    "U každého řádku stačí jedna věta. Obrázek dá další slide."]) },

    { id: "uiux-def", min: 4, kicker: K.ux, title: L("UI inside UX", "UI uvnitř UX"),
      body: L(cols("<h2>UI is the part you touch.</h2><p>UX is everything you go through: before, during and after.</p>",
                   '<div style="border:5px solid var(--stage-hi);border-radius:28px;padding:22px;display:grid;gap:14px"><div class="dk-small">Service</div><div style="border:5px solid var(--stage-fg);border-radius:22px;padding:18px;display:grid;gap:12px"><div class="dk-small">UX</div><div style="border:5px solid var(--stage-dim);border-radius:16px;padding:14px"><b style="font-size:40px">UI</b></div></div></div>'),
              cols("<h2>UI je to, čeho se dotýkáte.</h2><p>UX je všechno, čím procházíte: před, během a po.</p>",
                   '<div style="border:5px solid var(--stage-hi);border-radius:28px;padding:22px;display:grid;gap:14px"><div class="dk-small">Služba</div><div style="border:5px solid var(--stage-fg);border-radius:22px;padding:18px;display:grid;gap:12px"><div class="dk-small">UX</div><div style="border:5px solid var(--stage-dim);border-radius:16px;padding:14px"><b style="font-size:40px">UI</b></div></div></div>')),
      notes: notes(["Give the answers to the previous slide now, one line each, with the nested picture as the map: the queue and the barista live in the outer ring, the button colour in the inner one.",
                    "Say plainly that this is a teaching simplification: experts define UX in slightly different words (Nielsen Norman Group: all aspects of the person's interaction with the company, its services and its products). Paraphrase, do not read a definition aloud.",
                    "Bridge: you cannot design a good experience by decorating the UI. You need a process. That is the next 25 minutes."],
                   ["Teď řekněte odpovědi k předchozímu slidu, po jedné větě, a použijte obrázek jako mapu: fronta a barista leží ve vnějším kruhu, barva tlačítka ve vnitřním.",
                    "Řekněte otevřeně, že jde o zjednodušení pro výuku: odborníci definují UX trochu jinými slovy (Nielsen Norman Group: všechny aspekty interakce člověka s firmou, jejími službami a produkty). Parafrázujte, definici nečtěte nahlas.",
                    "Přechod: dobré UX nevytvoříte ozdobením UI. Potřebujete proces. A to je dalších 25 minut."]) },

    { id: "proc", min: 3, kicker: K.proc, title: L("Six steps, one loop", "Šest kroků, jedna smyčka"),
      body: L(cols("<h2>Design is a loop</h2><p>We run all six steps now, in pairs, in 25 minutes.</p>", ol(["Understand", "Define", "Sketch", "Decide", "Prototype", "Validate"])),
              cols("<h2>Design je smyčka</h2><p>Teď projdeme všech šest kroků, ve dvojicích, za 25 minut.</p>", ol(["Pochopit", "Definovat", "Skicovat", "Rozhodnout", "Prototypovat", "Ověřit"]))),
      notes: notes(["Keep it to 2 minutes. Draw the arrow from step 6 back to step 1 on the board: validation sends you back.",
                    "The steps are the same ones as in the longer Introduction to UX lecture: understand, define, sketch, decide, prototype, validate. Each step has one method that we use right now.",
                    "The pairs are the pairs from the safari. If a pair has only one person, join a trio: the third person watches and reports."],
                   ["Držte se dvou minut. Na tabuli nakreslete šipku z kroku 6 zpět na krok 1: ověření vás posílá zpátky.",
                    "Kroky jsou stejné jako v delší přednášce Úvod do UX: pochopit, definovat, skicovat, rozhodnout, prototypovat, ověřit. Ke každému kroku použijeme jednu metodu.",
                    "Dvojice zůstávají ze safari. Kdo je sám, přidá se do trojice: třetí člověk pozoruje a referuje."]) },

    { id: "brief", min: 1, kicker: K.proc, title: L("The brief", "Zadání"),
      body: L(call("Design a better lunch on a school day for your partner"), call("Navrhněte lepší oběd ve školním dni pro svého partnera")),
      notes: notes(["Read it aloud and say: the partner is the user, and you cannot design for them without asking.",
                    "If the room has many people who bring their own lunch, that is fine: the brief is about the experience of eating, not about the canteen."],
                   ["Přečtěte zadání nahlas a řekněte: partner je uživatel a bez ptaní se pro něj nedá navrhovat.",
                    "Pokud si v místnosti mnoho lidí nosí oběd z domova, nevadí to: zadání je o zážitku z jídla, ne o kantýně."]) },

    { id: "understand", min: 5, kicker: K.proc, title: L("1 Understand", "1 Pochopit"),
      body: L(cols("<h2>1 Understand</h2>" + ul(["Interview your partner: 2 minutes each", "“Tell me about the last time you had lunch at school.”", "Ask why. Do not suggest solutions."]), timer(120)),
              cols("<h2>1 Pochopit</h2>" + ul(["Veďte rozhovor s partnerem: každý 2 minuty", "„Vyprávěj mi o posledním obědě ve škole.“", "Ptejte se proč. Nenavrhujte řešení."]), timer(120))),
      notes: notes(["Run the clock twice: first A interviews B, then switch. Say ‘switch’ loudly at the end of the first round.",
                    "Walk round and listen. Typical mistakes: pairs start to solve (‘you should try the new place’) or ask yes/no questions. Remind them: why, tell me more, what happened next.",
                    "Each person takes notes on paper: three things the partner said that surprised them."],
                   ["Spusťte odpočet dvakrát: nejdřív A ptá se B, pak se vymění. Na konci prvního kola hlasitě řekněte „výměna“.",
                    "Projděte místností a poslouchejte. Typické chyby: dvojice začnou rovnou řešit („zkus tu novou restauraci“) nebo kladou otázky na ano/ne. Připomeňte: proč, řekni mi víc, co se stalo potom.",
                    "Každý si na papír zapisuje tři věci, které ho u partnera překvapily."]) },

    { id: "define", min: 3, kicker: K.proc, title: L("2 Define", "2 Definovat"),
      body: L(cols("<h2>2 Define</h2><p>Finish the sentence about your partner:</p><p class=\"dk-big\" style=\"font-size:44px\">… needs a way to ______ because ______.</p>", timer(120)),
              cols("<h2>2 Definovat</h2><p>Dokončete větu o svém partnerovi:</p><p class=\"dk-big\" style=\"font-size:44px\">… potřebuje způsob, jak ______, protože ______.</p>", timer(120))),
      notes: notes(["One sentence per person, written on paper and read to the partner. The ‘because’ is the insight: it should be something the partner said, not a guess.",
                    "Good: ‘needs a way to eat in 20 minutes because the queue eats half of the break’. Weak: ‘needs a better canteen’ (that is already a solution)."],
                   ["Jedna věta na člověka, napsaná na papír a přečtená partnerovi. Část „protože“ je poznatek: má vycházet z toho, co partner řekl, ne z odhadu.",
                    "Dobře: „potřebuje způsob, jak se najíst za 20 minut, protože fronta sežere polovinu přestávky“. Slabě: „potřebuje lepší kantýnu“ (to už je řešení)."]) },

    { id: "sketch", min: 4, kicker: K.proc, title: L("3 Sketch", "3 Skicovat"),
      body: L(cols("<h2>3 Sketch</h2>" + ul(["Fold the paper into four boxes", "Draw four different ideas, one per box", "Silly is allowed. Words and arrows are allowed."]), timer(180)),
              cols("<h2>3 Skicovat</h2>" + ul(["Přeložte papír na čtyři políčka", "Nakreslete čtyři různé nápady, jeden do každého políčka", "Hloupé je dovoleno. Slova a šipky taky."]), timer(180))),
      notes: notes(["Show how to fold the sheet. Aim for four really different ideas, not four versions of one. Call ‘one minute left’.",
                    "If someone says they cannot draw: stick figures and boxes are enough, this is a thinking tool, not a drawing."],
                   ["Ukažte, jak se papír přeloží. Cílem jsou čtyři skutečně odlišné nápady, ne čtyři verze jednoho. Zavolejte „ještě minuta“.",
                    "Kdo říká, že neumí kreslit: stačí panáčci a krabice, je to nástroj na přemýšlení, ne kresba."]) },

    { id: "decide", min: 2, kicker: K.proc, title: L("4 Decide", "4 Rozhodnout"),
      body: L(cols("<h2>4 Decide</h2>" + ul(["Show your four sketches to your partner", "Your partner picks one (or combines two)", "The user decides, not the designer"]), timer(60)),
              cols("<h2>4 Rozhodnout</h2>" + ul(["Ukažte partnerovi svoje čtyři skici", "Partner vybere jednu (nebo spojí dvě)", "Rozhoduje uživatel, ne designér"]), timer(60))),
      notes: notes(["This is the shortest step and the one teams skip. Make it sharp: one minute, the partner points.",
                    "In a real project a team votes with dots on the sketches; here the partner is the whole jury."],
                   ["Nejkratší krok, který týmy rády přeskočí. Udělejte ho ostrý: jedna minuta, partner ukáže prstem.",
                    "V reálném projektu tým hlasuje body na skicách; tady je celou porotou partner."]) },

    { id: "proto", min: 5, kicker: K.proc, title: L("5 Prototype", "5 Prototypovat"),
      body: L(cols("<h2>5 Prototype</h2>" + ul(["Make the chosen idea testable in 4 minutes", "Paper, cups, a pen, role play: anything", "It only has to survive 2 minutes of use"]), timer(240)),
              cols("<h2>5 Prototypovat</h2>" + ul(["Za 4 minuty udělejte vybraný nápad vyzkoušitelný", "Papír, kelímky, tužka, hraní rolí: cokoli", "Stačí, aby vydržel 2 minuty používání"]), timer(240))),
      notes: notes(["A prototype is a question you can hold. Show an example: a paper menu, a card with a QR code, a person who plays the ‘lunch assistant’.",
                    "Call the time at 2 minutes and at 1 minute. Pairs that finish early write down what they want to learn from the test."],
                   ["Prototyp je otázka, kterou lze držet v ruce. Ukažte příklad: papírové menu, kartu s QR kódem, člověka, který hraje „obědového asistenta“.",
                    "Zavolejte čas ve 2 minutách a v 1 minutě. Dvojice, které skončí dřív, si zapíšou, co se chtějí z testu dozvědět."]) },

    { id: "validate", min: 5, kicker: K.proc, title: L("6 Validate", "6 Ověřit"),
      body: L(cols("<h2>6 Validate</h2>" + ul(["Your partner tries your prototype", "You watch and stay silent", "Write down where they hesitate"]), timer(120)),
              cols("<h2>6 Ověřit</h2>" + ul(["Partner vyzkouší váš prototyp", "Vy pozorujete a mlčíte", "Zapište si, kde zaváhal"]), timer(120))),
      notes: notes(["Run twice, 2 minutes each, then 1 minute to write down what they would change. ‘Stay silent’ is hard; remind them: do not explain, do not help, just watch the hands and the face.",
                    "This is the same rule as the silent playtest in the practice session later."],
                   ["Spusťte dvakrát po 2 minutách, pak 1 minuta na zápis, co by změnili. „Mlčet“ je těžké; připomeňte: nevysvětlujte, nepomáhejte, jen sledujte ruce a obličej.",
                    "Je to stejné pravidlo jako tiché testování v praktickém cvičení."]) },

    { id: "loop", min: 3, kicker: K.proc, title: L("Back to the loop", "Zpět do smyčky"),
      body: L(call("Who changed their mind after the test?"), call("Kdo po testu změnil názor?")),
      notes: notes(["Hands up: who would now change the idea? Who learned that the problem was different from what they thought at step 2?",
                    "Land it: 25 minutes, six steps, an idea tested on a real person. The sketches were cheap, so changing them is cheap. That is the whole point of the loop.",
                    "Pairs keep their paper: it comes in handy in the practice."],
                   ["Zvedněte ruku: kdo by teď nápad změnil? Kdo zjistil, že problém byl jiný, než si myslel v kroku 2?",
                    "Zakončete: 25 minut, šest kroků, nápad vyzkoušený na skutečném člověku. Skici byly levné, takže jejich změna je levná. V tom je smysl smyčky.",
                    "Dvojice si papíry nechají: hodí se v praktickém cvičení."]) },

    { id: "stretch", min: 4, kicker: K.beyond, title: L("Stretch", "Protažení"),
      body: L('<h2>Stretch</h2><p>Four minutes. Stand up, talk, get water.</p>' + timer(240), '<h2>Protáhněte se</h2><p>Čtyři minuty. Vstaňte, popovídejte si, napijte se.</p>' + timer(240)),
      notes: notes(["Real break. Move the next slide only when the clock is at zero. If time is short in the session, shorten it to two minutes rather than skipping it."],
                   ["Skutečná pauza. Další slide spusťte, až když odpočet dojde na nulu. Pokud je hodina nabitá, zkraťte ji na dvě minuty, ale nevynechávejte ji."]) },

    { id: "tour", min: 5, kicker: K.beyond, title: L("Seven kinds of interface", "Sedm druhů rozhraní"), render: tour,
      notes: notes(["Go through the seven in a minute and ask for a show of hands for each: who used it this week? Voice and watches usually win, VR and ambient lose.",
                    "Say it is a map, not a rule: real products mix kinds (a phone has voice, touch, haptics and gestures)."],
                   ["Projděte sedm druhů za minutu a u každého se zeptejte na zvednutí ruky: kdo to tento týden použil? Obvykle vyhrávají hlas a hodinky, prohrávají VR a okolní rozhraní.",
                    "Zdůrazněte, že jde o mapu, ne o pravidlo: skutečné produkty druhy míchají (telefon má hlas, dotyk, haptiku i gesta)."]) },

    { id: "deal", min: 2, kicker: K.beyond, title: L("Deal the kinds", "Rozdání druhů"),
      render: function (box, ctx) {
        return window.DeckWidgets.dealer(box, ctx, { key: "mvt-lecture", cards: window.UXModalities,
          heading: L("Your table's interface", "Rozhraní vašeho stolu"), hint: L("Press the button for the first table", "Stiskněte tlačítko pro první stůl") });
      },
      notes: notes(["Press the button once per table, in the order of the tables. Seven kinds, so with 8 or more tables two share a kind. Tables read their card out loud.",
                    "The list on the right is what the whole room sees: tables remember who has what, they watch each other perform later.",
                    "No dealer? Write the seven names on paper and let tables draw."],
                   ["Tlačítko stiskněte jednou za každý stůl v pořadí stolů. Druhů je sedm, takže při osmi a více stolech se dva dělí o jeden. Stoly svou kartu přečtou nahlas.",
                    "Seznam vpravo vidí celá místnost: stoly si pamatují, kdo má co, protože se později pozorují.",
                    "Bez dealeru? Napište sedm názvů na papír a nechte stoly losovat."]) },

    { id: "task", min: 8, kicker: K.beyond, title: L("Wake someone at 7:00", "Vzbuďte někoho v 7:00"),
      body: L(cols("<h2>Wake someone up at 7:00 tomorrow</h2><p>Using <b>only your table's kind</b>. No phone screen.</p>" + ul(["How do you set it?", "How do you know it worked?", "What happens when it goes wrong?"]), timer(360)),
              cols("<h2>Vzbuďte někoho zítra v 7:00</h2><p>Jen s <b>druhem vašeho stolu</b>. Žádná obrazovka telefonu.</p>" + ul(["Jak se to nastaví?", "Jak poznáte, že to funguje?", "Co se stane, když se něco pokazí?"]), timer(360))),
      notes: notes(["6 minutes of preparation, then each table shows a 45 to 60 second demo. Tables can invent a device of their kind (a watch that rings on the wrist, a camera that wakes you when you wave, a lamp that slowly turns on).",
                    "Walk round. Ask: where is the feedback, and where would a stranger hesitate? Remind them to prepare something they can perform with their bodies and a few props, not to explain.",
                    "Special devices is the odd one (an ATM that wakes you up?). Encourage the absurd: constraint is the exercise."],
                   ["6 minut příprava, pak každý stůl předvede 45 až 60 sekund. Stoly si mohou vymyslet zařízení svého druhu (hodinky, které zazvoní na zápěstí, kamera, která vás vzbudí mávnutím, lampa, která pomalu rozsvítí).",
                    "Projděte místností. Ptejte se: kde je zpětná vazba a kde by cizí člověk zaváhal? Připomeňte, ať připraví něco, co se dá zahrát tělem a pár rekvizitami, ne vysvětlit.",
                    "Speciální zařízení je zvláštní případ (bankomat, který vás budí?). Povzbuzujte absurdní nápady: omezení je smyslem cvičení."]) },

    { id: "demos", min: 10, kicker: K.beyond, title: L("Demos", "Ukázky"),
      body: L(cols("<h2>Demos</h2>" + ul(["Each table: 60 seconds on stage", "Everyone else: one thing gained, one thing lost", "Say it out loud, one sentence each"]), timer(60)),
              cols("<h2>Ukázky</h2>" + ul(["Každý stůl: 60 sekund na pódiu", "Všichni ostatní: jedna věc získaná, jedna ztracená", "Řekněte to nahlas, jednou větou"]), timer(60))),
      notes: notes(["Reset and start the 60 second clock for each table. Stop them at zero. Then ask one other table: what did we gain, what did we lose?",
                    "Write short answers on the board in two columns, ‘gain’ and ‘lose’; the next slide builds on that list. With seven tables this block takes about ten minutes, so keep the pace."],
                   ["Pro každý stůl odpočet znovu spusťte (Reset, Start) na 60 sekund. Na nule je zastavte. Pak se zeptejte jiného stolu: co jsme získali a co ztratili?",
                    "Krátké odpovědi pište na tabuli do dvou sloupců, „získáno“ a „ztraceno“; další slide na tom staví. Při sedmi stolech tento blok trvá asi deset minut, držte tempo."]) },

    { id: "lessons", min: 5, kicker: K.beyond, title: L("Gained and lost", "Získáno a ztraceno"),
      body: L(cols("<h3>Often gained</h3>" + ul(["Hands and eyes stay free", "Fits the moment and the place", "Feels natural"]), "<h3>Often lost</h3>" + ul(["Seeing what is possible", "Feedback: did it work?", "Undo and error recovery", "Privacy, and users who cannot see, hear or move the same way"])),
              cols("<h3>Často získáme</h3>" + ul(["Ruce a oči zůstanou volné", "Sedí do situace a místa", "Působí přirozeně"]), "<h3>Často ztratíme</h3>" + ul(["Přehled o tom, co je možné", "Zpětnou vazbu: povedlo se?", "Vrácení kroku a nápravu chyb", "Soukromí a uživatele, kteří nevidí, neslyší nebo se nehýbou stejně"]))),
      notes: notes(["Compare with the board list from the demos and tick what matches. Typical: voice loses privacy and error recovery, gesture loses feedback, ambient loses detail, watches lose input speed, tangible loses flexibility.",
                    "Make the point that the loss is rarely in the idea, it is in the missing design: someone has to add the feedback that the screen used to give for free."],
                   ["Porovnejte se seznamem z tabule, co z demonstrací sedí. Typicky: hlas ztrácí soukromí a nápravu chyb, gesta zpětnou vazbu, okolní rozhraní detail, hodinky rychlost zadávání, hmatatelné rozhraní flexibilitu.",
                    "Zdůrazněte, že ztráta málokdy plyne z nápadu, spíš z chybějícího designu: někdo musí doplnit zpětnou vazbu, kterou obrazovka dávala zadarmo."]) },

    { id: "heur", min: 5, kicker: K.wrap, title: L("Ten heuristics", "Deset heuristik"),
      body: { en: "<h2>Which one did your kind bend the most?</h2>" + tenList("en") + '<p class="dk-small">Each table picks one. Hands up when we read the list.</p>',
              cs: "<h2>Kterou heuristiku váš druh nejvíc ohnul?</h2>" + tenList("cs") + '<p class="dk-small">Každý stůl vybere jednu. Při čtení seznamu zvedněte ruku.</p>' },
      notes: notes(["The ten usability heuristics by Jakob Nielsen are not about screens, they are about people. Read the list, count hands per heuristic, and say the top two.",
                    "Most likely: visibility of system status (did it work?), error prevention and recovery, recognition rather than recall (how do I know what I can say or do?)."],
                   ["Deset heuristik použitelnosti Jakoba Nielsena není o obrazovkách, ale o lidech. Přečtěte seznam, spočítejte ruce u každé a řekněte první dvě.",
                    "Nejspíš vyhrají: viditelnost stavu systému (povedlo se?), prevence chyb a náprava, rozpoznání místo vzpomínání (jak poznám, co mohu říct nebo udělat?)."]) },

    { id: "bridge", min: 2, kicker: K.wrap, title: L("Next: the practice", "Dál: praktické cvičení"),
      body: L("<h2>Next: the redesign lab</h2>" + ul(["Teams of five", "A real, annoying thing", "One of today's interface kinds", "Understand, sketch, prototype, test"]),
              "<h2>Dál: laboratoř přepracování</h2>" + ul(["Týmy po pěti", "Skutečná otravná věc", "Jeden z dnešních druhů rozhraní", "Pochopit, skicovat, prototypovat, testovat"])),
      notes: notes(["One minute teaser, no instructions yet. Say when the practice starts, what to bring (nothing; paper and pens are provided) and that today’s paper with the interview notes is useful.",
                    "Tell them the teams are formed at the start of the practice, by the card dealer."],
                   ["Minutová upoutávka, zatím žádné instrukce. Řekněte, kdy cvičení začíná a co si vzít (nic, papír a fixy jsou k dispozici); dnešní papír s poznámkami z rozhovoru se hodí.",
                    "Řekněte, že týmy se tvoří na začátku cvičení losem."]) },

    { id: "end", min: 3, kicker: K.wrap, title: L("One thing to take away", "Co si odnesete"),
      body: L(call("One sentence: what will you do differently when you design something?"), call("Jedna věta: co uděláte jinak, až budete něco navrhovat?")),
      notes: notes(["Everybody writes one sentence on a sticky note or the back of today’s paper; those who want read it. Ask for questions. Thank the room.",
                    "Collect the notes at the door if you want feedback for the next year (no names on them)."],
                   ["Každý napíše jednu větu na lepicí papírek nebo na zadní stranu dnešního papíru; kdo chce, přečte ji. Zeptejte se na otázky. Poděkujte.",
                    "Chcete-li zpětnou vazbu pro příští rok, papírky vyberte u dveří (bez jmen)."]) }
  ];
})();
