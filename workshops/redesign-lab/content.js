// Redesign lab: all the words of the workshop, English and Czech side by side.
// Edit this file, not the engine. Every slide: id, min (planned minutes, they add up to the 90 minute slot),
// kicker (small label), title (used in the outline), body (HTML) or render, notes (HTML, presenter view only).
// Timers: <div class="dk-timer" data-seconds="180"></div>. The plan clock in the presenter view compares the real time with `min`.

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
  var K = { start: L("Start", "Začátek"), r1: L("Round 1", "1. kolo"), r2: L("Round 2", "2. kolo"), end: L("Wrap-up", "Závěr") };

  // The blocks of the practice, for the dot vote on the "feedback" slide.
  var FEEDBACK_ITEMS = [
    { id: "p1", min: 6, label: L("Your client and the brief", "Váš klient a zadání") },
    { id: "p2", min: 11, label: L("Understand: questions, interview, sentence", "Pochopit: otázky, rozhovor, věta") },
    { id: "p3", min: 7, label: L("Sketching", "Skicování") },
    { id: "p4", min: 14, label: L("Build round 1 and the card", "Stavba 1. kola a karta") },
    { id: "p5", min: 10, label: L("Test 1: silent hosts", "Test 1: tiší hostitelé") },
    { id: "p6", min: 5, label: L("Analysis of the test notes", "Analýza poznámek z testování") },
    { id: "p7", min: 14, label: L("Improve it (paper or AI)", "Zlepšení prototypu (papír nebo AI)") },
    { id: "p8", min: 12, label: L("Test 2: new testers", "Test 2: noví testeři") },
    { id: "p9", min: 5, label: L("Debrief", "Debrief") }
  ];

  // What is printed for the practice, and when it is used (shown in the presenter view, button "Print kit").
  var PRINT_ITEMS = [
    { name: L("Client notes (written in the lecture)", "Poznámky klientů (z přednášky)"), file: "",
      copies: L("30, from the lecture", "30, z přednášky"),
      prep: L("Sorted into piles by table in the break: the team at table N gets the pile of table N−1.", "O přestávce roztříděné do hromádek podle stolů: tým u stolu N dostane hromádku ze stolu N−1."),
      uses: [{ slide: "brief", label: L("Your client", "Váš klient"), text: L("Hand each team its pile. The team picks ONE note; that student is the client.", "Dejte každému týmu jeho hromádku. Tým vybere JEDNU poznámku; ten student je klient.") }] },
    { name: L("Brief cards", "Karty zadání"), file: "print/brief-cards-a6.pdf (and en/, cs/)",
      copies: L("1 set, 16 cards", "1 sada, 16 karet"),
      prep: L("Print one set and cut the cards apart. Keep them face down.", "Vytiskněte jednu sadu a rozstříhejte karty. Držte je lícem dolů."),
      uses: [{ slide: "brief", label: L("Your client", "Váš klient"), text: L("Only for a team with no usable client note: it draws a card.", "Jen pro tým bez použitelné poznámky klienta: ten si vytáhne kartu.") }] },
    { name: L("Interface cards", "Karty rozhraní"), file: "print/interface-card-a5.pdf (and en/, cs/)",
      copies: L("6 copies of the page = 12 cards", "6 kopií stránky = 12 karet"),
      prep: L("Cut each page in two (A5). Two cards per team, one per round.", "Každou stránku rozstříhejte na půl (A5). Dvě karty na tým, jedna za kolo."),
      uses: [{ slide: "card1", label: L("Interface card 1", "Karta rozhraní 1"), text: L("Hand out card 1 to each team; they fill it in.", "Rozdejte každému týmu kartu 1; vyplní ji.") },
             { slide: "card2", label: L("Interface card 2", "Karta rozhraní 2"), text: L("Hand out card 2 (round 2).", "Rozdejte kartu 2 (2. kolo).") },
             { slide: "collect", label: L("Before you go", "Než půjdete"), text: L("Collect both cards from every team.", "Vyberte obě karty od každého týmu.") }] },
    { name: L("Filled-in example card", "Vyplněná ukázková karta"), file: "print/interface-card-example-a5.pdf (and en/, cs/)",
      copies: L("1 copy", "1 kopie"), prep: L("Optional. Put it on a table.", "Volitelné. Položte ji na stůl."),
      uses: [{ slide: "card1", label: L("Interface card 1", "Karta rozhraní 1"), text: L("Show it for 30 seconds when you hand out card 1.", "Ukažte ji na 30 sekund při rozdání karty 1.") }] },
    { name: L("Debrief cards", "Karty debriefu"), file: "print/debrief-card-a5.pdf (and en/, cs/)",
      copies: L("3 copies of the page = 6 cards", "3 kopie stránky = 6 karet"),
      prep: L("Cut each page in two (A5). One card per team.", "Každou stránku rozstříhejte na půl (A5). Jedna karta na tým."),
      uses: [{ slide: "debrief", label: L("Debrief", "Debrief"), text: L("Hand out the debrief cards; teams answer the four questions.", "Rozdejte karty debriefu; týmy odpovídají na čtyři otázky.") },
             { slide: "collect", label: L("Before you go", "Než půjdete"), text: L("Collect the debrief card with the interface cards.", "Vyberte kartu debriefu spolu s kartami rozhraní.") }] }
  ];
  window.LAB_PRESENTER_TOOLS = [{ id: "print", label: L("Print kit", "Tisk"),
    render: function (box, ctx) { return window.DeckWidgets.printList(box, ctx, PRINT_ITEMS, { heading: L("Print: what is used when (practice)", "Tisk: co a kdy se použije (cvičení)") }); } }];

  window.LAB_SLIDES = [
    { id: "welcome", min: 3, center: true, kicker: K.start, title: L("Redesign lab", "Redesign lab"),
      body: L("<h1>Redesign lab</h1>" + ul(["Design for a real client", "Make something a stranger can test", "Watching beats explaining"]),
              "<h1>Redesign lab</h1>" + ul(["Navrhujte pro skutečného klienta", "Udělejte něco, co může cizí člověk vyzkoušet", "Pozorovat je lepší než vysvětlovat"])),
      notes: notes(["Welcome back after the break. 90 minutes, two rounds: you design for a real client from another table, test it with strangers, then improve your own prototype, using paper or a tool, and test it again.",
                    "Tables are teams, the same as in the lecture (6 teams of 5). A table of six splits into 3 and 3 for the tests; with fewer than four, merge two tables. Check the supplies: A4 paper, tape, scissors, a pen per person, and laptops if students have them.",
                    "Say the three rules slowly. The third is the hardest: later, hosts stay silent while a visitor tries their prototype."],
                   ["Vítejte zpátky po pauze. 90 minut, dvě kola: navrhnete něco pro skutečného klienta od jiného stolu, otestujete to s cizími lidmi a pak zlepšíte svůj prototyp, na papíře nebo v nástroji, a otestujete ho znovu.",
                    "Stoly jsou týmy, stejné jako na přednášce (6 týmů po 5). Stůl po šesti se na testy rozdělí na 3 a 3; méně než čtyři lidé: spojte dva stoly. Zkontrolujte vybavení: papíry A4, lepicí páska, nůžky, propiska pro každého a notebooky, pokud je studenti mají.",
                    "Tři pravidla řekněte pomalu. Třetí je nejtěžší: později hostitelé mlčí, zatímco návštěvník zkouší jejich prototyp."]) },

    { id: "brief", min: 4, kicker: K.r1, title: L("Your client", "Váš klient"),
      body: step("Your client", "Váš klient",
        ["You get the client notes from the table before yours", "Read them and pick ONE: that student is your client", "No notes? Draw a brief card instead"],
        ["Dostanete poznámky klientů od stolu před vámi", "Přečtěte je a vyberte JEDNU: ten student je váš klient", "Žádné poznámky? Vytáhněte kartu se zadáním"], 240),
      notes: notes(["The notes were written in the lecture and sorted into piles by table in the break: the team at table N gets the notes of table N−1, and table 1 gets those of the last table. Each note names a device or service, what annoys the person, and the thing they try to do. That last line is the visitor’s task in the tests.",
                    "A team can pick the note it understands best. Tell clients: you are the client now. You answer the interview, and you will come to test the prototype and say whether it works for you.",
                    "A team with no usable note draws one of the printed brief cards (16 of them, campus and everyday). The card has a visitor’s task too, and then the client is ‘a typical user’ and you can ask any student at the table before."],
                   ["Poznámky vznikly na přednášce a o přestávce se roztřídily do hromádek podle stolů: tým u stolu N dostane poznámky ze stolu N−1 a stůl 1 poznámky z posledního stolu. Každá poznámka uvádí zařízení nebo službu, co člověka štve a co se snaží udělat. Poslední řádek je úkol návštěvníka při testech.",
                    "Tým si vybere poznámku, které rozumí nejlépe. Klientům řekněte: teď jste klient. Odpovídáte při rozhovoru, přijdete prototyp otestovat a řeknete, zda vám funguje.",
                    "Tým bez použitelné poznámky si vytáhne jednu z vytištěných karet se zadáním (16 karet, kampus a každodenní). I karta uvádí úkol návštěvníka; klientem je pak „typický uživatel“ a ptát se můžete kteréhokoli studenta u předchozího stolu."]) },

    { id: "kind1", min: 2, kicker: K.r1, title: L("Your kind", "Váš typ rozhraní"),
      render: function (box, ctx) {
        return window.DeckWidgets.dealer(box, ctx, { key: "mvt-lecture", cards: window.UXModalities, heading: L("Your interface kind", "Váš typ rozhraní"), hint: L("Press the button for the first table", "Stiskněte tlačítko pro první stůl") });
      },
      notes: notes(["If the tables are the same as in the lecture and you used the dealer there, this slide shows the same deal (it is remembered in this browser for 12 hours): tell the tables to keep their kind. If people have moved, press Reset and deal again, once per table in table order.",
                    "Rule: the prototype must work with this kind only, no phone app or classic screen. A watch may have a small screen. Seven kinds, six tables: one stays spare."],
                   ["Jsou-li stoly stejné jako na přednášce a rozdávali jste tam, tento slide ukáže totéž rozdání (pamatuje si ho tento prohlížeč 12 hodin): řekněte stolům, ať si typ nechají. Pokud se lidé přesunuli, stiskněte „Znovu“ a rozdejte znovu, jednou za každý stůl v pořadí stolů.",
                    "Pravidlo: prototyp musí fungovat jen s tímto typem, žádná aplikace v telefonu ani klasická obrazovka. Hodinky smí mít malý displej. Sedm typů, šest stolů: jeden zůstane navíc."]) },

    { id: "understand-a", min: 3, kicker: K.r1, title: L("Understand 1: questions", "Pochopit 1: otázky"),
      body: step("Understand: prepare", "Pochopit: příprava",
        ["What do you assume about your client?", "Write 5 questions for them", "Ask about the last time, not about opinions"],
        ["Co o svém klientovi předpokládáte?", "Napište pro něj 5 otázek", "Ptejte se na poslední případ, ne na názory"], 180),
      notes: notes(["Each team writes five questions on one sheet. Good: ‘Tell me about the last time you used the printer.’ ‘What did you do next?’ ‘What annoyed you?’ Weak: ‘Would you like a voice assistant?’ (a solution in disguise)."],
                   ["Každý tým napíše pět otázek na jeden papír. Dobré: „Vyprávěj mi o posledním použití tiskárny.“ „Co jsi udělal potom?“ „Co tě štvalo?“ Slabé: „Chtěl bys hlasového asistenta?“ (řešení v přestrojení)."]) },

    { id: "understand-b", min: 5, kicker: K.r1, title: L("Understand 2: interview", "Pochopit 2: rozhovor"),
      body: step("Interview your client", "Rozhovor s klientem",
        ["Two or three of you go to the table of the colleague whose problem you are solving", "Interview your client, and one more student who uses it too", "Back at your table in 5 minutes"],
        ["Dva nebo tři z vás jdou ke stolu kolegy, jehož problém řešíte", "Zeptejte se klienta a ještě jednoho studenta, který to také používá", "Za 5 minut zpátky u svého stolu"], 300),
      notes: notes(["The client stays at their own table to be interviewed, while the other half of that team is away interviewing their own client at the table before. Everyone is both interviewer and interviewee, and it works because everyone is at a table in the same room.",
                    "Walk round and listen. Interviewers who suggest solutions need a nudge back to ‘what happened?’. If a client is absent, interview two students who use the same thing."],
                   ["Klient zůstane u svého stolu, aby ho mohli vyzpovídat, zatímco druhá půlka jeho týmu je pryč na rozhovoru se svým klientem u předchozího stolu. Každý je tazatelem i dotazovaným a funguje to, protože všichni sedí ve stejné místnosti.",
                    "Procházejte a poslouchejte. Tazatele, kteří navrhují řešení, vraťte k otázce „co se stalo?“. Chybí-li klient, vyzpovídejte dva studenty, kteří totéž používají."]) },

    { id: "define", min: 3, kicker: K.r1, title: L("Define", "Definovat"),
      body: { en: cols("<h2>Define</h2><p>Finish the sentence for your client:</p><p class=\"dk-big\" style=\"font-size:42px\">… needs a way to ______ because ______.</p>", timer(180)),
              cs: cols("<h2>Definovat</h2><p>Dokončete větu pro svého klienta:</p><p class=\"dk-big\" style=\"font-size:42px\">… potřebuje způsob, jak ______, protože ______.</p>", timer(180)) },
      notes: notes(["Write it on a sheet that stays on the table for the whole workshop. The ‘because’ must come from the interview, not from a guess. If a team has no new insight, ask: what surprised you?"],
                   ["Napište ji na papír, který zůstane na stole po celý workshop. Část „protože“ musí vycházet z rozhovoru, ne z odhadu. Nemá-li tým nový poznatek, zeptejte se: co vás překvapilo?"]) },

    { id: "sketch-a", min: 3, kicker: K.r1, title: L("Sketch alone", "Skicujte sami"),
      body: step("Sketch: alone", "Skicování: každý sám",
        ["Fold a paper into four boxes", "Four different ideas, in your kind", "No phone, no screen: your kind only"],
        ["Přeložte papír na čtyři políčka", "Čtyři různé nápady pro typ zařízení/rozhraní vašeho stolu", "Žádný telefon, žádná obrazovka: jen váš typ"], 180),
      notes: notes(["Everyone sketches, so the quiet people count too. Call the time at one minute left. A useful prompt: what does the user do with hands, voice, body or eyes in the first second?"],
                   ["Skicuje každý, aby se dostalo i na tiché lidi. Ohlaste čas při jedné minutě do konce. Užitečná otázka: co dělá uživatel rukama, hlasem, tělem nebo očima v první vteřině?"]) },

    { id: "sketch-b", min: 4, kicker: K.r1, title: L("Choose together", "Vyberte společně"),
      body: step("Choose together", "Vyberte společně",
        ["Each person shows one idea in 20 seconds", "The team picks one or combines two", "Draw the client’s path in 4 boxes"],
        ["Každý ukáže jeden nápad za 20 sekund", "Tým vybere jeden nebo spojí dva", "Nakreslete cestu klienta ve 4 políčkách"], 240),
      notes: notes(["The four boxes: the client arrives, starts, the system answers, done. It is a storyboard in disguise and becomes the text of the interface card. Stop long debates: if two ideas are left, build one and keep the other for round 2."],
                   ["Čtyři políčka: klient přijde, začne, systém odpoví, hotovo. Je to skrytý storyboard a stane se textem karty rozhraní. Dlouhé debaty zastavte: zbydou-li dva nápady, postavte jeden a druhý si nechte na 2. kolo."]) },

    { id: "proto1", min: 10, kicker: K.r1, title: L("Build round 1", "Stavba 1. kola"),
      body: step("Build it, round 1", "Stavba, 1. kolo",
        ["Make it testable with paper, cups, bodies, voices", "A visitor must be able to do the client’s task", "It only has to survive 4 minutes of use"],
        ["Postavte to tak, aby se to dalo vyzkoušet: papír, kelímky, těla, hlasy", "Návštěvník musí zvládnout úkol klienta", "Stačí, aby to vydrželo 4 minuty používání"], 600),
      notes: notes(["Wizard of Oz is welcome: a team member can be the voice assistant or the hidden sensor behind a paper screen. Say it aloud: ‘faking is allowed’.",
                    "Walk round at 3, 6 and 8 minutes. Ask: who is the client, what do they do first, how do they know it worked? Do not solve it for them. At 2 minutes left: ‘can a stranger get through the client’s task in your prototype?’"],
                   ["„Čaroděj ze země Oz“ (Wizard of Oz) je vítán: člen týmu může být hlasovým asistentem nebo skrytým senzorem za papírovou zástěnou. Řekněte to nahlas: „fingovat se smí“.",
                    "Projděte místností ve 3., 6. a 8. minutě. Ptejte se: kdo je klient, co dělá jako první, jak pozná, že to fungovalo? Neřešte to za ně. Ve 2 minutách do konce: „zvládne cizí člověk úkol klienta ve vašem prototypu?“"]) },

    { id: "card1", min: 4, kicker: K.r1, title: L("Interface card 1", "Karta rozhraní 1"),
      body: step("Fill in the interface card", "Vyplňte kartu rozhraní",
        ["Tick Round 1; team, client, kind, idea name", "How does the user start?", "How do they know it worked? What if it goes wrong?"],
        ["Zaškrtněte 1. kolo; tým, klient, typ, název nápadu", "Jak uživatel začne?", "Jak pozná, že to zafungovalo? Co když se něco pokazí?"], 240),
      notes: notes(["Hand out one interface card per team (print kit, A5, two per page). Show the filled-in example for 30 seconds and put it on a table. The card is what the visitor reads before the test; if it is empty or very long, the stranger test fails for the wrong reason. It is also where the team keeps its notes for round 2."],
                   ["Rozdejte jednu kartu rozhraní na tým (tisková sada, A5, dvě na stránku). Vyplněný příklad ukažte na 30 sekund a položte na stůl. Karta je to, co návštěvník čte před testem; je-li prázdná nebo příliš dlouhá, cizí člověk neuspěje z nesprávného důvodu. Je to i místo, kde si tým schová poznámky pro 2. kolo."]) },

    { id: "test1a", min: 5, kicker: K.r1, title: L("Test round 1: half", "Test 1. kola: první polovina"),
      body: { en: cols("<h2>Test 1: first half</h2>" + ul(["Half of the team stays at the prototype, silent (hosts)", "The other half go to the next table (visitors)", "Visitors read the card and try the client’s task"]) + '<p class="dk-small">Visitors go one table forward. From the last table they go to table 1.</p>', timer(300)),
              cs: cols("<h2>Test 1: první polovina</h2>" + ul(["Polovina týmu zůstane u prototypu a mlčí (hostitelé)", "Druhá polovina jde k vedlejšímu stolu (návštěvníci)", "Návštěvníci si přečtou kartu a zkusí úkol klienta"]) + '<p class="dk-small">Návštěvníci jdou ke stolu o jedna dál. Z posledního stolu se jde k prvnímu.</p>', timer(300)) },
      notes: notes(["In this round each prototype gets two visits, each from one half of the team at the table before. That team includes the client, so the client tries the prototype made for them, next to people who have never seen it. Tell the client: you decide whether it works for you.",
                    "Say it twice: hosts do not help, do not explain, they only write down where the visitor hesitates. Visitors read the card first and then try the task. The stranger box on the card is ticked only for a task done without any help. The usual failure is a host who says ‘no, you press there’: point at your mouth."],
                   ["V tomto kole má každý prototyp dvě návštěvy, vždy od jedné poloviny týmu od předchozího stolu. V tom týmu je i klient, takže prototyp, který pro něj vznikl, vyzkouší on sám a vedle něj další lidé, kteří ho nikdy neviděli. Klientovi řekněte: vy rozhodujete, jestli vám to funguje.",
                    "Řekněte to dvakrát: hostitelé nepomáhají, nic nevysvětlují, jen si zapisují, kde návštěvník zaváhal. Návštěvníci si nejdřív přečtou kartu a pak zkusí úkol. Políčko o cizím člověku se zaškrtne jen tehdy, když úkol zvládl úplně bez pomoci. Nejčastější chyba: host řekne „ne, mačkáš tady“. Ukažte mu na ústa."]) },

    { id: "test1b", min: 5, kicker: K.r1, title: L("Test round 1: swap", "Test 1. kola: výměna"),
      body: { en: cols("<h2>Test 1: swap</h2>" + ul(["The hosts now go to test at the next table", "Those who tested stay at the prototype, silent", "Same rules"]), timer(300)),
              cs: cols("<h2>Test 1: výměna</h2>" + ul(["Hostitelé jdou testovat k vedlejšímu stolu", "Ti, kdo testovali, zůstanou u prototypu a mlčí", "Stejná pravidla"]), timer(300)) },
      notes: notes(["Start the clock again. After this block each prototype has been tried by about five people, the client among them. A team that finishes early writes down, for the prototype it just tried, what it liked, what was missing and what could be tried."],
                   ["Znovu spusťte odpočet. Po tomto bloku si každý prototyp vyzkoušelo zhruba pět lidí, mezi nimi klient. Tým, který skončí dřív, napíše k prototypu, který právě zkoušel, co se mu líbilo, co chybělo a co by se dalo zkusit."]) },

    { id: "learn", min: 5, kicker: K.r2, title: L("Analyse the test notes", "Analýza poznámek z testování"),
      body: { en: cols("<h2>Analyse the test notes</h2>" + ul(["Go through the visitors’ notes and your hosts’ notes", "What did your client say?", "Pick the ONE thing to fix first"]), timer(300)),
              cs: cols("<h2>Analýza poznámek z testování</h2>" + ul(["Projděte poznámky návštěvníků a hostitelů", "Co řekl váš klient?", "Vyberte JEDNU věc, kterou opravíte jako první"]), timer(300)) },
      notes: notes(["Nobody moves in this round: every team carries on with its own prototype. The team goes through the notes on its card (what visitors liked, missed and suggested, and the hesitations the hosts saw) and what the client said, and agrees on the one thing to fix first. Each team says it in one sentence.",
                    "Decide the tool at once: paper again, or something else? See the next slide."],
                   ["V tomto kole se nikdo nepřesouvá, každý tým pokračuje se svým prototypem. Tým projde poznámky na kartě (co se návštěvníkům líbilo, co jim chybělo, co navrhli, a kde zaváhali podle hostitelů) a co řekl klient, a dohodne se na jedné věci, kterou opraví jako první. Každý tým ji řekne jednou větou.",
                    "Rovnou se rozhodněte i pro nástroj: znovu papír, nebo něco jiného? Viz další slide."]) },

    { id: "build2", min: 11, kicker: K.r2, title: L("Improve it", "Zlepšete to"),
      body: step("Improve your prototype", "Zlepšete svůj prototyp",
        ["Fix the biggest problem first", "Stay on paper, or move to a tool: an AI chat, a quick web page, a mock-up", "Test before you polish"],
        ["Nejdřív opravte největší problém", "Zůstaňte u papíru, nebo přejděte k nástroji: AI chat, rychlá webová stránka, maketa", "Testujte dřív, než budete ladit"], 660),
      notes: notes(["Tell the teams the new rule: you may move from paper to AI or another tool if it helps, but only if the next test gets better. Laptops are welcome; a team can use any tool it knows (an AI assistant, a no-code builder, a design tool).",
                    "Tips by kind. Voice: a chat tool that plays the assistant, or someone speaking the answers. Watch and special devices: a small web page that fakes the screen. Gesture and VR: still easiest with bodies and paper; an AI can write the storyboard and the script. Ambient: a web page that changes colour. Tangible: stays physical. Do not push tools onto a kind that works better without them.",
                    "Walk round at 3 and 7 minutes. Ask: what will you test next, and with whom? The point of the day is that building is cheap, so check before you build more.",
                    "The last 3 minutes are the second interface card: tick Round 2 and write what changed since round 1 and why."],
                   ["Řekněte týmům nové pravidlo: z papíru můžete přejít k AI nebo jinému nástroji, pokud to pomůže, ale jen když se tím další test zlepší. Notebooky jsou vítané; tým může použít jakýkoli nástroj, který zná (AI asistenta, no-code nástroj, designový nástroj).",
                    "Tipy podle typu. Hlas: chat, který hraje asistenta, nebo člověk, který odpovědi říká. Hodinky a speciální zařízení: malá webová stránka, která předstírá displej. Gesta a VR: pořád nejsnáz tělem a papírem; AI může napsat storyboard a scénář. Okolní: webová stránka, která mění barvu. Hmatatelné: zůstává fyzické. Nástroje nenutit typu, který funguje lépe bez nich.",
                    "Projděte místností ve 3. a 7. minutě. Ptejte se: co budete testovat dál a s kým? Smyslem dne je, že stavět je levné, takže si ověřte, než postavíte víc.",
                    "Poslední 3 minuty patří druhé kartě rozhraní: zaškrtněte 2. kolo a napište, co se změnilo od 1. kola a proč."]) },

    { id: "card2", min: 3, kicker: K.r2, title: L("Interface card 2", "Karta rozhraní 2"),
      body: step("Fill in the second card", "Vyplňte druhou kartu",
        ["Tick Round 2", "How does the user start now?", "What changed since round 1, and why?"],
        ["Zaškrtněte 2. kolo", "Jak uživatel začíná teď?", "Co se změnilo od 1. kola a proč?"], 180),
      notes: notes(["The box ‘what changed since round 1 and why’ is where the learning shows. A visitor who has never seen the prototype must be able to use it from this card."],
                   ["Políčko „co se změnilo od 1. kola a proč“ je místo, kde je vidět učení. Návštěvník, který prototyp nikdy neviděl, musí podle této karty umět ho použít."]) },

    { id: "test2a", min: 6, kicker: K.r2, title: L("Test round 2: half", "Test 2. kola: první polovina"),
      body: { en: cols("<h2>Test 2: first half</h2>" + ul(["Half of the team stays at the prototype, silent", "The other half go two tables forward", "Visitors read the card and try the client’s task"]) + '<p class="dk-small">New testers, people you have not met. The client does not come this time.</p>', timer(360)),
              cs: cols("<h2>Test 2: první polovina</h2>" + ul(["Polovina týmu zůstane u prototypu a mlčí", "Druhá polovina jde o dva stoly dál", "Návštěvníci si přečtou kartu a zkusí úkol klienta"]) + '<p class="dk-small">Testují noví lidé, které jste ještě nepotkali. Klient tentokrát ne.</p>', timer(360)) },
      notes: notes(["Visitors go two tables forward (table 5 goes to 1, table 6 to 2). So they have never seen this prototype and are not the people who tested it in round 1. The client does not test this time: we check that new people can use the prototype too. Each prototype again gets two visits, four in all from two different teams.",
                    "Same rules: hosts silent, visitors read the card first, the stranger box is ticked only for a task done without help.",
                    "If you want the client to judge the improved version as well, they can come over after the test and give their verdict. The plan does not include it."],
                   ["Návštěvníci jdou o dva stoly dál (z pátého stolu k prvnímu, ze šestého ke druhému). Prototyp tedy nikdy neviděli a nejsou to ti, kdo ho testovali v 1. kole. Klient tentokrát netestuje: ověřujeme, že prototyp zvládnou i noví lidé. Každý prototyp má opět dvě návštěvy, celkem tedy čtyři od dvou různých týmů.",
                    "Pravidla jsou stejná: hostitelé mlčí, návštěvníci si nejdřív přečtou kartu a políčko o cizím člověku se zaškrtne jen za úkol splněný bez pomoci.",
                    "Chcete-li, aby klient posoudil i vylepšenou verzi, může po testu přijít k prototypu a říct svůj verdikt. Plán to nezahrnuje."]) },

    { id: "test2b", min: 6, kicker: K.r2, title: L("Test round 2: swap", "Test 2. kola: výměna"),
      body: { en: cols("<h2>Test 2: swap</h2>" + ul(["The hosts now go two tables forward", "Those who tested stay at the prototype, silent", "Same rules"]), timer(360)),
              cs: cols("<h2>Test 2: výměna</h2>" + ul(["Hostitelé jdou testovat o dva stoly dál", "Ti, kdo testovali, zůstanou u prototypu a mlčí", "Stejná pravidla"]), timer(360)) },
      notes: notes(["Last test block. If the room is behind the plan, shorten this to 4 minutes and take the time from here, not from the debrief."],
                   ["Poslední testovací blok. Je-li místnost za plánem, zkraťte ho na 4 minuty a čas vezměte odtud, ne z debriefu."]) },

    { id: "debrief", min: 5, kicker: K.end, title: L("Debrief", "Debrief"),
      body: { en: cols("<h2>Debrief</h2>" + ul(["What changed?", "What surprised you?", "What is still unclear?", "Do you have a customer?"]), timer(300)),
              cs: cols("<h2>Debrief</h2>" + ul(["Co se změnilo?", "Co vás překvapilo?", "Co je stále nejasné?", "Máte zákazníka?"]), timer(300)) },
      notes: notes(["Teams answer the four questions on the debrief card (3 minutes), then three teams share (2 minutes). ‘Do you have a customer?’ means: would your client use it, and would someone else? Ask the client for their words. A good answer is honest: ‘the client liked it, but the visitors only managed the task with help’.",
                    "Link it to the lecture: building is cheap now, so the expensive part is knowing whether anyone needs it. Today they had a real client, four visits and a decision. That is the skill."],
                   ["Týmy odpoví na čtyři otázky na kartě debriefu (3 minuty), pak tři týmy sdílejí (2 minuty). „Máte zákazníka?“ znamená: použil by to váš klient a použil by to někdo další? Zeptejte se klienta na jeho slova. Dobrá odpověď je upřímná: „klientovi se to líbilo, ale návštěvníci zvládli úkol jen s pomocí“.",
                    "Propojte s přednáškou: stavět je dnes levné, takže drahé je vědět, zda to někdo potřebuje. Dnes měli skutečného klienta, čtyři návštěvy a rozhodnutí. To je ta dovednost."]) },

    { id: "collect", min: 3, kicker: K.end, title: L("Before you go", "Než půjdete"),
      body: { en: "<h2>Before you go</h2>" + ul(["Hand in both interface cards and the debrief card", "A photo of the prototype (a screenshot, if it is on a screen)", "One sticky note for me: I like, I wish, what if (about the whole session)"]),
              cs: "<h2>Než půjdete</h2>" + ul(["Odevzdejte obě karty rozhraní a kartu debriefu", "Fotka prototypu (snímek obrazovky, je-li na obrazovce)", "Jeden Post-it pro mě: líbilo se mi, chybělo mi, co kdyby (o celém dnešku)"]) },
      notes: notes(["The cards, photos and notes are the only record of what the teams did and the only feedback for the next year. Do not skip this block, even when late. No names on the notes. Photograph each prototype together with its card. Nothing is graded."],
                   ["Karty, fotky a Post-ity jsou jediným záznamem o práci týmů a jedinou zpětnou vazbou pro příští rok. Tento blok nevynechávejte, ani když jste pozdě. Na Post-itech nesmí být jména. Každý prototyp vyfoťte spolu s kartou. Nic se nehodnotí."]) },

    { id: "feedback", min: 0, kicker: K.end, title: L("Feedback: dot vote", "Zpětná vazba: tečky"),
      render: function (box, ctx) { return window.DeckWidgets.dotVote(box, ctx, { key: "mvt-lab-feedback", items: FEEDBACK_ITEMS,
        heading: L("Most useful, and what to cut?", "Co bylo nejužitečnější a co vyřadit?"),
        hint: L("On your way out: one green dot and one red dot. Anonymous.", "Cestou ven: jedna zelená a jedna červená tečka. Anonymně.") }); },
      notes: notes(["Open this slide when the cards are in and keep it up while the room empties. Each student taps one green (most useful) and one red (cut it) block on the Surface, anonymously. The sticky notes (I like, I wish, what if about the whole session) go in the box by the door at the same time. Run the two in parallel so nobody waits.",
                    "Before everyone leaves, press “Copy results” and paste the counts into the vault note. Then photograph the sticky notes. The counts stay in this browser for 12 hours."],
                   ["Tento slide otevřete, až jsou karty vybrané, a nechte ho zobrazený, zatímco se místnost vyprazdňuje. Každý student na Surface anonymně klepne na jeden zelený (nejužitečnější) a jeden červený (vyřadit) blok. Post-ity (líbilo se mi, chybělo mi, co kdyby o celém dnešku) se zároveň dávají do krabice u dveří. Obojí běží souběžně, takže nikdo nečeká.",
                    "Než všichni odejdou, stiskněte „Kopírovat výsledky“ a vložte čísla do poznámky ve vaultu. Pak Post-ity vyfoťte. Počty zůstanou v tomto prohlížeči 12 hodin."]) }
  ];
  // A highlighted "Print" line at the top of the speaker notes of the slides where something printed is used.
  function addPrint(slides, id, en, cs) {
    slides.forEach(function (sl) { if (sl.id === id) { sl.notes = { en: '<p class="dk-print"><b>Print:</b> ' + en + "</p>" + sl.notes.en, cs: '<p class="dk-print"><b>Tisk:</b> ' + cs + "</p>" + sl.notes.cs }; } });
  }
  addPrint(window.LAB_SLIDES, "welcome", "before the session have ready: the sorted client notes (from the lecture), 1 set of brief cards, 12 interface cards (6 pages cut in two), 6 debrief cards (3 pages cut in two), 1 example card. Open the “Print kit” panel in the presenter view.", "před cvičením mějte připravené: roztříděné poznámky klientů (z přednášky), 1 sadu karet zadání, 12 karet rozhraní (6 stránek rozstříhaných na půl), 6 karet debriefu (3 stránky rozstříhané na půl), 1 ukázkovou kartu. Otevřete panel „Tisk“ v zobrazení pro přednášejícího.");
  addPrint(window.LAB_SLIDES, "brief", "hand each team its pile of client notes (from the table before). Brief cards only if a team has no usable note.", "dejte každému týmu jeho hromádku poznámek klientů (od stolu před ním). Karty zadání jen tehdy, když tým nemá použitelnou poznámku.");
  addPrint(window.LAB_SLIDES, "card1", "hand out interface card 1, one per team. Show the filled-in example card for 30 seconds.", "rozdejte kartu rozhraní 1, jednu na tým. Ukažte vyplněnou ukázkovou kartu na 30 sekund.");
  addPrint(window.LAB_SLIDES, "card2", "hand out interface card 2, one per team (the second card of the pair).", "rozdejte kartu rozhraní 2, jednu na tým (druhá karta z dvojice).");
  addPrint(window.LAB_SLIDES, "debrief", "hand out the debrief cards, one per team.", "rozdejte karty debriefu, jednu na tým.");
  addPrint(window.LAB_SLIDES, "collect", "collect both interface cards and the debrief card from every team.", "vyberte od každého týmu obě karty rozhraní a kartu debriefu.");
})();
