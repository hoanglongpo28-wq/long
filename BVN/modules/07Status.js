function refresh(){
  for(const [key,classes] of [
    ["cell",["STUIStatusBarCellularSignalView","_UIStatusBarCellularSignalView","UIStatusBarSignalStrengthItemView"]],
    ["wifi",["STUIStatusBarWifiSignalView","_UIStatusBarWifiSignalView","UIStatusBarWifiSignalView"]],
    ["battery",["_UIBatteryView","STUIBatteryView","STUIStatusBarBatteryView","_UIStatusBarBatteryView"]]
  ]){
    if(!flag(key,key==="cell"))continue;
    for(const v of find(...classes))edit(v,"isHidden","setHidden:",true);
  }
}
