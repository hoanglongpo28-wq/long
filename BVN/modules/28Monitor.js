function refresh(){
  const sys=read(type("NSProcessInfo"),"processInfo"),parts=[];
  const ram=read(sys,"physicalMemory"),cores=read(sys,"activeProcessorCount"),temp=read(sys,"thermalState");
  if(flag("memory",true)&&Number.isFinite(ram)&&ram>0)parts.push((ram/1073741824).toFixed(1)+" GiB");
  if(flag("cores",true)&&Number.isInteger(cores)&&cores>0)parts.push(cores+" lõi");
  if(flag("temp",true)&&Number.isInteger(temp)&&temp>=0&&temp<=3)parts.push(["Bình thường","Hơi ấm","Nóng","Quá nóng"][temp]);
  if(!parts.length)return;
  for(const root of find("SBRootFolderView")){
    const b=rect(root);
    if(!available(root)||!b||b[2]<180)continue;
    const w=Math.min(b[2]-24,parts.length*80+14);
    const t=label(root,"device",[(b[2]-w)/2,Math.min(b[3]-22,num("y",64,0,300)),w,20],parts.join("  ·  "),11,color("white"));
    if(flag("chip",true))chip(t,0.55);
  }
}
