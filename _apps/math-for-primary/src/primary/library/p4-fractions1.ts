import {define,type Pattern} from './define';
import {figure,table,type FigureItem} from './figure';
import {NAMES,gcd,mixed,num,plain,two,type Slip} from '../core/kit';

/** Primary 4 fractions and decimals: number lines, rounding, fractions of amounts, linked totals and transfers. */
const slip=(value:string|number,what:string,say:string):Slip=>({value,slip:what,say});
const asMixed={requireMixed:true,requireSimplified:true},simple={requireSimplified:true};
const fr=(n:number,d:number)=>`${n}/${d}`;
const cents=(c:number)=>(c/100).toFixed(2);
const coprimes=(d:number)=>Array.from({length:d-1},(_,i)=>i+1).filter(n=>gcd(n,d)===1);
const GOODS=['marbles','stickers','cards','stamps','beads','coins'];

/** A number line with equal spaces: labels under some marks and an arrow above the unknown one. */
function line(steps:number,labels:[number,string][],at:number,letter:string){
 const items:FigureItem[]=[{k:'line',p:[[0,0],[steps,0]]}];
 for(let i=0;i<=steps;i++)items.push({k:'line',p:[[i,-.25],[i,.25]]});
 for(const [i,t] of labels)items.push({k:'text',at:[i,-.85],t});
 items.push({k:'line',p:[[at,1.5],[at,.35]],arrow:true},{k:'text',at:[at,1.95],t:letter});
 return figure(`A number line with ${steps} equal spaces. Counting from the left end, which is mark 0, ${labels.map(([i,t])=>`mark ${i} is labelled ${t}`).join(' and ')}. An arrow labelled ${letter} points to mark ${at}.`,items);
}

const PATTERNS:Pattern[]=[
 {id:'p4-f1-number-line-mixed',family:'fractions:F006',from:[462,27572],title:'Mixed numbers on a number line',objective:'Find the size of one equal space on a number line and name a marked point, or the point halfway between two numbers, as a mixed number.',skillIds:['P4.S.FRAC.01','P4.S.FRAC.02'],
  make:m=>{
   const v=m.variant(3),letter=m.r.pick(['A','B','P','Q']);
   if(v===2){
    const d=m.r.pick([3,4,5,6,8,10]);
    const [n1,n2]=m.until(()=>{const w1=m.r.int(1,6),w2=w1+m.r.int(1,4);return [w1*d+m.r.pick(coprimes(d)),w2*d+m.r.pick(coprimes(d))] as [number,number];},([x,y])=>y>x&&(x+y)%(2*d)!==0);
    const s=n1+n2,ans=mixed(s,2*d),A=mixed(n1,d),B=mixed(n2,d);
    return m.ask({ask:`What mixed number is exactly halfway between ${A} and ${B} on a number line? Give your answer in its simplest form.`,answer:ans,extra:asMixed,
     clue:'The number halfway between two numbers is half of their sum.',start:`Change ${A} and ${B} to fractions with the same bottom number first.`,
     steps:[['Change both mixed numbers to improper fractions.',`${A} = ${fr(n1,d)}, ${B} = ${fr(n2,d)}`],['Add them.',`${fr(n1,d)} + ${fr(n2,d)} = ${fr(s,d)}`],['Halve the sum. Halving the fraction makes the bottom number twice as big.',`${fr(s,d)} ÷ 2 = ${fr(s,2*d)}`],['Write it as a mixed number.',`${fr(s,2*d)} = ${ans}`]],
     slips:[slip(mixed(s,d),'the sum was not halved','Halfway is half of the sum. Divide by 2.'),slip(mixed(n2-n1,2*d),'half of the gap was given','Half the gap is how far to go from the smaller number. Add it to the smaller number.')]});
   }
   const d=m.r.pick([3,4,5,6,8,10]),w=m.r.int(1,8),t=m.until(()=>m.r.int(1,2*d-1),x=>x!==d),n=w*d+t,ans=mixed(n,d);
   const labs:[number,string][]=v===0?[[0,String(w)],[2*d,String(w+2)]]:[[0,String(w)],[d,String(w+1)]];
   const first=v===0?[`There are ${2*d} equal spaces between ${w} and ${w+2}.`,`Two wholes make ${2*d} spaces, so one whole is ${d} spaces.`]:[`The marks ${w} and ${w+1} are ${d} equal spaces apart.`,`One whole is ${d} spaces.`];
   return m.ask({ask:`What mixed number does ${letter} show? Give your answer in its simplest form.`,context:['The marks on the number line are equally spaced.'],picture:line(2*d,labs,t,letter),answer:ans,extra:asMixed,
    clue:'Find how many equal spaces make one whole. Then count the spaces from a labelled mark.',start:v===0?`Work out how many spaces one whole has from the two labelled marks.`:`The labelled marks ${w} and ${w+1} are one whole apart. Count the spaces between them.`,
    steps:[[first[0],first[1]],[`So one space is 1/${d}. ${letter} is ${t} ${t===1?'space':'spaces'} to the right of ${w}.`,`${w} + ${fr(t,d)} = ${fr(n,d)}`],['Write it as a mixed number in simplest form.',`${fr(n,d)} = ${ans}`]],
    slips:[slip(mixed(w*2*d+t,2*d),'every space was taken as a part of one whole',`The spaces do not all make one whole. Find how many spaces make one whole first.`),slip(mixed((w+1)*d+t,d),'the wrong whole number was used',`Look at which whole number is just to the left of ${letter}.`)]});
  }},
 {id:'p4-f1-before-rounding',family:'decimals:F002',from:[30464,10353],title:'Numbers before rounding',objective:'Work out which numbers round to a given value, then pick the largest, the smallest or one that fits.',skillIds:['P4.S.DEC.04'],
  make:m=>{
   const v=m.variant(4),[thing,u,top]=m.r.pick([['mass of a durian','kg',4],['length of a plank','m',6],['amount of water in a tank','ℓ',60],['height of a plant','cm',60],['mass of a parcel','kg',20]] as [string,string,number][]);
   if(v===2){
    const n=m.r.int(2,top-1),f=(x:number)=>(x/10).toFixed(1),ans=f(n*10+4);
    return m.choose({ask:`Which of these is the greatest number that rounds to ${n}?`,context:[`The ${thing} is ${n} ${u} when rounded to the nearest whole number.`],answer:ans,
     clue:'A number rounds up to the next whole number when its tenths digit is 5 or more.',start:`Numbers from ${f(n*10-5)} up to a little below ${f(n*10+5)} round to ${n}. Which choices are in that range?`,
     steps:[[`Numbers with tenths 0 to 4 after ${n} round down to ${n}.`,`${n}.4 rounds to ${n}`],[`${f(n*10+5)} and above round up to ${n+1}.`,`${f(n*10+5)} → ${n+1}`],['Of the choices that round to the whole number, pick the greatest.',`${ans}`]],
     slips:[slip(f(n*10+5),'a number that rounds up was chosen',`${f(n*10+5)} rounds up to ${n+1}, not ${n}.`)]},[f(n*10+5),f(n*10+6),f(n*10+2)]);
   }
   const t=m.r.int(11,top*10-2),T=(t/10).toFixed(1),setup=`The ${thing} is ${T} ${u} when rounded to 1 decimal place.`;
   const c=(x:number)=>cents(t*10+x);
   if(v===0){
    const ans=c(4);
    return m.choose({ask:`Which of these is the largest number that rounds to ${T}?`,context:[setup],answer:ans,
     clue:'A number rounds up to the next tenth when its hundredths digit is 5 or more. So the largest number that rounds down to the tenth is just below that.',start:`${c(5)} has hundredths digit 5, so it rounds up. Which choices still round to ${T}?`,
     steps:[[`Numbers from ${c(-5)} up to ${c(4)} round to ${T}.`,`${c(4)} → ${T}`],[`${c(5)} and above round up to ${plain(t/10+.1)}.`,`${c(5)} → ${plain(t/10+.1)}`],['Of the choices that round to the same tenth, the largest is the answer.',`${ans}`]],
     slips:[slip(c(5),'a number that rounds up was chosen',`${c(5)} rounds up to ${plain(t/10+.1)}.`),slip(c(-1),'a number that fits but is not the largest',`${c(-1)} does round to ${T}, but there is a larger one that also does.`)]},[c(5),c(9),c(-1)]);
   }
   if(v===1){
    const ans=c(-5);
    return m.choose({ask:`Which of these is the smallest number that rounds to ${T}?`,context:[setup],answer:ans,
     clue:'A number rounds down to the tenth when its hundredths digit is 4 or less, and up when it is 5 or more. The smallest number that rounds up to the tenth has hundredths digit 5.',start:`${c(-6)} has hundredths digit 4 and rounds down. Which choices still round to ${T}?`,
     steps:[[`Numbers from ${c(-5)} up to ${c(4)} round to ${T}.`,`${c(-5)} → ${T}`],[`${c(-6)} and below round down to ${plain(t/10-.1)}.`,`${c(-6)} → ${plain(t/10-.1)}`],['Of the choices that round to the same tenth, the smallest is the answer.',`${ans}`]],
     slips:[slip(c(-6),'a number that rounds down was chosen',`${c(-6)} rounds down to ${plain(t/10-.1)}.`),slip(c(-4),'a number that fits but is not the smallest',`${c(-4)} does round to ${T}, but there is a smaller one that also does.`)]},[c(-6),c(-4),c(-9)]);
   }
   const r=m.r.pick([-4,-3,-2,-1,0,1,2,3,4]),ans=c(r),wrong=m.r.shuffle([c(6),c(-6),c(11),c(-11),c(15)]).slice(0,3);
   return m.choose({ask:'Which of these could be the number before it was rounded?',context:[setup],answer:ans,
    clue:'Round each choice to 1 decimal place and see which one gives the number in the question.',start:`Look at the hundredths digit of each choice. It decides whether the tenths digit stays or goes up.`,
    steps:[['Round each choice to 1 decimal place.',`${ans} → ${T}`],['The others round to a different tenth.',`${wrong[0]} → ${(Math.round(Number(wrong[0])*10+1e-9)/10).toFixed(1)}`]],
    slips:[]},wrong);
  }},
 {id:'p4-f1-fraction-then-difference',family:'fractions:F027',from:[94398],title:'A fraction of an amount, then a difference',objective:'Find a fraction of a known amount, then use how much more or less a second amount is.',skillIds:['P4.S.FRAC.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[a,b,c]=m.r.shuffle([...NAMES]).slice(0,3),sc=m.r.pick([
    {has:(x:string,w:number)=>`${x}'s mass is ${w} kg.`,part:(x:string,y:string,n:number,d:number)=>`${y}'s mass is ${fr(n,d)} of ${x}'s mass.`,rel:(z:string,y:string,k:number,low:boolean)=>`${z} is ${k} kg ${low?'lighter':'heavier'} than ${y}.`,unit:'kg',what:'mass'},
    {has:(x:string,w:number)=>`${x} has $${w}.`,part:(x:string,y:string,n:number,d:number)=>`${y} has ${fr(n,d)} of ${x}'s money.`,rel:(z:string,y:string,k:number,low:boolean)=>`${z} has $${k} ${low?'less':'more'} than ${y}.`,unit:'dollars',what:'money'},
    {has:(x:string,w:number)=>`${x}'s rope is ${w} cm long.`,part:(x:string,y:string,n:number,d:number)=>`${y}'s rope is ${fr(n,d)} as long as ${x}'s rope.`,rel:(z:string,y:string,k:number,low:boolean)=>`${z}'s rope is ${k} cm ${low?'shorter':'longer'} than ${y}'s rope.`,unit:'cm',what:'length'},
    {has:(x:string,w:number)=>`${x} has ${w} marbles.`,part:(x:string,y:string,n:number,d:number)=>`${y} has ${fr(n,d)} as many marbles as ${x}.`,rel:(z:string,y:string,k:number,low:boolean)=>`${z} has ${k} ${low?'fewer':'more'} marbles than ${y}.`,unit:'',what:'count'}]);
   const [d,s,n,k]=m.until(()=>{const d=m.r.pick([3,4,5,6,8]),s=m.r.int(4,15),n=m.r.int(2,d-1);return [d,s,n,m.r.int(2,Math.max(2,n*s-2))];},([d,s,n,k])=>{if(gcd(n,d)!==1)return false;const part=n*s,low=v!==1,other=low?part-k:part+k,ans=v===2?part+other:other;return k<part-1&&![d,s,n,k,d*s,part].includes(ans);});
   const W=d*s,part=n*s,low=v!==1,other=low?part-k:part+k,ans=v===2?part+other:other;
   const askText=v===2?(sc.what==='mass'?`What is the total mass of ${b} and ${c}?`:sc.what==='money'?`How much money do ${b} and ${c} have altogether?`:sc.what==='length'?`What is the total length of ${b}'s rope and ${c}'s rope?`:`How many marbles do ${b} and ${c} have altogether?`):(sc.what==='mass'?`What is ${c}'s mass?`:sc.what==='money'?`How much money does ${c} have?`:sc.what==='length'?`How long is ${c}'s rope?`:`How many marbles does ${c} have?`);
   const un=sc.unit==='dollars'?'':` ${sc.unit}`,mon=sc.unit==='dollars'?'$':'';
   return m.ask({ask:askText,context:[sc.has(a,W),sc.part(a,b,n,d),sc.rel(c,b,k,low)],unit:sc.unit||undefined,answer:ans,
    clue:`Find ${b}'s amount first. Then use how much more or less ${c} has.`,start:`Divide ${num(W)} into ${d} equal parts. ${b} has ${n} of those parts.`,
    steps:[[`Find 1/${d} of ${num(W)}.`,`${num(W)} ÷ ${d} = ${s}`],[`Find ${fr(n,d)} of ${num(W)}.`,`${n} × ${s} = ${part}`],[`${c} has ${low?'less':'more'}, so ${low?'subtract':'add'}.`,`${part} ${low?'−':'+'} ${k} = ${other}`],...(v===2?[[`Add ${b}'s and ${c}'s amounts.`,`${part} + ${other} = ${ans}`] as [string,string]]:[])],
    slips:[slip(part,`${c}'s change was left out`,`That is only ${b}'s amount. ${c} has ${low?'less':'more'} than that.`),slip(low?part+k:part-k,'the difference was used the wrong way round',`${c} has ${low?'less':'more'} than ${b}, so ${low?'subtract':'add'} ${mon}${k}${un}.`)]});
  }},
 {id:'p4-f1-three-decimal-total',family:'decimals:F010',from:[68456,32022],title:'Add three linked decimals and round',objective:'Use how much more, how many times or how much less to find three amounts in decimals, then add them and round the total.',skillIds:['P4.S.DEC.05','P4.S.DEC.06','P4.S.DEC.04'],
  make:m=>{
   const v=m.variant(3),sc=m.r.pick([
    {first:(x:string)=>`Ribbon A is ${x} m long.`,more:(e:string)=>`Ribbon B is ${e} m longer than Ribbon A.`,times:(k:number)=>`Ribbon C is ${k} times as long as Ribbon B.`,less:(e:string)=>`Ribbon C is ${e} m shorter than Ribbon B.`,ask:'What is the total length of the three ribbons?',unit:'m'},
    {first:(x:string)=>`Bag A has a mass of ${x} kg.`,more:(e:string)=>`Bag B is ${e} kg heavier than Bag A.`,times:(k:number)=>`Bag C is ${k} times as heavy as Bag B.`,less:(e:string)=>`Bag C is ${e} kg lighter than Bag B.`,ask:'What is the total mass of the three bags?',unit:'kg'},
    {first:(x:string)=>`Jug A holds ${x} ℓ of water.`,more:(e:string)=>`Jug B holds ${e} ℓ more than Jug A.`,times:(k:number)=>`Jug C holds ${k} times as much as Jug B.`,less:(e:string)=>`Jug C holds ${e} ℓ less than Jug B.`,ask:'How much water do the three jugs hold altogether?',unit:'ℓ'}]);
   const whole=v===2;
   const [X,e,k,e2]=m.until(()=>[m.r.int(105,395),m.r.int(11,89),m.r.int(2,3),m.r.int(11,89)],([X,e,k,e2])=>{
    const B=X+e;if(v===1&&B-e2<20)return false;const tot=v===1?X+B+(B-e2):X+B+k*B,r=tot%100;return r%10!==0&&r%10!==5&&r!==0&&(!whole||(r>=10&&(r<45||r>55)))&&tot<1000;});
   const B=X+e,C=v===1?B-e2:k*B,tot=X+B+C,dp=whole?0:1,ans=whole?Math.round(tot/100):Math.round(tot/10)/10;
   const third=v===1?sc.less(cents(e2)):sc.times(k);
   return m.ask({ask:`${sc.ask} Round your answer to ${whole?'the nearest whole number':'1 decimal place'}.`,context:[sc.first(cents(X)),sc.more(cents(e)),third],unit:sc.unit,answer:ans,
    clue:'Find the second amount, then the third, add all three, and round only at the end.',start:`The second amount is the first amount plus ${cents(e)}.`,
    steps:[['Find the second amount.',`${cents(X)} + ${cents(e)} = ${cents(B)}`],['Find the third amount.',v===1?`${cents(B)} − ${cents(e2)} = ${cents(C)}`:`${k} × ${cents(B)} = ${cents(C)}`],['Add the three amounts.',`${cents(X)} + ${cents(B)} + ${cents(C)} = ${cents(tot)}`],[`Round to ${whole?'the nearest whole number':'1 decimal place'}.`,`${cents(tot)} ≈ ${ans.toFixed(dp)}`]],
    slips:[slip(tot/100,'the total was not rounded','The question asks you to round the total.'),slip(whole?Math.floor(tot/100):Math.floor(tot/10)/10,'the total was cut off instead of rounded','Look at the next digit. If it is 5 or more, round up.'),slip(whole?Math.round((X+B)/100):Math.round((X+B)/10)/10,'the third amount was left out','There are three amounts to add.')]});
  }},
 {id:'p4-f1-total-with-multiple',family:'fractions:F033',from:[106448,72155],title:'A total when one amount is a multiple or fraction of others',objective:'Find an amount that is a number of times as much, or a fraction of two amounts together, and add it to the others.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3);
   if(v===1){
    const sc=m.r.pick([{head:['Book','Number of students'],names:['Fiction','Non-fiction','Self-help'],cap:'Books read by the students in a class',who:'students',verb:'read',ctx:'Each student reads only one type of book.'},{head:['Game','Number of children'],names:['Football','Basketball','Badminton'],cap:'Games chosen by the children in a club',who:'children',verb:'chose',ctx:'Each child chooses only one game.'}]);
    const d=m.r.pick([2,3,4,5]),s=m.r.int(3,9),S=d*s,F=m.r.int(2,S-2),N=S-F,ans=S+s;
    return m.ask({ask:`How many ${sc.who} are there altogether?`,context:[sc.ctx,`The number of ${sc.who} who ${sc.names[2].toLowerCase().includes('self')?'read self-help books':'chose '+sc.names[2].toLowerCase()} is ${d===2?'half':fr(1,d)} of the number who ${sc.names[2].toLowerCase().includes('self')?'read fiction and non-fiction books':`chose ${sc.names[0].toLowerCase()} and ${sc.names[1].toLowerCase()}`} together.`],
     picture:table(sc.cap,sc.head,[[sc.names[0],F],[sc.names[1],N],[sc.names[2],'?']]),answer:ans,
     clue:'Add the two known groups first. The third group is a fraction of that sum.',start:`Add ${F} and ${N}. Then take ${d===2?'half':fr(1,d)} of the sum.`,
     steps:[['Add the first two groups.',`${F} + ${N} = ${S}`],[`Find ${d===2?'half':fr(1,d)} of the sum for the third group.`,`${S} ÷ ${d} = ${s}`],['Add all three groups.',`${S} + ${s} = ${ans}`]],
     slips:[slip(s,'only the third group was found','That is just the third group. Add the other two groups.'),slip(S,'the third group was left out','Add the third group too.')]});
   }
   const d=m.r.pick([3,4,5,6,8,10]);
   const [A,K]=m.until(()=>[m.r.int(1,d-1),m.r.int(2,5)],([x,y])=>(x*(y+1))%d!==0&&x*(y+1)>d&&gcd(x,d)===1);
   const [p,q]=two(m.r),sc=m.r.pick([{go:'walked',u:'km',far:'far'},{go:'cycled',u:'km',far:'far'}]),ans=mixed(A*(K+1),d);
   return m.ask({ask:`What is the total distance that the two children covered? Give your answer as a mixed number in its simplest form.`,context:[`${p} ${sc.go} ${fr(A,d)} ${sc.u}.`,`${q} ${sc.go} ${K} times as ${sc.far} as ${p}.`],unit:sc.u,answer:ans,extra:asMixed,
    clue:'Find the second distance first. Then add the two distances.',start:`${q}'s distance is ${K} groups of ${fr(A,d)} km.`,
    steps:[[`Find ${q}'s distance.`,`${K} × ${fr(A,d)} = ${fr(K*A,d)}`],['Add the two distances.',`${fr(A,d)} + ${fr(K*A,d)} = ${fr(A*(K+1),d)}`],['Write it as a mixed number.',`${fr(A*(K+1),d)} = ${ans}`]],
    slips:[slip(mixed(K*A,d),`only ${q}'s distance was given`,`That is ${q}'s distance. Add ${p}'s distance too.`),slip(mixed(A*(K+1),d*(K+1)),'the bottom number was multiplied too','Only the top number is multiplied. The bottom number stays the same.')]});
  }},
 {id:'p4-f1-pieces-from-length',family:'fractions:F029',from:[111045,114463],title:'How many equal pieces or boxes',objective:'Count how many pieces of a unit fraction make a whole number or mixed number, or divide what is kept after giving away a fraction, to count equal pieces or boxes.',skillIds:['P4.S.FRAC.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[p]=two(m.r);
   if(v===0){
    const b=m.r.pick([2,3,4,5,6,8]),T=m.r.int(2,12),ans=T*b;
    return m.ask({ask:`How many pieces can ${p} cut?`,context:[`${p} has ${T} m of rope.`,`${p} cuts it into pieces. Each piece is 1/${b} m long.`],answer:ans,
     clue:`Find how many pieces of 1/${b} m are in 1 m. Then find how many are in ${T} m.`,start:`How many pieces of 1/${b} m make 1 m? Then how many make ${T} m?`,
     steps:[[`Each metre makes ${b} pieces of 1/${b} m.`,`1 m → ${b} pieces`],[`Find the pieces in ${T} m.`,`${T} × ${b} = ${ans}`]],
     slips:[slip(T,'the length was given as the number of pieces',`Each metre makes ${b} pieces, not 1 piece.`),slip(Math.round(T/b*100)/100,'the length was divided by the number of parts',`Each metre makes ${b} pieces, so multiply.`)]});
   }
   if(v===1){
    const d=m.r.pick([3,4,5,6,8]),[n,s,box]=m.until(()=>[m.r.int(1,d-1),m.r.int(5,30),m.r.pick([4,5,6,8,10])] as [number,number,number],([n,s,box])=>gcd(n,d)===1&&(s*(d-n))%box===0&&![d,n,s,box,d-n,d*s,s*(d-n)].includes(s*(d-n)/box));
    const T=d*s,left=s*(d-n),ans=left/box,it=m.r.pick(['cakes','cookies','buns','muffins']);
    return m.ask({ask:`How many boxes does ${p} pack?`,context:[`${p} baked ${num(T)} ${it}.`,`${p} gave ${fr(n,d)} of them to relatives.`,`${p} packed the rest into boxes of ${box}.`],answer:ans,
     clue:'Find how many are left after giving some away. Then put them into groups of the box size.',start:`${p} gave away ${n} of ${d} equal parts, so ${d-n} of the ${d} parts are left.`,
     steps:[[`Find 1/${d} of ${num(T)}.`,`${num(T)} ÷ ${d} = ${s}`],[`Find how many are left, ${d-n} parts.`,`${d-n} × ${s} = ${left}`],['Pack them into boxes.',`${left} ÷ ${box} = ${ans}`]],
     slips:[slip(T*n/d/box,'the number given away was packed','Pack the ones that are left, not the ones given away.'),slip(left,'the number left was not put into boxes',`Divide the ${left} by ${box}.`)]});
   }
   const c=m.r.pick([4,6,8,10]),ds=[2,3,4,5].filter(x=>c%x===0&&x>1),d=m.r.pick(ds),w=m.r.int(1,4),r=m.r.pick(coprimes(d)),T=w*d+r,ans=T*c/d,it=m.r.pick(['juice','milk','soup']);
   return m.ask({ask:`How many cups can be filled?`,context:[`A jug has ${mixed(T,d)} ℓ of ${it}.`,`Each cup holds 1/${c} ℓ.`],answer:ans,
    clue:`There are ${c} cups in each litre. Find how many litres there are altogether first.`,start:`Write ${mixed(T,d)} ℓ as a fraction with ${d} on the bottom.`,
    steps:[[`Change ${mixed(T,d)} to a fraction.`,`${mixed(T,d)} = ${fr(T,d)}`],[`Each litre fills ${c} cups. Multiply by ${c}.`,`${fr(T,d)} × ${c} = ${ans}`]],
    slips:[slip(w*c,'the fraction part was left out','The jug also has some extra juice more than whole litres.'),slip(Math.round(T/d/c*100)/100,'the litres were divided by the number of cups',`Each litre fills ${c} cups, so multiply.`)]});
  }},
 {id:'p4-f1-fixed-payment-balance',family:'fractions:F023',from:[103136,105542],title:'A fixed payment between two fractions',objective:'Find the fraction that a fixed amount stands for, then find the whole or the amount spent.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3),[a]=two(m.r);
   if(v===0){
    const c=m.r.pick([3,4,5,6]),s=m.r.int(6,20),T=c*s,L=m.r.int(2,(c-1)*s-3),ans=T-L-s,it=m.r.pick(GOODS);
    return m.ask({ask:`How many ${it} did ${a} sell?`,context:[`${a} had ${T} ${it}.`,`${a} lost ${L} ${it} and sold some.`,`The number left was ${fr(1,c)} of the number ${a} had at first.`],answer:ans,
     clue:'Find how many were left. Then take the lost ones and the left ones away from the start.',start:`Find ${fr(1,c)} of ${T} to see how many were left.`,
     steps:[[`Find how many were left.`,`${T} ÷ ${c} = ${s}`],['Add the ones lost and the ones left.',`${L} + ${s} = ${L+s}`],['The rest were sold.',`${T} − ${L+s} = ${ans}`]],
     slips:[slip(T-L,'the ones left were not taken away','Some were left over too. Take those away.'),slip(s,'the number left was given','That is how many were left. Find how many were sold.')]});
   }
   const d=m.r.pick([5,6,8,10]),[x,y]=m.until(()=>[m.r.int(1,d-2),m.r.int(1,d-2)] as [number,number],([x,y])=>x+y<=d-1&&gcd(x,d)===1&&gcd(y,d)===1),u=m.r.int(4,24),N=u*(d-x-y),W=u*d,spent=W-u*y,thing=m.r.pick(['a bag','a book set','a jacket','a pair of shoes']);
   return m.ask({ask:v===1?`How much money did ${a} have at first?`:`How much money did ${a} spend altogether?`,context:[`${a} had some money.`,`${a} spent ${fr(x,d)} of the money on ${thing}.`,`Then ${a} paid $${N} for a bill.`,`After that, ${fr(y,d)} of the money was left.`],unit:'dollars',answer:v===1?W:spent,
    clue:'The bill is the part of the money that is not the first purchase and not what is left.',start:`The whole money is ${d} parts. How many parts were used for ${thing}, and how many were left?`,
    steps:[[`Find the parts for the bill.`,`${d} − ${x} − ${y} = ${d-x-y} parts`],['Find one part.',`$${N} ÷ ${d-x-y} = $${u}`],['Find all the money.',`${d} × $${u} = $${W}`],...(v===2?[[`Find what was left, then take it away.`,`$${W} − ${y} × $${u} = $${spent}`] as [string,string]]:[])],
    slips:[slip(u,'one part was given','That is one part. Find the whole money.'),slip(v===1?spent:W,v===1?'the money spent was given':'the money at first was given',v===1?'That is how much was spent. The question asks for the money at first.':'That is the money at first. Take away the money that was left.')]});
  }},
 {id:'p4-f1-equal-start-transfer',family:'fractions:F040',from:[105587,81767],title:'Equal at first, then one gives some away',objective:'Use the fact that giving some away changes the gap by twice as much to find what each has in the end.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),it=m.r.pick(GOODS),k=m.r.pick([2,3,4,5]);
   const [U,X]=m.until(()=>{const U=m.r.int(4,30);return [U,U*(k-1)/2] as [number,number];},([,X])=>Number.isInteger(X)&&X>=2);
   const first=m.r.pick([0,1]),text=first?`${b} then had ${k} times as many ${it} as ${a}.`:`${a} then had ${fr(1,k)} as many ${it} as ${b}.`;
   const ans=v===0?U:v===1?U*(k+1):U+X;
   return m.ask({ask:v===0?`How many ${it} did ${a} have in the end?`:v===1?`How many ${it} did they have altogether?`:`How many ${it} did each of them have at first?`,context:[`${a} and ${b} had the same number of ${it} at first.`,`${a} gave ${X} ${it} to ${b}.`,text],answer:ans,
    clue:`Giving ${X} changes ${a}'s number and ${b}'s number by ${X} each, in opposite ways.`,start:`${b} has ${X} more and ${a} has ${X} fewer than before. How big is the gap between them now?`,
    steps:[['Find the gap in the end.',`${X} + ${X} = ${2*X}`],[`${a} has 1 unit and ${b} has ${k} units, so the gap is ${k-1} units.`,`${k-1} units = ${2*X}`],['Find 1 unit.',`${2*X} ÷ ${k-1} = ${U}`],...(v===0?[]:v===1?[[`Add ${a}'s and ${b}'s units.`,`${k+1} × ${U} = ${ans}`] as [string,string]]:[[`${a} had ${X} more at first.`,`${U} + ${X} = ${ans}`] as [string,string]])],
    slips:[slip(2*X,'the gap was given','That is the gap in the end. Find the size of one unit first.'),slip(U+X,v===0?`the number ${a} had at first was given`:'the number at first was used',v===0?`That is what ${a} had at first. ${a} gave away ${X}.`:'Check what the question asks for.')].filter(s=>String(s.value)!==String(ans))});
  }},
 {id:'p4-f1-whole-divided-decimal',family:'decimals:F006',from:[95745],title:'Divide a whole number to get a decimal',objective:'Divide a whole number by a one-digit number, carrying on into tenths and hundredths when there is a remainder.',skillIds:['P4.S.DEC.07'],
  make:m=>{
   const v=m.variant(3),d=m.r.pick([2,4,5]),n=m.until(()=>m.r.int(5,99),x=>x%d!==0&&x>d),q=Math.floor(n/d),r=n%d,ans=n/d,[p]=two(m.r),money=v===2,P=money?'$':'';
   const shown=money?ans.toFixed(2):plain(ans);
   const steps:[string,string][]=[['Divide the ones.',`${P}${n} ÷ ${d} = ${P}${q} remainder ${P}${r}`],[money?'Share the remainder too, as cents.':'Share the remainder too, as tenths, hundredths and so on.',`${r} ÷ ${d} = ${money?'$'+(r/d).toFixed(2):plain(r/d)}`],['Add the two parts.',`${P}${q} + ${money?'$'+(r/d).toFixed(2):plain(r/d)} = ${P}${shown}`]];
   const slips=[slip(`${q} r ${r}`,'the remainder was left as a remainder','Keep dividing. Write a decimal point and zeros so the remainder can be shared.'),slip(`${q}.${r}`,'the remainder was written after the decimal point',`The remainder ${r} is ${r} whole ${money?'dollars':'ones'} still to be shared, not ${r} ${money?'cents':'tenths'}.`)];
   if(v===0)return m.ask({ask:`Find the value of ${n} ÷ ${d}. Give your answer as a decimal.`,answer:ans,clue:'Divide the whole numbers first. Then carry on dividing the remainder using tenths and hundredths.',start:`${n} ÷ ${d} has ${q} ones. What is the remainder?`,steps,slips});
   if(v===1)return m.ask({ask:'What is the length of each piece?',context:[`${p} cuts a ${n} m ribbon into ${d} equal pieces.`],unit:'m',answer:ans,clue:'Share the whole length equally. If the metres do not share exactly, share the rest as a decimal.',start:`${n} ÷ ${d} gives ${q} whole metres and a remainder of ${r} m.`,steps,slips});
   return m.ask({ask:'How much money does each child get?',context:[`${d} children share $${n} equally.`],unit:'dollars',answer:ans,clue:'Share the dollars equally. The remainder is shared as cents.',start:`${n} ÷ ${d} gives $${q} each and $${r} left over.`,steps,slips});
  }},
 {id:'p4-f1-category-fraction',family:'fractions:F044',from:[30487],title:'What fraction of the group',objective:'Find the total from counts and write one category as a fraction of the whole group in simplest form.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const col=m.r.shuffle(['red','blue','green','yellow','white']).slice(0,3),it=m.r.pick(['marbles','beads','buttons']),[a]=two(m.r);
    const [R,d,G]=m.until(()=>[m.r.int(14,40),m.r.int(2,10),m.r.int(5,30)] as [number,number,number],([R,d,G])=>{const B=R-d,T=R+B+G;return B>2&&gcd(B,T)>1&&B/T!==1/2&&T<120;});
    const B=R-d,T=R+B+G,g=gcd(B,T),ans=`${B/g}/${T/g}`;
    return m.ask({ask:`What fraction of the ${it} are ${col[1]}? Give your answer in its simplest form.`,context:[`${a} has ${R} ${col[0]} ${it}.`,`${a} has ${d} fewer ${col[1]} ${it} than ${col[0]} ${it}.`,`${a} has ${G} ${col[2]} ${it}.`],answer:ans,extra:simple,
     clue:'Find how many of each colour there are, then the total. The fraction is the count of one colour over the total.',start:`Find how many ${col[1]} ${it} there are: ${R} take away ${d}.`,
     steps:[[`Find the number of ${col[1]} ${it}.`,`${R} − ${d} = ${B}`],['Find the total.',`${R} + ${B} + ${G} = ${T}`],[`Write ${col[1]} out of the total.`,`${B}/${T}`],['Simplify.',`${B}/${T} = ${ans}`]],
     slips:[slip(`${B}/${T}`,'the fraction was not simplified',`Divide the top and bottom by ${g}.`),slip(`${B}/${R+G}`,`only some ${it} were counted in the total`,'The total is every colour added together.')]});
   }
   const [h1,h2,h3,h4]=m.r.pick([['Cats','Dogs','Fish','Birds'],['Apples','Oranges','Pears','Plums'],['Girls','Boys','Teachers','Parents']]);
   const [x1,x2,x3,x4]=m.until(()=>[m.r.int(3,24),m.r.int(3,24),m.r.int(3,24),m.r.int(3,24)] as number[],([a,b,c,d])=>{const T=a+b+c+d,i=c;return gcd(i,T)>1&&T<110&&new Set([a,b,c,d]).size===4;});
   const T=x1+x2+x3+x4,g=gcd(x3,T),ans=`${x3/g}/${T/g}`;
   return m.ask({ask:`What fraction of the group is ${h3.toLowerCase()}? Give your answer in its simplest form.`,picture:table('Numbers in a group',['Kind','Number'],[[h1,x1],[h2,x2],[h3,x3],[h4,x4]]),context:['The table shows the number of each kind in a group.'],answer:ans,extra:simple,
    clue:'Add all the groups to find the total. The fraction is the number in one group over the total.',start:`Add the four numbers in the table to find the total.`,
    steps:[['Find the total.',`${x1} + ${x2} + ${x3} + ${x4} = ${T}`],[`Write ${h3.toLowerCase()} out of the total.`,`${x3}/${T}`],['Simplify.',`${x3}/${T} = ${ans}`]],
    slips:[slip(`${x3}/${T}`,'the fraction was not simplified',`Divide the top and bottom by ${g}.`),slip(`${x3}/${T-x3}`,'the group was compared with the rest instead of the whole','The bottom number is the whole group, with every kind counted.')]});
  }},
 {id:'p4-f1-qualifying-counts',family:'fractions:F034',from:[52786],title:'Fractions of two groups, then compare',objective:'Find a fraction of each of two groups, then find how many more one has or how many do not qualify.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(2),[verb,neg]=m.r.pick([['wear spectacles','do not wear spectacles'],['come to school by bus','do not come to school by bus'],['are in the choir','are not in the choir']]);
   const [d1,d2,n1,n2,G,B]=m.until(()=>{const d1=m.r.pick([2,3,4,6]),d2=m.r.pick([3,4,5,8]);return [d1,d2,m.r.int(1,d1-1),m.r.int(1,d2-1),d1*m.r.int(2,9),d2*m.r.int(2,8)] as number[];},([d1,d2,n1,n2,G,B])=>gcd(n1,d1)===1&&gcd(n2,d2)===1&&Math.abs(n1*G/d1-n2*B/d2)>=1);
   const g=n1*G/d1,b=n2*B/d2,more=b>g,ans=v===0?Math.abs(b-g):G+B-g-b;
   return m.ask({ask:v===0?`How many more ${more?'boys':'girls'} than ${more?'girls':'boys'} ${verb}?`:`How many pupils in the class ${neg}?`,context:[`A class has ${G} girls and ${B} boys.`,`${fr(n1,d1)} of the girls and ${fr(n2,d2)} of the boys ${verb}.`],answer:ans,
    clue:'Find the number of girls and the number of boys that fit, using each group\'s own fraction.',start:`Find ${fr(n1,d1)} of ${G}, then ${fr(n2,d2)} of ${B}.`,
    steps:[[`Find the girls who ${verb}.`,`${G} ÷ ${d1} × ${n1} = ${g}`],[`Find the boys who ${verb}.`,`${B} ÷ ${d2} × ${n2} = ${b}`],...(v===0?[[`Find the difference.`,`${Math.max(g,b)} − ${Math.min(g,b)} = ${ans}`] as [string,string]]:[[`Add those who ${verb}. Take them away from all the pupils.`,`${G} + ${B} − (${g} + ${b}) = ${ans}`] as [string,string]])],
    slips:[v===0?slip(g+b,'the two numbers were added','You need how many more, so find the difference.'):slip(g+b,`the number who ${verb} was given`,'That is how many do. The question asks how many do not.')]});
  }},
 {id:'p4-f1-gap-after-selling',family:'fractions:F038',from:[70773],title:'The gap changes when a fraction is used',objective:'Use how much the gap between two amounts grows to find the fraction that was taken, and so the amount at first.',skillIds:['P4.S.FRAC.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),it=m.r.pick(GOODS),verb=m.r.pick(['gave away','sold','lost']);
   const [d,n,s,g]=m.until(()=>{const d=m.r.pick([3,4,5,6,8]);return [d,m.r.int(1,d-1),m.r.int(3,18),m.r.int(5,60)] as number[];},([d,n])=>gcd(n,d)===1);
   const B0=d*s,loss=n*s,e=g+loss,ans=v===0?B0:v===1?B0+g:B0-loss;
   return m.ask({ask:v===0?`How many ${it} did ${b} have at first?`:v===1?`How many ${it} did ${a} have?`:`How many ${it} did ${b} have left?`,context:[`${a} had ${g} more ${it} than ${b}.`,`${b} ${verb} ${fr(n,d)} of the ${it} ${b} had.`,`Then ${a} had ${e} more ${it} than ${b}.`],answer:ans,
    clue:`${a} did not change. The gap grew by exactly the amount ${b} ${verb}.`,start:`By how much did the gap grow, from ${g} to ${e}?`,
    steps:[[`Find how much the gap grew. This is the amount ${b} ${verb}.`,`${e} − ${g} = ${loss}`],[`${loss} is ${fr(n,d)} of ${b}'s ${it}. Find 1/${d}.`,`${loss} ÷ ${n} = ${s}`],[`Find all ${b}'s ${it} at first.`,`${d} × ${s} = ${B0}`],...(v===0?[]:v===1?[[`${a} had ${g} more.`,`${B0} + ${g} = ${ans}`] as [string,string]]:[[`Take away what ${b} ${verb}.`,`${B0} − ${loss} = ${ans}`] as [string,string]])],
    slips:[slip(loss,'the amount the gap grew was given','That is the part ${b} lost. It is only some of the ${it}.'.replace('${b}',b).replace('${it}',it)),slip(g,'the first gap was given','That is the first gap. Look at how the gap changed.')].filter(s=>String(s.value)!==String(ans))});
  }},
 {id:'p4-f1-tenths-hundredths',family:'fractions:F005',from:[94409],title:'Tenths and hundredths together',objective:'Change tenths and hundredths to hundredths, then find their sum or difference as a mixed number or a decimal.',skillIds:['P4.S.DEC.03','P4.S.FRAC.04','P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(4),[x,y]=m.until(()=>[m.r.int(11,39),m.r.int(11,99)] as [number,number],([x,y])=>y%10!==0&&(10*x-y)%100!==0&&(10*x+y)%100!==0&&10*x-y>100),sub=v!==1,tot=sub?10*x-y:10*x+y,word=sub?'difference':'sum';
   const dec=v===3,ans=dec?tot/100:mixed(tot,100);
   return m.ask({ask:`Find the ${word} between ${x} tenths and ${y} hundredths. Give your answer ${dec?'as a decimal':'as a mixed number in its simplest form'}.`.replace('sum between','sum of'),answer:ans,...(dec?{}:{extra:asMixed}),
    clue:'Tenths and hundredths cannot be added or subtracted until they are the same kind. 1 tenth is 10 hundredths.',start:`Change ${x} tenths to hundredths by multiplying by 10.`,
    steps:[[`Change ${x} tenths to hundredths.`,`${x} tenths = ${10*x} hundredths`],[`${sub?'Subtract':'Add'}.`,`${10*x} ${sub?'−':'+'} ${y} = ${tot} hundredths`],[dec?'Write it as a decimal.':'Write it as a mixed number in simplest form.',dec?`${tot}/100 = ${plain(tot/100)}`:`${fr(tot,100)} = ${ans}`]],
    slips:[slip(dec?(sub?(x-y)/100:(x+y)/100):mixed(sub?x-y:x+y,100),'tenths and hundredths were treated as the same','1 tenth is 10 hundredths. Change to hundredths first.')].filter(s=>String(s.value)!==String(ans))});
  }},
 {id:'p4-f1-longest-shortest',family:'fractions:F005',from:[37756],title:'Longest and shortest of three mixed numbers',objective:'Compare three mixed numbers with different bottom numbers, then find how much longer one is or their total.',skillIds:['P4.S.FRAC.04','P4.S.FRAC.01'],
  make:m=>{
   const v=m.variant(2),d=m.r.pick([4,6,8,10,12]),e=d/2,[p]=two(m.r),cols=m.r.shuffle(['blue','red','green','yellow']).slice(0,3);
   const [x,y,ne]=m.until(()=>[m.r.int(2,9)*d+m.r.pick(coprimes(d)),m.r.int(2,9)*d+m.r.pick(coprimes(d)),m.r.int(2,9)*e+m.r.pick(coprimes(e))] as number[],([x,y,ne])=>{const z=ne*2,vals=[x,y,z],hi=Math.max(...vals),lo=Math.min(...vals);return new Set(vals).size===3&&(hi-lo)>d&&(hi-lo)%d!==0&&(v===0||(hi+lo)%d!==0);});
   const z=ne*2,vals=[x,y,z],hi=Math.max(...vals),lo=Math.min(...vals),diff=hi-lo,sum=hi+lo,ans=v===0?mixed(diff,d):mixed(sum,d);
   const show=[mixed(x,d),mixed(y,d),mixed(ne,e)];
   return m.ask({ask:v===0?`Find the difference between the longest and the shortest ribbon. Give your answer as a mixed number in its simplest form.`:`What is the total length of the longest and the shortest ribbon? Give your answer as a mixed number in its simplest form.`,context:[`${p} had ${show[0]} m of ${cols[0]} ribbon, ${show[1]} m of ${cols[1]} ribbon and ${show[2]} m of ${cols[2]} ribbon.`],unit:'m',answer:ans,extra:asMixed,
    clue:'Change all three lengths so that they have the same bottom number. Then compare them.',start:`Change ${show[2]} so that its bottom number is ${d}, like the others.`,
    steps:[[`Write each length with ${d} on the bottom.`,`${fr(x,d)}, ${fr(y,d)}, ${fr(z,d)}`],[`The longest is ${fr(hi,d)} and the shortest is ${fr(lo,d)}.`,`${fr(hi,d)} and ${fr(lo,d)}`],[v===0?'Subtract the shortest from the longest.':'Add the longest and the shortest.',v===0?`${fr(hi,d)} − ${fr(lo,d)} = ${fr(diff,d)}`:`${fr(hi,d)} + ${fr(lo,d)} = ${fr(sum,d)}`],['Write it as a mixed number.',`${fr(v===0?diff:sum,d)} = ${ans}`]],
    slips:[slip(v===0?mixed(sum,d):mixed(diff,d),v===0?'the lengths were added':'the lengths were subtracted',v===0?'Difference means subtract.':'Total means add.')]});
  }},
];
export default define(4,PATTERNS);
