/*
Calendar arithmetic adapted from FelixTNG/vn-lunar-calendar, algorithms.rs
Commit 0c78c737ff83620a80877f674197d82ef846401c
MIT License

Copyright (c) 2026 Felix

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
// Gregorian midnight at UTC+7, integer Julian day. Recalculate once per local day.
let lastDay,al;
function lunar(ms){
  const days=Math.floor((ms+7*3600000)/86400000);
  if(lastDay===days)return al;
  const jd=days+2440588,year=new Date(days*86400000).getUTCFullYear();
  const cycle=29.530588853,origin=2415021.076998695,shift=0.5+7/24;
  const sin=x=>Math.sin(x*Math.PI/180);
  function moon(n){
    const t=n/1236.85,u=t*t,w=t*u;
    const m=359.2242+29.10535608*n-0.0000333*u-0.00000347*w;
    const l=306.0253+385.81691806*n+0.0107306*u+0.00001236*w;
    const f=21.2964+390.67050646*n-0.0016528*u-0.00000239*w;
    const base=2415020.75933+29.53058868*n+0.0001178*u-0.000000155*w;
    const correction=0.00033*sin(166.56+132.87*t-0.009173*u)
      +(0.1734-0.000393*t)*sin(m)+0.0021*sin(2*m)-0.4068*sin(l)+0.0161*sin(2*l)-0.0004*sin(3*l)
      +0.0104*sin(2*f)-0.0051*sin(m+l)-0.0074*sin(m-l)+0.0004*(sin(2*f+m)-sin(2*f-m))
      -0.0006*sin(2*f+l)+0.001*sin(2*f-l)+0.0005*sin(2*l+m);
    return Math.floor(base+correction+shift-(-0.000278+0.000265*t+0.000262*u));
  }
  function term(day){
    const t=(day-shift-2451545)/36525,u=t*t;
    const m=357.52910+35999.05030*t-0.0001559*u-0.00000048*u*t;
    const lng=280.46645+36000.76983*t+0.0003032*u
      +(1.914600-0.004817*t-0.000014*u)*sin(m)+(0.019993-0.000101*t)*sin(2*m)+0.000290*sin(3*m);
    return Math.floor(((lng%360)+360)%360/30);
  }
  function winter(y){
    const i=Math.floor((Date.UTC(y,11,31)/86400000+2440588-2415021)/cycle);
    return term(moon(i))>=9?i-1:i;
  }
  let k=Math.floor((jd-origin)/cycle);
  if(moon(k)>jd)k--;
  if(moon(k+1)<=jd)k++;
  let start=winter(year),end;
  if(k<start){end=start;start=winter(year-1)}else end=winter(year+1);
  let m=k-start+11,leap=false;
  if(end-start>12){
    for(let i=start+1;i<end;i++){
      if(term(moon(i))!==term(moon(i+1)))continue;
      if(k>=i)m--;
      leap=k===i;break;
    }
  }
  lastDay=days;
  al=[jd-moon(k)+1,(m-1)%12+1,leap];
  return al;
}
