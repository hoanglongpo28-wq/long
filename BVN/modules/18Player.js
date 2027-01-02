function refresh(){
  for(const panel of find("MRUNowPlayingView","MRUNowPlayingControlsView","MRUControlCenterView","MediaControlsPanelView","CSMediaControlsView","MRUArtworkView")){
    const bg=first(panel,"backgroundView","materialView","_backgroundView","platterBackgroundView");
    if(bg&&!same(panel,bg)&&!same(bg,read(panel,"contentView")))fade(bg,num("opacity",0,0,100)/100);
    const art=first(panel,"artworkImageView","artworkView","_artworkView")||first(read(panel,"headerView"),"artworkView","artworkImageView");
    if(!art||!available(art))continue;
    round(art,num("radius",18,0,60));
    if(flag("spin"))motion(art,"disc","transform.rotation.z",0,Math.PI*2,9,2);
  }
}
