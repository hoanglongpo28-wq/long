// JavaScript | tweak.js | JinSB 1.0.0 | SpringBoard UI · Huy hiệu động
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

  const keyPrefix="vn.long.badges.";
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

  function refresh() {
    if (reduced()) return;
    const peak=value("peak",112,100,130)/100;
    const half=value("duration",1800,800,3200)/2000;
    const fade=flag("fade");
    if (peak===1 && !fade) return;
    const badges=[...group("SBIconBadgeView"),...group("SBHIconBadgeView")];
    if (!badges.length) {
      for (const icon of group("SBIconView")) {
        const badge=get(icon,"badgeView") || get(icon,"_badgeView");
        if (badge) badges.push(badge);
      }
    }
    for (const v of badges) {
      if (!visible(v)) continue;
      if (peak!==1) animate(v,"scale","transform.scale",1,peak,half,true);
      if (fade) animate(v,"opacity","opacity",1,0.60,half,true);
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
