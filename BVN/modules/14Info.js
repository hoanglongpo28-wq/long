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
