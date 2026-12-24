import {define,type Pattern} from './define';
import {figure,type FigureItem,type Pt} from './figure';
import {mixed,plain,two,type Slip} from '../core/kit';

const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
/** Whole hundredths written as a number: 275 reads 2.75. */
const h=(n:number)=>plain(Math.round(n)/100);
/** Whole tenths written as a number: 87 reads 8.7. */
const t10=(n:number)=>plain(Math.round(n)/10);

/** A horizontal weighing scale, 0 to 5 kg, with a pointer at `grams`. */
function scale(d:number,grams:number,show:string){
 const step=1000/d,X=(g:number)=>g/500,items:FigureItem[]=[{k:'line',p:[[0,0],[10,0]]}];
 for(let i=0;i<=5*d;i++){const major=i%d===0,x=X(i*step);items.push({k:'line',p:[[x,0],[x,major?0.7:0.4]],thin:!major});if(major)items.push({k:'text',at:[x,0],t:`${i/d} kg`,dy:18});}
 const x=X(grams);items.push({k:'poly',p:[[x,0.9],[x-0.25,1.7],[x+0.25,1.7]],fill:'d'});
 return figure(`A weighing scale from 0 to 5 kg. Each kilogram is divided into ${d} equal parts. ${show}`,items);
}
/** Beakers drawn to scale. `levels` are in ml, the top of each beaker is `top` ml, labelled every `major` ml with `d` parts between labels. */
function beakers(top:number,major:number,d:number,levels:number[],names:string[]){
 const H=6,Y=(ml:number)=>ml/top*H,items:FigureItem[]=[];
 levels.forEach((lv,j)=>{
  const x0=j*7;
  items.push({k:'poly',p:[[x0,0],[x0+3,0],[x0+3,Y(lv)],[x0,Y(lv)]],fill:'c'},{k:'poly',p:[[x0,0],[x0+3,0],[x0+3,H],[x0,H]],fill:'none'});
  for(let ml=0;ml<=top;ml+=major/d){const big=ml%major===0,y=Y(ml);items.push({k:'line',p:[[x0+3,y],[x0+(big?3.5:3.25),y]],thin:!big});if(big)items.push({k:'text',at:[x0+3.5,y],t:`${ml} ml`,dx:28});}
  if(names[j])items.push({k:'text',at:[x0+1.5,0],t:names[j],dy:20});
 });
 return items;
}
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

const PATTERNS:Pattern[]=[
 {id:'p4-read-scale-then-calculate',family:'read:p4-003',from:[40517,48925],title:'Read a weighing scale or beaker, then calculate',objective:'Read the pointer or the water level from a marked scale, then change units, share, subtract or compare to answer.',skillIds:['P4.S.MD.01','P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(5);
   if(v===2||v===3){
    const d=m.r.pick([4,5,10]),step=1000/d;
    if(v===2){
     const [one,many]=m.r.pick([['melon','melons'],['pumpkin','pumpkins'],['bag of rice','bags of rice'],['wooden block','wooden blocks']]),{n,k}=m.until(()=>({n:m.r.int(2,5),k:m.r.int(2,5*d-1)}),x=>x.k%d!==0&&(x.k*step)%x.n===0&&x.k*step/x.n>=100),R=k*step;
     const who=m.r.pick(['Ravi','Mei','Aisha','Ben']);
     return m.ask({ask:`What is the mass of one ${one}? Give your answer in grams.`,answer:R/n,unit:'g',context:[`${who} puts ${n} identical ${many} on a weighing scale. The pointer shows their total mass.`],
      picture:scale(d,R,'The pointer is between two labelled marks.'),
      clue:'First read the total mass. Then share it equally among the identical items.',start:`1 kg is 1000 g. It is split into ${d} equal parts. How many grams is one part?`,
      steps:[['Find the mass of one small division.',`1000 ÷ ${d} = ${step} g`],['Count the divisions the pointer has passed and read the total mass.',`${k} × ${step} = ${R} g`],[`Share the total mass among ${n} ${many}.`,`${R} ÷ ${n} = ${R/n} g`]],
      slips:[say(R,'the total mass was given','That is the mass of all the '+many+'. Share it equally.'),say(R/1000/n,'the answer was left in kilograms','The question asks for grams.')]});
    }
    const {k,B}=m.until(()=>({k:m.r.int(4,5*d-1),B:m.r.int(2,12)*50}),x=>x.k%d!==0&&x.k*step>x.B+200),R=k*step,[thing,bowl]=m.r.pick([['grapes','bowl'],['apples','basket'],['oranges','tray'],['potatoes','bag']]);
    return m.ask({ask:`What is the mass of the ${thing}? Give your answer in kilograms.`,answer:(R-B)/1000,unit:'kg',context:[`An empty ${bowl} has a mass of ${B} g. ${thing[0].toUpperCase()+thing.slice(1)} are put in it and the ${bowl} is placed on a weighing scale. The pointer shows the total mass.`],
     picture:scale(d,R,'The pointer is between two labelled marks.'),
     clue:'Read the total mass first. The mass of the container is part of it.',start:`1 kg is 1000 g. It is split into ${d} equal parts. How many grams is one part?`,
     steps:[['Find the mass of one small division.',`1000 ÷ ${d} = ${step} g`],['Read the total mass from the pointer.',`${k} × ${step} = ${R} g`],[`Take away the mass of the ${bowl}.`,`${R} − ${B} = ${R-B} g`],['Change grams to kilograms.',`${R-B} ÷ 1000 = ${plain((R-B)/1000)} kg`]],
     slips:[say(R/1000,'the mass of the '+bowl+' was not taken away','The scale shows the '+thing+' and the '+bowl+' together.'),say(R-B,'the answer was left in grams','The question asks for kilograms.')]});
   }
   const [M,d,top]=m.r.pick([[100,5,500],[100,4,600],[200,4,800],[250,5,1000],[100,2,500],[200,5,1000]]),sub=M/d,levelMax=top-2*sub;
   const level=m.until(()=>m.r.int(2,levelMax/sub)*sub,x=>x%M!==0);
   const lab=()=>`There are ${d} equal parts between one labelled mark and the next.`;
   if(v===0){
    return m.ask({ask:'How much more water must be poured in to fill the beaker to its top mark?',answer:top-level,unit:'ml',context:['The beaker shows the amount of water in it now.'],
     picture:figure(`A beaker marked from 0 to ${top} ml, labelled every ${M} ml. ${lab()} The water is shown by the blue part.`,beakers(top,M,d,[level],[])),
     clue:'Read the level of the water first. Then find how far it is from the top.',start:`The marks are ${M} ml apart and each ${M} ml is split into ${d} equal parts. How many ml is one part?`,
     steps:[['Find the amount for one small division.',`${M} ÷ ${d} = ${sub} ml`],['Read the water level.',`${level} ml`],['Take it away from the top mark.',`${top} − ${level} = ${top-level} ml`]],
     slips:[say(level,'the amount in the beaker was given','That is how much water is there now. Find how much more is needed.')]});
   }
   if(v===4){
    const {n}=m.until(()=>({n:m.r.int(2,5)}),x=>level%x.n===0&&(level/x.n)%M!==0);
    return m.ask({ask:'How much water is in each cup?',answer:level/n,unit:'ml',context:[`All the water in the beaker is poured equally into ${n} identical cups.`],
     picture:figure(`A beaker marked from 0 to ${top} ml, labelled every ${M} ml. ${lab()} The water is shown by the blue part.`,beakers(top,M,d,[level],[])),
     clue:'Read the water level, then share it equally.',start:`Each ${M} ml is split into ${d} equal parts. How many ml is one part?`,
     steps:[['Find the amount for one small division.',`${M} ÷ ${d} = ${sub} ml`],['Read the water level.',`${level} ml`],['Share it equally among the cups.',`${level} ÷ ${n} = ${level/n} ml`]],
     slips:[say(level,'the water was not shared','Share the water equally among the cups.')]});
   }
   const low=m.until(()=>m.r.int(2,levelMax/sub)*sub,x=>x%M!==0&&(level-x)%2===0&&Math.abs(level-x)>=2*sub&&(Math.abs(level-x)/2)%M!==0),[big,small]=level>low?[level,low]:[low,level],swap=m.r.pick([true,false]),[bn,sn]=swap?['B','A']:['A','B'];
   const lv=swap?[small,big]:[big,small];
   return m.ask({ask:`How much water must be poured from Beaker ${bn} into Beaker ${sn} so that both beakers have the same amount?`,answer:(big-small)/2,unit:'ml',context:['The two beakers are the same size. The picture shows the water in each.'],
    picture:figure(`Two identical beakers, A on the left and B on the right, each marked from 0 to ${top} ml and labelled every ${M} ml. ${lab()} The water in each is shown by the blue part.`,beakers(top,M,d,lv,['A','B'])),
    clue:'The total stays the same. Find how far apart the two amounts are, then split that difference.',start:`Each ${M} ml is split into ${d} equal parts. Read both water levels.`,
    steps:[['Find the amount for one small division.',`${M} ÷ ${d} = ${sub} ml`],[`Read the two levels.`,`Beaker ${bn}: ${big} ml, Beaker ${sn}: ${small} ml`],['Find the difference.',`${big} − ${small} = ${big-small} ml`],['Pour half of the difference across.',`${big-small} ÷ 2 = ${(big-small)/2} ml`]],
    slips:[say(big-small,'the whole difference was poured','Pouring the whole difference makes the beakers swap amounts. Pour half of it.'),say((big+small)/2,'the amount in each beaker at the end was given','That is the amount in each beaker at the end. Find how much is poured across.')]});
  }},
 {id:'p4-distances-on-a-line',family:'read:p4-017',from:[100966,111867],title:'Distances between points on a straight line',objective:'Add and subtract segment lengths on a straight line, use a given multiple, and allow for overlapping spans.',skillIds:['P4.S.DEC.05','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(4);
   const line=(names:string[],pos:number[],spans:[number,number,string][],label:string)=>{
    const total=pos[pos.length-1],items:FigureItem[]=[{k:'line',p:[[pos[0],0],[total,0]]}];
    pos.forEach((x,i)=>items.push({k:'dot',at:[x,0]},{k:'text',at:[x,0],t:names[i],dy:-16}));
    spans.forEach(([a,b,t],j)=>{const y=-total*0.07*(j+1);items.push({k:'line',p:[[a,y],[b,y]],thin:true},{k:'side',a:[a,y],b:[b,y],t,flip:true});});
    return figure(label,items);
   };
   if(v===0){
    const k=m.r.pick([2,3,4]),c=m.r.int(8,70),ab=m.r.int(150,420),bc=k*c,ac=ab+bc,[P,Q,R,S]=m.r.pick([['A','B','C','D'],['P','Q','R','S'],['W','X','Y','Z']]),[wordA,wordB]=m.r.pick([['towns','Town'],['stations','Station']]);
    const kw=k===2?'twice':`${k} times`,pos=[0,ab,ac,ac+c];
    return m.ask({ask:`What is the distance from ${wordB} ${R} to ${wordB} ${S}?`,answer:plain(c/10),unit:'km',context:[`Four ${wordA}, ${P}, ${Q}, ${R} and ${S}, are in a straight line in this order.`,`The distance from ${wordB} ${P} to ${wordB} ${Q} is ${t10(ab)} km. The distance from ${wordB} ${P} to ${wordB} ${R} is ${t10(ac)} km.`,`The distance from ${wordB} ${Q} to ${wordB} ${R} is ${kw} as much as the distance from ${wordB} ${R} to ${wordB} ${S}.`],
     picture:line([P,Q,R,S],pos,[[0,ab,`${t10(ab)} km`],[0,ac,`${t10(ac)} km`]],`Four ${wordA} ${P}, ${Q}, ${R}, ${S} in a line. ${P}${Q} is ${t10(ab)} km and ${P}${R} is ${t10(ac)} km. The distance ${R}${S} is not given.`),
     clue:'Take the short span away from the long span to find the part in between.',start:`${P}${R} is made of ${P}${Q} and ${Q}${R}. Subtract to find ${Q}${R}.`,
     steps:[[`Find the distance from ${Q} to ${R}.`,`${t10(ac)} − ${t10(ab)} = ${t10(bc)} km`],[`${Q}${R} is ${kw} as much as ${R}${S}. Divide.`,`${t10(bc)} ÷ ${k} = ${t10(c)} km`]],
     slips:[say(t10(bc),'the distance from Q to R was given','That is the distance from '+Q+' to '+R+'. It is '+kw+' as much as '+R+' to '+S+'.'),say(plain(ac/10/k),'the whole distance was divided','Subtract the first distance before dividing.')]});
   }
   if(v===1){
    const d=m.r.pick([2,3,4,5,6]),a=m.r.int(d+1,3*d),cc=m.until(()=>m.r.int(1,2*a-1),x=>(2*a-x)%d!==0&&x%d!==0&&2*a-x>d),L=3*a,ans=2*a-cc;
    const [P,Q,R,S]=m.r.pick([['A','C','D','E'],['P','R','S','T']]),[o,w]=m.r.pick([['bird cages','Cage'],['lamps','Lamp'],['flags','Flag']]);
    return m.ask({ask:`How far is ${w} ${S} from ${w} ${R}? Give your answer as a mixed number.`,answer:mixed(ans,d),unit:'m',extra:{requireMixed:true},context:[`Four ${o}, ${P}, ${Q}, ${R} and ${S}, hang in this order in a straight line.`,`The distance from ${P} to ${S} is ${mixed(L,d)} m. The distance from ${Q} to ${S} is twice the distance from ${P} to ${Q}.`,`${R} is ${mixed(cc,d)} m from ${Q}.`],
     picture:line([P,Q,R,S],[0,a/d,(a+cc)/d,L/d],[[0,L/d,`${mixed(L,d)} m`]],`Four ${o} ${P}, ${Q}, ${R}, ${S} in a line in this order. ${P}${S} is ${mixed(L,d)} m. ${Q}${S} is twice ${P}${Q}. ${Q}${R} is ${mixed(cc,d)} m.`),
     clue:'The whole distance is made of 3 equal parts: one part from the start and two parts for the rest. Find the part first.',start:`${P}${S} is split into 3 equal parts: ${P}${Q} is 1 part and ${Q}${S} is 2 parts.`,
     steps:[[`Find ${P}${Q}, which is 1 part out of 3.`,`${mixed(L,d)} ÷ 3 = ${mixed(a,d)} m`],[`Find ${Q}${S}, which is 2 parts.`,`${mixed(a,d)} × 2 = ${mixed(2*a,d)} m`],[`Take away ${Q}${R}.`,`${mixed(2*a,d)} − ${mixed(cc,d)} = ${mixed(ans,d)} m`]],
     slips:[say(mixed(2*a,d),'the distance from Q to R was not taken away','That is the distance from '+Q+' to '+S+'. '+R+' is in between, so take away '+Q+R+'.'),say(mixed(L-cc,d),'the whole distance was used','Find '+Q+S+' first. It is only 2 of the 3 parts.')]});
   }
   const [P,Q,R,S]=m.r.pick([['P','Q','R','S'],['A','B','C','D'],['J','K','L','M']]),pq=m.r.int(30,120),qr=m.r.int(20,90),rs=m.r.int(30,120),pr=pq+qr,qs=qr+rs,ps=pq+qr+rs,pos=[0,pq,pq+qr,ps];
   const spans:[number,number,string][]=[[0,pos[2],`${t10(pr)} km`],[pos[1],ps,`${t10(qs)} km`]];
   if(v===2){
    return m.ask({ask:`What is the distance from ${P} to ${S}?`,answer:plain(ps/10),unit:'km',context:[`${P}, ${Q}, ${R} and ${S} are four points in a straight line in this order.`,`${P}${R} is ${t10(pr)} km. ${Q}${S} is ${t10(qs)} km. ${Q}${R} is ${t10(qr)} km.`],
     picture:line([P,Q,R,S],pos,[...spans,[pos[1],pos[2],`${t10(qr)} km`]],`Four points ${P}, ${Q}, ${R}, ${S} in a line. ${P}${R} is ${t10(pr)} km, ${Q}${S} is ${t10(qs)} km and ${Q}${R} is ${t10(qr)} km. ${P}${S} is not given.`),
     clue:`The stretch ${Q}${R} is in both ${P}${R} and ${Q}${S}. Adding the two spans counts it twice.`,start:`Add ${P}${R} and ${Q}${S}. Which part has been counted two times?`,
     steps:[['Add the two spans.',`${t10(pr)} + ${t10(qs)} = ${t10(pr+qs)} km`],[`${Q}${R} was counted twice. Take it away once.`,`${t10(pr+qs)} − ${t10(qr)} = ${t10(ps)} km`]],
     slips:[say(t10(pr+qs),'the two spans were just added','The stretch '+Q+R+' is counted twice. Take it away once.')]});
   }
   return m.ask({ask:`What is the distance from ${Q} to ${R}?`,answer:plain(qr/10),unit:'km',context:[`${P}, ${Q}, ${R} and ${S} are four points in a straight line in this order.`,`${P}${S} is ${t10(ps)} km. ${P}${R} is ${t10(pr)} km. ${Q}${S} is ${t10(qs)} km.`],
    picture:line([P,Q,R,S],pos,[[0,ps,`${t10(ps)} km`],...spans],`Four points ${P}, ${Q}, ${R}, ${S} in a line. ${P}${S} is ${t10(ps)} km, ${P}${R} is ${t10(pr)} km and ${Q}${S} is ${t10(qs)} km. ${Q}${R} is not given.`),
    clue:`The two spans ${P}${R} and ${Q}${S} overlap. Together they are longer than ${P}${S} by the overlap.`,start:`Add ${P}${R} and ${Q}${S}, then compare the sum with ${P}${S}.`,
    steps:[['Add the two spans.',`${t10(pr)} + ${t10(qs)} = ${t10(pr+qs)} km`],[`The total is more than ${P}${S} by the overlap ${Q}${R}.`,`${t10(pr+qs)} − ${t10(ps)} = ${t10(qr)} km`]],
    slips:[say(t10(ps-pr),'the distance from R to S was found','That is '+R+S+'. The question asks for '+Q+R+'.')]});
  }},
 {id:'p4-two-loads-linked-items',family:'read:p4-018',from:[67083,58178],title:'Two loads in one container, items linked by a multiple',objective:'Write both loads using one item, subtract to cancel the container, then find one item and the empty container.',skillIds:['P4.S.DEC.05','P4.S.MD.03'],
  make:m=>{
   if(m.variant(2)===0){
    const k=m.r.pick([2,3]),a=m.r.int(60,300),b=m.r.int(50,250),X=a+b,Y=k*a+b,[c,f1,f2]=m.r.pick([['basket','apples','mangoes'],['bag','potatoes','onions'],['crate','pears','melons'],['box','oranges','pineapples']]),kw=k===2?'twice':`${k} times`;
    return m.ask({ask:`What is the mass of the empty ${c}?`,answer:b/100,unit:'kg',context:[`The total mass of a ${c} and some ${f1} is ${h(X)} kg.`,`The total mass of the same ${c} and some ${f2} is ${h(Y)} kg. The mass of the ${f2} is ${kw} the mass of the ${f1}.`],
     clue:`The ${c} is in both loads. The difference between the two totals comes only from the fruit or vegetables.`,start:`Subtract ${h(X)} from ${h(Y)}. The difference is how much heavier the ${f2} are than the ${f1}.`,
     steps:[['Find the difference in mass.',`${h(Y)} − ${h(X)} = ${h(Y-X)} kg`],[`The difference is ${k-1} unit${k>2?'s':''} (${k} units − 1 unit). Find 1 unit, the mass of the ${f1}.`,k>2?`${h(Y-X)} ÷ ${k-1} = ${h(a)} kg`:`${h(Y-X)} kg`],[`Take the mass of the ${f1} from the first total.`,`${h(X)} − ${h(a)} = ${h(b)} kg`]],
     slips:[say(h(Y-X),'the difference was taken as the mass of the container','That is the mass of the '+f2+' more than the '+f1+', not the '+c+'.'),say(h(X-(Y-X)),'the difference was taken from the first total','The difference is not the mass of the '+f1+' yet. Find the mass of the '+f1+' first, then take it from the first total.')]});
   }
   const k=m.r.pick([2,3]),{n,mm}=m.until(()=>({n:m.r.int(2,4),mm:m.r.int(2,4)}),x=>x.mm*k>x.n),w=m.r.int(30,150),b=m.r.int(60,300),[c,t1,t2]=m.r.pick([['box','wooden blocks','metal blocks'],['tray','plastic cups','steel cups'],['bag','clay bricks','iron bars']]);
   const X=b+n*w,Y=b+mm*k*w,kw=k===2?'twice':`${k} times`;
   return m.pair({ask:'(a) What is the mass of one '+t1.replace(/s$/,'')+'? (b) What is the mass of the empty '+c+'?',context:[`The total mass of a ${c} with ${n} identical ${t1} is ${h(X)} kg.`,`The total mass of the same ${c} with ${mm} identical ${t2} is ${h(Y)} kg.`,`The mass of one ${t2.replace(/s$/,'')} is ${kw} the mass of one ${t1.replace(/s$/,'')}.`],
    clue:`Use the multiple to write the second load as a number of ${t1}. Then subtract the two totals so the ${c} cancels.`,start:`${mm} ${t2} have the same mass as ${mm*k} ${t1}.`,
    steps:[[`Write the second load using the mass of one ${t1.replace(/s$/,'')}.`,`${mm} × ${k} = ${mm*k} ${t1}`],['Find the difference in the two totals.',`${h(Y)} − ${h(X)} = ${h(Y-X)} kg`],[`The difference is ${mm*k-n} ${t1} (${mm*k} − ${n}). Find one.`,`${h(Y-X)} ÷ ${mm*k-n} = ${h(w)} kg`],[`Find the mass of ${n} ${t1}.`,`${h(w)} × ${n} = ${h(n*w)} kg`],[`Take it from the first total to get the ${c}.`,`${h(X)} − ${h(n*w)} = ${h(b)} kg`]]},[h(w),h(b)],[`(a) One ${t1.replace(/s$/,'')} (kg)`,`(b) Empty ${c} (kg)`],true);
  }},
 {id:'p4-items-per-post-or-gap',family:'read:p4-028',from:[112545,20279],title:'Items at each post or in each gap along a row',objective:'Find the number of posts and gaps from a length and spacing, then multiply by the items at each post or in each gap, or work backwards.',skillIds:['P4.S.MD.03','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(4),s=m.r.pick([4,5,6,8,10,12,15,20]);
   if(v===0){
    const g=m.r.int(8,60),k=m.r.int(2,6),T=g*k,[post,posts]=m.r.pick([['lamp post','lamp posts'],['tree','trees'],['bench','benches']]),[what]=m.r.pick([['shrubs'],['flower pots'],['bushes']]);
    return m.pair({ask:`(a) How many ${posts} are there? (b) How long is the road?`,context:[`${posts[0].toUpperCase()+posts.slice(1)} are put along a straight road, with one at each end. The distance between every 2 ${posts} is ${s} m.`,`Between every 2 ${posts} there are ${k} ${what}. There are ${T} ${what} altogether.`],
     clue:`Each gap has the same number of ${what}. Find the number of gaps first.`,start:`${T} ${what} are shared among the gaps, ${k} in each gap.`,
     steps:[['Find the number of gaps.',`${T} ÷ ${k} = ${g}`],[`(a) There is one more ${post} than gaps.`,`${g} + 1 = ${g+1}`],['(b) Multiply the gaps by the distance between them.',`${g} × ${s} = ${g*s} m`]],
     },[g+1,g*s],[`(a) Number of ${posts}`,'(b) Length (m)']);
   }
   if(v===1){
    const g=m.r.int(6,30),L=g*s,k=m.r.int(2,5),[what,place]=m.r.pick([['flower pots','path'],['lanterns','corridor'],['balloons','fence']]);
    return m.ask({ask:`How many ${what} are there altogether?`,answer:(g+1)*k,context:[`A group of ${k} ${what} is placed at each end of a ${place} and then every ${s} m along it. The ${place} is ${L} m long.`],
     clue:'Find how many places have a group. A row with both ends used has one more place than gaps.',start:`Divide ${L} by ${s} to count the gaps.`,
     steps:[['Find the number of gaps.',`${L} ÷ ${s} = ${g}`],['Find the number of places. There is one more place than gaps.',`${g} + 1 = ${g+1}`],['Multiply by the number in each group.',`${g+1} × ${k} = ${(g+1)*k}`]],
     slips:[say(g*k,'the end places were not counted','There is a group at both ends. There is one more place than gaps.'),say((g+1)*s,'the number of places was multiplied by the gap length','Multiply the number of places by the number in each group.')]});
   }
   if(v===2){
    const g=m.r.int(6,30),k=m.r.int(2,5),T=(g+1)*k,[what,place]=m.r.pick([['lights','bridge'],['flags','walkway'],['plants','garden path']]);
    return m.ask({ask:`How long is the ${place}?`,answer:g*s,unit:'m',context:[`A group of ${k} ${what} is placed at each end of a ${place} and then every ${s} m along it.`,`There are ${T} ${what} altogether.`],
     clue:'Find how many places have a group. Then find the number of gaps between them.',start:`${T} ${what} are in groups of ${k}.`,
     steps:[['Find the number of places with a group.',`${T} ÷ ${k} = ${g+1}`],['There is one less gap than places.',`${g+1} − 1 = ${g}`],['Multiply by the length of one gap.',`${g} × ${s} = ${g*s} m`]],
     slips:[say((g+1)*s,'the number of places was used for the gaps','There is one less gap than places.'),say(T*s,'the number of items was multiplied by the gap length','Divide by the number in each group first.')]});
   }
   const g=m.r.pick([8,11,14,17,20,23,26,29]),c=m.r.pick([3,4]),cols=['red','blue','green','yellow'].slice(0,c),posts=g+1,[who]=two(m.r),L=g*s,col=m.r.pick(cols.slice(0,2)),first=cols[0],count=Math.ceil((posts-(col===first?0:1))/c);
   return m.ask({ask:`How many ${col} flags are there?`,answer:count,context:[`${who} puts up flags on poles along a ${L} m track, with a pole at both ends and then every ${s} m.`,`The flags go ${cols.join(', ')}, ${cols.join(', ')} and so on. The first flag is ${first}.`],
    clue:'Find how many poles there are. Then see how many full colour patterns fit and what is left over.',start:`Divide ${L} by ${s} to count the gaps. There is one more pole than gaps.`,
    steps:[['Find the number of gaps.',`${L} ÷ ${s} = ${g}`],['Find the number of poles.',`${g} + 1 = ${posts}`],[`The pattern has ${c} colours. Find the full patterns and the poles left over.`,`${posts} ÷ ${c} = ${Math.floor(posts/c)} remainder ${posts%c}`],[`Each full pattern has 1 ${col} flag.${posts%c>=(col===first?1:2)?` The leftover flags include a ${col} one, so add 1.`:` The leftover flags do not include a ${col} one.`}`,posts%c>=(col===first?1:2)?`${Math.floor(posts/c)} + 1 = ${count}`:`${count}`]],
    slips:[say(Math.floor(posts/c),'the leftover flags were ignored','Check the flags left over after the full patterns. One of them may be '+col+'.'),say(Math.ceil(g/c),'the gaps were used instead of the poles','Count the poles, which is one more than the gaps.')]});
  }},
 {id:'p4-space-left-either-item',family:'read:p4-066',from:[111992,83767],title:'Space left in a container that holds either of two items',objective:'Turn the items already placed into the other kind, or into a fraction of the container, then find how many more fit.',skillIds:['P4.S.FRAC.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),{a,b,u}=m.until(()=>({a:m.r.int(2,5),b:m.r.int(3,8),u:m.r.int(4,12)}),x=>x.a!==x.b&&gcd(x.a,x.b)===1&&x.a*x.u<=60&&x.b*x.u<=60),A=a*u,B=b*u;
   const [big,small]=m.r.pick([['big marbles','small marbles'],['large tiles','small tiles'],['staplers','sharpeners'],['big beads','small beads']]),[box]=m.r.pick([['box'],['tub'],['carton']]);
   const cnt=(n:number,noun:string)=>n===1?`1 ${noun.replace(/s$/,'')}`:`${n} ${noun}`;
   const head=`A ${box} can hold either ${A} ${big} or ${B} ${small}.`;
   if(v===0){
    const i=m.r.int(1,u-1),x=a*i;
    return m.ask({ask:`How many more ${small} are needed to fill the ${box}?`,answer:b*(u-i),context:[head,`There are ${x} ${big} in the ${box} now.`],
     clue:`${x} ${big} fill part of the ${box}. Change them into ${small} that take the same space.`,start:`The ${box} holds ${A} ${big} or ${B} ${small}, so they take the same space. Work out what fraction of the ${box} some of the ${big} fill.`,
     steps:[[`${A} ${big} is ${u} groups of ${a}. ${a} ${big} take 1/${u} of the ${box}. Find the ${small} that take 1/${u} of the ${box}.`,`${B} ÷ ${u} = ${b}`],[`${x} ${big} is ${x/a} groups of ${a}. Find the ${small} with the same space.`,`${x/a} × ${b} = ${i*b}`],[`Take it from the number of ${small} that fill the ${box}.`,`${B} − ${i*b} = ${B-i*b}`]],
     slips:[say(A-x,'the number of '+big+' left was given','That is the number of '+big+' that could still fit. The question asks for '+small+'.'),say(B-x,'the '+big+' were taken from the number of '+small,'One '+big.replace(/s$/,'')+' does not take the space of one '+small.replace(/s$/,'')+'.')]});
   }
   if(v===1){
    const i=m.r.int(1,u-2),x=a*i,y=m.r.int(1,b*(u-i)-1),left=B-b*i-y;
    return m.ask({ask:`How many more ${small} can be put in the ${box}?`,answer:left,context:[head,`${cnt(x,big)} and ${cnt(y,small)} are in the ${box} now.`],
     clue:`Change the ${big} into ${small} that take the same space. Then add the ${small} already there.`,start:`The ${box} holds ${A} ${big} or ${B} ${small}, so they take the same space. Change the ${big} into ${small}.`,
     steps:[[`${A} ${big} is ${u} groups of ${a}. ${a} ${big} take 1/${u} of the ${box}. Find the ${small} that take 1/${u} of the ${box}.`,`${B} ÷ ${u} = ${b}`],[`${x} ${big} is ${i} groups of ${a}. Find the ${small} with the same space.`,`${i} × ${b} = ${i*b}`],[`Add the ${small} already there.`,`${i*b} + ${y} = ${i*b+y}`],['Take it from the number that fill the '+box+'.',`${B} − ${i*b+y} = ${left}`]],
     slips:[say(B-y,'the '+big+' were not counted','The '+big+' take space too. Change them into '+small+'.'),say(B-x-y,'the '+big+' were counted as '+small,'One '+big.replace(/s$/,'')+' takes more space than one '+small.replace(/s$/,'')+'.')]});
   }
   const j=m.r.int(1,u-2),y=b*j,z=m.r.int(1,a*(u-j)-1),left=A-a*j-z;
   return m.ask({ask:`How many more ${big} can be put in the ${box}?`,answer:left,context:[head,`${cnt(y,small)} and ${cnt(z,big)} are in the ${box} now.`],
    clue:`Change the ${small} into ${big} that take the same space. Then add the ${big} already there.`,start:`The ${box} holds ${B} ${small} or ${A} ${big}, so they take the same space. Change the ${small} into ${big}.`,
    steps:[[`${B} ${small} is ${u} groups of ${b}. ${b} ${small} take 1/${u} of the ${box}. Find the ${big} that take 1/${u} of the ${box}.`,`${A} ÷ ${u} = ${a}`],[`${y} ${small} is ${j} groups of ${b}. Find the ${big} with the same space.`,`${j} × ${a} = ${j*a}`],[`Add the ${big} already there.`,`${j*a} + ${z} = ${j*a+z}`],[`Take it from the number that fill the ${box}.`,`${A} − ${j*a+z} = ${left}`]],
    slips:[say(A-z,'the '+small+' were not counted','The '+small+' take space too. Change them into '+big+'.'),say(A-y-z,'the '+small+' were counted as '+big,'One '+small.replace(/s$/,'')+' takes less space than one '+big.replace(/s$/,'')+'.')]});
  }},
 {id:'p4-shortest-route-network',family:'read:p4-099',from:[53959],title:'Shortest route on a path network',objective:'Add the mixed-number lengths along each route between two places and choose the shortest.',skillIds:['P4.S.FRAC.04','P4.S.FRAC.01'],
  make:m=>{
   const routes=m.variant(2)===0?2:3,d=m.r.pick([2,3,4,5,6]),names=m.r.shuffle(['J','K','L','M','N','P','R']),S=names[0],T=names[1],mid=names.slice(2,2+routes);
   const {e,tot}=m.until(()=>{const e=mid.map(()=>[m.r.int(d+1,4*d),m.r.int(d+1,4*d)]),tot=e.map(x=>x[0]+x[1]);return {e,tot};},x=>{const s=[...x.tot].sort((p,q)=>p-q);return s[1]-s[0]>=2&&x.tot.every(t=>t%d!==0);});
   const best=Math.min(...tot),ys=routes===2?[2.2,-2.2]:[3,0,-3],items:FigureItem[]=[];
   const Sp:Pt=[0,0],Tp:Pt=[9,0];
   mid.forEach((nm,j)=>{const p:Pt=[4.5,ys[j]];items.push({k:'line',p:[Sp,p,Tp]},{k:'dot',at:p},{k:'text',at:p,t:nm,dy:ys[j]>=0?-16:20},
    {k:'side',a:Sp,b:p,t:`${mixed(e[j][0],d)} km`,flip:ys[j]<0},{k:'side',a:p,b:Tp,t:`${mixed(e[j][1],d)} km`});});
   items.push({k:'dot',at:Sp},{k:'dot',at:Tp},{k:'text',at:Sp,t:S,dx:-8,dy:-16},{k:'text',at:Tp,t:T,dx:8,dy:-16});
   const desc=mid.map((nm,j)=>`${S} to ${nm} ${mixed(e[j][0],d)} km, ${nm} to ${T} ${mixed(e[j][1],d)} km`).join('; ');
   const [thing]=m.r.pick([['cycling paths'],['walking paths'],['park paths']]);
   return m.ask({ask:`What is the length of the shortest route from ${S} to ${T}? Give your answer as a mixed number.`,answer:mixed(best,d),unit:'km',extra:{requireMixed:true},context:[`The picture shows the ${thing} between ${routes+2} places in a park. Each route from ${S} to ${T} goes through one place in between.`],
    picture:figure(`A network of ${thing}. Paths: ${desc}.`,items,'Not drawn to scale.'),
    clue:'Find the length of each whole route by adding its two paths. Then compare.',start:`Add the two paths for the route through ${mid[0]}.`,
    steps:[...mid.map((nm,j)=>[`Route through ${nm}.`,`${mixed(e[j][0],d)} + ${mixed(e[j][1],d)} = ${mixed(tot[j],d)} km`] as [string,string]),['Choose the shortest route.',`${mixed(best,d)} km`]],
    slips:[say(mixed(Math.max(...tot),d),'the longest route was given','The question asks for the shortest route.'),say(mixed(Math.min(...e.map(x=>x[0])),d),'only one path was used','A route is made of two paths. Add them.')]});
  }},
];
export default define(4,PATTERNS);
