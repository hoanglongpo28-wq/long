function refresh(){
  for(const v of find("WGWidgetPlatterView","SBHWidgetWrapperView","SBHWidgetView","SBHWidgetStackView","SBHWidgetBackgroundView")){
    const bg=first(v,"backgroundView","_backgroundView","platterBackgroundView","materialView");
    if(!bg||same(v,bg)||same(bg,read(v,"contentView")))continue;
    const a=num("opacity",0,0,100)/100;
    fade(bg,a);
    if(a>0)round(bg,num("radius",22,0,38));
  }
  for(const b of find("WGWidgetPlatterBackgroundView","SBHWidgetBackgroundView")){
    fade(b,num("opacity",0,0,100)/100);
  }
}
