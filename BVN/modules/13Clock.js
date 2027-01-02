function refresh(){
  const size=num("size",76,45,108),weight=flag("bold",true)?0.48:0;
  const digits=flag("mono",true)&&read(type("UIFont"),"monospacedDigitSystemFontOfSize:weight:",size,weight);
  for(const h of find("SBFLockScreenDateView","CSProminentTimeView","CSTimeView","SBFLockScreenDateSubtitleViewControllerView")){
    const v=first(h,"timeLabel","_timeLabel","timeTextLabel","_timeTextLabel");
    if(!v)continue;
    edit(v,"font","setFont:",digits||font(size,weight));
    if(flag("tint"))edit(v,"textColor","setTextColor:",accent());
  }
}
