// Optional private, single-reader sync. Serve behind HTTPS for remote access.
import {createServer} from "node:http";
import {readFileSync, writeFileSync, renameSync, mkdirSync, existsSync} from "node:fs";
import {homedir, networkInterfaces} from "node:os";
import {join, extname} from "node:path";
import {timingSafeEqual} from "node:crypto";
import {pathToFileURL} from "node:url";

const files = new Set("art.js art/arlo.webp art/book.webp art/cafe.webp art/castle.webp art/elena.webp art/forest.webp art/harbor.webp art/library.webp art/mina.webp art/night.webp art/rooftop.webp art/theo.webp index.html app.js parser.js imports.js reader.js worker.js styles.css sw.js manifest.webmanifest icon-192.png icon-512.png vendor/pdf.min.mjs vendor/pdf.worker.min.mjs vendor/PDF-LICENSE".split(" "));
const mime = {".webp":"image/webp", ".html":"text/html", ".js":"text/javascript", ".mjs":"text/javascript", ".css":"text/css", ".png":"image/png", ".webmanifest":"application/manifest+json"};
export function merge(dir,id,data) {
  if (!/^(clockmaker|harbor|ravenhill|book-[a-f0-9-]{1,80})$/.test(id)) throw Error("Invalid ID");
  const {index,marks,updated} = data;
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  if (!valid(index) || !valid(updated) || !Array.isArray(marks) || !marks.every(valid)) throw Error("Invalid progress");
  mkdirSync(dir,{recursive:true,mode:0o700});
  const path = join(dir,id+".json");
  const saved = existsSync(path) && JSON.parse(readFileSync(path,"utf8"));
  if (saved && saved.updated >= updated) return saved;
  const record = {index,marks,updated};
  writeFileSync(path+".tmp", JSON.stringify(record), {mode:0o600});
  renameSync(path+".tmp",path);
  return record;
}
let generating = false;
async function illustrate({prompt,portrait},res,send) {
  if (process.env.STAGE_ART !== "1") return send(503);
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 500) return send(400);
  if (generating) return send(429);
  generating = true;
  try {
    const subject = portrait ? "Centered head and shoulders portrait, dark blue backdrop" : "Wide environment, no people";
    const result = await fetch("http://127.0.0.1:7860/sdapi/v1/txt2img",{
      method:"POST",redirect:"error",signal:AbortSignal.timeout(180000),
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({prompt:subject+", "+prompt+", gouache illustration, amber light, deep indigo shadows",
        negative_prompt:"letters, watermark, text",width:portrait?512:768,height:512,steps:20,batch_size:1})
    });
    if (!result.ok) return send(502);
    const bytes = Buffer.from((await result.json()).images[0],"base64");
    if (bytes.length > 12000000) return send(413);
    res.setHeader("Content-Type",bytes[0]===255?"image/jpeg":"image/png");
    return send(200,bytes);
  } catch {return send(502);}
  finally { generating = false; }
}
export async function handle(req,res) {
  const send = (code,body="") => {res.statusCode = code; res.end(body);};
  try {
    const name = req.url.split("?")[0].slice(1) || "index.html";
    if (files.has(name)) {
      res.setHeader("Content-Type", mime[extname(name)] || "text/plain");
      return send(200,readFileSync(new URL(name,import.meta.url)));
    }
    if ((!name.startsWith("api/progress/") && name !== "api/illustrate") || req.method !== "POST") return send(404);
    res.setHeader("Cache-Control","no-store");
    const secret = process.env.STAGE_TOKEN;
    if (!secret || secret.length < 24) return send(503);
    const auth = Buffer.from(req.headers.authorization || "");
    const expected = Buffer.from("Bearer "+secret);
    if (auth.length !== expected.length || !timingSafeEqual(auth,expected)) return send(401);
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 131072) return send(413);
    }
    if (name === "api/illustrate") return await illustrate(JSON.parse(body),res,send);
    const record = merge(join(homedir(),".storystage"),name.slice(13),JSON.parse(body));
    res.setHeader("Content-Type","application/json");
    send(200,JSON.stringify(record));
  } catch {send(400);}
}
export function phoneHandler(req,res) {
  if (!["GET","HEAD"].includes(req.method) || req.url.startsWith("/api/")) {
    res.writeHead(404);
    return res.end();
  }
  return handle(req,res);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const phone = process.argv.includes("--phone");
  const port = Number(process.env.PORT || 8090);
  const lan = Object.entries(networkInterfaces())
    .filter(([name]) => !/^(utun|tun|docker|bridge|vmnet)/.test(name))
    .flatMap(([,entries])=>entries).find(entry => !entry.internal && entry.family === "IPv4" &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(entry.address));
  if (phone && !lan) {
    console.error("Connect to a private Wi-Fi network before using --phone.");
    process.exitCode = 1;
  } else {
    const host = phone ? lan.address : "127.0.0.1";
    createServer(phone ? phoneHandler : handle)
      .on("error", error => {console.error(error.message); process.exitCode = 1;})
      .listen(port,host,()=>console.log("StoryStage ready at http://"+host+":"+port));
  }
}
