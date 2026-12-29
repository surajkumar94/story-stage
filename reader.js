const byId = id => document.getElementById(id);
const toolsDialog = byId("tools");
let bookId, noticeTimer, db, loading = false;
function notifyReader(message) {
  byId("notice").textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => byId("notice").textContent = "", 5000);
}

let prefs = {};
try { prefs = JSON.parse(localStorage.getItem("stage.v1")) || {}; } catch {}
prefs.books ||= {};
function persist() {
  try { localStorage.setItem("stage.v1", JSON.stringify(prefs)); }
  catch { notifyReader("Storage unavailable. Progress is temporary."); }
}
function progress() {
  return prefs.books[bookId] ||= {index:0, marks:[], updated:0};
}
function saveFont() {
  document.documentElement.style.setProperty("--reader-font-size", fontSizeRem + "rem");
  prefs.font = fontSizeRem;
  persist();
}
function shelf() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("StoryStage", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("books");
    req.onblocked = () => reject(Error("Storage blocked"));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function storage(method, ...args) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("books", method === "get" ? "readonly" : "readwrite");
    const request = tx.objectStore("books")[method](...args);
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}
const sessionBooks = new Map();
function addOption(id, title) {
  if (![...storySelect.options].some(option => option.value === id))
    storySelect.add(new Option(title, id));
}
function busy(value) {
  loading = value;
  for (const el of [uploadBtn, openPasteBtn, storySelect, byId("toolsBtn"), autoBtn, layoutToggleBtn]) el.disabled = value;
  byId("quickMark").disabled = byId("seek").disabled = value;
  if (value) { stopAutoRead(); stopVoice(); prevBtn.disabled = nextBtn.disabled = true; }
  else if (currentStory) { prevBtn.disabled = currentIndex === 0; nextBtn.disabled = currentIndex === currentStory.beats.length-1; }
}
async function openBook(id) {
  busy(true);
  try {
    const story = STORIES[id] || sessionBooks.get(id) || (db && await storage("get", id));
    if (!story) throw Error("Missing book");
    loadStory(story, id);
  } catch {
    notifyReader("Could not reopen that book. Import it again.");
    if (!bookId) loadStory(STORIES.ravenhill, "ravenhill");
    storySelect.value = bookId;
  } finally { busy(false); }
}
async function importBook(title, source) {
  if (loading) return;
  busy(true);
  try {
    storyMeta.textContent = "Opening book…";
    const text = await readSource(source);
    if (!text.trim()) throw Error("No readable text found. Scanned PDFs need OCR.");
    storyMeta.textContent = "Finding characters and scenes…";
    const story = await parseBook(title, text);
    const bytes = new TextEncoder().encode(title + "\n" + text);
    const digest = crypto.subtle && await crypto.subtle.digest("SHA-256", bytes);
    const id = "book-" + (digest ? Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,"0")).join("") : hashString(text) + "-" + text.length);
    addOption(id, story.title);
    try {
      await storage("put", story, id);
      prefs.books[id] ||= {index:0, marks:[], updated:0};
      prefs.books[id].title = story.title;
    } catch {
      sessionBooks.set(id, story);
      notifyReader("Book available only until you close this tab.");
    }
    loadStory(story, id);
  } catch (error) {
    storyMeta.textContent = `Beat ${currentIndex+1} of ${currentStory.beats.length}`;
    notifyReader(error.message);
  } finally { busy(false); }
}
byId("removeBook").onclick = async () => {
  if (!bookId.startsWith("book-") || !confirm("Delete this local book and its bookmarks?")) return;
  const id = bookId;
  toolsDialog.close();
  busy(true);
  try {
    if (db) { await storage("delete", "art:"+id); await storage("delete", id); }
    sessionBooks.delete(id);
    delete prefs.books[id];
    storySelect.selectedOptions[0].remove();
    loadStory(STORIES.ravenhill, "ravenhill");
  } catch { notifyReader("Unable to delete book."); }
  finally { busy(false); }
};

function onPosition(beat) {
  const record = progress();
  if (record.index !== currentIndex) {
    record.index = currentIndex;
    record.updated = Date.now();
  }
  byId("seek").max = currentStory.beats.length - 1;
  byId("seek").value = currentIndex;
  byId("quickMark").setAttribute("aria-pressed", String(record.marks.includes(currentIndex)));
  prefs.last = bookId;
  persist();
  if (narrating) speak(beat.text);
  tuneAtmosphere(beat.scene);
}
function showTools() {
  const record = progress();
  record.marks = record.marks.filter(i => i < currentStory.beats.length);
  byId("bookInfo").textContent = currentStory.title + " · " + Math.round((currentIndex+1)*100/currentStory.beats.length) + "%";
  byId("removeBook").hidden = !bookId.startsWith("book-");
  byId("mark").textContent = record.marks.includes(currentIndex) ? "Unmark" : "Bookmark";
  byId("marks").replaceChildren(...record.marks.map(index => {
    const btn = document.createElement("button");
    btn.className = "bookmark";
    btn.textContent = (index+1) + " · " + currentStory.beats[index].text.slice(0,95);
    btn.onclick = () => { toolsDialog.close(); goToBeat(index); };
    return btn;
  }));
  if (!record.marks.length) byId("marks").textContent = "No bookmarks yet.";
  byId("recap").textContent = currentStory.beats.slice(Math.max(0,currentIndex-3), currentIndex)
    .map(beat => beat.text).join(" ") || "You’re at the beginning.";
}
byId("toolsBtn").onclick = () => {
  stopAutoRead();
  showTools();
  prepareStudio();
  byId("aiStatus").textContent = byId("syncStatus").textContent = "";
  toolsDialog.showModal();
};
byId("mark").onclick = () => {
  const record = progress();
  record.marks = record.marks.includes(currentIndex) ? record.marks.filter(i => i !== currentIndex)
    : [...record.marks,currentIndex].sort((a,b) => a-b);
  record.updated = Date.now();
  byId("quickMark").setAttribute("aria-pressed", String(record.marks.includes(currentIndex)));
  persist();
  showTools();
};
function applyView() {
  byId("styleChoice").value = prefs.style || "paint";
  document.body.dataset.theme = prefs.theme || "night";
  byId("theme").value = document.body.dataset.theme;
  workspace.classList.toggle("focus", !!prefs.focus);
  byId("focusMode").textContent = prefs.focus ? "Show scene" : "Text only";
}
byId("theme").onchange = e => { prefs.theme = e.target.value; applyView(); persist(); };
byId("focusMode").onclick = () => {
  if (workspace.classList.contains("cinema-mode")) layoutToggleBtn.click();
  prefs.focus = !prefs.focus;
  applyView();
  persist();
  toolsDialog.close();
  goToBeat(currentIndex);
};

let narrating = false, utterance;
function stopVoice() {
  narrating = false;
  if (utterance) {
    utterance.onend = utterance.onerror = null;
    speechSynthesis.cancel();
    utterance = null;
  }
  byId("voice").textContent = "Narrate";
}
function speak(text) {
  stopVoice();
  narrating = true;
  byId("voice").textContent = "Stop voice";
  const line = utterance = new SpeechSynthesisUtterance(text);
  line.onend = () => {
    if (line !== utterance) return;
    if (currentIndex + 1 < currentStory.beats.length) goToBeat(currentIndex+1);
    else stopVoice();
  };
  line.onerror = () => { stopVoice(); notifyReader("Narration unavailable."); };
  speechSynthesis.speak(line);
}
byId("voice").disabled = !("speechSynthesis" in window);
byId("voice").onclick = () => {
  if (narrating) stopVoice();
  else { toolsDialog.close(); speak(currentStory.beats[currentIndex].text); }
};

let context, gain, filter, ambience = false;
function tuneAtmosphere(scene) {
  if (filter) filter.frequency.setTargetAtTime(({harbor:1600,forest:850,night:450})[scene] || 300, context.currentTime, .6);
}
byId("volume").oninput = e => {
  prefs.volume = Number(e.target.value);
  persist();
  if (ambience) gain.gain.setTargetAtTime(prefs.volume / 500,context.currentTime,.06);
};
byId("ambient").disabled = !window.AudioContext;
byId("ambient").onclick = async () => {
  if (!context) {
    context = new AudioContext();
    const buffer = context.createBuffer(1,context.sampleRate*5,context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i=0; i<channel.length; i++) channel[i] = Math.random()*2-1;
    const wind = context.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;
    filter = context.createBiquadFilter();
    gain = context.createGain();
    gain.gain.value = 0;
    wind.connect(filter).connect(gain).connect(context.destination);
    wind.start();
  }
  await context.resume();
  ambience = !ambience;
  tuneAtmosphere(currentStory.beats[currentIndex].scene);
  gain.gain.setTargetAtTime(ambience ? byId("volume").value/500 : 0,context.currentTime,.1);
  byId("ambient").textContent = ambience ? "Mute wind" : "Atmosphere";
};

byId("interpret").onclick = async function () {
  const status = byId("aiStatus");
  const story = currentStory, index = currentIndex;
  const beat = story.beats[index];
  this.disabled = true;
  let model;
  try {
    if (!window.LanguageModel || await LanguageModel.availability() === "unavailable")
      throw Error("No local model available in this browser. Using built-in scene rules.");
    status.textContent = "Preparing local model…";
    model = await LanguageModel.create();
    const passage = story.beats.slice(Math.max(0,index-2),index+1).map(b => b.text).join(" ").slice(-3000);
    const response = await model.prompt(`Choose the setting, mood and speaker for the final sentence. Return only JSON {"scene":"...", "mood":"...", "active":"..."}. Allowed scenes: ${Object.keys(SCENES)}. Moods: ${Object.keys(MOODS)}. Speakers: ${beat.chars}. Passage: ${passage}`);
    const result = JSON.parse(response.match(/\{[^{}]+\}/)?.[0] || "null");
    if (!result || !Object.hasOwn(SCENES,result.scene) || !Object.hasOwn(MOODS,result.mood))
      throw Error("No matching scene. Keeping the existing illustration.");
    if (story !== currentStory || currentIndex !== index) return;
    beat.scene = result.scene;
    beat.mood = result.mood;
    if (beat.chars.includes(result.active)) beat.active = result.active;
    goToBeat(index);
    status.textContent = "Updated this passage for the current session.";
  } catch (error) { status.textContent = error.message; }
  finally { model?.destroy(); this.disabled = false; }
};

byId("sync").onclick = async function () {
  const status = byId("syncStatus");
  const id = bookId;
  const token = byId("token").value.trim();
  if (!token || !isSecureContext) {
    status.textContent = "Use HTTPS or localhost and enter your server token.";
    return;
  }
  this.disabled = true;
  const local = progress();
  const snapshot = local.updated;
  try {
    const response = await fetch("/api/progress/" + id, {
      method:"POST", headers:{"Authorization":"Bearer " + token,"Content-Type":"application/json"},
      body:JSON.stringify({index:local.index, marks:local.marks, updated:snapshot})
    });
    if (!response.ok) throw Error("Check server and token.");
    const remote = await response.json();
    const valid = i => Number.isSafeInteger(i) && i >= 0 && i < currentStory.beats.length;
    if (id !== bookId || local.updated !== snapshot) throw Error("Position changed. Sync again.");
    if (!valid(remote.index) || !Array.isArray(remote.marks) || !remote.marks.every(valid) ||
      !Number.isSafeInteger(remote.updated)) throw Error("Invalid progress data.");
    Object.assign(local, {index:remote.index, marks:remote.marks, updated:remote.updated});
    goToBeat(local.index);
    showTools();
    status.textContent = "Progress synced.";
  } catch (error) { status.textContent = "Sync unavailable. " + error.message; }
  finally { this.disabled = false; }
};
toolsDialog.addEventListener("close", () => byId("token").value = "");
async function startReader() {
  busy(true);
  if (window.stageArt || !window.isSecureContext || location.protocol === "file:") {
    byId("sync").closest("details").hidden = true;
    for (const name of ["artToken","artPrompt","generateArt"]) byId(name).hidden = true;
    byId("artTarget").previousElementSibling.textContent = "Choose a local image for this scene or character.";
  }
  applyView();
  byId("volume").value = prefs.volume ?? 22;
  fontSizeRem = prefs.font || 1.1;
  saveFont();
  try {
    db = await shelf();
    for (const [id, meta] of Object.entries(prefs.books)) if (meta.title) addOption(id,meta.title);
  } catch { notifyReader("Local library unavailable. Books will stay in this tab."); }
  await openBook(prefs.last || "ravenhill");
  if (window.isSecureContext && !window.stageArt && "serviceWorker" in navigator && location.protocol !== "file:")
    navigator.serviceWorker.register("./sw.js").catch(() => notifyReader("Offline caching unavailable."));
}
byId("quickMark").onclick = () => {
  byId("mark").onclick();
  notifyReader(progress().marks.includes(currentIndex) ? "Bookmark saved" : "Bookmark removed");
};
byId("seek").oninput = e => {
  stopAutoRead();
  stopVoice();
  goToBeat(Number(e.target.value));
};
startReader();
