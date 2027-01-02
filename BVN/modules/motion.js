function motion(view,key,path,from,to,seconds,cycles){
  if(read(type("UIAccessibility"),"isReduceMotionEnabled")||read(read(type("NSProcessInfo"),"processInfo"),"isLowPowerModeEnabled"))return;
  const layer=read(view,"layer"),id="vn.long.@KEY@."+key;
  if(!has(layer,"addAnimation:forKey:")||!has(layer,"removeAnimationForKey:"))return;
  const entry=track(layer,id,()=>({undo:v=>send(v.v,"removeAnimationForKey:",id)}));
  if(!entry||entry.started&&(cycles===1||read(layer,"animationForKey:",id)))return;
  const a=read(type("CABasicAnimation"),"animationWithKeyPath:",path);
  if(!a||!send(a,"setFromValue:",from)||!send(a,"setToValue:",to)||!send(a,"setDuration:",seconds))return;
  if(cycles>1)send(a,"setRepeatCount:",cycles);
  entry.started=send(layer,"addAnimation:forKey:",a,id);
}
