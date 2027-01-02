function refresh(){
  for(const dock of find("UIKeyboardDockView","UIKeyboardDockBackgroundView","UIKeyboardBackgroundView")){
    const surface=first(dock,"backgroundView","_backgroundView")||dock;
    const c=flag("black",true)?color("black"):accent();
    edit(surface,"backgroundColor","setBackgroundColor:",read(c,"colorWithAlphaComponent:",num("opacity",100,15,100)/100));
  }
}
