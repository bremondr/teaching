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

  window.LAB_SLIDES = [
    { id: "welcome", min: 3, kicker: K.start, title: L("Redesign lab", "Laboratoř přepracování"),
      body: L("<h1>Redesign lab</h1>" + ul(["Design for a real client", "Make something a stranger can test", "Watching beats explaining"]),
              "<h1>Laboratoř přepracování</h1>" + ul(["Navrhujte pro skutečného klienta", "Udělejte něco, co může cizí člověk vyzkoušet", "Pozorovat je lepší než vysvětlovat"])),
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
                    "Tým bez použitelné poznámky si vytáhne jednu z vytištěných karet se zadáním (16 karet, kampus a každodenní). I karta má úkol návštěvníka; klientem je pak „typický uživatel“ a ptát se můžete kteréhokoli studenta u předchozího stolu."]) },

    { id: "kind1", min: 2, kicker: K.r1, title: L("Your kind", "Váš druh"),
      render: function (box, ctx) {
        return window.DeckWidgets.dealer(box, ctx, { key: "mvt-lecture", cards: window.UXModalities, heading: L("Your interface kind", "Váš druh rozhraní"), hint: L("Press the button for the first table", "Stiskněte tlačítko pro první stůl") });
      },
      notes: notes(["If the tables are the same as in the lecture and you used the dealer there, this slide shows the same deal (it is remembered in this browser for 12 hours): tell the tables to keep their kind. If people have moved, press Reset and deal again, once per table in table order.",
                    "Rule: the prototype must work with this kind only, no phone app or classic screen. A watch may have a small screen. Seven kinds, six tables: one stays spare."],
                   ["Jsou-li stoly stejné jako na přednášce a rozdávali jste tam, tento slide ukáže totéž rozdání (pamatuje si ho tento prohlížeč 12 hodin): řekněte stolům, ať si druh nechají. Pokud se lidé přesunuli, stiskněte „Znovu“ a rozdejte znovu, jednou za každý stůl v pořadí stolů.",
                    "Pravidlo: prototyp musí fungovat jen s tímto druhem, žádná aplikace v telefonu ani klasická obrazovka. Hodinky smí mít malý displej. Sedm druhů, šest stolů: jeden zůstane navíc."]) },

    { id: "understand-a", min: 3, kicker: K.r1, title: L("Understand 1: questions", "Pochopit 1: otázky"),
      body: step("Understand: prepare", "Pochopit: příprava",
        ["What do you assume about your client?", "Write 5 questions for them", "Ask about the last time, not about opinions"],
        ["Co o svém klientovi předpokládáte?", "Napište pro něj 5 otázek", "Ptejte se na poslední případ, ne na názory"], 180),
      notes: notes(["Each team writes five questions on one sheet. Good: ‘Tell me about the last time you used the printer.’ ‘What did you do next?’ ‘What annoyed you?’ Weak: ‘Would you like a voice assistant?’ (a solution in disguise)."],
                   ["Každý tým napíše pět otázek na jeden papír. Dobré: „Vyprávěj mi o posledním použití tiskárny.“ „Co jsi udělal potom?“ „Co tě štvalo?“ Slabé: „Chtěl bys hlasového asistenta?“ (řešení v přestrojení)."]) },

    { id: "understand-b", min: 5, kicker: K.r1, title: L("Understand 2: interview", "Pochopit 2: rozhovor"),
      body: step("Interview your client", "Rozhovor s klientem",
        ["Two or three of you go to the table before yours", "Interview your client, and one more student who uses it too", "Back at your table in 5 minutes"],
        ["Dva nebo tři z vás jdou ke stolu před vámi", "Zeptejte se klienta a ještě jednoho studenta, který to také používá", "Za 5 minut zpátky u svého stolu"], 300),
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
        ["Přeložte papír na čtyři políčka", "Čtyři různé nápady, ve vašem druhu", "Žádný telefon, žádná obrazovka: jen váš druh"], 180),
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
        ["Udělejte to vyzkoušitelné z papíru, kelímků, těl a hlasů", "Návštěvník musí zvládnout úkol klienta", "Stačí, aby to vydrželo 4 minuty používání"], 600),
      notes: notes(["Wizard of Oz is welcome: a team member can be the voice assistant or the hidden sensor behind a paper screen. Say it aloud: ‘faking is allowed’.",
                    "Walk round at 3, 6 and 8 minutes. Ask: who is the client, what do they do first, how do they know it worked? Do not solve it for them. At 2 minutes left: ‘can a stranger get through the client’s task in your prototype?’"],
                   ["Čaroděj ze země Oz je vítán: člen týmu může být hlasovým asistentem nebo skrytým senzorem za papírovou zástěnou. Řekněte to nahlas: „fingovat se smí“.",
                    "Projděte místností ve 3., 6. a 8. minutě. Ptejte se: kdo je klient, co dělá jako první, jak pozná, že to fungovalo? Neřešte to za ně. Ve 2 minutách do konce: „zvládne cizí člověk úkol klienta ve vašem prototypu?“"]) },

    { id: "card1", min: 4, kicker: K.r1, title: L("Interface card 1", "Karta rozhraní 1"),
      body: step("Fill in the interface card", "Vyplňte kartu rozhraní",
        ["Tick Round 1; team, client, kind, idea name", "How does the user start?", "How do they know it worked? What if it goes wrong?"],
        ["Zaškrtněte 1. kolo; tým, klient, druh, název nápadu", "Jak uživatel začne?", "Jak pozná, že to zafungovalo? Co když se něco pokazí?"], 240),
      notes: notes(["Hand out one interface card per team (print kit, A5, two per page). Show the filled-in example for 30 seconds and put it on a table. The card is what the visitor reads before the test; if it is empty or very long, the stranger test fails for the wrong reason. It is also where the team keeps its notes for round 2."],
                   ["Rozdejte jednu kartu rozhraní na tým (tisková sada, A5, dvě na stránku). Vyplněný příklad ukažte na 30 sekund a položte na stůl. Karta je to, co návštěvník čte před testem; je-li prázdná nebo příliš dlouhá, cizí člověk neuspěje z nesprávného důvodu. Je to i místo, kde si tým schová poznámky pro 2. kolo."]) },

    { id: "test1a", min: 5, kicker: K.r1, title: L("Test round 1: half", "Test 1. kola: první půlka"),
      body: { en: cols("<h2>Test 1: first half</h2>" + ul(["Half of you stay as hosts, silent", "The other half visit the next table", "Read the card, do the client’s task"]) + '<p class="dk-small">Visitors go to table + 1. The last table goes to table 1.</p>', timer(300)),
              cs: cols("<h2>Test 1: první půlka</h2>" + ul(["Půlka týmu zůstane jako hostitelé a mlčí", "Druhá půlka navštíví následující stůl", "Přečtěte kartu a splňte úkol klienta"]) + '<p class="dk-small">Návštěvníci jdou ke stolu + 1. Poslední stůl jde k prvnímu.</p>', timer(300)) },
      notes: notes(["Each prototype gets two visits in this round, one from each half of the team at the table before, and that team includes the client. So the client sees the prototype designed for them. Tell clients: you decide whether it works for you.",
                    "Say it twice: hosts do not help, do not explain, do not laugh, they only write down where the visitor hesitates. Visitors read the card first, then try the task. Tick the stranger box only for a task done without help. The usual failure is a host who says ‘no, you press there’: point at your mouth."],
                   ["Každý prototyp má v tomto kole dvě návštěvy, jednu od každé půlky týmu od předchozího stolu, a v tom týmu je klient. Klient tedy uvidí prototyp navržený pro něj. Klientům řekněte: vy rozhodnete, zda vám to funguje.",
                    "Řekněte to dvakrát: hostitelé nepomáhají, nevysvětlují, nesmějí se, jen si zapisují, kde návštěvník zaváhal. Návštěvníci nejdřív čtou kartu, pak zkusí úkol. Políčko pro cizího člověka zaškrtněte jen za úkol splněný bez pomoci. Obvyklá chyba je hostitel, který řekne „ne, mačkáš tady“: ukažte mu na ústa."]) },

    { id: "test1b", min: 5, kicker: K.r1, title: L("Test round 1: swap", "Test 1. kola: výměna"),
      body: { en: cols("<h2>Test 1: swap</h2>" + ul(["Hosts become visitors and go to table + 1", "The earlier visitors now host, silent", "Same rules"]), timer(300)),
              cs: cols("<h2>Test 1: výměna</h2>" + ul(["Hostitelé se stanou návštěvníky a jdou ke stolu + 1", "Dřívější návštěvníci teď hostí a mlčí", "Stejná pravidla"]), timer(300)) },
      notes: notes(["Start the clock again. After this block every prototype has been tried by about five strangers and the client. A team that finishes early writes I like, I wish, what if for the prototype it just tried."],
                   ["Znovu spusťte odpočet. Po tomto bloku vyzkoušelo každý prototyp zhruba pět cizích lidí a klient. Tým, který skončí dřív, napíše líbí se mi, chybí mi, co kdyby k prototypu, který právě zkoušel."]) },

    { id: "learn", min: 5, kicker: K.r2, title: L("Read the notes", "Přečtěte poznámky"),
      body: { en: cols("<h2>Read what you got</h2>" + ul(["The visitors’ notes and your hosts’ notes", "What did your client say?", "Pick the ONE thing to fix first"]), timer(300)),
              cs: cols("<h2>Přečtěte si, co jste dostali</h2>" + ul(["Poznámky návštěvníků a vašich hostitelů", "Co řekl váš klient?", "Vyberte JEDNU věc, kterou opravíte jako první"]), timer(300)) },
      notes: notes(["There is no move in this round: every team stays with its own prototype. The team reads the notes on its card (I like, I wish, what if from the visitors, the hesitations the hosts saw) and the client’s verdict, and agrees the one thing to fix first. Ask each team to say it in one sentence.",
                    "Decide the tool now: paper again, or something else? See the next slide."],
                   ["V tomto kole se nikdo nepřesouvá: každý tým zůstává u svého prototypu. Tým si přečte poznámky na kartě (líbí se mi, chybí mi, co kdyby od návštěvníků, zaváhání, která viděli hostitelé) a verdikt klienta a dohodne se na jedné věci, kterou opraví jako první. Každý tým ji ať řekne jednou větou.",
                    "Hned také rozhodněte o nástroji: opět papír, nebo něco jiného? Viz další slide."]) },

    { id: "build2", min: 11, kicker: K.r2, title: L("Improve it", "Zlepšete to"),
      body: step("Improve your prototype", "Zlepšete svůj prototyp",
        ["Fix the biggest problem first", "Stay on paper, or move to a tool: an AI chat, a quick web page, a mock-up", "Test before you polish"],
        ["Nejdřív opravte největší problém", "Zůstaňte u papíru, nebo přejděte k nástroji: AI chat, rychlá webová stránka, maketa", "Testujte dřív, než budete ladit"], 660),
      notes: notes(["Tell the teams the new rule: you may move from paper to AI or another tool if it helps, but only if the next test gets better. Laptops are welcome; a team can use any tool it knows (an AI assistant such as Claude through the faculty account, a no-code builder, a design tool).",
                    "Tips by kind. Voice: a chat tool that plays the assistant, or someone speaking the answers. Watch and special devices: a small web page that fakes the screen. Gesture and VR: still easiest with bodies and paper; an AI can write the storyboard and the script. Ambient: a web page that changes colour. Tangible: stays physical. Do not push tools onto a kind that works better without them.",
                    "Walk round at 3 and 7 minutes. Ask: what will you test next, and with whom? The point of the day is that building is cheap, so check before you build more.",
                    "The last 3 minutes are the second interface card: tick Round 2 and write what changed since round 1 and why."],
                   ["Řekněte týmům nové pravidlo: z papíru můžete přejít k AI nebo jinému nástroji, pokud to pomůže, ale jen když se tím další test zlepší. Notebooky jsou vítané; tým může použít jakýkoli nástroj, který zná (AI asistenta, například Claude přes fakultní účet, no-code nástroj, designový nástroj).",
                    "Tipy podle druhu. Hlas: chat, který hraje asistenta, nebo člověk, který odpovědi říká. Hodinky a speciální zařízení: malá webová stránka, která předstírá displej. Gesta a VR: pořád nejsnáz tělem a papírem; AI může napsat storyboard a scénář. Okolní: webová stránka, která mění barvu. Hmatatelné: zůstává fyzické. Nástroje nenutit druhu, který funguje lépe bez nich.",
                    "Projděte místností ve 3. a 7. minutě. Ptejte se: co budete testovat dál a s kým? Smyslem dne je, že stavět je levné, tak si ověřte, dřív než postavíte víc.",
                    "Poslední 3 minuty patří druhé kartě rozhraní: zaškrtněte 2. kolo a napište, co se změnilo od 1. kola a proč."]) },

    { id: "card2", min: 3, kicker: K.r2, title: L("Interface card 2", "Karta rozhraní 2"),
      body: step("Fill in the second card", "Vyplňte druhou kartu",
        ["Tick Round 2", "How does the user start now?", "What changed since round 1, and why?"],
        ["Zaškrtněte 2. kolo", "Jak uživatel začíná teď?", "Co se změnilo od 1. kola a proč?"], 180),
      notes: notes(["The box ‘what changed since round 1 and why’ is where the learning shows. A visitor who has never seen the prototype must be able to use it from this card."],
                   ["Políčko „co se změnilo od 1. kola a proč“ je místo, kde je vidět učení. Návštěvník, který prototyp nikdy neviděl, musí podle této karty umět ho použít."]) },

    { id: "test2a", min: 6, kicker: K.r2, title: L("Test round 2: half", "Test 2. kola: první půlka"),
      body: { en: cols("<h2>Test 2: first half</h2>" + ul(["Half stay as hosts, silent", "The other half visit table + 2", "Read the card, do the client’s task"]) + '<p class="dk-small">A table you have not met yet.</p>', timer(360)),
              cs: cols("<h2>Test 2: první půlka</h2>" + ul(["Půlka zůstane jako hostitelé a mlčí", "Druhá půlka navštíví stůl + 2", "Přečtěte kartu a splňte úkol klienta"]) + '<p class="dk-small">Stůl, který jste ještě nepotkali.</p>', timer(360)) },
      notes: notes(["Visitors go two tables further (table 5 goes to 1, table 6 to 2). So the visitors have not seen this prototype before and are not the team that tested it in round 1. Each prototype again gets two visits, so four in total from two different teams.",
                    "Same rules: hosts silent, visitors read the card first, tick the stranger box only for a task done without help."],
                   ["Návštěvníci jdou o dva stoly dál (stůl 5 jde k 1, stůl 6 k 2). Prototyp tedy ještě neviděli a nejsou to ti, kdo ho testovali v 1. kole. Každý prototyp má opět dvě návštěvy, celkem čtyři od dvou různých týmů.",
                    "Stejná pravidla: hostitelé mlčí, návštěvníci nejdřív čtou kartu, políčko pro cizího člověka se zaškrtne jen za úkol splněný bez pomoci."]) },

    { id: "test2b", min: 6, kicker: K.r2, title: L("Test round 2: swap", "Test 2. kola: výměna"),
      body: { en: cols("<h2>Test 2: swap</h2>" + ul(["Hosts become visitors, table + 2", "The earlier visitors now host", "Silent hosts"]), timer(360)),
              cs: cols("<h2>Test 2: výměna</h2>" + ul(["Hostitelé se stanou návštěvníky, stůl + 2", "Dřívější návštěvníci teď hostí", "Hostitelé mlčí"]), timer(360)) },
      notes: notes(["Last test block. If the room is behind the plan, shorten this to 4 minutes and take the time from here, not from the debrief."],
                   ["Poslední testovací blok. Je-li místnost za plánem, zkraťte ho na 4 minuty a čas vezměte odtud, ne z reflexe."]) },

    { id: "debrief", min: 5, kicker: K.end, title: L("Debrief", "Reflexe"),
      body: { en: cols("<h2>Debrief</h2>" + ul(["What changed?", "What surprised you?", "What is still unclear?", "Do you have a customer?"]), timer(300)),
              cs: cols("<h2>Reflexe</h2>" + ul(["Co se změnilo?", "Co vás překvapilo?", "Co je stále nejasné?", "Máte zákazníka?"]), timer(300)) },
      notes: notes(["Teams answer the four questions on the debrief card (3 minutes), then three teams share (2 minutes). ‘Do you have a customer?’ means: would your client use it, and would someone else? Ask the client for their words. A good answer is honest: ‘the client liked it, but the visitors only managed the task with help’.",
                    "Link it to the lecture: building is cheap now, so the expensive part is knowing whether anyone needs it. Today they had a real client, four visits and a decision. That is the skill."],
                   ["Týmy odpoví na čtyři otázky na kartě reflexe (3 minuty), pak tři týmy sdílejí (2 minuty). „Máte zákazníka?“ znamená: použil by to váš klient a použil by to někdo další? Zeptejte se klienta na jeho slova. Dobrá odpověď je upřímná: „klientovi se to líbilo, ale návštěvníci zvládli úkol jen s pomocí“.",
                    "Propojte s přednáškou: stavět je dnes levné, takže drahé je vědět, zda to někdo potřebuje. Dnes měli skutečného klienta, čtyři návštěvy a rozhodnutí. To je ta dovednost."]) },

    { id: "collect", min: 3, kicker: K.end, title: L("Before you go", "Než půjdete"),
      body: { en: "<h2>Before you go</h2>" + ul(["Hand in both interface cards and the debrief card", "A photo of the prototype (a screenshot, if it is on a screen)", "One sticky note for me: one thing that worked, one to change"]),
              cs: "<h2>Než půjdete</h2>" + ul(["Odevzdejte obě karty rozhraní a kartu reflexe", "Fotka prototypu (snímek obrazovky, je-li na obrazovce)", "Jeden papírek pro mě: co fungovalo a co změnit"]) },
      notes: notes(["The cards, photos and notes are the only record of what the teams did and the only feedback for the next year. Do not skip this block, even when late. No names on the notes. Photograph each prototype together with its card. Nothing is graded."],
                   ["Karty, fotky a papírky jsou jediným záznamem o práci týmů a jedinou zpětnou vazbou pro příští rok. Tento blok nevynechávejte, ani když jste pozdě. Na papírcích nesmí být jména. Každý prototyp vyfoťte spolu s kartou. Nic se nehodnotí."]) }
  ];
})();
