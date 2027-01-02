// JavaScript | safari.test.js | Node 20+ | Dot Ads WebExtension
"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const vm=require("node:vm"), fs=require("node:fs"), path=require("node:path");
const dir=path.resolve(__dirname,"../Safari"), read=name=>fs.readFileSync(path.join(dir,name),"utf8");
const meta=JSON.parse(read("manifest.json")),src=read("content.js"),store=read("storage.js");
function environment(options={}){
  const data={...options};
  const db={
    async get(k){return k===null?{...data}:k in data?{[k]:data[k]}:{}},
    async set(k){Object.assign(data,k)},
    async remove(k){delete data[k]}
  };
  const ctx=vm.createContext({location:{protocol:"https:",href:"https://reader.example/article"},URL,
    browser:{storage:{local:db}}});
  vm.runInContext(store,ctx);
  return {data,ctx,db,settings:ctx.dotAdsVNPreferences};
}
test("manifest limits site access to HTTP(S) pages, loading the app in an isolated content script",()=>{
  assert.deepEqual(meta.permissions,["storage"]);assert.equal(meta.manifest_version,3);
  assert.deepEqual(meta.host_permissions,["https://*/*","http://*/*"]);
  const [script]=meta.content_scripts;
  assert.deepEqual(script.matches,meta.host_permissions);assert.deepEqual(script.js,["storage.js","content.js"]);
  assert.equal(script.run_at,"document_start");assert(script.all_frames);assert(!script.world||script.world==="ISOLATED");
  for(const f of [...script.js,meta.action.default_popup,...Object.values(meta.icons),...Object.values(meta.action.default_icon)]){
    assert(fs.statSync(path.join(dir,f)).size>0);
  }
  for(const [size,name] of Object.entries(meta.icons)){
    const icon=fs.readFileSync(path.join(dir,name));assert.equal(icon.readUInt32BE(16),+size);assert.equal(icon.readUInt32BE(20),+size);
  }
  for (const src of script.js) new vm.Script(read(src));
});
test("extension avoids page-context rewrites, external fonts, synthetic video actions and JinSB calls",()=>{
  assert.doesNotMatch(src,/pageShield|injectShield|GM_xmlhttpRequest|unsafeWindow|fonts\.googleapis|qcMark\(|synthClick|document\.createElement\(['"]script|\beval\(|\bcls\(/);
  assert.match(src,/function initUI\(/);assert.match(src,/initPicker/);assert.match(src,/gdar-host/);
  assert.match(src,/Copyright \(c\) 2026 traanbinh02/);
});
test("storage preserves per-site rules and cannot remove the extension-wide switch",async()=>{
  const {settings:{GM},data}=environment({dotadsEnabled:true});
  const rules=JSON.stringify({sel:[".quang-cao"],txt:["Lời mời"],lnk:[]});
  assert.equal(await GM.getValue("global","none"),"none");
  await GM.setValue("site:reader",rules);assert.equal(await GM.getValue("site:reader"),rules);
  await GM.setValue("dotadsEnabled",false);assert.equal(data.dotadsEnabled,true);
  assert.deepEqual(Array.from(await GM.listValues()).sort(),["dotadsEnabled","site:reader"]);
  await GM.deleteValue("site:reader");assert.equal(await GM.getValue("site:reader",null),null);
});
test("disabled, denied storage and non-web URLs never reach the page",async()=>{
  for(const mode of ["off","no storage","file"]){
    const {ctx,db}=environment({dotadsEnabled:mode!=="off"});
    if(mode==="no storage")db.get=async()=>{throw Error("unavailable")};
    if(mode==="file")ctx.location.protocol="file:";
    await vm.runInContext(src,ctx,{timeout:1000});
  }
});
test("the permitted HTML document starts filtering and waits for a root at document-start",async()=>{
  const {ctx}=environment();
  const win={};win.self=win;win.top=win;
  let observed=false;
  ctx.EventTarget=EventTarget;
  ctx.MutationObserver=class {observe(doc,opt){observed=doc===ctx.document&&opt.childList===true}};
  ctx.setInterval=()=>0;
  ctx.document={defaultView:win,contentType:"text/html",documentElement:null};
  const pending=vm.runInContext(src,ctx,{timeout:1000});let error;
  pending.catch(e=>{error=e});await new Promise(r=>setImmediate(r));
  if(error)throw error;
  assert.equal(win.__gdarLoaded,true);assert(observed);
});
test("filter rejects ad URLs while keeping page images and site-specific exception rules intact",()=>{
  const {ctx}=environment();const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+1));
  const funcs=part("  function adSuspect(","  function appSchemeOf(")+part("  function qcKeys(","  const invQ = new Set()");
  vm.runInContext("const set={on:true}; const lastRules={qc:['reader.example/promoted/']};"+funcs,ctx);
  assert.equal(ctx.adSuspect("ads.doubleclick.net","/","",null,false),true);
  assert.equal(ctx.adSuspect("reader.example","/images/logo.png","",null,false),false);
  assert.equal(ctx.qcHit("/promoted/x"),true);assert.equal(ctx.qcHit("/images/logo.png"),false);
});
test("popup saves the global switch across reloads and recovers when storage is denied",async()=>{
  const {ctx,data,db}=environment();const toggle={},note={};let click;
  toggle.addEventListener=(event,fn)=>{assert.equal(event,"change");click=fn};
  ctx.document={getElementById:id=>id==="enable"?toggle:note};
  vm.runInContext(read("popup.js"),ctx);await new Promise(r=>setImmediate(r));
  assert(toggle.checked);toggle.checked=false;await click();assert.equal(data.dotadsEnabled,false);
  await vm.runInContext(src,ctx,{timeout:1000});
  db.set=async()=>{throw Error("denied")};toggle.checked=true;await click();
  assert.equal(toggle.checked,false);assert.match(note.textContent,/Chưa lưu/);
});
