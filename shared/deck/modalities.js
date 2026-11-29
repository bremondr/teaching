/* The seven non-traditional interface types used by the MVT lecture and the redesign lab.
 * One list, two items, so both say the same thing. Load before the item's own script:
 *   <script src="../../shared/deck/modalities.js"></script>      gives  window.UXModalities */
window.UXModalities = [
  { id: "watch", mark: "⌚", title: { en: "Watches and wearables", cs: "Hodinky a nositelná zařízení" },
    text: { en: "Tiny screen, taps, vibration. Worn on the body.", cs: "Malý displej, ťuknutí, vibrace. Nosí se na těle." },
    eg: { en: "smartwatch, fitness band, smart ring", cs: "chytré hodinky, fitness náramek, chytrý prsten" } },
  { id: "special", mark: "🏧", title: { en: "Special devices", cs: "Speciální zařízení" },
    text: { en: "Fixed hardware with one job. Public, shared, used in a hurry.", cs: "Pevný hardware s jedním úkolem. Veřejné, sdílené, používané ve spěchu." },
    eg: { en: "ATM, ticket machine, security camera, kiosk", cs: "bankomat, automat na jízdenky, kamera, kiosek" } },
  { id: "vr", mark: "🥽", title: { en: "VR and AR", cs: "VR a AR" },
    text: { en: "You are inside the interface: head, hands and the whole room.", cs: "Jste uvnitř rozhraní: hlava, ruce a celý prostor." },
    eg: { en: "headset with controllers, AR glasses", cs: "headset s ovladači, AR brýle" } },
  { id: "voice", mark: "🗣️", title: { en: "Voice and conversation", cs: "Hlas a konverzace" },
    text: { en: "Speak and listen. No buttons and no menu to look at.", cs: "Mluvíte a posloucháte. Žádná tlačítka ani menu, na která by se šlo podívat." },
    eg: { en: "smart speaker, voice assistant, chat agent", cs: "chytrý reproduktor, hlasový asistent, chatbot" } },
  { id: "gesture", mark: "🖐️", title: { en: "Gesture and body", cs: "Gesta a tělo" },
    text: { en: "Wave, point, step, nod. Sensors watch you and nothing is touched.", cs: "Mávnutí, ukázání, krok, kývnutí. Senzory vás sledují a nic se nedotýká." },
    eg: { en: "motion games, touchless taps, car gestures", cs: "pohybové hry, bezdotykové kohoutky, gesta v autě" } },
  { id: "tangible", mark: "🎛️", title: { en: "Tangible and physical", cs: "Hmatatelné a fyzické" },
    text: { en: "Knobs, tokens, switches: objects you hold, turn or place.", cs: "Knoflíky, žetony, vypínače: předměty, které držíte, otáčíte nebo pokládáte." },
    eg: { en: "thermostat dial, NFC figures, mixing desk", cs: "termostat s kolečkem, NFC figurky, mixážní pult" } },
  { id: "ambient", mark: "💡", title: { en: "Ambient and calm", cs: "Okolní a nenápadné" },
    text: { en: "Light, sound, glow: information at the edge of attention, with no screen to read.", cs: "Světlo, zvuk, záře: informace na okraji pozornosti, bez obrazovky ke čtení." },
    eg: { en: "light that shows the weather, a lamp that glows when mail comes", cs: "lampa, která ukazuje počasí, světlo, které svítí při nové poště" } }
];
