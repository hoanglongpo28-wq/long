from ctypes import CDLL,c_void_p,c_char_p,c_size_t,c_int,POINTER,byref,create_string_buffer,c_bool
from pathlib import Path
import json
lib=CDLL("libjavascriptcoregtk-4.1.so.0")
def link(name,rt,*args):
    f=getattr(lib,name)
    f.restype=rt
    f.argtypes=args
    return f
ptr=c_void_p
ctx=link("JSGlobalContextCreate",ptr,ptr)(None)
new=link("JSStringCreateWithUTF8CString",ptr,c_char_p)
free=link("JSStringRelease",None,ptr)
check=link("JSCheckScriptSyntax",c_bool,ptr,ptr,ptr,c_int,POINTER(ptr))
run=link("JSEvaluateScript",ptr,ptr,ptr,ptr,ptr,c_int,POINTER(ptr))
stringify=link("JSValueToStringCopy",ptr,ptr,ptr,POINTER(ptr))
length=link("JSStringGetMaximumUTF8CStringSize",c_size_t,ptr)
output=link("JSStringGetUTF8CString",c_size_t,ptr,c_char_p,c_size_t)
def value(v):
    s=stringify(ctx,v,None)
    n=length(s)
    buf=create_string_buffer(n)
    output(s,buf,n)
    free(s)
    return buf.value.decode()
def evaluate(name,code,only=False):
    ex=ptr()
    script=new(code.encode('utf8'))
    if not check(ctx,script,None,1,byref(ex)):
        raise RuntimeError(name+' '+value(ex))
    if not only:
        result=run(ctx,script,None,None,1,byref(ex))
        if ex.value:
            raise RuntimeError(name+' '+value(ex))
        print(name,value(result))
    else:
        print(name,'OK')
    free(script)
packages=json.load(open('repo.json'))['packages']
for p in packages:
    evaluate(p["id"],p["script"],True)
    code="""(function(){
    let cb,notify,tick,logs=[];
    const cls=()=>null,views=()=>[],pref=()=>null,onSwitch=f=>cb=f,onPrefs=f=>notify=f,
          every=(_,f)=>tick=f,log=m=>logs.push(m),traffic=()=>[0,0],whenGone=()=>{};
    """+p["script"]+"""
    tick();cb(false);notify();cb(true);tick();cb(false);
    if(logs.length)throw Error(logs.join(" / "));
    return "ready";})()"""
    evaluate(p["name"],code)
ui=Path("ui.test.js").read_text()
evaluate("UI fixtures on JavaScriptCore", """(function(){
let hits=0;
const assert=(x,msg)=>{if(!x)throw Error(msg||"assertion failed")};
assert.equal=(a,b,m)=>assert(a===b,m||String(a)+" !== "+String(b));
assert.deepEqual=(a,b,m)=>assert.equal(JSON.stringify(a),JSON.stringify(b),m);
assert.match=(a,r)=>assert(r.test(a),a);
function test(name,fn){try{fn();hits++}catch(e){throw Error(name+" / "+e)}}
const vm={runInNewContext(src,ctx){Function(...Object.keys(ctx),src)(...Object.values(ctx))}};
const packages="""+json.dumps(packages,ensure_ascii=False)+";\n"+ui[ui.index("let next=0;"):]+"""
return hits+" cases";
})()""")
source=Path('modules/lunar.js').read_text()
evaluate("calendar continuity", """(function(){"""+source+"""
let prev=null,days=0;
for(let t=Date.UTC(2000,0,1); t<Date.UTC(2051,0,1);t+=86400000){
 const day=lunar(t);
 if(day[0]<1||day[0]>30||day[1]<1||day[1]>12)throw Error("range "+new Date(t).toISOString());
 if(prev && (day[0]===1?(prev[0]<29||day[1]!== (day[2]?prev[1]:prev[1]%12+1)):(day[0]!==prev[0]+1||prev[1]!==day[1]||prev[2]!==day[2])))throw Error("transition "+new Date(t).toISOString());
 prev=day;days++;
}
return days+" days";})()""")
link("JSGlobalContextRelease",None,ptr)(ctx)
