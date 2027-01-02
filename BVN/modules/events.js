// Coalesce arrivals and let UIKit finish laying out transient controls first.
if(typeof hook==="function" && typeof after==="function"){
  for(const n of @WATCH@){
    const t=type(n);
    if(!read(t,"instancesRespondToSelector:","didMoveToWindow"))continue;
    try{hook(n,"didMoveToWindow",(self,orig)=>{
      orig();
      if(enabled&&!scheduled){
        scheduled=true;
        after(0.04,()=>{scheduled=false;if(enabled)update();});
      }
    })}catch(_){}
  }
}
