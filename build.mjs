// Node only. Produce a portable reader with embedded WebP and PDF.js assets.
import {readFileSync as read, writeFileSync as write, readdirSync} from "node:fs";
import {Script} from "node:vm";
const text = file => read(file,"utf8");
const encode = file => read(file).toString("base64");
const art = Object.fromEntries(readdirSync("art").filter(f=>f.endsWith(".webp"))
  .map(file=>[file.slice(0,-5),"data:image/webp;base64,"+encode("art/"+file)]));
const pdf = ["pdf.min.mjs","pdf.worker.min.mjs"].map(name=>encode("vendor/"+name));
const setup = `window.stageArt=${JSON.stringify(art)};
window.embeddedPDF=()=>${JSON.stringify(pdf)}.map(data=>URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:"text/javascript"}))); `;
let html = text("index.html")
  .replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g,"")
  .replace("icon-192.png","data:image/png;base64,"+encode("icon-192.png"))
  .replace('<link rel="stylesheet" href="styles.css" />',()=>"<style>"+text("styles.css")+"</style>")
  .replace('<script src="parser.js">',()=>"<script>"+setup+'</script><script src="parser.js">')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
    const script=text(file);
    new Script(script,{filename:file});
    return "<script>"+script.replace(/<\/script/gi,"<\\/script")+"</script>";
  });
write("StoryStage.html",html);
