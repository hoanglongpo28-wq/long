function refresh(){
  const titles=find("SBFolderTitleTextField","SBFolderTitleTextView","SBHFolderTitleTextField");
  for(const v of find("SBFolderView","SBFloatyFolderView")){
    const title=first(v,"titleTextField","folderNameTextField","_titleTextField","titleLabel");
    if(title)titles.push(title);
  }
  for(const v of titles){
    if(read(v,"isFirstResponder")||read(v,"isEditing"))continue;
    if(flag("tint",true))edit(v,"textColor","setTextColor:",accent());
    edit(v,"font","setFont:",font(num("size",28,15,40)));
    fade(v,num("opacity",100,15,100)/100);
  }
}
