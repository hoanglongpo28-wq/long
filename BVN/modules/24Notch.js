function refresh(){
  for(const bar of find("STUIStatusBar","STUIStatusBarView","_UIStatusBar","UIStatusBar","STUIStatusBarForegroundView")){
    const b=rect(bar);
    if(!b||!available(bar)||b[2]<255||b[3]>120)continue;
    let p;
    for(const battery of find("_UIBatteryView","STUIBatteryView","STUIStatusBarBatteryView","_UIStatusBarBatteryView")){
      if(!same(read(bar,"window"),read(battery,"window")))continue;
      const value=read(battery,"chargePercent");
      if(Number.isFinite(value)&&value>=0&&value<=1){p=value;break;}
    }
    if(p==null||p===0)continue;
    const gap=num("gap",146,60,230),width=num("width",3,1,6),half=(b[2]-gap)/2-12;
    if(half<8)continue;
    for(const dir of [-1,1]){
      const len=half*p,x=b[2]/2+(dir===1?gap/2:-gap/2-len);
      const stripe=overlay(bar,"rail"+dir,"UIView",[x,1,len,width]);
      send(stripe,"setBackgroundColor:",flag("low",true)&&p<=.20?color("systemRed"):accent());
      send(read(stripe,"layer"),"setCornerRadius:",width/2);
    }
    break;
  }
}
