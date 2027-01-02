// JavaScript | JinSB | SpringBoard UI | Khoảng cách biểu tượng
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
    const iconType=type("SBIconView"),rootType=type("SBRootFolderView");
    if(!iconType||!rootType)return;
    for(const page of find("SBIconListView")){
      const b=rect(page);if(!b||b[3]<250||!available(page)||read(page,"isEditing"))continue;
      let host=page,root=false;
      for(let i=0;i<10&&host;i++){
        if(read(host,"isKindOfClass:",rootType)){root=true;break}
        const folder=type("SBFloatyFolderView");
        if(folder&&read(host,"isKindOfClass:",folder))break;
        host=read(host,"superview");
      }
      if(!root)continue;
      const icons=(read(page,"subviews")||[]).filter(v=>read(v,"isKindOfClass:",iconType));
      if(!icons.length||icons.some(v=>{
        const size=rect(v);return !size||size[2]>112||size[3]>125||read(v,"isEditing")||read(v,"isDragging")||read(v,"isWidget");
      }))continue;
      const sx=num("horizontal",95,85,104)/100,sy=num("vertical",96,85,104)/100,dy=num("offset",0,-30,30);
      for(const icon of icons){
        const box=rect(icon);
        edit(icon,"center","setCenter:",o=>{
          if(!Array.isArray(o)||o.length!==2||!o.every(Number.isFinite))return;
          const x=(o[0]-b[2]/2)*sx+b[2]/2,y=(o[1]-b[3]/2)*sy+b[3]/2+dy;
          return [Math.min(b[2]-box[2]/2,Math.max(box[2]/2,x)),Math.min(b[3]-box[3]/2,Math.max(box[3]/2,y))];
        });
      }
    }
  }
  let enabled=true,scheduled=false,warned=false;
  function update(reset=false){
    if(reset||!enabled)sweep(true);
    if(!enabled)return;
    try{refresh()}catch(_){if(!warned){log("Không thể cập nhật Khoảng cách biểu tượng trên giao diện này.");warned=true;}}
    sweep(false);
  }
  onPrefs(()=>update(true));
  onSwitch(on=>{enabled=!!on;update(true);});
  // Coalesce arrivals and let UIKit finish laying out transient controls first.
  if(typeof hook==="function" && typeof after==="function"){
    for(const n of ["SBIconListView"]){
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
  every(5,()=>{if(enabled)update()});
})();
