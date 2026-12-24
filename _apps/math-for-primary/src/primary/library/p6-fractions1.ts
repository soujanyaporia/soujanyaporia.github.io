import {define,type Maker,type Pattern} from './define';
import {figure,rect,type FigureItem} from './figure';
import {NAMES,count,fraction,gcd,lcm,mixed,plain,two} from '../core/kit';

/** Fractions, decimals and a few ratio and average types for Primary 6. */
const round=(x:number,dp:number)=>Math.round(x*10**dp+1e-9)/10**dp;
const low=(r:Maker['r'],d:number,max=d-1)=>{let n=r.int(1,max);while(gcd(n,d)!==1)n=r.int(1,max);return n;};
const places=['ones','tenths','hundredths','thousandths'];
const simple={requireSimplified:true},asMixed={requireMixed:true,requireSimplified:true};

/** A marked line with `steps` equal spaces. `labels` writes text under ticks; an arrow shows the unknown. */
function line(steps:number,labels:[number,string][],at:number,letter:string){
 const items:FigureItem[]=[{k:'line',p:[[0,0],[steps,0]]}];
 for(let i=0;i<=steps;i++)items.push({k:'line',p:[[i,-.25],[i,.25]]});
 for(const [i,t] of labels)items.push({k:'text',at:[i,-.85],t});
 items.push({k:'line',p:[[at,1.5],[at,.35]],arrow:true},{k:'text',at:[at,1.95],t:letter});
 return figure(`A number line with ${steps} equal spaces. Counting from the left end, which is mark 0, ${labels.map(([i,t])=>`mark ${i} is labelled ${t}`).join(' and ')}. An arrow labelled ${letter} points to mark ${at}.`,items);
}

const PATTERNS:Pattern[]=[
 {id:'p6-fraction-to-decimal',family:'decimals:F000',from:[2125,17072],title:'Change a fraction or mixed number to a decimal',objective:'Divide the numerator by the denominator, round if asked, and keep any whole number.',skillIds:['P5.S.FRAC.03','P4.S.DEC.07'],
  make:m=>{
   const v=m.variant(3),w=v===1?0:m.r.int(1,9),d=v?m.r.pick([3,6,7,9,11,12]):m.r.pick([4,5,8,20,25,50]);
   let n=low(m.r,d);while(v&&(d===12&&n%3===0||Math.round(n/d*100)%10===0))n=low(m.r,d);
   const full=w+n/d,answer=v?round(full,2):full,shown=w?`${w} ${n}/${d}`:`${n}/${d}`,part=n/d;
   return m.ask({ask:`Express ${shown} as a decimal.${v?' Give your answer correct to 2 decimal places.':''}`,answer:plain(answer),
    clue:'A fraction means the numerator divided by the denominator.',start:w?`Keep the whole number ${w} aside and work out ${n} ÷ ${d}.`:`Work out ${n} ÷ ${d} to 3 decimal places.`,
    steps:[['Divide the numerator by the denominator.',v?`${n} ÷ ${d} = ${part.toFixed(3)}…`:`${n} ÷ ${d} = ${plain(part)}`],
     ...(v?[[w?'Add the whole number, then round to 2 decimal places.':'Round to 2 decimal places.',`${(w+part).toFixed(3)}… ≈ ${plain(answer)}`] as [string,string]]:[['Add the whole number.',`${w} + ${plain(part)} = ${plain(answer)}`] as [string,string]])],
    slips:[...(v?[{value:plain(Math.floor(full*100)/100),slip:'the digits were cut off without rounding',say:'Look at the third decimal place. If it is 5 or more, round up.'}]:[]),{value:w?`${w}.${n}${d}`:`${n}.${d}`,slip:'the digits of the fraction were written after the point',say:'A fraction bar means divide. Work out the top number divided by the bottom number.'},
     ...(w?[{value:plain(v?round(part,2):part),slip:'the whole number was left out',say:`Do not forget the whole number ${w}.`}]:[])]});
  }},
 {id:'p6-place-value-counts',family:'decimals:F004',from:[25477,80836],title:'Build a decimal from ones, tenths and hundredths',objective:'Turn counts of tens, ones, tenths or hundredths into decimals and then add or subtract.',skillIds:['P4.S.DEC.01','P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(4),t=m.r.int(11,98),h=m.r.int(11,240);
   const hint='Ten tenths make 1 one. Ten hundredths make 1 tenth.';
   if(v===0){const tens=m.r.int(2,9),te=m.r.int(11,29),hu=m.r.int(2,9),ans=(tens*1000+te*10+hu)/100;
    return m.ask({ask:`What number is made up of ${tens} tens, ${te} tenths and ${hu} hundredths?`,answer:plain(ans),clue:hint,start:`Write ${tens} tens, ${te} tenths and ${hu} hundredths as three separate numbers.`,
     steps:[['Write the value of each part.',`${tens*10}, ${plain(te/10)} and ${plain(hu/100)}`],['Add the parts.',`${tens*10} + ${plain(te/10)} + ${plain(hu/100)} = ${plain(ans)}`]],
     slips:[{value:`${tens*10}.${te}${hu}`,slip:'the digits were just placed side by side',say:`${te} tenths is more than 1. Change it to ${plain(te/10)} first.`},{value:plain((tens*100+te*10+hu)/100),slip:'the tens were counted as ones',say:`${tens} tens is ${tens*10}.`}]});}
   if(v===1){const a=t/10,x=(t*10-h)%100?h:h+3,y=x/100,ans=plain(Math.abs(t*10-x)/100);
    return m.ask({ask:`Find the difference between ${t} tenths and ${x} hundredths. Give your answer as a decimal.`,answer:ans,clue:hint,start:`Write ${t} tenths and ${x} hundredths as decimals.`,
     steps:[['Write both as decimals.',`${t} tenths = ${plain(a)}, ${x} hundredths = ${plain(y)}`],['Take the smaller from the larger.',`${plain(Math.max(a,y))} − ${plain(Math.min(a,y))} = ${ans}`]],
     slips:[{value:plain(Math.abs(t-x)),slip:'the counts were subtracted directly',say:'Tenths and hundredths are different sizes. Change both to decimals first.'},{value:plain(a+y),slip:'the two were added',say:'Difference means subtract the smaller from the larger.'}]});}
   if(v===2){const x=h%10?h:h+m.r.int(1,9),sum=(t*10+x)/100,ans=plain(round((t*10+x)/100,1));
    return m.ask({ask:`Add ${t} tenths and ${x} hundredths. Round your answer to 1 decimal place.`,answer:ans,clue:hint,start:`Write ${t} tenths and ${x} hundredths as decimals before adding.`,
     steps:[['Write both as decimals.',`${plain(t/10)} and ${plain(x/100)}`],['Add them.',`${plain(t/10)} + ${plain(x/100)} = ${plain(sum)}`],['Round to 1 decimal place.',`${plain(sum)} ≈ ${ans}`]],
     slips:[{value:plain(sum),slip:'the sum was not rounded',say:'Now round it to 1 decimal place.'},{value:plain(t+x),slip:'the counts were added directly',say:'Change tenths and hundredths to decimals first.'}]});}
   const base=m.r.int(101,999),ans=plain((base+t*10)/100);
   return m.ask({ask:`What is ${t} tenths more than ${plain(base/100)}?`,answer:ans,clue:hint,start:`Write ${t} tenths as a decimal.`,
    steps:[['Write the tenths as a decimal.',`${t} tenths = ${plain(t/10)}`],['Add it to the number.',`${plain(base/100)} + ${plain(t/10)} = ${ans}`]],
    slips:[{value:plain((base+t)/100),slip:'the tenths were added as hundredths',say:`${t} tenths is ${plain(t/10)}. Line up the decimal points.`},{value:plain(base/100+t),slip:'the tenths were added as ones',say:`Change ${t} tenths to ${plain(t/10)} first.`}]});
  }},
 {id:'p6-decimal-digit-place',family:'decimals:F003',from:[5173,3337],title:'Digits and decimal places',objective:'Name the place of a digit after the decimal point, or read the digit in a given place.',skillIds:['P4.S.DEC.01','P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(3),digits=m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,4),p=m.r.int(1,3),text=`${digits[0]}.${digits.slice(1).join('')}`;
   const clue='The places after the point are tenths, hundredths and thousandths, in that order.';
   if(v===0){const d=digits[p];return m.choose({ask:`In which place is the digit ${d} in ${text}?`,answer:places[p],clue,start:`Start at the decimal point in ${text} and count places to the right until you reach ${d}.`,
    steps:[['Name the places after the point.','tenths, hundredths, thousandths'],[`The digit ${d} is in place number ${p} after the point.`,places[p]]],
    slips:[{value:places[p-1],slip:'the places were counted from the wrong spot',say:'Start counting just after the decimal point. The first place is tenths.'}]},places);}
   if(v===1){return m.ask({ask:`Which digit is in the ${places[p]} place of ${text}?`,answer:digits[p],clue,start:`Label the digits of ${text} after the point: tenths first.`,
    steps:[['Count places after the decimal point.',`${places[p]} is place number ${p}`],['Read that digit.',String(digits[p])]],
    slips:[{value:digits[p-1],slip:'the digit one place to the left was read',say:'The first digit after the point is in the tenths place.'},{value:digits[(p+1)%4],slip:'a neighbouring digit was read',say:'Count again from the decimal point.'}]});}
   const a=m.r.int(1001,4999),b=m.r.int(1001,4999),sum=((a+b)/1000).toFixed(3),ds=sum.replace('.',''),at=ds.length-4+p,d=ds[at];
   return m.ask({ask:`Add ${(a/1000).toFixed(3)} and ${(b/1000).toFixed(3)}. Which digit is in the ${places[p]} place of the sum?`,answer:d,clue:'Line up the decimal points, add, then find the place.',start:`First add ${(a/1000).toFixed(3)} and ${(b/1000).toFixed(3)}.`,
    steps:[['Add the two numbers.',`${(a/1000).toFixed(3)} + ${(b/1000).toFixed(3)} = ${sum}`],[`Read the digit in the ${places[p]} place.`,d]],
    slips:[{value:ds[at-1],slip:'the digit one place to the left was read',say:'The first digit after the point is in the tenths place.'}]});
  }},
 {id:'p6-compare-decimals',family:'decimals:F008',from:[6392,41899],title:'Compare and order decimals',objective:'Compare decimals place by place to find the greatest or smallest, or to put them in order.',skillIds:['P4.S.DEC.02'],
  make:m=>{
   const v=m.variant(4),w=m.r.int(0,9),a=m.r.int(1,8);let b=m.r.int(1,9);while(b===a)b=m.r.int(1,9);
   const pool=m.r.shuffle([...new Set([a*100,a*100+b,a*100+b*10,b*100+a,b*100,a*10+b,b*100+a*10])]).slice(0,4).map(x=>(w*1000+x)/1000);
   const s=pool.map(plain),up=[...pool].sort((x,y)=>x-y),clue='Write every number with 3 decimal places. Then compare from left to right.',start=`Add zeros so that ${s.join(', ')} all have 3 decimal places.`;
   const long=(x:number)=>x.toFixed(3);
   if(v<2){const ans=plain(v?up[3]:up[0]);return m.choose({ask:`Which of these is the ${v?'greatest':'smallest'}?`,context:[s.join(', ')],answer:ans,clue,start,
    steps:[['Write each with 3 decimal places.',pool.map(long).join(', ')],[`Compare tenths, then hundredths, then thousandths. The ${v?'greatest':'smallest'} is ${ans}.`,ans]],
    slips:[{value:plain(v?up[0]:up[3]),slip:'the opposite end was chosen',say:`Check the question. It asks for the ${v?'greatest':'smallest'}.`}]},s);}
   const desc=v===3,list=desc?[...up].reverse():up,ans=list.map(plain).join(', '),other=[...list].reverse().map(plain).join(', ');
   const swap=(i:number)=>{const c=list.map(plain);[c[i],c[i+1]]=[c[i+1],c[i]];return c.join(', ');};
   return m.choose({ask:`Which list shows the numbers from the ${desc?'greatest to the smallest':'smallest to the greatest'}?`,context:[s.join(', ')],answer:ans,clue,start,
    steps:[['Write each with 3 decimal places.',pool.map(long).join(', ')],[`Arrange from the ${desc?'greatest':'smallest'}.`,ans]],
    slips:[{value:other,slip:'the order was reversed',say:`Start with the ${desc?'greatest':'smallest'} number.`}]},[other,swap(0),swap(2),swap(1)]);
  }},
 {id:'p6-decimal-fraction-convert',family:'fractions:F002',from:[720,57998],title:'Change between decimals and fractions',objective:'Write a measurement as a mixed number or improper fraction, or a mixed number as a rounded decimal.',skillIds:['P4.S.DEC.08','P5.S.FRAC.03'],
  make:m=>{
   const v=m.variant(3),w=m.r.int(2,9);
   if(v===2){const d=m.r.pick([3,6,7,9]),n=low(m.r,d),full=w+n/d,ans=plain(round(full,1));
    return m.ask({ask:`Write the length as a decimal, correct to 1 decimal place.`,context:[`A plank is ${w} ${n}/${d} m long.`],answer:ans,unit:'m',clue:'Change only the fraction part to a decimal, then join it to the whole number.',start:`Work out ${n} ÷ ${d}.`,
     steps:[['Divide the numerator by the denominator.',`${n} ÷ ${d} = ${(n/d).toFixed(3)}…`],['Add the whole number.',`${w} + ${(n/d).toFixed(3)}… = ${full.toFixed(3)}…`],['Round to 1 decimal place.',`${full.toFixed(3)}… ≈ ${ans}`]],
     slips:[{value:plain(round(n/d,1)),slip:'the whole number was left out',say:`Keep the ${w} whole metres.`},{value:plain(Math.floor(full*10)/10),slip:'the digits were cut off without rounding',say:'Look at the second decimal place before you round.'}]});}
   const den=m.r.pick([4,5,20,25,50]),n=low(m.r,den),x=w+n/den,dec=plain(x),whole=Math.round(x*100),ans=v?fraction(whole,100):mixed(whole,100),fact=m.r.pick([`A ribbon is ${dec} m long.`,`A bag of rice has a mass of ${dec} kg.`,`A tank contains ${dec} ℓ of water.`]);
   return m.ask({ask:`Write this as ${v?'an improper fraction':'a mixed number'} in its simplest form.`,context:[fact],answer:ans,extra:v?{...simple,requireImproper:true}:asMixed,
    clue:'Read the decimal as hundredths, then simplify.',start:`Write ${dec} as a number of hundredths.`,
    steps:[['Write the decimal over 100.',`${dec} = ${whole}/100`],[v?'Divide the top and bottom by the same number.':`Keep the whole number ${w} and simplify the fraction part.`,ans]],
    slips:[{value:`${whole}/10`,slip:'the wrong denominator was used',say:'Two decimal places mean hundredths.'},{value:v?mixed(whole,100):`${w} ${Math.round(n/den*100)}/100`,slip:v?'a mixed number was given':'the fraction was not simplified',say:v?'The question asks for an improper fraction.':'Divide the top and bottom by the same number.'}]});
  }},
 {id:'p6-decimal-expression',family:'decimals:F011',from:[17795,28729],title:'Work out or estimate a decimal sum',objective:'Follow the order of operations with decimals, and round the answer or the numbers when asked.',skillIds:['P4.S.DEC.06','P4.S.DEC.04'],
  make:m=>{
   if(m.variant(2)){const a=m.r.int(6,19),b=m.r.int(3,9),c=m.r.int(3,19),near=(x:number)=>plain(x+m.r.pick([-.45,-.3,-.12,-.04,.03,.18,.29,.41])),minus=m.r.int(0,1)===1&&a*b>c,A=near(a),B=near(b),C=near(c),op=minus?'−':'+',ans=minus?a*b-c:a*b+c;
    return m.ask({ask:`Round each number to the nearest whole number. Then estimate the value of ${A} × ${B} ${op} ${C}.`,answer:ans,clue:'Round first, then multiply before you add or subtract.',start:`Round ${A}, ${B} and ${C} to whole numbers.`,
     steps:[['Round each number.',`${a}, ${b} and ${c}`],['Multiply first.',`${a} × ${b} = ${a*b}`],[minus?'Then subtract.':'Then add.',`${a*b} ${op} ${c} = ${ans}`]],
     slips:[{value:minus?a*(b-c):a*(b+c),slip:'the adding or subtracting was done first',say:'Multiply first, then add or subtract.'},{value:minus?a*b+c:a*b-c,slip:'the wrong sign was used',say:`The sign before the last number is ${op}.`}]});}
   const d=m.r.pick([3,6,7,9]),k=m.r.int(3,8),x=m.r.int(11,95)/10,y=(()=>{let n=m.r.int(21,98);while(n%d===0||n%(d===6?3:d)===0)n++;return n/10;})(),q=y/d,value=x*k+q,ans=plain(round(value,2));
   return m.ask({ask:`Find the value of ${plain(x)} × ${k} + ${plain(y)} ÷ ${d}. Give your answer correct to 2 decimal places.`,answer:ans,clue:'Multiply and divide before you add. Round only at the end.',start:`Work out ${plain(x)} × ${k} and ${plain(y)} ÷ ${d} separately.`,
    steps:[['Multiply.',`${plain(x)} × ${k} = ${plain(x*k)}`],['Divide, keeping 3 decimal places.',`${plain(y)} ÷ ${d} = ${q.toFixed(3)}…`],['Add, then round to 2 decimal places.',`${plain(x*k)} + ${q.toFixed(3)}… ≈ ${ans}`]],
    slips:[{value:plain(round((x*k+y)/d,2)),slip:'the adding was done before the dividing',say:'Do the division before you add.'},{value:plain(round(value,1)),slip:'it was rounded to 1 decimal place',say:'Give 2 decimal places.'}]});
  }},
 {id:'p6-decimal-scale',family:'decimals:F013',from:[7234],title:'Read a decimal number line',objective:'Find the value of one space on a number line, then count to the marked point.',skillIds:['P4.S.DEC.01','P4.S.DEC.06'],
  make:m=>{
   const [step,base]=m.r.pick([[1,100],[2,100],[5,100],[10,10],[20,10],[25,4],[50,2]]),L=m.r.pick([4,5]);const first=m.r.int(1,12)*step*(base<10?base:5),val=(i:number)=>plain((first+i*step)/100);let t=m.r.int(1,10);while(t===L||!val(t).includes('.'))t=m.r.int(1,10);
   const ans=val(t),letter=m.r.pick(['P','Q','X','Y']);
   return m.ask({ask:`What is the value of ${letter}?`,context:['The marks on the number line are equally spaced.'],picture:line(10,[[0,val(0)],[L,val(L)]],t,letter),answer:ans,
    clue:'First find how much one space is worth.',start:`From ${val(0)} to ${val(L)} there are ${L} spaces.`,
    steps:[['Find the difference between the two labels.',`${val(L)} − ${val(0)} = ${plain(L*step/100)}`],['Divide by the number of spaces.',`${plain(L*step/100)} ÷ ${L} = ${plain(step/100)}`],[`Count ${t} spaces from ${val(0)}.`,`${val(0)} + ${t} × ${plain(step/100)} = ${ans}`]],
    slips:[{value:plain(first/100+t*.1),slip:'each space was taken as 0.1',say:'Work out the value of one space from the two labels.'},{value:val(t-1),slip:'the spaces were miscounted',say:'Count the spaces, not the marks.'},{value:val(t+1),slip:'one space too many was counted',say:'Count the spaces, not the marks.'}]});
  }},
 {id:'p6-changed-groups',family:'fractions:F040',from:[58028,93089],title:'Two amounts after fractions are taken away',objective:'Link two starting amounts through fractions taken from each and what is left.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),item=m.r.pick(['stamps','marbles','stickers','cards','beads']);
   if(v===0){const [p,q]=m.r.pick([[4,3],[5,3],[5,4],[6,5],[5,2],[4,2]]),d=p*m.r.int(4,20),u=m.r.int(4,15),x=p*q*u,e=(p-q)*u+d*(p-1)/p,total=2*x+d;
    return m.ask({ask:`How many ${item} did the two children have altogether at first?`,context:[`${a} had ${d} more ${item} than ${b}.`,`Then ${a} gave away 1/${p} of ${a}’s ${item} and ${b} gave away 1/${q} of ${b}’s ${item}.`,`After that, ${a} had ${e} more ${item} than ${b}.`],answer:total,
     clue:'Cut the smaller amount into units that both fractions can divide.',start:`Let ${b}’s ${item} at first be ${p*q} units. Then ${a} had ${p*q} units and ${d} more.`,
     steps:[[`${b} is left with ${q-1}/${q}.`,`${q-1}/${q} of ${p*q} units = ${p*(q-1)} units`],[`${a} is left with ${p-1}/${p}.`,`${p-1}/${p} of (${p*q} units + ${d}) = ${q*(p-1)} units + ${d*(p-1)/p}`],['Use the new difference.',`${count(p-q,'unit')} + ${d*(p-1)/p} = ${e}, so 1 unit = ${u}`],['Add the two starting amounts.',`${x} + ${x+d} = ${total}`]],
     slips:[{value:x,slip:`only ${b}’s amount was given`,say:'Add both children’s amounts.'},{value:x+d,slip:`only ${a}’s amount was given`,say:'Add both children’s amounts.'}]});}
   if(v===1){const [p,q]=m.r.pick([[3,4],[4,5],[5,3],[5,6],[4,3],[6,4]]),u=m.r.int(6,30),d=m.r.int(2,20),A=p*(u+d),B=q*u,T=A+B;
    return m.ask({ask:`How many ${item} did ${a} have?`,context:[`${a} and ${b} had ${T} ${item} altogether.`,`1/${p} of ${a}’s ${item} is ${d} more than 1/${q} of ${b}’s ${item}.`],answer:A,
     clue:'Call the smaller part 1 unit. Then write both whole amounts in units.',start:`Let 1/${q} of ${b}’s ${item} be 1 unit. Then 1/${p} of ${a}’s is 1 unit and ${d}.`,
     steps:[['Write both whole amounts.',`${b} = ${q} units, ${a} = ${p} units + ${p*d}`],['Use the total.',`${p+q} units + ${p*d} = ${T}`],['Find 1 unit.',`(${T} − ${p*d}) ÷ ${p+q} = ${u}`],[`Find ${a}’s amount.`,`${p} × (${u} + ${d}) = ${A}`]],
     slips:[{value:B,slip:`${b}’s amount was given`,say:`The question asks about ${a}.`},{value:p*u,slip:`the extra ${d} was not multiplied`,say:`${a} has ${p} parts, and each part has the extra ${d}.`}]});}
   const [p,q]=m.r.pick([[3,4],[4,5],[5,3],[3,5],[4,3]]);let x=m.r.int(1,5),y=m.r.int(1,5);while(gcd(x,y)!==1||x===y){x=m.r.int(1,5);y=m.r.int(1,5);}
   const k=m.r.int(2,6),A=x*k*p*(q-1),B=y*k*q*(p-1),T=A+B,unit=k*(p-1)*(q-1);
   return m.ask({ask:`How many ${item} did ${a} have at first?`,context:[`${a} and ${b} had ${T} ${item} altogether.`,`${a} lost 1/${p} of ${a}’s ${item} and ${b} lost 1/${q} of ${b}’s ${item}.`,`Then the ratio of ${a}’s ${item} to ${b}’s ${item} was ${x} : ${y}.`],answer:A,
    clue:'Start from what is left. Work backwards to each starting amount.',start:`${a} kept ${p-1}/${p} of the ${item} and ${b} kept ${q-1}/${q}. Choose units for what is left that are easy to divide.`,
    steps:[[`${a}’s amount left is ${p-1}/${p} of the start.`,`${a} at first = ${x*p*(q-1)} units`],[`${b}’s amount left is ${q-1}/${q} of the start.`,`${b} at first = ${y*q*(p-1)} units`],['Use the total.',`${x*p*(q-1)+y*q*(p-1)} units = ${T}, so 1 unit = ${k}`],[`Find ${a}’s starting amount.`,`${x*p*(q-1)} × ${k} = ${A}`]],
    slips:[{value:B,slip:`${b}’s amount was given`,say:`The question asks about ${a}.`},{value:x*unit,slip:'the amount left was given',say:'Find the amount at first, before anything was lost.'},...(T*x%(x+y)?[]:[{value:T*x/(x+y),slip:'the ratio was used on the starting total',say:'The ratio is for what is left, not for the start.'}])]});
  }},
 {id:'p6-fixed-balance',family:'fractions:F025',from:[43279,83594],title:'Use a known amount to find the whole',objective:'Work out what fraction of the whole a known amount stands for, then find the whole.',skillIds:['P5.S.FRAC.04','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES);
   if(v===0){for(;;m.tick()){const b=m.r.pick([5,8]),a=low(m.r,b),d=m.r.pick([3,4]),c=d-1,r=m.r.pick([4,5,6,10]),T=lcm(lcm(b*d,r),b)*m.r.int(2,6),choc=T*a/b,sc=choc*c/d,left=T/r,N=T-sc-left;
     if(N<=0||N>=T-choc||T>720)continue;const D=lcm(b*d,r),part=D-D/r-D*a*c/(b*d);
     return m.ask({ask:'How many muffins were sold altogether?',context:[`${who} baked some muffins. ${a}/${b} of them were banana muffins and the rest were carrot muffins.`,`${who} sold ${c}/${d} of the banana muffins and ${N} carrot muffins.`,`In the end, 1/${r} of all the muffins were left.`],answer:sc+N,
      clue:'Write every known part as a fraction of all the muffins. The rest is the known number.',start:`Find ${c}/${d} of ${a}/${b}, then see what fraction of all the muffins the ${N} carrot muffins are.`,
      steps:[['Banana muffins sold, as a fraction of all.',`${c}/${d} × ${a}/${b} = ${fraction(a*c,b*d)}`],['Carrot muffins sold, as a fraction of all.',`1 − 1/${r} − ${fraction(a*c,b*d)} = ${fraction(part,D)}`],['Find the number of muffins baked.',`${fraction(part,D)} of the muffins = ${N}, so all = ${T}`],['Find the number sold.',`${T} − ${T} ÷ ${r} = ${sc+N}`]],
      slips:[{value:T,slip:'the number baked was given',say:'The question asks how many were sold.'},{value:left,slip:'the number left was given',say:'Take the number left away from the number baked.'}]});}}
   if(v===1){for(;;m.tick()){const [a,b]=m.r.pick([[2,5],[1,3],[1,4],[3,10]]),[c,d]=m.r.pick([[1,4],[1,5],[1,6],[1,10]]),f=m.r.pick([2,3,4]),k=m.r.pick([8,10,12]),T=60*m.r.int(3,12),dress=T*a/b,bag=T*c/d,R=T-dress-bag,shoes=R/f,left=T/k,belt=R-shoes-left;
     if(belt<=0||!Number.isInteger(belt)||!Number.isInteger(left)||!Number.isInteger(shoes))continue;const D=lcm(lcm(b,d),lcm(k,f*lcm(b,d))),rem=D-D*a/b-D*c/d,known=rem-rem/f-D/k;
     return m.ask({ask:'How much money was spent on the dress?',context:[`${who} spent ${a}/${b} of some money on a dress and ${c}/${d} of it on a bag.`,`Then ${who} spent 1/${f} of the remaining money on shoes and $${belt} on a belt.`,`In the end, ${who} had 1/${k} of the money at first left.`],answer:dress,unit:'$',
      clue:'Write the money left after each step as a fraction of the money at first. Then see what fraction the belt is.',start:`Find the fraction left after the dress and the bag: 1 − ${a}/${b} − ${c}/${d}.`,
      steps:[['Fraction left after the dress and the bag.',`1 − ${a}/${b} − ${c}/${d} = ${fraction(rem,D)}`],['Fraction left after the shoes.',`${f-1}/${f} × ${fraction(rem,D)} = ${fraction(rem-rem/f,D)}`],['The belt is the difference between that and what was left.',`${fraction(rem-rem/f,D)} − 1/${k} = ${fraction(known,D)}, which is $${belt}`],['Find the money at first, then the dress.',`all = $${T}, and ${a}/${b} × ${T} = ${dress}`]],
      slips:[{value:T,slip:'all the money at first was given',say:`Now find ${a}/${b} of it.`},{value:bag,slip:'the cost of the bag was given',say:'The question asks about the dress.'}]});}}
   for(;;m.tick()){const d=m.r.pick([5,8,10]),a=m.r.int(2,d-2),T=d*m.r.int(6,30),first=T*a/d,second=first-T/d,left=T-first-second;
    if(left<=0)continue;const g=a*2-1;
    return m.ask({ask:'How many litres of water were used altogether?',context:[`A tank was full of water. On Monday, ${fraction(a,d)} of the water was used.`,`On Tuesday, the amount used was less than on Monday by 1/${d} of a full tank.`,`Then ${left} ℓ of water was left.`],answer:first+second,unit:'ℓ',
     clue:'Write both days as fractions of a full tank. What remains matches the litres left.',start:`Work out Tuesday’s fraction: ${fraction(a,d)} − 1/${d}.`,
     steps:[['Tuesday’s fraction.',`${fraction(a,d)} − 1/${d} = ${fraction(a-1,d)}`],['Fraction used on both days.',`${fraction(a,d)} + ${fraction(a-1,d)} = ${fraction(g,d)}`],['Fraction left.',`1 − ${fraction(g,d)} = ${fraction(d-g,d)}, which is ${left} ℓ`],['Find the litres used.',`${T} − ${left} = ${first+second}`]],
     slips:[{value:T,slip:'the full tank was given',say:'Take away the water left.'},{value:first,slip:'only Monday was counted',say:'Add Tuesday’s water too.'}]});}
  }},
 {id:'p6-fraction-number-line',family:'fractions:F015',from:[26511,4284],title:'Fractions on a number line',objective:'Use equal spaces to name a fraction or mixed number on a line, or find the point halfway.',skillIds:['P5.S.FRAC.04','P4.S.FRAC.01'],
  make:m=>{
   const v=m.variant(3),letter=m.r.pick(['P','Q','X','Y']);
   if(v===1){const w=m.r.int(1,7),d=m.r.pick([4,5,6,8]),j=m.r.int(1,d-1),side=m.r.int(0,1),t=side*d+j,ans=mixed((w+side)*d+j,d),g=gcd(j,d);
    return m.ask({ask:`What mixed number is at ${letter}? Give your answer in its simplest form.`,context:['Each whole on the number line is divided into equal spaces.'],picture:line(2*d,[[0,String(w)],[d,String(w+1)],[2*d,String(w+2)]],t,letter),answer:ans,extra:asMixed,
     clue:'Find which two whole numbers the arrow is between, then count the spaces.',start:`Count the spaces between ${w} and ${w+1}.`,
     steps:[['Each whole has equal spaces.',`1 space = 1/${d}`],[`${letter} is past ${w+side} by ${count(j,'space')}.`,`${w+side} + ${j}/${d} = ${ans}`]],
     slips:[{value:`${w} ${j/g}/${d/g}`,slip:'the wrong whole number was used',say:`Look at which whole number is just to the left of ${letter}.`},{value:`${w+side} ${j}/${d+1}`,slip:'the marks were counted instead of spaces',say:'Count the spaces between two whole numbers.'}]});}
   if(v===2){const d=m.r.pick([3,4,5,6,8,9]),e=m.r.pick([2,3,4,5,6,10].filter(x=>x!==d));let a=low(m.r,d),c=low(m.r,e);while(a*e===c*d){a=low(m.r,d);c=low(m.r,e);}
    const L=lcm(d,e),x=a*L/d,y=c*L/e,ans=fraction(x+y,2*L);
    return m.ask({ask:`What fraction is exactly halfway between ${a}/${d} and ${c}/${e} on a number line? Give your answer in its simplest form.`,answer:ans,extra:simple,
     clue:'The halfway point is the sum of the two ends divided by 2.',start:`Change ${a}/${d} and ${c}/${e} to fractions with denominator ${L}.`,
     steps:[['Use a common denominator.',`${a}/${d} = ${x}/${L}, ${c}/${e} = ${y}/${L}`],['Add the two ends.',`${x}/${L} + ${y}/${L} = ${x+y}/${L}`],['Divide by 2.',`${x+y}/${L} ÷ 2 = ${ans}`]],
     slips:[{value:fraction(x+y,L),slip:'the sum was not divided by 2',say:'Halfway means half of the sum.'},{value:fraction(Math.abs(x-y),2*L),slip:'half of the difference was given',say:'Add half the gap to the smaller fraction.'},{value:fraction(a+c,d+e),slip:'tops and bottoms were added',say:'Use a common denominator first.'}]});}
   const d=m.r.pick([8,9,10,12]),n=m.r.int(6,Math.min(8,d)),s=m.r.int(0,d-n),i=m.r.int(0,1),j=m.r.int(i+3,n-1);let t=m.r.int(1,n);while(t===i||t===j||(s+t)===d)t=m.r.int(1,n);
   const f=(k:number)=>fraction(s+k,d),ans=f(t),lab=(k:number):[number,string]=>[k,f(k)];
   return m.ask({ask:`What fraction is at ${letter}? Give your answer in its simplest form.`,context:['The marks on the number line are equally spaced.'],picture:line(n,[lab(i),lab(j)],t,letter),answer:ans,extra:simple,
    clue:'Find the size of one space from the two labelled marks.',start:`From ${f(i)} to ${f(j)} there are ${j-i} spaces.`,
    steps:[['Find the gap between the labels.',`${f(j)} − ${f(i)} = ${fraction(j-i,d)}`],['Divide by the number of spaces.',`${fraction(j-i,d)} ÷ ${j-i} = 1/${d}`],[`${letter} is ${count(Math.abs(t-i),'space')} ${t>i?'to the right':'to the left'} of ${f(i)}.`,`${f(i)} ${t>i?'+':'−'} ${Math.abs(t-i)}/${d} = ${ans}`]],
    slips:[{value:fraction(t,n),slip:'the line was read as if it ran from 0 to 1',say:'The line does not have to start at 0 or end at 1. Use the labels.'},{value:fraction(s+t+1,d),slip:'the spaces were miscounted',say:'Count the spaces from a labelled mark.'}]});
  }},
 {id:'p6-retained-composition',family:'fractions:F036',from:[53664,17096],title:'Work back from what is left of two kinds',objective:'Use the fraction of each kind that stayed or went to find the starting amounts.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(4),who=m.r.pick(NAMES);
   if(v===0){const [p,q]=m.r.pick([[4,5],[3,5],[5,3],[4,3],[6,4],[3,4]]),S=(p-1)*(q-1)*m.r.int(3,15),R=S*p/(p-1),B=S*q/(q-1),T=R+B,L=T-2*S,u=(p-1)*(q-1),k=S/u;
    return m.ask({ask:'How many pens were left altogether?',context:[`${who} had ${T} red and blue pens.`,`After selling the same number of red pens and blue pens, ${who} had 1/${p} of the red pens and 1/${q} of the blue pens left.`],answer:L,
     clue:'The number sold is the same for both colours. Make the sold parts equal.',start:`${p-1}/${p} of the red pens equals ${q-1}/${q} of the blue pens.`,
     steps:[['Let the number of each colour sold be the same number of units.',`${u} units each`],['Find each starting amount.',`red = ${p*(q-1)} units, blue = ${q*(p-1)} units`],['Use the total.',`${p*(q-1)+q*(p-1)} units = ${T}, so 1 unit = ${k}`],['Take away both sales.',`${T} − 2 × ${S} = ${L}`]],
     slips:[{value:S,slip:'the number sold of one colour was given',say:'The question asks how many pens were left.'},{value:2*S,slip:'the number sold was given',say:'Take the number sold away from the total.'}]});}
   if(v===1){const [p,a]=m.r.pick([[3,1],[4,3],[5,2],[5,3]]),[q,c]=m.r.pick([[2,1],[3,2],[4,1],[6,5]]),lp=p-a,lq=q-c;let x=m.r.int(1,5),y=m.r.int(1,5);while(gcd(x,y)!==1){x=m.r.int(1,5);y=m.r.int(1,5);}
    const k=lp*lq*m.r.int(2,8),A=x*k*p/lp,B=y*k*q/lq,sold=A*a/p+B*c/q,T=A+B;
    return m.ask({ask:'How many muffins were there altogether at first?',context:[`A shop had some cheese muffins and some raisin muffins.`,`It sold ${a}/${p} of the cheese muffins and ${c}/${q} of the raisin muffins. It sold ${sold} muffins in all.`,`The ratio of cheese muffins left to raisin muffins left was ${x} : ${y}.`],answer:T,
     clue:'Put the muffins left into units. Work back to what each kind was at first.',start:`Cheese muffins left are ${lp}/${p} of the start. Raisin muffins left are ${lq}/${q} of the start.`,
     steps:[['Use units for what is left.',`cheese left = ${x*lp*lq} units, raisin left = ${y*lp*lq} units`],['Find what was sold in units.',`cheese ${x*a*lq} units, raisin ${y*c*lp} units`],['Use the number sold.',`${x*a*lq+y*c*lp} units = ${sold}, so 1 unit = ${plain(sold/(x*a*lq+y*c*lp))}`],['Add what was sold and what was left.',`${sold} + ${T-sold} = ${T}`]],
     slips:[{value:T-sold,slip:'the number left was given',say:'Add the number sold to get the number at first.'},{value:sold,slip:'the number sold was given',say:'Add the muffins left as well.'}]});}
   if(v===2){for(;;m.tick()){const [p,a]=m.r.pick([[3,1],[4,1],[5,2],[5,3]]),[q,c]=m.r.pick([[2,1],[3,2],[4,3],[5,4]]),x=m.r.int(1,5),y=m.r.int(1,5),k=(p-a)*(q-c)*m.r.int(2,6),A=x*k*p/(p-a),B=y*k*q/(q-c),ua=A*a/p,ub=B*c/q,diff=Math.abs(ua-ub),T=A+B;
     if(gcd(x,y)!==1||!diff)continue;const more=ua>ub?'A':'B',less=ua>ub?'B':'A';
     return m.ask({ask:`How many more litres of water were used from Drum ${more} than from Drum ${less}?`,context:[`Drum A and Drum B held ${T} ℓ of water altogether.`,`${a}/${p} of the water in Drum A and ${c}/${q} of the water in Drum B were used.`,`Then the ratio of water left in Drum A to water left in Drum B was ${x} : ${y}.`],answer:diff,unit:'ℓ',
      clue:'Put the water left into units, then work back to what each drum held.',start:`Drum A has ${p-a}/${p} of its water left. Drum B has ${q-c}/${q} left.`,
      steps:[['Write the amounts left in units.',`A left = ${x*(p-a)*(q-c)} units, B left = ${y*(p-a)*(q-c)} units`],['Write the starting amounts in units.',`A = ${x*p*(q-c)} units, B = ${y*q*(p-a)} units`],['Use the total.',`${x*p*(q-c)+y*q*(p-a)} units = ${T}, so 1 unit = ${plain(T/(x*p*(q-c)+y*q*(p-a)))}`],['Find the water used from each and subtract.',`${Math.max(ua,ub)} − ${Math.min(ua,ub)} = ${diff}`]],
      slips:[{value:ua+ub,slip:'the total used was given',say:'Find how much more, so subtract.'},{value:Math.abs(A-B),slip:'the difference at first was given',say:'Compare the water used, not the water at first.'}]});}}
   const [p,a]=m.r.pick([[4,3],[5,3],[5,4],[6,5]]),[q,c]=m.r.pick([[3,2],[3,1],[2,1],[7,4]]),lp=p-a,lq=q-c,L=lcm(lp,lq),A=p*L/lp,B=q*L/lq,sold=a*L/lp+c*L/lq,ans=fraction(sold,A+B);
   return m.ask({ask:'What fraction of all the fruits were sold?',context:[`A stall had some apples and some pears.`,`It sold ${a}/${p} of the apples and ${c}/${q} of the pears.`,'Then the number of apples left was equal to the number of pears left.'],answer:ans,extra:simple,
    clue:'Make the parts that are left the same number of units.',start:`${lp}/${p} of the apples equals ${lq}/${q} of the pears.`,
    steps:[[`Let ${count(L,'unit')} of each be left.`,`apples = ${A} units, pears = ${B} units`],['Find the units sold.',`${A+B} − ${2*L} = ${sold}`],['Write sold out of all.',ans]],
    slips:[{value:fraction(a*q+c*p,2*p*q),slip:'the two fractions were averaged',say:'The two starting amounts are different. Use units.'},{value:fraction(2*L,A+B),slip:'the fraction left was given',say:'The question asks for the fraction sold.'}]});
  }},
 {id:'p6-decimal-to-fraction',family:'decimals:F001',from:[43253,66482],title:'Write a decimal as a fraction',objective:'Write a decimal over 10, 100 or 1000 and simplify it.',skillIds:['P4.S.DEC.08'],
  make:m=>{
   const v=m.variant(2),dp=m.r.int(1,3),den=10**dp;let n=m.r.int(1,den-1);while(n%10===0||gcd(n,den)===1&&dp===1&&m.r.int(0,1))n=m.r.int(1,den-1);
   const w=v?0:m.r.int(1,12),text=((w*den+n)/den).toFixed(dp),ans=v?fraction(n,den):mixed(w*den+n,den),g=gcd(n,den);
   return m.ask({ask:`Express ${text} as a ${v?'fraction':'mixed number'} in its simplest form.`,answer:ans,extra:v?simple:asMixed,
    clue:'The number of decimal places tells you the denominator: 10, 100 or 1000.',start:`Write the digits after the point in ${text} over ${den}.`,
    steps:[['Write the decimal part as a fraction.',`${v?'':w+' and '}${n}/${den}`],[g>1?`Divide the top and bottom by ${g}.`:'It cannot be simplified further.',ans]],
    slips:[{value:v?fraction(n,den/10):`${w} ${fraction(n,den*10)}`,slip:'the wrong denominator was used',say:`${text} has ${count(dp,'decimal place')}, so use ${den}.`},...(v?[]:[{value:fraction(n,den),slip:'the whole number was left out',say:`Keep the whole number ${w}.`}]),...(g>1?[{value:v?`${n}/${den}`:`${w} ${n}/${den}`,slip:'the fraction was not simplified',say:'Divide the top and bottom by the same number.'}]:[])]});
  }},
 {id:'p6-weighted-groups',family:'fractions:F039',from:[706,55887],title:'Fractions of two groups put together',objective:'Find each group’s share of the whole before adding, comparing or finding the total.',skillIds:['P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(4);
   if(v===1){const red=m.r.pick([[1,4],[1,3],[2,5]]),white=m.r.pick([[1,2],[2,3],[3,4]]),pct=m.r.pick([60,70,80]),[a,b]=red,[c,d]=white;
    for(;;m.tick()){const T=m.r.int(2,12)*100,roses=T*(100-pct)/100,rest=roses*(b-a)/b,blue=rest*(d-c)/d;if(!Number.isInteger(blue))continue;
     return m.ask({ask:'How many flowers did the florist order?',context:[`${pct}% of the flowers a florist ordered were tulips. The rest were roses.`,`${a}/${b} of the roses were red. ${c}/${d} of the other roses were white and the rest were pink.`,`There were ${blue} pink roses.`],answer:T,
      clue:'Find what fraction of all the flowers the known group is. Work one step at a time.',start:`Find the fraction of the roses that were pink: (1 − ${a}/${b}) then take ${d-c}/${d} of that.`,
      steps:[['Fraction of the roses that were pink.',`${d-c}/${d} × ${b-a}/${b} = ${fraction((d-c)*(b-a),d*b)}`],['Find the number of roses.',`${fraction((d-c)*(b-a),d*b)} of the roses = ${blue}, so roses = ${roses}`],['Roses are the other part of the flowers.',`100% − ${pct}% = ${100-pct}%`],['Find all the flowers.',`${roses} ÷ ${100-pct} × 100 = ${T}`]],
      slips:[{value:roses,slip:'the number of roses was given',say:`Roses are only ${100-pct}% of the flowers.`},{value:roses*100/pct,slip:'the tulip percentage was used for roses',say:`Roses are ${100-pct}% of the flowers.`}]});}}
   const [n,d]=m.r.pick([[2,5],[3,5],[3,4],[1,3],[5,8]]),[a,b]=m.r.pick([[1,2],[1,4],[2,3],[3,5]]);let [c,e]=m.r.pick([[3,4],[1,3],[2,5],[5,6]]);if(a*e===c*b){c=1;e=5;}
   const D=d*lcm(b,e),g1=D*n/d*a/b,g2=D*(d-n)/d*c/e,part=g1+g2;
   if(v===0){return m.ask({ask:'What fraction of all the fish were left?',context:[`${n}/${d} of the fish in a shop were guppies. The rest were goldfish.`,`After some were sold, ${a}/${b} of the guppies and ${c}/${e} of the goldfish were left.`],answer:fraction(part,D),extra:simple,
     clue:'Find each kind’s share of all the fish first.',start:`Guppies left are ${a}/${b} of ${n}/${d} of all the fish.`,
     steps:[['Guppies left, out of all the fish.',`${a}/${b} × ${n}/${d} = ${fraction(g1,D)}`],['Goldfish left, out of all the fish.',`${c}/${e} × ${fraction(d-n,d)} = ${fraction(g2,D)}`],['Add them.',`${fraction(g1,D)} + ${fraction(g2,D)} = ${fraction(part,D)}`]],
     slips:[{value:fraction(a*e+c*b,b*e),slip:'the two fractions left were added straight away',say:'Each fraction is of a different group. Multiply by each group’s share first.'},{value:fraction(D-part,D),slip:'the fraction sold was given',say:'The question asks for the fraction left.'}]});}
   const k=m.r.int(2,6),context=[`${n}/${d} of the members of a club are adults. The rest are children.`,`${a}/${b} of the adults and ${c}/${e} of the children wear glasses.`];
   if(v===2){const T=D*k;return m.ask({ask:'How many members does the club have?',context:[...context,`${part*k} members wear glasses.`],answer:T,
     clue:'Find what fraction of all the members wear glasses.',start:`Find ${a}/${b} of ${n}/${d}, and ${c}/${e} of the fraction that are children.`,
     steps:[['Adults with glasses, out of all.',`${a}/${b} × ${n}/${d} = ${fraction(g1,D)}`],['Children with glasses, out of all.',`${c}/${e} × ${fraction(d-n,d)} = ${fraction(g2,D)}`],['Add to get the fraction with glasses.',fraction(part,D)],['Find the whole.',`${fraction(part,D)} of the members = ${part*k}, so all = ${T}`]],
     slips:[{value:D*k-part*k,slip:'the members without glasses were given',say:'The question asks for all the members.'}]});}
   const adults=D*n/d*k,kids=D*k-adults,withG=kids*c/e,diff=Math.abs(withG-(kids-withG)),moreWith=2*c>e;
   return m.ask({ask:`How many more children ${moreWith?'wear glasses than do not':'do not wear glasses than do'}?`,context:[...context,`${g1*k} adults wear glasses.`],answer:diff,
    clue:'Use the adults with glasses to find the whole club.',start:`${g1*k} adults are ${a}/${b} of the adults. Find the number of adults first.`,
    steps:[['Find the number of adults.',a===1?`${g1*k} × ${b} = ${adults}`:`${g1*k} ÷ ${a} × ${b} = ${adults}`],['Find the number of children.',n===1?`${adults} × ${d-n} = ${kids}`:`${adults} ÷ ${n} × ${d-n} = ${kids}`],['Find the children with and without glasses.',`${withG} with, ${kids-withG} without`],['Subtract.',`${Math.max(withG,kids-withG)} − ${Math.min(withG,kids-withG)} = ${diff}`]],
    slips:[{value:withG,slip:'only the children with glasses were counted',say:'Find the difference between the two groups of children.'},{value:kids,slip:'the number of children was given',say:'Now split the children and subtract.'}]});
  }},
 {id:'p6-overlap-shapes',family:'fractions:F013',from:[26498,73012],title:'Overlapping shapes',objective:'Count the overlap only once when finding areas and fractions of overlapping shapes.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(3);
   if(v===2){const s=2*m.r.int(3,12),sq=s*s,kind=m.r.int(0,2),h=s/2;
    const pic=figure(`Two identical squares of side ${s} cm overlap. One corner of the second square is at the centre of the first square. ${kind===0?'The overlapping part is shaded.':kind===1?'The parts that do not overlap are shaded.':''}`,[
     {k:'poly',p:rect(0,0,s,s),fill:kind===1?'shade':'none'},{k:'poly',p:rect(h,h,s,s),fill:kind===1?'shade':'none'},
     {k:'poly',p:rect(h,h,h,h),fill:kind===0?'shade':kind===1?'paper':'none'},{k:'dot',at:[h,h]},{k:'side',a:[0,0],b:[s,0],t:`${s} cm`,flip:true,bar:true}]);
    const ans=kind===0?'1/7':kind===1?'6/7':sq*7/4;
    return m.ask({ask:kind===2?'Find the area of the whole figure.':'What fraction of the whole figure is shaded?',context:[`Two identical squares of side ${s} cm overlap. A corner of one square is at the centre of the other.`],picture:pic,answer:ans,...(kind===2?{unit:'cm²'}:{extra:simple}),
     clue:'The overlap is part of both squares, so count it only once.',start:'Split one square into 4 small equal squares. The overlap is one of them.',
     steps:[['The overlap is 1/4 of a square.',`each square = 4 small squares`],['Count the small squares in the figure.','4 + 4 − 1 = 7'],...(kind===2?[['Find the area of one small square and multiply by 7.',`${h} × ${h} × 7 = ${sq*7/4}`] as [string,string]]:[[kind===0?'1 of the 7 small squares is shaded.':'6 of the 7 small squares are shaded.',String(ans)] as [string,string]])],
     slips:kind===2?[{value:2*sq,slip:'the overlap was counted twice',say:'Take the overlap away once.'},{value:sq*3/2,slip:'the overlap was taken away twice',say:'The overlap is still part of the figure. Count it once.'}]:[{value:kind===0?'1/8':'3/4',slip:'the overlap was counted twice',say:'The whole figure has 7 small squares, not 8.'}]});}
   const p=m.r.int(3,8),q=m.r.int(3,8),w=p/2,whole=p+q-1,u=m.r.int(2,9)*2,x=w-1;
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,w,2)},{k:'poly',p:rect(x,-1,q/2,2)},{k:'poly',p:rect(x,0,1,1),fill:'shade'},{k:'text',at:[.35,1.55],t:'A'},{k:'text',at:[x+q/2-.35,-.55],t:'B'}];
   const pic=figure(`Two rectangles, A and B, overlap. The overlapping part is shaded.`,items);
   const context=[`Two rectangles A and B overlap. The overlapping part is shaded.`,`The shaded part is 1/${p} of rectangle A and 1/${q} of rectangle B.`];
   if(v===0)return m.ask({ask:'What fraction of the whole figure is shaded?',context,picture:pic,answer:fraction(1,whole),extra:simple,
     clue:'Call the shaded part 1 unit. Find the units in each rectangle.',start:`Rectangle A is ${p} units and rectangle B is ${q} units.`,
     steps:[['Take the shaded part as 1 unit.',`A = ${p} units, B = ${q} units`],['Count the overlap once.',`${p} + ${q} − 1 = ${whole} units`],['Write the shaded fraction.',`1/${whole}`]],
     slips:[{value:fraction(1,p+q),slip:'the overlap was counted twice',say:'The shaded unit is in both rectangles. Count it once.'},{value:fraction(2,p+q),slip:'the overlap was shaded twice',say:'There is only 1 shaded unit.'}]});
   return m.ask({ask:'Find the area of the shaded part.',context:[...context,`The total area of the unshaded parts is ${u*(p+q-2)} cm².`],picture:pic,answer:u,unit:'cm²',
     clue:'Call the shaded part 1 unit. Then the unshaded parts are the other units of A and B.',start:'Use the two fractions to find how many units each rectangle has. The shaded part is 1 of them.',
     steps:[['Unshaded units in A and B.',`${p-1} + ${q-1} = ${p+q-2} units`],['Find 1 unit.',`${u*(p+q-2)} ÷ ${p+q-2} = ${u} cm²`]],
     slips:[{value:plain(Math.round(u*(p+q-2)/(p+q)*1000)/1000),slip:'the shaded units were not taken out',say:'Each rectangle has one unit that is shaded. Do not count it as unshaded.'},{value:u*(p+q-2)/(p+q-1),slip:'the units were miscounted',say:`The unshaded units are ${p-1} and ${q-1}.`}]});
  }},
 {id:'p6-closest-fraction',family:'fractions:F001',from:[3339,101556],title:'Fractions close to a target or between two others',objective:'Compare fractions with a common denominator to find the closest one or one that lies between.',skillIds:['P3.S.FRAC.03','P5.S.FRAC.04'],
  make:m=>{
   const D=m.r.pick([24,36,40,60]),dens=[2,3,4,5,6,8,9,10,12,15,18,20].filter(d=>D%d===0);
   const all=[...new Set(dens.flatMap(d=>Array.from({length:d-1},(_,i)=>(i+1)*D/d)))];
   if(m.variant(2)===0){for(;;m.tick()){const t=m.r.pick(all.filter(x=>x>D/5&&x<D*4/5)),four=m.r.shuffle(all.filter(x=>x!==t)).slice(0,4),dist=four.map(x=>Math.abs(x-t)),best=Math.min(...dist);
     if(dist.filter(x=>x===best).length>1||best>D/6)continue;const a=four[dist.indexOf(best)],T=fraction(t,D),list=four.map(x=>fraction(x,D));
     return m.choose({ask:`Which of these fractions is closest to ${T}?`,context:[list.join(', ')],answer:fraction(a,D),clue:'Change all the fractions to the same denominator and find the smallest difference.',start:`Change ${T} and the four fractions to denominator ${D}.`,
      steps:[['Use a common denominator.',`${T} = ${t}/${D}; ${four.map(x=>`${fraction(x,D)} = ${x}/${D}`).join(', ')}`],['Find the smallest difference.',`${Math.max(a,t)}/${D} − ${Math.min(a,t)}/${D} = ${best}/${D}`],['That fraction is closest.',fraction(a,D)]],
      slips:[{value:fraction(four[dist.indexOf(Math.max(...dist))],D),slip:'the fraction farthest away was chosen',say:'Closest means the smallest difference.'}]},list);}}
   for(;;m.tick()){const [lo,hi]=m.r.shuffle([...all]).slice(0,2).sort((a,b)=>a-b),inside=all.filter(x=>x>lo&&x<hi),outside=all.filter(x=>x<lo||x>hi);
    if(!inside.length||hi-lo>D/4||outside.length<3)continue;const a=m.r.pick(inside),below=m.r.shuffle(all.filter(x=>x<lo).slice(-4)),above=m.r.shuffle(all.filter(x=>x>hi).slice(0,4)),wrong=m.r.shuffle([...below.slice(0,2),...above.slice(0,2),...below.slice(2),...above.slice(2)].slice(0,3)),L=fraction(lo,D),H=fraction(hi,D);
    return m.choose({ask:`Which fraction is greater than ${L} but smaller than ${H}?`,answer:fraction(a,D),clue:'Change all the fractions to the same denominator, then compare the numerators.',start:`Change ${L} and ${H} to denominator ${D}.`,
     steps:[['Change the two ends.',`${L} = ${lo}/${D}, ${H} = ${hi}/${D}`],['Find the choice with a numerator between them.',`${fraction(a,D)} = ${a}/${D}`]],
     slips:wrong.map(x=>({value:fraction(x,D),slip:'it is outside the two ends',say:x<lo?`That is smaller than ${L}.`:`That is greater than ${H}.`}))},wrong.map(x=>fraction(x,D)));}
  }},
 {id:'p6-split-remainder',family:'fractions:F018',from:[4297,7270],title:'Share out what is left',objective:'Find the fraction that is left first, then take a fraction or ratio share of it.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const p=m.r.pick([3,4,5]),q=m.r.pick([6,8,10].filter(x=>x!==2*p)),[c,d]=m.r.pick([[1,2],[2,3],[3,4],[2,5]]),L=lcm(p,q),restU=L-L/p-L/q,k=d*m.r.int(2,6),T=L*k,rest=restU*k,sold=rest*c/d;
    return m.ask({ask:'How many mangoes were sold?',context:[`A fruit stall had ${T} fruits.`,`1/${p} of them were apples, 1/${q} of them were oranges and the rest were mangoes.`,`The stall sold ${c}/${d} of the mangoes.`],answer:sold,
     clue:'Find how many mangoes there were before taking the fraction sold.',start:`Find the numbers of apples and oranges out of ${T}.`,
     steps:[['Find the apples and oranges.',`${T} ÷ ${p} = ${T/p}, ${T} ÷ ${q} = ${T/q}`],['Find the mangoes.',`${T} − ${T/p} − ${T/q} = ${rest}`],['Find the number sold.',`${c}/${d} × ${rest} = ${sold}`]],
     slips:[{value:rest,slip:'all the mangoes were counted',say:`Only ${c}/${d} of the mangoes were sold.`},{value:T*c/d,slip:'the fraction was taken of all the fruits',say:'Take the fraction of the mangoes only.'}]});}
   if(v===1){const a=m.r.pick([3,4,5]),[b,c]=m.r.pick([[1,3],[2,5],[1,5],[3,7]]),k=m.r.int(2,9),rem=(a-1)*c*2*k,T=rem*a/(a-1),red=rem*b/c,blue=(rem-red)/2;
    return m.ask({ask:'How many red clips were there?',context:[`1/${a} of a box of clips were white. ${b}/${c} of the remaining clips were red.`,'The rest were blue and yellow, with the same number of each.',`There were ${blue} blue clips.`],answer:red,
     clue:'Start from the blue clips and work back through the remainder.',start:`Blue and yellow together are ${blue} × 2 clips.`,
     steps:[['Blue and yellow together.',`${blue} × 2 = ${2*blue}`],['They are the rest of the remainder.',`1 − ${b}/${c} = ${c-b}/${c} of the remainder`],['Find the remainder.',`${2*blue} ÷ ${c-b} × ${c} = ${rem}`],['Find the red clips.',`${b}/${c} × ${rem} = ${red}`]],
     slips:[{value:rem,slip:'the whole remainder was given',say:'Only part of the remainder is red.'},{value:T,slip:'all the clips were counted',say:'The question asks for red clips only.'}]});}
   const [n,d]=m.r.pick([[1,3],[2,5],[1,4],[3,8],[3,7]]),[x,y]=m.r.pick([[1,2],[2,3],[3,4],[1,4],[3,2],[4,5]]),ans=fraction((d-n)*y,d*(x+y));
   return m.ask({ask:'What fraction of all the pupils joined the drama club?',context:[`${n}/${d} of the pupils in a school joined the choir.`,`The rest joined either the band or the drama club, in the ratio ${x} : ${y}.`],answer:ans,extra:simple,
    clue:'Find the fraction that is left, then take drama’s share of that fraction.',start:`Fraction not in the choir: 1 − ${n}/${d}.`,
    steps:[['Fraction not in the choir.',`1 − ${n}/${d} = ${d-n}/${d}`],['Drama’s share of the rest.',`${y} out of ${x+y} = ${y}/${x+y}`],['Multiply.',`${y}/${x+y} × ${d-n}/${d} = ${ans}`]],
    slips:[{value:fraction(y,x+y),slip:'only the share of the remainder was given',say:'That is out of the rest. Now take it of the whole school.'},{value:fraction((d-n)*x,d*(x+y)),slip:'the band’s share was given',say:`Drama is the second part of the ratio: ${y}.`}]});
  }},
 {id:'p6-average-age-months',family:'new:average-age-months',from:[92942],title:'Average age in years and months',objective:'Change ages to months, find the average, and change back to years and months.',skillIds:['P6.S.AVG.01'],
  make:m=>{
   const n=m.r.pick([3,4]),names=m.r.shuffle([...NAMES]).slice(0,n),mean=m.r.int(100,140);
   let ages:number[]=[];for(;;m.tick()){ages=Array.from({length:n-1},()=>mean+m.r.int(-14,14));const last=n*mean-ages.reduce((s,x)=>s+x,0);if(Math.abs(last-mean)<=16){ages.push(last);break;}}
   const say=(t:number)=>`${Math.floor(t/12)} years${t%12?` ${count(t%12,'month')}`:''}`,total=n*mean;
   return m.choose({ask:`What is the average age of the ${n===3?'three':'four'} children?`,context:names.map((x,i)=>`${x} is ${say(ages[i])} old.`),answer:say(mean),
    clue:'There are 12 months in a year. Change every age to months first.',start:`Change each age to months, starting with ${say(ages[0])}.`,
    steps:[['Change the ages to months.',ages.join(', ')+' months'],['Add them and divide by the number of children.',`${total} ÷ ${n} = ${mean} months`],['Change back to years and months.',say(mean)]],
    slips:[{value:say(mean+2),slip:'a year may have been taken as 10 months',say:'A year has 12 months.'}]},[say(mean+2),say(mean-1),say(mean+1),say(mean+12)]);
  }},
 {id:'p6-shared-capacity',family:'new:shared-capacity',from:[29842],title:'Room for adults or children',objective:'Exchange adults for children using a fixed capacity, then find the room that is left.',skillIds:['P6.S.RATIO.02'],
  make:m=>{
   const [x,y]=m.r.pick([[2,3],[3,4],[4,5],[3,5]]),k=m.r.int(4,8),A=x*k,C=y*k,thing=m.r.pick(['bus','boat','cable car']),v=m.variant(2);
   const a=v?m.r.int(2,Math.floor(A/2)-1):x*m.r.int(1,Math.floor(k/2)),c=v?y*m.r.int(1,Math.floor(k/2)):m.r.int(2,Math.floor(C/2)-1);
   const used=v?c*x/y:a*y/x,ans=v?A-used-a:C-used-c,who=v?'adults':'children',other=v?'children':'adults';
   return m.ask({ask:`How many more ${who} can get on the ${thing}?`,context:[`A ${thing} can carry ${A} adults or ${C} children.`,`There are already ${a} adults and ${c} children on it.`],answer:ans,
    clue:`Change the ${other} on board into the number of ${who} that take up the same room.`,start:`${A} adults take the same room as ${C} children, so make this exchange as simple as you can.`,
    steps:[['Simplify the exchange.',`${x} adults = ${y} children`],[`Change the ${other} on board.`,v?`${c} children = ${used} adults`:`${a} adults = ${used} children`],['Take away everyone on board.',v?`${A} − ${used} − ${a} = ${ans}`:`${C} − ${used} − ${c} = ${ans}`]],
    slips:[{value:(v?A:C)-a-c,slip:'adults and children were counted as the same size',say:`An adult and a child do not take the same room. Change the ${other} first.`},{value:(v?A-a:C-c),slip:`the ${other} on board were left out`,say:`The ${other} take up room too.`}]});
  }},
 {id:'p6-three-part-ratio',family:'new:three-way-ratio',from:[41682],title:'Join two ratios into one',objective:'Make the shared quantity equal in two ratios to write one ratio of three.',skillIds:['P6.S.RATIO.02'],
  make:m=>{
   const coprime=()=>m.until(()=>[m.r.int(2,9),m.r.int(2,9)],([x,y])=>gcd(x,y)===1);
   const [[a,b],[c,d]]=m.until(()=>[coprime(),coprime()],([x,y])=>x[1]!==y[0]);
   const [n1,n2]=two(m.r),n3=m.r.pick(NAMES.filter(n=>n!==n1&&n!==n2)),item=m.r.pick(['stickers','marbles','stamps','cards']),L=lcm(b,c);
   const tri=(x:number,y:number,z:number)=>{const g=gcd(gcd(x,y),z);return `${x/g} : ${y/g} : ${z/g}`;},ans=tri(a*L/b,L,d*L/c);
   return m.choose({ask:`What is the ratio of ${n1}’s ${item} to ${n2}’s ${item} to ${n3}’s ${item}?`,context:[`The ratio of ${n1}’s ${item} to ${n2}’s ${item} is ${a} : ${b}.`,`The ratio of ${n2}’s ${item} to ${n3}’s ${item} is ${c} : ${d}.`],answer:ans,
    clue:'The person in both ratios must have the same number of units.',start:`${n2} is ${b} in one ratio and ${c} in the other. Find a common multiple.`,
    steps:[[`Make ${n2}’s number ${L} in both ratios.`,`${a*L/b} : ${L} and ${L} : ${d*L/c}`],['Join the two ratios.',ans]],
    slips:[{value:tri(a,b,d),slip:`${n2}’s units were not made equal`,say:`Make ${n2}’s number the same in both ratios first.`}]},[tri(a,b,d),tri(a,c,d),tri(a*c,b*c,d),tri(d*L/c,L,a*L/b),tri(a*L/b,L,d)]);
  }},
];
export default define(6,PATTERNS);
