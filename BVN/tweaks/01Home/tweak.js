// JavaScript | tweak.js | JinSB 1.0.0 | SpringBoard UI · Màn hình gọn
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
  function gone(o,selector,arg) {
    if (typeof whenGone==="function") {try {whenGone(o,selector,arg);} catch (_) {}}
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

  function hide(v) {
    if (!v || !has(v,"setHidden:") || !has(v,"isHidden")) return;
    const r=state(v,"hidden",()=>{
      if (get(v,"isHidden")) return null;
      gone(v,"setHidden:",0);
      return ()=>{if(get(v,"isHidden"))send(v,"setHidden:",false);};
    });
    if (r && !get(v,"isHidden")) send(v,"setHidden:",true);
  }

  function label(icon,alpha) {
    if (get(icon,"isInDock") || get(icon,"isEditing")) return;
    const v=get(icon,"labelView") || get(icon,"iconLabelView") || get(icon,"_labelView");
    if (v && alpha===0) {hide(v);return;}
    const target=v || icon;
    const read=v?"alpha":"iconLabelAlpha",write=v?"setAlpha:":"setIconLabelAlpha:";
    if (!has(target,write)) return;
    const current=get(target,read);
    const r=state(target,"label",()=>{
      // Never unhide an originally invisible label, e.g. in the Dock.
      if (current!=null && current<=0) return null;
      const original=typeof current==="number"?current:1;
      if (!v && current==null && alpha>0) return null;
      return record=>{
        const now=get(target,read);
        if (now==null || Math.abs(now-record.last)<0.005) send(target,write,original);
      };
    });
    if (!r) return;
    r.last=alpha;
    if (current==null || Math.abs(current-alpha)>0.005) send(target,write,alpha);
  }
  function refresh() {
    if (flag("page",true)) {
      for (const name of ["SBIconListPageControl","SBHPageControl","SBHSearchPillView"])
        for (const dots of group(name)) hide(dots);
    }
    if (!flag("labels",true)) return;
    const opacity=value("opacity",0,0,100)/100;
    if (opacity===1) return;
    for (const icon of group("SBIconView")) label(icon,opacity);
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
