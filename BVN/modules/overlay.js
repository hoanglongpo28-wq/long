function overlay(parent,key,klass,frame){
  if(!parent||!frame||!frame.every(Number.isFinite)||frame[2]<=0||frame[3]<=0)return;
  const e=track(parent,"overlay."+key,()=>{
    const item=read(read(type(klass==="rotor"?"UIView":klass),"alloc"),"initWithFrame:",frame);
    if(!item||!has(item,"removeFromSuperview")||!send(item,"setUserInteractionEnabled:",false))return;
    send(item,"setIsAccessibilityElement:",false);
    if(!send(parent,"addSubview:",item))return;
    try{whenGone(item,"setHidden:",1)}catch(_){}
    return {item,undo:r=>send(r.item,"removeFromSuperview")};
  });
  if(!e)return;
  const v=e.item;
  if(has(v,"superview")&&!same(read(v,"superview"),parent))send(parent,"addSubview:",v);
  if(klass==="rotor"){
    send(v,"setBounds:",[0,0,frame[2],frame[3]]);
    send(v,"setCenter:",[frame[0]+frame[2]/2,frame[1]+frame[3]/2]);
  }else if(!same(frame,read(v,"frame")))send(v,"setFrame:",frame);
  return v;
}
function label(parent,key,frame,text,size,ink){
  const v=overlay(parent,key,"UILabel",frame);
  if(!v)return;
  if(read(v,"text")!==text)send(v,"setText:",text);
  send(v,"setTextAlignment:",1);
  send(v,"setAdjustsFontSizeToFitWidth:",true);
  send(v,"setMinimumScaleFactor:",0.62);
  const f=font(size,0.52);
  if(f)send(v,"setFont:",f);
  if(ink)send(v,"setTextColor:",ink);
  return v;
}
function chip(v,opacity=0.68){
  if(!v)return;
  const bg=read(color("black"),"colorWithAlphaComponent:",opacity);
  if(bg)send(v,"setBackgroundColor:",bg);
  send(read(v,"layer"),"setCornerRadius:",5);
  send(v,"setClipsToBounds:",true);
}
