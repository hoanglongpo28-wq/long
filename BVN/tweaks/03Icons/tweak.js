// JavaScript | tweak.js | JinSB 1.0.0 | SpringBoard UI · Biểu tượng tùy chỉnh
(() => {
  "use strict";
  let enabled=true;
  const has=(o,s)=>{ try {return !!(o && o.respondsToSelector_(s));} catch (_) {return false;} };
  function get(o,s,...args) {
    try {return has(o,s)?o.call(s,...args):null;} catch (_) {return null;}
  }
  function send(o,s,...args) {
    try {if (has(o,s)) {o.call(s,...args);return true;}} catch (_) {}
    return false;
  }
  function group(name) {
    try {return cls(name)?Array.from(views(name) || []):[];} catch (_) {return [];}
  }
  const flag=(k,d=false)=>pref(k)==null?d:!!pref(k);
  function value(k,d,lo,hi) {
    const raw=pref(k),n=raw==null || raw===""?d:Number(raw);
    return Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):d;
  }

  // Native objects may return through a different wrapper on the next pass.
  const states=new Map();
  function state(view,key,begin) {
    const id=get(view,"hash") ?? view;
    let entries=states.get(id);
    if (!entries) {entries=[];states.set(id,entries);}
    let r=entries.find(x=>x.key===key && (x.view===view || get(x.view,"isEqual:",view)));
    if (!r) {
      const undo=begin();
      if (!undo) return null;
      r={view,key,undo};entries.push(r);
    }
    r.used=true;return r;
  }
  function sweep(all) {
    for (const [id,list] of states) {
      const active=[];
      for (const r of list) {
        if (r.used && !all) {r.used=false;active.push(r);}
        else {try {r.undo(r);} catch (_) {}}
      }
      if (active.length) states.set(id,active);else states.delete(id);
    }
  }

  const keyPrefix="vn.long.icons.";
  function reduced() {
    const a=cls("UIAccessibility");
    return !!(get(a,"isReduceMotionEnabled") || get(a,"reduceMotionEnabled") ||
      get(get(cls("NSProcessInfo"),"processInfo"),"isLowPowerModeEnabled"));
  }
  function visible(v) {
    if (!v || get(v,"isHidden") || (get(v,"alpha") ?? 1)<0.05) return false;
    const window=get(v,"window");
    return !has(v,"window") || !!(window && !get(window,"isHidden"));
  }
  function animate(v,key,path,from,to,seconds,repeat=false) {
    const layer=get(v,"layer"),id=keyPrefix+key;
    if (!layer || !has(layer,"addAnimation:forKey:") || !has(layer,"removeAnimationForKey:")) return;
    const r=state(layer,id,()=>()=>send(layer,"removeAnimationForKey:",id));
    if (!r) return;
    if (get(layer,"animationForKey:",id) && (key!=="size" || Date.now()<(r.renew || 0))) return;
    const a=get(cls("CABasicAnimation"),"animationWithKeyPath:",path);
    if (!a || !send(a,"setFromValue:",from) || !send(a,"setToValue:",to) || !send(a,"setDuration:",seconds)) return;
    // Bounded effects expire automatically if the bridge is disconnected.
    if (repeat) {
      send(a,"setAutoreverses:",true);
      send(a,"setRepeatCount:",Math.ceil(12/(2*seconds)));
    }
    if (send(layer,"addAnimation:forKey:",a,id)) r.renew=Date.now()+7800;
  }

  let last=0,previous=null;
  function refresh() {
    const scale=value("scale",90,70,115)/100;
    const flip=flag("flip") && !reduced();
    const due=flip && Date.now()-last>=value("interval",12,4,40)*1000;
    if (scale===1 && !due) return;
    const candidates=[];
    for (const icon of group("SBIconView")) {
      if (!visible(icon) || get(icon,"isEditing") || get(icon,"isDragging")) continue;
      const image=get(icon,"_iconImageView") || get(icon,"iconImageView");
      if (!visible(image)) continue;
      const bounds=get(image,"bounds");
      if (bounds && (bounds[2]<25 || bounds[2]>125 || Math.abs(bounds[2]-bounds[3])>8)) continue;
      if (scale!==1) animate(image,"size","transform.scale",scale,scale,12);
      if (due) candidates.push(image);
    }
    if (candidates.length) {
      let i=Math.floor(Math.random()*candidates.length);
      if (candidates.length>1 && get(candidates[i],"hash")===previous) i=(i+1)%candidates.length;
      const image=candidates[i];
      animate(image,"flip","transform.rotation.y",0,2*Math.PI,0.64);
      previous=get(image,"hash");last=Date.now();
    }
  }

  function update(reset=false) {
    if (reset || !enabled) sweep(true);
    if (!enabled) return;
    try {refresh();} catch (_) {log("Giao diện chưa hỗ trợ một số tùy chọn.");}
    sweep(false);
  }
  onPrefs(()=>update(true));
  onSwitch(on=>{enabled=!!on;update(true);});
  update();
  every(4,()=>{if (enabled) update();});
})();
