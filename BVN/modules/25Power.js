let previous,until=0,message="";
function refresh(){
  let value,plug;
  for(const v of find("_UIBatteryView","STUIBatteryView","STUIStatusBarBatteryView","_UIStatusBarBatteryView")){
    const p=read(v,"chargePercent");
    if(Number.isFinite(p)&&p>=0&&p<=1){value=Math.round(p*100);plug=read(v,"isCharging");break;}
  }
  if(value==null){previous=null;until=0;return}
  const threshold=num("threshold",20,5,50),now=Date.now();
  let title;
  if(previous&&now-previous.time<12000){
    if(previous.value>threshold&&value<=threshold&&!plug)title="Pin yếu";
    if(flag("charging",true)&&plug!=null&&previous.plug!=null&&!!plug!==!!previous.plug)title=plug?"Đã kết nối sạc":"Đã ngắt sạc";
  }
  previous={value,plug,time:now};
  if(title){message=title+"  ·  "+value+"%";until=now+num("duration",6,2,14)*1000;}
  if(now>=until)return;
  for(const root of find("SBRootFolderView")){
    const b=rect(root);if(!available(root)||!b||b[2]<220)continue;
    chip(label(root,"power",[(b[2]-208)/2,70,208,36],message,14,color("white")),0.83);
  }
}
