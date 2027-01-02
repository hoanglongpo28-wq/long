// JavaScript | JinSB | SpringBoard UI | Ảnh bìa trong nền nhạc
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
  function overlay(parent,key,klass,frame){
    if(!parent||!frame||!frame.every(Number.isFinite)||frame[2]<=0||frame[3]<=0)return;
    const e=track(parent,"overlay."+key,()=>{
      const item=read(read(type(klass==="rotor"?"UIView":klass),"alloc"),"initWithFrame:",frame);
      if(!item||!has(item,"removeFromSuperview")||!send(item,"setUserInteractionEnabled:",false))return;
      send(item,"setIsAccessibilityElement:",false);
      if(!send(parent,"addSubview:",item))return;
      try{whenGone(item,"setHidden:",1)}catch(_){}
      return {item,undo:r=>send(r.item,"removeFromSuperview")};
    });
    if(!e)return;
    const v=e.item;
    if(has(v,"superview")&&!same(read(v,"superview"),parent))send(parent,"addSubview:",v);
    if(klass==="rotor"){
      send(v,"setBounds:",[0,0,frame[2],frame[3]]);
      send(v,"setCenter:",[frame[0]+frame[2]/2,frame[1]+frame[3]/2]);
    }else if(!same(frame,read(v,"frame")))send(v,"setFrame:",frame);
    return v;
  }
  function label(parent,key,frame,text,size,ink){
    const v=overlay(parent,key,"UILabel",frame);
    if(!v)return;
    if(read(v,"text")!==text)send(v,"setText:",text);
    send(v,"setTextAlignment:",1);
    send(v,"setAdjustsFontSizeToFitWidth:",true);
    send(v,"setMinimumScaleFactor:",0.62);
    const f=font(size,0.52);
    if(f)send(v,"setFont:",f);
    if(ink)send(v,"setTextColor:",ink);
    return v;
  }
  function chip(v,opacity=0.68){
    if(!v)return;
    const bg=read(color("black"),"colorWithAlphaComponent:",opacity);
    if(bg)send(v,"setBackgroundColor:",bg);
    send(read(v,"layer"),"setCornerRadius:",5);
    send(v,"setClipsToBounds:",true);
  }
  function refresh(){
    for(const panel of find("MRUControlCenterView","MRUNowPlayingView","MediaControlsPanelView","MRUNowPlayingControlsView")){
      if(!available(panel))continue;
      const bg=first(panel,"backgroundView","materialView","platterBackgroundView");
      const artwork=first(panel,"artworkImageView","artworkView")||first(read(panel,"headerView"),"artworkView","artworkImageView");
      const img=first(artwork,"imageView","artworkImageView")||artwork;
      const b=rect(bg);
      if(!b||!available(img)||!available(artwork)||!available(bg)||same(bg,panel))continue;
      const cover=read(img,"image");
      if(!cover)continue;
      const layer=overlay(bg,"cover","UIImageView",b);
      if(!layer)continue;
      if(!same(read(layer,"image"),cover))send(layer,"setImage:",cover);
      send(layer,"setContentMode:",2);send(layer,"setClipsToBounds:",true);
      send(layer,"setAlpha:",num("intensity",30,10,60)/100);
      send(read(layer,"layer"),"setCornerRadius:",num("radius",20,0,40));
    }
  }
  let enabled=true,scheduled=false,warned=false;
  function update(reset=false){
    if(reset||!enabled)sweep(true);
    if(!enabled)return;
    try{refresh()}catch(_){if(!warned){log("Không thể cập nhật Ảnh bìa trong nền nhạc trên giao diện này.");warned=true;}}
    sweep(false);
  }
  onPrefs(()=>update(true));
  onSwitch(on=>{enabled=!!on;update(true);});
  // Coalesce arrivals and let UIKit finish laying out transient controls first.
  if(typeof hook==="function" && typeof after==="function"){
    for(const n of ["MRUControlCenterView", "MRUNowPlayingView", "MediaControlsPanelView"]){
      const t=type(n);
      if(!read(t,"instancesRespondToSelector:","didMoveToWindow"))continue;
      try{hook(n,"didMoveToWindow",(self,orig)=>{
        orig();
        if(enabled&&!scheduled){
          scheduled=true;
          after(0.04,()=>{scheduled=false;if(enabled)update();});
        }
      })}catch(_){}
    }
  }
  update();
  every(4,()=>{if(enabled)update()});
})();
