import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, mkdtempSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import vm from "node:vm";
import {merge,handle,phoneHandler} from "./server.mjs";

const read = path => readFileSync(new URL(path,import.meta.url),"utf8");
const parser = vm.runInNewContext(read("parser.js")+"\nanalyzeTextToStory");
test("titles, short sentences, Unicode and stable characters", () => {
  const story = parser("Test","Dr. Nora smiled. No! Nora ran. Nora smiled. नमस्ते। ठीक है।");
  assert.equal(story.beats.length,6);
  assert.equal(story.beats[0].text,"Dr. Nora smiled.");
  assert.equal(story.beats[0].mood,"happy");
  assert.equal(story.beats.at(-1).text,"ठीक है।");
  assert.deepEqual(story.characters,parser("Test",story.beats.map(b=>b.text).join(" ")).characters);
});
test("reader restores marks and position across 60-line page boundaries", async () => {
  function node() {
    return {dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},
      closest(){return {};},previousElementSibling:{},options:[],children:[],addEventListener(){},setAttribute(){},scrollTo(){},remove(){},close(){},
      insertAdjacentElement(where,n){this.children[where==="afterbegin"?"unshift":"push"](n);},
      appendChild(n){this.children.push(n);n.parentNode=this;},insertAdjacentHTML(){},
      replaceChildren(...items){this.children=items;}, querySelector(){return null;},
      getBoundingClientRect(){return {top:0};}};
  }
  const ids = new Map([...read("index.html").matchAll(/id="([^"]+)"/g)].map(m=>[m[1],node()]));
  const document={body:node(),documentElement:node(),getElementById(id){assert(ids.has(id),id);return ids.get(id);},createElement:node,addEventListener(){}};
  const ctx = vm.createContext({document,window:{matchMedia:()=>({matches:true})},navigator:{},localStorage:{getItem(){},setItem(){}},setTimeout(){},clearTimeout(){},assert});
  const files = ["parser.js","app.js","imports.js","art.js","reader.js"];
  for(const file of files) await vm.runInContext(read(file),ctx);
  const standalone = read("StoryStage.html");
  assert.doesNotMatch(standalone, /<script src=|<link rel="stylesheet"/);
  const inline = [...standalone.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(inline.length,6);
  const standaloneNodes = new Map([...ids.keys()].map(id=>[id,node()]));
  const portable = vm.createContext({document:{...document,getElementById:id=>standaloneNodes.get(id)},window:{matchMedia:()=>({matches:true})},navigator:{},localStorage:{getItem(){},setItem(){}},setTimeout(){},clearTimeout(){},assert});
  for (const [,script] of inline) await vm.runInContext(script,portable);
  assert.equal(vm.runInContext("bookId",portable),"ravenhill");
  assert.equal(Object.keys(portable.window.stageArt).length,12);
  vm.runInContext(`
    const longStory = analyzeTextToStory("Long","No! Mina walked into the forest. ".repeat(300));
    loadStory(longStory,"long");
    assert.equal(currentStory.beats.length,600);
    for(const i of [0,59,60,599,120,119]){
      goToBeat(i);
      assert.equal(bookPage.children.filter(x=>x.className==="beat-line").length,60);
      assert.equal(bookPage.children[i%60+Number(i>=60)].textContent,currentStory.beats[i].text);
    }
    byId("mark").onclick();
    loadStory(STORIES.harbor,"harbor");
    loadStory(longStory,"long");
    assert.equal(currentIndex,119);
    assert.equal(progress().marks[0],119);
    showTools();
    assert.equal(byId("recap").textContent,longStory.beats.slice(116,119).map(b=>b.text).join(" "));
  `,ctx);
});
test("sync chooses newest complete record and discards unrelated fields",()=>{
  const dir=mkdtempSync(join(tmpdir(),"stage-"));
  try {
    const data={index:5,marks:[2],updated:20};
    assert.deepEqual(merge(dir,"harbor",{...data,text:"private book"}),data);
    assert.deepEqual(merge(dir,"harbor",{...data,index:1,updated:19}),data);
    assert.throws(()=>merge(dir,"../other",data));
    assert.throws(()=>merge(dir,"harbor",{...data,marks:[-1]}));
  } finally {rmSync(dir,{recursive:true,force:true});}
});
test("private server serves all offline assets and rejects unauthenticated sync",async()=>{
  const paths=vm.runInNewContext(read("sw.js")+"\nassets",{self:{addEventListener(){}}});
  for(const path of paths) {
    const res={setHeader(){},end(){}};
    await handle({url:new URL(path,"https://example.org/").pathname,method:"GET"},res);
    assert.equal(res.statusCode,200,path);
  }
  const res={setHeader(){},end(){}};
  await handle({url:"/api/progress/harbor",headers:{},method:"POST"},res);
  assert([401,503].includes(res.statusCode));
});
test("phone server keeps private APIs and non-public files inaccessible",async()=>{
  for(const [url,method,expected] of [["/","GET",200],["/server.mjs","GET",404],["/api/progress/harbor","POST",404],["/api/illustrate","POST",404],["/art/castle.webp","GET",200]]){
    const res={setHeader(){},writeHead(status){this.statusCode=status;},end(){}};
    await phoneHandler({url,method},res);
    assert.equal(res.statusCode,expected,url);
  }
});
test("setting detection ignores partial matches and keeps context",()=>{
  const story=parser("A tale","She took a train. They reached the forest. A teaching moment. The harbor was bright.");
  assert.equal(story.beats.map(b=>b.scene).join(","),"book,forest,forest,harbor");
});
test("illustration endpoint uses explicit prompt and loopback only",async()=>{
  const before = [process.env.STAGE_TOKEN, process.env.STAGE_ART, global.fetch];
  try {
    process.env.STAGE_TOKEN="a".repeat(32);
    process.env.STAGE_ART="1";
    let request;
    global.fetch = async (url,options) => {
      request={url,body:JSON.parse(options.body)};
      return {ok:true,json:async()=>({images:[Buffer.from("example").toString("base64")]})};
    };
    const req={url:"/api/illustrate",method:"POST",headers:{authorization:"Bearer "+process.env.STAGE_TOKEN},
      async *[Symbol.asyncIterator](){yield JSON.stringify({prompt:"Blue lake",book:"secret",portrait:false});}};
    const res={setHeader(){},end(){}};
    await handle(req,res);
    assert.equal(res.statusCode,200);
    assert.equal(request.url,"http://127.0.0.1:7860/sdapi/v1/txt2img");
    assert.match(request.body.prompt,/Blue lake/);
    assert.doesNotMatch(JSON.stringify(request),/secret/);
  } finally {
    for (const [i,k] of ["STAGE_TOKEN","STAGE_ART"].entries()) {
      if (before[i] === undefined) delete process.env[k]; else process.env[k]=before[i];
    }
    global.fetch=before[2];
  }
});
