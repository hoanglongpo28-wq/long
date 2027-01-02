function refresh(){
  for(const page of find("SBIconListView")){
    const b=rect(page);
    if(!b||b[3]<200||!available(page)||read(page,"isEditing"))continue;
    const i=Math.round(num("effect",0,0,2)),path=["transform.rotation.z","transform.scale","transform.translation.y"][i];
    motion(page,"appear",path,[-0.055,0.9,24][i],i===1?1:0,num("duration",350,150,800)/1000,1);
  }
}
