// JavaScript | ui.test.js | Node 18+ | staged JinSB UI tests
"use strict";
const assert=require("node:assert/strict");
const vm=require("node:vm");
const test=require("node:test");
const packages=require("./repo.json").packages;
const fs=require("node:fs");
let next=0;
function obj(methods={}){
  const h=++next;
  const v={hash:()=>h,"isEqual:":x=>x===v,...methods};
  v.respondsToSelector_=k=>typeof v[k]==="function";
  v.call=(key,...rest)=>{if(!v.respondsToSelector_(key))throw Error(key);return v[key](...rest)};
  return v;
}
function properties(v,defaults){
  v.values={...v.values,...defaults};
  for(const k of Object.keys(defaults)){
    const name=k[0].toUpperCase()+k.slice(1);
    const getter=({hidden:"isHidden",userInteractionEnabled:"isUserInteractionEnabled"})[k]||k;
    v[getter]=()=>v.values[k];
    v["set"+name+":"]=val=>{v.values[k]=val};
  }
  return v;
}
function view(props={},methods={}){
  const animations=new Map();
  const layer=properties(obj({animations,"addAnimation:forKey:":(a,k)=>animations.set(k,a),
    "animationForKey:":k=>animations.get(k),"removeAnimationForKey:":k=>animations.delete(k)}),{cornerRadius:0});
  const v=properties(obj(),{alpha:1,hidden:false,clipsToBounds:false,frame:[0,0,90,60],bounds:[0,0,90,60],
    center:[45,30],textColor:"orig",text:"",font:"old",backgroundColor:null,userInteractionEnabled:true,
    transform:[1,0,0,1,0,0],image:null,contentMode:0,...props});
  v.children=[];
  Object.assign(v,{layer:()=>layer,superview:()=>v.parent,subviews:()=>v.children,
    "addSubview:":x=>{x.parent=v;v.children.push(x)},
    removeFromSuperview:()=>{if(v.parent)v.parent.children=v.parent.children.filter(x=>x!==v);v.parent=null},...methods});
  return v;
}
function play(number,groups,settings={},special={}){
  const pkg=packages[number-1],hooks={},logs=[],later=[],cleanup=[];
  const prefs={...Object.fromEntries(pkg.prefs.filter(p=>p.key).map(p=>[p.key,p.default])),...settings};
  const s={time:Date.UTC(2027,0,2,8,0),low:false,reduced:false,groups,hooks,logs,later,cleanup,sample:[1000,2000]};
  const types={};
  for(const k of ["UIView","UIImageView","UILabel"]){
    types[k]=obj({alloc:()=>obj({"initWithFrame:":box=>view({frame:box,bounds:[0,0,box[2],box[3]]},{kind:k})})});
  }
  const colors={};
  for(const n of ["systemBlue","systemTeal","systemPurple","systemPink","systemOrange","systemGreen","white","black","systemIndigo","systemRed"]){
    const c=obj({name:n,"colorWithAlphaComponent:":a=>n+"@"+a});colors[n+"Color"]=()=>c;
  }
  const proc=obj({isLowPowerModeEnabled:()=>s.low,systemUptime:()=>95040,physicalMemory:()=>8*1073741824,activeProcessorCount:()=>6,thermalState:()=>1});
  Object.assign(types,{UIColor:obj(colors),UIFont:obj({"systemFontOfSize:weight:":n=>"sys"+n,
    "monospacedDigitSystemFontOfSize:weight:":n=>"mono"+n}),
    NSProcessInfo:obj({processInfo:()=>proc}),UIAccessibility:obj({isReduceMotionEnabled:()=>s.reduced}),
    CABasicAnimation:obj({"animationWithKeyPath:":path=>properties(obj({path}),{fromValue:0,toValue:0,duration:0,repeatCount:1})})});
  for(const k of Object.keys(groups))types[k]=obj({"instancesRespondToSelector:":name=>name==="didMoveToWindow"});
  Object.assign(types,special);
  s.types=types;
  const api={Date:class extends Date{static now(){return s.time}},cls:k=>types[k]||null,
    views:k=>groups[k]||[],pref:k=>prefs[k],log:l=>logs.push(l),traffic:()=>s.sample,
    onPrefs:fn=>s.notify=fn,onSwitch:fn=>s.toggle=fn,every:(period,fn)=>{s.period=period;s.refresh=fn},
    whenGone:(v,method,n)=>cleanup.push([v,method,n]),after:(n,f)=>later.push(f),hook:(k,sel,f)=>hooks[k]=f};
  vm.runInNewContext(pkg.script,api);
  s.tick=(secs=s.period)=>{s.time+=secs*1000;s.refresh();assert.deepEqual(logs,[])};
  s.set=o=>{Object.assign(prefs,o);s.notify();assert.deepEqual(logs,[])};
  s.off=()=>{s.toggle(false);s.tick();assert.deepEqual(s.logs,[])};
  assert.deepEqual(logs,[]);return s;
}
test("5 · home pill uses original bounds, not compounded scaling",()=>{
  const v=view({bounds:[0,0,100,6],pillColor:"old"});
  const s=play(5,{MTLumaDodgePillView:[v]},{width:60,height:150});s.tick();
  assert.deepEqual(Array.from(v.bounds()),[0,0,60,9]);assert.equal(v.pillColor().name,"systemBlue");
  s.set({width:110,tone:2});assert.equal(Math.round(v.bounds()[2]),110);assert.equal(v.pillColor().name,"systemPurple");
  s.off();assert.deepEqual(v.bounds(),[0,0,100,6]);assert.equal(v.pillColor(),"old");assert.equal(v.layer().cornerRadius(),0);
});
test("6 · leaves the folder name untouched and releases an editing field",()=>{
  let editing=false;const title=view({text:"Zalo"},{isEditing:()=>editing});
  const s=play(6,{SBFolderTitleTextField:[title]},{opacity:60});assert.equal(title.font(),"sys28");assert.equal(title.alpha(),.6);
  editing=true;s.tick();assert.equal(title.font(),"old");assert.equal(title.text(),"Zalo");s.off();
});
test("7 · only explicitly requested status items are hidden",()=>{
  const a=view(),b=view(),c=view({hidden:true}),d=view();
  const s=play(7,{STUIStatusBarCellularSignalView:[a],_UIStatusBarWifiSignalView:[b,c],STUIStatusBarStringView:[d]});
  assert(a.isHidden()&&!b.isHidden());s.set({wifi:true});assert(b.isHidden());s.off();assert(!a.isHidden()&&!b.isHidden()&&c.isHidden()&&!d.isHidden());
});
test("8 · no widget content edits, and an external alpha change prevails",()=>{
  const bg=view({alpha:.7}),content=view(),real=view({}, {backgroundView:()=>bg}),bad=view({}, {backgroundView:()=>content,contentView:()=>content});
  const s=play(8,{WGWidgetPlatterView:[real,bad]});assert.equal(bg.alpha(),0);assert.equal(content.alpha(),1);assert.equal(real.alpha(),1);
  s.set({opacity:35});assert.equal(bg.alpha(),.35);bg.values.alpha=.45;s.off();assert.equal(bg.alpha(),.45);
});
test("9 · dark appearance changes a switch color without toggling the switch",()=>{
  const sw=view({onTintColor:null,thumbTintColor:null,on:true},{traitCollection:()=>obj({userInterfaceStyle:()=>2})});
  const s=play(9,{UISwitch:[sw]},{adaptive:true});assert.equal(sw.onTintColor().name,"systemIndigo");s.off();
  assert.equal(sw.onTintColor(),null);assert.equal(sw.thumbTintColor(),null);assert(sw.on());
});
test("10 · corner radius bounded by half height and released on expansion",()=>{
  const bg=view({bounds:[0,0,60,18]});let expanded=false;
  const v=view({}, {isExpanded:()=>expanded,backgroundView:()=>bg});const s=play(10,{CCUIModuleContainerView:[v]},{tint:true});
  assert.equal(bg.layer().cornerRadius(),9);assert.equal(bg.alpha(),.84);assert.equal(bg.backgroundColor(),"systemBlue@0.25");
  expanded=true;s.tick();assert.equal(bg.layer().cornerRadius(),0);assert(!bg.clipsToBounds());s.off();
});
test("11 · banner arrival is coalesced, original is called, no notification is read",()=>{
  let reads=0,calls=0;const v=view({}, {notification:()=>reads++});
  const s=play(11,{NCNotificationShortLookView:[]});s.groups.NCNotificationShortLookView.push(v);
  for(let i=0;i<5;i++)s.hooks.NCNotificationShortLookView(v,()=>calls++);
  assert.equal(calls,5);assert.equal(s.later.length,1);s.later.shift()();
  assert.equal(v.layer().cornerRadius(),24);assert.equal(reads,0);
  s.hooks.NCNotificationShortLookView(v,()=>calls++);s.off();s.later.shift()();assert.equal(v.layer().cornerRadius(),0);
});
test("12 · badge tint fallback is non-interactive, idempotent and removable",()=>{
  const badge=view({bounds:[0,0,27,18],text:"28"}),native=view({badgeColor:"initial"});
  const s=play(12,{SBIconBadgeView:[badge,native]});s.tick();s.tick();
  assert.equal(badge.children.length,1);assert(!badge.children[0].isUserInteractionEnabled());assert.equal(badge.text(),"28");
  assert.equal(native.badgeColor().name,"systemBlue");assert.equal(s.cleanup.length,1);
  s.off();assert.equal(badge.children.length,0);assert.equal(native.badgeColor(),"initial");
});
test("13 · clock font changes and restores",()=>{
  const time=view(),s=play(13,{SBFLockScreenDateView:[view({},{timeLabel:()=>time})]},{size:85});
  assert.equal(time.font(),"mono85");s.set({mono:false});assert.equal(time.font(),"sys85");s.off();assert.equal(time.font(),"old");
});
test("14 · 2 January, Tết, timezone rollover, data resets and monotonic counters",()=>{
  const host=view(),other=view(),clock=view({text:"15:00"},{superview:()=>host}),carrier=view({text:"Viettel"},{superview:()=>other});
  const s=play(14,{STUIStatusBarStringView:[clock,carrier]});
  const content=()=>host.children[0].text();
  assert.equal(content(),"T7 2/1 · 25/11");assert.equal(other.children.length,0);
  s.time=Date.UTC(2027,1,5,16,59,59);s.refresh();assert.match(content(),/5\/2 · \d+\/12$/);
  s.tick(1);assert.match(content(),/6\/2 · 1\/1$/);
  s.time=Date.UTC(2025,6,25,1);s.set({weekday:false});assert.equal(content(),"1/6N");
  s.set({mode:1,offset:345});assert.equal(content(),"UTC+5:45 06:45");
  s.set({mode:2});assert.equal(host.children.length,0);s.sample=[5000,4100];s.tick(2);
  assert.equal(content(),"↓ 2 KB/s");s.sample=[0,5000];s.tick();assert.equal(host.children.length,0);
  s.set({up:true});s.sample=[0,4005000];s.tick();assert.equal(content(),"↑ 2.0 MB/s");s.off();assert.equal(host.children.length,0);
});
test("15 · a missing battery measurement never becomes a fake 0%",()=>{
  const native=view({showsPercentage:false}),other=view({bounds:[0,0,26,12],chargePercent:.734}),missing=view({chargePercent:null});
  const s=play(15,{_UIBatteryView:[native,other,missing]});assert(native.showsPercentage());assert.equal(other.children[0].text(),"73");
  assert.equal(missing.children.length,0);s.set({round:true,paint:true});other.values.chargePercent=0;s.tick();
  assert.equal(other.children[0].text(),"0");assert.equal(other.children[0].backgroundColor().name,"systemRed");
  s.off();assert(!native.showsPercentage());assert.equal(other.children.length,0);
});
test("16 · slider range normalization, invalid values and cleanup",()=>{
  const bar=view({value:35,minimumValue:10,maximumValue:60});
  const s=play(16,{CCUIContinuousSliderView:[bar]});assert.equal(bar.children[0].text(),"50%");
  bar.values.value=60;s.tick();assert.equal(bar.children[0].text(),"100%");bar.values.value=NaN;s.tick();
  assert.equal(bar.children.length,0);s.off();assert(Number.isNaN(bar.value()));
});

test("17 · uptime duration stays in sync when the header disappears",()=>{
  const v=view({bounds:[0,0,320,35]});const s=play(17,{CCUIHeaderPocketView:[v]});
  assert.equal(v.children[0].text(),"Hoạt động  1n 2g 24p");s.set({short:true});assert.equal(v.children[0].text(),"1n 2g 24p");
  s.groups.CCUIHeaderPocketView=[];s.tick();assert.equal(v.children.length,0);s.off();
});
test("18 · music tint and animation use separate layers and respect low power",()=>{
  const bg=view(),art=view(),p=view({},{backgroundView:()=>bg,artworkView:()=>art}),s=play(18,{MRUControlCenterView:[p]},{spin:true});
  assert.equal(bg.alpha(),0);assert.equal(art.layer().animations.size,1);s.low=true;s.tick();
  assert.equal(art.layer().animations.size,0);s.off();assert.equal(bg.alpha(),1);assert.equal(art.layer().cornerRadius(),0);
});
test("19 · analog dial reuses its face and releases all children",()=>{
  const parent=view({bounds:[0,0,350,124]});const s=play(19,{SBFLockScreenDateView:[parent]});
  const dial=parent.children[0],hand=dial.children[5];
  assert.equal(dial.children.length,7);assert.equal(hand.children.length,1);
  const angle=hand.transform()[0];s.tick(900);assert(Math.abs(hand.transform()[0]-angle)>.9);
  assert.equal(parent.children.length,1);s.off();assert.equal(parent.children.length,0);assert.equal(dial.children.length,0);
});
test("20 · download indicator is removed as soon as progress is complete",()=>{
  const icon=obj({downloadProgress:()=>p}),picture=view({bounds:[0,0,60,60]});let p=.44;
  const s=play(20,{SBIconView:[view({},{icon:()=>icon,iconImageView:()=>picture})]});assert.equal(picture.children[0].text(),"44%");
  assert.equal(picture.children[1].children[0].frame()[2],22);p=1;s.tick();assert.equal(picture.children.length,0);
  p=.1;s.tick();assert.equal(picture.children.length,2);s.off();assert.equal(picture.children.length,0);
});
test("21 · grouped count uses a number only, expands and collapses without reading messages",()=>{
  let reads=0;const v=view({notificationCount:150},{notifications:()=>reads++});
  const s=play(21,{NCNotificationListSectionHeaderView:[v]});assert.equal(v.children[0].text(),"99+");
  s.set({limit:false});assert.equal(v.children[0].text(),"150");v.isExpanded=()=>true;s.tick();assert.equal(v.children.length,0);
  v.isExpanded=()=>false;v.values.notificationCount=1;s.tick();assert.equal(v.children.length,0);assert.equal(reads,0);s.off();
});
test("22 · home edge redraws after rotation and does not hit-test",()=>{
  const h=view({bounds:[0,0,390,844]});const s=play(22,{SBRootFolderView:[h]},{cycle:true});
  assert.equal(h.children.length,4);assert(h.children.every(x=>!x.isUserInteractionEnabled()));
  h.values.bounds=[0,0,844,390];s.tick();assert.equal(h.children[0].frame()[2],844);
  s.reduced=true;s.tick();assert(h.children.every(x=>x.backgroundColor().name==="systemBlue"));
  s.off();assert.equal(h.children.length,0);
});
test("23 · animations are not restarted on each scan",()=>{
  const c=view(),s=play(23,{SBAppSwitcherPageView:[c]},{round:true});const a=c.layer().animations;
  assert.equal(a.size,1);a.clear();s.tick();assert.equal(a.size,0);
  s.groups.SBAppSwitcherPageView=[];s.tick();assert(!c.clipsToBounds());s.groups.SBAppSwitcherPageView=[c];s.tick();
  assert.equal(a.size,1);s.off();assert.equal(a.size,0);
});
test("24 · top line accepts a battery value from the same window only",()=>{
  const win=obj(),other=obj(),v=view({bounds:[0,0,400,55]},{window:()=>win});
  const a=view({chargePercent:.5},{window:()=>win}),b=view({chargePercent:.2},{window:()=>other});
  const s=play(24,{STUIStatusBar:[v],_UIBatteryView:[b,a]},{gap:136});assert.equal(v.children.length,2);
  assert.equal(v.children[0].frame()[2],60);a.values.chargePercent=.1;s.tick();
  assert.equal(v.children[0].backgroundColor().name,"systemRed");s.off();assert.equal(v.children.length,0);
});
test("25 · no fake warning on start, one per threshold, then power connected",()=>{
  const home=view({bounds:[0,0,360,800]}),pin=view({chargePercent:.21},{isCharging:()=>plug});let plug=false;
  const s=play(25,{SBRootFolderView:[home],_UIBatteryView:[pin]});
  assert.equal(home.children.length,0);pin.values.chargePercent=.2;s.tick();assert.equal(home.children[0].text(),"Pin yếu  ·  20%");
  s.tick(6);assert.equal(home.children.length,0);plug=true;s.tick();assert.equal(home.children[0].text(),"Đã kết nối sạc  ·  20%");
  s.off();assert.equal(home.children.length,0);
});
test("26 · only pages, not the Dock. Motion stops on edit",()=>{
  const page=view({bounds:[0,0,360,560]}),dock=view(),s=play(26,{SBIconListView:[page,dock]},{effect:2});
  assert.equal(dock.layer().animations.size,0);assert.equal(Array.from(page.layer().animations.values())[0].path,"transform.translation.y");
  page.isEditing=()=>true;s.tick();assert.equal(page.layer().animations.size,0);s.off();
});
test("27 · keyboard background never examines any input",()=>{
  let taps=0;const dock=view({}, {input:()=>taps++,text:()=>taps++});
  const s=play(27,{UIKeyboardDockView:[dock]});assert.equal(dock.backgroundColor(),"black@1");
  s.set({black:false,opacity:56});assert.equal(dock.backgroundColor(),"systemBlue@0.56");assert.equal(taps,0);s.off();assert.equal(dock.backgroundColor(),null);
});
test("28 · monitor reports total memory and never claims free RAM",()=>{
  const v=view({bounds:[0,0,390,844]}),s=play(28,{SBRootFolderView:[v]});
  assert.equal(v.children[0].text(),"8.0 GiB  ·  6 lõi  ·  Hơi ấm");s.set({memory:false,cores:false,temp:false});
  assert.equal(v.children.length,0);s.off();
});
test("29 · cover only follows visible artwork, released after stop",()=>{
  const bg=view(),im=obj(),art=view({image:im}),host=view({},{backgroundView:()=>bg,artworkImageView:()=>art});
  const s=play(29,{MRUNowPlayingView:[host]});assert.equal(bg.children.length,1);assert.equal(bg.children[0].image(),im);assert.equal(bg.children[0].alpha(),.3);
  art.values.hidden=true;s.tick();assert.equal(bg.children.length,0);art.values.hidden=false;s.tick();s.off();assert.equal(bg.children.length,0);
});
test("30 · icon spacing does not compound, skips widgets and restores during edit",()=>{
  const rootType=obj(),iconType=obj(),root=view({},{ "isKindOfClass:":k=>k===rootType });
  const page=view({bounds:[0,0,360,600]},{superview:()=>root,"isKindOfClass:":()=>false});
  const v=view({center:[70,130],bounds:[0,0,65,74]},{"isKindOfClass:":k=>k===iconType});
  page.children.push(v);const s=play(30,{SBIconListView:[page]},{horizontal:90,vertical:90,offset:8},{SBIconView:iconType,SBRootFolderView:rootType});
  s.tick();assert.deepEqual(Array.from(v.center()),[81,155]);v.isEditing=()=>true;s.tick();assert.deepEqual(v.center(),[70,130]);
  v.isEditing=()=>false;v.isWidget=()=>true;s.tick();assert.deepEqual(v.center(),[70,130]);v.isWidget=()=>false;s.tick();s.off();
  assert.deepEqual(v.center(),[70,130]);
});
test("all new scripts · missing APIs, nil properties and repeated switching",()=>{
  for(let i=5;i<=packages.length;i++){
    const names=Array.from(packages[i-1].script.matchAll(/"(?:SB|MT|UI|_UI|MR|WG|STUI|CCUI|NC|BN|CS)[A-Za-z0-9_]+"/g),x=>x[0].slice(1,-1));
    const empty=obj(),unavailable={respondsToSelector_(){throw Error("unavailable")}};
    const groups=Object.fromEntries(names.filter(k=>!/^(UI(Color|Label|View|ImageView|Font|Accessibility))$/.test(k)).map(k=>[k,[empty,unavailable]]));
    const s=play(i,groups);s.tick();s.off();s.toggle(true);s.tick();s.off();
    assert.equal(s.logs.length,0,"script "+i);
  }
});
test("reused hashes are disambiguated, no overlays leak after 100 page transitions",()=>{
  const a=view({bounds:[0,0,400,830]},{hash:()=>7}),b=view({bounds:[0,0,375,795]},{hash:()=>7});
  const s=play(22,{SBRootFolderView:[a,b]});
  for(let i=0;i<100;i++){
    s.groups.SBRootFolderView=[i%2?a:b];s.tick();
    assert.equal(a.children.length,i%2?4:0);assert.equal(b.children.length,i%2?0:4);
  }
  s.off();assert.equal(a.children.length+b.children.length,0);
});
