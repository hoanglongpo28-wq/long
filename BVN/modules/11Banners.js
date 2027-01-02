function refresh(){
  for(const v of find("NCNotificationShortLookView","NCNotificationBannerView","BNBannerContainerView")){
    const bg=first(v,"backgroundView","materialView","_backgroundView","platterView");
    const surface=bg||v;
    round(surface,num("radius",24,4,40));
    if(bg&&!same(bg,v))fade(bg,num("opacity",86,40,100)/100);
    if(flag("tint"))edit(surface,"backgroundColor","setBackgroundColor:",read(accent(),"colorWithAlphaComponent:",0.20));
  }
}
