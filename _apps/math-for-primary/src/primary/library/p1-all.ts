import {define,type Pattern,type Maker} from './define';
import {figure,table,rect,type FigureItem,type Pt} from './figure';
import {NAMES,count} from '../core/kit';

/** Primary 1 question types. Short words, small numbers and a picture wherever it helps. */
const SHAPES=['▲','■','●','★','◆','♥'],TURNS=['↑','→','↓','←'];
const FRUIT:[string,string][]=[['apple','🍎'],['banana','🍌'],['pear','🍐'],['orange','🍊']];
const row=(n:number,s='★')=>Array(n).fill(s).join(' ');
const hourWords=(min:number)=>{const h=Math.floor(min/60)%12||12;return min%60?`half past ${h}`:`${h} o’clock`;};
/** Some different whole numbers from lo to hi, in a random order. */
const distinct=(m:Maker,n:number,lo:number,hi:number)=>m.r.shuffle(Array.from({length:hi-lo+1},(_,i)=>lo+i)).slice(0,n);
const some=<T,>(m:Maker,list:readonly T[],n:number):T[]=>m.r.shuffle([...list]).slice(0,n);

/** A small clock face with its two hands. */
function clockFace(x:number,min:number):FigureItem[]{
 const c:Pt=[x,0],at=(deg:number,r:number):Pt=>[x+r*Math.sin(deg*Math.PI/180),r*Math.cos(deg*Math.PI/180)];
 return [{k:'circle',c,r:4,fill:'paper'},...[12,3,6,9].map(n=>({k:'text' as const,at:at(n*30,2.9),t:String(n)})),
  {k:'line',p:[c,at(min/2,1.5)]},{k:'line',p:[c,at((min%60)*6,2.3)],thin:true},{k:'dot',at:c}];
}
const hands=(min:number)=>{const h=Math.floor(min/60)%12||12;return `long hand at ${min%60?6:12}, short hand ${min%60?`halfway between ${h} and ${h%12+1}`:`at ${h}`}`;};

const PATTERNS:Pattern[]=[
 {id:'p1-shape-pattern',family:'patterns:F001',from:[7487,5119],title:'What comes next in the shape pattern?',objective:'Find the part that repeats and use it to fill in a shape pattern.',skillIds:['P1.S.WN.05','P1.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(4),turning=v===3,[a,b,c]=turning?some(m,TURNS,3):some(m,SHAPES,3);
   const block=turning?(()=>{const s=m.r.int(0,3),step=m.r.pick([1,3]);return [0,1,2,3].map(i=>TURNS[(s+i*step)%4]);})():m.r.pick([[a,b],[a,a,b],[a,b,b],[a,b,c],[a,a,b,b],[a,b,c,c]]);
   const n=block.length,len=Math.max(2*n+m.r.int(1,n),7),all=Array.from({length:len+1},(_,i)=>block[i%n]);
   const gap=v===0||turning?len:v===1?m.r.int(n,len-2):len-1,items=all.slice(0,v===0||turning?len+1:len),answer=items[gap];items[gap]='?';
   const what=turning?'arrow':'shape',others=(turning?TURNS:[a,b,c,...SHAPES.filter(s=>![a,b,c].includes(s))]).filter(s=>s!==answer);
   return m.choose({ask:gap===items.length-1&&v!==2?`Which ${what} comes next?`:`Which ${what} is missing?`,answer,context:[`The ${what}s make a pattern.`],picture:{type:'pattern',items},
    clue:`A pattern repeats. Find the group of ${what}s that comes again and again.`,start:`Start from the first ${what}. Say the ${what}s until they begin again.`,
    steps:[['Find the part that repeats.',block.join(' ')],[`Say it again and again up to the ? mark.`,all.slice(0,gap+1).join(' ')],[`The missing ${what} is ${answer}.`]],
    slips:[{value:all[gap-1],slip:'the one before was copied',say:'That is the one just before. Look for the whole group that repeats.'}]},others,turning?4:3);
  }},
 {id:'p1-compare-sets',family:'whole-numbers:F005',from:[3,28979],title:'Which set has more?',objective:'Count two or three sets and compare them using more, fewer, greater and smaller.',skillIds:['P1.S.WN.04','P1.S.WN.01'],
  make:m=>{
   const v=m.variant(4),[A,B,C]=distinct(m,3,3,12),marks=some(m,SHAPES,3),names=['Set A','Set B','Set C'];
   const show=(ns:number[],labels:string[])=>table('Count the things',['Set','Things'],ns.map((n,i)=>[labels[i],row(n,marks[i])]));
   if(v<2){
    const ns=[A,B,C],best=v?Math.min(...ns):Math.max(...ns),word=v?'fewest':'most';
    return m.choose({ask:`Which set has the ${word} things?`,answer:names[ns.indexOf(best)],picture:show(ns,names),clue:'Count each set. Then compare the numbers.',start:'Start with Set A. Point to each thing as you count.',
     steps:[['Count each set.',`Set A: ${A}, Set B: ${B}, Set C: ${C}`],[`Find the ${v?'smallest':'greatest'} number.`,String(best)],[`${names[ns.indexOf(best)]} has the ${word} things.`]]},names);
   }
   if(v===2){
    const word=A>B?'more':'fewer';
    return m.choose({ask:'Fill in the blank: more or fewer?',context:[`Set A has ___ things than Set B.`],answer:word,picture:show([A,B],names),clue:'Count both sets. The bigger number means more.',start:'Count Set A first. Then count Set B.',
     steps:[['Count each set.',`Set A: ${A}, Set B: ${B}`],['Compare the numbers.',`${A} is ${A>B?'greater':'smaller'} than ${B}`],[`Set A has ${word} things than Set B.`]]},['more','fewer']);
   }
   const greater=m.r.pick([true,false]),big=Math.max(A,B),small=Math.min(A,B),x=greater?big:small,y=greater?small:big,word=greater?'greater':'smaller';
   return m.choose({ask:`Which sentence is correct?`,context:['Count the things in both sets.'],answer:`${x} is ${word} than ${y}`,picture:show([A,B],names),clue:`A ${word} number means ${greater?'more':'fewer'} things.`,start:'Count Set A and Set B. Write the two numbers down.',
    steps:[['Count each set.',`Set A: ${A}, Set B: ${B}`],[`Put the ${greater?'bigger':'smaller'} number first.`,`${x} is ${word} than ${y}`]]},[`${y} is ${word} than ${x}`,`${x} is ${greater?'smaller':'greater'} than ${y}`]);
  }},
 {id:'p1-picture-graph-row',family:'data-graphs:F000',from:[22272,22274],title:'Read or make one row of a picture graph',objective:'Count one row of a picture graph, or work out how many pictures a row needs.',skillIds:['P1.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(2),ns=distinct(m,3,2,10),list=some(m,FRUIT,3),i=m.r.int(0,2),[name,icon]=list[i],n=ns[i];
   if(!v){
    const sports=some(m,['Football','Swimming','Cycling','Running','Badminton'],3);
    return m.ask({ask:`How many pupils like ${sports[i].toLowerCase()}?`,answer:n,unit:'pupils',context:['Each ★ stands for 1 pupil.'],picture:table('Sports we like',['Sport','Pupils'],sports.map((s,k)=>[s,row(ns[k])])),
     clue:'Each picture stands for one pupil. Count the pictures in one row.',start:`Find the row for ${sports[i]}. Count its stars one by one.`,
     steps:[[`Find the ${sports[i]} row.`],['Count the stars. Each star is 1 pupil.',`${n} pupils`]],slips:[{value:ns[(i+1)%3],slip:'the wrong row was counted',say:`That is another row. Put your finger on ${sports[i]}.`}]});
   }
   const items=m.r.shuffle(list.flatMap(([,e],k)=>Array<string>(ns[k]).fill(e)));
   return m.ask({ask:`How many ★ must you draw for the ${name}s?`,answer:n,context:[`You are making a picture graph of this fruit. ${icon} is ${name==='apple'||name==='orange'?'an':'a'} ${name}.`,'Each ★ stands for 1 fruit.'],picture:{type:'pattern',items},
    clue:'Draw one star for each fruit of that kind.',start:`Look only for ${icon}. Cross out each one as you count.`,
    steps:[[`Count the ${name}s.`,`${n} ${name}s`],['Each fruit gets 1 star.',`${n} stars`]],slips:[{value:items.length,slip:'all the fruit were counted',say:`Count only the ${name}s ${icon}.`}]});
  }},
 {id:'p1-money-exchange',family:'money:F002',from:[19540,29930],title:'Change coins and notes for the same amount',objective:'Find coins or notes that make the same amount of money.',skillIds:['P1.S.MONEY.01','P1.S.MONEY.02'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES);
   const words:Record<number,string>={5:'5-cent',10:'10-cent',20:'20-cent',50:'50-cent'};
   if(v===0){
    const [big,small]=m.r.pick([[10,5],[20,5],[20,10],[50,5],[50,10],[100,10],[100,20],[100,50]]),k=big/small,coin=big===100?'$1 coin':`${words[big]} coin`;
    const say=(n:number,s:number)=>`${n} coins of ${s}¢`;
    const wrong=[say(k+1,small),say(k>2?k-1:k+2,small),say(k+3,small)];
    return m.choose({ask:`Which coins make the same amount as one ${coin}?`,context:[`${who} wants to change one ${coin} for small coins.`],answer:say(k,small),picture:figure(`One ${coin}.`,[{k:'circle',c:[0,0],r:3,fill:'b'},{k:'text',at:[0,0],t:big===100?'$1':`${big}¢`,big:true}]),
     clue:'Count on by the value of the small coin until you reach the same amount.',start:`Count in ${small}s. Stop when you reach ${big} cents.`,
     steps:[...(big===100?[['$1 is the same as 100 cents.'] as [string]]:[]),[`Count in ${small}s up to ${big}.`,Array.from({length:k},(_,i)=>(i+1)*small).join(', ')],[`That is ${k} coins, so the answer is ${say(k,small)}.`]]},wrong);
   }
   if(v===1){
    const [value,target,most]=m.r.pick([[20,10,5],[50,10,2],[10,5,4],[20,5,2]]),n=m.r.int(2,most),total=n*value,answer=total/target;
    const items:FigureItem[]=Array.from({length:n},(_,i)=>[{k:'circle' as const,c:[i*7,0] as Pt,r:3,fill:'b' as const},{k:'text' as const,at:[i*7,0] as Pt,t:`${value}¢`}]).flat();
    return m.ask({ask:`How many ${words[target]} coins make the same amount?`,answer,context:[`${who} has these coins.`],picture:figure(`${n} coins. Each coin is ${value}¢.`,items),
     clue:'First find how much money there is. Then count in the new coin.',start:`Count in ${value}s for the ${n} coins.`,
     steps:[['Find the money.',`${Array(n).fill(value).join(' + ')} = ${total} cents`],[`Count in ${target}s up to ${total}.`,Array.from({length:answer},(_,i)=>(i+1)*target).join(', ')],['Count how many numbers you said.',`${answer} coins`]],
     slips:[{value:n,slip:'the coins shown were counted',say:`That is how many coins ${who} has now. Change them into ${words[target]} coins.`},{value:total,slip:'the money was given',say:'That is the number of cents. How many coins is that?'}]});
   }
   const note=m.r.pick([2,5,10]),k=m.r.int(2,note===10?5:note===5?6:9),total=note*k;
   return m.ask({ask:`How many $${note} notes can ${who} get for them?`,answer:k,unit:'notes',context:[`${who} has ${total} one-dollar coins.`,'The bank changes them for notes of the same amount.'],
    picture:table('The note',['Note','Value'],[[`$${note} note`,`$${note}`]]),
    clue:'The notes must be worth the same as the coins.',start:`${total} one-dollar coins make $${total}. Count in ${note}s.`,
    steps:[['Find the money.',`$${total}`],[`Count in ${note}s up to ${total}.`,Array.from({length:k},(_,i)=>(i+1)*note).join(', ')],['Count how many numbers you said.',`${k} notes`]],
    slips:[{value:total,slip:'the number of coins was kept',say:`Each note is worth $${note}. You need fewer notes than coins.`}]});
  }},
 {id:'p1-graph-between',family:'data-graphs:F010',from:[66656,54977],title:'More than one child, fewer than another',objective:'Use a picture graph to find a number that is between two others.',skillIds:['P1.S.GRAPH.01','P1.S.WN.04'],
  make:m=>{
   const v=m.variant(2),names=some(m,NAMES,4),lo=m.r.int(2,6);
   if(!v){
    const hi=lo+m.r.int(3,4),mid=m.r.int(lo+1,hi-1),out=m.r.pick([lo-1,hi+m.r.int(1,2)]),ns=[lo,hi,mid,out],order=m.r.shuffle([0,1,2,3]);
    return m.choose({ask:`Who has more stickers than ${names[0]} but fewer than ${names[1]}?`,answer:names[2],context:['Each ★ stands for 1 sticker.'],picture:table('Stickers',['Name','Stickers'],order.map(i=>[names[i],row(ns[i])])),
     clue:'The number must be bigger than one and smaller than the other.',start:`Count the stickers for ${names[0]} and for ${names[1]} first.`,
     steps:[['Count the two rows.',`${names[0]}: ${lo}, ${names[1]}: ${hi}`],[`Find a number bigger than ${lo} and smaller than ${hi}.`,String(mid)],[`${names[2]} has ${mid} stickers.`]]},[names[0],names[1],names[3]]);
   }
   const hi=lo+2,want=lo+1;
   return m.choose({ask:`Which row can be drawn for ${names[2]}?`,answer:row(want),context:['Each ★ stands for 1 sticker.',`${names[2]} has more stickers than ${names[0]} but fewer than ${names[1]}.`],
    picture:table('Stickers',['Name','Stickers'],[[names[0],row(lo)],[names[1],row(hi)],[names[2],'?']]),
    clue:'The number must be bigger than one and smaller than the other.',start:`Count the stars for ${names[0]} and for ${names[1]}.`,
    steps:[['Count the two rows.',`${names[0]}: ${lo}, ${names[1]}: ${hi}`],['Find the number between them.',`${lo}, ${want}, ${hi}`],[`${names[2]} has ${want} stickers.`,row(want)]]},[row(lo),row(hi),row(hi+1)]);
  }},
 {id:'p1-graph-two-rows',family:'data-graphs:F008',from:[22289,29938],title:'Fill in two missing rows of a graph',objective:'Use the total to find two missing rows of a picture graph.',skillIds:['P1.S.GRAPH.01','P1.S.AS.05'],
  make:m=>{
   const v=m.variant(2),names=some(m,NAMES,v?3:4),graph=(cells:string[])=>table('Bananas eaten',['Name','Bananas (● is 1)'],names.map((n,i)=>[n,cells[i]]));
   if(!v){
    const a=m.r.int(2,6),b=m.r.int(2,6),e=m.r.int(2,4),total=a+b+2*e;
    return m.pair({ask:`(a) How many bananas did ${names[2]} eat? (b) How many bananas did ${names[3]} eat?`,context:[`The 4 children ate ${total} bananas altogether.`,`${names[2]} and ${names[3]} ate the same number.`],
     picture:graph([row(a,'●'),row(b,'●'),'?','?']),clue:'Take away what you know. Share what is left into two equal groups.',start:`Add the bananas of ${names[0]} and ${names[1]} first.`,
     steps:[['Add the two rows you can see.',`${a} + ${b} = ${a+b}`],['Take that away from the total.',`${total} − ${a+b} = ${2*e}`],['Split it into two equal parts.',`${e} + ${e} = ${2*e}`],[`Each of them ate ${e} bananas.`]]},[e,e],[`(a) ${names[2]}`,`(b) ${names[3]}`]);
   }
   const a=m.r.int(3,7),more=m.r.int(1,3),b=a+more,c=m.r.int(2,6),total=a+b+c;
   return m.pair({ask:`(a) How many bananas did ${names[1]} eat? (b) How many bananas did ${names[2]} eat?`,context:[`The 3 children ate ${total} bananas altogether.`,`${names[1]} ate ${more} more than ${names[0]}.`],
    picture:graph([row(a,'●'),'?','?']),clue:'Find one missing row first. Then use the total for the other.',start:`Count the bananas of ${names[0]}. Then add ${more}.`,
    steps:[[`(a) ${names[1]} ate ${more} more than ${a}.`,`${a} + ${more} = ${b}`],['Add the two rows you know now.',`${a} + ${b} = ${a+b}`],['(b) Take that away from the total.',`${total} − ${a+b} = ${c}`]]},[b,c],[`(a) ${names[1]}`,`(b) ${names[2]}`]);
  }},
 {id:'p1-graph-same-count',family:'data-graphs:F004',from:[12487],title:'Who has the same number?',objective:'Find the row of a picture graph that has as many pictures as a named row.',skillIds:['P1.S.GRAPH.01'],
  make:m=>{
   const names=some(m,NAMES,4),[n,x,y]=distinct(m,3,3,9),ns=m.r.shuffle([n,n,x,y]),first=ns.indexOf(n),second=ns.lastIndexOf(n),[ask,other]=m.variant(2)?[second,first]:[first,second];
   return m.choose({ask:`Who has as many shells as ${names[ask]}?`,answer:names[other],context:['Each ● stands for 1 shell.'],picture:table('Shells',['Name','Shells'],names.map((name,i)=>[name,row(ns[i],'●')])),
    clue:'“As many as” means the same number.',start:`Count the shells of ${names[ask]}. Then look for a row with that many.`,
    steps:[[`Count the row of ${names[ask]}.`,`${n} shells`],['Count the other rows.',names.filter((_,i)=>i!==ask).map(name=>`${name}: ${ns[names.indexOf(name)]}`).join(', ')],[`${names[other]} also has ${n} shells.`]]},names.filter((_,i)=>i!==ask));
  }},
 {id:'p1-shorter-longer',family:'measurement:F002',from:[5125,41381,29342],title:'Find the shorter or longer strip',objective:'Compare lengths with a given length: shorter, longer, or in between.',skillIds:['P1.S.LENGTH.01'],
  make:m=>{
   const v=m.variant(3),letters=['A','B','C'];
   const draw=(names:string[],lens:number[])=>figure(`Strips that start at the same line. ${names.map((n,i)=>`${n} is ${lens[i]} squares long`).join('. ')}.`,
    names.flatMap((n,i)=>[{k:'poly' as const,p:rect(0,-i*2,lens[i],1),fill:(n.length>1?'b':'c') as 'b'|'c'},{k:'text' as const,at:[-2.5,-i*2+.5] as Pt,t:n}]));
   if(v<2){
    const word=v?'longer':'shorter',ref=m.r.int(6,10),good=v?ref+m.r.int(2,5):ref-m.r.int(2,4),bad=v?[ref-m.r.int(1,4),ref]:[ref+m.r.int(1,4),ref],ans=m.r.int(0,2),rest=m.r.shuffle(bad);
    const lens=letters.map((_,i)=>i===ans?good:rest.pop()!),names=['Stick',...letters];
    return m.choose({ask:`Which strip is ${word} than the stick?`,answer:letters[ans],context:['All the strips start at the same line.'],picture:draw(names,[ref,...lens]),
     clue:`A ${word} strip ends ${v?'after':'before'} the stick ends.`,start:'Look where the stick ends. Then check where each strip ends.',
     steps:[['Look at the end of the stick.'],[`Only strip ${letters[ans]} ends ${v?'after':'before'} it.`],[`Strip ${letters[ans]} is ${word} than the stick.`]]},letters);
   }
   const key=m.r.int(4,5),pencil=key+m.r.int(4,6),mid=m.r.int(key+1,pencil-1),ans=m.r.int(0,2),rest=m.r.shuffle([key-m.r.int(1,2),pencil+m.r.int(1,3)]);
   const lens=letters.map((_,i)=>i===ans?mid:rest.length?rest.pop()!:key);
   return m.choose({ask:'Which strip is longer than the key but shorter than the pencil?',answer:letters[ans],context:['All the strips start at the same line.'],picture:draw(['Key','Pencil',...letters],[key,pencil,...lens]),
    clue:'The strip must end after the key and before the pencil.',start:'Find where the key ends and where the pencil ends.',
    steps:[['Look for a strip that goes past the end of the key.'],['It must also stop before the end of the pencil.'],[`Strip ${letters[ans]} does both.`]]},letters);
  }},
 {id:'p1-clock-later',family:'time:F005',from:[29933,54950],title:'What time will it be later?',objective:'Read a clock and count on by hours or half an hour.',skillIds:['P1.S.TIME.01','P1.S.TIME.03'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES),h=m.r.int(1,12);
   if(v===0){
    const add=m.r.int(1,4),end=(h+add-1)%12+1;
    return m.ask({ask:`Which number will the short hour hand point to after ${count(add,'hour')}?`,answer:end,context:['The clock shows the time now.'],picture:{type:'clock',minutes:h*60},
     clue:'Each hour, the short hand moves on to the next number.',start:`The short hand is at ${h}. Move it on, one number for each hour.`,
     steps:[['Read the clock.',`${h} o’clock`],[`Count on ${count(add,'hour')}.`,Array.from({length:add},(_,i)=>(h+i)%12+1).join(', ')],[`The short hand will point to ${end}.`]],
     slips:[{value:h,slip:'the time now was given',say:'That is where the hand is now. Move it on.'},{value:(h-add+11)%12+1,slip:'the hours were counted back',say:'“After” means count forward.'}]});
   }
   const half=v===2&&m.r.pick([true,false]),start=h*60+(half?30:0),add=v===1?30:60,end=start+add,say=add===30?'30 minutes':'1 hour';
   const story=m.r.pick([['starts to read',`reads for ${say}`,'stop'],['leaves home',`walks for ${say}`,'get there'],['starts to draw',`draws for ${say}`,'stop']]);
   return m.choose({ask:`What time does ${who} ${story[2]}?`,answer:hourWords(end),context:[`${who} ${story[0]} at the time on the clock.`,`${who} ${story[1]}.`],picture:{type:'clock',minutes:start},
    clue:add===30?'30 minutes is half an hour. The long hand goes half way round.':'In 1 hour the long hand goes one full round.',start:`Read the clock first. Then count on ${say}.`,
    steps:[['Read the clock.',hourWords(start)],[`Count on ${say}.`,hourWords(end)]]},[hourWords(end+30),hourWords(end-60),hourWords(end+60),hourWords(start)]);
  }},
 {id:'p1-number-pattern-ends',family:'patterns:F000',from:[67007,7501],title:'Carry a number pattern on',objective:'Find the rule of a number pattern and use it forwards and backwards.',skillIds:['P1.S.WN.05'],
  make:m=>{
   const v=m.variant(2),d=m.r.pick([1,2,3,5,10]),down=m.r.pick([true,false]),step=down?-d:d,low=m.r.int(d+1,d===10?40:60),first=down?low+d*5:low,t=Array.from({length:5},(_,i)=>first+i*step);
   if(!v)return m.pair({ask:'What are the first and last numbers?',context:['The numbers make a pattern. The same rule is used each time.'],picture:{type:'pattern',items:['(a)',String(t[1]),String(t[2]),String(t[3]),'(b)']},
    clue:'See how the numbers change from one to the next.',start:`Look at ${t[1]} and ${t[2]}. Do the numbers get bigger or smaller? By how much?`,
    steps:[['Find the rule.',`${t[1]} to ${t[2]} is ${down?'−':'+'} ${d}`],['(a) Go back one step from the first number you see.',`${t[1]} ${down?'+':'−'} ${d} = ${t[0]}`],['(b) Go on one step from the last number you see.',`${t[3]} ${down?'−':'+'} ${d} = ${t[4]}`]]},[t[0],t[4]],['(a) First number','(b) Last number']);
   const rule=(sign:string,n:number)=>`${sign} ${n}`,answer=rule(down?'−':'+',d),other=d===1?2:d===10?5:d+1;
   return m.choose({ask:'What do you do each time to get the next number?',answer,context:['The numbers make a pattern.'],picture:{type:'pattern',items:t.slice(0,4).map(String)},
    clue:'Bigger numbers mean you add. Smaller numbers mean you take away.',start:`Compare ${t[0]} and ${t[1]}.`,
    steps:[['See if the numbers get bigger or smaller.',down?'smaller':'bigger'],['Find how much they change.',`${t[0]} ${down?'−':'+'} ${d} = ${t[1]}`],[`The rule is ${answer}.`]]},[rule(down?'+':'−',d),rule(down?'−':'+',other),rule(down?'+':'−',other)]);
  }},
 {id:'p1-growing-groups',family:'patterns:F002',from:[36737],title:'How many in the next picture?',objective:'See how groups of shapes grow and count the next ones.',skillIds:['P1.S.WN.05'],
  make:m=>{
   const d=m.r.int(1,3),a=m.r.int(1,4),mark=m.r.pick(SHAPES),far=m.variant(2)?5:4,ns=[0,1,2].map(i=>a+i*d),answer=a+(far-1)*d,ord=['1st','2nd','3rd'];
   return m.ask({ask:`How many ${mark} will be in the ${far}th picture?`,answer,context:['The pictures grow in the same way each time.'],picture:table('A growing pattern',['Picture','Shapes'],ns.map((n,i)=>[ord[i],row(n,mark)])),
    clue:'Count each picture. See how many more there are each time.',start:`Count the 1st and 2nd pictures: ${ns[0]} and ${ns[1]}.`,
    steps:[['Count the shapes.',ns.join(', ')],['Find how many more each time.',`${ns[1]} − ${ns[0]} = ${d}`],[`Keep adding ${d} up to the ${far}th picture.`,Array.from({length:far},(_,i)=>a+i*d).join(', ')]],
    slips:[{value:answer-d,slip:'one step too few',say:`That is the picture before. Go on to the ${far}th.`},{value:answer+d,slip:'one step too many',say:`You went one picture too far. Stop at the ${far}th.`}]});
  }},
 {id:'p1-graph-mistake',family:'new:graph-mistake',from:[38343],title:'Find the mistake in a picture graph',objective:'Check a picture graph against the facts and find the row that is wrong.',skillIds:['P1.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES),days=['Monday','Tuesday','Wednesday'],ns=distinct(m,3,2,9),i=m.r.int(0,2),diff=m.r.int(1,2)*(ns[i]>3?m.r.pick([1,-1]):1),shown=ns.map((n,k)=>k===i?n+diff:n);
   const context=[`${who} got ${ns[0]} stars on Monday, ${ns[1]} on Tuesday and ${ns[2]} on Wednesday.`,'One row of the graph is wrong. Each ★ stands for 1 star.'];
   const picture=table('Stars',['Day','Stars'],days.map((d,k)=>[d,row(shown[k])])),check=['Count each row.',days.map((d,k)=>`${d}: ${shown[k]}`).join(', ')] as [string,string];
   if(!v)return m.choose({ask:'Which row is wrong?',answer:days[i],context,picture,clue:'Count each row. Check it with the number in the words.',start:'Start with Monday. Count its stars.',
    steps:[check,[`${days[i]} should have ${ns[i]} stars.`],[`So the ${days[i]} row is wrong.`]]},days);
   const more=diff>0;
   return m.ask({ask:`How many stars must be ${more?'taken away from':'added to'} the ${days[i]} row?`,answer:Math.abs(diff),unit:'stars',context,picture,clue:'Compare the stars in the graph with the number in the words.',start:`Count the ${days[i]} row. It should have ${ns[i]}.`,
    steps:[[`Count the ${days[i]} row.`,`${shown[i]} stars`],['Find the difference.',`${Math.max(shown[i],ns[i])} − ${Math.min(shown[i],ns[i])} = ${Math.abs(diff)}`]],slips:[{value:ns[i],slip:'the right total was given',say:`That is how many the row should have. How many must be ${more?'taken away':'added'}?`}]});
  }},
 {id:'p1-clock-pattern',family:'new:clock-pattern',from:[38342],title:'Which time comes next?',objective:'Find how the clock times change and say the next time.',skillIds:['P1.S.TIME.01','P1.S.TIME.03'],
  make:m=>{
   const step=m.variant(2)?30:60,start=m.r.int(1,12)*60+m.r.pick([0,30]),t=[0,1,2].map(i=>start+i*step),next=start+3*step;
   return m.choose({ask:'What time should the next clock show?',answer:hourWords(next),context:['The clocks make a pattern.'],
    picture:figure(`Three clocks in order. ${t.map((x,i)=>`Clock ${i+1}: ${hands(x)}`).join('. ')}.`,t.flatMap((x,i)=>clockFace(i*10,x))),
    clue:'Read each clock. See how much later the next one is.',start:'Read the first clock and the second clock. How much time passed?',
    steps:[['Read the clocks.',t.map(hourWords).join(', ')],['Find the rule.',`each clock is ${step===30?'half an hour':'1 hour'} later`],[`The next time is ${hourWords(next)}.`]]},[hourWords(next+30),hourWords(next-30),hourWords(next+60),hourWords(t[2])]);
  }},
];
export default define(1,PATTERNS);
