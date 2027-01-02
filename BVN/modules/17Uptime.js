function refresh(){
  const uptime=read(read(type("NSProcessInfo"),"processInfo"),"systemUptime");
  if(!Number.isFinite(uptime)||uptime<0)return;
  const day=Math.floor(uptime/86400),hour=Math.floor(uptime/3600)%24,min=Math.floor(uptime/60)%60;
  const text=(flag("short")?"":"Hoạt động  ")+(day?day+"n ":"")+hour+"g "+String(min).padStart(2,"0")+"p";
  let heads=find("CCUIHeaderPocketView","CCUIHeaderPocketContainerView");
  if(!heads.length)heads=find("CCUIScrollView");
  for(const h of heads){
    const b=rect(h);
    if(!b||!available(h)||b[2]<160)continue;
    const width=flag("short")?95:156;
    const l=label(h,"uptime",[(b[2]-width)/2,num("shift",1,-12,45),width,18],text,num("size",11,9,14),color("white"));
    chip(l,0.48);
  }
}
