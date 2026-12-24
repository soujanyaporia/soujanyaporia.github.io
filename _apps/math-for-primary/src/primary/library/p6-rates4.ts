import {define,type Maker,type Pattern} from './define';
import {table} from './figure';
import {lcm,mixed,num,plain,two,type Slip} from '../core/kit';

/** Unit prices, clock offsets, cutting times, journeys and a few other rate and time types. */
const pad=(n:number)=>String(n).padStart(2,'0');
const clock=(t:number)=>`${Math.floor(((t%1440)+1440)%1440/60)%12||12}.${pad(((t%60)+60)%60)} ${((t%1440)+1440)%1440<720?'am':'pm'}`;
const c24=(t:number)=>`${pad(Math.floor(((t%1440)+1440)%1440/60))}:${pad(((t%60)+60)%60)}`;
const span=(t:number)=>t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${t/60} h`;
const dol=(cents:number)=>`$${(cents/100).toFixed(2)}`;
const wrongs=(ans:number,offs:number[],f:(t:number)=>string)=>[...new Set(offs.map(o=>f(ans+o)).filter(x=>x!==f(ans)))];
const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});

function unitPrice(m:Maker){
 const r=m.r,v=m.variant(3),[A]=two(r);
 if(v===0){
  const [f1,f2]=r.pick([['tomatoes','cherries'],['carrots','blueberries'],['potatoes','mushrooms'],['apples','strawberries']]);
  const x=m.until(()=>({k:r.int(2,8),j:r.int(4,12),c:r.int(12,48)*10}),x=>{const p=x.c*x.j/x.k;return Number.isInteger(p)&&p%5===0&&p>=100&&p<=1200;});
  const {k,j,c}=x,total=c*j,p=total/k;
  return m.ask({ask:`How much does 100 g of ${f2} cost?`,answer:c/100,unit:'dollars',
   context:[`${k} kg of ${f1} cost as much as ${num(100*j)} g of ${f2}.`,`1 kg of ${f1} costs ${dol(p)}.`],
   clue:'The two amounts cost the same. Find that cost first, then share it out over the smaller amount.',start:`Find the cost of ${k} kg of ${f1}.`,
   steps:[[`Find the cost of ${k} kg of ${f1}.`,`${k} × ${dol(p)} = ${dol(total)}`],[`${num(100*j)} g of ${f2} cost the same.`,`${num(100*j)} g = ${j} × 100 g`],['Divide the cost by the number of 100 g.',`${dol(total)} ÷ ${j} = ${dol(c)}`]],
   slips:[say(total/100,'the cost of all the fruit was given',`That is the cost of ${num(100*j)} g. The question asks for 100 g.`),say(p/100,'the price of 1 kg was copied','That is the price of 1 kg of the first fruit. Find the price of 100 g of the second fruit.')]});
 }
 const thing=r.pick(['toy car','ruler','pen','sticker book','eraser']);
 if(v===1){
  const x=m.until(()=>{const a1=r.int(2,6),a2=r.int(2,6),u1=r.int(80,250),u2=r.int(80,250);return {a1,a2,x1:Math.round(a1*u1/10)*10,x2:Math.round(a2*u2/10)*10};},
   x=>x.a1!==x.a2&&x.x1*x.a2!==x.x2*x.a1&&((x.x1<x.x2)!==(x.x1*x.a2<x.x2*x.a1)));
  const {a1,a2,x1,x2}=x,L=lcm(a1,a2),cA=x1*L/a1,cB=x2*L/a2,ans=cA<cB?'Stall A':'Stall B';
  return m.choose({ask:`Which stall sells a ${thing} at a lower price?`,answer:ans,context:['The table shows how two stalls sell the same kind of item.'],
   picture:table(`Prices of a ${thing} at two stalls`,['Stall','Price'],[['Stall A',`${a1} for ${dol(x1)}`],['Stall B',`${a2} for ${dol(x2)}`]]),
   clue:'Compare the cost of the same number of items at both stalls.',start:`Both numbers of items go into ${L}. Find the cost of ${L} items at each stall.`,
   steps:[[`Find the cost of ${L} items at Stall A.`,`${L} ÷ ${a1} × ${dol(x1)} = ${dol(cA)}`],[`Find the cost of ${L} items at Stall B.`,`${L} ÷ ${a2} × ${dol(x2)} = ${dol(cB)}`],['The stall with the lower cost for the same number of items sells at a lower price.',`${ans} is lower`]],
   slips:[say(ans==='Stall A'?'Stall B':'Stall A','the two bundle prices were compared','The bundles do not have the same number of items. Compare the cost of the same number of items.')]},[ans==='Stall A'?'Stall B':'Stall A']);
 }
 const x=m.until(()=>{const a1=r.int(2,6),a2=r.int(2,6),u1=r.int(8,50)*5,u2=r.int(8,50)*5,N=lcm(a1,a2)*r.int(1,4);return {a1,a2,u1,u2,N};},x=>x.a1!==x.a2&&x.u1!==x.u2&&x.N>=12&&x.N<=60&&Math.abs(x.u1-x.u2)>=10);
 const {a1,a2,u1,u2,N}=x,x1=u1*a1,x2=u2*a2,cA=u1*N,cB=u2*N,save=Math.abs(cA-cB);
 return m.ask({ask:`How much money does ${A} save by buying all ${N} at the cheaper shop?`,answer:save/100,unit:'dollars',
  context:[`Shop A sells ${a1} ${thing}s for ${dol(x1)}. Shop B sells ${a2} ${thing}s for ${dol(x2)}.`,`${A} wants to buy ${N} ${thing}s and will buy them all at one shop.`],
  clue:'Find the cost of all the items at each shop. Then take the smaller cost from the bigger one.',start:`Find the cost of all ${N} ${thing}s at Shop A first.`,
  steps:[[`Find the cost at Shop A.`,`${N/a1} × ${dol(x1)} = ${dol(cA)}`],[`Find the cost at Shop B.`,`${N/a2} × ${dol(x2)} = ${dol(cB)}`],['Find the difference.',`${dol(Math.max(cA,cB))} − ${dol(Math.min(cA,cB))} = ${dol(save)}`]],
  slips:[say(Math.abs(x1-x2)/100,'the two bundle prices were compared','The bundles have different numbers of items. Find the cost of all the items at each shop.'),say(Math.min(cA,cB)/100,'the cost at one shop was given','That is the cost at the cheaper shop. Find how much less it is than the other shop.')]});
}

function slowWatch(m:Maker){
 const r=m.r,v=m.variant(3),[A]=two(r),S=r.int(72,114)*5,o=r.pick([5,10,15,20]),d=r.pick([20,25,30,35,40,45,50]),e=r.pick([5,10,15]);
 const place=r.pick(['the swimming pool','the library','the sports hall','the music room']);
 if(v===0){const ans=S+o+d;
  return m.choose({ask:`At what time did ${A} reach ${place}?`,answer:clock(ans),context:[`${A} left home when ${A}’s watch showed ${clock(S)}. The watch was ${o} minutes slow.`,`The journey to ${place} took ${d} minutes.`],
   clue:'A slow watch shows an earlier time than the real time. Correct the time it shows first.',start:`The real time was ${o} minutes later than ${clock(S)}.`,
   steps:[['Find the real time when '+A+' left home.',`${clock(S)} + ${o} min = ${clock(S+o)}`],['Add the journey time.',`${clock(S+o)} + ${d} min = ${clock(ans)}`]],
   slips:[say(clock(S+d),'the slow watch was not corrected','The watch was slow, so the real time was later than the time it showed.'),say(clock(S-o+d),'the watch error was taken away','A slow watch shows too early a time. Add the minutes it is slow.')]},wrongs(ans,[-o-o,o,-o,e+5,-5,10],clock));}
 if(v===1){const ans=S+o+d+e;
  return m.choose({ask:`At what time was the class supposed to start?`,answer:clock(ans),context:[`${A} left home for school when ${A}’s watch showed ${clock(S)}. The watch was ${o} minutes slow.`,`The journey took ${d} minutes. ${A} arrived ${e} minutes before the class was supposed to start.`],
   clue:'Find the real time of arrival first. The class starts later than that.',start:`The real time when ${A} left home was ${o} minutes later than ${clock(S)}.`,
   steps:[['Find the real time when '+A+' left home.',`${clock(S)} + ${o} min = ${clock(S+o)}`],['Add the journey time to find the time of arrival.',`${clock(S+o)} + ${d} min = ${clock(S+o+d)}`],['The class started later.',`${clock(S+o+d)} + ${e} min = ${clock(ans)}`]],
   slips:[say(clock(S+o+d),'the early minutes were not added','That is the time ${A} arrived. The class started later than that.'.replace('${A}',A)),say(clock(S+o+d-e),'the early minutes were taken away','Arriving early means the class starts after the time of arrival.')]},wrongs(ans,[-e,-o,e,o,-o-e],clock));}
 const ans=S-o+d;
 return m.choose({ask:`At what time did ${A} reach ${place}?`,answer:clock(ans),context:[`${A} left home when ${A}’s watch showed ${clock(S)}. The watch was ${o} minutes fast.`,`The journey to ${place} took ${d} minutes.`],
  clue:'A fast watch shows a later time than the real time. Correct the time it shows first.',start:`The real time was ${o} minutes earlier than ${clock(S)}.`,
  steps:[['Find the real time when '+A+' left home.',`${clock(S)} − ${o} min = ${clock(S-o)}`],['Add the journey time.',`${clock(S-o)} + ${d} min = ${clock(ans)}`]],
  slips:[say(clock(S+o+d),'the watch error was added','A fast watch shows too late a time. Take away the minutes it is fast.'),say(clock(S+d),'the fast watch was not corrected','The watch was fast, so the real time was earlier than the time it showed.')]},wrongs(ans,[2*o,o,-o,5,-5,10],clock));
}

function output(m:Maker){
 const r=m.r,v=m.variant(2),secs=[2,3,4,5,6,10,12,15,20,30];
 const x=m.until(()=>({px:r.int(1,9),py:r.pick(secs),qx:r.int(1,9),qy:r.pick(secs),tp:r.int(3,12),tq:r.int(3,12)}),x=>{
  const rp=x.px*60/x.py,rq=x.qx*60/x.qy,target=v?rp:rq,total=rp*x.tp+rq*x.tq;
  return Number.isInteger(rp)&&Number.isInteger(rq)&&rp!==rq&&total%target===0&&total/target!==x.tp&&total/target!==x.tq&&rp<=120&&rq<=120&&total/target<=40;});
 const {px,py,qx,qy,tp,tq}=x,rp=px*60/py,rq=qx*60/qy,total=rp*tp+rq*tq,tr=v?rp:rq,L=v?'P':'Q';
 const pg=(n:number)=>n===1?'1 page':`${n} pages`;
 return m.pair({ask:`(a) How many pages were there in the set of notes? (b) Another copy of the same set was made using Machine ${L} only. How many minutes did it take?`,
  context:[`Machine P prints ${pg(px)} every ${py} seconds. Machine Q prints ${pg(qx)} every ${qy} seconds.`,`The set of notes was in two parts. Machine P printed Part 1 in ${tp} minutes. Machine Q printed Part 2 in ${tq} minutes.`],
  clue:'Find how many pages each machine prints in 1 minute. Then find the pages for each part.',start:`There are 60 seconds in 1 minute. Find how many pages Machine P prints in 1 minute.`,
  steps:[['Pages Machine P prints in 1 minute.',`60 ÷ ${py} × ${px} = ${rp}`],['Pages Machine Q prints in 1 minute.',`60 ÷ ${qy} × ${qx} = ${rq}`],['(a) Pages in Part 1 and Part 2 added together.',`${rp} × ${tp} + ${rq} × ${tq} = ${total}`],[`(b) Divide the pages by the pages Machine ${L} prints in 1 minute.`,`${total} ÷ ${tr} = ${total/tr}`]]},[total,total/tr],['(a) Pages','(b) Minutes']);
}

function cutting(m:Maker){
 const r=m.r,v=m.variant(3),[A]=two(r),[what,tool]=r.pick([['a long pipe','saw'],['a log','saw'],['a ribbon','pair of scissors'],['a metal rod','cutter']]),
  n=r.int(3,7),c=r.int(2,9),M=n+r.int(2,6);
 if(v===0)return m.ask({ask:`How long will ${A} take to cut ${what} into ${M} pieces?`,answer:(M-1)*c,unit:'min',context:[`${A} takes ${(n-1)*c} minutes to cut ${what} into ${n} pieces. Each cut takes the same time, and ${A} cuts one after another without a rest.`],
  clue:'Count the cuts, not the pieces. One cut makes two pieces, and each cut after that adds one more piece.',start:`For ${n} pieces, ${A} makes ${n} − 1 cuts.`,
  steps:[['Find the number of cuts for the first job.',`${n} − 1 = ${n-1}`],['Find the time for one cut.',`${(n-1)*c} ÷ ${n-1} = ${c} min`],[`Find the number of cuts for ${M} pieces.`,`${M} − 1 = ${M-1}`],['Find the time for these cuts.',`${M-1} × ${c} = ${(M-1)*c} min`]],
  slips:[say((n-1)*c/n*M,'pieces were used in place of cuts','The number of cuts is one fewer than the number of pieces.'),say(M*c,'one cut was counted for each piece','The number of cuts is one fewer than the number of pieces.')]});
 if(v===1){const T=(M-1)*c;return m.ask({ask:`How many pieces can ${A} make in ${T} minutes?`,answer:M,unit:'pieces',context:[`${A} takes ${(n-1)*c} minutes to cut ${what} into ${n} pieces. Each cut takes the same time, and ${A} cuts one after another without a rest.`,`Then ${A} cuts a second one that is exactly the same.`],
  clue:'Find the time for one cut. The number of cuts gives one more piece.',start:`For ${n} pieces, ${A} makes ${n} − 1 cuts.`,
  steps:[['Find the number of cuts for the first job.',`${n} − 1 = ${n-1}`],['Find the time for one cut.',`${(n-1)*c} ÷ ${n-1} = ${c} min`],[`Find how many cuts are made in ${T} minutes.`,`${T} ÷ ${c} = ${M-1}`],['There is one more piece than cuts.',`${M-1} + 1 = ${M}`]],
  slips:[say(M-1,'the number of cuts was given','That is the number of cuts. There is one more piece than cuts.'),say(M+1,'one too many was added','One cut makes 2 pieces, so the number of pieces is one more than the number of cuts.')]});}
 const rest=r.int(1,3),c2=r.int(2,6),T=(n-1)*c2+(n-2)*rest,ans=(M-1)*c2+(M-2)*rest;
 return m.ask({ask:`How long will ${A} take to cut ${what} into ${M} pieces?`,answer:ans,unit:'min',context:[`${A} cuts ${what} into ${n} pieces using a ${tool}. Each cut takes the same time. ${A} rests for ${rest} ${rest===1?'minute':'minutes'} between one cut and the next. There is no rest after the last cut.`,`The whole job takes ${T} minutes.`,`Then ${A} cuts a second one that is exactly the same into ${M} pieces in the same way.`],
  clue:'Count the cuts and count the rests. There is one fewer rest than cuts.',start:`For ${n} pieces there are ${n-1} cuts and ${n-2} ${n-2===1?'rest':'rests'}.`,
  steps:[['Find the time spent resting for the first job.',`${n-2} × ${rest} = ${(n-2)*rest} min`],['Take this away to find the time spent cutting.',`${T} − ${(n-2)*rest} = ${(n-1)*c2} min`],['Find the time for one cut.',`${(n-1)*c2} ÷ ${n-1} = ${c2} min`],[`For ${M} pieces there are ${M-1} cuts and ${M-2} ${M-2===1?'rest':'rests'}.`,`${M-1} × ${c2} + ${M-2} × ${rest} = ${ans} min`]],
  slips:[say((M-1)*c2+(M-1)*rest,'one rest too many was counted','There is no rest after the last cut, so there is one fewer rest than cuts.'),say(T/(n-1)*(M-1),'the rests were not taken out','Part of each time is resting. Find the time for one cut first.')]});
}

const SPEEDS=[
 {t:'A sprinter runs in a 100-metre race. Which is the most likely speed of the sprinter?',opts:['1 m/s','10 m/s','40 m/s','100 m/s'],a:1,start:'A sprinter runs 100 m in about 10 to 15 seconds. Share 100 m between that many seconds.',step:['Divide the distance by a likely time.','100 ÷ 10 = 10 m/s']},
 {t:'A pupil rides a bicycle along a park path. Which is the most likely speed of the bicycle?',opts:['2 km/h','15 km/h','60 km/h','120 km/h'],a:1,start:'Think how far a cyclist goes in 15 minutes on a park path.',step:['A cyclist goes about 4 km in 15 minutes. There are 4 lots of 15 minutes in 1 hour.','4 × 4 = 16 km, so about 15 km/h']},
 {t:'A car travels on an expressway. Which is the most likely speed of the car?',opts:['8 km/h','80 km/h','300 km/h','800 km/h'],a:1,start:'Cars on an expressway keep to a speed limit of about 80 or 90 km/h.',step:['A car goes about 80 km in 1 hour.','80 km/h']},
 {t:'A pupil walks to school. Which is the most likely speed of the pupil?',opts:['0.5 km/h','5 km/h','20 km/h','50 km/h'],a:1,start:'A pupil walks about 1 km in 12 minutes.',step:['There are 5 lots of 12 minutes in 1 hour.','5 × 1 km = 5 km/h']},
 {t:'An aeroplane is cruising. Which is the most likely speed of the aeroplane?',opts:['90 km/h','900 km/h','9 000 km/h','90 000 km/h'],a:1,start:'A flight of about 5 400 km takes about 6 hours.',step:['Divide the distance by the time.','5 400 ÷ 6 = 900 km/h']},
];
function plausibleSpeed(m:Maker){
 const s=SPEEDS[m.variant(SPEEDS.length)],ans=s.opts[s.a];
 return m.choose({ask:s.t,answer:ans,clue:'Think of how far this moves in 1 second or 1 hour. Choose the speed that is sensible.',start:s.start,steps:[s.step as [string,string],['Choose the speed that fits.',ans]],
  slips:[say(s.opts[0],'a speed that is far too slow was chosen','That speed is much too slow. Think how far it goes in 1 second or 1 hour.'),say(s.opts[2],'a speed that is far too fast was chosen','That speed is much too fast. Think how far it goes in 1 second or 1 hour.')]},s.opts.filter((_,i)=>i!==s.a));
}

function overtake(m:Maker){
 const r=m.r,v=m.variant(3),start=r.int(6,10)*60+r.pick([0,10,20,30,40,50]);
 const x=m.until(()=>({vv:r.pick([40,45,48,50,54,60,72]),tm:r.pick([60,75,90,105,120,150]),k:r.int(3,16)}),x=>{
  const d=x.k*x.tm/60,D=(x.vv+x.k)*x.tm/60,tv=D*60/x.vv;return Number.isInteger(d)&&Number.isInteger(D)&&Number.isInteger(tv)&&d>=10&&d<=80&&D<=300&&tv%5===0;});
 const {vv,tm,k}=x,d=k*tm/60,s=vv+k,D=s*tm/60,tv=D*60/vv,h=plain(tm/60);
 const story=[`A car and a van left Town P at ${clock(start)}. They travelled along the same road to Town Q.`,`The van travelled at a steady ${vv} km/h. The car arrived at Town Q ${span(tm)} after it left Town P. At that moment the van was still ${d} km from Town Q.`];
 const base:[string,string][]=[[`Find how far the van went in ${span(tm)}.`,`${vv} × ${h} = ${vv*tm/60} km`],['The van still had '+d+' km to go, so the distance from Town P to Town Q is',`${vv*tm/60} + ${d} = ${D} km`]];
 const common={clue:'The van had not yet reached Town Q. Its distance so far plus the distance left is the whole journey.',start:`Find the distance the van travelled in ${span(tm)}.`};
 if(v===0)return m.ask({...common,ask:'What was the average speed of the car?',answer:s,unit:'km/h',context:story,steps:[...base,['The car went this distance in the same time.',`${D} ÷ ${h} = ${s} km/h`]],
  slips:[say(vv,'the speed of the van was given','That is the speed of the van. Find the speed of the car.'),say(vv*tm/60/(tm/60),'the distance the van covered was used','The car went the whole distance from Town P to Town Q, not only as far as the van.')].filter(z=>z.value!==s)});
 if(v===1)return m.choose({...common,ask:'At what time did the van reach Town Q?',answer:clock(start+tv),context:story,steps:[...base,['Find the time the van takes for the whole distance.',`${D} ÷ ${vv} = ${plain(D/vv)} h = ${span(tv)}`],['Add this to the time it left.',`${clock(start)} + ${span(tv)} = ${clock(start+tv)}`]],
  slips:[say(clock(start+tm),'the time of the car was used','That is when the car arrived. The van takes longer.')]},wrongs(start+tv,[-15,15,30,-30],clock).slice(0,3));
 return m.ask({...common,ask:'What is the distance between Town P and Town Q?',answer:D,unit:'km',context:story,steps:base,
  slips:[say(vv*tm/60,'only the distance the van travelled was found','The van had not reached Town Q. Add the distance it still had to go.'),say(d,'the distance left was given','That is how far the van still had to go. Find the whole distance.')]});
}

const ITEMS:[string,number][]=[['skateboard',450],['bicycle',700],['pair of roller skates',1000],['kayak',1250],['scooter',350],['paddle board',900]];
function rental(m:Maker){
 const r=m.r,v=m.variant(2),[A]=two(r);
 const x=m.until(()=>{const items=r.shuffle(ITEMS).slice(0,2),c2=v?2:1,dur=r.pick([60,75,90,105,120,135,150,165,180]),rate=items[0][1]+c2*items[1][1],tot=rate*dur/60;return {items,c2,dur,rate,tot};},
  x=>Number.isInteger(x.tot)&&x.tot%5===0&&x.tot<=7000);
 const {items,c2,dur,rate,tot}=x,[i1,i2]=items,end=r.int(14,19)*60+r.pick([0,15,30,45]);
 const list=`1 ${i1[0]} and ${c2===1?`1 ${i2[0]}`:`2 ${i2[0]}s`}`,pic=table('Rental rate for each item',['Item','Rental rate per hour'],[[i1[0],dol(i1[1])],[i2[0],dol(i2[1])]]);
 const context=[`${A} rented ${list} for the same length of time. Each item is charged at its hourly rate for the time it is rented.`,`${A} paid ${dol(tot)} altogether and returned all the items at ${clock(end)}.`];
 const steps:[string,string][]=[[`Find the cost of renting the items for 1 hour.`,c2===1?`${dol(i1[1])} + ${dol(i2[1])} = ${dol(rate)}`:`${dol(i1[1])} + 2 × ${dol(i2[1])} = ${dol(rate)}`],['Find the number of hours.',`${dol(tot)} ÷ ${dol(rate)} = ${plain(dur/60)} h`]];
 const common={context,picture:pic,clue:'Find the cost of renting all the items for 1 hour. Then see how many hours give the total paid.',start:`The items together cost ${dol(rate)} to rent for 1 hour.`};
 if(v===1)return m.ask({...common,ask:`For how many minutes did ${A} rent the items?`,answer:dur,unit:'min',steps:[...steps,['Change the hours into minutes.',`${plain(dur/60)} × 60 = ${dur} min`]],
  slips:[say(dur/60,'the answer was left in hours','The question asks for minutes. Multiply the hours by 60.'),say(tot/(i1[1]+i2[1])*60,'the 2 items of one kind were counted as 1','Count every item that was rented, including both of the second kind.')]});
 return m.choose({...common,ask:`At what time did ${A} rent the items?`,answer:clock(end-dur),steps:[...steps,['Take the time away from the time they were returned.',`${clock(end)} − ${span(dur)} = ${clock(end-dur)}`]],
  slips:[say(clock(end+dur),'the time was added','The items were rented before they were returned. Take the time away.')]},wrongs(end-dur,[15,-15,30,-30,60,dur],clock).slice(0,3));
}

function gainingClock(m:Maker){
 const r=m.r,v=m.variant(3),[A]=two(r),g=r.int(1,5),h=r.int(6,14),T=r.int(5,20)*60+r.pick([0,10,15,30,40,45]);
 if(v===0){const ans=T+h*60+g*h;
  return m.choose({ask:`What time will the clock show ${h} hours later? Give your answer in the 24-hour clock.`,answer:c24(ans),context:[`${A}’s clock gains ${g} ${g===1?'minute':'minutes'} every hour. It now shows ${c24(T)}.`],
   clue:'A clock that gains shows more time than has really passed. Find the total it gains first.',start:`In ${h} hours the clock gains ${h} × ${g} minutes.`,
   steps:[['Find how much the clock gains.',`${h} × ${g} = ${h*g} min`],[`Add the ${h} hours and the minutes gained to the time now.`,`${c24(T)} + ${h} h + ${h*g} min = ${c24(ans)}`]],
   slips:[say(c24(T+h*60),'the minutes gained were left out','The clock gains every hour. Add the minutes it gains.'),say(c24(T+h*60+g),'only one hour of gain was added',`The clock gains ${g} ${g===1?'minute':'minutes'} in every hour, not only in the first.`)]},wrongs(ans,[-h*g,g,-g,10,-10],c24).slice(0,3));}
 if(v===1){const l=r.int(2,5),ans=T+h*60-l*h;
  return m.choose({ask:`What time will the clock show ${h} hours later? Give your answer in the 24-hour clock.`,answer:c24(ans),context:[`${A}’s clock loses ${l} minutes every hour. It now shows ${c24(T)}.`],
   clue:'A clock that loses shows less time than has really passed. Find the total it loses first.',start:`In ${h} hours the clock loses ${h} × ${l} minutes.`,
   steps:[['Find how much the clock loses.',`${h} × ${l} = ${h*l} min`],[`Add the ${h} hours to the time now, then take the minutes lost away.`,`${c24(T)} + ${h} h − ${h*l} min = ${c24(ans)}`]],
   slips:[say(c24(T+h*60),'the minutes lost were left out','The clock loses time every hour. Take away the minutes it loses.'),say(c24(T+h*60+l*h),'the minutes lost were added','A clock that loses shows an earlier time. Take the minutes away.')]},wrongs(ans,[2*h*l,l,-l,10,-10],c24).slice(0,3));}
 const set=r.int(6,10)*60,real=set+h*60,ans=real+g*h;
 return m.choose({ask:`What time does the clock show then? Give your answer in the 24-hour clock.`,answer:c24(ans),context:[`${A} set a clock to the correct time at ${c24(set)}. The clock gains ${g} ${g===1?'minute':'minutes'} every hour.`,`The correct time is now ${c24(real)}.`],
  clue:'Find how many hours have passed. The clock has gained time in every hour.',start:`From ${c24(set)} to ${c24(real)} is ${h} hours.`,
  steps:[['Find how much the clock gained.',`${h} × ${g} = ${h*g} min`],['Add this to the correct time.',`${c24(real)} + ${h*g} min = ${c24(ans)}`]],
  slips:[say(c24(real),'the time gained was left out','The clock gains time. It shows a later time than the correct time.'),say(c24(real-h*g),'the time gained was taken away','A clock that gains shows a later time. Add the minutes gained.')]},wrongs(ans,[-h*g,g,-g,10,-10],c24).slice(0,3));
}

const TURNS:[number,number][]=[[1,4],[1,2],[3,4],[1,3],[2,3],[1,6],[5,12],[1,5],[3,10],[5,4],[3,2],[7,4],[4,3],[5,2],[9,4]];
function minuteHand(m:Maker){
 const r=m.r,v=m.variant(3),[n,d]=r.pick(TURNS),mins=n*60/d;
 const turn=n>d?`${mixed(n,d)} turns`:`${mixed(n,d)} of a turn`;
 if(v<2){const S=v===0?(r.int(6,22)*60+r.pick([0,15,30,40,45,50])):(r.int(7,10)*60+r.pick([5,10,20,25,35,50])),f=v===0?c24:clock,ans=S+mins;
  return m.choose({ask:v===0?'What time will it show then? Give your answer in the 24-hour clock.':'What time will it show then?',answer:f(ans),context:[`A clock shows ${f(S)}. The minute hand then makes ${turn} clockwise.`],
   clue:'In one full turn the minute hand goes round the clock once, which takes 60 minutes.',start:`Find ${mixed(n,d)} of 60 minutes.`,
   steps:[['Find the minutes for this turn.',`${n}/${d} × 60 = ${mins} min`],['Add them to the time shown.',`${f(S)} + ${mins} min = ${f(ans)}`]],
   slips:[say(f(S+n),'the turn was used as minutes','The turn is a part of 60 minutes, not a number of minutes.'),say(f(S+mins*60/60/2),'the wrong fraction was used','Check the fraction. One whole turn is 60 minutes.')].filter(z=>z.value!==f(ans))},wrongs(ans,[-mins,15,-15,30,mins,10],f).slice(0,3));}
 const S=r.int(1,10)*60+r.pick([0,5,10,20,25,35,40,45]),prop=n<d,ans=mixed(n,d);
 return m.ask({ask:'What fraction of a turn did the minute hand make? Give your answer in its simplest form.',answer:ans,context:[`The time was ${clock(S)}. After a while the time was ${clock(S+mins)}. The minute hand only went clockwise.`],
  clue:'Find how many minutes passed. A full turn is 60 minutes.',start:`Find the number of minutes from ${clock(S)} to ${clock(S+mins)}.`,
  steps:[['Find the minutes that passed.',`${clock(S+mins)} − ${clock(S)} = ${mins} min`],['Write them as a fraction of 60 minutes and simplify.',`${mins}/60 = ${prop?`${n}/${d}`:`${n}/${d} = ${mixed(n,d)}`}`]],
  extra:prop?{requireSimplified:true}:{requireMixed:true},slips:[say(`${mins}/60`,'the fraction was not simplified','Simplify the fraction.')].filter(z=>z.value!==ans)});
}

function ageSum(m:Maker){
 const r=m.r,v=m.variant(2),[B,C]=two(r),P=r.pick(['Mrs Chua','Mr Ong','Mrs Pillai','Mr Tan']),pron=P.startsWith('Mrs')?'her':'his';
 if(v===0){
  const x=m.until(()=>({d:r.int(3,10),k:r.pick([2,3]),M:r.int(34,48)}),x=>x.M-(1+x.k)*x.d>=5&&x.M-(1+x.k)*x.d<=22&&x.M-x.k*x.d>=24);
  const {d,k,M}=x,s=k*d,gap=M-d-s,ans=M+gap;
  return m.ask({ask:`How old will ${P} be when ${pron} two children’s ages added together are equal to ${pron} age?`,answer:ans,unit:'years',context:[`${P} is ${M} years old. ${P}’s daughter ${B} is ${d} years old. ${P}’s son ${C} is ${k===2?'twice':'3 times'} as old as ${B}.`],
   clue:'Each year the children’s ages together go up by 2 years, but the parent’s age goes up by 1 year.',start:`Add the children’s ages now and compare the total with ${P}’s age.`,
   steps:[['Find the children’s ages added together now.',`${d} + ${s} = ${d+s}`],['Find how much more the parent’s age is.',`${M} − ${d+s} = ${gap}`],['Each year the gap gets smaller by 2 − 1 = 1 year, so the number of years is',`${gap} ÷ 1 = ${gap}`],[`Add these years to ${P}’s age.`,`${M} + ${gap} = ${ans}`]],
   slips:[say(gap,'the number of years was given','That is how many years it takes. The question asks how old the parent will be.'),say(M-d-s+M-d-s,'the gap was divided wrongly','Each year the gap closes by only 1 year, because both children and the parent get older.')].filter(z=>z.value!==ans)});
 }
 const x=m.until(()=>({d:r.int(3,8),D:r.int(10,14),j:r.pick([2,3,4])}),x=>{const M=x.j*(x.d+x.D)-(x.D-x.d),y=M-3*x.d;return x.D>x.d+3&&M>=30&&M<=56&&y>=4&&y<=24&&M-2*x.d>=24;});
 const {d,D,j}=x,M=j*(d+D)-(D-d),gap=M-3*d,ans=M+gap,u=j+1;
 return m.ask({ask:`How old will ${P} be when ${pron} two children’s ages added together are equal to ${pron} age?`,answer:ans,unit:'years',context:[`${P} is ${M} years old. ${P}’s son ${C} is twice as old as ${P}’s daughter ${B}.`,`${P} will be ${j} times as old as ${C} when ${B} is ${D} years old.`],
  clue:'Show the daughter’s age now as 1 unit. The son is then 2 units, and he is always 1 unit older than the daughter.',start:`When ${B} is ${D}, ${C} is ${D} years and 1 unit old. Show ${P}’s age then in two ways.`,
  steps:[[`Let ${B}’s age now be 1 unit. Then ${C} is 2 units and is 1 unit older than ${B}. When ${B} is ${D}, ${C} is ${D} years + 1 unit, and ${P} is ${j} times as old as that.`,`${j} × (${D} + 1 unit) = ${j*D} + ${j} units`],
   [`${B} will be ${D} in ${D} years − 1 unit, so ${P} will then be`,`${M} + ${D} − 1 unit = ${M+D} − 1 unit`],
   ['The two ways give the same age. Compare them to find the units.',`${j*D} + ${j} units = ${M+D} − 1 unit, so ${u} units = ${M+D-j*D}`],
   ['Find 1 unit, which is the daughter’s age now.',`${M+D-j*D} ÷ ${u} = ${d}`],
   ['The children’s ages added together are 3 units. Find the gap to the parent’s age.',`${M} − ${3*d} = ${gap}`],
   ['The gap closes by 1 year each year, so this is the number of years. Add it to the age now.',`${M} + ${gap} = ${ans}`]],
  slips:[say(gap,'the number of years was given','That is how many years it takes. The question asks how old the parent will be.'),say(j*(d+D),'the age at the earlier time was given',`That is ${P}’s age when ${B} is ${D}. Find ${P}’s age when the children’s ages added together equal it.`)].filter(z=>z.value!==ans)});
}

function meeting(m:Maker){
 const r=m.r,v=m.variant(2),what=r.pick(['toy cars','marbles','small balls']),dec=r.int(2,6);
 const x=m.until(()=>({k:r.int(3,6),a:r.int(30,90),b:r.int(25,80)}),x=>{const e=(x.k-1)*dec;let d=0;for(let i=0;i<x.k;i++)d+=x.a-i*dec;return x.a>e+3&&x.b>e+3&&Math.abs(x.a-x.b)>=5&&d!==x.a+x.b&&d!==x.k&&d!==x.a;});
 const {k,a,b}=x;let da=0,db=0;for(let i=0;i<k;i++){da+=a-i*dec;db+=b-i*dec;}const L=da+db;
 const seq=Array.from({length:k},(_,i)=>a+b-2*dec*i),sumTxt=seq.join(' + ');
 const common={context:[`Two ${what}, one from each end, started rolling towards each other at the same time along a straight track that is ${num(L)} cm long.`,`In the first second, the first one rolled ${a} cm and the second one rolled ${b} cm. In each second after that, each rolled ${dec} cm less than in the second before.`],
  clue:'Find how far they roll towards each other in each second, together. Keep adding until the track is covered.',start:`In the first second they roll ${a} + ${b} = ${a+b} cm together. In each next second they roll less than this.`,
  steps:[['Find the distance they close in each second.',`${seq.join(', ')} cm`],['Add these up until the total is the length of the track.',`${sumTxt} = ${num(L)} cm`],['Count the seconds.',`${k} seconds`]] as [string,string][]};
 if(v===0)return m.ask({...common,ask:'After how many seconds did they meet?',answer:k,unit:'seconds',slips:[say(Math.round(L/(a+b)),'the first second’s distance was used every time','They roll less each second, so they need more seconds than this.')].filter(z=>z.value!==k)});
 const ds:number[]=[];let t=0;for(let i=0;i<k;i++){t+=a-i*dec;ds.push(a-i*dec);}
 return m.ask({...common,ask:`How far from the starting end of the first one did they meet?`,answer:da,unit:'cm',steps:[...common.steps.slice(0,2),['They met after '+k+' seconds. Add up what the first one rolled in each second.',`${ds.join(' + ')} = ${da} cm`]],slips:[say(db,'the other one’s distance was found','That is how far the second one rolled. Find how far the first one rolled.'),say(L,'the whole track was given','That is the length of the track. Find how far the first one rolled.')].filter(z=>z.value!==da)});
}

function letters(m:Maker){
 const r=m.r,v=m.variant(2);
 const x=m.until(()=>{const len=r.int(5,7),letters=['A','B','C','D'],group=Array.from({length:len},()=>r.pick(letters));return {group,target:r.pick(letters),other:r.pick(letters),n:r.int(8,60)};},
  x=>{const cnt=(l:string)=>x.group.filter(g=>g===l).length;return cnt(x.target)>=1&&cnt(x.target)<=3&&x.other!==x.target&&cnt(x.other)>=1&&new Set(x.group).size>=3&&x.n>cnt(x.target)*2;});
 const {group,target,other,n}=x,cnt=(l:string)=>group.filter(g=>g===l).length,tc=cnt(target),full=Math.ceil(n/tc)-1,left=n-full*tc;
 let pos=0,seen=0;while(seen<left){if(group[pos]===target)seen++;pos++;}
 const len=full*group.length+pos,oc=full*cnt(other)+group.slice(0,pos).filter(g=>g===other).length,ans=v?oc:len;
 return m.ask({ask:v?`What is the smallest possible number of the letter ${other} in the pattern?`:'What is the smallest possible number of letters in the pattern?',answer:ans,unit:v?undefined:'letters',
  context:[`A pattern is made by repeating this group of letters again and again: ${group.join(' ')}.`,`The letter ${target} appears exactly ${n} times in the pattern. The pattern may stop part of the way through a group.`],
  clue:'Find how many times the target letter appears in one group. Then see how many whole groups are used and how far into the last group the pattern goes.',start:`Count the letter ${target} in one group.`,
  steps:[[`Find the number of whole groups. ${n} ÷ ${tc} gives`,`${full} whole groups and ${left} of ${target} left over`],[`The pattern stops at the last ${target} needed. In the last group that is letter number ${pos}.`,`${full} × ${group.length} + ${pos} = ${len}`],...(v?[[`Count the letter ${other} in the whole groups and in the first ${pos} letters of the last group.`,`${full} × ${cnt(other)} + ${group.slice(0,pos).filter(g=>g===other).length} = ${oc}`] as [string,string]]:[])],
  slips:v?[say(len,'the number of letters was given',`That is the number of letters. Count only the letter ${other}.`),say(full*cnt(other)+cnt(other),'a whole group too many was counted','The pattern stops at the last letter needed, so the last group is not complete.')].filter(z=>z.value!==ans):[say(full*group.length+group.length,'the last group was counted in full','The pattern stops at the last letter needed. The last group need not be complete.'),say(Math.ceil(n/tc)*group.length-1,'an extra group was used','The pattern stops at the last letter needed. The last group need not be complete.')].filter(z=>z.value!==ans)});
}

const PATTERNS:Pattern[]=[
 {id:'p6-rates4-unit-price',family:'rate:F014',from:[85360,96836],title:'Unit prices and equal costs',objective:'Find the cost of one unit from equal total costs, or compare prices of bundles with different numbers of items.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],make:unitPrice},
 {id:'p6-rates4-slow-watch',family:'time:F011',from:[85307,100281],title:'A watch that shows the wrong time',objective:'Correct the time on a watch that is slow or fast, then add the journey time and any early margin.',skillIds:['P3.S.TIME.02','P3.S.TIME.03'],make:slowWatch},
 {id:'p6-rates4-output-parts',family:'rate:F004',from:[11438],title:'Output of two machines over different times',objective:'Find how much each machine makes in its own time, add the amounts and then find the time for one machine alone.',skillIds:['P5.S.RATE.02','P3.S.TIME.02'],make:output},
 {id:'p6-rates4-cut-time',family:'rate:F013',from:[83583],title:'Time to cut into pieces',objective:'Use one fewer cut than pieces to find the time for each cut, then find a new time or number of pieces.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],make:cutting},
 {id:'p6-rates4-plausible-speed',family:'speed:F010',from:[96809],title:'Which speed is sensible?',objective:'Choose the most sensible speed for a familiar moving object by thinking how far it goes in a given time.',skillIds:['P5.S.RATE.01'],make:plausibleSpeed},
 {id:'p6-rates4-van-behind',family:'time:F013',from:[100316],title:'Distance and time from how far a vehicle is behind',objective:'Use how far a slower vehicle still has to go to find the whole distance, the speed of the faster one, and a later arrival time.',skillIds:['P5.S.RATE.02','P3.S.TIME.03'],make:overtake},
 {id:'p6-rates4-rental-start',family:'time:F003',from:[5211],title:'Rental start time from the total paid',objective:'Find the cost of hiring the items for one hour, use the total paid to find the time, then count back from the return time.',skillIds:['P5.S.RATE.02','P3.S.TIME.02'],make:rental},
 {id:'p6-rates4-gaining-clock',family:'time:F009',from:[72235],title:'A clock that gains or loses time',objective:'Find the time a clock gains or loses over some hours and read the time it will show.',skillIds:['P5.S.RATE.02','P3.S.TIME.03'],make:gainingClock},
 {id:'p6-rates4-minute-hand',family:'time:F010',from:[77402],title:'Time after the minute hand turns',objective:'Use 60 minutes for one turn of the minute hand to change a part of a turn into minutes and find a time.',skillIds:['P3.S.TIME.02','P4.S.FRAC.03'],make:minuteHand},
 {id:'p6-rates4-age-sum',family:'time:F012',from:[86203],title:'When two children’s ages together equal a parent’s age',objective:'Find the ages now, find how much the gap closes each year, and find the parent’s age when the children’s ages together match it.',skillIds:['P4.S.MD.03','P6.S.RATIO.03'],make:ageSum},
 {id:'p6-rates4-meeting-slowing',family:'speed:F011',from:[101578],title:'Meeting when each second is shorter',objective:'Add the distances covered in each second by two moving objects until they meet.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],make:meeting},
 {id:'p6-rates4-letters-until',family:'new:letters-until',from:[6609],title:'Smallest pattern with a letter shown a number of times',objective:'Use the group that repeats to find how long a pattern is when one letter has appeared a given number of times.',skillIds:['P4.S.WN.05','P4.S.MD.03'],make:letters},
];
export default define(6,PATTERNS);
