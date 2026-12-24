import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem} from './figure';
import {NAMES,fraction,gcd,lcm,num,two,type Slip} from '../core/kit';

/** Algebra and whole numbers: the less common question types found in later reading. */
const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const MONTHS:[string,number][]=[['March',31],['April',30],['May',31],['June',30],['July',31],['August',31]];
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const expr=(a:number,b:number)=>b?`${a}y ${b>0?'+':'−'} ${Math.abs(b)}`:`${a}y`;

const PATTERNS:Pattern[]=[
 {id:'p6-closest-container-totals',family:'read:p6-089',from:[19906,39891],title:'Two container totals that are nearly equal',objective:'Try the ways of choosing two kinds of containers, or turn a ratio of totals into a ratio of containers.',skillIds:['P6.S.RATIO.05','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),[thing,box,who]=m.r.pick([['clips','container',m.r.pick(NAMES)],['pens','bag',m.r.pick(NAMES)],['cards','packet',m.r.pick(NAMES)]] as const);
   const colours=['red','blue','green'],head=['Colour of '+box,`Number of ${thing} in each ${box}`];
   if(v<2){
    const {sizes,n,diffs,best}=m.until(()=>{const sizes=m.r.shuffle([15,20,25,30,35,40,45,50,60]).slice(0,3),n=m.r.int(7,12),diffs=Array.from({length:n-1},(_,i)=>Math.abs(sizes[0]*(i+1)-sizes[2]*(n-i-1)));return {sizes,n,diffs,best:Math.min(...diffs)};},x=>x.best>0&&x.diffs.filter(d=>d===x.best).length===1);
    const x=diffs.indexOf(best)+1,[a,c]=[sizes[0],sizes[2]],other=Math.abs(a*Math.floor(n/2)-c*(n-Math.floor(n/2)));
    return m.ask({ask:`What is the smallest possible difference between the number of ${thing} in the red ${box}s and the number of ${thing} in the green ${box}s?`,answer:best,unit:thing,
     context:[`${who} has ${n} ${box}s altogether. Some are red and the rest are green.`],picture:table(`${thing} in each ${box}`,head,colours.map((col,i)=>[col,sizes[i]])),
     clue:'The two totals are closest when they are nearly equal. Try different ways of choosing the two colours.',start:`Start with 1 red ${box} and all the others green, then make one more red each time. Work out both totals.`,
     steps:[[`Try each split. The totals are closest with ${x} red and ${n-x} green.`,`${x} × ${a} = ${x*a} and ${n-x} × ${c} = ${(n-x)*c}`],['Find the difference between these two totals.',`${Math.max(x*a,(n-x)*c)} − ${Math.min(x*a,(n-x)*c)} = ${best}`]],
     slips:[say(other,'the containers were split equally',`Equal numbers of ${box}s do not give equal totals when the ${box}s hold different amounts. Try other splits.`),say(Math.abs(a-c),'one of each was compared',`There are ${n} ${box}s altogether, so all ${n} must be used.`)]});
   }
   const {a,b,p,q}=m.until(()=>({a:m.r.pick([20,30,40,50,60]),b:m.r.pick([20,30,40,50,60]),p:m.r.int(1,7),q:m.r.int(1,7)}),x=>x.a!==x.b&&x.p!==x.q&&gcd(x.p,x.q)===1);
   const R=p*b,B=q*a,g=gcd(R,B),r=R/g,bl=B/g;
   return m.ask({ask:`What fraction of ${who}’s ${box}s are blue? Give your answer in its simplest form.`,answer:fraction(bl,r+bl),extra:{requireSimplified:true},
    context:[`${who} has some red ${box}s and some blue ${box}s.`,`The total number of ${thing} in the red ${box}s and the total number in the blue ${box}s are in the ratio ${p} : ${q}.`],picture:table(`${thing} in each ${box}`,head,[['red',a],['blue',b]]),
    clue:'Total ÷ number in each gives the number of containers.',start:`Let the red total be ${p} equal parts and the blue total be ${q} equal parts, then divide each by the number in one ${box}.`,
    steps:[[`Pick totals in the ratio ${p} : ${q} that both pack exactly: ${p*a*b} and ${q*a*b} ${thing}.`,`${p} × ${a*b} and ${q} × ${a*b}`],['Find the number of each colour, then simplify the ratio.',`${p*a*b} ÷ ${a} = ${p*b} red, ${q*a*b} ÷ ${b} = ${q*a} blue, ${p*b} : ${q*a} = ${r} : ${bl}`],['Write the blue ones as a fraction of all of them.',`${bl} ÷ (${r} + ${bl}) = ${fraction(bl,r+bl)}`]],
    slips:[say(fraction(q,p+q),'the ratio of totals was used as the ratio of containers',`${p} : ${q} compares the ${thing}, not the ${box}s. Divide each total by the number in one ${box}.`),say(fraction(bl,r),'blue was compared with red only',`The question asks for blue out of all the ${box}s.`)]});
  }},
 {id:'p6-everyone-meets-everyone',family:'read:p6-090',from:[57298,98205],title:'Boys and girls when everyone meets everyone',objective:'Remember that nobody meets themself, then find the numbers of boys and girls that fit both clues.',skillIds:['P6.S.ALG.01','P6.S.RATIO.01'],
  make:m=>{
   const v=m.variant(2),set=m.variant(3),{k,j,g,b}=m.until(()=>{const k=m.r.int(2,7),j=k+m.r.int(1,3),g=(j+1)/(j-k);return {k,j,g,b:k*g+1};},x=>Number.isInteger(x.g)&&x.g>=3&&x.b+x.g<=50);
   const boy=m.r.pick(['Ben','Ravi','Jun','Wei','Daniel']),girl=m.r.pick(['Aisha','Mei','Siti','Hana','Priya']);
   const [first,did,place]=[['Everyone at a party shook hands once with every other child there.','shook hands with','at the party'],['In a chess contest, every player played one game against every other player.','played against','in the contest'],['At a camp, every child gave one card to every other child.','gave cards to','at the camp']][set];
   return m.ask({ask:v===0?`How many children were ${place} altogether?`:`How many more boys than girls were ${place}?`,answer:v===0?b+g:b-g,unit:'children',
    context:[first,`${boy}, a boy, ${did} ${k} times as many boys as girls.`,`${girl}, a girl, ${did} ${j} times as many boys as girls.`],
    clue:'Nobody does this with themself. A boy counts one boy fewer, and a girl counts one girl fewer.',start:`Write the number of boys in two ways, once from ${boy}’s clue and once from ${girl}’s clue. Then try numbers of girls.`,
    steps:[[`${boy} counts every girl but not himself, so take 1 from the boys.`,`boys = ${k} × girls + 1`],[`${girl} counts every boy but not herself.`,`boys = ${j} × (girls − 1)`],[`Try numbers of girls. Both give the same number of boys when there are ${g} girls.`,`${k} × ${g} + 1 = ${b} and ${j} × ${g-1} = ${b}`],v===0?['Add the boys and the girls.',`${b} + ${g} = ${b+g}`]:['Subtract the girls from the boys.',`${b} − ${g} = ${b-g}`]],
    slips:[say(v===0?b+g-1:b-g-1,'one child was missed out',`Remember that ${boy} is one of the boys. The boys are ${boy} and all the boys he meets.`),say(v===0?b:g,v===0?'only the boys were counted':'the number of girls was given',v===0?'Add the girls too.':'Take the girls away from the boys.')]});
  }},
 {id:'p6-pair-versus-third',family:'read:p6-091',from:[28408],title:'Difference from two pairs compared with the third',objective:'Compare two statements so that the person in both cancels out, leaving twice the difference.',skillIds:['P6.S.ALG.02'],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),C=m.r.pick(NAMES.filter(n=>n!==A&&n!==B));
   const unit=v===0?'dollars':v===1?'stickers':'marbles',d=v===0?10*m.r.int(15,150):m.r.int(4,40),x=v===0?10*m.r.int(20,150):m.r.int(5,50),y=x+2*d;
   const show=(n:number)=>v===0?`$${(n/100).toFixed(2)}`:`${n} ${unit}`,val=(n:number)=>v===0?n/100:n;
   return m.ask({ask:v===0?`How much more money did ${A} have than ${B}?`:`How many more ${unit} did ${A} have than ${B}?`,answer:val(d),unit,
    context:[`${A}, ${B} and ${C} each had some ${v===0?'money':unit}.`,`${B} and ${C} together had ${show(x)} more than ${A}.`,`${A} and ${C} together had ${show(y)} more than ${B}.`],
    clue:'Put the two statements side by side. The person who appears in both pairs can be cancelled.',start:`Going from the first statement to the second, ${A} and ${B} swap places. See how much the extra amount changes.`,
    steps:[[`${C} is in both pairs. Swapping ${A} and ${B} changes the extra amount from ${show(x)} to ${show(y)}.`,`${show(y)} − ${show(x)} = ${show(y-x)}`],[`The swap adds the difference once on one side and takes it from the other, so this is twice the difference.`,`${show(y-x)} ÷ 2 = ${show(d)}`]],
    slips:[say(val(2*d),'the difference was not halved',`${show(y-x)} counts the difference between ${A} and ${B} twice. Halve it.`),say(val(x+y)/2,'the amounts were added',`Adding the two statements tells you about ${C}. Subtract them to compare ${A} with ${B}.`)]});
  }},
 {id:'p6-groups-difference-fraction',family:'read:p6-092',from:[41255],title:'Equal groups with a difference and a fraction of all',objective:'Use one group as a unit, then match the fraction of the whole to find the unit.',skillIds:['P6.S.RATIO.05','P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(3),[first,second,all,place]=[['boys','girls','pupils','at the camp'],['adults','children','people','at the party'],['red beads','blue beads','beads','in the craft set']][v];
   const {p,q,e,n,d,u}=m.until(()=>{const p=m.r.int(3,7),q=m.r.int(3,7),e=m.r.int(2,8),d=m.r.pick([3,4,5,7,8,9]),n=m.r.int(1,d-1),below=p*(d-n)-n*q;return {p,q,e,n,d,u:below>0?n*q*e/below:0};},x=>x.p!==x.q&&gcd(x.n,x.d)===1&&Number.isInteger(x.u)&&x.u>=3&&x.u<=30&&x.p*x.u+x.q*(x.u+x.e)<=(400));
   const total=p*u+q*(u+e),group=v===2?'bag':'group';
   return m.ask({ask:`How many ${all} were there altogether?`,answer:total,unit:all,
    context:[v===0?`A teacher put the pupils ${place} into ${p} equal groups of boys and ${q} equal groups of girls.`:v===1?`The people ${place} sat in ${p} equal groups of adults and ${q} equal groups of children.`:`The beads ${place} are packed into ${p} equal bags of red beads and ${q} equal bags of blue beads.`,
     `Each ${group} of ${second} has ${e} more than each ${group} of ${first}.`,`${fraction(n,d)} of all the ${all} ${place} ${v===2?'are':'were'} ${first}.`],
    clue:'Call the number in one group of the first kind 1 unit. The other kind of group is 1 unit and some more.',start:`The ${first} are ${p} units. The ${second} are ${q} lots of (1 unit + ${e}).`,
    steps:[[`Write both kinds with units.`,`${first} = ${p} units, ${second} = ${q} units + ${q*e}`],[`${first} : ${second} = ${n} : ${d-n}, so ${d-n} × ${first} is the same as ${n} × ${second}.`,`${p*(d-n)} units = ${q*n} units + ${q*e*n}`],['Find 1 unit.',`${q*e*n} ÷ ${p*(d-n)-q*n} = ${u}`],['Add the two kinds.',`${p} × ${u} + ${q} × ${u+e} = ${total}`]],
    slips:[say(p*u,'only one kind was counted',`That is the number of ${first}. Add the ${second} too.`),say((p+q)*u,'the extra in each group was left out',`Each ${group} of ${second} has ${e} more. Add ${e} for each of the ${q} ${group}s.`)]});
  }},
 {id:'p6-wages-over-dates',family:'read:p6-093',from:[78700],title:'Pay over a range of dates with a letter',objective:'Count the weekdays, Saturdays and Sundays between two dates, then add the daily pay.',skillIds:['P6.S.ALG.03','P6.S.ALG.04'],
  make:m=>{
   const v=m.variant(2),mi=m.r.int(0,MONTHS.length-2),[month,len]=MONTHS[mi],name=m.r.pick(NAMES);
   const startDay=m.r.int(0,6),{from,days}=m.until(()=>({from:m.r.int(2,len-1),days:m.r.int(9,20)}),x=>x.days%7!==0);
   const to=from+days-1,endText=to>len?`${to-len} ${MONTHS[mi+1][0]}`:`${to} ${month}`,endDay=DAYS[(startDay+days-1)%7];
   let wd=0,sa=0,su=0;for(let i=0;i<days;i++){const day=(startDay+i)%7;if(day===5)sa++;else if(day===6)su++;else wd++;}
   const c1=2,c2=m.r.pick([3,4]),a=m.r.int(2,9),b=m.r.int(1,5),coef=wd+c1*sa+c2*su,rest=sa*a-su*b,y=m.r.int(8,20);
   const context=[`${name} works every day. The table shows the daily pay, in dollars.`,`${name} worked from ${DAYS[startDay]} ${from} ${month} to ${endDay} ${endText}, including both days.`];
   const picture=table('Daily pay in dollars',['Day','Pay'],[['Monday to Friday','y'],['Saturday',expr(c1,a)],['Sunday',expr(c2,-b)]]);
   const count=`${wd} weekdays, ${sa} Saturdays and ${su} Sundays`;
   const common={context,picture,clue:'Count how many of each kind of day there are before adding the pay.',start:`List the days from ${from} ${month} to ${endText}. ${month} has ${len} days.`,
    steps:[[`Count the days. There are ${days} days in all.`,count],['Multiply each pay by its number of days and add.',`${wd} × y + ${sa} × (${expr(c1,a)}) + ${su} × (${expr(c2,-b)}) = ${expr(coef,rest)}`]] as [string,string][]};
   if(v===0){const dayOne=expr(1+c1+c2,a-b),noOnes=expr(wd+sa+su,rest),signs=expr(coef,sa*a+su*b),short=expr(coef-1,rest);
    return m.choose({...common,ask:`Which expression is ${name}’s total pay, in dollars, for these days?`,answer:expr(coef,rest),
     slips:[say(dayOne,'one day of each kind was added',`Count how many weekdays, Saturdays and Sundays there are first.`),say(noOnes,'the y in weekend pay was counted once',`Saturday pay has ${c1}y and Sunday pay has ${c2}y in it.`),say(signs,'the take-away was added',`Sunday pay is ${b} less than ${c2}y, so take away ${b} for each Sunday.`)]},[noOnes,signs,short,dayOne,expr(coef+1,rest),expr(coef+2,rest)]);}
   const total=coef*y+rest;
   return m.ask({...common,ask:`If y = ${y}, how much was ${name} paid altogether?`,answer:total,unit:'dollars',steps:[...common.steps,[`Put ${y} in place of y.`,`${coef} × ${y} ${rest<0?'−':'+'} ${Math.abs(rest)} = ${total}`]],
    slips:[say(days*y,'every day was paid as a weekday',`Saturdays and Sundays have their own pay.`),say(total-((startDay+days-1)%7===5?c1*y+a:(startDay+days-1)%7===6?c2*y-b:y),'the last day was left out',`Count both ${from} ${month} and ${endText}.`)]});
  }},
 {id:'p6-broken-digit-key',family:'read:p6-094',from:[66299],title:'Multiply when a calculator key is broken',objective:'Change one factor to a nearby number and put right the extra or missing groups.',skillIds:['P5.S.WN.03','P4.S.MD.02'],
  make:m=>{
   const name=m.r.pick(NAMES),has=(n:number,k:number)=>String(n).includes(String(k));
   const {k,A,B,c,dir}=m.until(()=>({k:m.r.int(3,9),A:m.r.int(23,98),B:m.r.int(13,59),c:m.r.pick([2,3]),dir:m.r.pick([1,-1])}),
    x=>has(x.A,x.k)&&!has(x.B,x.k)&&!has(x.A-x.dir*x.c,x.k)&&x.c!==x.k&&x.B!==x.c&&(x.A-x.dir*x.c)%10!==0);
   const n=A-dir*c,s=dir>0?'+':'−',o=dir>0?'−':'+',right=`${n} × ${B} ${s} ${c} × ${B}`;
   const once=`${n} × ${B} ${s} ${B}`,bare=`${n} × ${B} ${s} ${c}`,wrongWay=`${n} × ${B} ${o} ${c} × ${B}`,broken=`${A} × ${B-1} + ${A}`;
   return m.choose({ask:`Which of these can ${name} key in to get the value of ${A} × ${B}?`,answer:right,context:[`The key for the digit ${k} on ${name}’s calculator is broken.`],
    clue:'Use a number near one factor, then add or take away whole groups of the other factor. The broken digit must not appear.',start:`${A} groups of ${B} can be made from ${n} groups of ${B}. How many groups are ${dir>0?'missing':'extra'}?`,
    steps:[[`${A} is ${c} ${dir>0?'more':'less'} than ${n}, so ${dir>0?'add':'take away'} ${c} groups of ${B}.`,`${A} × ${B} = ${right}`],[`Check that no ${k} is keyed in.`,right]],
    slips:[say(once,'only one group was put right',`${n} and ${A} are ${c} apart, so ${c} groups of ${B} are needed.`),say(bare,'ones were used instead of groups',`Each step from ${n} to ${A} is a whole group of ${B}, not 1.`),say(wrongWay,'the groups went the wrong way',`Is ${n} smaller or bigger than ${A}? Decide whether groups are missing or extra.`),say(broken,'the broken key is still used',`This needs the ${k} key, which is broken.`)]},m.r.shuffle([once,bare,wrongWay,broken]).slice(0,3));
  }},
 {id:'p6-multiplication-missing-digits',family:'read:p6-095',from:[68032],title:'Find the missing digits in a multiplication',objective:'Use the ones digits and the size of each line to work out the hidden digits.',skillIds:['P4.S.MD.02'],
  make:m=>{
   const letters=['P','Q','R'];
   const made=m.until(()=>{
    const top=m.r.int(23,98),by=m.r.int(23,98),l1=top*(by%10),l2=top*Math.floor(by/10)*10,ans=top*by;
    const rows=[String(top),String(by),String(l1),String(l2),String(ans)].map(s=>s.split(''));
    // Boxes: one digit in a factor, one in the first line, one in the answer.
    const spots:[number,number][]=[m.r.pick([[0,0],[0,1],[1,0],[1,1]] as [number,number][]),[2,m.r.int(0,rows[2].length-1)],[4,m.r.int(0,rows[4].length-2)]];
    const digits=spots.map(([r,c])=>Number(rows[r][c]));
    spots.forEach(([r,c],i)=>{rows[r][c]=letters[i];});
    let fits=0;
    if(by%10&&new Set(digits).size===3){
     // Try every choice of three different digits. A choice fits when each line reads as its pattern does.
     const at=(ch:string,d:number[])=>{const i=letters.indexOf(ch);return i<0?Number(ch):d[i];};
     const read=(r:string[],d:number[])=>at(r[0],d)===0?-1:r.reduce((n,ch)=>n*10+at(ch,d),0);
     const same=(n:number,r:string[],d:number[])=>read(r,d)===n&&String(n).length===r.length;
     for(let x=0;x<1000&&fits<2;x++){const d=[Math.floor(x/100),Math.floor(x/10)%10,x%10];if(d[0]===d[1]||d[1]===d[2]||d[0]===d[2])continue;const t=read(rows[0],d),b=read(rows[1],d);if(t<0||b<0)continue;if(same(t*(b%10),rows[2],d)&&same(t*Math.floor(b/10)*10,rows[3],d)&&same(t*b,rows[4],d))fits++;}
    }
    return {top,by,l1,l2,ans,rows,digits,fits};
   },x=>x.fits===1);
   const {top,by,l1,l2,ans,rows,digits}=made,wide=String(ans).length;
   const line=(sign:string,label:string,r:string[])=>[label,sign,...Array<string>(wide-r.length).fill(''),...r];
   const picture=table('Long multiplication',['Line','',...['Ones','Tens','Hundreds','Thousands'].slice(0,wide).reverse()],[line('','Number',rows[0]),line('×','Multiplier',rows[1]),line('','Times ones',rows[2]),line('','Times tens',rows[3]),line('','Total',rows[4])]);
   const swapped=JSON.stringify([digits[1],digits[0],digits[2]].map(String));
   return m.ask({ask:'Which digit does each letter stand for?',answer:JSON.stringify(digits.map(String)),picture,context:['P, Q and R stand for three different digits in this multiplication.'],
    extra:{structuredResponse:{kind:'number-fields',fields:letters.map(label=>({label}))}},
    clue:'Each line is the number times one digit of the multiplier. Start where only one digit is hidden.',start:'Look at the line that is times tens. It has no letter, so it can help you find the number and the tens digit.',
    steps:[['The line that is times tens fixes the number and the tens digit of the multiplier. Then check the ones line.',`${top} × ${Math.floor(by/10)*10} = ${num(l2)}`],['Multiply by the ones digit.',`${top} × ${by%10} = ${l1}`],['Add the two lines.',`${l1} + ${num(l2)} = ${num(ans)}`],['Read off the hidden digits.',`P = ${digits[0]}, Q = ${digits[1]}, R = ${digits[2]}`]],
    slips:[say(swapped,'two digits were swapped','Put P back into the multiplication first and check each line.')]});
  }},
 {id:'p6-brackets-match-bar-model',family:'read:p6-107',from:[59704],title:'Put brackets to match a bar model',objective:'Read from the bar model what must be worked out first, then choose the brackets that do it.',skillIds:['P5.S.WN.03','P6.S.ALG.02'],
  make:m=>{
   const v=m.variant(2),set=m.variant(3),names=m.r.shuffle(NAMES).slice(0,3),[X,Y,Z]=names;
   const [unit,more,q]=[['years','years older than','age in years'],['dollars','dollars more than','savings in dollars'],['stickers','stickers more than','number of stickers']][set];
   const {a,b,s}=m.until(()=>({a:m.r.int(3,9),b:m.r.int(10,18),s:m.r.int(8,30)}),x=>x.b%3===0&&x.a!==x.b/3);
   const S=3*s+a+b,who=v===0?Y:Z,add=v===0?a:b,value=s+add,base=`${S} − ${a} − ${b}`;
   const right=`(${base}) ÷ 3 + ${add}`,w1=`${base} ÷ (3 + ${add})`,w2=`${S} − ${a} − (${b} ÷ 3) + ${add}`,w3=`${S} − (${a} − ${b} ÷ 3) + ${add}`;
   const u=10,extra=(n:number)=>n===a?3:6,items:FigureItem[]=[];
   [0,extra(a),extra(b)].forEach((e,i)=>{const y=(2-i)*3;items.push({k:'poly',p:rect(0,y,u,2),fill:'a'},{k:'text',at:[-3,y+1],t:names[i]});if(e)items.push({k:'poly',p:rect(u,y,e,2),fill:'b'},{k:'text',at:[u+e/2,y+1],t:String(i===1?a:b)});});
   items.push({k:'text',at:[u/2,9.2],t:`total ${S}`});
   return m.choose({ask:`Which one gives ${who}’s ${q}?`,answer:right,context:[`${Y} has ${a} ${more} ${X}. ${Z} has ${b} ${more} ${X}.`.replace(/has (\d+) years older than/g,'is $1 years older than'),unit==='dollars'?`Together, their savings come to $${S}.`:unit==='years'?`Together, their ages come to ${S} years.`:`Together, they have ${S} stickers.`],
    picture:figure(`A bar model. ${X} has one unit. ${Y} has one unit and ${a} more. ${Z} has one unit and ${b} more. The total is ${S}.`,items),
    clue:'Take away the extra parts first. What is left is shared into equal units.',start:`Before dividing by 3, both extra parts must be taken from ${S}.`,
    steps:[['Take away both extra parts to leave 3 equal units.',`${base} = ${3*s}`],[`Brackets make this happen first. Then divide by 3 and add ${who}’s extra part.`,`${right} = ${value}`]],
    slips:[say(w1,'the extra part was joined to the 3',`Divide by 3 equal units only, then add ${add}.`),say(w2,'only the last part was divided',`All that is left after taking away both extras must be shared by 3.`),say(w3,'the brackets are round the wrong part',`Work out 3 equal units first: ${S} take away both extras.`)]},[w1,w2,w3]);
  }},
 {id:'p6-regroup-product-pattern',family:'read:p6-147',from:[100911],title:'Regroup a product to use a number pattern',objective:'Split the factors to find a product that the pattern already gives, then use the pattern.',skillIds:['P4.S.FACT.01','P5.S.WN.03'],
  make:m=>{
   const v=m.variant(2),base=v===0?[7,11,13]:[3,7,13,37],P=v===0?1001:10101;
   const {extra,k}=m.until(()=>{const extra=base.map((_,i)=>i<3?m.r.int(1,i===0&&v===1?5:7):1);return {extra,k:extra.reduce((x,y)=>x*y,1)};},x=>x.k>=10&&x.k<=(v===0?250:99)&&x.extra.filter(e=>e>1).length>=2);
   const factors=base.map((p,i)=>p*extra[i]),ans=P*k,shown=factors.join(' × '),split=base.map((p,i)=>extra[i]>1?`${p} × ${extra[i]}`:String(p)).join(' × ');
   return m.ask({ask:`Use the pattern to find the value of ${shown}.`,answer:ans,context:['Study the number pattern.',...[1,2,3].map(i=>`${base.join(' × ')} × ${i} = ${num(P*i)}`)],
    clue:'Split the big factors so that the numbers in the pattern appear.',start:`Split each factor using ${base.join(', ')}. For example, ${factors[0]} = ${base[0]} × ${extra[0]}.`,
    steps:[['Split the factors.',`${shown} = ${split}`],['Group the numbers in the pattern together.',`${base.join(' × ')} × ${k}`],['Use the pattern.',`${num(P)} × ${k} = ${num(ans)}`]],
    slips:[say(P*extra.reduce((x,y)=>x+y-1,1),'the leftover factors were added','The leftover numbers must be multiplied together, not added.'),say(P*extra[0],'some leftover factors were missed',`Collect every leftover number, not only the one from ${factors[0]}.`)]});
  }},
 {id:'p6-digit-condition-count-sum',family:'read:p6-157',from:[68045],title:'Count and add numbers with special digits',objective:'List the choices for each digit, count the numbers, then add them by place value.',skillIds:['P4.S.MD.01','P5.S.WN.03'],
  make:m=>{
   const odd=[1,3,5,7,9],even=[0,2,4,6,8];
   const {tens,ones,words}=(()=>{
    const v=m.variant(4),low=m.r.int(2,6),high=m.r.int(4,8),big=Array.from({length:9-low},(_,i)=>low+1+i),small=Array.from({length:high},(_,i)=>i);
    if(v>1)return v===2?{tens:big,ones:big,words:`both digits are more than ${low}`}:{tens:small.slice(1),ones:small,words:`both digits are less than ${high}`};
    const all=v===0?odd:even,usable=all.filter(d=>d>0),above=m.r.int(0,1)===1;
    const {bound,kept}=m.until(()=>{const bound=m.r.int(1,9);return {bound,kept:usable.filter(d=>above?d>bound:d<bound)};},x=>x.kept.length>=2);
    const limit=kept.length===usable.length?'':` and the tens digit is ${above?'more':'less'} than ${bound}`;
    return {tens:kept,ones:all,words:`both digits are ${v===0?'odd':'even'}${limit}`};
   })();
   const s=(a:number[])=>a.reduce((x,y)=>x+y,0),n=tens.length*ones.length,total=10*s(tens)*ones.length+s(ones)*tens.length;
   return m.pair({ask:`(a) How many such numbers are there? (b) What is the sum of all of them?`,context:[`Think of all the 2-digit numbers in which ${words}.`],
    clue:'Choose the tens digit and the ones digit separately. Each digit is used the same number of times.',start:`The tens digit can be ${tens.join(', ')}. List the choices for the ones digit too.`,
    steps:[['Count the choices for each place and multiply.',`${tens.length} × ${ones.length} = ${n}`],[`Each tens digit appears ${ones.length} times.`,`(${tens.join(' + ')}) × 10 × ${ones.length} = ${num(10*s(tens)*ones.length)}`],[`Each ones digit appears ${tens.length} times.`,`(${ones.join(' + ')}) × ${tens.length} = ${s(ones)*tens.length}`],['Add the two parts.',`${num(10*s(tens)*ones.length)} + ${s(ones)*tens.length} = ${num(total)}`]],
    slips:[say(JSON.stringify([String(n),String(s(tens)*10+s(ones))]),'each digit was added only once',`Each tens digit is used ${ones.length} times and each ones digit ${tens.length} times.`)]},[n,total],['(a) How many numbers','(b) Sum']);
  }},
 {id:'p6-two-remainders',family:'read:p6-158',from:[101003],title:'A number that leaves two different remainders',objective:'List the numbers that fit one clue and test them against the other.',skillIds:['P4.S.FACT.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),{a,b,r,s,x,L}=m.until(()=>{const a=m.r.int(6,16),b=m.r.int(6,16),r=m.r.int(1,a-1),s=m.r.int(1,b-1),L=lcm(a,b);let x=0;for(let i=1;i<=L&&!x;i++)if(i%a===r&&i%b===s)x=i;return {a,b,r,s,x,L};},y=>y.a!==y.b&&y.r!==y.s&&y.x>2*Math.max(y.a,y.b)&&y.x<=200);
   const limit=m.r.int(Math.floor(x/10)+1,Math.floor((x+L)/10))*10,cap=limit>x&&limit<=x+L?limit:x+1;
   const [things,where,group]=[['children','in a childcare centre','groups'],['beads','in a box','bags'],['books','in a school library','stacks']][v];
   return m.ask({ask:`How many ${things} are there ${where.replace(/^in a /,'in the ')}?`,answer:x,unit:things,
    context:[`There are fewer than ${cap} ${things} ${where}.`,`When they are put into ${group} of ${a}, the number of ${things} left over is ${r}.`,`When they are put into ${group} of ${b}, the number of ${things} left over is ${s}.`],
    clue:'List the numbers that fit one clue, then test each one with the other clue.',start:`Start at ${r} and keep adding ${a}. Test each number you get.`,
    steps:[[`Numbers that leave ${r} when divided by ${a} are ${r}, ${r+a}, ${r+2*a} and so on.`,`multiple of ${a}, plus ${r}`],[`Find the one that leaves ${s} when divided by ${b}.`,`${x} ÷ ${a} = ${Math.floor(x/a)} remainder ${r}`],['Check the second clue.',`${x} ÷ ${b} = ${Math.floor(x/b)} remainder ${s}, so there are ${x} ${things}`]],
    slips:[say(L+r,'the common multiple had one remainder added','The two remainders are different, so test numbers one by one.'),say(a+r,'only the first clue was used',`Test the number with groups of ${b} as well.`)]});
  }},
 {id:'p6-repack-into-smaller-boxes',family:'read:p6-159',from:[33539],title:'Repack into smaller boxes',objective:'Compare how much each large pack and small box holds to find the number of large packs.',skillIds:['P6.S.ALG.05','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[thing,big,small]=[['eggs','tray','carton'],['muffins','crate','box'],['pencils','carton','packet']][v],name=m.r.pick(NAMES),pl=(w:string)=>w==='box'?'boxes':w+'s';
   const {L,s,n,k,more}=m.until(()=>{const L=m.r.pick([20,24,30,36]),s=m.r.pick([6,8,10,12,15]),n=m.r.int(5,40),k=m.r.int(2,s-1);return {L,s,n,k,more:(n*(L-s)+k)/s};},x=>x.L>x.s&&Number.isInteger(x.more)&&x.more>=8&&x.more<=60&&x.n*x.L<=900);
   const total=n*L;
   return m.ask({ask:`How many ${thing} did ${name} buy?`,answer:total,unit:thing,
    context:[`${name} bought some ${pl(big)} of ${thing}. Each ${big} holds ${L} ${thing}.`,`${name} repacked them into ${pl(small)} that hold ${s} ${thing} each, using ${more} more ${pl(small)} than ${pl(big)}.`,`All the ${pl(small)} would be full if there were ${k} more ${thing}.`],
    clue:`Give each ${big} one ${small} first. See what is left over from each ${big}.`,start:`The ${more} extra ${pl(small)} must be filled with what is left from the ${pl(big)}.`,
    steps:[[`The ${more} extra ${pl(small)} need ${k} fewer than a full load.`,`${more} × ${s} − ${k} = ${more*s-k}`],[`Each ${big} has some left after filling one ${small}.`,`${L} − ${s} = ${L-s}`],[`Find the number of ${pl(big)}.`,`${more*s-k} ÷ ${L-s} = ${n}`],[`Find the number of ${thing}.`,`${n} × ${L} = ${num(total)}`]],
    slips:[say(n,`the number of ${pl(big)} was given`,`Multiply the number of ${pl(big)} by ${L}.`),say((n+more)*s,`the missing ${thing} were counted`,`The last ${small} is ${k} short, so take ${k} away.`)]});
  }},
 {id:'p6-numbers-from-products',family:'read:p6-160',from:[91309],title:'Whole numbers from their products',objective:'Use common factors of the products to find each number.',skillIds:['P4.S.FACT.02','P6.S.ALG.01'],
  make:m=>{
   const v=m.variant(2),[A,B,C,D]=m.until(()=>[m.r.int(2,9),m.r.int(2,9),m.r.int(2,9),m.r.int(2,9)],x=>new Set(x).size===4&&x[1]*x[2]!==x[0]*x[3]);
   const ans=v===0?A+B+C+D:A*C*D;
   return m.ask({ask:v===0?'What is the value of A + B + C + D?':'What is the value of A × C × D?',answer:ans,
    context:['A, B, C and D are whole numbers.',`A × B = ${A*B}`,`B × C = ${B*C}`,`C × D = ${C*D}`,`B × D = ${B*D}`],
    clue:'A letter that is in two products is a common factor of both.',start:`B, C and D appear in three of the products. Try the factors of ${B*C} as B and C, then check the other two.`,
    steps:[[`Try factor pairs of ${B*C} until C × D and B × D also work.`,`B = ${B}, C = ${C}, D = ${D}`],['Use A × B to find A.',`${A*B} ÷ ${B} = ${A}`],v===0?['Add the four numbers.',`${A} + ${B} + ${C} + ${D} = ${ans}`]:['Multiply the three numbers.',`${A} × ${C} × ${D} = ${ans}`]],
    slips:v===0?[say(A*B+B*C+C*D+B*D,'the products were added','Find each letter first. The products are not the letters.'),say(B+C+D,'A was left out','Use A × B to find A, then add it too.')]:[say(A*B*C*D,'B was included','The question asks for A × C × D only.'),say(A+C+D,'the numbers were added','Multiply the three numbers.')]});
  }},
];
export default define(6,PATTERNS);
