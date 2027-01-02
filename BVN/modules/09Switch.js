function refresh(){
  for(const v of find("UISwitch")){
    const dark=read(read(v,"traitCollection"),"userInterfaceStyle")===2;
    const tone=flag("adaptive")?color(dark?"systemIndigo":"systemOrange"):accent();
    edit(v,"onTintColor","setOnTintColor:",tone);
    if(flag("thumb",true)){
      const light=flag("adaptive")?dark:num("tone",0,0,7)!==6;
      edit(v,"thumbTintColor","setThumbTintColor:",color(light?"white":"black"));
    }
  }
}
