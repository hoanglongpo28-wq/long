function refresh(){
  for(const v of find("CCUIContentModuleContainerView","CCUIModuleContainerView","CCUIContentModuleBackgroundView")){
    if(read(v,"isExpanded"))continue;
    const bg=first(v,"backgroundView","_backgroundView","materialView","moduleBackgroundView");
    round(bg||v,num("radius",18,0,45));
    if(!bg||same(bg,v))continue;
    fade(bg,num("opacity",84,25,100)/100);
    if(flag("tint"))edit(bg,"backgroundColor","setBackgroundColor:",read(accent(),"colorWithAlphaComponent:",0.25));
  }
}
