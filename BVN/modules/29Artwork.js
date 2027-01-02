function refresh(){
  for(const panel of find("MRUControlCenterView","MRUNowPlayingView","MediaControlsPanelView","MRUNowPlayingControlsView")){
    if(!available(panel))continue;
    const bg=first(panel,"backgroundView","materialView","platterBackgroundView");
    const artwork=first(panel,"artworkImageView","artworkView")||first(read(panel,"headerView"),"artworkView","artworkImageView");
    const img=first(artwork,"imageView","artworkImageView")||artwork;
    const b=rect(bg);
    if(!b||!available(img)||!available(artwork)||!available(bg)||same(bg,panel))continue;
    const cover=read(img,"image");
    if(!cover)continue;
    const layer=overlay(bg,"cover","UIImageView",b);
    if(!layer)continue;
    if(!same(read(layer,"image"),cover))send(layer,"setImage:",cover);
    send(layer,"setContentMode:",2);send(layer,"setClipsToBounds:",true);
    send(layer,"setAlpha:",num("intensity",30,10,60)/100);
    send(read(layer,"layer"),"setCornerRadius:",num("radius",20,0,40));
  }
}
