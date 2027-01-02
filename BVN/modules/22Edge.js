function refresh(){
  const rotate=flag("cycle")&&!read(type("UIAccessibility"),"isReduceMotionEnabled")&&!read(read(type("NSProcessInfo"),"processInfo"),"isLowPowerModeEnabled");
  let roots=find("SBRootFolderView");
  if(!roots.length)roots=find("SBHomeScreenView");
  for(const h of roots){
    const b=rect(h);if(!available(h)||!b||b[2]<200||b[3]<200)continue;
    const w=b[2],height=b[3],width=num("width",2,1,6),alpha=num("opacity",75,10,100)/100;
    const frames=[[0,0,w,width],[w-width,width,width,height-width*2],[0,height-width,w,width],[0,width,width,height-width*2]];
    for(let i=0;i<4;i++){
      const strip=overlay(h,"side"+i,"UIView",frames[i]);
      const shade=rotate?color(["systemPink","systemPurple","systemBlue","systemTeal"][(i+Math.floor(Date.now()/4000))%4]):accent();
      if(shade)send(strip,"setBackgroundColor:",shade);
      send(strip,"setAlpha:",alpha);
    }
  }
}
