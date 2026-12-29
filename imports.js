let embeddedModules;
// Read only the XML entries referenced by the EPUB spine. Never render book markup.
async function epubText(file) {
  const data = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(data.buffer);
  const u16 = offset => view.getUint16(offset, true);
  const u32 = offset => view.getUint32(offset, true);
  const decode = bytes => new TextDecoder().decode(bytes);
  let end = data.length - 22;
  while (end >= 0 && u32(end) !== 0x06054b50) end--;
  if (end < 0) throw Error("Invalid EPUB archive");
  const entries = new Map();
  let at = u32(end + 16);
  for (let n = u16(end + 10); n > 0; n--) {
    if (u32(at) !== 0x02014b50) throw Error("Invalid EPUB index");
    const nameLength = u16(at + 28);
    entries.set(decode(data.subarray(at + 46, at + 46 + nameLength)), at);
    at += 46 + nameLength + u16(at + 30) + u16(at + 32);
  }
  let remaining = 64 * 1024 * 1024;
  async function xml(path) {
    const p = entries.get(path);
    if (p === undefined || u16(p + 8) & 1 || ![0,8].includes(u16(p + 10)))
      throw Error("Missing or encrypted EPUB section");
    const header = u32(p + 42);
    const start = header + 30 + u16(header + 26) + u16(header + 28);
    let stream = new Blob([data.subarray(start, start + u32(p + 20))]).stream();
    if (u16(p + 10) === 8) stream = stream.pipeThrough(new DecompressionStream("deflate-raw"));
    const reader = stream.getReader();
    const chunks = [];
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      remaining -= value.length;
      if (remaining < 0) { await reader.cancel(); throw Error("EPUB exceeds 64 MB of expanded text"); }
      chunks.push(value);
    }
    const doc = new DOMParser().parseFromString(await new Blob(chunks).text(), "application/xml");
    if (doc.querySelector("parsererror")) throw Error("Unreadable EPUB XML");
    return doc;
  }
  const path = (await xml("META-INF/container.xml")).querySelector("rootfile").getAttribute("full-path");
  const opf = await xml(path);
  const items = new Map(Array.from(opf.querySelectorAll("manifest item"), el => [el.id, el.getAttribute("href")]));
  const pages = [];
  for (const ref of opf.querySelectorAll("spine itemref")) {
    const href = items.get(ref.getAttribute("idref"));
    if (!href || ref.getAttribute("linear") === "no") continue;
    const url = new URL(href, new URL(path, "https://epub.invalid/"));
    const doc = await xml(decodeURIComponent(url.pathname.slice(1)));
    doc.querySelectorAll("script,style,nav").forEach(el => el.remove());
    doc.querySelectorAll("p,br,h1,h2,h3,li,div").forEach(el => el.after(" "));
    pages.push(doc.querySelector("body")?.textContent || "");
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  return pages.join("\n");
}

async function readSource(source) {
  if (typeof source === "string") return source;
  if (/\.epub$/i.test(source.name)) return epubText(source);
  if (!/\.pdf$/i.test(source.name) && source.type !== "application/pdf") return source.text();
  const [moduleURL, workerURL] = embeddedModules ||= window.embeddedPDF?.() ||
    ["./vendor/pdf.min.mjs",new URL("vendor/pdf.worker.min.mjs", document.baseURI).href];
  const pdfjs = await import(moduleURL);
  pdfjs.GlobalWorkerOptions.workerSrc = workerURL;
  const pdf = await pdfjs.getDocument({data: await source.arrayBuffer(), isEvalSupported:false}).promise;
  const pages = [];
  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      storyMeta.textContent = `Reading PDF · ${i} / ${pdf.numPages}`;
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map(item => item.str).join(" "));
      page.cleanup();
    }
    return pages.join("\n");
  } finally { await pdf.destroy(); }
}

function parseBook(title, text) {
  if (window.stageArt || location.protocol === "file:" || !window.Worker) return analyzeTextToStory(title, text);
  return new Promise((resolve, reject) => {
    const worker = new Worker("worker.js");
    worker.onmessage = e => { worker.terminate(); resolve(e.data); };
    worker.onerror = e => { worker.terminate(); reject(Error(e.message || "Book analysis failed")); };
    worker.postMessage({title, text});
  });
}
