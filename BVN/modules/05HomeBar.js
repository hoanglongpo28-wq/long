function refresh(){
  let pills=find("MTLumaDodgePillView","MTStaticColorPillView");
  if(!pills.length)for(const h of find("SBHomeIndicatorView","SBFluidSwitcherHomeGrabberView")){
    const p=first(h,"pillView","homeIndicatorView","_pillView");
    if(p)pills.push(p);
  }
  for(const p of pills){
    const b=rect(p);
    if(!b||b[2]<25||b[3]>18||b[3]>b[2]/3)continue;
    const parent=rect(read(p,"superview"));
    const w=num("width",87,45,140)/100,h=num("height",110,60,190)/100;
    if(w!==1||h!==1){
      edit(p,"bounds","setBounds:",old=>[old[0],old[1],Math.min(old[2]*w,parent?Math.max(old[2],parent[2]):260),Math.min(16,old[3]*h)]);
      const now=rect(p);
      if(now)round(p,now[3]/2);
    }
    if(!flag("tint",true))continue;
    if(has(p,"pillColor")&&has(p,"setPillColor:"))edit(p,"pillColor","setPillColor:",accent());
    else edit(p,"backgroundColor","setBackgroundColor:",accent());
  }
}
