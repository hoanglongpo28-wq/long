function refresh(){
  for(const card of find("SBAppSwitcherPageView","SBFluidSwitcherItemContainer","SBAppSwitcherReusableSnapshotView")){
    if(!available(card))continue;
    const content=first(card,"snapshotView","pageView")||card;
    if(flag("round"))round(content,num("radius",24,8,42));
    const from=num("size",91,75,100)/100;
    if(from<1)motion(content,"arrive","transform.scale",from,1,num("time",260,150,600)/1000,1);
  }
}
