function refresh(){
  const d=new Date(Date.now()),mins=d.getMinutes()+d.getSeconds()/60;
  for(const host of find("SBFLockScreenDateView")){
    const b=rect(host);if(!b||b[2]<150||!available(host))continue;
    const s=num("size",44,32,78),r=s/2;
    const y=(b[3]-s)/2+num("dy",0,-55,60);
    const face=overlay(host,"dial","UIView",[flag("right",true)?b[2]-s-6:6,y,s,s]);
    if(!face)continue;
    chip(face,0.52);send(read(face,"layer"),"setCornerRadius:",r);
    for(let n=0;n<4;n++){
      const t=n*Math.PI/2;
      const tick=overlay(face,"mark"+n,"UIView",[r-1+(r-4)*Math.sin(t),r-1-(r-4)*Math.cos(t),2,2]);
      send(tick,"setBackgroundColor:",color("white"));
    }
    function hand(key,portion,l,w,c){
      const t=portion*2*Math.PI;
      const outer=overlay(face,key,"rotor",[0,0,s,s]);
      if(!outer)return;
      const line=overlay(outer,"line","UIView",[r-w/2,r-l,w,l+w/2]);
      send(line,"setBackgroundColor:",c);
      send(read(line,"layer"),"setCornerRadius:",w/2);
      send(outer,"setTransform:",[Math.cos(t),Math.sin(t),-Math.sin(t),Math.cos(t),0,0]);
    }
    hand("hour",(d.getHours()+mins/60)/12,r*.48,3,color("white"));
    hand("minute",mins/60,r*.74,2,accent());
    const dot=overlay(face,"hub","UIView",[r-2,r-2,4,4]);
    send(dot,"setBackgroundColor:",color("white"));send(read(dot,"layer"),"setCornerRadius:",2);
  }
}
