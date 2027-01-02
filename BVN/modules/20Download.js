function refresh(){
  for(const item of find("SBIconView")){
    const icon=read(item,"icon");
    if(!icon||read(item,"isEditing")||!available(item))continue;
    const progress=first(icon,"installationProgress","downloadProgressObject");
    let p=read(progress,"fractionCompleted")??read(icon,"downloadProgress")??read(icon,"progressPercent");
    if(!Number.isFinite(p))continue;
    if(p>1&&p<=100&&has(icon,"progressPercent")&&!has(icon,"downloadProgress")&&!progress)p/=100;
    if(!(p>0&&p<1))continue;
    if(read(icon,"isDownloading")===false&&read(icon,"isInstalling")===false)continue;
    const img=first(item,"iconImageView","_iconImageView"),b=rect(img);
    if(!b||b[2]<32||b[2]>125||b[3]<32)continue;
    const w=b[2]-10;
    if(flag("number",true))chip(label(img,"percent",[5,b[3]/2-8,w,16],Math.floor(p*100)+"%",11,color("white")));
    if(flag("bar",true)){
      const back=overlay(img,"track","UIView",[5,b[3]-11,w,4]);
      chip(back,0.58);
      const bar=overlay(back,"fill","UIView",[0,0,w*p,4]);
      send(bar,"setBackgroundColor:",accent());
    }
  }
}
