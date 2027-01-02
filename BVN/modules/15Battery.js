function refresh(){
  for(const v of find("_UIBatteryView","STUIBatteryView","STUIStatusBarBatteryView","_UIStatusBarBatteryView")){
    if(!available(v))continue;
    const circle=flag("round"),paint=flag("paint");
    const native=has(v,"setShowsPercentage:")&&has(v,"showsPercentage");
    if(native&&!circle&&!paint){
      edit(v,"showsPercentage","setShowsPercentage:",true);
      continue;
    }
    const b=rect(v),charge=read(v,"chargePercent");
    if(!b||typeof charge!=="number"||!Number.isFinite(charge)||charge<0||charge>1||b[2]<12)continue;
    if(native)edit(v,"showsPercentage","setShowsPercentage:",false);
    const pct=Math.round(charge*100),size=num("size",10,7,14);
    const side=Math.min(b[2],Math.max(14,b[3],size+5));
    const box=circle?[(b[2]-side)/2,(b[3]-side)/2,side,side]:[0,0,b[2],b[3]];
    const l=label(v,"battery",box,String(pct),size,color("white"));
    if(!l)continue;
    const charging=read(v,"isCharging");
    const bg=paint?color(charging?"systemGreen":pct<=20?"systemRed":"systemBlue"):color("black");
    if(bg)send(l,"setBackgroundColor:",bg);
    send(l,"setClipsToBounds:",true);
    send(read(l,"layer"),"setCornerRadius:",circle?side/2:3);
  }
}
