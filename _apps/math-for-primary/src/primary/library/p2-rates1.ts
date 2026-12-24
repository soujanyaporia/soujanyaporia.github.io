import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem} from './figure';
import {two,type Slip} from '../core/kit';

/** Primary 2: time words and windows, savings dates, ages, groups in tables, rewards, money in a wallet and fractions. */
const TIME1='P2.S.TIME.01',TIME2='P2.S.TIME.02',MD2='P2.S.MD.02',AS='P2.S.AS.01',MONEY='P2.S.MONEY.04',WN='P2.S.WN.04',F1='P2.S.FRAC.01',F4='P2.S.FRAC.04',F5='P2.S.FRAC.05';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const clock=(t:number)=>{const x=((t%1440)+1440)%1440,h=Math.floor(x/60);return `${h%12||12}.${String(x%60).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`;};

const PATTERNS:Pattern[]=[
 // ---------- a time between the end of an event and a deadline ----------
 {id:'p2-r1-time-in-window',family:'time:F007',from:[48071],title:'Choose a time between the end of an event and a deadline',objective:'Add how long an event lasts to its start time, then choose the time that falls after it ends and before the next fixed time.',skillIds:[TIME1,TIME2],
  make:m=>{
   const [event,meal,starts]=m.r.pick([['a movie','dinner',[15*60,15*60+30,16*60,16*60+30]],['a swimming lesson','a snack',[10*60,10*60+30,13*60,14*60]],['an art class','a snack',[9*60,9*60+30,11*60,14*60+30]]] as [string,string,number[]][]);
   const dur=m.r.pick([60,90,120]),start=m.r.pick(starts),F=start+dur,D=F+120,A=F+60,[who]=two(m.r);
   const durText=dur===60?'1 hour':dur===120?'2 hours':'1 hour 30 minutes';
   return m.choose({ask:`At what time could ${who}'s family have been having ${meal}?`,answer:clock(A),
    context:[`${who}'s family went to ${event}. It started at ${clock(start)} and lasted ${durText}.`,`After that, they had ${meal}. They reached home at ${clock(D)}.`],
    clue:'First find the time when the event ended. The family had the next activity after that time and before they reached home.',start:`Start at ${clock(start)} and add ${durText}.`,
    steps:[[`Add the time of the event to the start time.`,`${clock(start)} + ${durText} = ${clock(F)}`],[`This was after ${clock(F)} and before ${clock(D)}.`],[`Choose the time that is in between.`,`${clock(F)} < ${clock(A)} < ${clock(D)}`]],
    slips:[s(clock(F),'the time the event ended was chosen','That is when the event ended. This came after it.'),s(clock(D),'the time they reached home was chosen','That is when they got home. This came before it.'),s(clock(start),'the start time was chosen','That is when the event started. This came after the event ended.')]},[clock(F),clock(D),clock(D+60)]);
  }},
 // ---------- choose the unit of time ----------
 {id:'p2-r1-time-unit',family:'time:F008',from:[67626],title:'Choose the unit that fits a length of time',objective:'Decide whether an activity is measured sensibly in minutes, hours or days.',skillIds:[TIME2],
  make:m=>{
   const list:[string,string,number,number,string][]=[['wash up after dinner','washed up for',10,25,'minutes'],['walk to the bus stop','walked to the bus stop for',5,15,'minutes'],['eat a bowl of noodles','spent eating a bowl of noodles',10,20,'minutes'],['have the morning assembly','spent in the morning assembly',20,40,'minutes'],['watch a film','spent watching a film',2,3,'hours'],['sleep at night','slept for',8,10,'hours'],['stay in school on a school day','spent in school on a school day',5,7,'hours'],['go on a school camp','spent at a school camp',2,4,'days'],['stay on a holiday','spent on a holiday',4,7,'days']];
   const [base,past,lo,hi,unit]=m.r.pick(list),n=m.r.int(lo,hi),[who]=two(m.r),units=['minutes','hours','days'],others=units.filter(u=>u!==unit);
   if(m.variant(2)===0){
    return m.choose({ask:'Which word fits in the blank?',answer:unit,context:[`${who} ${past} ${n} ___.`],clue:'Think how long the activity really takes. Try each word in the blank.',start:`Try ${n} minutes, ${n} hours and ${n} days. Which one sounds right?`,
     steps:[[`Say the sentence with each word.`],[`Only one length of time is sensible for this.`,`${n} ${unit}`]],slips:[]},others);
   }
   return m.choose({ask:`Which is the most sensible length of time for ${who} to ${base}?`,answer:`${n} ${unit}`,clue:'Think how long the activity really takes. Minutes are short. Hours are longer. Days are longest.',start:`Ask yourself if it takes a few minutes, a few hours or a few days.`,
    steps:[[`Think about how long it really takes.`],[`The sensible choice is`,`${n} ${unit}`]],slips:[]},others.map(u=>`${n} ${u}`));
  }},
 // ---------- match a time to an activity ----------
 {id:'p2-r1-time-activity',family:'time:F006',from:[47824],title:'Match a time of day to an activity',objective:'Use a.m. or p.m. and the time of day to choose the activity that is most likely to happen then.',skillIds:[TIME1],
  make:m=>{
   const slots:[string[],string,string[]][]=[
    [['6.30 a.m.','7.00 a.m.','7.15 a.m.'],'Having breakfast before school',['Watching the stars at night','Going to bed to sleep','Having supper']],
    [['9.30 a.m.','10.00 a.m.','10.30 a.m.'],'Having lessons in school',['Sleeping in bed at night','Having supper at home','Watching the moon in the sky']],
    [['8.30 p.m.','9.00 p.m.','9.30 p.m.'],'Going to bed to sleep',['Having breakfast before school','Having lessons in school','Playing outside in the hot sun']],
    [['7.00 p.m.','7.30 p.m.','6.30 p.m.'],'Having dinner at home',['Having lessons in school','Waking up for the day','Having breakfast before school']]];
   const [times,right,wrong]=m.r.pick(slots),t=m.r.pick(times),day=t.includes('a.m.')?'morning':'evening';
   return m.choose({ask:`Which activity is most likely to happen at ${t} on a school day?`,answer:right,clue:`Think about what you do in the ${day}. a.m. is after midnight and before noon. p.m. is after noon.`,start:`${t} is in the ${day}. What do people usually do at that time?`,
    steps:[[`${t} is in the ${day}.`],['Choose the activity that people usually do at that time.',right]],slips:[]},wrong);
  }},
 // ---------- date when savings reach a target ----------
 {id:'p2-r1-savings-date',family:'time:F009',from:[16238],title:'Find the date when savings are enough',objective:'Divide the price by the money saved each day, round up to whole days, and count on from the first day on a calendar.',skillIds:[TIME2,MD2],
  make:m=>{
   const month=m.r.pick(['July','August','October','December']),d=m.r.pick([2,3,4,5]),n=m.r.int(5,9),start=m.r.int(3,12),P=d*(n-1)+m.r.int(1,d),end=start+n-1,off=m.r.int(0,6),[who]=two(m.r),toy=m.r.pick(['toy','book','kite']);
   const cells:string[]=[...Array(off).fill(''),...Array.from({length:31},(_,i)=>String(i+1))];while(cells.length%7)cells.push('');
   const rows:string[][]=[];for(let i=0;i<cells.length;i+=7)rows.push(cells.slice(i,i+7));
   return m.choose({ask:`On which date can ${who} buy the ${toy} at the earliest?`,answer:`${end} ${month}`,
    context:[`${who} wants to buy a ${toy} that costs $${P}. ${who} saves $${d} every day, starting on ${start} ${month}.`,`${who} buys it on the first day that the savings are enough.`],
    picture:table(`Calendar for ${month}`,['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],rows),
    clue:'Find how many days of saving are needed. Count the first day as day 1. The last day is that many days from the start date.',start:`Find how many times $${d} is needed to reach $${P}. If it does not fit exactly, you need one more day.`,
    steps:[['Divide the price by the money saved each day. Round up to the next whole day.',`$${P} ÷ $${d}: ${n} days are needed`],[`Day 1 is ${start} ${month}. Count ${n} days, with the first day as day 1.`,`${start} + ${n-1} = ${end}`],[`The earliest date is ${end} ${month}.`]],
    slips:[s(`${end+1} ${month}`,'the first day was not counted as a day of saving',`${start} ${month} is already day 1.`),s(`${end-1} ${month}`,'the last day was missed',`Check that the money saved by then is at least $${P}.`)]},[`${end+1} ${month}`,`${end-1} ${month}`,`${end+2} ${month}`]);
  }},
 // ---------- a future age ----------
 {id:'p2-r1-future-age',family:'time:F010',from:[75808],title:'Find an age when somebody else reaches an age',objective:'Find one person\'s age now, then add the number of years it takes for another person to reach a later age.',skillIds:[AS,MD2],
  make:m=>{
   const [A,B]=two(m.r),v=m.variant(2),p=m.r.int(36,44),yrs=m.r.int(3,8),q=p+yrs,parent=m.r.pick(['father','mother']);
   if(v===0){
    const k=m.r.pick([2,3]),x=k===2?m.r.int(5,9):m.r.int(4,6),y=k*x;
    return m.ask({ask:`How old will ${B} be when ${A}'s ${parent} is ${q} years old?`,answer:y+yrs,unit:'years old',
     context:[`${A} is ${x} years old. ${B} is ${k===2?'twice':k+' times'} as old as ${A}.`,`${A}'s ${parent} is ${p} years old now.`],
     clue:'Find how old the person is now. Then find how many years go by until the parent is the later age. The person grows older by the same number of years.',start:`Find ${B}'s age now. Then find how many years go by from ${p} to ${q}.`,
     steps:[[`Find ${B}'s age now.`,`${x} × ${k} = ${y}`],[`Find how many years go by until ${A}'s ${parent} is ${q}.`,`${q} − ${p} = ${yrs}`],[`${B} will be ${yrs} years older.`,`${y} + ${yrs} = ${y+yrs}`]],
     slips:[s(y,`${B}'s age now was given`,`That is how old ${B} is now. ${yrs} years go by.`),s(q,`the parent's later age was given`,`That is the age of the parent, not ${B}.`),s(x+yrs,`${A}'s age was used`,`The question asks about ${B}, who is older than ${A}.`)]});
   }
   const x=m.r.int(5,10),gap=m.r.int(2,6);
   return m.ask({ask:`How old will ${B} be when ${A}'s ${parent} is ${q} years old?`,answer:x+gap+yrs,unit:'years old',
    context:[`${A} is ${x} years old. ${B} is ${gap} years older than ${A}.`,`${A}'s ${parent} is ${p} years old now.`],
    clue:'Find how old the person is now. Then find how many years go by until the parent is the later age.',start:`Find ${B}'s age now. Then find how many years go by from ${p} to ${q}.`,
    steps:[[`Find ${B}'s age now.`,`${x} + ${gap} = ${x+gap}`],[`Find how many years go by until ${A}'s ${parent} is ${q}.`,`${q} − ${p} = ${yrs}`],[`${B} will be ${yrs} years older.`,`${x+gap} + ${yrs} = ${x+gap+yrs}`]],
    slips:[s(x+gap,`${B}'s age now was given`,`That is how old ${B} is now. ${yrs} years go by.`),s(x+yrs,`${A}'s age was used`,`The question asks about ${B}, who is ${gap} years older than ${A}.`),s(q,`the parent's later age was given`,`That is the age of the parent, not ${B}.`)]});
  }},
 // ---------- scale up from one known row ----------
 {id:'p2-r1-table-known-pair',family:'rate:F001',from:[29736],title:'Use one pair in a table to find another',objective:'Find how many are in each group from the one pair in the table, then use it to find a total or a number of groups.',skillIds:[MD2],
  make:m=>{
   const [one,many,part,per]=m.r.pick([['chair','chairs','legs',4],['bicycle','bicycles','wheels',2],['tricycle','tricycles','wheels',3],['glove','gloves','fingers',5],['insect','insects','legs',6],['spider','spiders','legs',8]] as [string,string,string,number][]);
   const g=m.r.int(2,6),t=m.until(()=>m.r.int(3,10),x=>x!==g&&x*per<=60),v=m.variant(2);
   const pic=table(`Number of ${many} and number of ${part}`,[`Number of ${many}`,`Number of ${part}`],[[g,g*per]]);
   if(v===0){
    return m.ask({ask:`How many ${part} do ${t} ${many} have?`,answer:t*per,unit:part,context:[`Each ${one} has the same number of ${part}.`],picture:pic,
     clue:`Find how many ${part} one ${one} has. Then use it for the number of ${many} asked.`,start:`Share ${g*per} ${part} equally among ${g} ${many}.`,
     steps:[[`Find the ${part} of one ${one}.`,`${g*per} ÷ ${g} = ${per}`],[`Multiply by the number of ${many}.`,`${t} × ${per} = ${t*per}`]],
     slips:[s(per,`only one ${one} was counted`,`That is for one ${one}. Multiply by ${t}.`),s(g*per+t,'the numbers were added','Each extra '+one+' adds the same number of '+part+'. Multiply instead.')]});
   }
   return m.ask({ask:`How many ${many} have ${t*per} ${part}?`,answer:t,unit:many,context:[`Each ${one} has the same number of ${part}.`],picture:pic,
    clue:`Find how many ${part} one ${one} has. Then find how many groups of that size make the total.`,start:`Share ${g*per} ${part} equally among ${g} ${many}.`,
    steps:[[`Find the ${part} of one ${one}.`,`${g*per} ÷ ${g} = ${per}`],[`Divide the total by the number in each group.`,`${t*per} ÷ ${per} = ${t}`]],
    slips:[s(per,`the number in each group was given`,`That is the ${part} in one ${one}. Divide the total by it.`),s(t*per-g*per+g,'the differences were added on','Each '+one+' has the same number of '+part+'. Divide instead.')]});
  }},
 // ---------- whole rewards for scores ----------
 {id:'p2-r1-rewards-whole-groups',family:'rate:F003',from:[72806],title:'Rewards for each full group of marks',objective:'Find one score from a comparison, then count only the complete groups of marks that earn a reward for each pupil.',skillIds:[MD2,AS],
  make:m=>{
   const g=m.r.pick([5,10]),[A,B]=two(m.r),thing=m.r.pick(['sticker','star']);
   const {a,b}=m.until(()=>({a:m.r.int(31,79),b:m.r.int(11,29)}),x=>x.a%g!==0&&(x.a+x.b)%g!==0&&(x.a+x.b)<100);
   const ra=Math.floor(a/g),rb=Math.floor((a+b)/g);
   return m.pair({ask:`(a) How many marks did ${B} score? (b) How many ${thing}s did the teacher give to ${A} and ${B} in all?`,
    context:[`A teacher gives a ${thing} for every ${g} marks a pupil scores. Leftover marks get no ${thing}.`,`${A} scored ${a} marks. ${B} scored ${b} more marks than ${A}.`],
    clue:`Add to find the second score. Then find how many groups of ${g} marks are in each score. Ignore the leftover marks.`,start:`${B}'s score is ${b} more than ${a}.`,
    steps:[[`Add to find ${B}'s score.`,`${a} + ${b} = ${a+b}`],[`Find how many groups of ${g} are in ${A}'s score.`,`${a} ÷ ${g} = ${ra} with ${a%g} left over, so ${ra} ${thing}s`],[`Do the same for ${B}.`,`${a+b} ÷ ${g} = ${rb} with ${(a+b)%g} left over, so ${rb} ${thing}s`],[`Add the ${thing}s.`,`${ra} + ${rb} = ${ra+rb}`]]},[a+b,ra+rb],[`(a) ${B}'s marks`,`(b) ${thing[0].toUpperCase()+thing.slice(1)}s`]);
  }},
 // ---------- repeated wording: total, one part, difference ----------
 {id:'p2-r1-total-part-difference',family:'new:total-part-difference',from:[4656],title:'Find the rest of a total, then how many more',objective:'Subtract a part from a total to find the rest, then find how many more there are in one part than the other.',skillIds:[AS],
  make:m=>{
   const [what,a,b]=m.r.pick([['pupils in Primary 2','boys','girls'],['people at the fair','men','women'],['animals in the park','cats','dogs'],['books on the shelf','storybooks','comic books']] as [string,string,string][]);
   const T=m.r.int(21,48)*10+m.r.int(0,9)*(m.r.int(0,1)),{x,y}=m.until(()=>{const x=m.r.int(Math.ceil(T*0.2),Math.floor(T*0.45));return {x,y:T-x};},z=>z.y-z.x>=12);
   return m.pair({ask:`(a) How many ${b} are there? (b) How many more ${b} than ${a} are there?`,context:[`There are ${T} ${what}. ${x} of them are ${a} and the rest are ${b}.`],
    clue:`Take the ${a} away from the total to find the ${b}. Then subtract to compare.`,start:`The total is ${T}. ${x} of them are ${a}.`,
    steps:[[`Subtract the ${a} from the total.`,`${T} − ${x} = ${y}`],[`Subtract to find how many more.`,`${y} − ${x} = ${y-x}`]]},[y,y-x],[`(a) ${b[0].toUpperCase()+b.slice(1)}`,'(b) How many more']);
  }},
 // ---------- repeated wording: notes in a wallet and how much more ----------
 {id:'p2-r1-wallet-notes',family:'new:wallet-notes-shortfall',from:[60522],title:'Add up the notes in a wallet, then find how much more is needed',objective:'Multiply each kind of note by how many there are, add, and find how much more money is needed to pay for something.',skillIds:[MONEY,MD2],
  make:m=>{
   const [who]=two(m.r),c10=m.r.int(1,4),c50=m.r.int(1,3),c5=m.r.int(1,4),total=50*c50+10*c10+5*c5,short=m.r.pick([6,12,15,18,25,35]),cost=total+short,item=m.r.pick(['dress','bag','pair of shoes','toy robot']);
   return m.pair({ask:`(a) How much money does ${who} have? (b) How much more money does ${who} need to buy the ${item}?`,
    context:[`The table shows the notes in ${who}'s wallet. There are no coins.`,`The ${item} costs $${cost}.`],
    picture:table(`Notes in the wallet`,['Kind of note','Number of notes'],[['$50',c50],['$10',c10],['$5',c5]]),
    clue:'Find the money for each kind of note. Add the amounts. Then see how much is missing from the price.',start:`${c50} ${c50===1?'note':'notes'} of $50 make ${c50} × 50 dollars.`,
    steps:[[`Find the money for each kind of note.`,`${c50} × 50 = ${50*c50}, ${c10} × 10 = ${10*c10}, ${c5} × 5 = ${5*c5}`],['Add them.',`${50*c50} + ${10*c10} + ${5*c5} = ${total}`],['Take the money away from the price.',`${cost} − ${total} = ${short}`]]},[total,short],['(a) Money in the wallet ($)','(b) More money needed ($)']);
  }},
 // ---------- repeated wording: two fractions that make one whole ----------
 {id:'p2-r1-fractions-make-whole',family:'new:fractions-make-whole',from:[18480],title:'Fractions that make one whole',objective:'Find two like fractions that add up to one whole, or the fraction that must be added to make one whole.',skillIds:[F5],
  make:m=>{
   const d=m.r.int(6,12),a=m.r.int(2,d-2),f=(n:number)=>`${n}/${d}`;
   if(m.variant(2)===0){
    const bad=m.until(()=>{const c:string[]=[];for(const sum of m.r.shuffle([d-2,d-1,d+1,d+2])){const x=m.r.int(1,d-1),y=sum-x;if(y>=1&&y<d)c.push(`${f(x)} and ${f(y)}`);}return c;},c=>c.length>=3);
    return m.choose({ask:'Which two fractions make 1 whole when they are added?',answer:`${f(a)} and ${f(d-a)}`,clue:`A whole is cut into ${d} equal parts. The two numerators must add up to ${d}.`,start:`Add the top numbers of each pair. Which pair gives ${d}?`,
     steps:[[`1 whole is ${f(d)}. The top numbers must add up to ${d}.`],['Choose the pair whose top numbers add up to that.',`${a} + ${d-a} = ${d}`]],slips:[]},bad.slice(0,3));
   }
   const pool=m.r.shuffle([d-a+1,d-a-1,a,d-a+2,d-a-2,1].filter((x,i,l)=>x>=1&&x<d&&x!==d-a&&l.indexOf(x)===i));
   return m.choose({ask:`Which fraction must be added to ${f(a)} to make 1 whole?`,answer:f(d-a),clue:`A whole is cut into ${d} equal parts. The two top numbers must add up to ${d}.`,start:`How many more parts do you need to go from ${a} parts to ${d} parts?`,
    steps:[[`1 whole is ${f(d)}.`],['Take the parts you have away from the whole.',`${d} − ${a} = ${d-a}`],[`The fraction is ${f(d-a)}.`]],slips:[]},pool.slice(0,3).map(f));
  }},
 // ---------- repeated wording: put fractions in order ----------
 {id:'p2-r1-order-fractions',family:'new:order-fractions-set',from:[20152],title:'Which set of fractions is in order?',objective:'Compare like fractions, or fractions with 1 on top, and choose the set written from greatest to smallest or from smallest to greatest.',skillIds:[F4,'P2.S.FRAC.03'],
  make:m=>{
   const unit=m.variant(2)===1,desc=m.r.int(0,1)===0,f=(a:number,d:number)=>`${a}/${d}`;
   let fr:[number,number][];
   if(unit){const ds=m.r.shuffle([2,3,4,5,6,8,10,12]).slice(0,3);fr=ds.map(d=>[1,d]);}else{const d=m.r.int(5,12),ns=m.r.shuffle(Array.from({length:d-1},(_,i)=>i+1)).slice(0,3);fr=ns.map(n=>[n,d]);}
   const val=(p:[number,number])=>p[0]/p[1],good=[...fr].sort((x,y)=>desc?val(y)-val(x):val(x)-val(y)),perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(p=>p.map(i=>fr[i])).map(p=>p.map(x=>f(x[0],x[1])).join(', '));
   const ans=good.map(x=>f(x[0],x[1])).join(', '),wrong=m.r.shuffle(perms.filter(x=>x!==ans)).slice(0,3);
   return m.choose({ask:`Which set of fractions is in order, starting with the ${desc?'greatest':'smallest'}?`,answer:ans,
    clue:unit?'When the top number is 1, the bigger the bottom number, the smaller the fraction.':'When the bottom numbers are the same, the bigger the top number, the greater the fraction.',
    start:unit?`${fr.map(x=>f(1,x[1])).join(', ')}: look at the bottom numbers.`:`All three fractions are in ${fr[0][1]}ths. Compare the top numbers.`,
    steps:[[unit?'A bigger bottom number means smaller parts, so a smaller fraction.':'The same bottom number means the parts are the same size. Compare the top numbers.'],[`Write them from ${desc?'greatest to smallest':'smallest to greatest'}.`,ans]],slips:[]},wrong);
  }},
 // ---------- repeated wording: fraction shaded, from the parts that are not shaded ----------
 {id:'p2-r1-fraction-shaded-left',family:'new:fraction-shaded-and-left',from:[399],title:'Fraction shaded, when the unshaded parts are given',objective:'Find the fraction of equal parts that is shaded, when the number of parts and the number not shaded are given.',skillIds:[F1],
  make:m=>{
   const pie=m.variant(2)===1,n=m.r.int(5,10),sh=m.until(()=>m.r.int(2,n-2),x=>x*2!==n),u=n-sh,on=new Set(m.r.shuffle(Array.from({length:n},(_,i)=>i)).slice(0,sh));
   const items:FigureItem[]=[];
   for(let i=0;i<n;i++){const fill=on.has(i)?'shade' as const:'paper' as const;if(pie)items.push({k:'sector',c:[0,0],r:4,from:90+i*360/n,to:90+(i+1)*360/n,fill});else items.push({k:'poly',p:rect(i*1.5,0,1.5,2),fill});}
   if(pie)items.push({k:'circle',c:[0,0],r:4,fill:'none'});
   const f=(a:number)=>`${a}/${n}`,label=`${pie?'A circle':'A bar'} cut into ${n} equal parts. ${u} ${u===1?'part is':'parts are'} not shaded and the rest are shaded.`;
   const wrong=[...new Set([u,sh-1,sh+1,sh+2,sh-2].filter(x=>x>=1&&x<n&&x!==sh))].slice(0,3).map(f);
   return m.choose({ask:'What fraction of the figure is shaded?',answer:f(sh),
    context:[`The ${pie?'circle':'bar'} is cut into equal parts.`],picture:figure(label,items),
    clue:'Count all the equal parts. The parts that are not shaded are the rest. Write the shaded parts over all the parts.',
    start:`There are ${n} equal parts in all. ${u} ${u===1?'part is':'parts are'} not shaded.`,
    steps:[[`There are ${n} equal parts in all.`],[`${u} ${u===1?'part is':'parts are'} not shaded. The rest are shaded.`,`${n} − ${u} = ${sh}`],[`The fraction is`,f(sh)]],
    slips:[s(f(u),'the unshaded fraction was given','That is the parts that are not shaded. Find the shaded ones.')]},wrong);
  }},
 // ---------- repeated wording: smallest or greatest among numbers with the same digits ----------
 {id:'p2-r1-same-digits-compare',family:'new:same-digits-compare',from:[79038],title:'Smallest or greatest of numbers with the same digits',objective:'Compare three-digit numbers that use the same three digits by looking at the hundreds, then tens, then ones.',skillIds:[WN],
  make:m=>{
   const ds=m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,3),perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(p=>p.map(i=>ds[i]).join('')).map(Number),list=m.r.shuffle(perms).slice(0,4),small=m.variant(2)===0,ans=small?Math.min(...list):Math.max(...list);
   return m.choose({ask:`Which number has the ${small?'smallest':'greatest'} value?`,answer:ans,context:[`Here are four numbers: ${list.join(', ')}.`],clue:'Compare the hundreds first. If they are the same, compare the tens. Then compare the ones.',start:`Look at the hundreds digit of each number: ${list.map(x=>Math.floor(x/100)).join(', ')}.`,
    steps:[['Compare the hundreds digits.'],['If two numbers have the same hundreds, compare the tens.'],[`The ${small?'smallest':'greatest'} number is`,String(ans)]],slips:[]},list.filter(x=>x!==ans));
  }},
];
export default define(2,PATTERNS);
