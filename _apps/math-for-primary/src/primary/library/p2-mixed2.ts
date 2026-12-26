import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem} from './figure';
import {NAMES,two,money} from '../core/kit';

const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const cap=(s:string)=>s[0].toUpperCase()+s.slice(1);
/** A picture graph: a row of circles beside each label. Labels at x = −9, circles from x = 2, 5 apart. */
const graphItems=(rows:[string,number][]):FigureItem[]=>{
 const items:FigureItem[]=[];
 rows.forEach(([label,c],i)=>{const y=-i*8;items.push({k:'text',at:[-9,y],t:label});for(let j=0;j<c;j++)items.push({k:'circle',c:[2+j*5,y],r:1.8,fill:'b'});items.push({k:'line',p:[[-18,y-4],[50,y-4]],thin:true});});
 items.push({k:'line',p:[[-18,4],[50,4]],thin:true},{k:'line',p:[[-1,4],[-1,-rows.length*8+4]],thin:true});
 return items;
};
const graphText=(rows:[string,number][])=>rows.map(([l,c])=>`${l}: ${c===0?'no circles':c===1?'1 circle':`${c} circles`}`).join('. ');
const graph=(title:string,rows:[string,number][])=>figure(`Picture graph of ${title}. ${graphText(rows)}.`,graphItems(rows));
const THINGS=['beads','stickers','marbles','stamps','sweets','cards'];
type R={shuffle:<T,>(a:T[])=>T[]};
const someNames=(r:R,n:number)=>r.shuffle([...NAMES]).slice(0,n);

/** Fewest coins from a limited supply, found by trying every number of each coin. */
const fewest=(change:number,coins:[number,number][]):number=>{
 let best=Infinity;
 const go=(i:number,left:number,used:number)=>{if(left===0){best=Math.min(best,used);return;}if(i>=coins.length)return;const [v,n]=coins[i];for(let c=0;c<=n&&c*v<=left;c++)go(i+1,left-c*v,used+c);};
 go(0,change,0);return best;
};
const combo=(change:number,coins:[number,number][]):number[]=>{
 let best=Infinity,pick:number[]=[];
 const go=(i:number,left:number,used:number,cur:number[])=>{if(left===0){if(used<best){best=used;pick=[...cur,...Array(coins.length-cur.length).fill(0)];}return;}if(i>=coins.length)return;const [v,n]=coins[i];for(let c=0;c<=n&&c*v<=left;c++)go(i+1,left-c*v,used+c,[...cur,c]);};
 go(0,change,0,[]);return pick;
};
const greedyAll=(change:number)=>{let left=change,n=0;for(const v of [100,50,20,10,5]){n+=Math.floor(left/v);left%=v;}return n;};

const PATTERNS:Pattern[]=[
 {id:'p2-mixed2-wire-shapes',family:'read:p2-004',from:[38214,79589],title:'Wire bent into shapes: length used and length at first',objective:'Add the sides of the shapes made from a wire, then add the wire left over to find how long it was at first.',skillIds:['P2.S.AS.01','P2.S.MD.01'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES),what=m.r.pick(['wire','string','rod']),left=m.r.int(3,30);
   let items:FigureItem[],used:number,shape:string,lab:string,steps:[string,string][],start:string;
   if(v===2){
    const a=m.r.int(3,12),b=m.until(()=>m.r.int(2,10),x=>x!==a);used=2*(a+b);shape='a rectangle';lab=`A rectangle ${a} cm long and ${b} cm wide.`;
    items=[{k:'poly',p:rect(0,0,a,b),fill:'a'},{k:'side',a:[0,0],b:[a,0],t:`${a} cm`,flip:true},{k:'side',a:[0,0],b:[0,b],t:`${b} cm`}];
    steps=[['Add the four sides of the rectangle.',`${a} + ${b} + ${a} + ${b} = ${used}`]];start='A rectangle has two long sides and two short sides. Add all four.';
   }else{
    const s=m.r.int(3,12),n=v+1,gap=Math.max(2,Math.round(s/2));used=4*s*n;shape=n===1?'a square':'two identical squares';
    lab=n===1?`A square. Each side is ${s} cm.`:`Two identical squares. Each side is ${s} cm.`;
    items=[];for(let i=0;i<n;i++){const x=i*(s+gap);items.push({k:'poly',p:rect(x,0,s,s),fill:'a'},{k:'side',a:[x,0],b:[x+s,0],t:`${s} cm`,flip:true});}
    steps=n===1?[['A square has 4 equal sides.',`4 × ${s} = ${used}`]]:[['One square has 4 equal sides.',`4 × ${s} = ${4*s}`],['There are two squares.',`2 × ${4*s} = ${used}`]];
    start=n===1?`A square has 4 equal sides of ${s} cm.`:`One square has 4 equal sides of ${s} cm. There are two squares.`;
   }
   const W=cap(what);
   return m.pair({ask:`(a) How long was the ${what} used to make ${v===1?'the squares':'the shape'}? (b) How long was the ${what} at first?`,
    context:[`${who} bent a piece of ${what} to make ${shape}, as shown.${v<2?' All the sides of a square are equal.':''}`,`${who} had ${left} cm of the ${what} left over.`],
    picture:figure(lab,items),
    clue:`Add the lengths of all the sides to find how much ${what} was used. The ${what} at first is the part used and the part left over together.`,start,
    steps:[...steps,[`Add the ${what} left over.`,`${used} + ${left} = ${used+left}`]],
    },[used,used+left],[`(a) ${W} used (cm)`,`(b) ${W} at first (cm)`]);
  }},

 {id:'p2-mixed2-race-gap',family:'read:p2-022',from:[58895,13923],title:'Runners on a race: how far apart, or how far run',objective:'Turn distances to the finish into distances from the start, then find the gap between two runners or how far one has run.',skillIds:['P2.S.MEASURE.01','P2.S.AS.01'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),R=m.r.pick([400,500,600,800,1000]);
   if(v===0){
    const d=m.r.int(2,R/10-6)*5,x=R-d,g=m.until(()=>m.r.int(2,Math.floor(x/10))*5,t=>t<x);
    return m.ask({ask:`How far had ${b} run?`,answer:x-g,unit:'m',context:[`${a} and ${b} ran in a ${R} m race.`,`When ${a} was ${d} m from the finish line, ${b} was ${g} m behind ${a}.`],
     clue:'Change the distance to the finish line into the distance already run from the start.',start:`The race is ${R} m long. ${a} still has ${d} m to run.`,
     steps:[[`Find how far ${a} had run.`,`${R} − ${d} = ${x}`],[`${b} was behind ${a}, so ${b} had run less.`,`${x} − ${g} = ${x-g}`]],
     slips:[{value:x,slip:`how far ${a} had run was given`,say:`That is how far ${a} had run. ${b} was behind ${a}.`},{value:d+g,slip:'the gap was added to the distance to the finish',say:`${d} m is how far ${a} still has to run, not how far ${a} has run.`}]});
   }
   if(v===1){
    const d=m.r.int(4,R/5-4)*5,ranA=R-d,p=m.until(()=>m.r.int(3,R/5-3)*5,t=>t!==ranA);
    return m.ask({ask:`How far apart were ${a} and ${b}?`,answer:Math.abs(ranA-p),unit:'m',context:[`${a} and ${b} took part in a ${R} m race.`,`When ${a} was ${d} m away from the finish line, ${b} was ${p} m away from the starting line.`],
     clue:'Write both runners as a distance from the start. Then find the difference.',start:`${b} has run ${p} m. Work out how far ${a} has run.`,
     steps:[[`Find how far ${a} had run.`,`${R} − ${d} = ${ranA}`],[`${b} had run ${p} m. Take the smaller from the larger.`,`${Math.max(ranA,p)} − ${Math.min(ranA,p)} = ${Math.abs(ranA-p)}`]],
     slips:[{value:Math.abs(d-p),slip:`the distance to the finish was used as if it were from the start`,say:`${d} m is how far ${a} still has to go. Find how far ${a} has run first.`},{value:ranA+p,slip:'the two distances were added',say:'Both runners are on the same track. Find how far apart they are by taking one distance from the other.'}]});
   }
   const x=m.r.int(4,R/5-8)*5,g=m.r.int(2,Math.floor(x/10))*5;
   return m.ask({ask:`How far was ${b} from the finish line?`,answer:R-x+g,unit:'m',context:[`${a} and ${b} ran in a ${R} m race.`,`When ${a} had run ${x} m, ${b} was ${g} m behind ${a}.`],
    clue:`${b} has run less than ${a}. Find how far ${b} has run, then how much is left.`,start:`${a} has run ${x} m. ${b} is ${g} m behind.`,
    steps:[[`Find how far ${b} had run.`,`${x} − ${g} = ${x-g}`],['Take it away from the length of the race.',`${R} − ${x-g} = ${R-x+g}`]],
    slips:[{value:R-x,slip:`the distance left for ${a} was given`,say:`That is how far ${a} still has to run. ${b} is behind, so ${b} has further to go.`},{value:x-g,slip:`how far ${b} had run was given`,say:`That is how far ${b} has run. The question asks how far ${b} is from the finish line.`}]});
  }},

 {id:'p2-mixed2-like-fractions-more',family:'read:p2-006',from:[77505,70057],title:'Like fractions linked by how much more',objective:'Add or subtract fractions with the same denominator to find how much more one person ate, or what is left of a whole.',skillIds:['P2.S.FRAC.05'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),food=m.r.pick(['pie','cake','pizza','loaf of bread','chocolate bar']),d=m.r.int(5,12);
   if(v===1){
    const [x,y]=m.until(()=>[m.r.int(2,d-2),m.r.int(1,d-3)],t=>t[0]>t[1]&&t[0]+t[1]<=d);
    return m.ask({ask:`What fraction of the ${food} did ${a} eat more than ${b}?`,answer:`${x-y}/${d}`,context:[`${a} ate ${x}/${d} of a ${food}.`,`${b} ate ${y}/${d} of the same ${food}.`],
     clue:'The parts are the same size, so take the numerators away from each other and keep the denominator.',start:`Look at the numerators ${x} and ${y}. The denominators are the same.`,
     steps:[[`${a} ate ${x} parts and ${b} ate ${y} parts. Find the difference.`,`${x} − ${y} = ${x-y}`],['Each part is the same size.',`${x-y}/${d}`]],
     slips:[{value:`${x+y}/${d}`,slip:'the fractions were added',say:'To find how much more, take the smaller fraction away from the larger one.'}]});
   }
   const x=m.r.int(1,Math.floor((d-2)/2)),k=m.until(()=>m.r.int(1,d-2),t=>2*x+t<=d-1);
   if(v===0)return m.ask({ask:`What fraction of the ${food} was left?`,answer:`${d-2*x-k}/${d}`,context:[`${a} ate ${x}/${d} of a ${food}.`,`${b} ate ${k}/${d} more of the ${food} than ${a}.`],
    clue:'First find what fraction of the whole the second person ate. Then take both away from the whole.',start:`${b} ate ${x}/${d} and ${k}/${d} more. The whole ${food} is ${d}/${d}.`,
    steps:[[`Find the fraction ${b} ate.`,`${x}/${d} + ${k}/${d} = ${x+k}/${d}`],['Find the fraction they ate together.',`${x}/${d} + ${x+k}/${d} = ${2*x+k}/${d}`],['Take it away from the whole.',`${d}/${d} − ${2*x+k}/${d} = ${d-2*x-k}/${d}`]],
    slips:[{value:`${d-x-k}/${d}`,slip:`only ${a}'s share and the extra were taken away`,say:`${b} ate ${x}/${d} plus ${k}/${d} more, which is ${x+k}/${d}. Take away ${a}'s share too.`},{value:`${2*x+k}/${d}`,slip:'the fraction eaten was given',say:'That is the fraction they ate. The question asks for what was left.'}].filter(sl=>sl.value!==`${d-2*x-k}/${d}`)});
   return m.ask({ask:`What fraction of the ${food} did ${b} eat?`,answer:`${x+k}/${d}`,context:[`${a} ate ${x}/${d} of a ${food}.`,`${b} ate ${k}/${d} more of the same ${food} than ${a}.`],
    clue:'More means add. The parts are the same size, so add the numerators.',start:`${b} ate what ${a} ate and ${k}/${d} more.`,
    steps:[[`${b} ate ${k}/${d} more, so add ${k} to the numerator.`,`${x} + ${k} = ${x+k}`],['Keep the denominator.',`${x}/${d} + ${k}/${d} = ${x+k}/${d}`]],
    slips:[{value:`${k}/${d}`,slip:'only the extra was given',say:`${b} ate ${k}/${d} more than ${a}, so start from what ${a} ate.`}]});
  }},

 {id:'p2-mixed2-half-of-half',family:'read:p2-033',from:[78125],title:'Cut a piece again: what fraction of the whole?',objective:'Cut one equal part into smaller equal parts and name each small piece as a fraction of the whole.',skillIds:['P2.S.FRAC.01','P2.S.FRAC.02'],
  make:m=>{
   const [n,k]=m.r.pick([[2,2],[2,3],[3,2],[3,3],[4,2],[4,3],[5,2],[6,2]]),who=m.r.pick(NAMES),food=m.r.pick(['waffle','cake','pizza','sandwich','roll of paper','bar of chocolate']),v=m.variant(2);
   const ask=v?`What fraction of the ${food} does each of the ${NUM[k]} children get?`:`What fraction of the ${food} is one small piece?`;
   return m.ask({ask,answer:`1/${n*k}`,extra:{requireSimplified:true},
    context:[`${who} cut a ${food} into ${NUM[n]} equal pieces.`,v?`${who} shared one of the pieces equally among ${NUM[k]} children.`:`${who} cut one of the pieces into ${NUM[k]} equal smaller pieces.`],
    clue:'Think how many of the smaller pieces would make the whole.',start:`One piece is 1/${n} of the ${food}. It is then cut into ${NUM[k]} equal parts.`,
    steps:[[`Each of the ${NUM[n]} pieces is cut into ${NUM[k]} parts, so the whole has this many small pieces.`,`${n} × ${k} = ${n*k}`],['One small piece is one of these equal pieces.',`1/${n*k}`]],
    slips:[{value:`1/${n}`,slip:'the first piece was given',say:`1/${n} is the piece before it was cut again. Find how many small pieces make the whole.`},{value:`1/${k}`,slip:'only the second cut was used',say:`The ${food} was first cut into ${NUM[n]} pieces, so the small pieces are smaller than 1/${k}.`},{value:`1/${n+k}`,slip:'the numbers were added',say:'Count how many small pieces the whole has by multiplying.'}]});
  }},

 {id:'p2-mixed2-fraction-equalise',family:'read:p2-034',from:[77249],title:'What fraction to give so two shares are equal',objective:'Find two like fractions of a whole, then halve the difference so both people have the same share.',skillIds:['P2.S.FRAC.05'],
  make:m=>{
   const [a,b]=two(m.r),food=m.r.pick(['pizza','cake','pie','tray of brownies']),d=m.r.pick([6,8,10,12]);
   const [f,t]=m.until(()=>[m.r.int(1,3),m.r.int(3,d-2)],x=>{const br=d-x[0]-x[1];return br>=1&&x[1]-br>=2&&(x[1]-br)%2===0;});
   const br=d-f-t,g=(t-br)/2,c=m.r.pick(NAMES.filter(n=>n!==a&&n!==b));
   return m.ask({ask:`What fraction of the ${food} should ${a} give to ${b} so that they have equal shares?`,answer:`${g}/${d}`,
    context:[`${c} put ${f}/${d} of a ${food} aside.`,`${a} took ${t}/${d} of the ${food}. ${b} took the rest.`],
    clue:'Find what fraction each person has. Whatever one gives, the other gets, so the gap shrinks by two times that amount.',start:`Take ${c}'s ${f}/${d} and ${a}'s ${t}/${d} from the whole ${d}/${d} to find ${b}'s share.`,
    steps:[[`Find ${b}'s share.`,`${d}/${d} − ${f}/${d} − ${t}/${d} = ${br}/${d}`],[`Find how much more ${a} has.`,`${t}/${d} − ${br}/${d} = ${t-br}/${d}`],['Giving half of the difference makes the shares equal.',`${t-br}/${d} ÷ 2 = ${g}/${d}`]],
    slips:[{value:`${t-br}/${d}`,slip:'the whole difference was given away',say:`If ${a} gave the whole difference, ${b} would have more. Give half of it.`},{value:`${br}/${d}`,slip:`${b}'s share was given`,say:`That is how much ${b} has now. Find half of the difference.`}].filter(sl=>sl.value!==`${g}/${d}`)});
  }},

 {id:'p2-mixed2-bottles-container',family:'read:p2-035',from:[38740],title:'Bottles to fill a container',objective:'Use the filled parts of a container to find the bottles for one part, then the bottles needed to fill the rest.',skillIds:['P2.S.FRAC.01','P2.S.MD.02'],
  make:m=>{
   const v=m.variant(3),parts=m.r.int(4,9),filled=m.r.int(2,parts-1),per=m.r.int(2,4),bottles=filled*per,liquid=m.r.pick(['orange juice','milk','apple juice','soup']),empty=parts-filled;
   const pic={type:'fraction' as const,parts,filled};
   const base={picture:pic,context:[`The container is divided into ${NUM[parts]} equal parts. The picture shows how much is filled.`,`${bottles} bottles of ${liquid} fill the shaded part.`]};
   if(v===0)return m.ask({ask:'What fraction of the container is not filled?',answer:`${empty}/${parts}`,...base,
    clue:'Count the parts that are not shaded.',start:`The container has ${parts} equal parts and ${filled} are shaded.`,
    steps:[['Take the shaded parts from all the parts.',`${parts} − ${filled} = ${empty}`],['Write the empty parts over all the parts.',`${empty}/${parts}`]],
    slips:[{value:`${filled}/${parts}`,slip:'the filled fraction was given',say:'That is the filled part. The question asks about the part that is not filled.'}]});
   if(v===1)return m.ask({ask:'How many more bottles of the same size are needed to fill the container?',answer:empty*per,unit:'bottles',...base,
    clue:'Find how many bottles fill one part. Then count the empty parts.',start:`${bottles} bottles fill ${filled} parts. Share them equally among the parts.`,
    steps:[['Find how many bottles fill one part.',`${bottles} ÷ ${filled} = ${per}`],['Count the parts still empty.',`${parts} − ${filled} = ${empty}`],['Find the bottles for the empty parts.',`${empty} × ${per} = ${empty*per}`]],
    slips:[{value:parts*per,slip:'the bottles for the whole container were given',say:'Some parts are already filled. Count only the empty parts.'},{value:empty,slip:'the number of empty parts was given',say:`Each part needs ${per} bottles.`}]});
   return m.ask({ask:'How many bottles of the same size fill the whole container?',answer:parts*per,unit:'bottles',...base,
    clue:'Find how many bottles fill one part. Then multiply by all the parts.',start:`${bottles} bottles fill ${filled} parts. Share them equally among the parts.`,
    steps:[['Find how many bottles fill one part.',`${bottles} ÷ ${filled} = ${per}`],['Multiply by the number of parts.',`${parts} × ${per} = ${parts*per}`]],
    slips:[{value:empty*per,slip:'only the empty parts were counted',say:'The question asks for the whole container, not just the empty part.'}]});
  }},

 {id:'p2-mixed2-minutes-past-to',family:'read:p2-014',from:[17521,17522],title:'Say a time as minutes past or minutes to the hour',objective:'Read a time in minutes past the hour and minutes to the next hour, or change a time in words into figures.',skillIds:['P2.S.TIME.01'],
  make:m=>{
   const v=m.variant(3),min=m.r.pick([5,10,20,25,35,40,50,55]),ap=m.r.pick(['a.m.','p.m.']);
   if(v===0){
    const h=m.r.int(1,11);
    return m.pair({ask:'(a) How many minutes past the hour is it? (b) How many minutes to the next hour is it?',context:[`The time is ${h}.${String(min).padStart(2,'0')} ${ap}`],
     clue:'Minutes past is the minutes part of the time. The minutes to the next hour fill the rest of 60 minutes.',start:`The minutes part of ${h}.${String(min).padStart(2,'0')} is ${min}. One hour is 60 minutes.`,
     steps:[['The minutes part tells how many minutes past the hour.',`${min}`],['Find how many more minutes make an hour.',`60 − ${min} = ${60-min}`]]},[min,60-min],[`(a) Minutes past ${h} o'clock`,`(b) Minutes to ${h+1} o'clock`]);
   }
   if(v===1){
    const h=m.r.int(1,12);
    return m.pair({ask:'(a) How many minutes past the hour does the clock show? (b) How many minutes to the next hour does it show?',context:['The clock shows the time.'],picture:{type:'clock',minutes:h*60+min},
     clue:'The long hand shows the minutes. Count in fives from the 12 to find the minutes past, then the rest of 60 is the minutes to.',start:'Count in fives round the clock from the 12 to where the long hand points.',
     steps:[['Count the minutes past the hour.',`${min}`],['Find how many more minutes make an hour.',`60 − ${min} = ${60-min}`]]},[min,60-min],['(a) Minutes past the hour','(b) Minutes to the next hour']);
   }
   const past=m.r.pick([true,false]),h=past?m.r.int(2,11):m.r.int(3,11),shown=past?h:h-1,mm=past?min:60-min;
   const answer=`${shown}.${String(mm).padStart(2,'0')} ${ap}`;
   const wrong=[past?`${h}.${String(60-min).padStart(2,'0')} ${ap}`:`${h}.${String(min).padStart(2,'0')} ${ap}`,past?`${h+1}.${String(min).padStart(2,'0')} ${ap}`:`${h}.${String(60-min).padStart(2,'0')} ${ap}`,`${past?h-1:h-2}.${String(mm).padStart(2,'0')} ${ap}`];
   const when=ap==='a.m.'?'in the morning':'in the afternoon';
   return m.choose({ask:'What time is this, written in figures?',answer,context:[`The bell rang at ${min} minutes ${past?'past':'to'} ${h} o'clock ${when}.`],
    clue:past?'Past means after the hour. Write the hour, then a dot, then the minutes.':'To means before the next hour. The time is in the hour before, and the minutes are 60 minus the minutes to.',
    start:past?`The hour is ${h}. The minutes past are ${min}.`:`The time is before ${h} o'clock, so the hour is ${h-1}.`,
    steps:past?[['Past means after the hour, so the hour stays the same.',`${h}`],['Write the hour, then the minutes past, then a.m. or p.m.',answer]]:[['The time is in the hour before.',`${h} − 1 = ${h-1}`],['Find the minutes past that hour.',`60 − ${min} = ${60-min}`],['Write the time.',answer]]},wrong);
  }},

 {id:'p2-mixed2-complete-graph',family:'read:p2-015',from:[14218,31542],title:'Complete a picture graph from a total and clues',objective:'Use the total, a clue about how much more, and a clue about the least, to work out how many circles a row needs.',skillIds:['P2.S.GRAPH.01'],
  make:m=>{
   const key=m.r.pick([2,3,4,5]),thing=m.r.pick(['goals','points','runs']),team=m.r.pick(['Team','Group']),L=['A','B','C','D','E'].map(x=>`${team} ${x}`);
   const d=m.until(()=>{const a=m.r.int(2,8),dd=m.r.int(2,8),b=m.r.int(2,7),c=m.r.int(1,6),e=m.r.int(1,3);return {a,dd,b,c,e};},
    s=>{if(s.c>=Math.min(s.a,s.dd,s.b)||s.b+s.e>9)return false;const R=s.b*2+s.e+s.c;let n=0;for(let b=1;b<=9;b++)for(let c=1;c<=9;c++)if(2*b+s.e+c===R&&c<Math.min(s.a,s.dd,b)&&b+s.e<=9)n++;return n===1;});
   const E=d.b+d.e,total=key*(d.a+d.dd+d.b+d.c+E),pick=m.r.pick([0,1,2]);
   const target=[['B',d.b],['C',d.c],['E',E]][pick] as [string,number];
   const rows:[string,number][]=[[L[0],d.a],[L[1],0],[L[2],0],[L[3],d.dd],[L[4],0]];
   return m.ask({ask:`How many circles should be drawn for ${team} ${target[0]}?`,answer:target[1],
    context:[`The picture graph shows the number of ${thing} scored by 5 teams. Each circle stands for ${key} ${thing}.`,`Rows with no circles are not drawn yet. Every team will have at least 1 circle. The total number of ${thing} scored by all 5 teams is ${total}.`,`${L[4]} scored ${d.e*key} more ${thing} than ${L[1]}. ${L[2]} scored the least number of ${thing}.`],
    picture:graph(`${thing} scored by 5 teams`,rows),
    clue:'Take the circles already drawn away from the total. The rest is shared by the three teams with no circles.',start:`Divide the total by ${key} to find how many circles all 5 rows have together.`,
    steps:[['Find the circles in all 5 rows.',`${total} ÷ ${key} = ${total/key}`],['Take away the circles already drawn. The rest are in the three empty rows.',`${total/key} − ${d.a} − ${d.dd} = ${total/key-d.a-d.dd}`],[`${L[4]} has ${d.e} more ${d.e===1?'circle':'circles'} than ${L[1]}. Take these away, and ${L[1]}, ${L[1]} and ${L[2]} are left.`,`${total/key-d.a-d.dd} − ${d.e} = ${total/key-d.a-d.dd-d.e}`],[`${L[2]} has the fewest circles, fewer than every other row. Try numbers that fit: only one works.`,`${L[1]} = ${d.b}, ${L[2]} = ${d.c}, ${L[4]} = ${E}`],['Read off the row asked about.',`${target[1]}`]],
    slips:[{value:total/key,slip:'the total circles of all 5 rows was given',say:'That is the number of circles in all five rows. Take away the circles already drawn.'}]});
  }},

 {id:'p2-mixed2-redistribute-row',family:'read:p2-016',from:[82112,79597],title:'One row shared equally among the others in a picture graph',objective:'Read a picture graph with a key, share one row equally with the other rows, and find a new count or a difference.',skillIds:['P2.S.GRAPH.01','P2.S.MD.02'],
  make:m=>{
   const v=m.variant(2),key=m.r.pick([2,3,4,5,6]),thing=m.r.pick(THINGS),n=someNames(m.r,4),k=m.r.pick([3,3,2]);
   const d=m.until(()=>n.slice(0,k+1).map(()=>m.r.int(1,9)),c=>(c[0]*key)%k===0&&(v===0||c[1]!==c[2]));
   const giver=n[0],others=n.slice(1,k+1),share=d[0]*key/k;
   const rows:[string,number][]=n.slice(0,k+1).map((x,i)=>[x,d[i]]);
   const order=m.r.shuffle(rows.map((_,i)=>i)),shown=order.map(i=>rows[i]);
   const ctx=[`The picture graph shows how many ${thing} ${k+1} children have. Each circle stands for ${key} ${thing}.`,`${giver} gives all the ${thing} ${giver} has equally to the other ${NUM[k]} children.`];
   if(v===0){const r=m.r.int(1,k),who=others[r-1];
    return m.ask({ask:`How many ${thing} does ${who} have now?`,answer:d[r]*key+share,unit:thing,context:ctx,picture:graph(`${thing} that ${k+1} children have`,shown),
     clue:'Find how many each other child gets, then add it to what that child already had.',start:`Find how many ${thing} ${giver} has: count the circles and multiply by ${key}.`,
     steps:[[`Find how many ${thing} ${giver} has.`,`${d[0]} × ${key} = ${d[0]*key}`],['Share them equally.',`${d[0]*key} ÷ ${k} = ${share}`],[`Find how many ${who} had at first.`,`${d[r]} × ${key} = ${d[r]*key}`],['Add the share.',`${d[r]*key} + ${share} = ${d[r]*key+share}`]],
     slips:[{value:share,slip:'only the share was given',say:`That is how many ${who} receives. ${who} had some already.`},{value:d[r]*key,slip:`what ${who} had at first was given`,say:`That is before ${giver} gave ${thing} away.`}]});}
   const a=others[0],b=others[1],big=d[1]>d[2]?[a,d[1],b,d[2]]:[b,d[2],a,d[1]];
   return m.ask({ask:`How many more ${thing} does ${big[0]} have than ${big[2]} now?`,answer:((big[1] as number)-(big[3] as number))*key,unit:thing,context:ctx,picture:graph(`${thing} that ${k+1} children have`,shown),
    clue:'Both children get the same share, so think about whether the difference changes.',start:`Read the circles for ${big[0]} and ${big[2]}.`,
    steps:[[`Find the difference in circles.`,`${big[1]} − ${big[3]} = ${(big[1] as number)-(big[3] as number)}`],['Each circle stands for the same number.',`${(big[1] as number)-(big[3] as number)} × ${key} = ${((big[1] as number)-(big[3] as number))*key}`]],
    slips:[{value:((big[1] as number)-(big[3] as number))*key+share,slip:'the share was added to the difference',say:'Both children get the same share, so the difference stays the same.'}]});
  }},

 {id:'p2-mixed2-sum-category',family:'read:p2-030',from:[51742],title:'Which row equals two other rows together?',objective:'Add two rows of a picture graph and find the row that has the same total.',skillIds:['P2.S.GRAPH.01','P2.S.AS.01'],
  make:m=>{
   const key=m.r.pick([2,3,4,5,10]),thing=m.r.pick(THINGS),n=someNames(m.r,5);
   const d=m.until(()=>n.map(()=>m.r.int(1,9)),c=>{const s=c[0]+c[1];return s<=9&&c.filter(x=>x===s).length===1&&c[2]===s&&c[0]!==c[1]&&c.slice(2).every(x=>x!==c[0]&&x!==c[1]);});
   const rows:[string,number][]=n.map((x,i)=>[x,d[i]]),shown=m.r.shuffle([...rows]);
   return m.choose({ask:`Who has the same number of ${thing} as ${n[0]} and ${n[1]} together?`,answer:n[2],context:[`The picture graph shows how many ${thing} 5 children have. Each circle stands for ${key} ${thing}.`],picture:graph(`${thing} that 5 children have`,shown),
    clue:`Add the circles for ${n[0]} and ${n[1]}. Then look for a row with that many circles.`,start:`Count the circles for ${n[0]} and for ${n[1]}.`,
    steps:[[`Add the circles for ${n[0]} and ${n[1]}.`,`${d[0]} + ${d[1]} = ${d[0]+d[1]}`],['Find the row with the same number of circles.',`${n[2]} has ${d[2]} circles`]],
    slips:[{value:n[0],slip:'a row in the sum was chosen',say:'Add the two rows first, then look for another row with the same number of circles.'}]},[n[0],n[1],n[3],n[4]]);
  }},

 {id:'p2-mixed2-transfer-multiple',family:'read:p2-031',from:[80317],title:'Give some so that one child has twice as many as another',objective:'Find how many a child needs to have a multiple of another child\'s count, then work out how many must be given.',skillIds:['P2.S.GRAPH.01','P2.S.MD.01'],
  make:m=>{
   const v=m.variant(2),key=m.r.pick([2,3,4,5,10]),thing=m.r.pick(['stamps','stickers','marbles','cards','coins']),mult=m.r.pick([2,3]),n=someNames(m.r,3);
   const d=m.until(()=>({g:m.r.int(3,9),r:m.r.int(1,8),t:m.r.int(2,4)}),s=>{const x=mult*s.t-s.r;return x>=1&&x<s.g&&mult*s.t<=9&&s.t!==x&&s.t!==s.g-x;});
   const need=mult*d.t,x=need-d.r,rows:[string,number][]=[[n[0],d.g],[n[1],d.r],[n[2],d.t]],shown=m.r.shuffle([...rows]);
   const word=mult===2?'twice':'three times';
   const ctx=[`The picture graph shows how many ${thing} 3 children have. Each circle stands for ${key} ${thing}.`,`${n[0]} gives some ${thing} to ${n[1]}. Then ${n[1]} has ${word} as many ${thing} as ${n[2]}.`];
   if(v===0)return m.ask({ask:`How many ${thing} does ${n[0]} give to ${n[1]}?`,answer:x*key,unit:thing,context:ctx,picture:graph(`${thing} that 3 children have`,shown),
    clue:`${n[2]} does not change. Find how many ${n[1]} needs, then how many more that is.`,start:`Find how many ${thing} ${n[2]} has: count the circles and multiply by ${key}.`,
    steps:[[`Find how many ${thing} ${n[2]} has.`,`${d.t} × ${key} = ${d.t*key}`],[`${n[1]} will have ${word} as many.`,`${mult} × ${d.t*key} = ${need*key}`],[`Find how many ${n[1]} has now.`,`${d.r} × ${key} = ${d.r*key}`],['Find how many more are needed.',`${need*key} − ${d.r*key} = ${x*key}`]],
    slips:[{value:need*key,slip:`what ${n[1]} will have was given`,say:`That is how many ${n[1]} will have in the end. Take away what ${n[1]} has now.`},{value:d.t*key,slip:`what ${n[2]} has was given`,say:`${n[2]} keeps ${d.t*key}. Find ${mult===2?'double':'three times'} that, then take away what ${n[1]} has.`}]});
   return m.ask({ask:`How many ${thing} does ${n[0]} have left after giving some to ${n[1]}?`,answer:(d.g-x)*key,unit:thing,context:ctx,picture:graph(`${thing} that 3 children have`,shown),
    clue:`First find how many ${n[0]} gives away, then take it from what ${n[0]} had.`,start:`${n[2]} has ${d.t*key} ${thing}. ${n[1]} will have ${word} as many.`,
    steps:[[`Find how many ${n[1]} will have.`,`${mult} × ${d.t*key} = ${need*key}`],[`Find how many ${n[1]} needs from ${n[0]}.`,`${need*key} − ${d.r*key} = ${x*key}`],[`Find how many ${n[0]} had.`,`${d.g} × ${key} = ${d.g*key}`],['Take away what was given.',`${d.g*key} − ${x*key} = ${(d.g-x)*key}`]],
    slips:[{value:x*key,slip:'how many were given was found, not how many were left',say:`That is how many ${n[0]} gives. Take it away from what ${n[0]} had.`}]});
  }},

 {id:'p2-mixed2-fewest-coins-change',family:'read:p2-023',from:[48833,21170],title:'Change with the fewest coins from a limited supply',objective:'Work out the change, then give it using as few coins as possible from the coins in the till.',skillIds:['P2.S.MONEY.03','P2.S.MONEY.04'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES),thing=m.r.pick(['a box of chocolates','a notebook','a toy car','a pair of scissors','a bottle of juice']);
   const d=m.until(()=>{
    const all=[5,10,20,50,100],types=m.r.shuffle(all).slice(0,m.r.pick([3,4])).sort((a,b)=>b-a),coins=types.map(t=>[t,m.r.int(1,4)] as [number,number]),change=m.r.int(8,50)*5;
    return {coins,change};},s=>{const f=fewest(s.change,s.coins);return f<Infinity&&f>=2&&(v===0||f!==greedyAll(s.change));});
   const best=fewest(d.change,d.coins),used=combo(d.change,d.coins),price=500-d.change;
   return m.ask({ask:`How many coins does ${who} get?`,answer:best,unit:'coins',
    context:[`${who} buys ${thing} for ${money(price/100)}.`,`${who} pays with a $5 note. The cashier gives the change using the fewest coins possible.`,'The table shows the coins in the till. The cashier can use only these.'],
    picture:table('Coins in the till',['Coin','Number of coins'],d.coins.map(([c,n])=>[c===100?'$1':`${c}¢`,n])),
    clue:'Find the change first. Then try the biggest coins that are in the till, but check that there are enough of them.',start:`Change = $5 − ${money(price/100)}.`,
    steps:[['Find the change.',`$5.00 − ${money(price/100)} = ${money(d.change/100)}`],['Use big coins first, but only as many as the till has. If the rest cannot be made, try one fewer of that coin. The best way is:',used.map((c,i)=>c?`${c} × ${d.coins[i][0]}¢`:'').filter(Boolean).join(' + ')+` = ${d.change}¢`],['Count the coins.',`${best}`]],
    slips:[{value:greedyAll(d.change),slip:'coins that are not in the till were used',say:'The till does not have enough of some coins. Use only the coins in the table.'}]});
  }},

 {id:'p2-mixed2-unit-price-gap',family:'read:p2-024',from:[21163],title:'How much more does one cost than one?',objective:'Divide each pack price by the number of items to find the price of one, then find the difference.',skillIds:['P2.S.MD.02','P2.S.MONEY.02'],
  make:m=>{
   const [x,y]=m.r.pick([['file','book'],['pen','ruler'],['toy car','toy ball'],['notebook','folder'],['storybook','comic book']]);
   const d=m.until(()=>({u:m.r.int(2,12),w:m.r.int(1,10),n:m.r.int(2,6),k:m.r.int(2,6)}),s=>s.u>s.w&&s.n*s.u<=60&&s.k*s.w<=60&&s.n!==s.k);
   const dear={name:x,n:d.n,u:d.u},cheap={name:y,n:d.k,u:d.w},flip=m.variant(2)===1,A=flip?cheap:dear,B=flip?dear:cheap;
   return m.ask({ask:`How much more does 1 ${dear.name} cost than 1 ${cheap.name}?`,answer:d.u-d.w,unit:'dollars',
    context:[`${A.n} ${A.name}s cost $${A.n*A.u}.`,`${B.n} ${B.name}s cost $${B.n*B.u}.`],
    clue:'Find the cost of 1 of each by dividing. Then take the smaller from the larger.',start:`Divide $${dear.n*dear.u} by ${dear.n} to find the cost of 1 ${dear.name}.`,
    steps:[[`Find the cost of 1 ${dear.name}.`,`${dear.n*dear.u} ÷ ${dear.n} = ${dear.u}`],[`Find the cost of 1 ${cheap.name}.`,`${cheap.n*cheap.u} ÷ ${cheap.n} = ${cheap.u}`],['Find the difference.',`${dear.u} − ${cheap.u} = ${dear.u-cheap.u}`]],
    slips:[{value:Math.abs(dear.n*dear.u-cheap.n*cheap.u),slip:'the pack prices were subtracted',say:'The packs have different numbers of items. Find the price of 1 of each first.'}]});
  }},

 {id:'p2-mixed2-affordable-pairs',family:'read:p2-037',from:[32228],title:'How many pairs of items can be bought?',objective:'List the pairs of different items, add their prices, and count the pairs that cost no more than the money available.',skillIds:['P2.S.MONEY.02','P2.S.AS.01'],
  make:m=>{
   // Cheaper kinds of furniture get the lower prices.
   const ORDER=['lamp','chair','shelf','desk','table','cupboard','bed','sofa'],who=m.r.pick(NAMES),n=m.r.pick([4,5]),kinds=m.r.shuffle([...ORDER]).slice(0,n).sort((a,b)=>ORDER.indexOf(a)-ORDER.indexOf(b));
   const d=m.until(()=>({p:kinds.map(()=>m.r.int(4,38)*5),b:m.r.int(10,28)*5}),s=>{if(new Set(s.p).size<n)return false;let c=0,tot=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tot++;if(s.p[i]+s.p[j]<=s.b)c++;}return c>=2&&c<=tot-2;});
   const sorted=[...d.p].sort((a,b)=>a-b),pool=d.p.map(p=>kinds[sorted.indexOf(p)]);
   let count=0;const fits:string[]=[],all:string[]=[];
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const sum=d.p[i]+d.p[j];all.push(`${pool[i]} and ${pool[j]}: ${d.p[i]} + ${d.p[j]} = ${sum}`);if(sum<=d.b){count++;fits.push(`${pool[i]} and ${pool[j]}`);}}
   return m.ask({ask:`In how many different ways can ${who} choose 2 different items to buy?`,answer:count,unit:'ways',
    context:[`${who} has $${d.b}.`,`${who} wants to buy 2 different items and can spend no more than $${d.b} in all. The order of the two items does not matter.`],
    picture:table('Items and prices',['Item','Price'],pool.map((x,i)=>[cap(x),`$${d.p[i]}`])),
    clue:'List every pair of items once. Add the two prices of each pair and keep the pairs that cost no more than the money.',start:`Start with the ${pool[0]}. Pair it with each other item, then do the same for the next item.`,
    steps:[['Add the prices of every pair.',all.join('; ')],[`Keep the pairs that cost $${d.b} or less.`,fits.join(', ')],['Count them.',`${count}`]],
    slips:[{value:n*(n-1)/2,slip:'all the pairs were counted',say:`Some pairs cost more than $${d.b}. Count only the pairs ${who} can pay for.`}]});
  }},
];
export default define(2,PATTERNS);
