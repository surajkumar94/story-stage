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
  book: { label: "The Reading Room", particles: "dust", count: 12 },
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
    case "book":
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

const pageSize = 60;
let pageStart = -1;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function renderBookLines(start) {
  pageStart = start;
  storyTitle.textContent = currentStory.title;
  const lines = currentStory.beats.slice(start, start + pageSize).map((beat, linesIndex) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "beat-line";
    btn.textContent = beat.text;
    btn.value = String(start + linesIndex);
    return btn;
  });
  bookPage.replaceChildren(...lines);
  function pageLink(label, target, position) {
    const link = document.createElement("button");
    link.type = "button";
    link.className = "btn btn-secondary page-link";
    link.textContent = label;
    link.addEventListener("click", () => {
      stopAutoRead();
      goToBeat(target);
      bookPage.querySelector(".active").focus({ preventScroll: true });
    });
    bookPage.insertAdjacentElement(position, link);
  }
  if (start > 0) pageLink("Previous page", start - 1, "afterbegin");
  if (start + pageSize < currentStory.beats.length) {
    pageLink("Continue reading", start + pageSize, "beforeend");
  }
}

bookPage.addEventListener("click", event => {
  const line = event.target.closest(".beat-line");
  if (!line) return;
  stopAutoRead();
  goToBeat(Number(line.value));
});

function renderCastOnStage(beat) {
  const charKeys = beat.chars.slice(0, 3);
  const slotMap = {
    1: ["slot-center"],
    2: ["slot-left", "slot-right"],
    3: ["slot-left", "slot-center", "slot-right"]
  };
  const slots = slotMap[charKeys.length] || ["slot-center"];

  const previous = new Map(Array.from(castLayer.children, node => [node.dataset.key, node]));
  charKeys.forEach((key, idx) => {
    const profile = currentStory.characters[key] || PRESET_CHARACTERS.mina;
    const isActive = key === beat.active;
    const slotEl = previous.get(key) || document.createElement("div");
    previous.delete(key);
    slotEl.dataset.key = key;
    slotEl.className = `character-slot ${slots[idx]} ${isActive ? `is-active action-${beat.action}` : "action-idle"}`;
    const portrait = portraitFor(key);
    const pose = [beat.mood, isActive, beat.prop, portrait].join(":");
    if (slotEl.dataset.pose === pose) return;
    slotEl.dataset.pose = pose;
    slotEl.innerHTML = `
      ${portrait ? '<img class="portrait" alt="">' : buildCharacterSvg(profile, beat.mood, isActive, beat.prop)}
      <span class="char-nameplate">${profile.name}</span>
    `;
    if (portrait && slotEl.querySelector(".portrait")) slotEl.querySelector(".portrait").src = portrait;
    if (!slotEl.parentNode) castLayer.appendChild(slotEl);
  });
  previous.forEach(node => node.remove());
}

// Only follow user scrolling. A programmatic jump must never select another line.
let trackingScroll = false;
let scrollTimer;
function followReader() {
  trackingScroll = true;
  stopAutoRead();
  stopVoice();
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => trackingScroll = false, 800);
}
bookPage.addEventListener("wheel", followReader, {passive:true});
bookPage.addEventListener("touchmove", followReader, {passive:true});
bookPage.addEventListener("scroll", () => {
  if (!trackingScroll) return;
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    trackingScroll = false;
    const rect = bookPage.getBoundingClientRect();
    const eye = rect.top + rect.height * .35;
    const lines = [...bookPage.querySelectorAll(".beat-line")];
    const atEnd = bookPage.scrollTop + bookPage.clientHeight >= bookPage.scrollHeight - 1;
    const line = atEnd ? lines.at(-1) : lines.find(node => node.getBoundingClientRect().bottom >= eye);
    if (line && Number(line.value) !== currentIndex) goToBeat(Number(line.value), false);
  }, 160);
}, {passive:true});

function goToBeat(index, scroll = true) {
  trackingScroll = false;
  clearTimeout(scrollTimer);
  const total = currentStory.beats.length;
  currentIndex = Math.max(0, Math.min(index, total - 1));
  const beat = currentStory.beats[currentIndex];
  onPosition(beat);

  if (beat.scene !== currentSceneKey) {
    currentSceneKey = beat.scene;
    showBackdrop(beat.scene);
    renderParticles(beat.scene);
  }

  document.documentElement.style.setProperty("--mood-color", (MOODS[beat.mood] || MOODS.curious).color);
  renderCastOnStage(beat);

  hudScene.textContent = SCENES[beat.scene]?.label || "Scene";
  hudChar.textContent = beat.chars.map(k => currentStory.characters[k]?.name || k).join(" & ");
  hudMood.textContent = MOODS[beat.mood]?.label || "Curious";
  hudAction.textContent = beat.actionLabel || "Reacting";
  cinemaSubtitle.textContent = beat.text;
  cinemaSubtitle.scrollTop = 0;
  storyMeta.textContent = `${currentIndex + 1} of ${total} · ${Math.round((currentIndex+1)*100/total)}%`;
  progressFill.style.width = `${((currentIndex + 1) / total) * 100}%`;

  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === total - 1;

  const start = Math.floor(currentIndex / pageSize) * pageSize;
  const changedPage = pageStart !== start;
  if (changedPage) renderBookLines(start);
  const previous = bookPage.querySelector(".active");
  previous?.classList.remove("active");
  previous?.removeAttribute("aria-current");
  const line = bookPage.children[currentIndex - start + Number(start > 0)];
  line.classList.add("active");
  line.setAttribute("aria-current", "true");
  const offset = line.getBoundingClientRect().top - bookPage.getBoundingClientRect().top;
  if (scroll && (changedPage || offset < 0 || offset + line.offsetHeight > bookPage.clientHeight)) {
    bookPage.scrollTo({
      top: bookPage.scrollTop + offset - 12,
      behavior: changedPage || reducedMotion.matches ? "instant" : "smooth"
    });
  }
}

function stopAutoRead() {
  if (autoTimer) {
    clearTimeout(autoTimer);
    autoTimer = null;
  }
  autoBtn.textContent = "Auto-Read";
}

function toggleAutoRead() {
  if (autoTimer) { stopAutoRead(); return; }
  stopVoice();
  autoBtn.textContent = "Pause Auto";
  scheduleNextBeat();
}

function scheduleNextBeat() {
  const words = currentStory.beats[currentIndex].text.split(/\s+/).length;
  autoTimer = setTimeout(() => {
    if (currentIndex < currentStory.beats.length - 1) {
      goToBeat(currentIndex + 1);
      scheduleNextBeat();
    }
    else stopAutoRead();
  }, Math.max(2200, words * 300 + 500));
}

function loadStory(storyObj, id = storySelect.value) {
  bookId = id;
  resetArtwork();
  storySelect.value = id;
  stopAutoRead();
  currentStory = storyObj;
  currentSceneKey = "";
  castLayer.replaceChildren();
  renderCastBar();
  pageStart = -1;
  goToBeat(progress().index || 0);
}

// Event listeners
storySelect.addEventListener("change", () => openBook(storySelect.value));

uploadBtn.addEventListener("click", () => {
  fileUploadInput.click();
});

fileUploadInput.addEventListener("change", async () => {
  const file = fileUploadInput.files[0];
  fileUploadInput.value = "";
  if (file) importBook(file.name.replace(/\.[^.]+$/, ""), file);
});

prevBtn.addEventListener("click", () => { stopAutoRead(); goToBeat(currentIndex - 1); });
nextBtn.addEventListener("click", () => { stopAutoRead(); goToBeat(currentIndex + 1); });
autoBtn.addEventListener("click", toggleAutoRead);

layoutToggleBtn.addEventListener("click", () => {
  const isCinema = workspace.classList.toggle("cinema-mode");
  if (!isCinema) goToBeat(currentIndex);
  layoutToggleBtn.setAttribute("aria-pressed", String(isCinema));
  layoutToggleBtn.textContent = isCinema ? "Split view" : "Cinema";
});

fontUpBtn.addEventListener("click", () => {
  fontSizeRem = Math.min(1.5, +(fontSizeRem + 0.08).toFixed(2));
  saveFont();
});

fontDownBtn.addEventListener("click", () => {
  fontSizeRem = Math.max(0.92, +(fontSizeRem - 0.08).toFixed(2));
  saveFont();
});

openPasteBtn.addEventListener("click", () => pasteDialog.showModal());
closePasteBtn.addEventListener("click", () => pasteDialog.close());
cancelPasteBtn.addEventListener("click", () => pasteDialog.close());

pasteForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = customText.value.trim();
  if (!raw) return;
  importBook(customTitle.value, raw);
  pasteDialog.close();
});

document.addEventListener("keydown", (e) => {
  if (loading || !currentStory || document.querySelector("dialog[open]") || e.target.matches("select, input, textarea") || (e.key === " " && e.target.matches("button"))) return;
  if (e.key === "ArrowRight") { stopAutoRead(); goToBeat(currentIndex + 1); }
  else if (e.key === "ArrowLeft") { stopAutoRead(); goToBeat(currentIndex - 1); }
  else if (e.key === " ") {
    e.preventDefault();
    stopAutoRead();
    goToBeat(currentIndex + 1);
  }
});
