function refresh(){
  const iconType=type("SBIconView"),rootType=type("SBRootFolderView");
  if(!iconType||!rootType)return;
  for(const page of find("SBIconListView")){
    const b=rect(page);if(!b||b[3]<250||!available(page)||read(page,"isEditing"))continue;
    let host=page,root=false;
    for(let i=0;i<10&&host;i++){
      if(read(host,"isKindOfClass:",rootType)){root=true;break}
      const folder=type("SBFloatyFolderView");
      if(folder&&read(host,"isKindOfClass:",folder))break;
      host=read(host,"superview");
    }
    if(!root)continue;
    const icons=(read(page,"subviews")||[]).filter(v=>read(v,"isKindOfClass:",iconType));
    if(!icons.length||icons.some(v=>{
      const size=rect(v);return !size||size[2]>112||size[3]>125||read(v,"isEditing")||read(v,"isDragging")||read(v,"isWidget");
    }))continue;
    const sx=num("horizontal",95,85,104)/100,sy=num("vertical",96,85,104)/100,dy=num("offset",0,-30,30);
    for(const icon of icons){
      const box=rect(icon);
      edit(icon,"center","setCenter:",o=>{
        if(!Array.isArray(o)||o.length!==2||!o.every(Number.isFinite))return;
        const x=(o[0]-b[2]/2)*sx+b[2]/2,y=(o[1]-b[3]/2)*sy+b[3]/2+dy;
        return [Math.min(b[2]-box[2]/2,Math.max(box[2]/2,x)),Math.min(b[3]-box[3]/2,Math.max(box[3]/2,y))];
      });
    }
  }
}
