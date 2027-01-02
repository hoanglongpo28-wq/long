function refresh(){
  for(const h of find("NCNotificationListCoalescingHeaderView","NCNotificationListSectionHeaderView","NCNotificationListCell","NCNotificationListCoalescingCell")){
    const b=rect(h);
    if(!b||!available(h)||read(h,"isExpanded")||b[2]<90||b[3]<22)continue;
    const n=read(h,"notificationCount")??read(h,"coalescedNotificationCount")??read(h,"stackCount")??read(h,"numberOfNotifications");
    if(!Number.isSafeInteger(n)||n<2)continue;
    const text=flag("limit",true)&&n>99?"99+":String(n);
    const l=label(h,"total",[flag("left")?8:b[2]-45,2,32,18],text,11,num("tone",0,0,7)===6?color("black"):color("white"));
    if(!l)continue;
    send(l,"setBackgroundColor:",accent());send(l,"setClipsToBounds:",true);send(read(l,"layer"),"setCornerRadius:",9);
  }
}
