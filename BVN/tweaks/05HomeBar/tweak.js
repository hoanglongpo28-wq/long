// JavaScript | JinSB | SpringBoard UI | Thanh Home
(() => {
  "use strict";
  const has=(v,k)=>{ try{return !!(v && v.respondsToSelector_(k))}catch(_){return false} };
  function read(v,k,...args) {
    try { if(has(v,k)) return v.call(k,...args); } catch(_) {}
    return undefined;
  }
  function send(v,k,...args) {
    try { if(has(v,k)){v.call(k,...args);return true;} } catch(_) {}
    return false;
  }
  function type(name) { try{return cls(name)}catch(_){return null} }
  function find(...names) {
    const out=[];
    for(const n of names) try { if(type(n))out.push(...(views(n)||[])); } catch(_) {}
    return out;
  }
  function first(view,...keys) {
    for(const k of keys){const result=read(view,k);if(result)return result;}
  }
  function flag(k,def=false){return pref(k)==null?def:!!pref(k)}
  function num(k,def,min,max){
    const raw=pref(k),n=raw==null||raw===""?def:Number(raw);
    return Number.isFinite(n)?Math.max(min,Math.min(max,n)):def;
  }
  function same(a,b){
    if(a===b || (a==null&&b==null))return true;
    if(typeof a==="number"&&typeof b==="number")return Math.abs(a-b)<0.0001;
    if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
    return !!(a && b && typeof a==="object" && typeof b==="object" && read(a,"isEqual:",b));
  }
  const registry=new Map();
  function track(v,k,make){
    if(!v)return;
    const id=read(v,"hash")??v;
    let list=registry.get(id);
    if(!list){list=[];registry.set(id,list)}
    let entry=list.find(e=>e.k===k && same(e.v,v));
    if(!entry){
      const data=make();
      if(!data)return;
      entry={v,k,...data};list.push(entry);
    }
    entry.live=true;
    return entry;
  }
  function sweep(all){
    for(const [id,list] of registry){
      const rest=[];
      for(const e of list){
        if(!all&&e.live){e.live=false;rest.push(e)}
        else try{e.undo(e)}catch(_){}
      }
      if(rest.length)registry.set(id,rest);else registry.delete(id);
    }
  }
  // Capture the real, possibly rounded value after UIKit applies the change.
  function edit(v,key,setter,value){
    if(value==null || !has(v,key) || !has(v,setter))return;
    const current=read(v,key);
    if(current===undefined)return;
    const e=track(v,key,()=>({original:current,undo(r){
      if(r.wrote && same(read(r.v,key),r.last))send(r.v,setter,r.original);
    }}));
    if(e.wrote&&!same(current,e.last)){e.original=current;e.wrote=false;}
    const next=typeof value==="function"?value(e.original):value;
    if(next!=null&&!same(next,current)&&send(v,setter,next)){
      e.last=read(v,key);e.wrote=e.last!==undefined;
    }
  }
  function fade(v,a){
    edit(v,"alpha","setAlpha:",o=>typeof o==="number"?Math.min(o,a):null);
  }
  function rect(v){
    const b=read(v,"bounds");
    return Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0?b:null;
  }
  function available(v){
    return !!v&&!read(v,"isHidden")&&(read(v,"alpha")??1)>0.01&&(!has(v,"window")||!!read(v,"window"));
  }
  function color(name){return read(type("UIColor"),name+"Color")}
  function accent(){
    return color(["systemBlue","systemTeal","systemPurple","systemPink","systemOrange","systemGreen","white","black"][Math.round(num("tone",0,0,7))]);
  }
  function font(size,weight=0.35) {
    return read(type("UIFont"),"systemFontOfSize:weight:",size,weight)||read(type("UIFont"),"boldSystemFontOfSize:",size);
  }
  function round(v,r){
    const b=rect(v);
    if(!b)return;
    const layer=read(v,"layer");
    if(!has(layer,"setCornerRadius:"))return;
    edit(layer,"cornerRadius","setCornerRadius:",Math.min(r,b[2]/2,b[3]/2));
    edit(v,"clipsToBounds","setClipsToBounds:",true);
  }

  function refresh(){
    let pills=find("MTLumaDodgePillView","MTStaticColorPillView");
    if(!pills.length)for(const h of find("SBHomeIndicatorView","SBFluidSwitcherHomeGrabberView")){
      const p=first(h,"pillView","homeIndicatorView","_pillView");
      if(p)pills.push(p);
    }
    for(const p of pills){
      const b=rect(p);
      if(!b||b[2]<25||b[3]>18||b[3]>b[2]/3)continue;
      const parent=rect(read(p,"superview"));
      const w=num("width",87,45,140)/100,h=num("height",110,60,190)/100;
      if(w!==1||h!==1){
        edit(p,"bounds","setBounds:",old=>[old[0],old[1],Math.min(old[2]*w,parent?Math.max(old[2],parent[2]):260),Math.min(16,old[3]*h)]);
        const now=rect(p);
        if(now)round(p,now[3]/2);
      }
      if(!flag("tint",true))continue;
      if(has(p,"pillColor")&&has(p,"setPillColor:"))edit(p,"pillColor","setPillColor:",accent());
      else edit(p,"backgroundColor","setBackgroundColor:",accent());
    }
  }
  let enabled=true,scheduled=false,warned=false;
  function update(reset=false){
    if(reset||!enabled)sweep(true);
    if(!enabled)return;
    try{refresh()}catch(_){if(!warned){log("Không thể cập nhật Thanh Home trên giao diện này.");warned=true;}}
    sweep(false);
  }
  onPrefs(()=>update(true));
  onSwitch(on=>{enabled=!!on;update(true);});

  update();
  every(4,()=>{if(enabled)update()});
})();
