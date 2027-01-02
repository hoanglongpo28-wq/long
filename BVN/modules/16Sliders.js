function refresh(){
  for(const v of find("CCUIContinuousSliderView","CCUIBaseSliderView","CCUISliderView")){
    const b=rect(v),val=read(v,"value");
    if(!available(v)||!b||b[2]<28||b[3]<45||typeof val!=="number"||!Number.isFinite(val))continue;
    const lo=read(v,"minimumValue")??0,hi=read(v,"maximumValue")??1;
    if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo||val<lo||val>hi)continue;
    const text=Math.round((val-lo)*100/(hi-lo))+"%";
    const w=Math.min(50,b[2]-4),h=num("size",13,9,19)+6;
    const l=label(v,"pct",[(b[2]-w)/2,flag("top",true)?7:b[3]-h-6,w,h],text,h-6,color("white"));
    if(flag("chip",true))chip(l,0.54);
  }
}
