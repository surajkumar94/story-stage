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

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

function buildCharacterProfile(name, fullText) {
  const key = name.toLowerCase();
  if (Object.hasOwn(PRESET_CHARACTERS, key)) return PRESET_CHARACTERS[key];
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

function analyzeTextToStory(title, rawText) {
  const characters = extractCharacters(rawText);
  const charKeys = Object.keys(characters);

  const sentences = rawText.trim().replace(/\s+/g, " ")
    .split(/(?<!\bMr\.)(?<!\bMrs\.)(?<!\bMs\.)(?<!\bDr\.)(?<!\bProf\.)(?<=[.!?।]["”’]?|[。！？])\s+/u);
  const matchers = charKeys.map(k => {
    const parts = k.match(/^([a-z]+)\.?\s+([a-z]+)$/);
    if (!parts) return new RegExp(`\\b${escapeRegex(k)}\\b`, "i");
    const [, prefix, name] = parts;
    return new RegExp(`\\b${prefix}\\.?\\s+(?:and\\s+[a-z]+\\.?\\s+)?${name}\\b`, "i");
  });

  const settings = [
    ["library", /\b(library|bookshelves|bookshelf|desk|clockmaker)\b/i],
    ["cafe", /\b(caf[eé]|coffee|tea|pub|shop|bakery|restaurant)(?!\w)/i],
    ["castle", /\b(castle|great hall|palace|dungeon|fortress|hall)\b/i],
    ["forest", /\b(forest|trees?|pines?|woods?|woodland|clearing|jungle)\b/i],
    ["harbor", /\b(ocean|sea|pier|harbou?r|boats?|ship|coast|shore)\b/i],
    ["rooftop", /\b(sunset|rooftop|roof|horizon|dawn)\b/i],
    ["night", /\b(street|midnight|night|stars?|moon|alley)\b/i]
  ];
  let activeScene = "book";
  let lastChars = [charKeys[0]];

  const beats = sentences.map(sentence => {
    const s = sentence.toLowerCase();

    activeScene = settings.find(([,pattern]) => pattern.test(sentence))?.[0] || activeScene;

    const mentioned = charKeys.filter((_, i) => matchers[i].test(sentence));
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
      text: rawText.trim() || "No readable sentences found.",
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

