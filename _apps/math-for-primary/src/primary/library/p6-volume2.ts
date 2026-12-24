import {define,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {num,plain,gcd,fraction,NAMES} from '../core/kit';

/** Measurement, capacity and water in tanks. */
const round=(n:number,d=3)=>Number(n.toFixed(d));
const exact=(n:number)=>Math.abs(n*1000-Math.round(n*1000))<1e-7;
const vol=['P6.S.VOL.02','P5.S.VOL.04','P5.S.VOL.05'];

/** An open tank seen from the front and a little to the right, with water `d` cm deep. */
function tank(x:number,l:number,w:number,h:number,d:number,labels:{l?:string;w?:string;h?:string;name?:string;d?:string}):FigureItem[]{
 const dx=w*0.45,dy=w*0.35,p=(a:number,y:number,back=0):Pt=>[x+a+back*dx,y+back*dy];
 const items:FigureItem[]=[];
 if(d>0)items.push({k:'poly',p:[p(0,0),p(l,0),p(l,d),p(0,d)],fill:'c'},{k:'poly',p:[p(l,0),p(l,0,1),p(l,d,1),p(l,d)],fill:'c'},{k:'poly',p:[p(0,d),p(l,d),p(l,d,1),p(0,d,1)],fill:'c'});
 items.push({k:'line',p:[p(0,0),p(l,0),p(l,h),p(0,h),p(0,0)]},{k:'line',p:[p(0,h),p(0,h,1),p(l,h,1),p(l,h)]},{k:'line',p:[p(l,0),p(l,0,1),p(l,h,1)]},
  {k:'line',p:[p(0,0),p(0,0,1),p(l,0,1)],dash:true,thin:true},{k:'line',p:[p(0,0,1),p(0,h,1)],dash:true,thin:true});
 if(labels.l)items.push({k:'side',a:p(0,0),b:p(l,0),t:labels.l,flip:true});
 if(labels.w)items.push({k:'side',a:p(l,0),b:p(l,0,1),t:labels.w,flip:true});
 if(labels.h)items.push({k:'side',a:p(0,0),b:p(0,h),t:labels.h});
 if(labels.d)items.push({k:'text',at:p(l/2,d/2),t:labels.d});
 if(labels.name)items.push({k:'text',at:p(l/2,0),t:labels.name,dy:-40});
 return items;
}
const size=(l:number,w:number,h:number)=>`${l} cm long, ${w} cm wide and ${h} cm high`;

const PATTERNS:Pattern[]=[
 {id:'p6-ruler-measure',family:'measurement:F010',from:[11413,26971],title:'Measure a side of a triangle with a ruler',objective:'Read a ruler to the nearest millimetre and round a measurement when asked.',skillIds:['P3.S.MEASURE.02','P2.S.MEASURE.01'],
  make:m=>{
   const v=m.variant(2),start=v?m.r.int(1,2):0;
   const tenths=m.until(()=>m.r.int(32,65),t=>t%10!==0&&t%10!==5),len=tenths/10,end=round(start+len),cm=Math.floor(end),mm=Math.round((end-cm)*10),END=9;
   const P:Pt=[start,0.5],R:Pt=[end,0.5],Q:Pt=[round(start+len*m.r.int(3,7)/10),m.r.int(24,32)/10];
   const items:FigureItem[]=[{k:'poly',p:[P,R,Q],fill:'a'},{k:'poly',p:rect(-0.3,-1.3,END+0.6,1.3)},
    {k:'line',p:[[start,0],P],dash:true,thin:true},{k:'line',p:[[end,0],R],dash:true,thin:true},{k:'dot',at:P},{k:'dot',at:R},
    {k:'text',at:P,t:'P',dx:-14},{k:'text',at:R,t:'R',dx:14},{k:'text',at:Q,t:'Q',dy:14}];
   for(let i=0;i<=END*10;i++)items.push({k:'line',p:[[i/10,0],[i/10,i%10===0?-0.55:i%5===0?-0.4:-0.25]],thin:true});
   for(let i=0;i<=END;i++)items.push({k:'text',at:[i,-0.95],t:String(i)});
   const picture=figure(`Triangle PQR with side PR lying along a ruler marked in centimetres and millimetres. P is at the ${start} cm mark. R is ${mm} small marks after the ${cm} cm mark.`,items);
   const read:[string,string][]=[['Read the marks at P and at R.',`P is at ${start} cm and R is at ${plain(end)} cm`],['Subtract the reading at P from the reading at R.',`${plain(end)} − ${start} = ${plain(len)} cm`]];
   const near=Math.round(len);
   return m.ask({ask:v?'Find the length of PR. Give your answer to the nearest centimetre.':'Find the length of PR. Give your answer in centimetres, to 1 decimal place.',answer:v?near:len,unit:'cm',context:['Use the ruler in the drawing. Each small space on it is 0.1 cm.'],picture,
    clue:'Look at where the side starts and where it ends on the ruler.',start:`Point P is at the ${start} cm mark. Now find the mark at R.`,
    steps:v?[...read,['Round to the nearest centimetre.',`${plain(len)} cm ≈ ${near} cm`]]:read,
    slips:v?[{value:len,slip:'the length was not rounded',say:'Round your length to the nearest whole centimetre.'},{value:Math.round(end),slip:'the reading at R was rounded',say:`P is not at 0. Take away ${start} cm first.`}]
     :[{value:cm,slip:'the small marks were not counted',say:'Count the small marks after the last whole number too.'},{value:round(cm+mm/100),slip:'each small mark was read as 0.01 cm',say:'Ten small marks make 1 cm, so each is 0.1 cm.'}]});
  }},
 {id:'p6-order-measures',family:'measurement:F006',from:[1011,13263],title:'Put measurements in order',objective:'Change measurements to the same unit before putting them in order.',skillIds:['P3.S.MEASURE.03','P5.S.VOL.05'],
  make:m=>{
   const [what,big,small]=m.r.pick([['distances','km','m'],['volumes','ℓ','ml'],['masses','kg','g']]),down=m.variant(2)===1;
   const w=m.r.int(1,4),[x,y]=m.r.shuffle([1,2,3,4,5,6,7,8,9]);
   const values=[10*x+y,100*x+y,100*x+10*y,100*y+10*x].map(n=>w*1000+n);
   const forms=m.r.shuffle([0,1,2,m.r.int(1,2)]);
   const shown=values.map((n,i)=>({n,t:forms[i]===0?`${w} ${big} ${n%1000} ${small}`:forms[i]===1?`${n} ${big==='ℓ'&&i%2?'cm³':small}`:`${plain(n/1000)} ${big}`}));
   const order=(list:typeof shown)=>list.map(s=>s.t).join('; ');
   const sorted=[...shown].sort((a,b)=>down?b.n-a.n:a.n-b.n),right=order(sorted);
   const swap=(i:number)=>{const c=[...sorted];[c[i],c[i+1]]=[c[i+1],c[i]];return order(c);};
   const wrong=[order([...sorted].reverse()),swap(1),swap(m.r.pick([0,2]))];
   let given=m.r.shuffle(shown);if(order(given)===right||order(given)===wrong[0])given=[given[1],given[0],given[3],given[2]];
   const way=down?'from the largest to the smallest':'from the smallest to the largest';
   return m.choose({ask:`Which list shows these ${what} arranged ${way}?`,answer:right,context:[`Here are four ${what}: ${order(given)}.`],
    clue:'Change every measurement to the same unit before you compare.',start:`Write all four in ${small}. Remember that 1 ${big} = 1000 ${small}${big==='ℓ'?' and 1 ml = 1 cm³':''}.`,
    steps:[['Change each measurement to the smaller unit.',given.map(s=>`${s.t} = ${num(s.n)} ${small}`).join(', ')],[`Order the numbers ${way}.`,sorted.map(s=>num(s.n)).join(', ')],['Write the measurements as they were given.',right]],
    slips:[{value:wrong[0],slip:'the order was reversed',say:`Start with the ${down?'largest':'smallest'} one.`},{value:wrong[1],slip:'two measurements were compared wrongly',say:`Write all four in ${small}, then compare again.`},{value:wrong[2],slip:'two measurements were compared wrongly',say:'Check the place value of each number after changing the unit.'}]},wrong);
  }},
 {id:'p6-pails-jugs',family:'volume:F008',from:[22741,3345],title:'Fill a tank with pails and jugs',objective:'Use a known fraction of a tank to link two sizes of container and find what the tank holds.',skillIds:['P6.S.RATIO.03','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2);
   const s=m.until(()=>({k:m.r.int(2,6),p:m.r.int(3,9),q:m.r.int(1,5),j:m.r.int(3,24)}),a=>{const all=(a.p+a.q)*a.k+a.j,g=gcd(a.p*a.k,all);return all/g<=9&&all<=90&&a.p!==a.q&&a.j%a.k!==0;});
   const {k,p,q,j}=s,all=(p+q)*k+j,first=p*k,f=fraction(first,all),[top,bottom]=f.split('/').map(Number),rest=all-first,each=m.r.pick([0.5,0.8,1.5,2]),cap=round(all*each);
   return m.ask({ask:v?'What is the capacity of the tank? Give your answer in litres.':'How many jugs of water can the empty tank hold altogether?',answer:v?cap:all,unit:v?'ℓ':'jugs',
    context:[`${p} identical pails of water fill ${f} of an empty tank. Another ${q} such ${q===1?'pail':'pails'} and ${j} identical jugs of water fill the rest of the tank.${v?` Each jug holds ${plain(each)} ℓ of water.`:''}`],
    clue:'Find how many jugs of water are the same as one pail.',start:`${p} pails fill ${f} of the tank. First find the fraction of the tank that one pail fills.`,
    steps:[['Find the fraction of the tank that one pail fills.',`${f} ÷ ${p} = ${fraction(k,all)}`],[`Find the fraction filled by all ${p+q} pails.`,`${p+q} × ${fraction(k,all)} = ${fraction((p+q)*k,all)}`],[`The ${j} jugs fill the rest of the tank.`,`1 − ${fraction((p+q)*k,all)} = ${fraction(j,all)}`],['Find the number of jugs in a full tank.',`${j} ÷ ${fraction(j,all)} = ${all}`],...(v?[['Multiply by the amount in one jug.',`${all} × ${plain(each)} = ${plain(cap)} ℓ`] as [string,string]]:[])],
    slips:v?[{value:all,slip:'the number of jugs was given',say:'That is the number of jugs. Multiply by the amount in each jug.'},{value:j*each,slip:'only the jugs used were counted',say:`The ${j} jugs fill only part of the tank.`}]
     :[{value:rest,slip:'only the rest of the tank was found',say:'That is the part after the first pails. The question asks about the whole tank.'},{value:j*bottom/(bottom-top),slip:`the other ${q} pails were forgotten`,say:`The rest of the tank holds the jugs and ${q} more ${q===1?'pail':'pails'}.`}]});
  }},
 {id:'p6-flow-rates',family:'volume:F024',from:[57294,103281],title:'Water flowing in and out over time',objective:'Use the amount of water that flows each minute to find a volume or a depth.',skillIds:vol,
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const s=m.until(()=>({l:10*m.r.int(4,8),w:10*m.r.int(3,5),h:10*m.r.int(3,6),d:m.r.int(5,15),F:m.r.int(8,30),t:m.r.int(3,12)}),a=>{const C=a.l*a.w*a.h/1000;return C%a.F===0&&a.t<a.F&&a.d*a.l*a.w/1000+C*a.t/a.F<C;});
    const {l,w,h,d,F,t}=s,C=l*w*h/1000,first=l*w*d/1000,rate=C/F,ans=round(first+rate*t);
    return m.ask({ask:`How many litres of water are in the tank after the tap has run for ${t} minutes?`,answer:ans,unit:'ℓ',context:[`A rectangular tank is ${size(l,w,h)}. A tap can fill the whole empty tank in ${F} minutes. At first, the water in the tank is ${d} cm deep. Then the tap is turned on.`],
     clue:'Find how much water the tap gives in one minute.',start:`The tap fills the whole tank in ${F} minutes. Find the capacity of the tank first.`,
     steps:[['Find the capacity of the tank.',`${l} × ${w} × ${h} = ${num(l*w*h)} cm³ = ${C} ℓ`],['Find the water from the tap each minute.',`${C} ÷ ${F} = ${rate} ℓ`],['Find the water at first.',`${l} × ${w} × ${d} = ${num(l*w*d)} cm³ = ${plain(first)} ℓ`],[`Add the water from ${t} minutes.`,`${plain(first)} + ${t} × ${rate} = ${plain(ans)} ℓ`]],
     slips:[{value:rate*t,slip:'the water already there was left out',say:'Add the water that was in the tank at first.'},{value:first+C,slip:'a whole tank of water was added',say:`The tap ran for only ${t} minutes, not ${F} minutes.`}]});
   }
   if(v===1){
    const s=m.until(()=>({l:10*m.r.int(4,8),w:10*m.r.int(3,5),d:m.r.int(20,40),a:100*m.r.int(5,30),b:100*m.r.int(5,30),t:m.r.int(5,25)}),x=>x.a!==x.b&&x.l*x.w*x.d+(x.a-x.b)*x.t>5000&&(x.l*x.w*x.d+(x.a-x.b)*x.t)/(x.l*x.w)<=55);
    const {l,w,d,a,b,t}=s,first=l*w*d,net=a-b,end=first+net*t,ans=end/1000;
    return m.ask({ask:`How much water is in the tank after ${t} minutes? Give your answer in litres.`,answer:ans,unit:'ℓ',context:[`A rectangular tank with a base ${l} cm by ${w} cm is filled with water to a height of ${d} cm. Then two taps are turned on at the same time. One tap adds ${num(a)} cm³ of water each minute. The other drains ${num(b)} cm³ of water each minute. The tank does not overflow or become empty.`],
     clue:'Find how much the water changes in one minute.',start:`In one minute, ${num(a)} cm³ goes in and ${num(b)} cm³ goes out.`,
     steps:[['Find the water at first.',`${l} × ${w} × ${d} = ${num(first)} cm³`],[`Find the change in one minute. The water ${net>0?'increases':'decreases'}.`,`${num(Math.max(a,b))} − ${num(Math.min(a,b))} = ${num(Math.abs(net))} cm³`],[`Find the water after ${t} minutes.`,`${num(first)} ${net>0?'+':'−'} ${t} × ${num(Math.abs(net))} = ${num(end)} cm³`],['Change to litres.',`${num(end)} ÷ 1000 = ${plain(ans)} ℓ`]],
     slips:[{value:(first+a*t)/1000,slip:'the draining tap was forgotten',say:'One tap is taking water out at the same time.'},{value:(first-net*t)/1000,slip:'the two taps were swapped',say:`Check which tap is stronger: ${num(a)} cm³ goes in and ${num(b)} cm³ goes out.`}]});
   }
   const s=m.until(()=>({p:m.r.pick([20,25,30]),q:m.r.pick([20,25]),a:m.r.pick([30,40,50]),b:m.r.pick([20,30]),h:m.r.int(4,15),t:m.r.int(4,20)}),x=>{const total=(x.p*x.q+x.a*x.b)*x.h;return total%x.t===0&&(total/x.t)%50===0;});
   const {p,q,a,b,h,t}=s,A=p*q,B=a*b,all=(A+B)*h,r=all/t;
   return m.ask({ask:'What is the height of the water in each container after that?',answer:h,unit:'cm',context:[`Water drains from a full tank at ${num(r)} cm³ each minute for ${t} minutes. It runs into two empty rectangular containers. One base is ${p} cm by ${q} cm and the other is ${a} cm by ${b} cm. In the end, the water is at the same height in both containers. None of it overflows.`],
    clue:'Water at the same height in two containers is like one layer over both bases.',start:`First find the volume of water that drains out in ${t} minutes.`,
    steps:[['Find the water that drains out.',`${num(r)} × ${t} = ${num(all)} cm³`],['Add the two base areas.',`${p} × ${q} + ${a} × ${b} = ${num(A+B)} cm²`],['Divide the volume by the total base area.',`${num(all)} ÷ ${num(A+B)} = ${h} cm`]],
    slips:[{value:all/A,slip:'only one container was used',say:'The water is shared between both containers. Use both bases.'},{value:all/B,slip:'only one container was used',say:'The water is shared between both containers. Use both bases.'}]});
  }},
 {id:'p6-equal-height-volumes',family:'volume:F022',from:[1045,46604],title:'Containers filled to the same height',objective:'Compare volumes of the same height by comparing their base areas.',skillIds:['P6.S.VOL.02','P6.S.VOL.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===2){
    const h=m.r.int(3,12),all=m.until(()=>[0,1,2].map(()=>[m.r.int(4,15),m.r.int(3,10)]),x=>new Set(x.map(([a,b])=>a*b)).size===3),areas=all.map(([a,b])=>a*b),names=['X','Y','Z'];
    const hi=names[areas.indexOf(Math.max(...areas))],lo=names[areas.indexOf(Math.min(...areas))],say=(a:string,b:string)=>`${a} has the greatest volume and ${b} has the least`;
    const wrong=m.r.shuffle(names.flatMap(a=>names.filter(b=>b!==a).map(b=>say(a,b))).filter(x=>x!==say(hi,lo))).slice(0,3);
    return m.choose({ask:'Which statement is correct?',answer:say(hi,lo),context:[`Cuboids X, Y and Z are each ${h} cm high. Their bases are rectangles. ${all.map(([a,b],i)=>`The base of ${names[i]} is ${a} cm by ${b} cm.`).join(' ')}`],
     clue:'The cuboids are equally tall, so only the base areas matter.',start:'Find the base area of each cuboid.',
     steps:[['Find the three base areas.',all.map(([a,b],i)=>`${names[i]}: ${a} × ${b} = ${areas[i]} cm²`).join(', ')],['With equal heights, the bigger base gives the bigger volume.',say(hi,lo)]],
     slips:[{value:say(lo,hi),slip:'the greatest and least were swapped',say:'The largest base area gives the greatest volume.'}]},wrong);
   }
   const s=m.until(()=>({a:5*m.r.int(6,12),b:5*m.r.int(4,8),c:5*m.r.int(4,8),d:5*m.r.int(4,6),h:m.r.int(8,30)}),x=>x.a*x.b>x.c*x.d+200&&x.a*x.b!==2*x.c*x.d&&exact((x.a*x.b-x.c*x.d)*x.h/1000)&&![x.a,x.b,x.c,x.d].includes(x.h));
   const {a,b,c,d,h}=s,A=a*b,B=c*d,diff=(A-B)*h/1000,H=Math.ceil((h+5)/5)*5,ansB=B*h/1000;
   const picture=figure(`Two open rectangular tanks, X and Y, with water at the same height. The base of X is ${a} cm by ${b} cm. The base of Y is ${c} cm by ${d} cm.`,[...tank(0,a,b,H,h,{l:`${a} cm`,w:`${b} cm`,name:'Tank X'}),...tank(a+b*0.45+30,c,d,H,h,{l:`${c} cm`,w:`${d} cm`,name:'Tank Y'})]);
   const context=[`The water in Tank X and Tank Y is at the same height. Tank X holds ${plain(diff)} ℓ more water than Tank Y.`];
   const steps:[string,string][]=[['Find the two base areas.',`X: ${a} × ${b} = ${num(A)} cm², Y: ${c} × ${d} = ${num(B)} cm²`],['Find the difference between the base areas.',`${num(A)} − ${num(B)} = ${num(A-B)} cm²`],['Change the extra water to cm³.',`${plain(diff)} ℓ = ${num(diff*1000)} cm³`],['The extra water divided by the extra base area is the height.',`${num(diff*1000)} ÷ ${num(A-B)} = ${h} cm`]];
   return m.ask(v===0?{ask:'What is the height of the water?',answer:h,unit:'cm',context,picture,clue:'At the same height, the extra water comes from the extra base area.',start:'Find the base area of each tank and subtract.',steps,
     slips:[{value:diff*1000/A,slip:'only the base of Tank X was used',say:'Divide by the difference of the two base areas.'},{value:diff*1000/(A+B),slip:'the base areas were added',say:'The extra water sits on the extra base area, so subtract the areas.'}]}
    :{ask:'How much water is in Tank Y? Give your answer in litres.',answer:ansB,unit:'ℓ',context,picture,clue:'First find the height of the water from the extra volume.',start:'Find how much bigger the base of Tank X is.',steps:[...steps,['Find the water in Tank Y.',`${num(B)} × ${h} = ${num(B*h)} cm³ = ${plain(ansB)} ℓ`]],
     slips:[{value:A*h/1000,slip:'the water in Tank X was found',say:'That is Tank X. Use the base of Tank Y.'}]});
  }},
 {id:'p6-base-area-depth',family:'volume:F001',from:[3372,46124],title:'Find a base area or a depth from a volume',objective:'Use volume = base area × height to find the part that is missing.',skillIds:['P6.S.VOL.02','P6.S.VOL.01','P5.S.VOL.05'],
  make:m=>{
   const v=m.variant(4);
   if(v===3){
    const A=m.r.pick([40,50,60,80,96,112,120]),h=m.r.int(9,16),g=m.r.int(3,7),V=A*h,cap=V+A*g;
    const body=h+g-3,neck=body*0.35,W=10,shape=(x:number,flip:boolean):Pt[]=>{const pts:Pt[]=[[0,0],[W,0],[W,body],[W*0.65,body+2],[W*0.65,body+2+neck],[W*0.35,body+2+neck],[W*0.35,body+2],[0,body]];return pts.map(([a,y])=>[x+a,flip?body+2+neck-y:y]);};
    const top=body+2+neck,level=top-g,items:FigureItem[]=[{k:'poly',p:rect(0,0,W,h),fill:'c'},{k:'poly',p:shape(0,false)},{k:'poly',p:[[24+W*0.35,0],[24+W*0.65,0],[24+W*0.65,neck],[24+W,neck+2],[24+W,level],[24,level],[24,neck+2],[24+W*0.35,neck]],fill:'c'},{k:'poly',p:shape(24,true)},
     {k:'side',a:[0,0],b:[0,h],t:`${h} cm`,bar:true},{k:'side',a:[24+W,level],b:[24+W,top],t:`${g} cm`,flip:true,bar:true}];
    return m.pair({ask:'(a) What is the base area of the bottle, in cm²? (b) What is the capacity of the bottle, in ml?',context:[`A closed bottle holds ${num(V)} cm³ of water. When it stands upright, the water is ${h} cm high. When it is turned upside down, there is a ${g} cm space between the water and the base. The sides of the bottle are straight around the water level in both pictures.`],
     picture:figure(`The same bottle twice. Upright, the water is ${h} cm high in the straight part. Upside down, there is a ${g} cm empty space between the water and the base, which is now at the top.`,items),
     clue:'The water has the same volume both ways. The empty space is also the same both ways.',start:`Upright, the water is a column ${h} cm high with the same base as the bottle.`,
     steps:[['(a) Divide the water by its height.',`${num(V)} ÷ ${h} = ${A} cm²`],['Find the empty space, using the upside-down bottle.',`${A} × ${g} = ${num(A*g)} cm³`],['(b) Add the water and the empty space.',`${num(V)} + ${num(A*g)} = ${num(cap)} cm³ = ${num(cap)} ml`]]},[A,cap],['(a) Base area (cm²)','(b) Capacity (ml)']);
   }
   const d=m.r.int(8,40),A=50*m.r.int(8,40),V=A*d,L=V/1000;
   if(v===0)return m.ask({ask:'What is the base area of the tank?',answer:A,unit:'cm²',context:[`A tank with straight sides holds ${plain(L)} ℓ of water. The water is ${d} cm deep.`],
    clue:'Volume is base area × height. Work backwards to the base area.',start:`Change ${plain(L)} ℓ to cm³ first.`,
    steps:[['Change litres to cm³.',`${plain(L)} × 1000 = ${num(V)} cm³`],['Divide the volume by the depth.',`${num(V)} ÷ ${d} = ${num(A)} cm²`]],
    slips:[{value:L/d,slip:'litres were not changed to cm³',say:'1 ℓ = 1000 cm³. Change the volume first.'},{value:V*d,slip:'the volume was multiplied by the depth',say:'Divide the volume by the depth.'}]});
   if(v===1)return m.ask({ask:'How deep is the water?',answer:d,unit:'cm',context:[`${plain(L)} ℓ of water is poured into an empty tank. The tank has a flat base of area ${num(A)} cm² and straight sides. The water does not overflow.`],
    clue:'The water takes the shape of the tank: base area × depth.',start:`Change ${plain(L)} ℓ to cm³.`,
    steps:[['Change litres to cm³.',`${plain(L)} × 1000 = ${num(V)} cm³`],['Divide the volume by the base area.',`${num(V)} ÷ ${num(A)} = ${d} cm`]],
    slips:[{value:d/10,slip:'1 ℓ was taken as 100 cm³',say:'1 ℓ = 1000 cm³.'},{value:d*10,slip:'the unit change was wrong',say:'1 ℓ = 1000 cm³. Count the zeros again.'}]});
   const H=m.r.pick([20,25,40,50]),base=20*m.r.int(20,100),need=base*H/1000;
   return m.ask({ask:'What is the smallest base area the tank can have?',answer:base,unit:'cm²',context:[`A tank with straight sides must be able to hold ${plain(need)} ℓ of water. It can be at most ${H} cm high.`],
    clue:'For the same volume, a taller tank needs a smaller base. So use the greatest height.',start:`Use a height of ${H} cm and change ${plain(need)} ℓ to cm³.`,
    steps:[['Change litres to cm³.',`${plain(need)} × 1000 = ${num(base*H)} cm³`],['Divide by the greatest height allowed.',`${num(base*H)} ÷ ${H} = ${num(base)} cm²`]],
    slips:[{value:need/H,slip:'litres were not changed to cm³',say:'Change litres to cm³ before dividing.'},{value:base*H,slip:'the volume was given',say:'That is the volume in cm³. Divide it by the height.'}]});
  }},
 {id:'p6-fraction-of-tank',family:'volume:F006',from:[5209,62290],title:'A tank that is partly full',objective:'Find the water in a tank that is filled to a fraction of its height, and pour it into another tank.',skillIds:['P5.S.VOL.04','P6.S.VOL.01','P5.S.FRAC.05'],
  make:m=>{
   const v=m.variant(2),[n,d]=m.r.pick([[1,2],[2,3],[3,4],[2,5],[3,5],[4,5],[5,6],[3,8],[5,8]]);
   const l=10*m.r.int(3,6),w=10*m.r.int(2,4),h=d*m.r.int(2,Math.floor(40/d)),water=l*w*h*n/d;
   if(v===0)return m.ask({ask:'How much water is in the tank? Give your answer in litres.',answer:water/1000,unit:'ℓ',context:[`A rectangular tank is ${size(l,w,h)}. It is ${n}/${d} filled with water.`],
    picture:figure(`An open rectangular tank ${size(l,w,h)}, partly filled with water.`,tank(0,l,w,h,h*n/d,{l:`${l} cm`,w:`${w} cm`,h:`${h} cm`})),
    clue:'Find the volume of the whole tank, then take the fraction of it.',start:`Multiply ${l} × ${w} × ${h} first.`,
    steps:[['Find the volume of the tank.',`${l} × ${w} × ${h} = ${num(l*w*h)} cm³`],[`Find ${n}/${d} of it.`,`${n}/${d} × ${num(l*w*h)} = ${num(water)} cm³`],['Change to litres.',`${num(water)} ÷ 1000 = ${plain(water/1000)} ℓ`]],
    slips:[{value:l*w*h/1000,slip:'the full tank was found',say:`The tank is only ${n}/${d} full.`},{value:(l*w*h-water)/1000,slip:'the empty part was found',say:'That is the empty space. Find the water.'}]});
   const [p,q]=m.r.pick([[1,2],[2,3],[3,4],[2,5],[3,5]]);
   const s=m.until(()=>{const a=10*m.r.int(3,6),b=10*m.r.int(2,4),c=d*m.r.int(2,Math.floor(40/d)),B=50*m.r.int(8,60);return {l:a,w:b,h:c,B,deep:a*b*c*n/d/B};},x=>Number.isInteger(x.deep)&&x.deep>=4&&x.deep%p===0&&x.deep*q/p<=80);
   const H=s.deep*q/p,pour=s.l*s.w*s.h*n/d;
   return m.ask({ask:'What is the height of Tank G?',answer:H,unit:'cm',context:[`Tank H is ${size(s.l,s.w,s.h)}. It is ${n}/${d} filled with water. All this water is poured into an empty Tank G, which has a base area of ${num(s.B)} cm². Tank G is then ${p}/${q} full.`],
    clue:'The volume of water stays the same when it is poured.',start:`Find the volume of water in Tank H: ${n}/${d} of ${s.l} × ${s.w} × ${s.h}.`,
    steps:[['Find the water in Tank H.',`${n}/${d} × ${s.l} × ${s.w} × ${s.h} = ${num(pour)} cm³`],['Find the depth of this water in Tank G.',`${num(pour)} ÷ ${num(s.B)} = ${s.deep} cm`],[`This depth is ${p}/${q} of the height of Tank G.`,`${s.deep} ÷ ${p} × ${q} = ${H} cm`]],
    slips:[{value:s.deep,slip:'the depth of the water was given',say:`Tank G is only ${p}/${q} full, so it is taller than the water.`},{value:s.deep*p/q,slip:'the fraction was taken of the water depth',say:`The water depth is ${p}/${q} of the height. The height must be bigger.`}]});
  }},
 {id:'p6-depth-before-after',family:'volume:F017',from:[16800,73008],title:'Depth before or after water is moved',objective:'Work forwards or backwards from water added or taken away to find a depth.',skillIds:vol,
  make:m=>{
   const v=m.variant(3),l=10*m.r.int(3,6),w=5*m.r.int(4,8),A=l*w;
   if(v===0){
    const [n,d]=m.r.pick([[1,2],[2,3],[3,4],[4,5],[5,6]]),h=d*m.r.int(3,Math.floor(42/d)),end=h*n/d,first=m.r.int(2,end-2),x=A*(end-first)/1000;
    return m.ask({ask:'What was the height of the water at first?',answer:first,unit:'cm',context:[`A rectangular tank is ${size(l,w,h)}. It had some water in it. After ${plain(x)} ℓ of water was poured in, the tank was ${n}/${d} full.`],
     clue:'Find the depth at the end, then take away the depth that was added.',start:`The tank is ${n}/${d} full at the end, so the water is ${n}/${d} of ${h} cm deep.`,
     steps:[['Find the depth at the end.',`${n}/${d} × ${h} = ${end} cm`],['Find the depth of the water poured in.',`${num(x*1000)} ÷ (${l} × ${w}) = ${end-first} cm`],['Subtract.',`${end} − ${end-first} = ${first} cm`]],
     slips:[{value:end,slip:'the depth at the end was given',say:'That is the depth after pouring. Take away the water that was added.'},{value:end-first,slip:'the depth added was given',say:'That is how much the water rose. Find the depth before that.'}]});
   }
   if(v===1){
    const h=m.r.int(20,40),gap=m.r.int(4,h-5),x=A*gap;
    return m.ask({ask:'How deep was the water at first?',answer:h-gap,unit:'cm',context:[`A rectangular tank is ${size(l,w,h)}. It needs ${num(x)} ml more water to be filled to the brim.`],
     clue:'The water still needed fills the empty space at the top.',start:`Find the height of the empty space: ${num(x)} cm³ on a base of ${l} cm by ${w} cm.`,
     steps:[['Find the base area.',`${l} × ${w} = ${num(A)} cm²`],['Find the height of the empty space.',`${num(x)} ÷ ${num(A)} = ${gap} cm`],['Take it away from the height of the tank.',`${h} − ${gap} = ${h-gap} cm`]],
     slips:[{value:gap,slip:'the empty space was given',say:'That is the height of the empty part. Take it from the height of the tank.'}]});
   }
   const s=m.until(()=>({d:m.r.int(15,35),n:m.r.int(3,12),c:50*m.r.int(4,30)}),x=>{const left=x.d-x.n*x.c/A;return left>2&&exact(left*10)&&x.n*x.c%A!==0||left>2&&x.n*x.c%A===0;});
   const {d,n,c}=s,used=n*c,left=round(d-used/A);
   return m.ask({ask:'What is the height of the water left in the tank?',answer:left,unit:'cm',context:[`A rectangular tank with a base ${l} cm by ${w} cm holds water ${d} cm deep. ${m.r.pick(NAMES)} takes water from it to fill ${n} identical empty bottles to the brim. Each bottle holds ${num(c)} ml.`],
    clue:'Find the water taken out and how much the level drops.',start:`Find the water in ${n} bottles.`,
    steps:[['Find the water taken out.',`${n} × ${num(c)} = ${num(used)} ml = ${num(used)} cm³`],['Find how far the level drops.',`${num(used)} ÷ (${l} × ${w}) = ${plain(used/A)} cm`],['Take this from the depth at first.',`${d} − ${plain(used/A)} = ${plain(left)} cm`]],
    slips:[{value:used/A,slip:'the drop in the level was given',say:'That is how far the water went down. Find what is left.'},{value:d-c/A,slip:'only one bottle was taken out',say:`${n} bottles were filled.`}]});
  }},
 {id:'p6-level-two-tanks',family:'volume:F019',from:[17097,38512],title:'Water levels out',objective:'Keep the total volume of water the same and share it over the whole base.',skillIds:vol,
  make:m=>{
   const v=m.variant(3),w=5*m.r.int(4,8);
   if(v===1){
    const s=m.until(()=>({a:5*m.r.int(4,10),b:5*m.r.int(3,8),x:m.r.int(12,36),y:m.r.int(0,1)?0:m.r.int(3,10)}),t=>t.x>t.y+5&&(t.a*t.x+t.b*t.y)%(t.a+t.b)===0);
    const {a,b,x,y}=s,L=a+b,h=(a*x+b*y)/L,H=Math.ceil((x+4)/5)*5;
    const items=tank(0,L,w,H,0,{l:`${L} cm`,w:`${w} cm`});
    items.unshift({k:'poly',p:rect(0,0,a,x),fill:'c'},...(y?[{k:'poly' as const,p:rect(a,0,b,y),fill:'c' as const}]:[]));
    items.push({k:'line',p:[[a,0],[a,H]]},{k:'side',a:[0,H],b:[a,H],t:`${a} cm`},{k:'side',a:[0,0],b:[0,x],t:`${x} cm`,bar:true},...(y?[{k:'text' as const,at:[a+b/2,y] as Pt,t:`${y} cm`,dy:12}]:[]));
    return m.ask({ask:'The partition is taken out. What is the new height of the water?',answer:h,unit:'cm',context:[`A rectangular tank ${L} cm long and ${w} cm wide is split into two parts by a very thin partition. The left part is ${a} cm long and holds water ${x} cm deep. ${y?`The right part holds water ${y} cm deep.`:'The right part is empty.'}`],
     picture:figure(`A tank ${L} cm long and ${w} cm wide with a partition ${a} cm from the left end. The water on the left is ${x} cm deep and the water on the right is ${y} cm deep.`,items),
     clue:'No water is lost. It spreads over the whole base.',start:'Both parts have the same width, so compare the lengths.',
     steps:[['Find the total water.',`${a} × ${w} × ${x}${y?` + ${b} × ${w} × ${y}`:''} = ${num(w*(a*x+b*y))} cm³`],['Find the whole base area.',`${L} × ${w} = ${num(L*w)} cm²`],['Divide the water by the base area.',`${num(w*(a*x+b*y))} ÷ ${num(L*w)} = ${h} cm`]],
     slips:[{value:(x+y)/2,slip:'the two depths were averaged',say:'The two parts are not the same size. Find the total volume of water.'},{value:x,slip:'the old depth was given',say:'The water spreads out, so its height changes.'}]});
   }
   const s=m.until(()=>({a:10*m.r.int(3,6),b:10*m.r.int(2,5),w2:5*m.r.int(4,8),x:m.r.int(15,40),y:v===2?m.r.int(3,12):0}),t=>{const A=t.a*w,B=t.b*t.w2,total=A*t.x+B*t.y,z=total/(A+B);return total%(A+B)===0&&z>t.y+2&&![t.a,t.b,t.w2,w,t.x,t.y].includes(v===2?z-t.y:z);});
   const {a,b,w2,x,y}=s,A=a*w,B=b*w2,total=A*x+B*y,h=total/(A+B),H=Math.ceil((x+4)/5)*5;
   const picture=figure(`Two tanks joined by a pipe with a closed tap. Tank P is ${a} cm by ${w} cm with water ${x} cm deep. Tank Q is ${b} cm by ${w2} cm ${y?`with water ${y} cm deep`:'and is empty'}.`,
    [...tank(0,a,w,H,x,{l:`${a} cm`,w:`${w} cm`,name:'Tank P'}),{k:'side',a:[0,0],b:[0,x],t:`${x} cm`,bar:true},...tank(a+w*0.45+30,b,w2,H,y,{l:`${b} cm`,w:`${w2} cm`,d:y?`${y} cm`:undefined,name:'Tank Q'}),{k:'line',p:[[a,1.5],[a+w*0.45+30,1.5]]}]);
   return m.ask({ask:v===2?'By how many centimetres does the water in Tank Q rise?':'What is the height of the water in each tank in the end?',answer:v===2?h-y:h,unit:'cm',context:[`Tank P and Tank Q are joined by a pipe with a tap. At first the tap is closed. When it is opened, water flows until the water in both tanks is at the same height. The water in the pipe can be ignored.`],picture,
    clue:'At the same height, the water is one layer over both bases.',start:'Find the total water at first and the total base area.',
    steps:[['Find the total water at first.',`${a} × ${w} × ${x}${y?` + ${b} × ${w2} × ${y}`:''} = ${num(total)} cm³`],['Add the two base areas.',`${a} × ${w} + ${b} × ${w2} = ${num(A+B)} cm²`],['Find the new height.',`${num(total)} ÷ ${num(A+B)} = ${h} cm`],...(v===2?[['Subtract the depth at first in Tank Q.',`${h} − ${y} = ${h-y} cm`] as [string,string]]:[])],
    slips:v===2?[{value:h,slip:'the new height was given',say:'The question asks how far the water rose. Take away the old depth.'},{value:x-h,slip:'the fall in Tank P was found',say:'That is how far Tank P went down. Look at Tank Q.'}]
     :[{value:total/B,slip:'only the base of Tank Q was used',say:'The water stays in both tanks. Use both bases.'},{value:(x+y)/2,slip:'the depths were shared equally',say:'The bases are not equal. Work with volumes.'}]});
  }},
 {id:'p6-transfer-receiving',family:'volume:F018',from:[4315,12156],title:'Pour water into another container',objective:'Carry a volume of water to a new container to find its depth or the space left.',skillIds:['P6.S.VOL.02','P5.S.VOL.04','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const k=m.r.int(2,3),B=10*m.r.int(8,30),h=m.r.int(4,12),H=k*h+m.r.int(3,20),water=k*B*h,more=B*H-water;
    return m.ask({ask:'How much more water is needed to fill Container B to the brim?',answer:more,unit:'cm³',context:[`The base area of Container A is ${k===2?'twice':'3 times'} the base area of Container B. The base area of Container B is ${num(B)} cm² and it is ${H} cm high. Container A holds water ${h} cm deep. All of this water is poured into the empty Container B.`],
     clue:'Find the water first. It does not change when poured.',start:`Find the base area of A from the base area of B.`,
     steps:[['Find the base area of A.',`${k} × ${num(B)} = ${num(k*B)} cm²`],['Find the water.',`${num(k*B)} × ${h} = ${num(water)} cm³`],['Find the capacity of B.',`${num(B)} × ${H} = ${num(B*H)} cm³`],['Subtract.',`${num(B*H)} − ${num(water)} = ${num(more)} cm³`]],
     slips:[{value:B*H-B*h,slip:'A was given the same base as B',say:`The base of A is ${k} times as big as that of B.`},{value:water,slip:'the water was given',say:'That is the water in B. Find the space that is left.'}]});
   }
   if(v===1){
    const s=m.r.pick([20,25,30,40]),depth=m.r.int(4,15),n=m.r.int(2,3),total=s*s*depth,each=total/n;
    const ok=m.until(()=>({s:m.r.pick([20,30,40]),depth:m.r.int(4,15),n:m.r.int(2,5)}),x=>x.s*x.s*x.depth%(x.n*50)===0);
    const t=Number.isInteger(each)&&each%50===0?{s,depth,n}:ok,all=t.s*t.s*t.depth,one=all/t.n;
    return m.ask({ask:'What is the height of the water in the tank?',answer:t.depth,unit:'cm',context:[`${t.n} pails each hold ${num(one)} cm³ of water. All the water is poured into an empty tank with a square base of side ${t.s} cm. No water spills.`],
     clue:'Find all the water, then spread it over the base.',start:`Find the water in ${t.n} pails and the area of the square base.`,
     steps:[['Find the total water.',`${t.n} × ${num(one)} = ${num(all)} cm³`],['Find the base area.',`${t.s} × ${t.s} = ${num(t.s*t.s)} cm²`],['Divide.',`${num(all)} ÷ ${num(t.s*t.s)} = ${t.depth} cm`]],
     slips:[{value:one/(t.s*t.s),slip:'only one pail was used',say:`There are ${t.n} pails of water.`},{value:all/t.s,slip:'the side of the base was used as its area',say:`The base area is ${t.s} × ${t.s}.`}]});
   }
   const [n,d]=m.r.pick([[1,2],[2,3],[3,4],[3,5],[4,5]]),[p,q]=m.r.pick([[1,2],[1,3],[2,3],[1,4],[3,4]]);
   const s=m.until(()=>({l:10*m.r.int(3,6),w:10*m.r.int(2,4),h:d*m.r.int(3,8),a:5*m.r.int(4,8),b:5*m.r.int(3,6),deep:0}),x=>{x.deep=x.l*x.w*x.h*n*p/(d*q)/(x.a*x.b);return Number.isInteger(x.deep)&&x.deep>=4&&x.deep<=40;});
   const {l,w,h,a,b,deep}=s,water=l*w*h*n/d,moved=water*p/q;
   return m.ask({ask:'What is the height of the water in Tank Y?',answer:deep,unit:'cm',context:[`Tank X is ${size(l,w,h)}. It is ${n}/${d} full of water. ${p}/${q} of this water is poured into an empty Tank Y with a base ${a} cm by ${b} cm. Tank Y does not overflow.`],
    clue:'Find the water in Tank X, then the part that is moved.',start:`Find ${n}/${d} of the volume of Tank X.`,
    steps:[['Find the water in Tank X.',`${n}/${d} × ${l} × ${w} × ${h} = ${num(water)} cm³`],['Find the water poured out.',`${p}/${q} × ${num(water)} = ${num(moved)} cm³`],['Divide by the base area of Tank Y.',`${num(moved)} ÷ (${a} × ${b}) = ${deep} cm`]],
    slips:[{value:water/(a*b),slip:'all the water was moved',say:`Only ${p}/${q} of the water goes into Tank Y.`},{value:(water-moved)/(a*b),slip:'the water left behind was used',say:'That is what stays in Tank X. Use the water poured out.'}]});
  }},
 {id:'p6-final-ratio-tanks',family:'volume:F020',from:[41932,82272],title:'Pour until the tanks reach a ratio',objective:'Keep the total water the same and share it according to the final ratio.',skillIds:['P6.S.RATIO.03','P6.S.VOL.02','P5.S.VOL.04'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const [p,q]=m.r.pick([[2,1],[3,1],[3,2],[4,1],[4,3],[5,3]]);
    const s=m.until(()=>({l:10*m.r.int(3,6),w:10*m.r.int(2,4),h:m.r.int(20,40),a:10*m.r.int(3,5),b:10*m.r.int(2,4),y:m.r.int(5,15)}),x=>{const all=x.l*x.w*x.h+x.a*x.b*x.y,A=all*p/(p+q);return all%(500*(p+q))===0&&A<x.l*x.w*x.h&&(all-A)/(x.a*x.b)<=45;});
    const {l,w,h,a,b,y}=s,all=l*w*h+a*b*y,part=all/(p+q),ans=part*p/1000;
    return m.ask({ask:'How much water is left in Tank A? Give your answer in litres.',answer:ans,unit:'ℓ',context:[`Tank A is ${size(l,w,h)} and is full of water. Tank B has a base ${a} cm by ${b} cm and holds water ${y} cm deep. Some water is poured from A into B until the volume of water in A and in B is in the ratio ${p} : ${q}. Nothing spills.`],
     clue:'The total amount of water does not change.',start:`Find the water in both tanks at first. Then split it into ${p+q} equal units.`,
     steps:[['Find all the water.',`${l} × ${w} × ${h} + ${a} × ${b} × ${y} = ${num(all)} cm³`],[`Find one of the ${p+q} units.`,`${num(all)} ÷ ${p+q} = ${num(part)} cm³`],[`Tank A has ${p} units.`,`${p} × ${num(part)} = ${num(part*p)} cm³`],['Change to litres.',`${num(part*p)} ÷ 1000 = ${plain(ans)} ℓ`]],
     slips:[{value:part*q/1000,slip:'the water in Tank B was found',say:`Tank A has ${p} units, not ${q}.`},{value:l*w*h*p/(p+q)/1000,slip:'the water in Tank B at first was left out',say:'Add the water in both tanks before you split it.'}]});
   }
   const k=m.r.int(2,3);
   const s=m.until(()=>({l:10*m.r.int(3,5),w:10*m.r.int(2,4),h:5*m.r.int(8,20),side:10*m.r.int(3,6),x:0}),t=>{const total=t.l*t.w*t.h,den=k*t.l*t.w+t.side*t.side;t.x=total/den;return Number.isInteger(t.x)&&k*t.x<t.h;});
   const {l,w,h,side,x}=s,A=l*w,B=side*side,total=A*h;
   return m.ask({ask:'What is the height of the water in Tank X in the end?',answer:k*x,unit:'cm',context:[`Tank X is ${size(l,w,h)} and is full of water. Tank Y is empty and has a square base of side ${side} cm. Water is poured from X into Y until the water in X is ${k===2?'twice':'3 times'} as high as the water in Y. Nothing spills.`],
    picture:figure(`Tank X, ${size(l,w,h)}, is full of water. Tank Y, with a square base of side ${side} cm, is empty.`,[...tank(0,l,w,h,h,{l:`${l} cm`,w:`${w} cm`,h:`${h} cm`,name:'Tank X'}),...tank(l+w*0.45+25,side,side,Math.min(h,60),0,{l:`${side} cm`,w:`${side} cm`,name:'Tank Y'})]),
    clue:`Let the height in Y be 1 unit. Then the height in X is ${k} units.`,start:`One unit of height in X holds ${l} × ${w} cm³ for each centimetre, and it has ${k} units.`,
    steps:[['Find all the water.',`${l} × ${w} × ${h} = ${num(total)} cm³`],[`Think of Y as 1 unit high and X as ${k} units high. Find the water for 1 cm in the unit.`,`${k} × ${num(A)} + ${num(B)} = ${num(k*A+B)} cm³`],['Find the height of 1 unit.',`${num(total)} ÷ ${num(k*A+B)} = ${x} cm`],[`The water in X is ${k} units high.`,`${k} × ${x} = ${k*x} cm`]],
    slips:[{value:x,slip:'the height in Tank Y was given',say:`That is the height in Tank Y. Tank X is ${k} times as high.`},{value:h*k/(k+1),slip:'the height was split without using the base areas',say:'The two bases are different, so split the volume, not the height.'}]});
  }},
 {id:'p6-repack-portions',family:'measurement:F018',from:[43216,89459],title:'Pack the same amount another way',objective:'Find the total first, then share it into new equal portions.',skillIds:['P3.S.MEASURE.03','P5.S.RATE.01'],
  make:m=>{
   const v=m.variant(2),food=m.r.pick(['flour','rice','sugar','oats','green beans']);
   if(v===0){
    const s=m.until(()=>({a:50*m.r.int(3,12),b:50*m.r.int(2,10),n:m.r.int(4,30)}),x=>x.a!==x.b&&x.n*x.a%x.b===0&&x.n*x.a/x.b<=60);
    const {a,b,n}=s,total=n*a,ans=total/b,who=m.r.pick(NAMES);
    return m.ask({ask:`How many ${b} g packets must ${who} buy to have the same amount?`,answer:ans,unit:'packets',context:[`${who} needs ${n} packets of ${food}, each of mass ${a} g. The shop only sells ${b} g packets of ${food}.`],
     clue:'The total mass of food stays the same.',start:`Find the mass of ${n} packets of ${a} g.`,
     steps:[['Find the total mass needed.',`${n} × ${a} = ${num(total)} g`],['Divide by the mass of a new packet.',`${num(total)} ÷ ${b} = ${ans}`]],
     slips:[{value:n,slip:'the number of packets was kept',say:'The new packets are a different size, so the number changes.'},{value:n*b/a,slip:'the two masses were swapped',say:`Find the total mass first, then divide by ${b} g.`}]});
   }
   const s=m.until(()=>({total:m.r.int(5,40),n:m.r.pick([3,6,7,9,11,12])}),x=>x.total%x.n!==0&&x.total/x.n>0.3&&x.total/x.n<5&&Math.abs((x.total*100/x.n)%1-0.5)>0.05&&!Number.isInteger(x.total*100/x.n));
   const {total,n}=s,ans=Math.round(total*100/n)/100,raw=(total/n).toFixed(4).slice(0,-1);
   return m.ask({ask:'What is the mass of food in one bag? Give your answer in kilograms, correct to 2 decimal places.',answer:ans,unit:'kg',context:[`${total} kg of ${food} is packed equally into ${n} bags. All of it is used.`],
    clue:'Share the total mass equally, then round.',start:`Divide ${total} kg by ${n}. Work out three decimal places.`,
    steps:[['Divide the total mass by the number of bags.',`${total} ÷ ${n} = ${raw}…`],['Round to 2 decimal places.',`${raw}… ≈ ${plain(ans)} kg`]],
    slips:[{value:Math.floor(total*100/n)/100,slip:'the answer was cut off instead of rounded',say:'Look at the third decimal place to decide whether to round up.'},{value:Math.round(total*10/n)/10,slip:'it was rounded to 1 decimal place',say:'Keep 2 decimal places.'}]});
  }},
 {id:'p6-box-two-fills',family:'new:container-two-fills',from:[53300],title:'Mass of a container filled to two levels',objective:'Compare two masses of a partly filled container to find the container and its contents.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),[box,stuff]=m.r.pick([['box','flour'],['jar','sugar'],['tin','biscuits'],['pail','sand'],['sack','rice']]);
   const [[a,b],[c,d]]=m.r.pick([[[1,3],[3,4]],[[1,4],[2,3]],[[1,2],[4,5]],[[1,5],[1,2]],[[2,5],[3,4]],[[1,3],[5,6]],[[1,4],[5,8]]]);
   const den=b*d/gcd(b,d),u=a*den/b,w=c*den/d,unit=10*m.r.int(3,20),empty=10*m.r.int(10,60),m1=empty+u*unit,m2=empty+w*unit,fullFood=den*unit;
   const context=[`When a ${box} is ${a}/${b} full of ${stuff}, the ${box} and the ${stuff} have a total mass of ${plain(m1/1000)} kg. When it is ${c}/${d} full, the total mass is ${plain(m2/1000)} kg.`];
   const steps:[string,string][]=[['The extra mass comes from extra contents only.',`${plain(m2/1000)} − ${plain(m1/1000)} = ${plain((m2-m1)/1000)} kg = ${num(m2-m1)} g`],[`Write both fractions as parts out of ${den}.`,`${a}/${b} = ${u}/${den}, ${c}/${d} = ${w}/${den}`],['Find the mass of 1 part.',`${num(m2-m1)} ÷ ${w-u} = ${unit} g`]];
   return m.ask({ask:v?`What is the total mass when the ${box} is completely full? Give your answer in grams.`:`What is the mass of the empty ${box}? Give your answer in grams.`,answer:v?empty+fullFood:empty,unit:'g',context,
    clue:'Compare the two cases. Only the amount inside changes.',start:'Subtract the two masses. Find what fraction of a full load that difference is.',
    steps:[...steps,[`Take the ${u} parts away from the first mass.`,`${num(m1)} − ${u} × ${unit} = ${empty} g`],...(v?[['Add a full load of contents.',`${empty} + ${den} × ${unit} = ${num(empty+fullFood)} g`] as [string,string]]:[])],
    slips:v?[{value:fullFood,slip:`the ${box} was left out`,say:`Add the mass of the empty ${box}.`},{value:m2*d/c,slip:`the ${box} was scaled up with the contents`,say:`The ${box} stays the same. Only the ${stuff} grows.`}]
     :[{value:m2-m1,slip:'the difference was given',say:'That is the mass of the extra contents. Find the mass of the container.'},{value:u*unit,slip:'the contents were given',say:`That is the ${stuff} alone. Take it away from the first mass.`}]});
  }},
 {id:'p6-ratio-rectangle-area',family:'new:ratio-perimeter-area',from:[99119],title:'Area of a rectangle from its perimeter and ratio',objective:'Use the ratio of length to breadth to find the sides and then the area.',skillIds:['P6.S.RATIO.03','P5.S.AREA.01'],
  make:m=>{
   const v=m.variant(2),[a,b]=m.r.pick([[3,2],[4,3],[5,3],[5,2],[7,4],[2,1],[7,5]]),k=m.r.int(2,12),L=a*k,W=b*k,P=2*(L+W),area=L*W;
   return m.ask({ask:'What is the area of the rectangle?',answer:area,unit:'cm²',context:[v?`The length of a rectangle is ${L-W} cm more than its breadth. The ratio of its length to its breadth is ${a} : ${b}.`:`The perimeter of a rectangle is ${P} cm. The ratio of its length to its breadth is ${a} : ${b}.`],
    clue:'Use the ratio units to find the real length and breadth.',start:v?`The length has ${a} units and the breadth has ${b} units. How many units is the difference?`:`Half the perimeter is one length and one breadth.`,
    steps:[...(v?[['Find 1 unit from the difference.',`${L-W} ÷ (${a} − ${b}) = ${k} cm`] as [string,string]]:[['Find one length and one breadth together.',`${P} ÷ 2 = ${L+W} cm`] as [string,string],['Find 1 unit.',`${L+W} ÷ (${a} + ${b}) = ${k} cm`] as [string,string]]),['Find the length and the breadth.',`${a} × ${k} = ${L} cm, ${b} × ${k} = ${W} cm`],['Multiply for the area.',`${L} × ${W} = ${num(area)} cm²`]],
    slips:v?[{value:2*(L+W),slip:'the perimeter was found',say:'The question asks for the area. Multiply length by breadth.'}]:[{value:4*area,slip:'the whole perimeter was shared as length and breadth',say:'Halve the perimeter first.'},{value:L+W,slip:'the sum of the two sides was given',say:'Multiply the length by the breadth.'}]});
  }},
];
export default define(6,PATTERNS);
