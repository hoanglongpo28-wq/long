// JavaScript | test.js | Node 18+ | JinSB SpringBoard UI simulation
"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const repo=require("./repo.json");
let uid=0;
function native(props={}) {
  const id=++uid;
  const o={hash:()=>id,"isEqual:":v=>v===o,...props};
  o.respondsToSelector_=s=>typeof o[s]==="function";
  o.call=(s,...args)=>{assert(o.respondsToSelector_(s));return o[s](...args);};
  return o;
}
function view(props={}) {
  const animations=new Map();
  const layer=native({"addAnimation:forKey:":(a,k)=>animations.set(k,a),
    "removeAnimationForKey:":k=>animations.delete(k),"animationForKey:":k=>animations.get(k)});
  const v=native({hidden:false,opacity:1,isHidden:()=>v.hidden,"setHidden:":b=>v.hidden=b,
    alpha:()=>v.opacity,"setAlpha:":a=>v.opacity=a,animations,layer:()=>layer,
    bounds:()=>[0,0,60,60],...props});
  return v;
}
function run(index,groups,settings={}) {
  const pkg=repo.packages[index],s={prefs:{...Object.fromEntries(pkg.prefs.filter(r=>r.key).map(r=>[r.key,r.default])),...settings},
    logs:[],groups,late:[],now:60000};
  const types={
    NSProcessInfo:native({processInfo:()=>native({isLowPowerModeEnabled:()=>!!s.low})}),
    UIAccessibility:native({isReduceMotionEnabled:()=>!!s.reduced}),
    CABasicAnimation:native({"animationWithKeyPath:":path=>{
      const a=native({path,"setFromValue:":v=>a.from=v,"setToValue:":v=>a.to=v,
        "setDuration:":v=>a.duration=v,"setAutoreverses:":v=>a.reverses=v,"setRepeatCount:":v=>a.n=v});
      return a;
    }})
  };
  vm.runInNewContext(pkg.script,{
    Date:class extends Date {static now(){return s.now}},cls:k=>types[k]|| (groups[k]?native():null),
    pref:k=>s.prefs[k],views:k=>groups[k] || [],log:t=>s.logs.push(t),
    onPrefs:f=>s.notify=f,onSwitch:f=>s.power=f,
    every:(period,fn)=>{assert(period>=1&&period<=10);s.tick=()=>{s.now+=1000*period;fn();};},
    whenGone:(...args)=>s.late.push(args)
  });
  s.set=p=>{Object.assign(s.prefs,p);s.notify();};
  assert.deepEqual(s.logs,[]);
  return s;
}
test("the inline feed contains only the validated independent scripts",()=>{
  const dirs=fs.readdirSync(__dirname+"/tweaks").sort();
  assert.equal(dirs.length,30);assert.equal(repo.packages.length,dirs.length);
  assert.equal(new Set(repo.packages.map(p=>p.id)).size,dirs.length);
  for(const [i,p] of repo.packages.entries()){
    assert.equal(p.script,fs.readFileSync(__dirname+"/tweaks/"+dirs[i]+"/tweak.js","utf8"));
    assert.equal(p.version,"1.0.0");assert.equal(p.section,"SpringBoard");
    assert.doesNotMatch(p.script,/fetch\(|setBadgeValue|\.deb|https?:|setIconState|setApplicationBadge|launchApplication/);
    assert.deepEqual(run(i,{}).logs,[]);
  }
});
test("labels respect the original alpha and never reveal originally hidden controls",()=>{
  const label=view({opacity:0.72}),dots=view(),hidden=view({hidden:true}),dock=view({opacity:0});
  const s=run(0,{SBIconListPageControl:[dots,hidden],SBIconView:[view({labelView:()=>label}),view({labelView:()=>dock})]});
  assert(label.hidden&&dots.hidden);s.tick();s.set({page:false,opacity:55});
  assert(!dots.hidden&&!label.hidden);assert(hidden.hidden);assert.equal(label.opacity,0.55);assert.equal(dock.opacity,0);
  s.power(false);assert.equal(label.opacity,0.72);assert(hidden.hidden);
  s.set({page:true});s.tick();assert(!dots.hidden);s.power(true);assert(dots.hidden);
});
test("SpringBoard label setter restores values and skips external changes",()=>{
  const fallback=native({level:1,iconLabelAlpha:()=>fallback.level,"setIconLabelAlpha:":a=>fallback.level=a});
  const s=run(0,{SBIconView:[fallback]},{opacity:25});
  assert.equal(fallback.level,0.25);s.set({opacity:200});assert.equal(fallback.level,1);
  s.set({opacity:65});fallback.level=0.4;s.power(false);assert.equal(fallback.level,0.4);
});
test("new pages are covered, stale controls are restored and missing selectors cause no errors",()=>{
  const a=view(),b=view(),s=run(0,{SBIconListPageControl:[a],SBIconView:[native()]});
  assert(a.hidden);s.groups.SBIconListPageControl=[b];s.tick();assert(!a.hidden&&b.hidden);
  s.power(false);assert(!b.hidden);assert.deepEqual(s.logs,[]);
});
test("platter glass and shadow are independent and removed only when present",()=>{
  const shadow=view({class:()=>"UIImageView"}),app=view({class:()=>"SBIconView"});
  const platter=view({glass:true,sbh_hasGlass:()=>platter.glass,sbh_applyDockGlass:()=>platter.glass=true,
    sbh_removeGlass:()=>platter.glass=false,subviews:()=>[shadow,app]});
  const s=run(1,{SBFloatingDockPlatterView:[platter]});
  assert(!platter.glass&&shadow.hidden&&!app.hidden);
  s.set({glass:false});assert(platter.glass&&shadow.hidden);
  s.set({shadow:false,glass:true});assert(!shadow.hidden&&!platter.glass);
  s.power(false);assert(platter.glass&&!shadow.hidden);
  platter.glass=false;s.power(true);s.power(false);assert(!platter.glass);
});
test("classic Dock preserves app icons and supports hiding the whole dock explicitly",()=>{
  const background=view(),dock=view({backgroundView:()=>background});
  const s=run(1,{SBDockView:[dock]});
  assert(background.hidden&&!dock.hidden);s.set({dock:true});assert(dock.hidden);
  s.set({dock:false,glass:false});assert(!background.hidden&&!dock.hidden);
  s.power(false);assert(!dock.hidden&&!background.hidden);
});
test("scale and limited flips apply to visible, idle icons only and preserve unrelated effects",()=>{
  const image=view(),widget=view({bounds:()=>[0,0,250,115]}),other=view(),hidden=view({hidden:true});
  image.animations.set("system",1);
  const s=run(2,{SBIconView:[view({_iconImageView:()=>image}),view({iconImageView:()=>widget}),
    view({_iconImageView:()=>other,isEditing:()=>true}),view({_iconImageView:()=>hidden})]},{scale:300,flip:true});
  assert.equal(image.animations.get("vn.long.icons.size").to,1.15);
  assert.equal(image.animations.get("vn.long.icons.flip").to,2*Math.PI);
  assert.equal(widget.animations.size+other.animations.size+hidden.animations.size,0);
  s.tick();assert.equal(image.animations.size,2);s.reduced=true;s.set({scale:100});s.tick();s.tick();
  assert.equal(image.animations.size,1);s.power(false);assert.equal(image.animations.get("system"),1);
});
test("badge pulse never changes the underlying number, respects Reduce Motion and stops on disable",()=>{
  const v=view({count:42}),unseen=view({hidden:true});
  const s=run(3,{SBIconBadgeView:[v,unseen]},{fade:true,peak:119,duration:2200});
  assert.equal(v.animations.size,2);assert.equal(unseen.animations.size,0);
  const k="vn.long.badges.scale";const a=v.animations.get(k);assert.equal(a.to,1.19);
  assert.equal(a.duration,1.1);assert(a.reverses&&a.n<12);
  s.tick();assert.equal(v.animations.get(k),a);
  s.reduced=true;s.tick();assert.equal(v.animations.size,0);s.reduced=false;s.tick();assert.equal(v.animations.size,2);
  s.low=true;s.tick();assert.equal(v.animations.size,0);s.low=false;s.tick();s.power(false);
  assert.equal(v.animations.size,0);assert.equal(v.count,42);
});
test("older badge views appear and disappear without leaving a layer animation",()=>{
  const v=view();let badge=v;const s=run(3,{SBIconView:[view({badgeView:()=>badge})]});
  assert.equal(v.animations.size,1);badge=null;s.tick();assert.equal(v.animations.size,0);
  s.power(false);badge=v;s.tick();assert.equal(v.animations.size,0);
});
