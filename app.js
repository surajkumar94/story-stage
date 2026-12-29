const PRESET_CHARACTERS = {
  mina: {
    name: "Mina", skin: "#f3c6a5", hairLight: "#5d3b2e", hairDark: "#2b1914",
    outfitTop: "#3d5a80", outfitBottom: "#253852", accent: "#e07a5f", glasses: false
  },
  arlo: {
    name: "Arlo", skin: "#e3b08c", hairLight: "#33394a", hairDark: "#191c24",
    outfitTop: "#3f6a58", outfitBottom: "#244035", accent: "#f0b45c", glasses: false
  },
  theo: {
    name: "Theo", skin: "#f0c2a2", hairLight: "#23252f", hairDark: "#111218",
    outfitTop: "#3a2d4c", outfitBottom: "#1e1629", accent: "#c94c4c", glasses: true
  },
  elena: {
    name: "Elena", skin: "#e8b896", hairLight: "#7c4b2d", hairDark: "#3e2213",
    outfitTop: "#3a2d4c", outfitBottom: "#1e1629", accent: "#e09f3e", glasses: false
  }
};

const PALETTES = {
  skins: ["#f5cbb0", "#e6b38f", "#d29972", "#b57c56", "#f2d2be"],
  hairs: [
    ["#272936", "#12131a"], ["#6a432e", "#361f14"], ["#9e552e", "#5b2d14"],
    ["#4b3b52", "#221926"], ["#c2975c", "#7d5b2d"], ["#3d3f40", "#1b1c1d"]
  ],
  outfits: [
    ["#3a2d4c", "#1e1629"], ["#3d5a80", "#22344c"], ["#3f6a58", "#233d32"],
    ["#6e3b3b", "#3d1e1e"], ["#514a66", "#2c273b"], ["#2e5063", "#182d38"]
  ],
  accents: ["#c94c4c", "#e09f3e", "#5c9ead", "#d97b54", "#81b29a", "#a385bd"]
};

const STOP_WORDS = new Set([
  "The", "And", "But", "For", "Nor", "Yet", "She", "Her", "His", "Him", "They", "Them",
  "Their", "This", "That", "These", "Those", "There", "Here", "When", "Where", "What",
  "Which", "While", "After", "Before", "About", "Above", "Again", "Against", "Along",
  "Around", "Because", "Behind", "Below", "Between", "Could", "Would", "Should",
  "Every", "First", "Found", "Great", "Inside", "Into", "Just", "Like", "Little",
  "Look", "Looked", "More", "Most", "Much", "Never", "Night", "Once", "Only", "Open",
  "Other", "Over", "Rain", "Said", "Same", "Slowly", "Some", "Something", "Still",
  "Suddenly", "Then", "Through", "Time", "Together", "Under", "Until", "Very", "Walked",
  "With", "Without", "Chapter", "Page", "Monday", "Tuesday", "Wednesday", "Thursday",
  "Friday", "Saturday", "Sunday", "January", "February", "March", "April", "June", "July",
  "August", "September", "October", "November", "December", "London", "England", "Street",
  "Road", "House", "Hall", "Room", "Door", "Dark", "Light", "Good", "Well", "Yes", "No",
  "Mrs", "Miss", "Prof", "Professor", "Uncle", "Aunt", "Lord", "Lady", "Sir", "Madam",
  "Master", "Doctor", "Number", "Four", "Privet", "Drive", "Boy", "Girl", "Man", "Woman",
  "People", "Thing", "Things", "Nothing", "Everything", "Everyone", "Someone", "Perhaps",
  "Maybe", "Really", "Actually", "Anyway", "Though", "Morning", "Evening", "Afternoon",
  "Year", "Years", "Day", "Days", "Home", "Away", "Down", "Back", "Now", "Even", "Right",
  "Left", "Thank", "Please", "Hello", "Hogwarts", "Muggles", "Muggle"
]);

const TITLE_WORDS = new Set([
  "Mr", "Mrs", "Ms", "Miss", "Dr", "Prof", "Professor", "Uncle", "Aunt", "Lord", "Lady", "Sir", "Madam"
]);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeTitleName(raw) {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  const match = cleaned.match(/^(Mr|Mrs|Ms|Miss|Dr|Prof|Professor|Uncle|Aunt|Lord|Lady|Sir|Madam)\.?\s+([A-Z][a-z]{2,18})$/);
  if (!match) return cleaned;
  const [, title, surname] = match;
  const needsDot = ["Mr", "Mrs", "Ms", "Dr", "Prof"].includes(title);
  return `${title}${needsDot ? "." : ""} ${surname}`;
}

const MOODS = {
  curious:    { label: "Curious",    color: "#7cc4fa", eyeRy: 9.5, browL: "M124 120 Q138 112 150 121", browR: "M170 122 Q182 117 196 122", mouth: "M148 171 Q160 175 172 170", blush: 0.2,  tear: 0, fx: "" },
  happy:      { label: "Happy",      color: "#ffd166", eyeRy: 8,   browL: "M124 119 Q138 111 150 119", browR: "M170 119 Q182 111 196 119", mouth: "M142 167 Q160 186 178 167", blush: 0.42, tear: 0, fx: "sparkle" },
  surprised:  { label: "Surprised",  color: "#ff9f68", eyeRy: 12,  browL: "M124 113 Q138 104 150 113", browR: "M170 113 Q182 104 196 113", mouth: "M152 170 A8 9 0 1 0 168 170 A8 9 0 1 0 152 170", blush: 0.18, tear: 0, fx: "exclaim" },
  sad:        { label: "Sad",        color: "#78a6f0", eyeRy: 7.5, browL: "M124 124 Q138 122 150 116", browR: "M170 116 Q182 122 196 124", mouth: "M145 176 Q160 164 175 176", blush: 0.12, tear: 1, fx: "" },
  scared:     { label: "Scared",     color: "#b79ced", eyeRy: 11,  browL: "M124 122 Q138 118 150 112", browR: "M170 112 Q182 118 196 122", mouth: "M146 174 Q153 168 160 174 Q167 168 174 174", blush: 0.08, tear: 0, fx: "sweat" },
  thoughtful: { label: "Thoughtful", color: "#8ed6c5", eyeRy: 7,   browL: "M124 121 Q138 118 150 121", browR: "M170 118 Q182 115 196 119", mouth: "M149 172 Q160 172 171 170", blush: 0.15, tear: 0, fx: "" },
  determined: { label: "Determined", color: "#f28482", eyeRy: 8,   browL: "M124 116 Q138 120 150 124", browR: "M170 124 Q182 120 196 116", mouth: "M145 172 Q160 170 175 172", blush: 0.22, tear: 0, fx: "" }
};

const SCENES = {
  library: { label: "Rainy Library", particles: "dust", count: 16 },
  castle:  { label: "Candlelit Great Hall", particles: "candle", count: 16 },
  forest:  { label: "Moonlit Forest", particles: "firefly", count: 18 },
  harbor:  { label: "Lantern Harbor", particles: "rain", count: 30 },
  rooftop: { label: "Sunset Rooftop", particles: "dust", count: 14 },
  cafe:    { label: "Warm Café", particles: "dust", count: 12 },
  night:   { label: "Starlit Street", particles: "firefly", count: 14 }
};

const STORIES = {
  clockmaker: {
    title: "The Clockmaker's Secret",
    characters: { mina: PRESET_CHARACTERS.mina, arlo: PRESET_CHARACTERS.arlo },
    beats: [
      { text: "Rain tapped softly against the tall arched windows of the old library as Mina traced the spine of a forgotten brass-bound book.", scene: "library", chars: ["mina"], active: "mina", mood: "curious", action: "read", actionLabel: "Holding a book", prop: "book" },
      { text: "She wondered why the clock in the corner had stopped at exactly 11:59 for over forty years.", scene: "library", chars: ["mina"], active: "mina", mood: "thoughtful", action: "think", actionLabel: "Thinking deeply", prop: "" },
      { text: "Suddenly, a tiny gear rolled across the wooden desk and chimed like a distant bell!", scene: "library", chars: ["mina"], active: "mina", mood: "surprised", action: "gasp", actionLabel: "Startled gasp", prop: "" },
      { text: "Outside, the forest glowed under a pale moon while golden fireflies drifted between the trunks.", scene: "forest", chars: ["mina"], active: "mina", mood: "curious", action: "walk", actionLabel: "Walking carefully", prop: "lantern" },
      { text: "Then a warm voice laughed from the clearing. 'I knew someone brave would finally find my clock,' said Arlo.", scene: "forest", chars: ["mina", "arlo"], active: "arlo", mood: "happy", action: "wave", actionLabel: "Waving warmly", prop: "" },
      { text: "Mina smiled with relief as Arlo held up a glowing lantern showing the hidden door inside the oak.", scene: "forest", chars: ["mina", "arlo"], active: "mina", mood: "happy", action: "happy", actionLabel: "Smiling brightly", prop: "lantern" },
      { text: "They climbed to the rooftop together just as the sky melted into amber and violet.", scene: "rooftop", chars: ["mina", "arlo"], active: "arlo", mood: "thoughtful", action: "lookup", actionLabel: "Looking at the sky", prop: "" },
      { text: "With one gentle turn of the brass key, the midnight clock began to tick again.", scene: "rooftop", chars: ["mina", "arlo"], active: "mina", mood: "happy", action: "happy", actionLabel: "Celebrating together", prop: "" }
    ]
  },
  harbor: {
    title: "Lanterns Over Harbor Street",
    characters: { arlo: PRESET_CHARACTERS.arlo, mina: PRESET_CHARACTERS.mina },
    beats: [
      { text: "Every evening when the rain rolled off the sea, Arlo walked down Harbor Street with a lantern.", scene: "harbor", chars: ["arlo"], active: "arlo", mood: "thoughtful", action: "walk", actionLabel: "Walking in rain", prop: "lantern" },
      { text: "Tonight the pier felt unusually quiet, and he missed his sister more than he wanted to admit.", scene: "harbor", chars: ["arlo"], active: "arlo", mood: "sad", action: "sad", actionLabel: "Looking down", prop: "" },
      { text: "Through the warm window of the corner café, Mina waved excitedly at him!", scene: "cafe", chars: ["arlo", "mina"], active: "mina", mood: "happy", action: "wave", actionLabel: "Waving excitedly", prop: "" },
      { text: "Arlo blinked in disbelief—she had come home a full week early!", scene: "cafe", chars: ["arlo", "mina"], active: "arlo", mood: "surprised", action: "gasp", actionLabel: "Shocked smile", prop: "" },
      { text: "They stepped back into the starlit street, laughing so loudly that the stray cats stared up at them.", scene: "night", chars: ["arlo", "mina"], active: "mina", mood: "happy", action: "happy", actionLabel: "Laughing together", prop: "" }
    ]
  },
  ravenhill: {
    title: "Midnight at Ravenhill",
    characters: { theo: PRESET_CHARACTERS.theo, elena: PRESET_CHARACTERS.elena, mina: PRESET_CHARACTERS.mina },
    beats: [
      { text: "Dozens of floating candles drifted beneath the enchanted ceiling of the Great Hall as Theo adjusted his glasses.", scene: "castle", chars: ["theo"], active: "theo", mood: "curious", action: "lookup", actionLabel: "Gazing at candles", prop: "" },
      { text: "Elena hurried down the aisle holding an ancient spellbook against her scarf.", scene: "castle", chars: ["theo", "elena"], active: "elena", mood: "determined", action: "read", actionLabel: "Carrying spellbook", prop: "book" },
      { text: "'We shouldn't be out after curfew!' whispered Mina, glancing nervously at the shadows.", scene: "castle", chars: ["theo", "elena", "mina"], active: "mina", mood: "scared", action: "scared", actionLabel: "Nervous whisper", prop: "" },
      { text: "Theo raised his wand and cast a soft golden spark that lit up the hidden staircase!", scene: "castle", chars: ["theo", "elena", "mina"], active: "theo", mood: "determined", action: "cast", actionLabel: "Casting a spell", prop: "wand" },
      { text: "All three friends grinned in amazement as the secret doorway swung open before them.", scene: "castle", chars: ["theo", "elena", "mina"], active: "elena", mood: "happy", action: "happy", actionLabel: "Amazed smile", prop: "" }
    ]
  }
};

// DOM references
const workspace = document.getElementById("workspace");
const bgLayer = document.getElementById("bgLayer");
const particleLayer = document.getElementById("particleLayer");
const castLayer = document.getElementById("castLayer");
const castBar = document.getElementById("castBar");
const hudScene = document.getElementById("hudScene");
const hudChar = document.getElementById("hudChar");
const hudMood = document.getElementById("hudMood");
const hudAction = document.getElementById("hudAction");
const cinemaSubtitle = document.getElementById("cinemaSubtitle");

const storySelect = document.getElementById("storySelect");
const uploadBtn = document.getElementById("uploadBtn");
const fileUploadInput = document.getElementById("fileUploadInput");
const storyTitle = document.getElementById("storyTitle");
const storyMeta = document.getElementById("storyMeta");
const bookPage = document.getElementById("bookPage");
const progressFill = document.getElementById("progressFill");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const autoBtn = document.getElementById("autoBtn");
const layoutToggleBtn = document.getElementById("layoutToggleBtn");
const fontUpBtn = document.getElementById("fontUpBtn");
const fontDownBtn = document.getElementById("fontDownBtn");

const pasteDialog = document.getElementById("pasteDialog");
const openPasteBtn = document.getElementById("openPasteBtn");
const closePasteBtn = document.getElementById("closePasteBtn");
const cancelPasteBtn = document.getElementById("cancelPasteBtn");
const pasteForm = document.getElementById("pasteForm");
const customTitle = document.getElementById("customTitle");
const customText = document.getElementById("customText");

let currentStory = STORIES.ravenhill;
let currentIndex = 0;
let autoTimer = null;
let currentSceneKey = "";
let fontSizeRem = 1.1;

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

function buildCharacterProfile(name, fullText) {
  const key = name.toLowerCase();
  if (PRESET_CHARACTERS[key]) return PRESET_CHARACTERS[key];
  const h = hashString(name);
  const hair = PALETTES.hairs[h % PALETTES.hairs.length];
  const outfit = PALETTES.outfits[(h >>> 3) % PALETTES.outfits.length];
  const hasGlasses = /harry|potter|dumbledore|mcgonagall|glasses|spectacles/.test(
    fullText.toLowerCase().includes(key) && key === "harry" ? "harry" : ""
  ) || /glasses|spectacles/.test(
    new RegExp(`${key}[^.!?]{0,40}(glasses|spectacles)|(glasses|spectacles)[^.!?]{0,40}${key}`, "i").test(fullText) ? "glasses" : ""
  );

  return {
    name,
    skin: PALETTES.skins[(h >>> 1) % PALETTES.skins.length],
    hairLight: hair[0],
    hairDark: hair[1],
    outfitTop: outfit[0],
    outfitBottom: outfit[1],
    accent: PALETTES.accents[(h >>> 5) % PALETTES.accents.length],
    glasses: hasGlasses
  };
}

function extractCharacters(rawText) {
  const titledCounts = new Map();
  const singleCounts = new Map();
  const surnamesWithTitle = new Set();

  // 1) Handle "Mr. and Mrs. Dursley" style coordinated titles
  const pairRegex = /\b(Mr|Mrs|Ms|Miss|Dr|Prof|Professor|Uncle|Aunt|Lord|Lady|Sir|Madam)\.?\s+and\s+(Mr|Mrs|Ms|Miss|Dr|Prof|Professor|Uncle|Aunt|Lord|Lady|Sir|Madam)\.?\s+([A-Z][a-z]{2,18})\b/g;
  let pairMatch;
  while ((pairMatch = pairRegex.exec(rawText)) !== null) {
    const [, t1, t2, surname] = pairMatch;
    if (STOP_WORDS.has(surname) || TITLE_WORDS.has(surname)) continue;
    const n1 = normalizeTitleName(`${t1} ${surname}`);
    const n2 = normalizeTitleName(`${t2} ${surname}`);
    titledCounts.set(n1, (titledCounts.get(n1) || 0) + 1);
    titledCounts.set(n2, (titledCounts.get(n2) || 0) + 1);
    surnamesWithTitle.add(surname);
  }

  // 2) Detect titled names like "Mr. Dursley", "Mrs. Dursley", "Professor McGonagall"
  const titledRegex = /\b(?:Mr|Mrs|Ms|Miss|Dr|Prof|Professor|Uncle|Aunt|Lord|Lady|Sir|Madam)\.?\s+[A-Z][a-z]{2,18}\b/g;
  let titledMatch;
  while ((titledMatch = titledRegex.exec(rawText)) !== null) {
    const normalized = normalizeTitleName(titledMatch[0]);
    const parts = normalized.split(" ");
    const surname = parts[parts.length - 1];
    if (STOP_WORDS.has(surname) || TITLE_WORDS.has(surname)) continue;
    titledCounts.set(normalized, (titledCounts.get(normalized) || 0) + 1);
    surnamesWithTitle.add(surname);
  }

  // 3) Detect standalone first names (excluding titles, stop words, and bare surnames already titled)
  const strippedText = rawText.replace(pairRegex, " ").replace(titledRegex, " ");
  const singleMatches = strippedText.match(/\b[A-Z][a-z]{2,15}\b/g) || [];
  for (const word of singleMatches) {
    if (STOP_WORDS.has(word) || TITLE_WORDS.has(word)) continue;
    if (surnamesWithTitle.has(word)) continue;
    singleCounts.set(word, (singleCounts.get(word) || 0) + 1);
  }

  const combined = new Map();
  for (const [name, count] of titledCounts.entries()) {
    combined.set(name, count);
  }
  for (const [name, count] of singleCounts.entries()) {
    if (count >= 2) combined.set(name, count);
  }

  const sorted = [...combined.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name]) => name);

  if (sorted.length === 0) {
    return { mina: PRESET_CHARACTERS.mina };
  }

  const chars = {};
  for (const name of sorted) {
    chars[name.toLowerCase()] = buildCharacterProfile(name, rawText);
  }
  return chars;
}

function getSceneSvg(sceneKey) {
  switch (sceneKey) {
    case "castle":
      return `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="casBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#101326"/><stop offset="65%" stop-color="#221e33"/><stop offset="100%" stop-color="#171219"/>
          </linearGradient>
        </defs>
        <rect width="900" height="600" fill="url(#casBg)"/>
        <path d="M120 500 V180 A90 90 0 0 1 300 180 V500 Z" fill="#182238" stroke="#3c3448" stroke-width="10"/>
        <path d="M360 500 V140 A90 90 0 0 1 540 140 V500 Z" fill="#1a2742" stroke="#3c3448" stroke-width="10"/>
        <path d="M600 500 V180 A90 90 0 0 1 780 180 V500 Z" fill="#182238" stroke="#3c3448" stroke-width="10"/>
        <g fill="#f7e4b2" opacity="0.65">
          <circle cx="400" cy="180" r="2"/><circle cx="480" cy="220" r="1.8"/><circle cx="210" cy="210" r="1.6"/><circle cx="690" cy="200" r="2"/>
        </g>
        <rect x="0" y="485" width="900" height="115" fill="#181218"/>
        <rect x="60" y="470" width="780" height="24" rx="4" fill="#3a2824"/>
      </svg>`;
    case "library":
      return `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="libBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1b1e2e"/><stop offset="100%" stop-color="#2c2224"/>
          </linearGradient>
        </defs>
        <rect width="900" height="600" fill="url(#libBg)"/>
        <path d="M310 520 V160 A140 140 0 0 1 590 160 V520 Z" fill="#2b3d54" stroke="#4c3830" stroke-width="14"/>
        <rect x="40" y="90" width="210" height="440" rx="8" fill="#231a1c" stroke="#3c2c28" stroke-width="6"/>
        <rect x="650" y="90" width="210" height="440" rx="8" fill="#231a1c" stroke="#3c2c28" stroke-width="6"/>
        <g opacity="0.72">
          <rect x="60" y="130" width="22" height="58" rx="3" fill="#7c4d4a"/><rect x="88" y="122" width="18" height="66" rx="3" fill="#4f6d7a"/><rect x="112" y="134" width="28" height="54" rx="3" fill="#9a7b4f"/>
          <rect x="670" y="130" width="26" height="58" rx="3" fill="#5e6b82"/><rect x="704" y="120" width="20" height="68" rx="3" fill="#8b5d4b"/><rect x="732" y="132" width="32" height="56" rx="3" fill="#526b5c"/>
        </g>
        <rect x="0" y="490" width="900" height="110" fill="#181214"/>
      </svg>`;
    case "forest":
      return `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice">
        <rect width="900" height="600" fill="#132a36"/>
        <circle cx="680" cy="120" r="56" fill="#f5e9c8" opacity="0.92"/>
        <path d="M0 440 Q220 380 460 430 T900 410 V600 H0 Z" fill="#12282d"/>
        <g fill="#0c1c20">
          <rect x="70" y="80" width="38" height="440"/><rect x="760" y="60" width="44" height="460"/>
        </g>
        <g fill="#16353a">
          <polygon points="90,40 10,250 170,250"/><polygon points="782,30 690,260 874,260"/>
        </g>
      </svg>`;
    case "harbor":
      return `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice">
        <rect width="900" height="600" fill="#1a2638"/>
        <rect x="0" y="380" width="900" height="220" fill="#101f2d"/>
        <rect x="60" y="455" width="780" height="24" fill="#2c2422"/>
        <rect x="160" y="210" width="10" height="250" fill="#222a36"/><circle cx="165" cy="210" r="14" fill="#ffd98a"/><circle cx="165" cy="210" r="64" fill="#ffd98a" opacity="0.16"/>
        <rect x="720" y="210" width="10" height="250" fill="#222a36"/><circle cx="725" cy="210" r="14" fill="#ffd98a"/><circle cx="725" cy="210" r="64" fill="#ffd98a" opacity="0.16"/>
      </svg>`;
    case "rooftop":
      return `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="roofSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2c2345"/><stop offset="50%" stop-color="#9e4756"/><stop offset="100%" stop-color="#f09a5c"/>
          </linearGradient>
        </defs>
        <rect width="900" height="600" fill="url(#roofSky)"/>
        <circle cx="450" cy="365" r="78" fill="#ffe09e" opacity="0.88"/>
        <rect x="0" y="485" width="900" height="115" fill="#18121f"/>
      </svg>`;
    case "cafe":
      return `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice">
        <rect width="900" height="600" fill="#2b1b14"/>
        <rect x="180" y="90" width="540" height="320" rx="18" fill="#233447" stroke="#5c3c2e" stroke-width="14"/>
        <circle cx="260" cy="95" r="64" fill="#f5b864" opacity="0.18"/><circle cx="640" cy="95" r="64" fill="#f5b864" opacity="0.18"/>
        <rect x="0" y="480" width="900" height="120" fill="#241510"/>
      </svg>`;
    default:
      return `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice">
        <rect width="900" height="600" fill="#101830"/>
        <circle cx="710" cy="120" r="40" fill="#f8eed2" opacity="0.9"/>
        <rect x="0" y="470" width="900" height="130" fill="#121626"/>
      </svg>`;
  }
}

function renderParticles(sceneKey) {
  const scene = SCENES[sceneKey] || SCENES.night;
  particleLayer.innerHTML = "";
  for (let i = 0; i < scene.count; i++) {
    const el = document.createElement("span");
    el.className = `particle ${scene.particles}`;
    el.style.left = `${4 + Math.random() * 92}%`;
    el.style.top = `${scene.particles === "rain" ? Math.random() * 30 - 20 : scene.particles === "candle" ? 12 + Math.random() * 34 : Math.random() * 82}%`;
    el.style.animationDuration = `${scene.particles === "rain" ? 0.65 + Math.random() * 0.5 : 2.5 + Math.random() * 3.5}s`;
    el.style.animationDelay = `${Math.random() * 3}s`;
    particleLayer.appendChild(el);
  }
}

function getPropSvg(prop) {
  if (prop === "wand") {
    return `<g transform="translate(232, 232) rotate(-28)">
      <rect x="0" y="0" width="68" height="6" rx="3" fill="#5d3b2e"/>
      <circle cx="70" cy="3" r="14" fill="#ffe08a" opacity="0.45"/>
      <circle cx="70" cy="3" r="6" fill="#fff8d6"/>
    </g>`;
  }
  if (prop === "book") {
    return `<g transform="translate(114, 290)">
      <rect x="0" y="0" width="92" height="58" rx="6" fill="#7c4134" stroke="#f0b45c" stroke-width="2.5"/>
      <line x1="46" y1="2" x2="46" y2="56" stroke="#f0b45c" stroke-width="2"/>
      <rect x="8" y="8" width="32" height="42" rx="2" fill="#f4ead5" opacity="0.9"/>
      <rect x="52" y="8" width="32" height="42" rx="2" fill="#f4ead5" opacity="0.9"/>
    </g>`;
  }
  if (prop === "letter") {
    return `<g transform="translate(122, 296) rotate(-4)">
      <rect x="0" y="0" width="76" height="50" rx="4" fill="#f7efe0" stroke="#c8b392" stroke-width="2"/>
      <path d="M0 0 L38 28 L76 0" fill="none" stroke="#c8b392" stroke-width="2"/>
      <circle cx="38" cy="28" r="6" fill="#c74e4e"/>
    </g>`;
  }
  if (prop === "lantern") {
    return `<g transform="translate(222, 270)">
      <circle cx="16" cy="28" r="34" fill="#ffd98a" opacity="0.28"/>
      <rect x="4" y="10" width="24" height="34" rx="5" fill="#ffe08a" stroke="#3b2d22" stroke-width="3"/>
      <rect x="2" y="6" width="28" height="6" rx="2" fill="#3b2d22"/>
      <rect x="2" y="42" width="28" height="6" rx="2" fill="#3b2d22"/>
    </g>`;
  }
  return "";
}

function getEmotionFxSvg(fx) {
  if (fx === "exclaim") return `<g transform="translate(216, 78)"><rect x="0" y="0" width="9" height="28" rx="4.5" fill="#ff9f68"/><circle cx="4.5" cy="36" r="5" fill="#ff9f68"/></g>`;
  if (fx === "sweat") return `<path d="M208 102 Q216 116 208 124 Q200 116 208 102 Z" fill="#9fd9ff"/>`;
  if (fx === "sparkle") return `<path d="M226 86 L230 98 L242 102 L230 106 L226 118 L222 106 L210 102 L222 98 Z" fill="#ffe082"/>`;
  return "";
}

function buildCharacterSvg(profile, mood, isActive, prop) {
  const m = MOODS[mood] || MOODS.curious;
  const glassesSvg = profile.glasses
    ? `<g stroke="#1b1c24" stroke-width="3.2" fill="rgba(255,255,255,0.08)">
        <circle cx="138" cy="138" r="15"/><circle cx="182" cy="138" r="15"/>
        <line x1="153" y1="138" x2="167" y2="138"/>
      </g>`
    : "";

  return `<svg viewBox="0 0 320 400" class="character-svg" role="img" aria-label="${profile.name}">
    <ellipse cx="160" cy="378" rx="76" ry="12" fill="rgba(0,0,0,0.28)" />
    <g class="char-body">
      <path d="M104 128 C98 188 94 218 106 244 L214 244 C226 218 222 188 216 128 Z" fill="${profile.hairDark}" />
      <path d="M98 250 C102 222 128 210 160 210 C192 210 218 222 222 250 L236 372 L84 372 Z" fill="${profile.outfitTop}" />
      <path d="M126 212 Q160 236 194 212 L202 232 Q160 258 118 232 Z" fill="${profile.accent}" />
      <path d="M148 238 L138 286 L158 282 L166 238 Z" fill="${profile.accent}" opacity="0.9" />
      <g class="char-arm-left">
        <path d="M102 246 C80 268 72 308 82 342" stroke="${profile.outfitTop}" stroke-width="26" stroke-linecap="round" fill="none" />
        <circle cx="84" cy="346" r="12" fill="${profile.skin}" />
      </g>
      <g class="char-arm-right">
        <path d="M218 246 C240 268 248 308 238 342" stroke="${profile.outfitTop}" stroke-width="26" stroke-linecap="round" fill="none" />
        <circle cx="236" cy="346" r="12" fill="${profile.skin}" />
      </g>
      ${isActive ? getPropSvg(prop) : ""}
      <rect x="146" y="186" width="28" height="32" rx="10" fill="${profile.skin}" />
      <g class="char-head">
        <circle cx="106" cy="144" r="12" fill="${profile.skin}" />
        <circle cx="214" cy="144" r="12" fill="${profile.skin}" />
        <ellipse cx="160" cy="140" rx="54" ry="60" fill="${profile.skin}" />
        <ellipse cx="128" cy="156" rx="11" ry="6" fill="#ff7b89" opacity="${isActive ? m.blush : 0.14}" />
        <ellipse cx="192" cy="156" rx="11" ry="6" fill="#ff7b89" opacity="${isActive ? m.blush : 0.14}" />
        <g class="char-eyes">
          <ellipse cx="138" cy="138" rx="7.5" ry="${isActive ? m.eyeRy : 8}" fill="#1d2230" />
          <ellipse cx="182" cy="138" rx="7.5" ry="${isActive ? m.eyeRy : 8}" fill="#1d2230" />
          <circle cx="135.5" cy="134.5" r="2.6" fill="#ffffff" />
          <circle cx="179.5" cy="134.5" r="2.6" fill="#ffffff" />
        </g>
        ${glassesSvg}
        <path d="${isActive ? m.browL : "M124 122 Q138 117 150 122"}" stroke="#2d232e" stroke-width="4.5" stroke-linecap="round" fill="none" />
        <path d="${isActive ? m.browR : "M170 122 Q182 117 196 122"}" stroke="#2d232e" stroke-width="4.5" stroke-linecap="round" fill="none" />
        <path d="M160 144 Q157 154 162 156" stroke="rgba(90,55,40,0.35)" stroke-width="2.2" stroke-linecap="round" fill="none" />
        <path d="${isActive ? m.mouth : "M148 171 Q160 175 172 171"}" stroke="#7d3c47" stroke-width="4" stroke-linecap="round" fill="none" />
        <path d="M188 148 Q194 158 188 164 Q182 158 188 148 Z" fill="#89d6ff" opacity="${isActive ? m.tear : 0}" />
        ${isActive ? getEmotionFxSvg(m.fx) : ""}
        <path d="M104 128 C104 82 132 68 160 68 C192 68 218 88 216 130 C205 104 188 94 168 100 C152 84 128 96 116 118 Z" fill="${profile.hairLight}" />
      </g>
    </g>
  </svg>`;
}

function renderCastBar() {
  castBar.innerHTML = "";
  Object.values(currentStory.characters).forEach(profile => {
    const pill = document.createElement("span");
    pill.className = "cast-pill";
    pill.innerHTML = `<span class="cast-swatch" style="background:${profile.accent}"></span>${profile.name}${profile.glasses ? " 👓" : ""}`;
    castBar.appendChild(pill);
  });
}

function renderBookLines() {
  storyTitle.textContent = currentStory.title;
  bookPage.innerHTML = "";
  currentStory.beats.forEach((beat, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "beat-line";
    btn.innerHTML = `${beat.text}<span class="beat-line-tag">${SCENES[beat.scene]?.label || beat.scene} · ${MOODS[beat.mood]?.label || beat.mood} · ${beat.chars.map(k => currentStory.characters[k]?.name || k).join(", ")}</span>`;
    btn.addEventListener("click", () => goToBeat(idx));
    bookPage.appendChild(btn);
  });
}

function renderCastOnStage(beat) {
  const charKeys = beat.chars.slice(0, 3);
  const slotMap = {
    1: ["slot-center"],
    2: ["slot-left", "slot-right"],
    3: ["slot-left", "slot-center", "slot-right"]
  };
  const slots = slotMap[charKeys.length] || ["slot-center"];

  castLayer.innerHTML = "";
  charKeys.forEach((key, idx) => {
    const profile = currentStory.characters[key] || PRESET_CHARACTERS.mina;
    const isActive = key === beat.active;
    const slotEl = document.createElement("div");
    slotEl.className = `character-slot ${slots[idx]} ${isActive ? `is-active action-${beat.action}` : "action-idle"}`;
    slotEl.innerHTML = `
      ${buildCharacterSvg(profile, beat.mood, isActive, beat.prop)}
      <span class="char-nameplate">${profile.name}</span>
    `;
    castLayer.appendChild(slotEl);
  });
}

function goToBeat(index) {
  const total = currentStory.beats.length;
  currentIndex = Math.max(0, Math.min(index, total - 1));
  const beat = currentStory.beats[currentIndex];

  if (beat.scene !== currentSceneKey) {
    currentSceneKey = beat.scene;
    bgLayer.innerHTML = getSceneSvg(beat.scene);
    renderParticles(beat.scene);
  }

  document.documentElement.style.setProperty("--mood-color", (MOODS[beat.mood] || MOODS.curious).color);
  renderCastOnStage(beat);

  hudScene.textContent = SCENES[beat.scene]?.label || "Scene";
  hudChar.textContent = beat.chars.map(k => currentStory.characters[k]?.name || k).join(" & ");
  hudMood.textContent = MOODS[beat.mood]?.label || "Curious";
  hudAction.textContent = beat.actionLabel || "Reacting";
  cinemaSubtitle.textContent = beat.text;
  storyMeta.textContent = `Beat ${currentIndex + 1} of ${total}`;
  progressFill.style.width = `${((currentIndex + 1) / total) * 100}%`;

  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === total - 1;

  bookPage.querySelectorAll(".beat-line").forEach((el, idx) => {
    const active = idx === currentIndex;
    el.classList.toggle("active", active);
    if (active) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
}

function stopAutoRead() {
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
  }
  autoBtn.textContent = "Auto-Read";
}

function toggleAutoRead() {
  if (autoTimer) { stopAutoRead(); return; }
  autoBtn.textContent = "Pause Auto";
  autoTimer = setInterval(() => {
    if (currentIndex < currentStory.beats.length - 1) goToBeat(currentIndex + 1);
    else stopAutoRead();
  }, 3800);
}

function analyzeTextToStory(title, rawText) {
  const characters = extractCharacters(rawText);
  const charKeys = Object.keys(characters);

  const sentences = rawText
    .replace(/\s+/g, " ")
    .match(/[^.!?]+[.!?]*/g)
    ?.map(s => s.trim())
    .filter(s => s.length > 4)
    .slice(0, 180) || [];

  let activeScene = "castle";
  let lastChars = [charKeys[0]];

  const beats = sentences.map(sentence => {
    const s = sentence.toLowerCase();

    if (/hogwarts|castle|great hall|candle|wand|spell|wizard|magic|hall/.test(s)) activeScene = "castle";
    else if (/forest|tree|pine|wood|forbidden/.test(s)) activeScene = "forest";
    else if (/rain|storm|ocean|sea|pier|harbor|boat/.test(s)) activeScene = "harbor";
    else if (/sunset|roof|sky|horizon|morning|dawn/.test(s)) activeScene = "rooftop";
    else if (/cafe|coffee|tea|pub|shop/.test(s)) activeScene = "cafe";
    else if (/library|book|page|shelf|desk|clock/.test(s)) activeScene = "library";
    else if (/night|star|moon|dark|street|midnight/.test(s)) activeScene = "night";

    const mentioned = charKeys.filter(k => {
      // Handle "Mr. and Mrs. Dursley" matching both Mr. Dursley and Mrs. Dursley
      const titleParts = k.match(/^([a-z]+)\.?\s+([a-z]+)$/);
      if (titleParts) {
        const [, title, surname] = titleParts;
        const directRe = new RegExp(`\\b${escapeRegex(title)}\\.?\\s+${escapeRegex(surname)}\\b`, "i");
        const pairRe = new RegExp(`\\b${escapeRegex(title)}\\.?\\s+and\\s+[a-z]+\\.?\\s+${escapeRegex(surname)}\\b`, "i");
        const pairSecondRe = new RegExp(`\\b[a-z]+\\.?\\s+and\\s+${escapeRegex(title)}\\.?\\s+${escapeRegex(surname)}\\b`, "i");
        return directRe.test(sentence) || pairRe.test(sentence) || pairSecondRe.test(sentence);
      }
      return new RegExp(`\\b${escapeRegex(k)}\\b`, "i").test(sentence);
    });
    const chars = mentioned.length > 0 ? mentioned.slice(0, 3) : lastChars;
    lastChars = chars;
    const active = chars[0];

    let mood = "curious", action = "read", actionLabel = "Reacting", prop = "";
    if (/happy|smile|smiled|laugh|joy|warm|relief|grin|cheer/.test(s)) { mood = "happy"; action = "happy"; actionLabel = "Smiling warmly"; }
    else if (/cry|sad|tear|miss|alone|sorry|lost/.test(s)) { mood = "sad"; action = "sad"; actionLabel = "Looking down"; }
    else if (/scared|fear|afraid|dark|cold|shadow|trembl|nervous/.test(s)) { mood = "scared"; action = "scared"; actionLabel = "Shivering softly"; }
    else if (/suddenly|shock|surprise|gasp|whoa|!/.test(s)) { mood = "surprised"; action = "gasp"; actionLabel = "Surprised gasp"; }
    else if (/think|wonder|why|maybe|remember|thought/.test(s)) { mood = "thoughtful"; action = "think"; actionLabel = "Thinking deeply"; }
    else if (/must|will|brave|fight|run|resolve|finally/.test(s)) { mood = "determined"; action = "walk"; actionLabel = "Moving forward"; }

    if (/wand|spell|cast|magic|spark/.test(s)) { action = "cast"; actionLabel = "Casting a spell"; prop = "wand"; }
    else if (/wave|hello|greet/.test(s)) { action = "wave"; actionLabel = "Waving"; }
    else if (/book|read|page/.test(s)) prop = "book";
    else if (/letter|note|message|owl/.test(s)) prop = "letter";
    else if (/lantern|light|lamp|candle/.test(s)) prop = "lantern";

    return { text: sentence, scene: activeScene, chars, active, mood, action, actionLabel, prop };
  });

  if (beats.length === 0) {
    beats.push({
      text: rawText.trim().slice(0, 260) || "No readable sentences found.",
      scene: activeScene,
      chars: [charKeys[0]],
      active: charKeys[0],
      mood: "curious",
      action: "read",
      actionLabel: "Reading",
      prop: "book"
    });
  }

  return { title: title.trim() || "Uploaded Book", characters, beats };
}

function loadStory(storyObj) {
  stopAutoRead();
  currentStory = storyObj;
  currentSceneKey = "";
  renderCastBar();
  renderBookLines();
  goToBeat(0);
}

// Event listeners
storySelect.addEventListener("change", () => loadStory(STORIES[storySelect.value]));

uploadBtn.addEventListener("click", () => {
  fileUploadInput.click();
});

fileUploadInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const title = file.name.replace(/\.[^.]+$/, "");
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  try {
    if (isPdf) {
      if (!window.pdfjsLib) {
        alert("PDF reader library failed to load. Please check your internet connection or use http://localhost:8090.");
        return;
      }
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

      storyMeta.textContent = "Reading PDF…";
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const maxPages = Math.min(pdf.numPages, 20);
      let fullText = "";

      for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
        storyMeta.textContent = `Reading PDF page ${pageNum} of ${maxPages}…`;
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        fullText += content.items.map(item => item.str).join(" ") + " ";
      }

      if (!fullText.trim()) {
        storyMeta.textContent = `Beat ${currentIndex + 1} of ${currentStory.beats.length}`;
        alert("Could not find readable text in this PDF (it may be a scanned image PDF).");
        return;
      }
      loadStory(analyzeTextToStory(title, fullText));
    } else {
      storyMeta.textContent = "Reading text file…";
      const text = await file.text();
      if (!text.trim()) {
        storyMeta.textContent = `Beat ${currentIndex + 1} of ${currentStory.beats.length}`;
        alert("This text file appears to be empty.");
        return;
      }
      loadStory(analyzeTextToStory(title, text));
    }
  } catch (err) {
    storyMeta.textContent = `Beat ${currentIndex + 1} of ${currentStory.beats.length}`;
    alert(`Could not read that file: ${err?.message || "unknown error"}.\n\nTip: Open the app at http://localhost:8090 instead of double-clicking index.html.`);
    console.error(err);
  } finally {
    fileUploadInput.value = "";
  }
});

prevBtn.addEventListener("click", () => { stopAutoRead(); goToBeat(currentIndex - 1); });
nextBtn.addEventListener("click", () => { stopAutoRead(); goToBeat(currentIndex + 1); });
autoBtn.addEventListener("click", toggleAutoRead);

layoutToggleBtn.addEventListener("click", () => {
  const isCinema = workspace.classList.toggle("cinema-mode");
  layoutToggleBtn.setAttribute("aria-pressed", String(isCinema));
  layoutToggleBtn.textContent = isCinema ? "Split View" : "Cinema Mode";
});

fontUpBtn.addEventListener("click", () => {
  fontSizeRem = Math.min(1.5, +(fontSizeRem + 0.08).toFixed(2));
  document.documentElement.style.setProperty("--reader-font-size", `${fontSizeRem}rem`);
});

fontDownBtn.addEventListener("click", () => {
  fontSizeRem = Math.max(0.92, +(fontSizeRem - 0.08).toFixed(2));
  document.documentElement.style.setProperty("--reader-font-size", `${fontSizeRem}rem`);
});

openPasteBtn.addEventListener("click", () => pasteDialog.showModal());
closePasteBtn.addEventListener("click", () => pasteDialog.close());
cancelPasteBtn.addEventListener("click", () => pasteDialog.close());

pasteForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = customText.value.trim();
  if (!raw) return;
  loadStory(analyzeTextToStory(customTitle.value, raw));
  pasteDialog.close();
});

document.addEventListener("keydown", (e) => {
  if (pasteDialog.open) return;
  if (e.key === "ArrowRight") { stopAutoRead(); goToBeat(currentIndex + 1); }
  else if (e.key === "ArrowLeft") { stopAutoRead(); goToBeat(currentIndex - 1); }
  else if (e.key === " ") {
    e.preventDefault();
    stopAutoRead();
    goToBeat(currentIndex + 1);
  }
});

// Init on Midnight at Ravenhill
storySelect.value = "ravenhill";
loadStory(STORIES.ravenhill);
