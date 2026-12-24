import {define,type Pattern} from './define';
import {figure,rect,type FigureItem} from './figure';
import {NAMES,gcd} from '../core/kit';

/** One row of circles per label, as in a school picture graph. Circles start at x = 2 and are 5 apart. */
const rowsItems=(rows:[string,number][]):FigureItem[]=>{
 const items:FigureItem[]=[];
 rows.forEach(([label,c],i)=>{const y=-i*8;items.push({k:'text',at:[-9,y],t:label});for(let j=0;j<c;j++)items.push({k:'circle',c:[2+j*5,y],r:1.8,fill:'b'});items.push({k:'line',p:[[-18,y-4],[50,y-4]],thin:true});});
 items.push({k:'line',p:[[-18,4],[50,4]],thin:true},{k:'line',p:[[-1,4],[-1,-rows.length*8+4]],thin:true});
 return items;
};
const rowsText=(rows:[string,number][])=>rows.map(([l,c])=>`${l}: ${c} ${c===1?'circle':'circles'}`).join('. ');
/** n−1 different cut points in 1…len−1, giving n unequal pieces whose sizes differ by at least 2. */
const unequalCuts=(m:{r:{int:(a:number,b:number)=>number};until:<T,>(d:()=>T,ok:(x:T)=>boolean)=>T},len:number,n:number)=>m.until(()=>{
 const set=new Set<number>();let guard=0;while(set.size<n-1&&guard++<50)set.add(m.r.int(1,len-1));
 const cuts=[...set].sort((a,b)=>a-b),sizes=cuts.map((c,i)=>c-(i?cuts[i-1]:0));sizes.push(len-cuts[cuts.length-1]);return {cuts,sizes};
},x=>x.cuts.length===n-1&&Math.max(...x.sizes)-Math.min(...x.sizes)>=2).cuts;

const PATTERNS:Pattern[]=[
 {id:'p2-equal-partition',family:'fractions:F002',from:[393],title:'Which figure is cut into equal parts?',objective:'Tell which rectangle is cut into parts that are all the same size.',skillIds:['P2.S.FRAC.01'],
  make:m=>{
   const v=m.variant(3),W=12,H=8,G=16,letters=['A','B','C','D'];
   const n=v===0?m.r.pick([3,4]):v===1?m.r.pick([2,4]):4;
   const equalAt=m.r.int(0,3);
   const seen=new Set<string>();
   const shapes:{rects:[number,number,number,number][]}[]=[];
   for(let i=0;i<4;i++){
    const eq=i===equalAt;
    const rects=m.until(()=>{
     if(v===0){const cuts=eq?Array.from({length:n-1},(_,j)=>(j+1)*W/n):unequalCuts(m,W,n),e=[0,...cuts,W];return e.slice(1).map((x,j)=>[e[j],0,x-e[j],H] as [number,number,number,number]);}
     if(v===1){const cuts=eq?Array.from({length:n-1},(_,j)=>(j+1)*H/n):unequalCuts(m,H,n),e=[0,...cuts,H];return e.slice(1).map((y,j)=>[0,e[j],W,y-e[j]] as [number,number,number,number]);}
     const a=eq?6:m.r.int(2,10),b=eq?4:m.r.int(2,6);
     return [[0,0,a,b],[a,0,W-a,b],[0,b,a,H-b],[a,b,W-a,H-b]] as [number,number,number,number][];
    },r=>{const k=JSON.stringify(r);if(seen.has(k))return false;if(v===2&&!eq){const a=r[0][2],b=r[0][3];if(a===6&&b===4)return false;if(Math.abs(a-6)+Math.abs(b-4)<2)return false;}seen.add(k);return true;});
    shapes.push({rects});
   }
   const items:FigureItem[]=[];
   shapes.forEach((s,i)=>{s.rects.forEach(([x,y,w,h],j)=>items.push({k:'poly',p:rect(i*G+x,y,w,h),fill:(['a','b','c','d'] as const)[j%4]}));items.push({k:'text',at:[i*G+W/2,-2],t:letters[i]});});
   const cutWords=v===2?'cut into 4 parts by two straight lines':`cut into ${n} parts`;
   return m.choose({ask:'Which rectangle is cut into parts that are all the same size?',answer:letters[equalAt],context:[`Four rectangles of the same size are each ${cutWords}.`],
    picture:figure(`Four rectangles, A to D, each ${cutWords}. In one of them every part has the same size.`,items),
    clue:'Equal parts have exactly the same size. Compare the parts inside each rectangle.',start:'Look at rectangle A first. Is any part bigger than another part?',
    steps:[['Compare the parts inside each rectangle. In the other three, one part is bigger than another.'],[`In rectangle ${letters[equalAt]} every part is the same size.`]],
    slips:letters.filter((_,i)=>i!==equalAt).map(l=>({value:l,slip:'a rectangle with unequal parts was chosen',say:`Look at rectangle ${l} again. One part is bigger than another.`}))},letters.filter((_,i)=>i!==equalAt));
  }},
 {id:'p2-share-second-group',family:'fractions:F010',from:[79883],title:'A fraction of a second box with the same total',objective:'Find the fraction of one colour in a second group that has the same total but a changed count.',skillIds:['P2.S.FRAC.02','P2.S.AS.01'],
  make:m=>{
   const v=m.variant(2),obj=m.r.pick(['marbles','beads','counters','buttons']),[c1,c2]=m.r.shuffle(['red','blue','green','yellow']).slice(0,2);
   const d=m.until(()=>{const total=m.r.pick([8,9,10,12]),a=m.r.int(3,total-3),x=m.r.int(2,3),a2=v===0?a+x:a-x,b2=total-a2;return {total,a,b:total-a,x,a2,b2};},
    s=>s.a2>=1&&s.b2>=1&&s.b2<s.total&&gcd(s.b2,s.total)===1);
   const w=v===0?'more':'fewer';
   return m.ask({ask:`What fraction of the ${obj} in Box B are ${c2}?`,answer:`${d.b2}/${d.total}`,
    context:[`Box A has ${d.a} ${c1} ${obj} and ${d.b} ${c2} ${obj}.`,`Box B has the same number of ${obj} as Box A. It has ${d.x} ${w} ${c1} ${obj} than Box A.`],
    clue:'First find how many ' + obj + ' each box holds. The fraction is the part over the whole.',start:`Add the two colours in Box A: ${d.a} and ${d.b}. Box B has the same total.`,
    steps:[['Find how many are in Box A. Box B has the same number.',`${d.a} + ${d.b} = ${d.total}`],[`Find the ${c1} ${obj} in Box B.`,`${d.a} ${v===0?'+':'−'} ${d.x} = ${d.a2}`],[`The rest are ${c2}.`,`${d.total} − ${d.a2} = ${d.b2}`],[`Write the ${c2} ones over the total.`,`${d.b2}/${d.total}`]],
    extra:{requireSimplified:true},
    slips:[{value:`${d.a2}/${d.total}`,slip:`the fraction of ${c1} was given`,say:`That is the fraction of ${c1}. The question asks about ${c2}.`},{value:`${d.b}/${d.total}`,slip:'Box A was used',say:`That is the fraction in Box A. Find the ${c2} in Box B.`}]});
  }},
 {id:'p2-false-picture-graph-statement',family:'data-graphs:F010',from:[32689],title:'Which statement about the picture graph is not true?',objective:'Read a picture graph with a key and find the one statement that does not match it.',skillIds:['P2.S.GRAPH.01'],
  make:m=>{
   const topics:[string,string[]][]=[['fruit',['apple','banana','orange','mango','grape','pear']],['sport',['football','swimming','tennis','running','cycling','skating']],['pet',['fish','rabbit','hamster','bird','kitten','puppy']]];
   const [topic,pool]=m.r.pick(topics),names=m.r.shuffle(pool).slice(0,4),key=m.r.pick([2,3,4,5,10]);
   const counts=m.r.shuffle([2,3,4,5,6,7,8]).slice(0,4);
   const rows:[string,number][]=names.map((n,i)=>[n,counts[i]]);
   const big=rows.reduce((a,b)=>b[1]>a[1]?b:a),small=rows.reduce((a,b)=>b[1]<a[1]?b:a);
   const falseKind=m.variant(4),other=(not:string[])=>m.r.pick(rows.filter(r=>!not.includes(r[0])));
   const pr=other([]),pq=other([pr[0]]);
   const stmts:[string,boolean][]=[];
   {const x=falseKind===0?other([big[0]]):big;stmts.push([`Most children chose ${x[0]}.`,falseKind!==0]);}
   {const x=falseKind===1?other([small[0]]):small;stmts.push([`Fewest children chose ${x[0]}.`,falseKind!==1]);}
   {const n=falseKind===2?(pr[1]>2&&m.r.int(0,1)?pr[1]-1:pr[1]+1):pr[1];stmts.push([`${n*key} children chose ${pr[0]}.`,falseKind!==2]);}
   {const d=Math.abs(pr[1]-pq[1]),hi=pr[1]>pq[1]?pr:pq,lo=hi===pr?pq:pr,dd=falseKind===3?d+1:d;stmts.push([`${dd*key} more children chose ${hi[0]} than ${lo[0]}.`,falseKind!==3]);}
   const wrongText=stmts.find(s=>!s[1])![0];
   return m.choose({ask:'Which statement is not true?',answer:wrongText,context:[`The picture graph shows which ${topic} some children like best. Each circle stands for ${key} children.`],
    picture:figure(`A picture graph of favourite ${topic}. ${rowsText(rows)}.`,rowsItems(rows),`Each circle stands for ${key} children.`),
    clue:'Change the circles in each row into a number of children with the key. Then test every statement.',start:`Each circle is ${key} children. Count the circles in each row and multiply by ${key}.`,
    steps:[['Find the number of children in each row.',rows.map(([l,c])=>`${l} ${c} × ${key} = ${c*key}`).join(', ')],['Check each statement against these numbers.'],[`The statement that is not true: ${wrongText}`]],
    slips:[]},stmts.filter(s=>s[1]).map(s=>s[0]));
  }},
 {id:'p2-picture-graph-cost',family:'data-graphs:F012',from:[59758],title:'The cost of what a picture graph shows',objective:'Use a key to find how many things a row shows, then find what they cost.',skillIds:['P2.S.GRAPH.01','P2.S.MD.01'],
  make:m=>{
   const v=m.variant(2),key=m.r.pick([2,3,4,5]),[thing,single,prices]=m.r.pick<[string,string,number[]]>([['toy cars','toy car',[2,3,4,5]],['stickers','sticker',[2,3]],['pencils','pencil',[2,3]],['balloons','balloon',[2,3]],['cards','card',[2,3,4,5]]]),price=m.r.pick(prices);
   const names=m.r.shuffle(NAMES).slice(0,3),counts=m.r.shuffle([2,3,4,5,6,7]).slice(0,3),rows:[string,number][]=names.map((n,i)=>[n,counts[i]]);
   const [a,b]=rows,hi=a[1]>b[1]?a:b,lo=hi===a?b:a;
   const fixedAsk=v===0?`How much did ${a[0]} pay in all?`:`How much more did ${hi[0]} pay than ${lo[0]}?`;
   const answer=v===0?a[1]*key*price:(hi[1]-lo[1])*key*price;
   const steps:[string,string?][]=v===0?[[`Find how many ${thing} ${a[0]} has.`,`${a[1]} × ${key} = ${a[1]*key}`],['Multiply by the cost of one.',`${a[1]*key} × $${price} = $${answer}`]]:
    [[`Find how many more circles ${hi[0]} has.`,`${hi[1]} − ${lo[1]} = ${hi[1]-lo[1]}`],[`Change the circles into ${thing}.`,`${hi[1]-lo[1]} × ${key} = ${(hi[1]-lo[1])*key}`],['Multiply by the cost of one.',`${(hi[1]-lo[1])*key} × $${price} = $${answer}`]];
   return m.ask({ask:fixedAsk,answer,unit:'dollars',context:[`The picture graph shows the number of ${thing} three children bought. Each circle stands for ${key} ${thing}. Each ${single} costs $${price}.`],
    picture:figure(`A picture graph of ${thing} bought. ${rowsText(rows)}.`,rowsItems(rows),`Each circle stands for ${key} ${thing}.`),
    clue:'Use the key to find how many things there are. Then multiply by the cost of one.',start:v===0?`Count ${a[0]}'s circles and multiply by ${key}.`:`Find how many more circles ${hi[0]} has than ${lo[0]}.`,steps,
    slips:[{value:(v===0?a[1]:hi[1]-lo[1])*price,slip:'the circles were not changed using the key',say:`Each circle stands for ${key} ${thing}, not 1.`},{value:(v===0?a[1]:hi[1]-lo[1])*key,slip:'the cost of one was forgotten',say:`That is the number of ${thing}. Now find the cost.`}]});
  }},
 {id:'p2-fraction-to-make-whole',family:'new:fraction-to-whole',from:[19615],title:'What fraction must be added to make one whole?',objective:'Find the fraction that completes a shape to one whole.',skillIds:['P2.S.FRAC.05'],
  make:m=>{
   const v=m.variant(2),n=m.r.pick([4,5,6,8,10,12]),k=m.until(()=>m.r.int(1,n-1),k=>gcd(n-k,n)===1&&k<n);
   const items:FigureItem[]=[];
   if(v===0)for(let i=0;i<n;i++)items.push({k:'poly',p:rect(i*3,0,3,4),fill:i<k?'shade':'none'});
   else for(let i=0;i<n;i++)items.push({k:'sector',c:[0,0],r:5,from:i*360/n,to:(i+1)*360/n,fill:i<k?'shade':'none'});
   const what=v===0?'strip':'circle';
   return m.ask({ask:'What fraction must be shaded as well to make the whole figure shaded?',answer:`${n-k}/${n}`,context:[`The ${what} is cut into ${n} equal parts. ${k} ${k===1?'part is':'parts are'} shaded.`],
    picture:figure(`A ${what} cut into ${n} equal parts, ${k} shaded.`,items),extra:{requireSimplified:true},
    clue:'A whole is all the equal parts. Count the parts that are not shaded yet.',start:`The whole has ${n} parts. ${k} are shaded.`,
    steps:[['Find the parts that are not shaded.',`${n} − ${k} = ${n-k}`],['Write them over the number of equal parts.',`${n-k}/${n}`]],
    slips:[{value:`${k}/${n}`,slip:'the shaded fraction was given',say:'That is the part already shaded. Find the part that is left.'}]});
  }},
 {id:'p2-two-numbers-make-total',family:'new:two-numbers-total',from:[19328],title:'Which two numbers add up to the total?',objective:'Find the two numbers in a list that add up to a given total.',skillIds:['P2.S.AS.01'],
  make:m=>{
   const d=m.until(()=>{
    const T=m.r.pick([400,500,600,700,800,900,1000]),a=m.r.int(110,T-110),b=T-a,c=b+m.r.pick([-30,-20,-10,10,20,30]),e=m.r.int(101,T-101);
    return {T,a,b,list:[a,b,c,e]};},
    s=>{const L=s.list;if(new Set(L).size<4||L.some(x=>x<101||x>=s.T))return false;let hit=0;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(L[i]+L[j]===s.T)hit++;return hit===1;});
   const L=d.list,pairs:string[]=[];
   for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)pairs.push(`${Math.min(L[i],L[j])} and ${Math.max(L[i],L[j])}`);
   const right=`${Math.min(d.a,d.b)} and ${Math.max(d.a,d.b)}`;
   return m.choose({ask:`Which two of the numbers add up to ${d.T}?`,answer:right,context:[`Here are four numbers: ${m.r.shuffle(L).join(', ')}.`],
    clue:'Look at the ones first. Two numbers that make a total of hundreds have ones that add up to 0 or 10.',start:`Try the largest number and find what must be added to it to make ${d.T}.`,
    steps:[[`Test the pairs. ${d.a} and ${d.b} give the total.`,`${d.a} + ${d.b} = ${d.T}`],[`The other pairs do not make ${d.T}.`]],slips:[]},pairs.filter(p=>p!==right),4);
  }},
 {id:'p2-division-sentence-picture',family:'new:division-sentence',from:[63102],title:'Which division sentence matches the picture?',objective:'Choose the division sentence that matches equal groups in a picture.',skillIds:['P2.S.MD.03'],
  make:m=>{
   const v=m.variant(2),n=m.r.pick([2,3,4,5]),k=m.r.pick([2,3,4,5]),T=n*k,thing=m.r.pick(['stars','apples','coins','shells']);
   const items:FigureItem[]=[];
   for(let b=0;b<n;b++){const x0=b*(3*k+3);items.push({k:'poly',p:rect(x0,0,3*k+1,4)});for(let j=0;j<k;j++)items.push({k:'dot',at:[x0+1.5+j*3,2]});}
   const ask=v===0?'Which division sentence shows how many are in each box?':'Which division sentence shows how many boxes are needed?';
   const answer=v===0?`${T} ÷ ${n} = ${k}`:`${T} ÷ ${k} = ${n}`;
   const wrong=v===0?[`${T} − ${n} = ${T-n}`,`${k} ÷ ${T} = ${n}`,`${T} + ${n} = ${T+n}`]:[`${T} − ${k} = ${T-k}`,`${n} ÷ ${T} = ${k}`,`${T} + ${k} = ${T+k}`];
   return m.choose({ask,answer,context:[v===0?`${T} ${thing} are shared equally among ${n} boxes.`:`There are ${T} ${thing}. They are put into boxes with ${k} in each box.`],
    picture:figure(v===0?`${n} boxes. The ${thing} are shared equally among them.`:`Boxes with ${k} ${thing} in each box.`,items),
    clue:'Sharing or grouping equally is division. Write the total first, then the number you divide by.',start:v===0?`The total is ${T}. You divide it among ${n} boxes.`:`The total is ${T}. Each box holds ${k}.`,
    steps:[[`Count everything: ${n} boxes with ${k} in each.`,`${n} × ${k} = ${T}`],['Write the division sentence with the total first.',answer]],slips:[]},wrong);
  }},
 {id:'p2-items-for-a-price',family:'new:items-for-a-price',from:[8029],title:'Things sold so many for a price',objective:'Use a selling rate such as 4 for $2 to find a number of things or a cost.',skillIds:['P2.S.MD.01','P2.S.MONEY.04'],
  make:m=>{
   const v=m.variant(2),[things,name]=[m.r.pick(['sweets','marbles','stickers','erasers','pencils']),m.r.pick(NAMES)],price=m.r.pick([1,1,2]),k=price===1?m.r.pick([2,3,4,5,10]):m.r.pick([3,4,5]),j=m.r.int(2,6);
   const spend=price*j,bought=k*j;
   const ctx=`${things[0].toUpperCase()+things.slice(1)} are sold ${k} for $${price}.`;
   if(v===0)return m.ask({ask:`${name} has $${spend} to spend on ${things}. How many ${things} can ${name} buy?`,answer:bought,unit:things,context:[ctx],
    clue:'Find how many groups of the price are in the money. Each group buys the same number of things.',start:`Each $${price} buys ${k} ${things}. How many $${price} are in $${spend}?`,
    steps:[[`Find how many times $${price} goes into $${spend}.`,`${spend} ÷ ${price} = ${j}`],[`Each time buys ${k} ${things}.`,`${j} × ${k} = ${bought}`]],
    slips:[{value:j,slip:'the number of groups was given',say:`That is how many times you can pay $${price}. Each time buys ${k} ${things}.`}]});
   return m.ask({ask:`How much does ${name} pay for ${bought} ${things}?`,answer:price*j,unit:'dollars',context:[ctx],
    clue:'Find how many groups there are in all the things. Each group costs the same.',start:`Each group has ${k} ${things}. How many groups are in ${bought}?`,
    steps:[[`Find the number of groups.`,`${bought} ÷ ${k} = ${j}`],['Each group costs the same.',`${j} × $${price} = $${price*j}`]],
    slips:[{value:j,slip:'the number of groups was given',say:`That is the number of groups. Each group costs $${price}.`}]});
  }},
 {id:'p2-find-the-key',family:'new:find-the-key',from:[82090,46700],title:'Find what each circle stands for',objective:'Use a known total for one row to find what each symbol stands for.',skillIds:['P2.S.GRAPH.01','P2.S.MD.02'],
  make:m=>{
   const v=m.variant(2),key=m.r.pick([2,3,4,5,10]),labels=m.r.shuffle(['roses','tulips','lilies','daisies','orchids','carnations']).slice(0,3),counts=m.r.shuffle([2,3,4,5,6,7,8]).slice(0,3);
   const rows:[string,number][]=labels.map((l,i)=>[l,counts[i]]);
   const total=rows[0][1]*key,pic=figure(`A picture graph of flowers in a shop. ${rowsText(rows)}.`,rowsItems(rows));
   const ctx=[`The picture graph shows the flowers in a shop. Every circle stands for the same number of flowers.`,`There are ${total} ${rows[0][0]}.`];
   if(v===0)return m.ask({ask:'How many flowers does each circle stand for?',answer:key,context:ctx,picture:pic,clue:'The row with a known total shares that total equally among its circles.',start:`Count the circles in the ${rows[0][0]} row: ${rows[0][1]}.`,
    steps:[[`Count the circles in the ${rows[0][0]} row.`,`${rows[0][1]} circles`],[`${total} flowers are shown by ${rows[0][1]} circles.`,`${total} ÷ ${rows[0][1]} = ${key}`]],slips:[{value:rows[0][1],slip:'the number of circles was given',say:'That is how many circles there are. Share the total among them.'}]});
   return m.ask({ask:`How many ${rows[1][0]} are there?`,answer:rows[1][1]*key,context:ctx,picture:pic,clue:'First find what one circle stands for. Then use it on the other row.',start:`Share ${total} among the ${rows[0][1]} circles in the ${rows[0][0]} row.`,
    steps:[['Find what one circle stands for.',`${total} ÷ ${rows[0][1]} = ${key}`],[`Count the circles for ${rows[1][0]}: ${rows[1][1]}.`,`${rows[1][1]} × ${key} = ${rows[1][1]*key}`]],slips:[{value:rows[1][1],slip:'the circles were counted but not changed',say:`One circle stands for ${key} flowers, not 1.`}]});
  }},
];
export default define(2,PATTERNS);
