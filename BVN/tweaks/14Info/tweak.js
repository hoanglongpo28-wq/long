// JavaScript | JinSB | SpringBoard UI | Lịch âm, giờ phụ và tốc độ mạng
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
  /*
  Calendar arithmetic adapted from FelixTNG/vn-lunar-calendar, algorithms.rs
  Commit 0c78c737ff83620a80877f674197d82ef846401c
  MIT License

  Copyright (c) 2026 Felix

  Permission is hereby granted, free of charge, to any person obtaining a copy
  of this software and associated documentation files (the "Software"), to deal
  in the Software without restriction, including without limitation the rights
  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
  copies of the Software, and to permit persons to whom the Software is
  furnished to do so, subject to the following conditions:

  The above copyright notice and this permission notice shall be included in all
  copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
  SOFTWARE.
  */
  // Gregorian midnight at UTC+7, integer Julian day. Recalculate once per local day.
  let lastDay,al;
  function lunar(ms){
    const days=Math.floor((ms+7*3600000)/86400000);
    if(lastDay===days)return al;
    const jd=days+2440588,year=new Date(days*86400000).getUTCFullYear();
    const cycle=29.530588853,origin=2415021.076998695,shift=0.5+7/24;
    const sin=x=>Math.sin(x*Math.PI/180);
    function moon(n){
      const t=n/1236.85,u=t*t,w=t*u;
      const m=359.2242+29.10535608*n-0.0000333*u-0.00000347*w;
      const l=306.0253+385.81691806*n+0.0107306*u+0.00001236*w;
      const f=21.2964+390.67050646*n-0.0016528*u-0.00000239*w;
      const base=2415020.75933+29.53058868*n+0.0001178*u-0.000000155*w;
      const correction=0.00033*sin(166.56+132.87*t-0.009173*u)
        +(0.1734-0.000393*t)*sin(m)+0.0021*sin(2*m)-0.4068*sin(l)+0.0161*sin(2*l)-0.0004*sin(3*l)
        +0.0104*sin(2*f)-0.0051*sin(m+l)-0.0074*sin(m-l)+0.0004*(sin(2*f+m)-sin(2*f-m))
        -0.0006*sin(2*f+l)+0.001*sin(2*f-l)+0.0005*sin(2*l+m);
      return Math.floor(base+correction+shift-(-0.000278+0.000265*t+0.000262*u));
    }
    function term(day){
      const t=(day-shift-2451545)/36525,u=t*t;
      const m=357.52910+35999.05030*t-0.0001559*u-0.00000048*u*t;
      const lng=280.46645+36000.76983*t+0.0003032*u
        +(1.914600-0.004817*t-0.000014*u)*sin(m)+(0.019993-0.000101*t)*sin(2*m)+0.000290*sin(3*m);
      return Math.floor(((lng%360)+360)%360/30);
    }
    function winter(y){
      const i=Math.floor((Date.UTC(y,11,31)/86400000+2440588-2415021)/cycle);
      return term(moon(i))>=9?i-1:i;
    }
    let k=Math.floor((jd-origin)/cycle);
    if(moon(k)>jd)k--;
    if(moon(k+1)<=jd)k++;
    let start=winter(year),end;
    if(k<start){end=start;start=winter(year-1)}else end=winter(year+1);
    let m=k-start+11,leap=false;
    if(end-start>12){
      for(let i=start+1;i<end;i++){
        if(term(moon(i))!==term(moon(i+1)))continue;
        if(k>=i)m--;
        leap=k===i;break;
      }
    }
    lastDay=days;
    al=[jd-moon(k)+1,(m-1)%12+1,leap];
    return al;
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
  let baseline,rate;
  function info(){
    const now=Date.now(),pad=n=>String(n).padStart(2,"0"),mode=Math.round(num("mode",0,0,2));
    if(mode!==2){baseline=null;rate=null}
    if(mode===0){
      const [d,m,leap]=lunar(now),day=new Date(now+25200000);
      const today=day.getUTCDay()?"T"+(day.getUTCDay()+1):"CN";
      const prefix=flag("weekday",true)?today+" "+day.getUTCDate()+"/"+(day.getUTCMonth()+1)+" · ":"";
      return prefix+d+"/"+m+(leap?"N":"");
    }
    if(mode===1){
      const delta=Math.round(num("offset",420,-720,840));
      const local=new Date(now+delta*60000);
      return "UTC"+(delta<0?"−":"+")+Math.floor(Math.abs(delta)/60)+(delta%60?":"+pad(Math.abs(delta)%60):"")+" "+pad(local.getUTCHours())+":"+pad(local.getUTCMinutes());
    }
    if(typeof traffic!=="function")return null;
    const sample=traffic(),up=flag("up"),index=up?1:0;
    if(!Array.isArray(sample)||!Number.isFinite(sample[index])||sample[index]<0){baseline=null;rate=null;return null}
    const b=sample[index],prev=baseline;
    if(!prev||prev.index!==index||now<=prev.t||now-prev.t>8000||b<prev.b){
      baseline={t:now,b,index};rate=null;return null;
    }
    if(now-prev.t>=700){
      rate=1000*(b-prev.b)/(now-prev.t);
      baseline={t:now,b,index};
    }
    if(rate==null)return null;
    const unit=rate>=1e6?(rate/1e6).toFixed(1)+" MB/s":rate>=1000?Math.round(rate/1000)+" KB/s":Math.round(rate)+" B/s";
    return (up?"↑ ":"↓ ")+unit;
  }
  function refresh(){
    const text=info();if(!text)return;
    if(flag("status",true))for(const v of find("STUIStatusBarStringView","_UIStatusBarStringView","UIStatusBarTimeItemView")){
      const b=rect(v);
      if(!b||!available(v)||!/^\s*\d{1,2}[:：]\d{2}(?:\s*[AP]M)?\s*$/i.test(String(read(v,"text")||"")))continue;
      const parent=read(v,"superview"),frame=read(v,"frame");
      if(!parent||!Array.isArray(frame)||frame.length!==4)continue;
      const width=Math.min(92,Math.max(54,b[2]+23));
      const left=frame[0]+(frame[2]-width)/2;
      const y=frame[1]+frame[3]-1+num("y",0,-8,10);
      label(parent,"statusInfo",[left,y,width,10],text,8.5,read(v,"textColor")||color("white"));
    }
    if(flag("lock"))for(const h of find("SBFLockScreenDateView")){
      const b=rect(h);if(!b||!available(h))continue;
      label(h,"lockInfo",[0,b[3]+num("lockShift",0,-22,60),b[2],20],text,15,color("white"));
    }
  }
  let enabled=true,scheduled=false,warned=false;
  function update(reset=false){
    if(reset||!enabled)sweep(true);
    if(!enabled)return;
    try{refresh()}catch(_){if(!warned){log("Không thể cập nhật Lịch âm, giờ phụ và tốc độ mạng trên giao diện này.");warned=true;}}
    sweep(false);
  }
  onPrefs(()=>update(true));
  onSwitch(on=>{enabled=!!on;update(true);});

  update();
  every(2,()=>{if(enabled)update()});
})();
