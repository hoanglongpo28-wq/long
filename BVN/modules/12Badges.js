function refresh(){
  const badges=find("SBIconBadgeView","SBHIconBadgeView");
  if(!badges.length)for(const v of find("SBIconView")){
    const b=first(v,"badgeView","_badgeView");if(b)badges.push(b);
  }
  for(const b of badges){
    if(!available(b))continue;
    if(has(b,"setBadgeColor:")&&has(b,"badgeColor")){
      edit(b,"badgeColor","setBadgeColor:",accent());
      continue;
    }
    const bg=first(b,"backgroundView","_backgroundView")||b;
    const box=rect(bg);
    if(!box||box[3]>52)continue;
    const tint=overlay(bg,"tint","UIView",box);
    if(!tint)continue;
    const c=accent();
    if(c)send(tint,"setBackgroundColor:",c);
    send(tint,"setAlpha:",num("strength",32,10,55)/100);
    send(read(tint,"layer"),"setCornerRadius:",Math.min(box[2],box[3])/2);
  }
}
