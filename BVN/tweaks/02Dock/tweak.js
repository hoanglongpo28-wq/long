// JavaScript | tweak.js | JinSB 1.0.0 | SpringBoard UI · Dock tùy chỉnh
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

  function glass(v) {
    if (!has(v,"sbh_applyDockGlass") || !has(v,"sbh_removeGlass")) return;
    const r=state(v,"platter",()=>{
      if (!get(v,"sbh_hasGlass")) return null;
      gone(v,"sbh_applyDockGlass",0);
      return ()=>{if (!get(v,"sbh_hasGlass")) send(v,"sbh_applyDockGlass");};
    });
    if (r && get(v,"sbh_hasGlass")) send(v,"sbh_removeGlass");
  }
  function refresh() {
    const background=flag("glass",true),shadow=flag("shadow",true),all=flag("dock");
    for (const name of ["SBDockView","SBFloatingDockView"]) {
      for (const dock of group(name)) {
        if (all) hide(dock);
        if (background) {
          const back=get(dock,"backgroundView") || get(dock,"_backgroundView");
          if (back && back!==dock && !get(back,"isEqual:",dock) && !has(back,"sbh_hasGlass")) hide(back);
        }
        if (shadow) hide(get(dock,"shadowView"));
      }
    }
    for (const v of group("SBFloatingDockPlatterView")) {
      if (background) glass(v);
      if (shadow) for (const child of get(v,"subviews") || []) {
        if (String(get(child,"class"))==="UIImageView") hide(child);
      }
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
