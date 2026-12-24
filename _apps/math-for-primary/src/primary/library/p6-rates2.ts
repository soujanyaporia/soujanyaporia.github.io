import {define,type Maker,type Pattern} from './define';
import {figure,table,type FigureItem,type Pt} from './figure';
import {NAMES,fraction,gcd,num,plain,two} from '../core/kit';

/** Rates that change, repeat or compare, and working with lengths of time. */
const clock=(t:number)=>`${Math.floor(t/60)%12||12}.${String(t%60).padStart(2,'0')} ${t%1440<720?'am':'pm'}`;
const span=(t:number)=>t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${t/60} h`;

/** An open tank seen from the front and a little from the right, drawn to scale with its water. */
function tank(x:number,l:number,w:number,h:number,level:number):FigureItem[]{
 const d:Pt=[w*.45,w*.35],p=(px:number,py:number,back=false):Pt=>[x+px+(back?d[0]:0),py+(back?d[1]:0)];
 return [
  {k:'poly',p:[p(0,0),p(l,0),p(l,level),p(0,level)],fill:'c'},
  {k:'poly',p:[p(l,0),p(l,0,true),p(l,level,true),p(l,level)],fill:'c'},
  {k:'poly',p:[p(0,level),p(l,level),p(l,level,true),p(0,level,true)],fill:'c',thin:true},
  {k:'poly',p:[p(0,0),p(l,0),p(l,h),p(0,h)]},
  {k:'line',p:[p(0,h),p(0,h,true),p(l,h,true),p(l,h)]},
  {k:'line',p:[p(l,0),p(l,0,true),p(l,h,true)]},
  {k:'line',p:[p(0,0),p(0,0,true),p(l,0,true)],dash:true},
  {k:'line',p:[p(0,0,true),p(0,h,true)],dash:true},
 ];
}
const lengthSide=(x:number,l:number):FigureItem=>({k:'side',a:[x,0],b:[x+l,0],t:`${l} cm`,flip:true});
const widthSide=(x:number,l:number,w:number):FigureItem=>({k:'side',a:[x+l,0],b:[x+l+w*.45,w*.35],t:`${w} cm`,flip:true});
const heightSide=(x:number,h:number):FigureItem=>({k:'side',a:[x,0],b:[x,h],t:`${h} cm`,bar:true});

function stages(m:Maker){
 const r=m.r,v=m.variant(4);
 if(v<2){
  const {a,b,d,t}=m.until(()=>({a:r.int(3,12)/2,b:r.int(3,12)/2,d:r.int(2,6),t:r.int(4,16)}),x=>x.a!==x.b);
  const first=a*d,cap=first+(a+b)*t,story=[`An empty tank holds ${num(cap)} litres of water. Tap A lets in ${a} litres per minute. Tap B lets in ${b} litres per minute.`,`Tap A was turned on first. Tap B was turned on ${d} minutes later. Both taps stayed on until the tank was full.`];
  const steps:[string,string][]=[['Find the water from Tap A while it ran alone.',`${a} × ${d} = ${plain(first)} litres`],['Find the water still needed.',`${num(cap)} − ${plain(first)} = ${plain(cap-first)} litres`],['Find how long both taps ran together.',`${plain(cap-first)} ÷ (${a} + ${b}) = ${t} min`]];
  const common={context:story,clue:'Split the filling into two stages: one tap alone, then both taps.',start:`First find how much water Tap A let in during the ${d} minutes.`};
  return v===0?m.ask({...common,ask:'How much water came from Tap B?',answer:b*t,unit:'ℓ',steps:[...steps,['Find the water from Tap B.',`${b} × ${t} = ${plain(b*t)} litres`]],
    slips:[{value:a*(d+t),slip:'the water from Tap A was given',say:'That is the water from Tap A. The question asks about Tap B.'},{value:b*(d+t),slip:'Tap B was counted for the whole time',say:`Tap B started ${d} minutes late. It did not run the whole time.`}]})
   :m.ask({...common,ask:'How many minutes did it take to fill the tank?',answer:d+t,unit:'min',steps:[...steps,['Add the first stage.',`${d} + ${t} = ${d+t} min`]],
    slips:[{value:t,slip:'the first stage was left out',say:`That is only the time with both taps. Add the ${d} minutes Tap A ran alone.`},{value:cap/(a+b),slip:'both taps were used from the start',say:`Tap B was not on at the start. Work out the first ${d} minutes on their own.`}]});
 }
 if(v===2){
  const p=r.int(3,9)*5,q=p+r.int(1,5)*5,d=r.int(4,15),t=r.int(5,30),total=p*d+q*t,thing=r.pick(['bottle caps','buttons','paper cups','stickers']);
  return m.ask({ask:'How many minutes did the whole order take?',answer:d+t,unit:'min',context:[`A machine had to make ${num(total)} ${thing}. It made ${p} ${thing} per minute for the first ${d} minutes.`,`Then it was set to make ${q} ${thing} per minute until the order was done.`],
   clue:'The rate changes once, so work out each stage separately.',start:`Find how many ${thing} were made in the first ${d} minutes.`,
   steps:[['Find the number made in the first stage.',`${p} × ${d} = ${num(p*d)}`],['Find the number still to be made.',`${num(total)} − ${num(p*d)} = ${num(q*t)}`],['Find the time at the new rate.',`${num(q*t)} ÷ ${q} = ${t} min`],['Add the two times.',`${d} + ${t} = ${d+t} min`]],
   slips:[{value:t,slip:'the first stage was left out',say:`Add the first ${d} minutes too.`},{value:total/q,slip:'one rate was used for everything',say:`The machine made only ${p} per minute at the start.`}]});
 }
 const {l,w,h1,h2,a,b,t1,t2}=m.until(()=>{const l=r.pick([40,50,60,80]),w=r.pick([20,25,30,40,50]),h1=r.int(2,6)*5,h2=r.int(2,6)*5,a=r.pick([2,3,4,5,6,8]),b=r.pick([2,3,4,5,6,8]);return {l,w,h1,h2,a,b,t1:l*w*h1/1000/a,t2:l*w*h2/1000/(a+b)};},x=>Number.isInteger(x.t1)&&Number.isInteger(x.t2)&&x.t1>1&&x.t2>1);
 const H=h1+h2,v1=l*w*h1/1000,v2=l*w*h2/1000;
 return m.ask({ask:'How many minutes did it take to fill the tank completely?',answer:t1+t2,unit:'min',context:[`A rectangular tank is ${l} cm long, ${w} cm wide and ${H} cm high. It was empty at first.`,`Tap A let in ${a} litres of water per minute. When the water was ${h1} cm deep, Tap B was also turned on. Tap B let in ${b} litres per minute.`],
  clue:'The rate changes when the water reaches a certain height. Find the volume of each layer.',start:`Find the volume of the bottom layer, ${h1} cm deep, in litres.`,
  steps:[['Find the volume of the bottom layer.',`${l} × ${w} × ${h1} = ${num(v1*1000)} cm³ = ${plain(v1)} litres`],['Find the time for Tap A to fill it.',`${plain(v1)} ÷ ${a} = ${t1} min`],['Find the volume of the top layer.',`${l} × ${w} × ${h2} = ${num(v2*1000)} cm³ = ${plain(v2)} litres`],['Both taps fill the top layer.',`${plain(v2)} ÷ (${a} + ${b}) = ${t2} min`],['Add the two times.',`${t1} + ${t2} = ${t1+t2} min`]],
  slips:[{value:(v1+v2)/(a+b),slip:'both taps were used from the start',say:`Only Tap A was on until the water was ${h1} cm deep.`},{value:(v1+v2)/a,slip:'Tap B was forgotten',say:'Tap B helps to fill the top part. Add its rate there.'}]});
}

function intervals(m:Maker){
 const r=m.r,v=m.variant(3);
 if(v===0){
  const names=['News','Sports','Movie','Quiz Show'],{start,len,i,j}=m.until(()=>{const len=[r.int(4,9)*5,r.int(9,18)*5,r.int(17,27)*5,r.int(6,14)*5],[i,j]=r.shuffle([0,1,2,3]);return {start:r.int(96,180)*5,len,i,j};},x=>x.len[x.i]-x.len[x.j]>=10);
  const at=len.reduce((s,d)=>[...s,s[s.length-1]+d],[start]),diff=len[i]-len[j];
  return m.ask({ask:`How many minutes longer is the ${names[i]} programme than the ${names[j]} programme?`,answer:diff,unit:'min',context:['Each programme starts as soon as the one before it ends.'],
   picture:table('Television guide',['Start time','Programme'],[...names,'Cartoons'].map((n,k)=>[clock(at[k]),n])),
   clue:'A programme ends when the next one starts.',start:`The ${names[i]} programme starts at ${clock(at[i])}. Find when the next programme starts.`,
   steps:[[`Find how long the ${names[i]} programme lasts.`,`${clock(at[i])} to ${clock(at[i+1])} = ${len[i]} min`],[`Find how long the ${names[j]} programme lasts.`,`${clock(at[j])} to ${clock(at[j+1])} = ${len[j]} min`],['Subtract the shorter time from the longer time.',`${len[i]} − ${len[j]} = ${diff} min`]],
   slips:[{value:len[i],slip:'only one length was found',say:`That is how long the ${names[i]} programme lasts. Take away the length of the other one.`},{value:len[i]+len[j],slip:'the lengths were added',say:'“How much longer” asks for the difference. Subtract.'}]});
 }
 if(v===1){
  const name=r.pick(NAMES),a=r.int(1,2)*60+r.int(1,11)*5,b=r.int(5,11)*5,start=r.int(108,180)*5,end=start+a+b,answer=clock(start);
  return m.choose({ask:`At what time did ${name} start revising?`,answer,context:[`${name} revised for ${span(a)}. Straight after that, ${name} played for ${span(b)}.`,`${name} stopped playing at ${clock(end)}.`],
   clue:'Work backwards from the end, one activity at a time.',start:`First count back ${span(b)} from ${clock(end)}.`,
   steps:[['Count back the playing time.',`${span(b)} before ${clock(end)} is ${clock(end-b)}`],['Count back the revising time.',`${span(a)} before ${clock(end-b)} is ${answer}`]],
   slips:[{value:clock(end-b),slip:'only the playing time was counted back',say:'That is when the revising ended. Count back the revising time too.'},{value:clock(end-a),slip:'only the revising time was counted back',say:'Count back the playing time as well.'}]},[clock(end-b),clock(end-a),clock(start+60),clock(start-10)]);
 }
 const go=r.int(84,168)*5,long=r.int(2,3)*60+r.int(1,11)*5,short=r.int(1,1)*60+r.int(1,11)*5,arrive=go+long,answer=clock(arrive-short);
 return m.choose({ask:'What time must the train leave so that it arrives at the same time as the bus?',answer,context:[`A bus leaves Town P at ${clock(go)}. It takes ${span(long)} to reach Town Q.`,`A train takes only ${span(short)} to travel from Town P to Town Q.`],
  clue:'Both arrive at the same time. Find that time first.',start:`Add ${span(long)} to ${clock(go)}.`,
  steps:[['Find when the bus arrives.',`${span(long)} after ${clock(go)} is ${clock(arrive)}`],['Count back the train’s journey time.',`${span(short)} before ${clock(arrive)} is ${answer}`]],
  slips:[{value:clock(arrive),slip:'the arrival time was given',say:'That is when they arrive. The train must leave earlier.'},{value:clock(go-short),slip:'the train time was counted back from the bus start',say:'Count back from the arrival time, not from the time the bus leaves.'}]},[clock(arrive),clock(go-short),clock(go+short),clock(arrive-short+60)]);
}

function convert(m:Maker){
 const r=m.r,v=m.variant(3),name=r.pick(NAMES);
 if(v===0){
  const h=r.int(1,4),min=r.int(3,57),total=h*60+min,what=r.pick(['A concert lasted','A football training session lasted','A museum tour lasted',`${name} spent`]),tail=what.endsWith('spent')?' building a model':'';
  return m.pair({ask:'Write this time in hours and minutes.',context:[`${what} ${total} minutes${tail}.`],clue:'60 minutes make 1 hour.',start:`Find how many groups of 60 minutes are in ${total} minutes.`,
   steps:[['Take out the whole hours.',`${h} × 60 = ${h*60} min`],['Find the minutes left over.',`${total} − ${h*60} = ${min} min`],['Write the answer.',`${h} h ${min} min`]]},[h,min],['Hours','Minutes']);
 }
 if(v===1){
  const y=r.int(2,12),[n,d]=r.pick([[1,2],[1,4],[3,4],[1,3],[2,3],[1,6],[5,6]]),extra=12/d*n,total=y*12+extra;
  return m.ask({ask:'How many months is this?',answer:total,unit:'months',context:[`A tree was planted ${y} ${n}/${d} years ago.`],clue:'There are 12 months in 1 year.',start:`Change the ${y} whole years to months first, then the ${n}/${d} year.`,
   steps:[['Change the whole years to months.',`${y} × 12 = ${y*12} months`],['Change the fraction of a year to months.',`${n}/${d} × 12 = ${extra} months`],['Add them.',`${y*12} + ${extra} = ${total} months`]],
   slips:[{value:y*12,slip:'the fraction of a year was left out',say:`Add the months in the ${n}/${d} year too.`},{value:y*12+n,slip:'the numerator was used as months',say:`${n}/${d} year means ${n}/${d} of 12 months.`}]});
 }
 const {part,whole}=m.until(()=>({part:r.int(2,11)*5,whole:r.pick([1,2,3,4])}),x=>x.part<x.whole*60&&gcd(x.part,x.whole*60)>1),all=whole*60,answer=fraction(part,all),hours=`${whole} ${whole===1?'hour':'hours'}`;
 return m.ask({ask:'What fraction of the reading time was the time spent drawing? Give your answer in its simplest form.',answer,context:[`${name} spent ${part} minutes drawing and ${hours} reading.`],extra:{requireSimplified:true},
  clue:'Both times must be in the same unit before you compare them.',start:`Change ${hours} to minutes.`,
  steps:[['Change the reading time to minutes.',`${whole} × 60 = ${all} min`],['Write drawing time over reading time.',`${part}/${all}`],['Simplify the fraction.',`${part}/${all} = ${answer}`]],
  slips:[{value:fraction(part,whole*100),slip:'1 hour was taken as 100 minutes',say:'1 hour is 60 minutes, not 100.'},{value:fraction(part,all+part),slip:'the total time was used',say:'Compare with the reading time only.'}]});
}

const BASES:[number,number][]=[[40,20],[30,20],[50,40],[40,30],[60,20],[25,20],[50,20],[40,25],[60,40]];
function geometry(m:Maker){
 const r=m.r,v=m.variant(3);
 if(v===0){
  const x=m.until(()=>{const [l1,w1]=r.pick(BASES),[l2,w2]=r.pick(BASES),V=r.int(3,36),rate=r.pick([1.2,1.5,2,2.4,3,4]),low=r.int(7,15);return {l1,w1,l2,w2,V,rate,low,down:V*1000/(l1*w1),up:V*1000/(l2*w2),t:V/rate};},
   x=>Number.isInteger(x.down)&&Number.isInteger(x.up)&&Number.isInteger(x.t)&&x.t>2&&x.down>=4&&x.up>=4&&x.down<=30&&x.up<=30&&![x.l1,x.w1,x.l2,x.w2,x.low,x.low+x.up+x.down].includes(x.t));
  const {l1,w1,l2,w2,V,rate,low,down,up,t}=x,level=low+up,high=level+down,H=Math.ceil((high+6)/5)*5,x2=l1+w1*.45+36,A1=l1*w1,A2=l2*w2;
  return m.ask({ask:'After how many minutes will the water in both tanks be at the same height?',answer:t,unit:'min',context:[`Water flows out of Tank X at ${rate} litres per minute. At the same time, water flows into Tank Y at ${rate} litres per minute.`],
   picture:figure(`Tank X has a base ${l1} cm by ${w1} cm and water ${high} cm deep. Tank Y has a base ${l2} cm by ${w2} cm and water ${low} cm deep.`,[
    ...tank(0,l1,w1,H,high),lengthSide(0,l1),widthSide(0,l1,w1),heightSide(0,high),{k:'text',at:[l1/2,-14],t:'Tank X'},
    ...tank(x2,l2,w2,H,low),lengthSide(x2,l2),widthSide(x2,l2,w2),heightSide(x2,low),{k:'text',at:[x2+l2/2,-14],t:'Tank Y'}]),
   clue:'The water that leaves one tank each minute is the same amount that enters the other. So the total volume of water stays the same.',start:'Find the total volume of water, then share it over both base areas together.',
   steps:[['Find the total volume of water.',`${A1} × ${high} + ${A2} × ${low} = ${num(A1*high+A2*low)} cm³`],['Find the common height.',`${num(A1*high+A2*low)} ÷ (${A1} + ${A2}) = ${level} cm`],['Find the volume that leaves Tank X.',`${A1} × (${high} − ${level}) = ${num(V*1000)} cm³ = ${V} litres`],['Find the time.',`${V} ÷ ${rate} = ${t} min`]],
   slips:[{value:t*2,slip:'the rates were not both used',say:'Both tanks change at the same time. Find the common height first.'}]});
 }
 if(v===1){
  const x=m.until(()=>{const [l,w]=r.pick(BASES),h=r.int(4,12)*5,[a,b,c,d]=r.pick([[1,4,3,4],[1,2,3,4],[1,3,5,6],[1,5,4,5],[1,4,2,3],[2,5,9,10]]),t=r.int(3,15),V=l*w*h/1000;return {l,w,h,a,b,c,d,t,V,add:V*c/d-V*a/b};},x=>Number.isInteger(x.V)&&Number.isInteger(x.V*x.a/x.b)&&Number.isInteger(x.V*x.c/x.d)&&Number.isInteger(x.add*10/x.t)&&![x.l,x.w,x.h].includes(x.add/x.t));
  const {l,w,h,a,b,c,d,t,V,add}=x,rate=add/t;
  return m.ask({ask:'How many litres of water flowed into the tank each minute?',answer:rate,unit:'ℓ',context:[`The tank was ${a}/${b} full of water at first. A tap was turned on. After ${t} minutes, the tank was ${c}/${d} full.`,'The tap let in the same amount of water every minute.'],
   picture:figure(`A rectangular tank ${l} cm long, ${w} cm wide and ${h} cm high.`,[...tank(0,l,w,h,h*a/b),lengthSide(0,l),widthSide(0,l,w),heightSide(0,h)]),
   clue:'Find the volume of water added, then share it equally over the minutes.',start:'Find the capacity of the whole tank in litres.',
   steps:[['Find the capacity of the tank.',`${l} × ${w} × ${h} = ${num(V*1000)} cm³ = ${V} litres`],['Find the water at first.',`${a}/${b} × ${V} = ${V*a/b} litres`],['Find the water after the tap was on.',`${c}/${d} × ${V} = ${V*c/d} litres`],['Divide the water added by the time.',`(${V*c/d} − ${V*a/b}) ÷ ${t} = ${plain(rate)} litres`]],
   slips:[{value:V*c/d/t,slip:'the water already in the tank was counted',say:`Some water was there at first. Count only the water added.`},{value:add,slip:'the water added was not divided by the time',say:`That is all the water added in ${t} minutes. Find the amount for 1 minute.`}]});
 }
 const x=m.until(()=>{const th=r.pick([1,2]),il=r.pick([30,40,50,60]),iw=r.pick([20,25,30,40]),ih=r.pick([20,30,40,50]),rate=r.pick([1.5,2,2.5,3,4,5,6]),half=il*iw*ih/2000;return {th,il,iw,ih,rate,half,t:half/rate};},x=>x.il>x.iw&&Number.isInteger(x.half)&&Number.isInteger(x.t)&&x.t>2);
 const {th,il,iw,ih,rate,half,t}=x,L=il+2*th,W=iw+2*th,H=ih+th;
 return m.ask({ask:'How many minutes will it take to fill the inside of the tank to half of its inner height?',answer:t,unit:'min',context:[`A rectangular glass tank has no lid. On the outside it is ${L} cm long, ${W} cm wide and ${H} cm high.`,`The glass on its four sides and base is ${th} cm thick. The tank is empty. Water flows in at ${rate} litres per minute.`],
  clue:'Water only fills the space inside the glass. Take away the thickness first.',start:`The length inside is ${L} cm less two thicknesses of glass. The height inside is less by only one.`,
  steps:[['Find the inside length and width.',`${L} − ${2*th} = ${il} cm, ${W} − ${2*th} = ${iw} cm`],['Find the inside height.',`${H} − ${th} = ${ih} cm`],['Find the volume of water for half the height.',`${il} × ${iw} × ${ih/2} = ${num(half*1000)} cm³ = ${half} litres`],['Divide by the rate.',`${half} ÷ ${rate} = ${t} min`]],
  slips:[{value:L*W*H/2000/rate,slip:'the outside lengths were used',say:'Those are the outside lengths. Water fills only the inside.'},{value:t*2,slip:'the whole tank was filled',say:'The tank is filled to half of its inner height only.'}]});
}

const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function cycles(m:Maker){
 const r=m.r,v=m.variant(3);
 if(v===0){
  const p=r.int(4,12),work=r.pick([20,30,40,45]),rest=r.pick([5,10,15]),n=r.int(2,4),extra=r.int(1,work/5-1)*5,total=n*(work+rest)+extra,start=r.int(7,10)*60,made=p*(n*work+extra);
  return m.ask({ask:`How many toy cars were made by ${clock(start+total)}?`,answer:made,context:[`A machine started making toy cars at ${clock(start)}. It makes ${p} toy cars each minute when it is working.`,`It works for ${work} minutes, then stops for ${rest} minutes. It keeps repeating this.`],
   clue:'One cycle is a working period followed by a stop. Count the full cycles first.',start:`Find the number of minutes from ${clock(start)} to ${clock(start+total)}.`,
   steps:[['Find the total time.',`${total} min`],['Count the full cycles.',`${total} ÷ ${work+rest} = ${n} remainder ${extra}`],['Find the working time.',`${n} × ${work} + ${extra} = ${n*work+extra} min`],['Find the number made.',`${p} × ${n*work+extra} = ${num(made)}`]],
   slips:[{value:p*total,slip:'the stops were not removed',say:'The machine makes nothing while it is stopped.'},{value:p*n*work,slip:'the last part cycle was left out',say:`After ${n} full cycles there are ${extra} more minutes of work.`}]});
 }
 if(v===1){
  const x=m.until(()=>{const a=r.int(4,12),b=r.int(2,8),on=r.int(3,6),off=r.int(2,5),n=r.int(3,9),k=r.int(1,on);return {a,b,on,off,n,k,g:a*on-b*off};},x=>x.g>0&&x.a*x.k>x.b*x.off);
  const {a,b,on,off,n,k,g}=x,cap=n*g+a*k,t=n*(on+off)+k;
  return m.ask({ask:'After how many minutes is the tank full for the first time?',answer:t,unit:'min',context:[`An empty tank holds ${cap} litres. A tap lets in ${a} litres per minute. A pipe drains out ${b} litres per minute.`,`First, only the tap is on for ${on} minutes. Then the tap is off and only the pipe is open for ${off} minutes. These two steps are repeated.`],
   clue:'Find how much water is gained in one cycle. The tank can become full while the tap is still on.',start:`In one cycle, find the water let in by the tap and the water drained by the pipe.`,
   steps:[['Find the gain in one cycle.',`${a} × ${on} − ${b} × ${off} = ${g} litres in ${on+off} min`],[`After ${n} full cycles, find the water in the tank.`,`${n} × ${g} = ${n*g} litres in ${n*(on+off)} min`],['The tap can fill the rest before it is turned off.',`(${cap} − ${n*g}) ÷ ${a} = ${k} min`],['Add the times.',`${n*(on+off)} + ${k} = ${t} min`]],
   slips:[{value:Math.ceil(cap/g)*(on+off),slip:'only full cycles were counted',say:'The tank can be full partway through a cycle, while the tap is on.'},{value:cap/a,slip:'the draining was ignored',say:'The pipe takes water out in every cycle.'}]});
 }
 const a=r.int(3,8)*10,b=a+r.int(2,6)*10,week=5*a+2*b,n=r.int(2,5),day=r.int(0,6),use=(d:number)=>d<5?a:b;
 let before=0;for(let d=0;d<day;d++)before+=use(d);
 const total=n*week+before+use(day),answer=DAYS[day];
 return m.choose({ask:'On which day of the week will the last of the food be eaten?',answer,context:[`A dog eats ${a} g of food each day from Monday to Friday. It eats ${b} g each day on Saturday and Sunday.`,`A new bag holds ${num(total)} g of food. The dog starts on this bag on a Monday.`],
  clue:'Every week uses the same amount of food. Take away full weeks first.',start:'Find how much food the dog eats in one week.',
  steps:[['Find the food for one week.',`5 × ${a} + 2 × ${b} = ${week} g`],['Take away the full weeks.',`${num(total)} − ${n} × ${week} = ${before+use(day)} g`],['Count the days from Monday until this food is gone.',`${Array.from({length:day+1},(_,d)=>use(d)).join(' + ')} = ${before+use(day)} g`],['Name the last day counted.',answer]]},[DAYS[(day+1)%7],DAYS[(day+6)%7],DAYS[(day+2)%7]]);
}

function equalTime(m:Maker){
 const r=m.r,v=m.variant(3),[A,B]=two(r);
 const [q,p]=r.pick([[2,3],[3,4],[3,5],[4,5],[5,6],[5,8],[7,8],[7,10]]),part=`${q}/${p}`;
 const job=r.pick([{doing:'folding paper stars',done:'folded',thing:'stars',verb:'fold'},{doing:'packing gift bags',done:'packed',thing:'gift bags',verb:'pack'},{doing:'typing words',done:'typed',thing:'words',verb:'type'}]);
 const begin=`${A} and ${B} started ${job.doing} at the same time. Each had the same number of ${job.thing} to do and worked at a steady rate.`;
 if(v===0){
  const answer=`${q} : ${p}`;
  return m.choose({ask:`What is the ratio of the time ${A} takes to finish to the time ${B} takes to finish?`,answer,context:[begin,`When ${A} had finished, ${B} had ${job.done} only ${part} of the ${job.thing}.`],
   clue:'In the same time, the faster worker does more. For the same job, the faster worker needs less time.',start:`In the same time, compare how much ${A} and ${B} did, in units.`,
   steps:[['Compare the work done in the same time.',`${A} : ${B} = ${p} : ${q}`],['For the same job, the times are the other way round.',`Time for ${A} : time for ${B} = ${answer}`]],
   slips:[{value:`${p} : ${q}`,slip:'the work ratio was given as the time ratio',say:`${A} is faster, so ${A} needs less time. Swap the numbers round.`}]},[`${p} : ${q}`,`${p-q} : ${p}`,`${q} : ${p+q}`,`${p} : ${p+q}`]);
 }
 if(v===1){
  const u=r.int(2,6),more=(p-q)*u,slow=q*u;
  return m.ask({ask:`How many ${job.thing} did ${B} ${job.verb} each minute?`,answer:slow,context:[begin,`When ${A} had finished, ${B} had ${job.done} only ${part} of the ${job.thing}. ${A} could ${job.verb} ${more} more ${job.thing} per minute than ${B}.`],
   clue:'In the same time, the amounts done are in the same ratio as the rates.',start:`Show ${A}’s rate as ${p} units and ${B}’s rate as ${q} units.`,
   steps:[['Write the ratio of their rates.',`${A} : ${B} = ${p} : ${q}`],['The difference in units stands for the difference in rates.',`${p-q} ${p-q===1?'unit':'units'} = ${more}`],['Find 1 unit.',`${more} ÷ ${p-q} = ${u}`],[`Find ${B}’s rate.`,`${q} × ${u} = ${slow}`]],
   slips:[{value:p*u,slip:`${A}’s rate was given`,say:`That is the rate for ${A}. The question asks about ${B}.`},{value:more*q/p,slip:'the difference was treated as the faster rate',say:`${more} is the difference between the rates, not ${A}’s rate.`}]});
 }
 const k=r.int(3,9),j=r.int(2,k-1),total=p*k*10,x=p*j*10,y=q*j*10,left=total-total*q/p;
 return m.ask({ask:`How many ${job.thing} will ${B} still have to ${job.verb} when ${A} finishes?`,answer:left,context:[`${A} and ${B} started ${job.doing} at the same time. Each had ${num(total)} ${job.thing} to do and worked at a steady rate.`,`When ${A} had ${job.done} ${num(x)} ${job.thing}, ${B} had ${job.done} ${num(y)}.`],
  clue:'Their rates stay the same, so the ratio of their amounts done stays the same.',start:`Simplify the ratio ${x} : ${y}.`,
  steps:[['Find the ratio of the amounts done in the same time.',`${x} : ${y} = ${p} : ${q}`],[`${A} finishes all ${num(total)}, which is ${p} units.`,`${num(total)} ÷ ${p} = ${k*10}`],[`Find how many ${B} has done by then.`,`${q} × ${k*10} = ${num(q*k*10)}`],['Find how many are left.',`${num(total)} − ${num(q*k*10)} = ${num(left)}`]],
  slips:[{value:total-y,slip:`the number ${B} had done earlier was used`,say:`${B} keeps working until ${A} finishes. Find how many ${B} has done by then.`},{value:x-y,slip:'the earlier gap was given',say:'The gap grows as they keep working.'}]});
}

function sameJob(m:Maker){
 const r=m.r,v=m.variant(3);
 if(v<2){
  const x=m.until(()=>({a:r.int(2,12)*5,b:r.int(2,12)*5,t:r.int(2,12)*6}),x=>(v?x.b>x.a:x.b<x.a)&&Number.isInteger(x.a*x.t/x.b));
  const {a,b,t}=x,total=a*t,u=total/b;
  return v===0?m.ask({ask:'How many minutes would the slower printer take to print the same booklets?',answer:u,unit:'min',context:[`A fast printer prints ${a} pages per minute. It takes ${t} minutes to print some booklets.`,`A slower printer prints ${b} pages per minute.`],
    clue:'The number of pages is the same for both printers.',start:`Find the number of pages from ${a} pages per minute for ${t} minutes.`,
    steps:[['Find the total number of pages.',`${a} × ${t} = ${num(total)}`],['Divide by the slower rate.',`${num(total)} ÷ ${b} = ${u} min`]],
    slips:[{value:t+a-b,slip:'the difference in rates was added to the time',say:'The difference in rates is not a number of minutes. Find the total pages first.'},{value:t*b/a,slip:'the slower printer was given less time',say:'A slower printer needs more time, not less.'}]})
   :m.ask({ask:'How many minutes are saved by using the faster printer?',answer:t-u,unit:'min',context:[`An old printer prints ${a} pages per minute. It takes ${t} minutes to print some booklets.`,`A new printer prints ${b} pages per minute.`],
    clue:'Find how long the new printer takes for the same number of pages.',start:`Find the number of pages from ${a} pages per minute for ${t} minutes.`,
    steps:[['Find the total number of pages.',`${a} × ${t} = ${num(total)}`],['Find the time for the new printer.',`${num(total)} ÷ ${b} = ${u} min`],['Find the time saved.',`${t} − ${u} = ${t-u} min`]],
    slips:[{value:u,slip:'the new time was given',say:'That is the time the new printer takes. How much less is it than before?'}]});
 }
 const [A,B]=two(r),x=m.until(()=>({a:r.int(12,30),d:r.int(6,20),e:r.int(4,18)}),x=>x.d!==x.e&&Number.isInteger(x.a*x.d/x.e)&&x.a*x.d/x.e<=60),{a,d,e}=x,total=a*d,b=total/e;
 return m.ask({ask:`How many pages did ${B} read each day?`,answer:b,unit:'pages',context:[`${A} and ${B} each read the same book. ${A} read ${a} pages each day and finished in ${d} days.`,`${B} read the same number of pages each day and finished in ${e} days.`],
  clue:'Both of them read the same number of pages altogether.',start:`Find the number of pages in the book from ${A}’s reading.`,
  steps:[['Find the number of pages in the book.',`${a} × ${d} = ${total}`],[`Share the pages over ${B}’s days.`,`${total} ÷ ${e} = ${b}`]],
  slips:[{value:a*e/d,slip:'the days were used the wrong way round',say:'Fewer days means more pages each day. Find the total pages first.'}]});
}

const PATTERNS:Pattern[]=[
 {id:'p6-rates-stages',family:'rate:F012',from:[97847,66503],title:'When a rate changes partway',objective:'Split a filling or making task into stages that have different rates.',skillIds:['P5.S.RATE.02','P5.S.VOL.04'],make:stages},
 {id:'p6-rates-intervals',family:'time:F001',from:[2804,4284],title:'Join and compare lengths of time',objective:'Add, subtract and compare durations to find a time or a difference.',skillIds:['P3.S.TIME.02','P3.S.TIME.03'],make:intervals},
 {id:'p6-rates-time-units',family:'time:F005',from:[34728,73004],title:'Change and compare units of time',objective:'Change between minutes, hours, months and years, and compare two times as a fraction.',skillIds:['P2.S.TIME.02','P6.S.RATIO.05'],make:convert},
 {id:'p6-rates-tank-shape',family:'rate:F003',from:[1045,33806],title:'Water flowing into shaped tanks',objective:'Link the size of a tank, the depth of water and the time a tap runs.',skillIds:['P5.S.VOL.04','P5.S.VOL.05','P5.S.RATE.02'],make:geometry},
 {id:'p6-rates-cycles',family:'rate:F009',from:[7264,97425],title:'Work that repeats in cycles',objective:'Count full cycles first and then deal with what is left over.',skillIds:['P5.S.RATE.02','P5.S.WN.03'],make:cycles},
 {id:'p6-rates-equal-time',family:'speed:F009',from:[83579,96850],title:'Two workers in the same time',objective:'Use what two people finish in the same time to compare their rates and times.',skillIds:['P6.S.RATIO.05','P6.S.RATIO.02'],make:equalTime},
 {id:'p6-rates-same-job',family:'speed:F004',from:[25495,89462],title:'The same job at a different rate',objective:'Find the total amount first, then use it with another rate or time.',skillIds:['P5.S.RATE.01','P5.S.RATE.02'],make:sameJob},
];
export default define(6,PATTERNS);
