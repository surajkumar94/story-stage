// Painted assets are optional. Rendering never waits for a network request.
const assetUrl = name => window.stageArt?.[name] || "art/" + name + ".webp";
let illustrations = {}, artworkRevision = 0, sceneRevision = 0;
function portraitFor(key) {
  if (prefs.style === "live") return "";
  return illustrations["cast:"+key] || (Object.hasOwn(PRESET_CHARACTERS,key) ? assetUrl(key) : "");
}
function showBackdrop(scene) {
  const revision = ++sceneRevision;
  function swap(image) {
    if (revision !== sceneRevision) return;
    const old = bgLayer.lastElementChild;
    if (image) bgLayer.appendChild(image);
    else bgLayer.insertAdjacentHTML("beforeend", getSceneSvg(scene));
    const next = bgLayer.lastElementChild;
    if (old && !reducedMotion.matches && next.animate) {
      next.animate([{opacity:0},{opacity:1}],{duration:520}).finished
        .then(() => old.remove(), () => old.remove());
    } else old?.remove();
  }
  if (prefs.style === "live" || !window.Image) return swap();
  const image = new Image();
  image.alt = "";
  image.onload = () => swap(image);
  image.onerror = () => swap();
  image.src = illustrations["scene:"+scene] || assetUrl(scene);
}
function repaint() {
  const beat = currentStory.beats[currentIndex];
  showBackdrop(beat.scene);
  renderCastOnStage(beat);
}
async function resetArtwork() {
  const revision = ++artworkRevision;
  illustrations = {};
  if (!db) return;
  try {
    const stored = await storage("get", "art:"+bookId);
    if (revision !== artworkRevision || !stored) return;
    illustrations = stored;
    repaint();
  } catch { notifyReader("Could not restore custom illustrations."); }
}
function prepareStudio() {
  const target = byId("artTarget");
  target.replaceChildren();
  for (const [key,scene] of Object.entries(SCENES)) target.add(new Option(scene.label,"scene:"+key));
  for (const [key,person] of Object.entries(currentStory.characters)) target.add(new Option(person.name,"cast:"+key));
  target.value = "scene:"+currentSceneKey;
  byId("artPrompt").value = "";
  byId("artStatus").textContent = "";
}
async function updateArt(input) {
  const revision = artworkRevision;
  const key = byId("artTarget").value;
  const status = byId("artStatus");
  const controls = ["generateArt","artFile","resetArt","artTarget"].map(byId);
  controls.forEach(control => control.disabled = true);
  try {
    status.textContent = "Preparing artwork…";
    const blob = await input;
    if (revision !== artworkRevision) return;
    if (blob) {
      if (!["image/jpeg","image/png","image/webp"].includes(blob.type) || blob.size > 12000000)
        throw Error("Choose a JPG, PNG or WebP under 12 MB.");
      const bitmap = await createImageBitmap(blob);
      if (revision !== artworkRevision) { bitmap.close(); return; }
      const canvas = document.createElement("canvas");
      const ratio = Math.min(1, (key.startsWith("cast:") ? 540 : 1440)/Math.max(bitmap.width,bitmap.height));
      canvas.width = Math.max(1,Math.round(bitmap.width*ratio));
      canvas.height = Math.max(1,Math.round(bitmap.height*ratio));
      canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      illustrations[key] = canvas.toDataURL("image/webp",.88);
    } else delete illustrations[key];
    prefs.style = "paint";
    applyView();
    persist();
    repaint();
    await storage("put",illustrations,"art:"+bookId).catch(() => {throw Error("Artwork applied for this session only.");});
    status.textContent = "Artwork saved for this book.";
  } catch (error) { status.textContent = error.message; }
  finally { controls.forEach(control => control.disabled = false); }
}
async function generateIllustration() {
  const token = byId("artToken").value.trim(), prompt = byId("artPrompt").value.trim();
  if (!prompt || !token || !isSecureContext || location.protocol === "file:")
    throw Error("Use the private Node server, a description and a server token.");
  const response = await fetch("/api/illustrate",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
    body:JSON.stringify({prompt,portrait:byId("artTarget").value.startsWith("cast:")})});
  if (!response.ok) throw Error(response.status === 401 ? "Invalid server token." : "Local image server unavailable. See README for setup.");
  return response.blob();
}
document.getElementById("artFile").onchange = e => {
  if (e.target.files[0]) updateArt(e.target.files[0]);
  e.target.value = "";
};
document.getElementById("resetArt").onclick = () => updateArt(null);
document.getElementById("generateArt").onclick = () => updateArt(generateIllustration());
document.getElementById("tools").addEventListener("close", () => document.getElementById("artToken").value = "");
document.getElementById("styleChoice").onchange = e => { prefs.style = e.target.value; persist(); repaint(); };
