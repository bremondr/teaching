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
  function call(t) { return '<div class="dk-callout">' + Q + '<p class="dk-big">' + t + "</p></div>"; }
  function cols(a, b) { return '<div class="dk-cols"><div>' + a + "</div><div>" + b + "</div></div>"; }
  function notes(en, cs) { return L("<p>" + en.join("</p><p>") + "</p>", "<p>" + cs.join("</p><p>") + "</p>"); }
  function step(en, cs, enList, csList, sec) {
    return { en: cols("<h2>" + en + "</h2>" + ul(enList), timer(sec)), cs: cols("<h2>" + cs + "</h2>" + ul(csList), timer(sec)) };
  }
  var K = {
    start: L("Start", "Začátek"), r1: L("Round 1", "1. kolo"), r2: L("Round 2", "2. kolo"), end: L("Wrap-up", "Závěr")
  };
  var DEAL = { key: "mvt-lab", cards: window.UXModalities };

  window.LAB_SLIDES = [
    { id: "welcome", min: 3, kicker: K.start, title: L("Redesign lab", "Laboratoř přepracování"),
      body: L("<h1>Redesign lab</h1>" + ul(["Make something a stranger can test", "Ideas are cheap: use paper", "Watching beats explaining"]),
              "<h1>Laboratoř přepracování</h1>" + ul(["Udělejte něco, co může cizí člověk vyzkoušet", "Nápady jsou levné: používejte papír", "Pozorovat je lepší než vysvětlovat"])),
      notes: notes(["Welcome. 90 minutes, two rounds: you redesign something real for a kind of interface that is not a screen, test it with strangers, and then do it again with a different kind.",
                    "Tables are teams. Aim for 6 teams of 5. With a table of 6 or more, tell them to split into two halves later (3 + 3). With fewer than 4 people, merge two tables. Check each table has A4 paper, pens and a pile of scrap (cups, tape, sticky notes) if you have it.",
                    "Say the three rules slowly. The third one is the hardest: later, hosts stay silent while a visitor tries their idea."],
                   ["Přivítání. 90 minut, dvě kola: přepracujete něco skutečného pro druh rozhraní, který není obrazovka, otestujete to s cizími lidmi a pak to uděláte znovu s jiným druhem.",
                    "Stoly jsou týmy. Cílem je 6 týmů po 5. Pokud je u stolu 6 a více lidí, později se rozdělí na dvě poloviny (3 + 3). Méně než 4 lidi: spojte dva stoly. Zkontrolujte, že každý stůl má papíry A4, fixy a hromádku odpadového materiálu (kelímky, lepicí páska, papírky), pokud ho máte.",
                    "Tři pravidla řekněte pomalu. Třetí je nejtěžší: později hostitelé mlčí, zatímco návštěvník zkouší jejich nápad."]) },

    { id: "brief", min: 4, kicker: K.start, title: L("Draw a brief", "Vytáhněte zadání"),
      body: step("Draw a brief", "Vytáhněte zadání",
        ["One card per team, from the face-down pile", "Read it aloud: who is the user, what goes wrong?", "Underline the visitor’s task: it is what your test will check"],
        ["Jedna karta na tým, z hromádky lícem dolů", "Přečtěte ji nahlas: kdo je uživatel a co nefunguje?", "Podtrhněte úkol pro návštěvníka: právě to váš test ověří"], 240),
      notes: notes(["Shuffle the 12 brief cards (6 campus, 6 everyday) and put them face down on a table. A team from each table fetches one. Teams do not swap unless a card is truly unusable.",
                    "Remind them: everything starts with the user on the card. If nobody in the team has met this user, that is good: the interviews are next."],
                   ["Zamíchejte 12 karet zadání (6 kampus, 6 každodenní) a položte je lícem dolů. Z každého stolu přijde jeden člověk pro kartu. Týmy si je nevyměňují, pokud není karta opravdu nepoužitelná.",
                    "Připomeňte: všechno začíná uživatelem na kartě. Pokud nikdo v týmu tohoto uživatele nezná, je to dobře: následují rozhovory."]) },

    { id: "kind1", min: 2, kicker: K.r1, title: L("Round 1: your kind", "1. kolo: váš druh"),
      render: function (box, ctx) {
        return window.DeckWidgets.dealer(box, ctx, { key: DEAL.key, cards: DEAL.cards, heading: L("Round 1: your interface kind", "1. kolo: váš druh rozhraní"),
          hint: L("Press the button for the first table", "Stiskněte tlačítko pro první stůl") });
      },
      notes: notes(["Press once per table in table order. The list on the right stays visible; teams copy their kind onto the interface card later.",
                    "Rule: your interface must work with this kind only, no phone app or classic screen. A watch is allowed to have a small screen (the card says so).",
                    "Tip: if a team groans at ‘special devices’ or ‘ambient’, tell them the odd ones teach the most."],
                   ["Stiskněte jednou za každý stůl v pořadí stolů. Seznam vpravo zůstává vidět; týmy si svůj druh později opíšou na kartu rozhraní.",
                    "Pravidlo: rozhraní musí fungovat jen s tímto druhem, žádná aplikace v telefonu ani klasická obrazovka. Hodinky smí mít malý displej (stojí to na kartě).",
                    "Tip: když tým zasténá nad „speciálními zařízeními“ nebo „okolním rozhraním“, řekněte mu, že právě divné druhy učí nejvíc."]) },

    { id: "understand-a", min: 3, kicker: K.r1, title: L("Understand 1: questions", "Pochopit 1: otázky"),
      body: step("Understand: prepare", "Pochopit: příprava",
        ["What do you assume about this user?", "Write 5 questions you could ask them", "Ask about the last time, not about opinions"],
        ["Co o tomto uživateli předpokládáte?", "Napište 5 otázek, které byste mu mohli položit", "Ptejte se na poslední zkušenost, ne na názory"], 180),
      notes: notes(["Each team writes five questions on a sheet. Good: ‘Tell me about the last time you…’, ‘What did you do next?’, ‘What annoyed you?’. Weak: ‘Would you like a voice assistant?’ (a solution in disguise).",
                    "Everyone knows the campus briefs; for the everyday ones the team may know a person who fits."],
                   ["Každý tým napíše pět otázek na papír. Dobré: „Vyprávěj mi o posledním případu, kdy jsi…“, „Co jsi udělal potom?“, „Co tě štvalo?“. Slabé: „Chtěl bys hlasového asistenta?“ (řešení v přestrojení).",
                    "Zadání z kampusu zná každý; u každodenních může tým znát někoho, kdo na zadání sedí."]) },

    { id: "understand-b", min: 5, kicker: K.r1, title: L("Understand 2: interviews", "Pochopit 2: rozhovory"),
      body: step("Understand: interviews", "Pochopit: rozhovory",
        ["Two stay, the rest go to other tables", "Ask two students about the last time they met this", "Back at your table in 5 minutes"],
        ["Dva zůstanou, ostatní jdou k jiným stolům", "Zeptejte se dvou studentů na poslední setkání s touto věcí", "Za 5 minut zpátky u svého stolu"], 300),
      notes: notes(["Interviewers go in pairs. The students at the other tables answer briefly and go back to their own work; they will be interviewed too.",
                    "Those who stay write down what the team already believes and what they still want to learn. Walk round and listen to the interviews: pairs that suggest solutions need a nudge back to ‘what happened?’."],
                   ["Tazatelé chodí ve dvojicích. Studenti u ostatních stolů krátce odpovědí a vrátí se ke své práci; sami budou také dotazováni.",
                    "Ti, kdo zůstanou, si zapíší, čemu tým už věří a co se ještě chce dozvědět. Procházejte místností a poslouchejte: dvojice, které navrhují řešení, je třeba vrátit k otázce „co se stalo?“."]) },

    { id: "define", min: 3, kicker: K.r1, title: L("Define", "Definovat"),
      body: { en: cols("<h2>Define</h2><p>Finish the sentence for your user:</p><p class=\"dk-big\" style=\"font-size:42px\">… needs a way to ______ because ______.</p>", timer(180)),
              cs: cols("<h2>Definovat</h2><p>Dokončete větu pro svého uživatele:</p><p class=\"dk-big\" style=\"font-size:42px\">… potřebuje způsob, jak ______, protože ______.</p>", timer(180)) },
      notes: notes(["Write it on a sheet that stays on the table for the whole workshop. The ‘because’ must come from the interviews, not from a guess.",
                    "If a team has no new insight, ask them: what surprised you? Surprise is usually the insight."],
                   ["Napište ji na papír, který zůstane na stole po celý workshop. Část „protože“ musí vycházet z rozhovorů, ne z odhadu.",
                    "Pokud tým nemá nový poznatek, zeptejte se: co vás překvapilo? Překvapení bývá poznatkem."]) },

    { id: "sketch-a", min: 3, kicker: K.r1, title: L("Sketch alone", "Skicujte sami"),
      body: step("Sketch: alone", "Skicování: každý sám",
        ["Fold a paper into four boxes", "Four different ideas, in your kind", "No phone, no screen: your kind only"],
        ["Přeložte papír na čtyři políčka", "Čtyři různé nápady, ve vašem druhu", "Žádný telefon, žádná obrazovka: jen váš druh"], 180),
      notes: notes(["Everyone sketches, so the quiet people get heard too. Call the time at one minute left. A useful prompt for the kinds: ‘what does the user do with their hands, voice, body or eyes at the first second?’"],
                   ["Skicuje každý, aby se dostalo i na tiché lidi. Ohlaste čas při jedné minutě do konce. Užitečná otázka pro všechny druhy: „co dělá uživatel rukama, hlasem, tělem nebo očima v první vteřině?“"]) },

    { id: "sketch-b", min: 4, kicker: K.r1, title: L("Choose together", "Vyberte společně"),
      body: step("Choose together", "Vyberte společně",
        ["Each person shows one idea in 20 seconds", "The team picks one or combines two", "Draw the user’s path in 4 boxes"],
        ["Každý ukáže jeden nápad za 20 sekund", "Tým vybere jeden nebo spojí dva", "Nakreslete cestu uživatele ve 4 políčkách"], 240),
      notes: notes(["The four boxes are: the user arrives, the user starts, the system answers, the user is done. It is a storyboard in disguise and it will become the card text.",
                    "Stop long debates: if there are two ideas left, build one and use the other in round 2."],
                   ["Čtyři políčka: uživatel přijde, uživatel začne, systém odpoví, uživatel je hotov. Je to skrytý storyboard a stane se textem karty.",
                    "Dlouhé debaty zastavte: zbydou-li dva nápady, postavte jeden a druhý použijte ve 2. kole."]) },

    { id: "proto1", min: 10, kicker: K.r1, title: L("Build round 1", "Stavba 1. kola"),
      body: step("Build it, round 1", "Stavba, 1. kolo",
        ["Make it testable with paper, cups, bodies, voices", "A visitor must be able to do the visitor’s task", "It only has to survive 4 minutes of use"],
        ["Udělejte to vyzkoušitelné z papíru, kelímků, těl a hlasů", "Návštěvník musí zvládnout úkol z karty", "Stačí, aby to vydrželo 4 minuty používání"], 600),
      notes: notes(["Wizard of Oz is welcome: a team member can be the voice assistant, the ATM brain or the hidden sensor behind a screen of paper. Say it out loud: ‘faking is allowed’.",
                    "Walk round at 3, 6 and 8 minutes. Ask: who is the user now, what do they do first, how do they know it worked? Do not solve it for them.",
                    "At 2 minutes left: ‘can a stranger get through the visitor’s task in your prototype?’."],
                   ["Čaroděj ze země Oz je vítán: člen týmu může být hlasovým asistentem, mozkem bankomatu nebo skrytým senzorem za papírovou zástěnou. Řekněte to nahlas: „fingovat se smí“.",
                    "Projděte místností ve 3., 6. a 8. minutě. Ptejte se: kdo je teď uživatel, co udělá jako první, jak pozná, že to fungovalo? Neřešte to za ně.",
                    "Ve 2 minutách do konce: „zvládne cizí člověk úkol z karty ve vašem prototypu?“"]) },

    { id: "card1", min: 4, kicker: K.r1, title: L("Interface card 1", "Karta rozhraní 1"),
      body: step("Fill in the interface card", "Vyplňte kartu rozhraní",
        ["Tick Round 1, write team, brief, kind, idea name", "How does the user start?", "How do they know it worked? What if it goes wrong?"],
        ["Zaškrtněte 1. kolo, napište tým, zadání, druh a název nápadu", "Jak uživatel začne?", "Jak pozná, že to zafungovalo? Co když se něco pokazí?"], 240),
      notes: notes(["Hand out one interface card per team (print-kit page, cut in two). Show the filled-in example for 30 seconds, then leave it on a table.",
                    "The card is what the visitor reads before the test. If it is empty or very long, the stranger test will fail for the wrong reason: say that."],
                   ["Rozdejte jednu kartu rozhraní na tým (stránka z tiskové sady, rozstřižená na půl). Vyplněný příklad ukažte na 30 sekund a nechte ho na jednom stole.",
                    "Karta je to, co návštěvník čte před testem. Je-li prázdná nebo příliš dlouhá, cizí člověk neuspěje z nesprávného důvodu: řekněte to."]) },

    { id: "test1a", min: 5, kicker: K.r1, title: L("Test round 1: half", "Test 1. kola: první půlka"),
      body: { en: cols("<h2>Test 1: first half</h2>" + ul(["Half of you stay as hosts, silent", "The other half visit the next table", "Read the card, do the task"]) + '<p class="dk-small">Visitors go to table + 1. Table 6 goes to table 1.</p>', timer(300)),
              cs: cols("<h2>Test 1: první půlka</h2>" + ul(["Půlka týmu zůstane jako hostitelé a mlčí", "Druhá půlka navštíví následující stůl", "Přečtěte kartu a splňte úkol"]) + '<p class="dk-small">Návštěvníci jdou ke stolu + 1. Šestý stůl jde k prvnímu.</p>', timer(300)) },
      notes: notes(["Say it twice: hosts do not help, do not explain, do not laugh, they only write down where the visitor hesitates. Visitors give the interface card a chance first, then try the visitor’s task.",
                    "Walk round and watch the hosts. The usual failure is a host who cannot resist saying ‘no, you press there’. Quietly point at your mouth.",
                    "In the stranger test, tick the box on the card only if the visitor managed the task without any help."],
                   ["Řekněte to dvakrát: hostitelé nepomáhají, nevysvětlují, nesmějí se, jen si zapisují, kde návštěvník zaváhal. Návštěvníci nejdřív dají šanci kartě rozhraní a pak zkusí úkol.",
                    "Procházejte místností a sledujte hostitele. Obvyklá chyba je hostitel, který nevydrží a řekne „ne, mačkáš tady“. Tiše mu ukažte na ústa.",
                    "U testu s cizím člověkem se políčko na kartě zaškrtne, jen když návštěvník zvládl úkol bez jakékoli pomoci."]) },

    { id: "test1b", min: 5, kicker: K.r1, title: L("Test round 1: swap", "Test 1. kola: výměna"),
      body: { en: cols("<h2>Test 1: swap</h2>" + ul(["Hosts become visitors and go to table + 1", "The earlier visitors now host, silent", "Same rules"]), timer(300)),
              cs: cols("<h2>Test 1: výměna</h2>" + ul(["Hostitelé se stanou návštěvníky a jdou ke stolu + 1", "Dřívější návštěvníci teď hostí a mlčí", "Stejná pravidla"]), timer(300)) },
      notes: notes(["Start the clock again. After this block every game has been tried by two or three strangers, all from the table before.",
                    "If a team finishes early, they write ‘I like, I wish, what if’ for the games they visited."],
                   ["Znovu spusťte odpočet. Po tomto bloku každou hru vyzkoušeli dva nebo tři cizí lidé, všichni z předchozího stolu.",
                    "Tým, který skončí dřív, napíše „líbí se mi, chybí mi, co kdyby“ ke hrám, které navštívil."]) },

    { id: "learn", min: 3, kicker: K.r1, title: L("I like, I wish, what if", "Líbí se mi, chybí mi, co kdyby"),
      body: { en: cols("<h2>What did you see?</h2>" + ul(["I like: what worked", "I wish: what did the visitor miss?", "What if: one idea for round 2"]), timer(180)),
              cs: cols("<h2>Co jste viděli?</h2>" + ul(["Líbí se mi: co fungovalo", "Chybí mi: co návštěvníkovi chybělo?", "Co kdyby: jeden nápad pro 2. kolo"]), timer(180)) },
      notes: notes(["Teams write on the lower part of the interface card, using what the hosts saw. Three short sentences, no discussion about who is right.",
                    "Put one question to the room: ‘Which was the hardest thing to see once the screen was missing?’ and take two answers."],
                   ["Týmy píšou do spodní části karty rozhraní to, co viděli hostitelé. Tři krátké věty, žádné diskuse o tom, kdo má pravdu.",
                    "Položte místnosti jednu otázku: „Co bylo nejtěžší poznat, když chyběla obrazovka?“ a vyslechněte dvě odpovědi."]) },

    { id: "pass", min: 2, kicker: K.r2, title: L("Round 2: a new kind", "2. kolo: nový druh"),
      render: function (box, ctx) {
        return window.DeckWidgets.passOn(box, ctx, { key: DEAL.key, cards: DEAL.cards, heading: L("Round 2: take the next kind", "2. kolo: vezměte si další druh"),
          hint: L("Deal round 1 first, then come back to this slide.", "Nejdřív rozdejte 1. kolo, pak se vraťte na tento slide.") });
      },
      notes: notes(["Each table takes the kind that the table before it had. Same brief, same user, new interface. Teams keep their problem sentence and their user path, and keep what they learned.",
                    "If this slide shows only a hint, the deal on the Round 1 slide was not made in this browser; go back and deal, or read the kinds from the cards by hand."],
                   ["Každý stůl si vezme druh, který měl předchozí stůl. Stejné zadání, stejný uživatel, nové rozhraní. Tým si ponechá větu o problému a cestu uživatele a zachová, co se naučil.",
                    "Zobrazí-li se jen nápověda, rozdání z 1. kola nebylo provedeno v tomto prohlížeči; vraťte se a rozdejte, nebo druhy přečtěte z karet ručně."]) },

    { id: "proto2", min: 10, kicker: K.r2, title: L("Build round 2", "Stavba 2. kola"),
      body: step("Build it again, round 2", "Stavba znovu, 2. kolo",
        ["Same user, same problem, a new kind", "Use what the test showed you", "Take the best part of round 1 across"],
        ["Stejný uživatel, stejný problém, nový druh", "Využijte, co test ukázal", "Přeneste to nejlepší z 1. kola"], 600),
      notes: notes(["Teams often want to copy round 1 and just rename it. Ask: what does the new kind do that the old one could not? What is lost?",
                    "Walk round at 3 and 7 minutes. Pairs who finish early can write down what they would test next."],
                   ["Týmy často chtějí zkopírovat 1. kolo a jen ho přejmenovat. Zeptejte se: co umí nový druh, co ten starý neuměl? Co se ztratilo?",
                    "Projděte místností ve 3. a 7. minutě. Dvojice, které skončí dřív, si zapíšou, co by testovaly dál."]) },

    { id: "card2", min: 4, kicker: K.r2, title: L("Interface card 2", "Karta rozhraní 2"),
      body: step("Fill in the second card", "Vyplňte druhou kartu",
        ["Tick Round 2, the new kind and idea name", "How does the user start, how do they know?", "What changed since round 1, and why?"],
        ["Zaškrtněte 2. kolo, nový druh a název nápadu", "Jak uživatel začne a jak pozná, že to funguje?", "Co se změnilo od 1. kola a proč?"], 240),
      notes: notes(["The box ‘what changed since round 1, and why’ is where the learning is. Read one or two out at the end if time allows."],
                   ["Políčko „co se změnilo od 1. kola a proč“ je místo, kde je vidět učení. Pokud zbude čas, jedno nebo dvě na konci přečtěte."]) },

    { id: "test2a", min: 6, kicker: K.r2, title: L("Test round 2: half", "Test 2. kola: první půlka"),
      body: { en: cols("<h2>Test 2: first half</h2>" + ul(["Half stay as hosts, silent", "The other half visit table + 2", "Read the card, do the task"]) + '<p class="dk-small">A table you have not met yet.</p>', timer(360)),
              cs: cols("<h2>Test 2: první půlka</h2>" + ul(["Půlka zůstane jako hostitelé a mlčí", "Druhá půlka navštíví stůl + 2", "Přečtěte kartu a splňte úkol"]) + '<p class="dk-small">Stůl, který jste ještě nepotkali.</p>', timer(360)) },
      notes: notes(["Visitors go to the table two further along (table 5 goes to 1, table 6 goes to 2). This way the visitors have not seen the game before and have not tried round 1 of it.",
                    "Same rules: hosts silent, visitors read the card first, tick the stranger box only for a task done without help."],
                   ["Návštěvníci jdou o dva stoly dál (stůl 5 jde k 1, stůl 6 k 2). Díky tomu hru ještě neviděli a 1. kolo jejích autorů nezkoušeli.",
                    "Stejná pravidla: hostitelé mlčí, návštěvníci nejdřív čtou kartu, políčko pro cizího člověka se zaškrtne jen za úkol splněný bez pomoci."]) },

    { id: "test2b", min: 6, kicker: K.r2, title: L("Test round 2: swap", "Test 2. kola: výměna"),
      body: { en: cols("<h2>Test 2: swap</h2>" + ul(["Hosts become visitors, table + 2", "The earlier visitors now host", "Silent hosts"]), timer(360)),
              cs: cols("<h2>Test 2: výměna</h2>" + ul(["Hostitelé se stanou návštěvníky, stůl + 2", "Dřívější návštěvníci teď hostí", "Hostitelé mlčí"]), timer(360)) },
      notes: notes(["Third and last test block. Keep the pace; if the room is behind the plan, shorten this to 4 minutes and take the time from here, not from the wrap-up."],
                   ["Třetí a poslední testovací blok. Držte tempo; je-li místnost za plánem, zkraťte tento blok na 4 minuty a čas vezměte odtud, ne ze závěru."]) },

    { id: "compare", min: 4, kicker: K.end, title: L("Compare the rounds", "Porovnejte kola"),
      body: { en: cols("<h2>Round 1 or round 2?</h2>" + ul(["Which worked better for your user?", "What did the new kind give?", "What did it take away?"]) + '<p class="dk-small">Two sentences on the card.</p>', timer(240)),
              cs: cols("<h2>1. kolo, nebo 2. kolo?</h2>" + ul(["Co lépe fungovalo pro vašeho uživatele?", "Co nový druh dal?", "Co vzal?"]) + '<p class="dk-small">Dvě věty na kartu.</p>', timer(240)) },
      notes: notes(["After the clock take three teams, 30 seconds each: ‘we got … and lost …’. Write the words on the board. Link it to the lecture: the same list of gains and losses (feedback, privacy, discoverability) appears again.",
                    "Close with the point of the day: the interface kind is a design decision, and you only know the cost by testing."],
                   ["Po odpočtu vezměte tři týmy, každý na 30 sekund: „získali jsme … a ztratili …“. Slova pište na tabuli. Spojte to s přednáškou: stejný seznam zisků a ztrát (zpětná vazba, soukromí, objevitelnost) se objeví znovu.",
                    "Zakončete hlavní myšlenkou dne: druh rozhraní je designové rozhodnutí a jeho cenu poznáte jen testováním."]) },

    { id: "collect", min: 4, kicker: K.end, title: L("Before you go", "Než půjdete"),
      body: { en: "<h2>Before you go</h2>" + ul(["Hand in both interface cards", "A photo of each prototype", "One sticky note for me: one thing that worked, one to change"]),
              cs: "<h2>Než půjdete</h2>" + ul(["Odevzdejte obě karty rozhraní", "Fotka každého prototypu", "Jeden papírek pro mě: co fungovalo a co změnit"]) },
      notes: notes(["The cards, photos and notes are the only record of what the teams did and the only feedback for the next year. Do not skip this block, even when the clock is late.",
                    "No names on the notes. Photograph each prototype together with its card; the teams may keep their prototypes if they want to."],
                   ["Karty, fotky a papírky jsou jediným záznamem o práci týmů a jedinou zpětnou vazbou pro příští rok. Tento blok nevynechávejte, ani když jste pozdě.",
                    "Na papírcích nesmí být jména. Každý prototyp vyfoťte spolu s kartou; týmy si prototypy mohou nechat."]) }
  ];
})();
