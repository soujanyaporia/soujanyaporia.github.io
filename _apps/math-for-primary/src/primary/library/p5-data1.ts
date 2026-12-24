import {define,type Pattern} from './define';
import {table} from './figure';
import {NAMES,fraction,money,num,plain,time} from '../core/kit';

/** Primary 5 tables and graphs: types seen only once or twice in the papers. */
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun'],DAYS=['Mon','Tue','Wed','Thu','Fri'];
const FULL:Record<string,string>={Jan:'January',Feb:'February',Mar:'March',Apr:'April',May:'May',Jun:'June',Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday'};
const TFN=['True','False','Not possible to tell'];
const bars=(labels:string[],values:number[],scale:number,line=false)=>({type:'bars' as const,labels,values,scale,...(line?{line:true}:{})});
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const listed=(a:string[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
const maxOf=(a:number[])=>Math.max(...a);

const FRAC_WORDS:[number,number,string][]=[[1,2,'half'],[2,3,'two-thirds'],[3,4,'three-quarters'],[3,5,'three-fifths']];

const PATTERNS:Pattern[]=[
 {id:'p5-d1-threshold-minutes',family:'data-graphs:F008',from:[11078,11736],title:'Minutes a line graph stays above or below a value',objective:'Find the times when a line graph is at or below, or at or above, a given value and add up the minutes.',skillIds:['P4.S.GRAPH.02'],
  make:m=>{
   const above=m.variant(2)===1,step=m.r.pick([5,10]),n=7,T=m.r.int(3,6)*10,thing=m.r.pick(['the water in a tank','the soup in a pot','the oil in a pan']),start=m.r.int(8,18)*60;
   const st=m.until(()=>Array.from({length:n},()=>m.r.int(0,1)===1),s=>{
    if(s.every(x=>x)||!s.some(x=>x))return false;
    let run=0;for(let i=0;i<=n;i++){if(i<n&&s[i])run++;else{if(run===1)return false;run=0;}}return true;});
   const vals=st.map((inn,i)=>{
    const edge=[st[i-1],st[i+1]].some(x=>x!==undefined&&x!==inn);
    if(inn)return edge?T:above?m.r.int(T/10+1,9)*10:m.r.int(1,T/10-1)*10;
    return above?m.r.int(1,T/10-1)*10:m.r.int(T/10+1,9)*10;});
   const labels=vals.map((_,i)=>time(start+i*step,true)),pairs=st.slice(0,-1).filter((x,i)=>x&&st[i+1]).length,pts=st.filter(Boolean).length;
   const touching=st.slice(0,-1).filter((x,i)=>x||st[i+1]).length,word=above?'above':'below';
   return m.ask({ask:`For how many minutes was the temperature of ${thing} ${T}°C and ${word}?`,answer:pairs*step,unit:'minutes',
    context:[`The line graph shows the temperature of ${thing} from ${labels[0]} to ${labels[n-1]}. The temperature was measured every ${step} minutes.`],picture:bars(labels,vals,10,true),
    clue:`Find the parts of the line that stay ${word} ${T}°C or on it. Add up the minutes in those gaps between readings.`,start:`Each gap between two readings is ${step} minutes. Find the gaps where both ends of the line are ${above?'at or above':'at or below'} ${T}°C.`,
    steps:[[`Mark ${T}°C on the side of the graph. Look for the gaps where the line is ${above?'at or above':'at or below'} it at both ends.`,`${pairs} gap${pairs===1?'':'s'}`],['Each gap is the same number of minutes.',`${pairs} × ${step} = ${pairs*step} minutes`]],
    slips:[{value:pts*step,slip:'counted the readings, not the gaps',say:`Time passes in the gaps between readings. ${pts} reading${pts===1?'':'s'} in a row make ${pts-1<1?0:pairs} gap${pairs===1?'':'s'}. Count the gaps instead.`},{value:touching*step,slip:'counted a gap that leaves the range',say:`A gap that goes from ${T}°C to the other side is not ${word} ${T}°C for the whole ${step} minutes. Leave it out.`}]});
  }},
 {id:'p5-d1-claims-covered-bars',family:'data-graphs:F011',from:[18293],title:'True, false or not possible to tell with covered bars',objective:'Use the visible bars and the total to decide whether a statement must be true, must be false or cannot be known.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const target=TFN[m.variant(3)],P=m.r.pick(NAMES.filter(n=>n!=="Jun")),s=10;
   type Out={ask:string;context:string[];vals:number[];hid:number[];T:number;R:number;kind:number;truth:string;reason:string;vis:number};
   const o=m.until(():Out|null=>{
    const hid=m.r.shuffle([0,1,2,3,4,5]).slice(0,2).sort((a,b)=>a-b),vals=MONTHS.map(()=>m.r.int(2,8)*s),R=m.r.int(31,110);
    const seen=sum(vals.filter((_,i)=>!hid.includes(i))),T=seen+R,vis=m.r.pick([0,1,2,3,4,5].filter(i=>!hid.includes(i)));
    const comps=Array.from({length:R-1},(_,i)=>{const c=vals.slice();c[hid[0]]=i+1;c[hid[1]]=R-i-1;return c;});
    const h0=FULL[MONTHS[hid[0]]],h1=FULL[MONTHS[hid[1]]],V=FULL[MONTHS[vis]],kind=m.r.int(0,4),X=R+m.r.pick([0,0,10,-10,20]);
    let text='',pred:(c:number[])=>boolean;
    if(kind===0){text=`${P} saved the most money in ${V}.`;pred=c=>c.every((x,i)=>i===vis||x<c[vis]);}
    else if(kind===1){text=`${P} saved $${X} in ${h0} and ${h1} together.`;pred=c=>c[hid[0]]+c[hid[1]]===X;}
    else if(kind===2){text=`${P} saved more money in ${h0} than in ${h1}.`;pred=c=>c[hid[0]]>c[hid[1]];}
    else if(kind===3){text=`${P} saved the same amount of money in ${h0} and ${h1}.`;pred=c=>c[hid[0]]===c[hid[1]];}
    else{text=`${P} saved more money in ${h0} than in ${V}.`;pred=c=>c[hid[0]]>c[vis];}
    const yes=comps.filter(pred),truth=yes.length===comps.length?'True':yes.length===0?'False':'Not possible to tell';
    if(truth!==target)return null;
    const ex=(good:boolean)=>{const c=comps.find(x=>pred(x)===good)!;return `$${c[hid[0]]} and $${c[hid[1]]}`;};
    let reason:string;
    if(truth==='Not possible to tell')reason=`Covered amounts of ${ex(true)} make it true, but ${ex(false)} make it false. So we cannot tell.`;
    else if(kind===1)reason=truth==='True'?`The two covered months together are $${R}, so the statement is true.`:`The two covered months together are $${R}, not $${X}.`;
    else if(kind===3)reason=`$${R} is an odd number, so it cannot be split into two equal whole numbers of dollars.`;
    else if(kind===0)reason=truth==='True'?`A covered month can be at most $${R-1}, which is less than $${vals[vis]}.`:`Another visible month has more than $${vals[vis]}.`;
    else reason=`A covered month can be at most $${R-1}, which is not more than $${vals[vis]}.`;
    const shown=vals.map((x,i)=>hid.includes(i)?0:x);
    return {ask:`Is this statement true, false or not possible to tell? “${text}”`,context:[`The bar graph shows the money ${P} saved each month from January to June. The bars for ${h0} and ${h1} are covered.`,`${P} saved $${T} altogether in the six months. Each month, ${P} saved a whole number of dollars and at least $1.`],vals:shown,hid,T,R,kind,truth,reason,vis};
   },x=>x!==null)!;
   const seenVals=o.vals.filter((_,i)=>!o.hid.includes(i));
   return m.choose({ask:o.ask,answer:o.truth,context:o.context,picture:bars(MONTHS,o.vals,10),
    clue:'First work out how much the covered months add up to. Then think about every way that amount could be split.',start:`Add the visible bars. Take that away from $${o.T}.`,
    steps:[['Find what the two covered months add up to.',`${o.T} − (${seenVals.join(' + ')}) = ${o.R}`],['Decide if the statement is always true, always false, or can go either way.',o.reason],['The answer is',o.truth]],
    slips:TFN.filter(t=>t!==o.truth).map(t=>({value:t,slip:'checked only one way to split the covered amount',say:'The covered amounts can be split in many ways. Check whether the statement holds for all of them, or none of them.'}))},TFN.filter(t=>t!==o.truth));
  }},
 {id:'p5-d1-missing-category-count',family:'data-graphs:F019',from:[107694],title:'A category that is not drawn, from the total',objective:'Use the total of a graph to find the count that is not drawn, then answer questions that need it.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3),s=m.r.pick([5,10,20]);
   const th=m.r.pick([{scene:'an ice-cream stall sold',what:'cones',cats:['Mango','Vanilla','Chocolate','Strawberry','Mint']},{scene:'a library lent out',what:'books',cats:['Story','Science','History','Comic','Poetry']},{scene:'a cinema sold',what:'tickets',cats:['Action','Comedy','Cartoon','Drama','Mystery']}]);
   return m.until(()=>{
    const names=m.r.shuffle(th.cats).slice(0,4),c=names.map(()=>m.r.int(2,9)*s),hid=m.r.int(0,3),T=sum(c),other=m.r.pick([0,1,2,3].filter(i=>i!==hid));
    const shown=c.map((x,i)=>i===hid?0:x),vis=names.filter((_,i)=>i!==hid);
    const context=[`The bar graph shows the number of ${th.what} that ${th.scene} on Saturday, by kind.`,`The bar for ${names[hid]} was not drawn. ${num(T)} ${th.what} were sold altogether.`];
    const base={context,picture:bars(names,shown,s)};
    const first:[string,string]=['Add the bars that are drawn.',`${vis.length?c.filter((_,i)=>i!==hid).join(' + '):''} = ${num(T-c[hid])}`];
    const find:[string,string]=[`Take that away from the total to find ${names[hid]}.`,`${num(T)} − ${num(T-c[hid])} = ${num(c[hid])}`];
    if(v===0)return m.ask({ask:`How many ${names[hid]} ${th.what} were sold?`,answer:c[hid],...base,
     clue:'The drawn bars and the missing bar make up the total.',start:`Add up the ${vis.length} drawn bars first.`,steps:[first,find],
     slips:[{value:T,slip:'gave the total',say:'That is the total of all kinds. Take away the bars that are drawn.'},{value:T-c[hid]+0,slip:'gave the sum of the drawn bars',say:'That is only the bars that are drawn. Take it away from the total.'}]});
    if(v===1){
     const a=hid,b=other,part=c[a]+c[b],f=fraction(part,T);
     if(!f.includes('/'))return null;
     return m.ask({ask:`What fraction of all the ${th.what} sold were ${names[a]} and ${names[b]}? Give your answer in the simplest form.`,answer:f,...base,extra:{requireSimplified:true},
      clue:'Find the missing bar first. Then write the two kinds over the total and simplify.',start:`Add the drawn bars and take the sum away from ${num(T)}.`,
      steps:[first,find,[`Add the two kinds and write the sum over the total.`,`(${num(c[a])} + ${num(c[b])}) ÷ ${num(T)} = ${num(part)}/${num(T)}`],['Simplify.',`${num(part)}/${num(T)} = ${f}`]],
      slips:[{value:fraction(c[b],T),slip:'used only one of the two kinds',say:`The question has two kinds: ${names[a]} and ${names[b]}. Add them before writing the fraction.`}]});
    }
    const d=Math.abs(c[hid]-c[other]);if(d===0)return null;
    return m.ask({ask:`How many ${c[hid]>c[other]?'more':'fewer'} ${names[hid]} ${th.what} than ${names[other]} ${th.what} were sold?`,answer:d,...base,
     clue:'Find the missing bar first. Then compare it with the other bar.',start:`Add the drawn bars and take the sum away from ${num(T)}.`,
     steps:[first,find,['Compare the two kinds.',`${num(Math.max(c[hid],c[other]))} − ${num(Math.min(c[hid],c[other]))} = ${num(d)}`]],
     slips:[{value:T-c[hid]-c[other],slip:'worked out something else',say:'Find the missing bar, then subtract the smaller kind from the bigger kind.'}]});
   },x=>x!==null)!;
  }},
 {id:'p5-d1-questions-wrong-from-score',family:'data-graphs:F018',from:[57500],title:'Wrong answers from a graphed score',objective:'Find the difference between the best and worst scores, then use a full score to find how many questions were answered wrongly.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const who=m.r.pick(NAMES),subj=m.r.pick(['English','Science','Mother Tongue']);
   return m.until(()=>{
    const q=m.r.pick([2,5]),F=m.r.pick([40,50,60]),k=m.r.int(0,3),vals=[0,1,2,3].map(()=>m.r.int(4,12)*5);
    const wrong=(F-vals[k])/q;
    if(F-vals[k]<=0||!Number.isInteger(wrong)||wrong<2||wrong>14||vals.some(x=>x>F)||new Set([maxOf(vals),Math.min(...vals)]).size<2)return null;
    if(vals.filter(x=>x===maxOf(vals)).length>1||vals.filter(x=>x===Math.min(...vals)).length>1)return null;
    const hi=maxOf(vals),lo=Math.min(...vals),term=`Term ${k+1}`;
    return m.pair({ask:'Answer (a) and (b).',context:[`The bar graph shows the scores ${who} got in four ${subj} tests in a year.`,`The full score for the ${term} test was ${F} marks. Each question in that test was worth ${q} marks.`],picture:bars(['Term 1','Term 2','Term 3','Term 4'],vals,5),
     clue:'For (a), subtract the lowest score from the highest. For (b), find the marks that were lost, then divide by the marks for each question.',start:`The ${term} score is ${vals[k]} out of ${F}. How many marks were lost?`,
     steps:[['(a) Read the highest and the lowest scores and subtract.',`${hi} − ${lo} = ${hi-lo}`],['(b) Find the marks that were lost.',`${F} − ${vals[k]} = ${F-vals[k]}`],['Divide by the marks for each question.',`${F-vals[k]} ÷ ${q} = ${wrong}`]],
     slips:[{value:JSON.stringify([String(hi-lo),String(F-vals[k])]),slip:'gave the marks lost for part (b)',say:'Part (b) asks for questions, not marks. Divide the marks lost by the marks for each question.'},{value:JSON.stringify([String(hi-lo),String(vals[k]/q)]),slip:'counted the questions answered correctly',say:'That is the number of questions answered correctly. Find the ones answered wrongly.'}]},
     [hi-lo,wrong],['(a) Difference in marks','(b) Questions answered wrongly']);
   },x=>x!==null)!;
  }},
 {id:'p5-d1-value-in-ranges',family:'data-graphs:F007',from:[11062],title:'Which ranges include a value',objective:'Compare a value with the lowest and highest numbers in each row of a table to see which rows it fits.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(2),th=m.r.pick([{head:['Town','Lowest temperature (°C)','Highest temperature (°C)'],names:['Ayer','Bukit','Changi','Dover','Eden','Farrer'],lo:[18,26],w:[4,9],what:'A temperature of',u:'°C',scene:'The table shows the lowest and the highest temperature in each town on one day.',noun:'towns',item:'town'},{head:['Plant','Shortest height (cm)','Tallest height (cm)'],names:['Fern','Orchid','Bamboo','Palm','Aloe','Basil'],lo:[20,60],w:[10,40],what:'A height of',u:' cm',scene:'The table shows how short and how tall each kind of plant grows.',noun:'kinds of plant',item:'kind of plant'}]);
   return m.until(()=>{
    const names=m.r.shuffle(th.names).slice(0,5),rows=names.map(()=>{const a=m.r.int(th.lo[0],th.lo[1]);return [a,a+m.r.int(th.w[0],th.w[1])];});
    const x=m.r.int(th.lo[0],th.lo[1]+th.w[1]),inside=rows.map(r=>x>r[0]&&x<r[1]);
    const c=inside.filter(Boolean).length;
    if(v===0?c!==1:(c<2||c>3)||rows.some(r=>r[0]===x||r[1]===x))return null;
    if(rows.some(r=>r[0]===x||r[1]===x))return null;
    const pic=table('The lowest and highest value for each row',th.head,names.map((n,i)=>[n,rows[i][0],rows[i][1]]));
    const fit=names.filter((_,i)=>inside[i]),steps:[string,string][]=names.map((n,i)=>[`${n}: is ${x} between ${rows[i][0]} and ${rows[i][1]}?`,inside[i]?'yes':'no']);
    const ctx=[th.scene,`${th.what} ${x}${th.u} was measured in one of the ${th.noun}. It was between the lowest and the highest value for that row.`];
    const slip=(val:number|string)=>({value:val,slip:'counted rows by only one of the two limits',say:'Check both numbers in each row. The value must be above the lowest and below the highest.'});
    if(v===0)return m.choose({ask:`Which ${th.item} could it be?`,answer:fit[0],context:ctx,picture:pic,
     clue:'A row fits if the value is more than the lowest and less than the highest.',start:`Look at each row. Is ${x} above the first number and below the second?`,
     steps:[...steps,['Only one row fits.',fit[0]]],slips:names.filter(n=>n!==fit[0]).slice(0,2).map(n=>slip(n))},names.filter(n=>n!==fit[0]));
    return m.ask({ask:`In how many of the ${th.noun} could it have been measured?`,answer:c,context:ctx,picture:pic,
     clue:'A row fits if the value is more than the lowest and less than the highest.',start:`Look at each row. Is ${x} above the first number and below the second?`,
     steps:[...steps,['Count the rows that say yes.',`${c}`]],slips:[slip(rows.filter(r=>x>r[0]).length),slip(rows.filter(r=>x<r[1]).length)]});
   },q=>q!==null)!;
  }},
 {id:'p5-d1-money-from-fraction-count',family:'data-graphs:F009',from:[11088],title:'Total money when one count is a fraction of all',objective:'Use a fraction of the total to find a missing count from a table, then find the total value of coins or notes.',skillIds:['P4.S.GRAPH.01','P5.S.FRAC.05'],
  make:m=>{
   const notes=m.variant(2)===1,kinds=notes?[2,5,10]:[0.2,0.5,1],name=(d:number)=>notes?`$${d} notes`:d===1?'one-dollar coins':`${Math.round(d*100)}-cent coins`;
   const [fa,fb,fc]=kinds.map(name),who=m.r.pick(NAMES);
   return m.until(()=>{
    const k=m.r.pick([3,4,5]),c=m.r.int(2,10),ab=c*(k-1),a=m.r.int(2,ab-2),b=ab-a;
    if(a===b||ab>40)return null;
    const total=a*kinds[0]+b*kinds[1]+c*kinds[2],fw=['','','one-third','one-quarter','one-fifth'][k-1];
    return m.ask({ask:`How much money does ${who} have altogether?`,answer:total,unit:'dollars',
     context:[`${who} has some ${notes?'notes':'coins'} in a box. The table shows how many of two kinds there are.`,`The rest are ${fc}. They make ${fw} of all the ${notes?'notes':'coins'} in the box.`],
     picture:table(`Number of each kind of ${notes?'note':'coin'}`,['Kind',`Number of ${notes?'notes':'coins'}`],[[fa.replace(/^\$/,'$'),a],[fb,b],[fc,'?']]),
     clue:`The two known kinds are the other ${k-1} parts out of ${k}. Use that to find the missing number.`,start:`Add the two known numbers. They make ${k-1} out of ${k} equal parts of all the ${notes?'notes':'coins'}.`,
     steps:[['Add the two known numbers.',`${a} + ${b} = ${ab}`],[`They are ${k-1} parts out of ${k}. Find one part.`,`${ab} ÷ ${k-1} = ${c}`],[`Find the value of each kind.`,`${a} × ${money(kinds[0])} = ${money(a*kinds[0])}; ${b} × ${money(kinds[1])} = ${money(b*kinds[1])}; ${c} × ${money(kinds[2])} = ${money(c*kinds[2])}`],['Add the three values.',`${money(a*kinds[0])} + ${money(b*kinds[1])} + ${money(c*kinds[2])} = ${money(total)}`]],
     slips:[{value:a*kinds[0]+b*kinds[1]+(ab/k)*kinds[2],slip:'took the missing number as one part of the two known kinds',say:`The two known kinds make ${k-1} parts, so one part is ${ab} ÷ ${k-1}.`},{value:a*kinds[0]+b*kinds[1],slip:'left out the missing kind',say:`Remember the ${fc}. Find how many there are and add their value.`}]});
   },x=>x!==null)!;
  }},
 {id:'p5-d1-bars-from-fraction-and-average',family:'data-graphs:F017',from:[73555,49317],title:'Covered bars from a fraction and an average',objective:'Use a fraction or a times-as-many fact to find one covered bar, then use the average to find another.',skillIds:['P4.S.GRAPH.01','P5.S.FRAC.05'],
  make:m=>{
   const v=m.variant(2),thing=m.r.pick(['cupcakes','buns','tarts']),shop=m.r.pick(['bakery','cafe']);
   return m.until(()=>{
    const [p,q,w]=m.r.pick(FRAC_WORDS),k=m.r.pick([2,3]),t=m.r.int(1,2);
    const wed=v===0?p*t*10:m.r.int(2,5)*10,tue=v===0?q*t*10:wed*k;
    const mon=m.r.int(2,9)*10,thu=m.r.int(2,9)*10,A=m.r.int(4,9)*10-m.r.int(0,1)*5,fri=5*A-mon-tue-wed-thu;
    if(tue>100||fri<10||fri>110||tue+wed>200)return null;
    const fact=v===0?`The ${shop} sold ${w} as many ${thing} on Wednesday as on Tuesday.`:`The ${shop} sold ${k===2?'twice':'three times'} as many ${thing} on Tuesday as on Wednesday.`;
    return m.pair({ask:'Find (a) and (b).',context:[`The bar graph shows the number of ${thing} a ${shop} sold from Monday to Friday. The bars for Tuesday and Friday are covered.`,fact,`The average number sold in the 5 days was ${A}.`],picture:bars(DAYS,[mon,0,wed,thu,0],10),
     clue:'For (a), use the Wednesday bar and the sentence about Tuesday. For (b), the 5 days add up to the average times 5.',start:`Read the Wednesday bar: ${wed}. Then work out Tuesday.`,
     steps:[['(a) Work out Tuesday from Wednesday.',v===0?`${wed} ÷ ${p} × ${q} = ${tue}`:`${wed} × ${k} = ${tue}`],['(b) Find the total for 5 days.',`${A} × 5 = ${A*5}`],['Add Monday, Tuesday, Wednesday and Thursday.',`${mon} + ${tue} + ${wed} + ${thu} = ${mon+tue+wed+thu}`],['Take that away from the total.',`${A*5} − ${mon+tue+wed+thu} = ${fri}`]],
     slips:[{value:JSON.stringify([String(tue),String(A)]),slip:'gave the average as Friday',say:'The average is not the number on Friday. Multiply it by 5 to get the total, then take away the other days.'}]},[tue,fri],['(a) Tuesday','(b) Friday']);
   },x=>x!==null)!;
  }},
 {id:'p5-d1-decimal-from-place-units',family:'new:decimal-from-place-units',from:[107363],title:'Write a decimal from place-value units',objective:'Turn a number of hundreds, tens, ones, tenths, hundredths or thousandths into one decimal, including counts bigger than 9.',skillIds:['P5.S.DEC.01'],
  make:m=>{
   const all=[{one:'hundred',many:'hundreds',v:100000},{one:'ten',many:'tens',v:10000},{one:'one',many:'ones',v:1000},{one:'tenth',many:'tenths',v:100},{one:'hundredth',many:'hundredths',v:10},{one:'thousandth',many:'thousandths',v:1}];
   return m.until(()=>{
    const n=m.r.int(3,4),start=m.r.int(0,all.length-n),use=all.slice(start,start+n).filter((_,i)=>i===0||i===n-1||m.r.int(0,2)>0);
    if(use.length<3)return null;
    const big=m.r.int(0,use.length-1),counts=use.map((_,i)=>i===big?m.r.int(11,60):m.r.int(1,9)),total=use.reduce((s,u,i)=>s+u.v*counts[i],0);
    const answer=total/1000;
    const name=(i:number)=>counts[i]===1?use[i].one:use[i].many,words=use.map((_,i)=>`${counts[i]} ${name(i)}`);
    const slipTotal=use.reduce((s,u,i)=>s+(i===big?u.v/10:u.v)*counts[i],0)/1000;
    return m.ask({ask:`Write ${listed(words)} as a decimal number.`,answer,
     clue:'Find the value of each part. Then add them. A count bigger than 9 carries over to the next place.',start:`Work out the value of the biggest unit first: ${words[0]}.`,
     steps:[...use.map((u,i):[string,string]=>[`Find the value of ${words[i]}.`,`${counts[i]} × ${plain(u.v/1000)} = ${plain(counts[i]*u.v/1000)}`]),['Add all the values.',`${use.map((u,i)=>plain(counts[i]*u.v/1000)).join(' + ')} = ${plain(answer)}`]],
     slips:[{value:slipTotal,slip:`gave ${words[big]} one place too small`,say:`${words[big]} is more than 9 of its unit, so it carries to the next place. Work out ${counts[big]} × the value of one ${use[big].one}.`}]});
   },x=>x!==null)!;
  }},
];
export default define(5,PATTERNS);
