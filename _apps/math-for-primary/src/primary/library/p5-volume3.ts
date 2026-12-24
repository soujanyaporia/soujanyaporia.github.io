import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES,num,plain,two,type Slip} from '../core/kit';

/** Primary 5 types from papers: ordering clues, cube edges, tanks that overflow or level out, spacing, packing, turned bottles. */
const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const VOL=['P5.S.VOL.03'],TANK=['P5.S.VOL.04','P5.S.VOL.05'];
const ORD=['first','second','third','fourth','fifth'];

const ATTR=[
 {hi:'older',lo:'younger',top:'oldest',bot:'youngest',group:'children'},
 {hi:'taller',lo:'shorter',top:'tallest',bot:'shortest',group:'pupils'},
 {hi:'heavier',lo:'lighter',top:'heaviest',bot:'lightest',group:'pupils'},
];
const joinNames=(a:string[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;

/** A front view of two tanks side by side; tank A has water and an opening that leads to tank B. */
function tanksFigure(l:number,H:number,d:number,o:number,lb:number):FigureItem[]{
 const gap=Math.max(l*1.2,14),x0=l+gap;
 return [
  {k:'poly',p:rect(0,0,l,d),fill:'c'},{k:'poly',p:rect(0,0,l,H),fill:'none'},{k:'poly',p:rect(x0,0,lb,H),fill:'none'},
  {k:'line',p:[[l,o],[x0,o]],dash:true},
  {k:'text',at:[l/2,H],t:'Tank A',dy:-14},{k:'text',at:[x0+lb/2,H],t:'Tank B',dy:-14},
  {k:'side',a:[0,0],b:[l,0],t:`${l} cm`,flip:true,bar:true},{k:'side',a:[x0,0],b:[x0+lb,0],t:`${lb} cm`,flip:true,bar:true},
  {k:'side',a:[0,0],b:[0,H],t:`${H} cm`,bar:true},{k:'side',a:[l,0],b:[l,o],t:`${o} cm`,flip:true,bar:true},
 ];
}

const PATTERNS:Pattern[]=[
 {id:'p5-v3-order-from-clues',family:'read:p5-009',from:[79360,93644],title:'Put people in order from comparison clues',objective:'Turn each clue about who is older, taller or heavier into an order between two people, join the clues into one list, and read off the person in a given place.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const a=m.r.pick(ATTR),v=m.variant(2),n=v?5:4,ord=m.r.shuffle(NAMES).slice(0,n);
   const plainClue=(i:number)=>m.r.pick([`${ord[i]} is ${a.hi} than ${ord[i+1]}.`,`${ord[i+1]} is ${a.lo} than ${ord[i]}.`]);
   let clues:string[];
   if(v){const j=m.r.int(0,2),links=[0,1,2,3].filter(i=>i!==j&&i!==j+1);clues=[...links.map(plainClue),`${ord[j+1]} is ${a.hi} than ${ord[j+2]} but ${a.lo} than ${ord[j]}.`];}
   else clues=[0,1,2].map(plainClue);
   clues=m.r.shuffle(clues);
   const k=m.r.int(2,n-1),fromTop=m.r.pick([true,false]),word=fromTop?a.top:a.bot,answer=fromTop?ord[k-1]:ord[n-k];
   const reversed=fromTop?ord[n-k]:ord[k-1];
   return m.choose({ask:`Who is the ${ORD[k-1]} ${word}?`,answer,context:[`There are ${n} ${a.group}: ${joinNames([...ord].sort())}.`,...clues],
    clue:`Use each clue to put two people in order. Then join the clues into one list from the ${a.top} to the ${a.bot}.`,start:`Start with the clue that has two names. Write the two people in order, then add the others one by one.`,
    steps:[['Put the clues together into one list, from the '+a.top+' to the '+a.bot+'.',ord.join(', ')],[`Count ${fromTop?`from the ${a.top} end`:`from the ${a.bot} end`}.`,`The ${ORD[k-1]} ${word} is ${answer}.`]],
    slips:[say(reversed,'counted from the wrong end',`That is the ${ORD[k-1]} ${fromTop?a.bot:a.top}. Check which end the question counts from.`)]},ord.filter(x=>x!==answer));
  }},
 {id:'p5-v3-cube-from-face-areas',family:'read:p5-010',from:[111793,110675],title:'Volume of a cube from the total area of some of its faces',objective:'Divide the total area by the number of equal square faces to find one face, find the edge from it, then find the volume.',skillIds:VOL,
  make:m=>{
   const e=m.r.int(2,11),v=m.variant(4),A=e*e;
   if(v===0){const T=6*A;return m.ask({ask:'Find the volume of the cube.',answer:e**3,unit:'cm³',context:[`The total area of the 6 faces of a cube is ${num(T)} cm².`],
    clue:'All the faces of a cube are equal squares. Find the area of one face first.',start:`Share ${num(T)} cm² equally between the 6 faces.`,
    steps:[['Find the area of one face.',`${num(T)} ÷ 6 = ${A} cm²`],['Find the edge: the number that gives the area when multiplied by itself.',`${e} × ${e} = ${A}`],['Find the volume.',`${e} × ${e} × ${e} = ${e**3} cm³`]],
    slips:[{value:A,slip:'the area of one face was given',say:'That is the area of one face. Find the edge, then the volume.'},{value:e,slip:'the edge was given',say:'That is the edge. The volume is the edge multiplied by itself three times.'}]});}
   if(v===1){const n=m.r.int(2,5),F=4*n+2,T=F*A;return m.ask({ask:'Find the volume of the solid.',answer:n*e**3,unit:'cm³',context:[`${n} identical cubes are joined face to face in one straight row to make a solid. The total area of the outside of the solid, including the bottom, is ${num(T)} cm².`],
    clue:'Count how many cube faces are on the outside of the whole solid. Then find the area of one face.',start:`In a row of ${n} cubes, the 2 end cubes each show 5 faces and every other cube shows 4.`,
    steps:[['Count the faces on the outside.',`2 × 5 + ${n-2} × 4 = ${F}`],['Find the area of one face.',`${num(T)} ÷ ${F} = ${A} cm²`],['Find the edge of one cube.',`${e} × ${e} = ${A}`],['Find the volume of one cube, then of all the cubes.',`${e} × ${e} × ${e} = ${e**3} cm³; ${n} × ${e**3} = ${n*e**3} cm³`]],
    slips:[{value:e**3,slip:'the volume of one cube was given',say:`That is one cube. The solid has ${n} cubes.`},{value:e,slip:'the edge was given',say:'That is the edge of one cube. Find the volume of one cube, then of all the cubes.'}]});}
   if(v===2){const k=m.r.int(2,5),T=k*A;return m.ask({ask:'Find the volume of the cube.',answer:e**3,unit:'cm³',context:[`${k} faces of a cube are shaded. The total area of the shaded faces is ${num(T)} cm².`],
    clue:'Every face of a cube is the same size. Find the area of one shaded face.',start:`Share ${num(T)} cm² equally between the ${k} shaded faces.`,
    steps:[['Find the area of one face.',`${num(T)} ÷ ${k} = ${A} cm²`],['Find the edge.',`${e} × ${e} = ${A}`],['Find the volume.',`${e} × ${e} × ${e} = ${e**3} cm³`]],
    slips:[{value:T/6*e,slip:'the total was shared by 6 faces',say:`Only ${k} faces are shaded. Share the area between ${k} faces.`}]});}
   const T=5*A;return m.ask({ask:'Find the volume of the box.',answer:e**3,unit:'cm³',context:[`A cube-shaped box has no lid. The total area of its 5 outside faces is ${num(T)} cm².`],
    clue:'The 5 faces are equal squares. Find the area of one face.',start:`Share ${num(T)} cm² equally between the 5 faces.`,
    steps:[['Find the area of one face.',`${num(T)} ÷ 5 = ${A} cm²`],['Find the edge.',`${e} × ${e} = ${A}`],['Find the volume.',`${e} × ${e} × ${e} = ${e**3} cm³`]],
    slips:[{value:T/6*e,slip:'the total was shared by 6 faces',say:'The box has no lid, so only 5 faces were counted.'}]});
  }},
 {id:'p5-v3-water-through-opening',family:'read:p5-011',from:[94277,94278],title:'Water that flows out of a tank through an opening',objective:'Find the volume the tank can keep below its opening, take it from the water now in the tank, and find what flows into the second tank or how high it rises there.',skillIds:TANK,
  make:m=>{
   const v=m.variant(3),cups=[50,100,120,150,200,250];
   const draw=()=>{const l=m.r.pick([10,12,14,15,20]),w=m.r.pick([8,10,12,15]),H=m.r.int(20,30),o=m.r.int(12,H-5),lb=m.r.pick([10,12,15,20,25]),wb=m.r.pick([8,10,12,15,20]);return {l,w,H,o,lb,wb};};
   const base=(t:{l:number;w:number})=>t.l*t.w;
   if(v===1){
    const t=m.until(draw,x=>(base(x)*(x.H-x.o))%(x.lb*x.wb)===0&&(base(x)*(x.H-x.o))/(x.lb*x.wb)>=2&&(base(x)*(x.H-x.o))/(x.lb*x.wb)<=15);
    const out=base(t)*(t.H-t.o),h=out/(t.lb*t.wb);
    return m.ask({ask:'How high is the water in Tank B?',answer:h,unit:'cm',
     context:[`Tank A is ${t.l} cm long, ${t.w} cm wide and ${t.H} cm high. It is full of water. Tank A has an opening ${t.o} cm above its base, which leads to Tank B.`,`Water above the opening flows out into Tank B. Tank B is empty at first and its base is ${t.lb} cm by ${t.wb} cm.`],
     picture:figure(`Front view of Tank A, ${t.l} cm long and ${t.H} cm high, full of water. An opening ${t.o} cm above its base leads to Tank B, which is ${t.lb} cm long.`,tanksFigure(t.l,t.H,t.H,t.o,t.lb)),
     clue:'Only the water above the opening flows out. Find the volume of that part of Tank A.',start:`The water above the opening is the part from ${t.o} cm up to ${t.H} cm high.`,
     steps:[['Find the volume of water that flows out.',`${t.l} × ${t.w} × ${t.H-t.o} = ${num(out)} cm³`],['Find the base area of Tank B.',`${t.lb} × ${t.wb} = ${t.lb*t.wb} cm²`],['Divide the volume by the base area to find the depth.',`${num(out)} ÷ ${t.lb*t.wb} = ${plain(h)} cm`]],
     slips:[{value:out,slip:'the volume was given as a height',say:'That is the volume that flows out. Divide it by the base area of Tank B.'},{value:out/base(t),slip:'the base of Tank A was used',say:'The water goes into Tank B. Use the base area of Tank B.'}]});
   }
   const t=m.until(()=>{const x=draw(),k=m.r.int(1,6),d=x.o-k,c=m.r.pick(cups),n=m.r.int(2,9);return {...x,d,c,n,room:base(x)*k};},
    x=>x.n*x.c-x.room>=60&&x.n*x.c-x.room<=3000&&(v===0||(x.n*x.c-x.room)%(x.lb*x.wb)===0&&(x.n*x.c-x.room)/(x.lb*x.wb)>=1&&(x.n*x.c-x.room)/(x.lb*x.wb)<=15));
   const out=t.n*t.c-t.room,ctx=[`Tank A is ${t.l} cm long, ${t.w} cm wide and ${t.H} cm high. It has an opening ${t.o} cm above its base, which leads to Tank B. There is water ${t.d} cm deep in Tank A.`,`${t.n} cups of water are poured into Tank A. Each cup holds ${t.c} cm³. Water above the opening flows out into Tank B.`];
   const steps:[string,string][]=[[`Find the space in Tank A between the water and the opening.`,`${t.l} × ${t.w} × (${t.o} − ${t.d}) = ${num(t.room)} cm³`],['Find the water poured in.',`${t.n} × ${t.c} = ${num(t.n*t.c)} cm³`],['What is more than the space flows out.',`${num(t.n*t.c)} − ${num(t.room)} = ${num(out)} cm³`]];
   const pic=figure(`Front view of Tank A, ${t.l} cm long and ${t.H} cm high, with water ${t.d} cm deep. An opening ${t.o} cm above its base leads to Tank B, which is ${t.lb} cm long.`,tanksFigure(t.l,t.H,t.d,t.o,t.lb));
   const slips=[{value:t.n*t.c,slip:'all the water poured in was counted',say:'Some of the water stays in Tank A, up to the opening. Take that part away.'},{value:t.n*t.c+t.room,slip:'the space was added',say:'The space below the opening is filled first, so it is taken away.'}];
   if(v===0)return m.ask({ask:'How much water flows into Tank B? Give your answer in cm³.',answer:out,unit:'cm³',context:ctx,picture:pic,clue:'The water poured in first fills the space up to the opening. Only the rest flows out.',start:`The water rises from ${t.d} cm to ${t.o} cm before it reaches the opening.`,steps,slips});
   const hb=out/(t.lb*t.wb);
   return m.ask({ask:'How high is the water in Tank B?',answer:hb,unit:'cm',context:[...ctx,`Tank B is empty at first. Its base is ${t.lb} cm by ${t.wb} cm.`],picture:pic,clue:'Find how much water flows into Tank B. Then divide by the base area of Tank B.',start:`The water rises from ${t.d} cm to ${t.o} cm before it reaches the opening.`,
    steps:[...steps,['Find the base area of Tank B.',`${t.lb} × ${t.wb} = ${t.lb*t.wb} cm²`],['Divide the volume by the base area.',`${num(out)} ÷ ${t.lb*t.wb} = ${plain(hb)} cm`]],slips:[{value:out,slip:'the volume was given as a height',say:'That is the volume. Divide by the base area of Tank B to get the height.'},...slips]});
  }},
 {id:'p5-v3-objects-with-width',family:'read:p5-023',from:[45144,80714,112116],title:'Evenly spaced objects that have a width',objective:'Count the gaps (one fewer than the objects), then add the widths of the objects to the gaps, or work backwards to find how many objects or what spacing is needed.',skillIds:['P4.S.AREA.01','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(4);
   if(v===0){const n=m.r.int(8,25),w=m.r.pick([20,25,50]),g=m.r.int(4,12),L=n*w/100+(n-1)*g;
    return m.ask({ask:'How long is the road? Give your answer in metres.',answer:L,unit:'m',context:[`${n} identical lamp posts stand in a straight line along a road. Each post is ${w} cm wide.`,`The gap between the edge of one post and the edge of the next post is ${g} m. The road starts at the outer edge of the first post and ends at the outer edge of the last post.`],
     clue:'Count the posts and count the gaps. Add all the widths to all the gaps.',start:`${n} posts have ${n-1} gaps between them.`,
     steps:[['Find the total width of the posts, in metres.',`${n} × ${w} cm = ${num(n*w)} cm = ${plain(n*w/100)} m`],['Find the total of the gaps.',`${n-1} × ${g} = ${(n-1)*g} m`],['Add them.',`${plain(n*w/100)} + ${(n-1)*g} = ${plain(L)} m`]],
     slips:[{value:n*g+n*w/100,slip:'one gap too many was counted',say:`There is one fewer gap than posts. There are ${n-1} gaps.`},{value:(n-1)*g,slip:'the widths of the posts were left out',say:'The posts take up room too. Add their widths.'}]});}
   if(v===1){const n=m.r.int(8,25),w=m.r.pick([20,30,40,50]),c=m.r.int(4,12),L=(n-1)*c+w/100;
    return m.ask({ask:'How long is the road? Give your answer in metres.',answer:L,unit:'m',context:[`${n} identical posts stand in a straight line along a road. Each post is ${w} cm wide.`,`The distance from the centre of one post to the centre of the next post is ${c} m. The road starts at the outer edge of the first post and ends at the outer edge of the last post.`],
     clue:'Between the centres of the first and the last post there are the gaps between centres. Each end post sticks out half its width beyond its centre.',start:`There are ${n-1} spaces between ${n} centres.`,
     steps:[['Find the distance from the first centre to the last centre.',`${n-1} × ${c} = ${(n-1)*c} m`],['Half a post sticks out at each end, so add one whole width.',`${w} cm = ${plain(w/100)} m`],['Add.',`${(n-1)*c} + ${plain(w/100)} = ${plain(L)} m`]],
     slips:[{value:(n-1)*c,slip:'the width of the posts was left out',say:'The two end posts stick out beyond the centres. Add half a post at each end.'},{value:n*c,slip:'one space too many was counted',say:`There are ${n-1} spaces between ${n} centres.`}]});}
   if(v===2){const w=m.r.pick([20,25,30,40,50]),g=m.r.pick([80,100,120,150]),L=m.r.int(60,300)*10,n=Math.ceil((L+g)/(w+g));
    return m.ask({ask:'What is the least number of cones needed?',answer:n,unit:'cones',context:[`A running track is ${plain(L/100)} m long. Identical cones, each with a base ${w} cm wide, are placed in a straight line along it.`,`The first cone is at the start of the track and the last cone is at the end. The gap between the edges of two neighbouring cones is at most ${plain(g/100)} m.`],
     clue:'Each cone and the gap after it use up a fixed length. Think about all the cones except the last one.',start:`One cone and one gap together are at most ${w} + ${g} = ${w+g} cm. The last cone needs ${w} cm and no gap.`,
     steps:[['Take away the last cone. The rest is made of cones each followed by a gap.',`${L} − ${w} = ${L-w} cm`],['Each cone with its gap is at most this long.',`${w} + ${g} = ${w+g} cm`],['Find how many are needed. Round up, as the gaps may be at most '+g+' cm.',`${L-w} ÷ ${w+g} = ${plain((L-w)/(w+g))}, so ${n-1}`],['Add the last cone.',`${n-1} + 1 = ${n}`]],
     slips:[{value:n-1,slip:'the last cone was forgotten',say:'The last cone stands at the end of the track. Count it.'},{value:Math.floor((L-w)/(w+g))+1+(((L-w)%(w+g))===0?0:-1),slip:'the quotient was rounded down',say:'The gaps may be at most the limit. If the answer is not a whole number, round up.'}]});}
   const {n,s,k}=m.until(()=>({n:m.r.int(24,45),s:m.r.pick([1.2,1.5,2,2.4,3]),k:m.r.int(3,12)}),x=>{const d=Math.round((x.n-1)*x.s*100),p=x.n-x.k-1;return d%p===0&&p>=10;}),dist=(n-1)*s,ns=dist/(n-k-1);
   return m.ask({ask:'What is the new distance between two neighbouring scouts? Give your answer in metres.',answer:ns,unit:'m',context:[`${n} scouts stand in a straight line along one side of a field, from one corner to the other corner. The distance between two neighbouring scouts is ${s} m.`,`Then ${k} scouts leave. The scouts who are left stand along the same side again, from one corner to the other corner, with equal distances between neighbours.`],
    clue:'The length of the side does not change. Find it from the first line-up, then share it between the new gaps.',start:`${n} scouts make ${n-1} gaps. After ${k} leave, ${n-k} scouts make ${n-k-1} gaps.`,
    steps:[['Find the length of the side.',`${n-1} × ${s} = ${plain(dist)} m`],['Find the number of gaps now.',`${n} − ${k} = ${n-k} scouts, so ${n-k-1} gaps`],['Share the length between the gaps.',`${plain(dist)} ÷ ${n-k-1} = ${plain(ns)} m`]],
    slips:[{value:dist/(n-k),slip:'the number of scouts was used instead of the number of gaps',say:'Divide by the number of gaps, which is one fewer than the number of scouts.'},{value:n*s/(n-k),slip:'the number of scouts was used for the first length too',say:'There is one fewer gap than scouts both times.'}]});
  }},
 {id:'p5-v3-best-container-for-cubes',family:'read:p5-030',from:[35211,50199],title:'Which container wastes the least space for a number of cubes',objective:'Work out how many 1 cm cubes each cuboid container can hold, keep the ones that hold all the cubes, and choose the one with the least space left.',skillIds:VOL,
  make:m=>{
   const half=m.variant(2)===1,N=m.r.pick([60,72,80,90,100,120,150]),letters=['A','B','C','D'];
   type C={d:number[];held:number;vol:number};
   const mk=():C[]=>letters.map(()=>{const a=m.r.int(3,10),b=m.r.int(3,10),c=Math.max(2,Math.round(N/(a*b))+m.r.int(-1,1)),d=[a,b,c];if(half&&m.r.int(0,2)===0)d[m.r.int(0,2)]+=0.5;return {d,held:Math.floor(d[0])*Math.floor(d[1])*Math.floor(d[2]),vol:d[0]*d[1]*d[2]};});
   const ok=(cs:C[])=>{const fit=cs.filter(c=>c.held>=N);if(fit.length<2||fit.length>3)return false;const best=Math.min(...fit.map(c=>c.vol));if(fit.filter(c=>c.vol===best).length!==1)return false;if(best-N>N*0.2)return false;
    if(half){const trap=cs.filter(c=>c.held<N&&c.vol>=N&&c.vol<best);if(!trap.length||cs.every(c=>Number.isInteger(c.d[0]*c.d[1]*c.d[2])))return false;}else if(!cs.some(c=>c.vol<N))return false;return true;};
   const cs=m.until(mk,ok),fit=cs.filter(c=>c.held>=N),best=fit.reduce((a,c)=>c.vol<a.vol?c:a),bi=cs.indexOf(best),answer=`Container ${letters[bi]}`;
   const rows=cs.map((c,i)=>[letters[i],...c.d.map(x=>String(x))]);
   const big=cs.indexOf(cs.reduce((a,c)=>c.vol>a.vol?c:a)),trapIdx=half?cs.findIndex(c=>c.held<N&&c.vol>=N&&c.vol<best.vol):cs.findIndex(c=>c.vol<N);
   const steps:[string,string][]=half?[['Find how many whole cubes each container holds: use only the whole centimetres of each edge.',cs.map((c,i)=>`${letters[i]}: ${c.d.map(x=>Math.floor(x)).join(' × ')} = ${c.held}`).join('; ')],[`Keep the containers that hold at least ${N} cubes.`,fit.map(c=>letters[cs.indexOf(c)]).join(', ')],['The space left is the volume of the container minus the cubes. Find the smallest.',`${answer} has the least space left.`]]
    :[['Find the volume of each container.',cs.map((c,i)=>`${letters[i]}: ${c.d.join(' × ')} = ${plain(c.vol)}`).join('; ')],[`Keep the containers whose volume is at least ${N} cm³.`,fit.map(c=>letters[cs.indexOf(c)]).join(', ')],['Of these, the one with the smallest volume has the least space left.',`${answer}: ${plain(best.vol)} − ${N} = ${plain(best.vol-N)} cm³ left`]];
   return m.choose({ask:'Which container should she use?',answer,
    context:[`Mei has ${N} cubes. Each cube has edges of 1 cm. She wants to pack all of them into one container so that the least empty space is left.`,`The table gives the inside measurements of four cuboid containers. The cubes must lie in neat rows, with their edges parallel to the container.`],
    picture:table('Inside measurements of the containers',['Container','Length (cm)','Breadth (cm)','Height (cm)'],rows),
    clue:half?'A container can only hold whole cubes. Count the whole cubes along each edge first.':'A container must hold all the cubes. Find the volume of each one.',start:half?'An edge of 4.5 cm holds only 4 whole cubes in a row.':`Each cube has a volume of 1 cm³, so a container holds as many cubes as its volume in cm³.`,
    steps,slips:[...(trapIdx>=0?[say(`Container ${letters[trapIdx]}`,half?'volume was used without checking whole cubes':'a container too small was chosen',half?'Its volume is big enough, but a half-centimetre edge does not fit a whole cube. Count the whole cubes.':'That container cannot hold all the cubes.')]:[]),say(`Container ${letters[big]}`,'the biggest container was chosen','It holds the cubes, but another container leaves less empty space.')]},letters.map(x=>`Container ${x}`).filter(x=>x!==answer));
  }},
 {id:'p5-v3-cube-from-edge-length',family:'read:p5-032',from:[87732,112116],title:'Volume of a cube from a length laid along its edges',objective:'Take away any length that is not along the edges, share what is left between the edges it covers, find the edge, then find the volume.',skillIds:VOL,
  make:m=>{
   const e=m.r.int(2,12),v=m.variant(3),[A]=two(m.r);
   if(v===0){const T=12*e;return m.ask({ask:'Find the volume of the cube.',answer:e**3,unit:'cm³',context:[`The total length of all the edges of a cube is ${T} cm.`],
    clue:'A cube has 12 edges, and they are all the same length.',start:`Share ${T} cm equally between 12 edges.`,
    steps:[['Find the length of one edge.',`${T} ÷ 12 = ${e} cm`],['Find the volume.',`${e} × ${e} × ${e} = ${e**3} cm³`]],
    slips:[{value:Math.round(T/6)**3,slip:'the total was shared by 6',say:'A cube has 12 edges, not 6 faces to share between. Share the length by 12.'},{value:T/12*6*e,slip:'the edge was used as the volume',say:'Find the edge, then multiply it three times.'}]});}
   if(v===1){const b=m.r.pick([12,15,16,18,20,24]),S=8*e+b;return m.ask({ask:'Find the volume of the cube.',answer:e**3,unit:'cm³',context:[`${A} ties a cube with a string of length ${S} cm. ${A} goes once round the cube, and then once round it again in the other direction, like a parcel. The two loops do not overlap.`,`The bow uses ${b} cm of the string. The rest of the string is used in the two loops, and each loop is as long as 4 edges of the cube.`],
    clue:'Take the bow away first. What is left is the length of the two loops, each as long as 4 edges.',start:`The loops use ${S} − ${b} = ${S-b} cm of string.`,
    steps:[['Take the bow away.',`${S} − ${b} = ${S-b} cm`],['The two loops are 2 × 4 = 8 edges long. Find one edge.',`${S-b} ÷ 8 = ${e} cm`],['Find the volume.',`${e} × ${e} × ${e} = ${e**3} cm³`]],
    slips:[{value:Math.round(S/8)**3,slip:'the bow was not taken away',say:'The bow is not part of the loops. Take it away first.'},{value:Math.round((S-b)/12)**3,slip:'the loops were shared by 12 edges',say:'The two loops are 8 edges long, not 12.'}]});}
   const r=m.r.int(2,9),S=12*e+r;
   return m.ask({ask:'Find the volume of the cube.',answer:e**3,unit:'cm³',context:[`${A} has a wire ${S} cm long. ${A} bends it to make the frame of a cube, using wire for every edge. ${r} cm of the wire is left over.`],
    clue:'Take away the wire that was not used. What is left makes the 12 edges.',start:`The wire used is ${S} − ${r} = ${S-r} cm.`,
    steps:[['Find the wire used.',`${S} − ${r} = ${S-r} cm`],['Share it between the 12 edges.',`${S-r} ÷ 12 = ${e} cm`],['Find the volume.',`${e} × ${e} × ${e} = ${e**3} cm³`]],
    slips:[{value:Math.round(S/12)**3,slip:'the wire left over was not taken away',say:'Only the wire that was used makes the frame. Take the leftover away first.'}]});
  }},
 {id:'p5-v3-water-levels-equal',family:'read:p5-033',from:[71211,71212],title:'Equal water levels after pouring from one tank into another',objective:'Keep the total volume of water the same and share it over both bases to find the height when the two water levels are equal.',skillIds:TANK,
  make:m=>{
   const v=m.variant(3),sizes=[8,10,12,15,20,24,25,30,40];
   const t=m.until(()=>({lA:m.r.pick(sizes),wA:m.r.pick(sizes),H:m.r.int(12,40),lB:m.r.pick(sizes),wB:m.r.pick(sizes)}),
    x=>{const a=x.lA*x.wA,b=x.lB*x.wB,h=a*x.H/(a+b);return Number.isInteger(h)&&h>=4&&h<x.H-1&&a<=1200&&b<=1200&&a!==b;});
   const a=t.lA*t.wA,b=t.lB*t.wB,V=a*t.H,h=V/(a+b),poured=b*h;
   const ctx=[`Container A is ${t.lA} cm long, ${t.wA} cm wide and ${t.H} cm high. It is full of water.`,`Container B is empty. Its base is ${t.lB} cm by ${t.wB} cm and it is very tall.`,'Some of the water is poured from Container A into Container B without spilling, until the water in the two containers is at the same height.'];
   const common:[string,string][]=[['Find the volume of the water.',`${t.lA} × ${t.wA} × ${t.H} = ${num(V)} cm³`],['Find the two base areas.',`${t.lA} × ${t.wA} = ${a} cm²; ${t.lB} × ${t.wB} = ${b} cm²`],['Both containers hold water at the same height h, so all the water fills a base of both areas together.',`${a} + ${b} = ${a+b} cm²`],['Divide the volume by the total base area.',`${num(V)} ÷ ${a+b} = ${plain(h)} cm`]];
      if(v===0)return m.ask({ask:'What is the height of the water in each container?',answer:h,unit:'cm',context:ctx,clue:'The total volume of water stays the same. Think of the two containers as one wide container with a base made of both bases.',start:`The water is ${t.lA} × ${t.wA} × ${t.H} cm³ at first.`,steps:common,
    slips:[{value:V/b,slip:'all the water was put into B',say:'Not all the water goes to B. Some stays in A, at the same height.'},{value:V/a,slip:'only the base of A was used',say:'The water is now in both containers. Add the two base areas.'}]});
   if(v===1)return m.ask({ask:'How much water is poured into Container B? Give your answer in cm³.',answer:poured,unit:'cm³',context:ctx,clue:'First find the height of the water in both containers. Then find the volume in Container B.',start:`The water is ${t.lA} × ${t.wA} × ${t.H} cm³ at first.`,steps:[...common,['Find the volume of water in Container B.',`${b} × ${plain(h)} = ${num(poured)} cm³`]],
    slips:[{value:V,slip:'all the water was counted',say:'Some of the water stays in Container A. Find the part in Container B.'},{value:a*h,slip:'the water left in A was found',say:'That is the water that stays in A. The question asks about B.'}]});
   return m.ask({ask:'By how many centimetres does the water level in Container A fall?',answer:t.H-h,unit:'cm',context:ctx,clue:'First find the height of the water in both containers. Compare it with the height at first.',start:`The water in A is ${t.H} cm deep at first.`,steps:[...common,['Take the new height away from the first height.',`${t.H} − ${plain(h)} = ${plain(t.H-h)} cm`]],
    slips:[{value:h,slip:'the new height was given',say:'That is the new height. Find how much the level fell.'}]});
  }},
 {id:'p5-v3-most-blocks-in-box',family:'read:p5-040',from:[106932],title:'Most identical blocks that fit in a box',objective:'Divide each edge of the box by the matching edge of the block, keep whole numbers, multiply them, and try the ways of turning the block to find the most.',skillIds:VOL,
  make:m=>{
   const cube=m.variant(2)===0;
   const t=m.until(()=>({a:m.r.int(2,8),b:m.r.int(2,8),c:m.r.int(2,8),l:m.r.int(12,30),w:m.r.int(12,30),h:m.r.int(10,24),E:m.r.int(14,30)}),
    x=>{if(new Set([x.a,x.b,x.c]).size<3)return false;const dims=cube?[x.E,x.E,x.E]:[x.l,x.w,x.h],counts=perms([x.a,x.b,x.c]).map(p=>dims.reduce((s,d,i)=>s*Math.floor(d/p[i]),1));return cube?Math.max(...counts)>0:new Set(counts).size>=3;});
   const dims=cube?[t.E,t.E,t.E]:[t.l,t.w,t.h],all=perms([t.a,t.b,t.c]).map(p=>({p,n:dims.reduce((s,d,i)=>s*Math.floor(d/p[i]),1)})),best=all.reduce((x,y)=>y.n>x.n?y:x),worst=all.reduce((x,y)=>y.n<x.n?y:x);
   const box=cube?`A cube-shaped box has inside edges of ${t.E} cm.`:`A box is ${t.l} cm long, ${t.w} cm wide and ${t.h} cm high inside.`;
   const per=(p:number[])=>dims.map((d,i)=>`${d} ÷ ${p[i]}`).join(', ');
   return m.ask({ask:'What is the greatest number of blocks that can be packed in the box?',answer:best.n,unit:'blocks',context:[`Each block is a cuboid ${t.a} cm by ${t.b} cm by ${t.c} cm.`,box,'All the blocks must face the same way, with their edges parallel to the edges of the box. The blocks cannot be cut.'],
    clue:'Divide each edge of the box by the edge of the block that lies along it. Keep only whole numbers. Then try turning the block.',start:`Try the ${t.a} cm edge along the first edge of the box: ${per([t.a,t.b,t.c])}.`,
    steps:[['Try each way of turning the block. Divide, keep whole blocks along each edge, and multiply.',`${best.p.join(' × ')}: ${dims.map((d,i)=>Math.floor(d/best.p[i])).join(' × ')} = ${best.n}`],[worst.n===best.n?'Every way of turning the block gives the same number.':`Compare it with the other ways: the least was ${worst.n}.`,`The greatest is ${best.n}.`]],
    slips:[{value:Math.floor(dims[0]*dims[1]*dims[2]/(t.a*t.b*t.c)),slip:'the volume of the box was divided by the volume of a block',say:'The blocks cannot be cut, so some space is wasted. Count whole blocks along each edge.'},...(worst.n!==best.n?[{value:worst.n,slip:'the first way of turning the block was used',say:'Try the other ways of turning the block too. One way fits more.'}]:[])]});
  }},
 {id:'p5-v3-solid-of-two-cuboids',family:'read:p5-057',from:[104358],title:'Volume of a solid made of two cuboids',objective:'Split the solid into two cuboids, find the missing edge from the total length given, and add the two volumes.',skillIds:VOL,
  make:m=>{
   const v=m.variant(2),D=m.r.int(6,15);
   if(v===0){
    const L1=m.r.int(10,24),L2=m.r.int(4,L1-4),h1=m.r.int(6,16),h2=m.r.int(5,16),H=h1+h2,Vt=D*L1*h1+D*L2*h2;
    const cx=(L1-L2)/2;
    return m.ask({ask:'What is the volume of the solid?',answer:Vt,unit:'cm³',context:[`The solid is made of two cuboids, one on top of the other. Both cuboids are ${D} cm deep from front to back.`],
     picture:figure(`Front view of a solid made of two cuboids, one on top of the other. The bottom cuboid is ${L1} cm wide and ${h1} cm high. The top cuboid is ${L2} cm wide. The whole solid is ${H} cm high.`,[
      {k:'poly',p:rect(0,0,L1,h1),fill:'a'},{k:'poly',p:rect(cx,h1,L2,h2),fill:'b'},
      {k:'side',a:[0,0],b:[L1,0],t:`${L1} cm`,flip:true,bar:true},{k:'side',a:[cx,H],b:[cx+L2,H],t:`${L2} cm`,bar:true},
      {k:'side',a:[0,0],b:[0,H],t:`${H} cm`,bar:true},{k:'side',a:[L1,0],b:[L1,h1],t:`${h1} cm`,bar:true,flip:true}]),
     clue:'Find the volume of each cuboid. The height of the top cuboid is what is left of the whole height.',start:`The top cuboid is ${H} − ${h1} cm high.`,
     steps:[['Find the height of the top cuboid.',`${H} − ${h1} = ${h2} cm`],['Find the volume of the bottom cuboid.',`${L1} × ${D} × ${h1} = ${num(D*L1*h1)} cm³`],['Find the volume of the top cuboid.',`${L2} × ${D} × ${h2} = ${num(D*L2*h2)} cm³`],['Add the two volumes.',`${num(D*L1*h1)} + ${num(D*L2*h2)} = ${num(Vt)} cm³`]],
     slips:[{value:D*L1*H,slip:'the solid was treated as one cuboid as wide as the bottom',say:'The top cuboid is narrower. Find the two volumes separately.'},{value:D*L1*h1+D*L2*H,slip:'the whole height was used for the top cuboid',say:'The top cuboid is only as high as what is left above the bottom cuboid.'}]});}
   const a=m.r.int(8,18),W=a+m.r.int(6,16),b=W-a,H=m.r.int(14,28),h=m.r.int(5,H-4),Vt=D*a*H+D*b*h;
   return m.ask({ask:'What is the volume of the solid?',answer:Vt,unit:'cm³',context:[`The solid is made of two cuboids that stand side by side. Both cuboids are ${D} cm deep from front to back.`],
    picture:figure(`Front view of a solid made of two cuboids side by side. The left cuboid is ${a} cm wide and ${H} cm high. The right cuboid is ${h} cm high. Together they are ${W} cm wide.`,[
     {k:'poly',p:rect(0,0,a,H),fill:'a'},{k:'poly',p:rect(a,0,b,h),fill:'b'},
     {k:'side',a:[0,0],b:[a,0],t:`${a} cm`,flip:true,bar:true},{k:'side',a:[0,-H*0.22],b:[W,-H*0.22],t:`${W} cm`,flip:true,bar:true},
     {k:'side',a:[0,0],b:[0,H],t:`${H} cm`,bar:true},{k:'side',a:[W,0],b:[W,h],t:`${h} cm`,bar:true,flip:true}]),
    clue:'The width of the right cuboid is what is left of the whole width. Find the volume of each cuboid.',start:`The right cuboid is ${W} − ${a} cm wide.`,
    steps:[['Find the width of the right cuboid.',`${W} − ${a} = ${b} cm`],['Find the volume of the left cuboid.',`${a} × ${D} × ${H} = ${num(D*a*H)} cm³`],['Find the volume of the right cuboid.',`${b} × ${D} × ${h} = ${num(D*b*h)} cm³`],['Add the two volumes.',`${num(D*a*H)} + ${num(D*b*h)} = ${num(Vt)} cm³`]],
    slips:[{value:D*W*H,slip:'the solid was treated as one tall cuboid',say:'The right cuboid is lower. Find the two volumes separately.'},{value:D*a*H+D*W*h,slip:'the whole width was used for the right cuboid',say:'The right cuboid is only as wide as what is left of the whole width.'}]});
  }},
 {id:'p5-v3-bottle-turned-over',family:'read:p5-031',from:[53194,112473],title:'The same water in a closed bottle turned upside down',objective:'The water stays the same when a closed bottle is turned over. Use the water depth one way up and the empty gap the other way up to find the water, the empty space and the capacity.',skillIds:TANK,
  make:m=>{
   const combos:[number,number,number,number][]=[];
   for(const s of [10,12,15,20,24])for(let t=3;t<=s-2;t++)for(let hh=4;hh<=16;hh++)if((t*t*hh)%(s*s)===0)combos.push([s,t,hh,t*t*hh/(s*s)]);
   const [s,t,hh,k]=m.r.pick(combos),d1=m.r.int(Math.max(k+1,3),s-2),H=s+hh,g=(s-d1)+k,d2=H-g,cap=s**3+t*t*hh,water=s*s*d1,air=s*s*g,top=t*t*hh;
   const v=m.variant(2),X=s*1.7;
   const outA:Pt[]=[[0,0],[s,0],[s,s],[(s+t)/2,s],[(s+t)/2,H],[(s-t)/2,H],[(s-t)/2,s],[0,s]];
   const sh=(p:Pt):Pt=>[p[0]+X,p[1]];
   const outB:Pt[]=[[(s-t)/2,0],[(s+t)/2,0],[(s+t)/2,hh],[s,hh],[s,H],[0,H],[0,hh],[(s-t)/2,hh]].map(p=>sh(p as Pt));
   const waterB:Pt[]=[[(s-t)/2,0],[(s+t)/2,0],[(s+t)/2,hh],[s,hh],[s,d2],[0,d2],[0,hh],[(s-t)/2,hh]].map(p=>sh(p as Pt));
   const items:FigureItem[]=[
    {k:'poly',p:rect(0,0,s,d1),fill:'c'},{k:'poly',p:outA,fill:'none'},{k:'poly',p:waterB,fill:'c'},{k:'poly',p:outB,fill:'none'},
    {k:'text',at:[s/2,H*1.1],t:'Figure A'},{k:'text',at:[X+s/2,H*1.1],t:'Figure B'},
    {k:'side',a:[0,0],b:[s,0],t:`${s} cm`,flip:true,bar:true},{k:'side',a:[0,0],b:[0,d1],t:`${d1} cm`,bar:true},
    {k:'side',a:[s,0],b:[s,H],t:`${H} cm`,flip:true,bar:true},{k:'side',a:[X+s,0],b:[X+s,d2],t:`${d2} cm`,flip:true,bar:true}];
   const pic=figure(`A closed bottle made of a cube of edge ${s} cm and a cuboid with a square base on top. The bottle is ${H} cm high. Figure A: standing upright, the water is ${d1} cm deep. Figure B: turned upside down, the water is ${d2} cm deep.`,items);
   const ctx=[`A closed bottle is made of two parts. The bottom part is a cube of edge ${s} cm. The top part is a cuboid with a square base. The bottle is ${H} cm high.`,`Figure A shows the bottle standing upright. The water is ${d1} cm deep. Figure B shows the same bottle turned upside down. Now the water is ${d2} cm deep.`];
   const common:[string,string][]=[['Find the volume of the water. It fills the cube part up to '+d1+' cm.',`${s} × ${s} × ${d1} = ${num(water)} cm³`],['Turned upside down, the empty space is at the top, inside the cube part. Find its height.',`${H} − ${d2} = ${g} cm`],['Find the volume of the empty space.',`${s} × ${s} × ${g} = ${num(air)} cm³`],['The water and the empty space fill the bottle.',`${num(water)} + ${num(air)} = ${num(water+air)} cm³`]];
   if(v===0)return m.ask({ask:'How much water can the bottle hold when it is completely full? Give your answer in cm³.',answer:cap,unit:'cm³',context:ctx,picture:pic,clue:'The amount of water and the empty space stay the same when the bottle is turned. Find the water, then the empty space.',start:`Upright, the water fills only the cube part, ${d1} cm deep.`,steps:common,
    slips:[{value:water,slip:'only the water was found',say:'That is the water in the bottle now. The bottle holds the water and the empty space.'},{value:s**3,slip:'only the cube part was counted',say:'The top cuboid holds water too when the bottle is full.'}]});
   return m.ask({ask:'What is the volume of the top part of the bottle? Give your answer in cm³.',answer:top,unit:'cm³',context:ctx,picture:pic,clue:'Find the capacity of the whole bottle first. Then take away the cube part.',start:`Upright, the water fills only the cube part, ${d1} cm deep.`,steps:[...common,['Find the volume of the cube part.',`${s} × ${s} × ${s} = ${num(s**3)} cm³`],['Take it away from the whole bottle.',`${num(cap)} − ${num(s**3)} = ${num(top)} cm³`]],
    slips:[{value:cap,slip:'the capacity of the whole bottle was given',say:'That is the whole bottle. Take away the cube part to find the top part.'}]});
  }},
];
function perms(a:number[]):number[][]{return a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));}
export default define(5,PATTERNS);
