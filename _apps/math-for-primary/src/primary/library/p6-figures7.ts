import {define,type Maker,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES,count,gcd,num,plain,type Slip,type Step} from '../core/kit';

/** Patterns, arrangements, folding, cubes and shading: types first met in newly read papers. */
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const words=(at:Pt,t:string,dx=0,dy=0):FigureItem=>({k:'text',at,t,dx,dy});
const nth=(n:number)=>`${n}${n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th'}`;

/* ---------- multiples that avoid a digit ---------- */
const avoidDigit=(m:Maker)=>{
 const {k,d,list,has}=m.until(()=>{const k=m.r.pick([3,4,6,7,8,9]),d=m.r.int(1,9),list=range(99).map(i=>i+1).filter(x=>x>9&&x%k===0);return {k,d,list,has:list.filter(x=>String(x).includes(String(d)))};},x=>x.has.length>=3);
 const first=list[0],last=list[list.length-1],n=list.length,sum=(first+last)*n/2,without=n-has.length;
 return m.pair({context:[`The pattern ${first}, ${first+k}, ${first+2*k}, …, ${last} is made up of all the 2-digit multiples of ${k}, written from the smallest to the greatest.`],
  ask:`(a) Find the sum of all the numbers in the pattern. (b) How many of the numbers do not contain the digit ${d}?`,
  clue:'Numbers that go up in equal steps can be paired: first with last, second with second last. For the digit, it is quicker to list the numbers that do contain it.',
  start:`Find how many numbers there are: (${last} − ${first}) ÷ ${k} + 1.`,
  steps:[['Count the numbers.',`(${last} − ${first}) ÷ ${k} + 1 = ${n}`],['(a) Every pair from the two ends has the same total.',`(${first} + ${last}) × ${n} ÷ 2 = ${num(sum)}`],[`(b) List the numbers that contain ${d}: ${has.join(', ')}.`,`There are ${has.length} of them.`],['Take them away from all the numbers.',`${n} − ${has.length} = ${without}`]]},[sum,without],['(a) Sum','(b) Numbers without the digit']);
};

/* ---------- two patterns taking turns ---------- */
const interleaved=(m:Maker)=>{
 const v=m.variant(3);
 const x=m.until(()=>{const a=m.r.int(2,7),b=m.r.int(2,30),f=v===1?3:2,g=v===1?2:v===0?2:m.r.int(3,9),p=m.r.int(11,v===1?12:14);
  const term=(i:number)=>{const j=Math.floor((i-1)/2);return i%2?a*f**j:v===2?b+g*j:b*g**j;};return {a,b,f,g,p,term};},x=>x.term(x.p)<=2000&&x.a!==x.b&&range(8).every(i=>i<2||x.term(i+1)!==x.term(i)));
 const shown=range(8).map(i=>x.term(i+1)),odd=x.p%2===1,mine=range(Math.ceil(x.p/2)).map(j=>x.term(2*j+(odd?1:2))),rule=odd?`× ${x.f}`:v===2?`+ ${x.g}`:`× ${x.g}`;
 return m.ask({context:[`A number pattern begins ${shown.join(', ')}, …`],ask:`What is the ${nth(x.p)} number in the pattern?`,answer:x.term(x.p),
  clue:'Two patterns are taking turns. Look at every other number.',start:`Write down the 1st, 3rd, 5th and 7th numbers in one line, and the 2nd, 4th, 6th and 8th in another.`,
  steps:[['Numbers in odd places.',`${[0,2,4,6].map(i=>shown[i]).join(', ')}: each is ${x.f} times the one before.`],['Numbers in even places.',`${[1,3,5,7].map(i=>shown[i]).join(', ')}: ${v===2?`each is ${x.g} more than the one before.`:`each is ${x.g} times the one before.`}`],
   [`The ${nth(x.p)} number is in an ${odd?'odd':'even'} place. It is number ${mine.length} of that line.`],[`Carry that line on with ${rule}.`,mine.join(', ')]],
  slips:[s(x.term(x.p-1),'the other pattern was used','That number belongs to the other line. Check whether the place is odd or even.'),s(x.term(x.p-2),'one step too few was taken','You stopped one step early in that line.')]});
};

/* ---------- semicircles inside a semicircle ---------- */
function semicircles(k:number){
 const items:FigureItem[]=[];
 range(k).forEach(f=>{const n=f+2,cx=f*23,R=10;items.push({k:'sector',c:[cx,0],r:R,from:0,to:180,fill:'shade'},
  ...range(n).map(i=>({k:'sector' as const,c:[cx-R+R/n+i*2*R/n,0] as Pt,r:R/n,from:0,to:180,fill:'paper' as const})),words([cx,0],`Figure ${f+1}`,0,-16));});
 return figure('Three figures. Each is a large semicircle with smaller identical semicircles along its diameter: two in Figure 1, three in Figure 2 and four in Figure 3. The part of the large semicircle outside the small ones is shaded.',items);
}
const semi=(m:Maker)=>{
 const v=m.variant(3),n=m.r.int(5,19),each=m.r.int(2,9),A=each*(n+1),shaded=A-each;
 const context=[`Every large semicircle has an area of ${num(A)} cm². The small semicircles in one figure are identical and fit side by side along the diameter.`,'Figure 1 has 2 small semicircles, Figure 2 has 3, Figure 3 has 4, and the pattern goes on.'],picture=semicircles(3);
 const clue='When a diameter is half as long, the area is only a quarter, because both the width and the height are halved. So compare the diameters first.';
 const each_=`In Figure ${n} there are ${n+1} small semicircles. Each diameter is 1/${n+1} of the large one, so each area is 1/${(n+1)**2} of the large area.`;
 const together:Step=['All the small semicircles together.',`${n+1} × 1/${(n+1)**2} = 1/${n+1} of the large semicircle`];
 if(v===2){const N=m.r.int(20,60);return m.pair({context,picture,ask:`Find the ratio of the shaded area to the unshaded area in Figure ${N}. Give it in its simplest form.`,clue,start:`Find the unshaded fraction of Figure 1, then Figure 2. Then think about Figure ${N}.`,
  steps:[[`Figure ${N} has ${N+1} small semicircles. Each has 1/${(N+1)**2} of the large area.`],['So the unshaded part is this fraction of the large semicircle.',`${N+1} × 1/${(N+1)**2} = 1/${N+1}`],['The rest is shaded.',`1 − 1/${N+1} = ${N}/${N+1}`],['Compare the two parts.',`shaded : unshaded = ${N} : 1`]]},[N,1],['Shaded (first term)','Unshaded (second term)']);}
 return m.ask({context,picture,ask:`What is the ${v?'shaded':'unshaded'} area in Figure ${n}?`,answer:v?shaded:each,unit:'cm²',clue,start:`Work out how many small semicircles Figure ${n} has. Then compare one small diameter with the large diameter.`,
  steps:[[each_],together,['The unshaded area.',`${num(A)} ÷ ${n+1} = ${each} cm²`],...(v?[['The shaded area is the rest.',`${num(A)} − ${each} = ${shaded} cm²`] as Step]:[])],
  slips:[s(v?each:shaded,v?'the unshaded area was given':'the shaded area was given',`That is the ${v?'unshaded':'shaded'} area.`),s(A/(v?n:n+1)*(v?n-1:1),'one small semicircle was missed',`Figure ${n} has ${n+1} small semicircles, not ${n}.`)]});
};

/* ---------- a frame on a number table ---------- */
const frame=(m:Maker)=>{
 const v=m.variant(3),w=m.r.int(7,10),rows=6,total=w*rows,r=m.r.int(1,rows-2),col=m.r.int(1,w-2),c=r*w+col+1,sum=8*c,name=m.r.pick(NAMES),low=c-w-1,high=c+w+1;
 const picture=table(`The numbers 1 to ${total}, ${w} in each row`,[],range(rows).map(i=>range(w).map(j=>i*w+j+1)));
 const context=[`The numbers 1 to ${total} are written in a table with ${w} numbers in each row.`,`${name} has a square frame that covers 9 squares of the table. The centre of the frame is solid, so the number under it is hidden and only the other 8 numbers are seen.`];
 const balance=`Numbers facing each other across the centre balance. For example, one is 1 less than the hidden number and the other is 1 more.`;
 const clue='Call the hidden number the middle. The numbers on opposite sides of it are the same distance below and above it.';
 if(v===0)return m.ask({context:[...context,`The smallest number seen in the frame is ${low}.`],ask:'What is the average of the 8 numbers seen?',answer:c,picture,clue,start:`${low} is in the top left square. Find the numbers in the top row and the other rows of the frame.`,
  steps:[['The top row of the frame.',`${low}, ${low+1}, ${low+2}`],['The hidden number is one row down and one place to the right.',`${low} + ${w} + 1 = ${c}`],[balance],['So the average of the 8 numbers is the hidden number.',`${c}`]],
  slips:[s(sum,'the sum was given','That is the sum of the 8 numbers. Divide it by 8.'),s(low+w,'the number below the smallest was taken as the centre','The centre is one row down and one place to the right.')]});
 if(v===1)return m.ask({context:[...context,`The 8 numbers seen add up to ${num(sum)}.`],ask:'What number is hidden?',answer:c,picture,clue,start:'Place the frame anywhere. Add the two numbers on opposite sides and compare with the hidden one.',
  steps:[[balance],['So the 8 numbers make 4 pairs, and each number is worth the hidden number on average.',`${num(sum)} ÷ 8 = ${c}`]],
  slips:[s(sum/4,'the sum was divided by 4','There are 8 numbers, so divide by 8.'),s(sum/9,'the sum was divided by 9','The hidden number is not part of the sum. Only 8 numbers are added.')]});
 return m.ask({context:[...context,`The 8 numbers seen add up to ${num(sum)}.`],ask:'What is the greatest number seen in the frame?',answer:high,picture,clue,start:`Find the hidden number first: ${num(sum)} ÷ 8.`,
  steps:[[balance],['Find the hidden number.',`${num(sum)} ÷ 8 = ${c}`],['The greatest number is at the bottom right, one row down and one place to the right.',`${c} + ${w} + 1 = ${high}`]],
  slips:[s(c,'only the hidden number was found','That is the hidden number. Now move to the bottom right of the frame.'),s(c+w,'the number below the centre was taken','The greatest number is one place further to the right.')]});
};

/* ---------- houses up one side and back the other ---------- */
const houses=(m:Maker)=>{
 const v=m.variant(3),each=m.r.int(14,60),N=2*each,a=m.r.int(3,each-2),b=N+1-a,x=m.until(()=>m.r.int(2,each-1),x=>x!==a),name=m.r.pick(NAMES);
 const items:FigureItem[]=[{k:'line',p:[[0,0],[22,0]],arrow:true},{k:'line',p:[[22,6],[0,6]],arrow:true},{k:'line',p:[[23,1],[23,5]],arrow:true},
  words([2,-1.6],'1'),words([6,-1.6],'2'),words([10,-1.6],'3'),words([15,-1.6],'…'),words([15,7.6],'…'),words([2,7.6],'last house'),words([11,3],'road')];
 const picture=figure('A road with houses on both sides. The numbers 1, 2, 3 go along one side and the numbering comes back along the other side to the last house.',items);
 const context=[`The houses in ${name}’s street are numbered 1, 2, 3 and so on up one side of the road, and then back down the other side.`,'Both sides have the same number of houses, and every house faces one house.',`House ${a} is opposite house ${b}.`];
 const clue='Walk along the road: the number on one side goes up by 1 while the number on the other side goes down by 1.';
 const start=`Add the numbers of the two houses that face each other: ${a} + ${b}.`;
 const pairs:Step=['Facing numbers always have the same total.',`${a} + ${b} = ${N+1}`];
 const first:Step=['House 1 faces the last house, so the last house number is 1 less than that total.',`${N+1} − 1 = ${N}`];
 if(v===0)return m.ask({context,picture,ask:'How many houses are there in the street?',answer:N,unit:'houses',clue,start,steps:[pairs,first],slips:[s(N+1,'the total was not reduced by 1','That is the total of a facing pair. House 1 faces the last house.'),s(b,'the larger house number was taken as the last one',`House ${b} is not the last house. House 1 faces the last house.`)]});
 if(v===1)return m.ask({context,picture,ask:`Which house is opposite house ${x}?`,answer:N+1-x,clue,start,steps:[pairs,[`House ${x} and the house facing it have the same total.`,`${N+1} − ${x} = ${N+1-x}`]],slips:[s(b+(x-a),'the facing number was moved the wrong way','When one side goes up, the other side goes down.'),s(N-x,'the total was taken as the number of houses',`Facing houses add up to ${N+1}.`)]});
 return m.ask({context,picture,ask:'How many houses are there on each side of the road?',answer:each,unit:'houses',clue,start,steps:[pairs,first,['Share the houses equally between the two sides.',`${N} ÷ 2 = ${each}`]],slips:[s(N,'all the houses were counted','That is both sides together. Halve it.'),s((b-a)/2,'the difference was halved','Add the two facing numbers, do not subtract them.')]});
};

/* ---------- folded sheets ---------- */
const booklet=(m:Maker)=>{
 const v=m.variant(3),n=m.r.int(6,30),N=4*n,picture={type:'table' as const,caption:'A booklet made from 2 sheets',head:['Sheet','Page numbers printed on it'],rows:[['Outside sheet','1, 2, 7, 8'],['Inside sheet','3, 4, 5, 6']]};
 const context=['A booklet is made by placing sheets of paper on top of one another and folding them all in half together. Each sheet then holds 4 pages: 2 on the front and 2 on the back.','The pages are numbered 1, 2, 3 and so on from the front of the booklet to the back.'];
 const clue='Each sheet takes two pages from near the front and two from near the back. Look at the smallest and largest numbers on each sheet in the table.';
 const lead=(t:number):Step=>[`The smallest and largest page numbers on any one sheet have the same total: one more than the number of pages.`,`${t} + 1 = ${t+1}`];
 if(v===0)return m.pair({context,picture,ask:`A booklet uses ${n} sheets. What are (a) the smallest and (b) the greatest page numbers on the sheet in the middle?`,clue,start:`Find the number of pages in ${n} sheets first.`,
  steps:[['Find the number of pages.',`${n} × 4 = ${N}`],['The middle sheet holds the 4 middle pages. Half of the pages come before the centre fold.',`${N} ÷ 2 = ${N/2}`],['(a) The smallest is 1 page before page '+N/2+'.',`${N/2} − 1 = ${2*n-1}`],['(b) The greatest is 2 pages after page '+N/2+'.',`${N/2} + 2 = ${2*n+2}`]]},[2*n-1,2*n+2],['(a) Smallest page','(b) Greatest page']);
 const k=m.r.int(2,n-1),low=2*k-1,high=N-low+1,four=[low,low+1,high-1,high];
 if(v===1)return m.ask({context:[...context,`One sheet of a booklet holds pages ${four[0]}, ${four[1]}, ${four[2]} and ${four[3]}.`],picture,ask:'How many pages does the booklet have?',answer:N,unit:'pages',clue,start:`Add the smallest and the largest numbers on that sheet: ${low} + ${high}.`,
  steps:[['Add the smallest and largest numbers on the sheet.',`${low} + ${high} = ${low+high}`],['On the outside sheet, this is page 1 plus the last page, so take away 1.',`${low+high} − 1 = ${N}`]],
  slips:[s(high,'the largest page on the sheet was taken as the last page',`There are pages after page ${high}: they are on the sheets outside this one.`),s(low+high,'1 was not taken away','Check with the 2-sheet booklet: 1 + 8 = 9, but it has 8 pages.')]});
 return m.ask({context:[...context,`A booklet has ${N} pages.`],picture,ask:`What is the greatest page number on the same sheet as page ${low}?`,answer:high,clue,start:`Use the outside sheet: page 1 is with page ${N}.`,
  steps:[lead(N),[`Take page ${low} away from that total.`,`${N+1} − ${low} = ${high}`]],slips:[s(N-low,'1 too few','Check with the outside sheet: page 1 is on the same sheet as the last page.'),s(low+1,'the page next to it was given','That page is on the same sheet, but the sheet also has pages from the back of the booklet.')]});
};

/* ---------- cut in half and stack ---------- */
const stack=(m:Maker)=>{
 const v=m.variant(3),{c,tenth}=m.until(()=>({c:m.r.int(4,8),tenth:m.r.int(12,48)}),x=>x.tenth*2**x.c<=6000),t=tenth/10,pieces=2**c,h=tenth*pieces/10,thing=m.r.pick(['plank','sheet of foam','slab of clay','block of sponge']);
 const picture=figure('One piece, then after 1 cut two pieces stacked, then after 2 cuts four pieces stacked.',[
  {k:'poly',p:rect(0,0,12,1.5),fill:'b'},words([6,0],'start',0,-14),{k:'poly',p:rect(15,0,6,1.5),fill:'b'},{k:'poly',p:rect(15,1.5,6,1.5),fill:'b'},words([18,0],'1 cut',0,-14),
  ...range(4).map(i=>({k:'poly' as const,p:rect(24,i*1.5,3,1.5),fill:'b' as const})),words([25.5,0],'2 cuts',0,-14)]);
 const context=[`A ${thing} is ${plain(t)} cm thick. It is cut in half and one half is placed on top of the other. The whole stack is then cut in half again and one half placed on top of the other, and so on.`];
 const clue='Every cut doubles the number of pieces in the stack.';
 const double:Step=[`Double the number of pieces ${c} times, starting with 1.`,range(c+1).map(i=>2**i).join(', ')];
 if(v===0)return m.pair({context,picture,ask:`(a) How many pieces are in the stack after ${c} cuts? (b) How tall is the stack then, in centimetres?`,clue,start:`Write down the number of pieces after 1 cut, 2 cuts and 3 cuts.`,
  steps:[double,['(a) Number of pieces.',`${pieces}`],['(b) Each piece is '+plain(t)+' cm thick.',`${pieces} × ${plain(t)} = ${plain(h)} cm`]]},[pieces,plain(h)],['(a) Pieces','(b) Height (cm)'],true);
 if(v===1){const M=Math.round(h/100);if(h<150||Math.abs(h%100-50)<1)return stack(m);
  return m.ask({context,picture,ask:`How tall is the stack after ${c} cuts? Give your answer to the nearest metre.`,answer:M,unit:'m',clue,start:`Find the number of pieces after ${c} cuts first.`,
  steps:[double,['Multiply by the thickness of one piece.',`${pieces} × ${plain(t)} = ${plain(h)} cm`],['Change to metres and round.',`${plain(h)} cm = ${plain(h/100)} m, which is ${M} m to the nearest metre`]],
  slips:[s(Math.round(c*t/100*2),'the number of pieces was found by multiplying by 2 once','Each cut doubles the pieces again: 2, 4, 8 and so on.'),s(Math.round(h),'centimetres were not changed to metres','100 cm make 1 m.')]});}
 const limit=Math.floor(h*.8);
 return m.ask({context,picture,ask:`What is the fewest number of cuts needed for the stack to be taller than ${limit} cm?`,answer:c,unit:'cuts',clue,start:`Double the height after each cut: start with ${plain(t)} cm.`,
  steps:[['The height doubles with every cut.',range(c+1).map(i=>plain(tenth*2**i/10)).join(', ')+' cm'],[`The first height above ${limit} cm comes after this many cuts.`,`${c}`]],
  slips:[s(c-1,'one cut too few',`After ${c-1} cuts the stack is only ${plain(h/2)} cm tall.`),s(c+1,'the starting piece was counted as a cut','The height at the start has had 0 cuts.')]});
};

/* ---------- square spiral of numbers ---------- */
/** Position of the i-th number of the spiral (0 is the start). */
function spiralAt(n:number):Pt[]{const dir:Pt[]=[[1,0],[0,1],[-1,0],[0,-1]],out:Pt[]=[[0,0]];for(let side=0;out.length<n;side++)for(let j=0;j<=Math.floor(side/2)&&out.length<n;j++){const [x,y]=out[out.length-1];out.push([x+dir[side%4][0],y+dir[side%4][1]]);}return out;}
const corners=(k:number)=>k%2?((k+1)/2)**2:(k/2)*(k/2+1);
const spiral=(m:Maker)=>{
 const v=m.variant(3),from=m.r.int(2,40),P=spiralAt(17).map(([x,y])=>[x*4,y*3] as Pt);
 const picture=figure(`Numbers starting at ${from} written in a square spiral that turns anticlockwise. The first numbers go right, then up, then left, then down.`,[
  ...P.slice(1).map((p,i)=>{const a=P[i],at=(f:number):Pt=>[a[0]+(p[0]-a[0])*f,a[1]+(p[1]-a[1])*f];return {k:'line' as const,p:[at(.34),at(.66)],arrow:true,thin:true};}),...P.map((p,i)=>words(p,String(from+i)))]);
 const context=[`Numbers are written in a spiral, starting at ${from} and going up by 1 each time.`,`${from+1} is at the 1st corner, ${from+2} is at the 2nd corner and ${from+4} is at the 3rd corner.`];
 const clue='Count the steps along each side of the spiral, from one corner to the next. Look for a pattern in those lengths.';
 const sides=(k:number):string=>k%2?`1 + 1 + 2 + 2 + … + ${(k-1)/2} + ${(k-1)/2} + ${(k+1)/2} = ${corners(k)}`:`2 × (1 + 2 + … + ${k/2}) = ${corners(k)}`;
 const rule:Step=['The sides have lengths 1, 1, 2, 2, 3, 3 and so on.'];
 if(v===0){const k=m.r.int(9,30),ans=from+corners(k);return m.ask({context,picture,ask:`Which number is at the ${nth(k)} corner?`,answer:ans,clue,start:`Add up the lengths of the first ${k} sides.`,
  steps:[rule,[`Add the first ${k} side lengths.`,sides(k)],['Add these steps to the starting number.',`${from} + ${corners(k)} = ${ans}`]],
  slips:[s(corners(k),'the starting number was left out',`The spiral starts at ${from}, not at 0.`),s(from+corners(k-1),'one side too few was added',`Reaching the ${nth(k)} corner takes ${k} sides.`)]});}
 if(v===1){const k=m.r.int(9,28),x=from+corners(k);return m.choose({context,picture,ask:`The number ${x} is at a corner. Which corner is it?`,answer:`Corner ${k}`,clue,start:`Find how many steps ${x} is from the start: ${x} − ${from}.`,
  steps:[rule,['Find the number of steps from the start.',`${x} − ${from} = ${corners(k)}`],['Add side lengths until that total is reached.',sides(k)],['Count the sides used.',`${k} sides, so it is Corner ${k}`]],
  slips:[s(`Corner ${Math.ceil(k/2)}`,'the longest side was given','That is the length of the longest side. Each length is used for two sides, so count the sides.')]},[`Corner ${Math.ceil(k/2)}`,`Corner ${k-1}`,`Corner ${k+1}`]);}
 const k=m.r.int(10,26),limit=from+corners(k-1)+m.r.int(1,corners(k)-corners(k-1)-1),ans=from+corners(k);
 return m.ask({context,picture,ask:`What is the first number greater than ${limit} that is at a corner?`,answer:ans,clue,start:'Work out the numbers at the corners in order, adding one side at a time.',
  steps:[rule,[`The ${nth(k-1)} corner is still not past ${limit}.`,`${from} + ${corners(k-1)} = ${from+corners(k-1)}`],['The next side reaches past it.',`${from+corners(k-1)} + ${corners(k)-corners(k-1)} = ${ans}`]],
  slips:[s(from+corners(k-1),'the corner before was given',`That corner is not greater than ${limit}.`),s(limit+1,'the next number was given','The number must also be at a corner.')]});
};

/* ---------- staircase of cubes ---------- */
const stairs=(m:Maker)=>{
 const v=m.variant(3),h=m.r.int(8,30),d=m.r.int(1,3),tri=h*(h+1)/2,N=d*tri,name=m.r.pick(NAMES),spare=m.r.int(1,d*(h+1)-1);
 const items:FigureItem[]=[];let x=0;
 for(const f of [1,2,3]){for(let c=0;c<f;c++)for(let r=0;r<=c;r++)items.push({k:'poly',p:rect(x+c*2,r*2,2,2),fill:'c'});items.push(words([x+f,0],`Figure ${f}`,0,-16));x+=f*2+3;}
 const picture=figure('Front views of three staircases. Figure 1 is one cube high, Figure 2 is two cubes high with columns of 1 and 2, and Figure 3 is three cubes high with columns of 1, 2 and 3.',items);
 const context=[`${name} builds staircases with 1-cm cubes, following the pattern shown. Every staircase is ${d===1?'1 cube':`${d} cubes`} deep from front to back.`];
 const clue='Each new column is 1 cube taller than the last, so a staircase uses 1 + 2 + 3 + … layers of cubes.';
 const add=`1 + 2 + … + ${h} = ${h} × ${h+1} ÷ 2 = ${tri}`;
 if(v===0)return m.ask({context:[...context,`One staircase uses ${num(N)} cubes.`],picture,ask:'What is the height of that staircase in centimetres?',answer:h,unit:'cm',clue,start:`Find how many cubes are in the front face first, then find two numbers next to each other that multiply to twice that.`,
  steps:[['Find the cubes in one slice from front to back.',`${num(N)} ÷ ${d} = ${tri}`],['Twice the slice is the height times the next number.',`${tri} × 2 = ${tri*2} = ${h} × ${h+1}`],['So the height is the smaller of the two.',`${h} cm`]],
  slips:[s(h+1,'the larger of the two numbers was taken',`A height of ${h+1} cm needs more cubes than that.`),s(N/d/2,'the cubes were halved','The columns are not all the same height: add 1 + 2 + 3 + …')]});
 if(v===1)return m.ask({context,picture,ask:`How many cubes are needed for a staircase ${h} cm high?`,answer:N,unit:'cubes',clue,start:`Add the column heights from 1 to ${h}, then think about the depth.`,
  steps:[['Add the column heights.',add],['Multiply by the depth.',`${tri} × ${d} = ${N}`]],slips:[s(d*h*h,'a solid block was counted','The columns are not all the same height.'),...(d>1?[s(tri,'only one slice was counted',`The staircase is ${d} cubes deep.`)]:[])]});
 return m.pair({context:[...context,`${name} has ${num(N+spare)} cubes and builds the tallest staircase possible.`],picture,ask:'(a) How high is the staircase, in centimetres? (b) How many cubes are left over?',clue,start:'Try heights and work out how many cubes each one uses.',
  steps:[[`A staircase ${h} cm high uses ${N} cubes.`,`${add}, then ${tri} × ${d} = ${N}`],['One more column would need more than the cubes that are left.',`${d} × ${h+1} = ${d*(h+1)} cubes`],['(a) The height.',`${h} cm`],['(b) The cubes left over.',`${num(N+spare)} − ${num(N)} = ${spare}`]]},[h,spare],['(a) Height (cm)','(b) Cubes left']);
};

/* ---------- cut a square into triangles with a given area ratio ---------- */
const cutSquare=(m:Maker)=>{
 const v=m.variant(3),{a,b,side,unit}=m.until(()=>{const a=m.r.int(1,5),b=m.r.int(1,5),unit=m.r.int(2,8);return {a,b,unit,side:(a+b)*unit};},x=>x.a!==x.b&&gcd(x.a,x.b)===1&&x.side<=60);
 const left=a*unit,right=b*unit,half=side*side/2,name=m.r.pick(NAMES);
 const picture=figure('Square ABCD with A and B at the bottom. A point P on the top side DC is joined to A and to B, making triangles X on the left, Y on the right and Z in the middle.',[
  {k:'poly',p:rect(0,0,side,side)},{k:'line',p:[[0,0],[left,side],[side,0]]},words([0,0],'A',-12,-10),words([side,0],'B',12,-10),words([side,side],'C',12,10),words([0,side],'D',-12,10),words([left,side],'P',0,13),
  words([left/3,side*2/3],'X'),words([(left+2*side)/3,side*2/3],'Y'),words([(left+side)/3,side/3],'Z')]);
 const context=[`${name} cuts a square piece of paper ABCD of side ${side} cm into three triangles X, Y and Z along the lines AP and BP. P is on the side DC.`];
 const clue='Triangle Z has the whole side of the square as its base, and its height is also the side. Triangles X and Y have the same height.';
 const zHalf:Step=['Z is half of the square. X and Y share the other half.'];
 const split:Step=['X and Y have the same height, so DP : PC is the same as the area of X : area of Y.'];
 if(v===0)return m.ask({context:[...context,`The areas of X, Y and Z are in the ratio ${a} : ${b} : ${a+b}.`],picture,ask:'How long is DP?',answer:left,unit:'cm',clue,start:`Split DC into ${a+b} equal parts.`,
  steps:[zHalf,split,[`DP : PC = ${a} : ${b}, so DC has ${a+b} equal parts.`,`${side} ÷ ${a+b} = ${unit} cm`],['DP takes its parts.',`${a} × ${unit} = ${left} cm`]],
  slips:[s(right,'PC was given','That is the length of PC, on the side of triangle Y.'),s(side*a/(2*(a+b)),'the side was divided by all three ratio parts','DC is shared by X and Y only.')]});
 if(v===1)return m.ask({context:[...context,`DP = ${left} cm.`],picture,ask:'What is the area of triangle Y?',answer:side*right/2,unit:'cm²',clue,start:`Find PC first: ${side} − ${left}.`,
  steps:[['Find PC.',`${side} − ${left} = ${right} cm`],['The base of Y is PC and its height is the side of the square.',`1/2 × ${right} × ${side} = ${side*right/2} cm²`]],
  slips:[s(side*left/2,'the area of X was found','That is triangle X. Use PC for triangle Y.'),s(side*right,'half was left out','A triangle is half of base × height.')]});
 return m.pair({context:[...context,`DP = ${left} cm.`],picture,ask:'Find the ratio of the area of X to the area of Z. Give it in its simplest form.',clue,start:'Find the area of each triangle, or compare their bases, since their heights are equal.',
  steps:[['X and Z both have a height equal to the side of the square.'],['So compare their bases.',`${left} : ${side}`],['Divide both by '+unit+'.',`${a} : ${a+b}`],['Check with half the square.',`Z = ${num(half)} cm²`]]},[a,a+b],['X (first term)','Z (second term)']);
};

/* ---------- fold, cut, open ---------- */
function unfolded(cx:number,cy:number,L:number,square:boolean):{outer:Pt[];hole?:Pt[]}{
 const full=rect(-2,-2,4,4);
 if(!cx&&!cy)return {outer:full,hole:square?rect(-L,-L,2*L,2*L):[[L,0],[0,L],[-L,0],[0,-L]]};
 if(cx&&cy){const corner=(x:number,y:number,first:Pt,second:Pt):Pt[]=>square?[first,[first[0]+second[0]-x,first[1]+second[1]-y],second]:[first,second];
  return {outer:[...corner(-2,-2,[-2,-2+L],[-2+L,-2]),...corner(2,-2,[2-L,-2],[2,-2+L]),...corner(2,2,[2,2-L],[2-L,2]),...corner(-2,2,[-2+L,2],[-2,2-L])]};}
 const notch:Pt[]=square?[[-L,-2],[-L,-2+L],[L,-2+L],[L,-2]]:[[-L,-2],[0,-2+L],[L,-2]],turn=(p:Pt):Pt=>cx?[-p[1],p[0]]:p;
 /* bottom notch, then the same turned half round for the top; a quarter turn gives left and right */
 return {outer:([[-2,-2],...notch,[2,-2],[2,2],...notch.map(([x,y])=>[-x,-y] as Pt),[-2,2]] as Pt[]).map(turn)};
}
const foldCut=(m:Maker)=>{
 const square=m.variant(2)===1,cuts:Pt[]=[[0,0],[2,2],[2,0],[0,2]],right=m.r.int(0,3),[cx,cy]=cuts[right],L=m.r.int(5,9)/10,order=m.r.shuffle([0,1,2,3]),name=m.r.pick(NAMES),letters=['A','B','C','D'];
 const sx=cx?-1:1,sy=cy?-1:1,piece:Pt[]=square?[[cx,cy],[cx+sx*L,cy],[cx+sx*L,cy+sy*L],[cx,cy+sy*L]]:[[cx,cy],[cx+sx*L,cy],[cx,cy+sy*L]];
 const items:FigureItem[]=[{k:'poly',p:rect(0,0,2,2),fill:'b'},{k:'poly',p:piece,fill:'shade'},{k:'side',a:[0,0],b:[0,2],t:'fold'},{k:'side',a:[0,0],b:[2,0],t:'fold',flip:true},words([1,2],'folded paper',0,14)];
 order.forEach((k,i)=>{const at:Pt=[6.5+(i%2)*5,i<2?3.4:-2.2],move=(p:Pt):Pt=>[p[0]+at[0],p[1]+at[1]],u=unfolded(cuts[k][0],cuts[k][1],L,square);
  items.push({k:'poly',p:u.outer.map(move),fill:'b'},...(u.hole?[{k:'poly' as const,p:u.hole.map(move),fill:'paper' as const}]:[]),words([at[0],at[1]-2],letters[i],0,-13));});
 const answer=`Figure ${letters[order.indexOf(right)]}`;
 const where=['both fold edges meet, which is the centre of the sheet','the two outside edges meet, which is where all four corners of the sheet lie','the bottom fold meets the outside edge, which is the middle of the left and right sides','the left fold meets the outside edge, which is the middle of the top and bottom sides'][right];
 const result=['one hole in the middle','all four corners cut away','a notch in the middle of the left side and of the right side','a notch in the middle of the top side and of the bottom side'][right];
 return m.choose({context:[`${name} folds a square sheet of paper in half from left to right, and then in half again from bottom to top.`,'The shaded piece is cut off the folded paper.'],ask:'Which figure shows the paper after it is opened out?',answer,
  picture:figure('A folded square of paper with a shaded piece at one corner to be cut off, its left and bottom edges marked as folds, and four opened sheets labelled A, B, C and D.',items),
  clue:'Open the paper one fold at a time. The cut is mirrored across each fold line.',start:'Look at which corner of the folded paper is cut. Is it on a fold or on the outside edge of the sheet?',
  steps:[[`The shaded piece is where ${where}.`],['Open the bottom fold, then the left fold. Each time, draw the mirror image of the cut.'],[`The opened sheet has ${result}.`,answer]]},letters.map(l=>`Figure ${l}`));
};

/* ---------- wrong tiles in a repeating pattern ---------- */
const tiles=(m:Maker)=>{
 const v=m.variant(2),rows=4,cols=6,unit=m.until(()=>range(4).map(()=>m.r.int(0,3)),u=>new Set(u).size>=3);
 const at=(i:number)=>unit[(Math.floor(i/cols)%2)*2+(i%cols)%2];
 const wrong=m.r.shuffle(range(rows*cols)).slice(0,v?2:1).sort((a,b)=>a-b),turn=new Map(wrong.map(i=>[i,(at(i)+m.r.int(1,3))%4]));
 const items:FigureItem[]=range(rows*cols).flatMap(i=>{const x=(i%cols)*4,y=(rows-1-Math.floor(i/cols))*4,c=rect(x,y,4,4),r=turn.get(i)??at(i),centre=(k:number):Pt=>[(c[k][0]+c[(k+1)%4][0]+c[(k+3)%4][0])/3,(c[k][1]+c[(k+1)%4][1]+c[(k+3)%4][1])/3];
  return [{k:'poly' as const,p:c,thin:true},{k:'poly' as const,p:[c[(r+3)%4],c[r],c[(r+1)%4]],fill:'c' as const},words(centre((r+2)%4),String(i+1))];});
 const picture=figure('A grid of 24 numbered square tiles, 4 rows of 6. In each square one triangular half is shaded.',items);
 const context=['The tiles should make a pattern that repeats every 2 squares across and every 2 squares down.',`${v?'Two tiles have':'One tile has'} been drawn wrongly.`];
 const clue='Compare the block of 4 squares at one place with the other blocks. A tile that differs from most of its partners is wrong.';
 const start='Look at tiles 1, 3 and 5 and the tiles below them in rows 1 and 3. They should all look the same.';
 const shown:Step=['Tiles 2 columns apart, or 2 rows apart, should look exactly alike.'];
 if(v===0){const n=wrong[0]+1,others=m.r.shuffle(range(24).map(i=>i+1).filter(x=>x!==n)).slice(0,3);
  return m.choose({context,picture,ask:'Which tile is wrong?',answer:`Tile ${n}`,clue,start,steps:[shown,[`Tile ${n} does not match the other tiles in the same place of the block.`,`Tile ${n}`]]},others.map(x=>`Tile ${x}`));}
 return m.pair({context,picture,ask:'Which two tiles are wrong? Write the smaller number first.',clue,start,steps:[shown,['Check every tile against the others in the same place of the block.'],[`The two that do not match are tiles ${wrong[0]+1} and ${wrong[1]+1}.`]]},[wrong[0]+1,wrong[1]+1],['Smaller tile number','Larger tile number']);
};

/* ---------- cube net with equal row and column totals ---------- */
const net=(m:Maker)=>{
 const v=m.variant(3),p=m.r.int(0,3),upright=m.r.int(0,1)===1,shared=m.r.pick([1,3,5]),ends:[number,number]=shared===1?[4,6]:shared===3?[4,5]:[2,6],others=[1,2,3,4,5,6].filter(x=>x!==shared&&!ends.includes(x));
 const t=m.r.pick(others),pair=others.filter(x=>x!==t),opp=(p+2)%4;
 const cell=(along:number,across:number)=>upright?[across*3,-along*3] as Pt:[along*3,across*3] as Pt;
 const cells:[Pt,string][]=[...range(4).map(i=>[cell(i,0),i===p?String(shared):v===2&&i===opp?String(t):''] as [Pt,string]),[cell(p,1),''],[cell(p,-1),'']];
 const picture=figure(`The net of a cube: a ${upright?'column':'row'} of 4 squares and a ${upright?'row':'column'} of 3 squares that share one square marked ${shared}${v===2?`, with ${t} marked two squares away from it in the ${upright?'column':'row'} of 4`:''}.`,cells.flatMap(([[x,y],label])=>[{k:'poly' as const,p:rect(x,y,3,3)},...(label?[words([x+1.5,y+1.5],label)]:[])]));
 const row=upright?'column':'row',line=upright?'row':'column';
 const context=[`The faces of a cube are numbered 1, 2, 3, 4, 5 and 6, one number on each face. The picture shows its net.`,`The 4 numbers in the ${row} of 4 squares have the same total as the 3 numbers in the ${line} of 3 squares.`];
 const clue='The shared square is counted in both totals. Compare what is left in each.';
 const total=21,oneLine=(total+shared)/2,sum=ends[0]+ends[1];
 const find:Step[]=[['All six numbers add up to 21. The shared number is counted twice in the two totals.',`(21 + ${shared}) ÷ 2 = ${oneLine} for each line`],[`The two squares of the ${line} that are not shared add up to`,`${oneLine} − ${shared} = ${sum}`],['Only one pair of unused numbers makes that.',`${ends[0]} + ${ends[1]} = ${sum}`]];
 if(v===0)return m.pair({context,picture,ask:`Which two numbers are on the other 2 squares of the ${line} of 3? Write the smaller number first.`,clue,start:`Add ${shared} to 21. That is what the two totals make together.`,steps:find},ends,['Smaller number','Larger number']);
 if(v===1){const bottom=m.r.pick(ends),top=sum-bottom;return m.ask({context,picture,ask:`The net is folded into a cube with ${bottom} at the bottom. Which number is at the top?`,answer:top,clue,start:`First find the numbers on the other 2 squares of the ${line} of 3.`,
  steps:[...find,[`When folded, those two squares end up opposite each other, so the face opposite ${bottom} is`,`${top}`]],slips:[s(7-bottom,'ordinary dice numbering was used','This cube need not be numbered like a die. Use the net.'),s(shared,'the shared number was taken as the opposite face','The shared square touches both of the other squares, so it cannot be opposite them.')]});}
 const bottom=m.r.pick(pair),top=pair.find(x=>x!==bottom)!;
 return m.ask({context,picture,ask:`The net is folded into a cube with ${bottom} at the bottom. Which number is at the top?`,answer:top,clue,start:`Find the two numbers on the other squares of the ${line} of 3 first. Then see which numbers are left for the ${row}.`,
  steps:[...find,[`So the ${row} of 4 holds ${[...others,shared].sort((a,b)=>a-b).join(', ')}.`],[`In a line of 4 squares, squares 2 apart are opposite. ${shared} is opposite ${t}, so ${bottom} is opposite`,`${top}`]],
  slips:[s(shared,'a face next to it was chosen','Faces that touch in the net cannot be opposite.'),s(7-bottom,'ordinary dice numbering was used','This cube need not be numbered like a die. Use the net.')]});
};

/* ---------- rearrange cubes to paint fewest faces ---------- */
export const boxes=(n:number)=>{const out:[number,number,number][]=[];for(let a=1;a<=n;a++)for(let b=1;b<=n;b++)if(n%(a*b)===0)out.push([a,b,n/a/b]);return out;};
const repaint=(m:Maker)=>{
 const v=m.variant(3),n=m.r.pick([8,12,16,18,20,24,27,30,32,36,40,45,48,54,60,64]),name=m.r.pick(NAMES),colour=m.r.pick(['blue','red','green','yellow']);
 const floor=v===1,faces=([a,b,h]:[number,number,number])=>2*(a+b)*h+(floor?1:2)*a*b;
 const best=boxes(n).reduce((x,y)=>faces(y)<faces(x)?y:x),F=faces(best),[a,b,h]=best,row=floor?3*n+2:4*n+2;
 const picture=figure('The first few cubes of a straight row, with dots to show that the row goes on.',[...range(5).flatMap(i=>[{k:'poly' as const,p:rect(i*2,0,2,2),fill:'b' as const},{k:'poly' as const,p:[[i*2,2],[i*2+.8,2.8],[i*2+2.8,2.8],[i*2+2,2]] as Pt[],fill:'c' as const}]),words([12.5,1],'…')]);
 const context=[`${name} has ${n} identical cubes glued in one straight row. The cubes are taken apart and glued again to make one cuboid.`,floor?`The cuboid stands on a table and every face that can be seen is painted ${colour}. The bottom is not painted.`:`The whole cuboid, including its base, is painted ${colour}.`];
 const clue='Cubes hide faces from the paint where they touch. A shape close to a cube hides the most.';
 const area=floor?`2 × ${a} × ${h} + 2 × ${b} × ${h} + ${a} × ${b} = ${F}`:`2 × (${a} × ${b} + ${a} × ${h} + ${b} × ${h}) = ${F}`;
 const steps:Step[]=[[`List the cuboids made of ${n} cubes and count the painted faces of each. The most compact one does best.`],[floor?`The best is ${a} by ${b} on the table and ${h} high.`:`The best is ${a} by ${b} by ${h}.`,area]];
 if(v<2)return m.ask({context,picture,ask:'What is the smallest possible number of cube faces that get painted?',answer:F,unit:'faces',clue,start:`Write ${n} as a product of three whole numbers in as many ways as you can.`,steps,
  slips:[s(row,'the faces of the straight row were counted','That is for the row. Glue the cubes into a more compact cuboid.'),s(n*6,'every face of every cube was counted','Faces that are glued together cannot be painted.')]});
 return m.ask({context,picture,ask:'How many fewer faces are painted than if the straight row had been painted all over, if the cuboid has as few painted faces as possible?',answer:row-F,unit:'faces',clue,start:`Count the painted faces of the row first: ${n} cubes in a line.`,
  steps:[['Faces painted on the row.',`4 × ${n} + 2 = ${row}`],...steps,['Find the difference.',`${row} − ${F} = ${row-F}`]],slips:[s(F,'the faces on the new cuboid were given','That is the number painted now. Compare it with the row.')]});
};

/* ---------- smallest cuboid with a number of unpainted cubes ---------- */
const hidden=(m:Maker)=>{
 const v=m.variant(3),n=m.r.pick([8,12,16,18,20,24,30,32,36,40,48,60]),name=m.r.pick(NAMES),colour=m.r.pick(['red','blue','green','black','orange']);
 const vol=([a,b,c]:[number,number,number])=>(a+2)*(b+2)*(c+2),all=boxes(n),best=all.reduce((x,y)=>(v===1?vol(y)>vol(x):vol(y)<vol(x))?y:x),V=vol(best),[a,b,c]=best;
 const picture=figure('A cuboid made of small cubes, shown as a block with a grid on its faces.',[...range(5).flatMap(i=>range(3).map(j=>({k:'poly' as const,p:rect(i*2,j*2,2,2),fill:'b' as const}))),
  ...range(5).map(i=>({k:'poly' as const,p:[[i*2,6],[i*2+1.6,7.4],[i*2+3.6,7.4],[i*2+2,6]] as Pt[],fill:'c' as const})),...range(3).map(j=>({k:'poly' as const,p:[[10,j*2],[11.6,j*2+1.4],[11.6,j*2+3.4],[10,j*2+2]] as Pt[],fill:'a' as const}))],'A sample only: the size is not the answer.');
 const context=[`${name} glues 1-cm cubes together to form a solid cuboid and paints the whole outside ${colour}. When the cuboid is taken apart, exactly ${n} of the cubes have no paint on them.`];
 const clue='The cubes with no paint form a smaller cuboid hidden inside. It is 2 cubes shorter than the outside in length, breadth and height.';
 const steps:Step[]=[['Take 1 layer off every side: the unpainted cubes form a smaller cuboid.',`volume of the inner cuboid = ${n} cm³`],[`Try every way of writing ${n} as length × breadth × height, and add 2 to each.`],[`The ${v===1?'largest':'smallest'} outside cuboid comes from ${a} × ${b} × ${c}.`,`${a+2} × ${b+2} × ${c+2} = ${V} cm³`]];
 const start=`Write ${n} as a product of three whole numbers in as many ways as you can.`;
 const slips=[s(n+8,'2 was added to the volume','Add 2 to each of the three sides, not to the volume.')];
 if(v<2)return m.ask({context,picture,ask:`What is the ${v?'greatest':'smallest'} possible volume of the cuboid?`,answer:V,unit:'cm³',clue,start,steps,slips});
 return m.ask({context,picture,ask:'The cuboid is as small as it can be. How many of the cubes have some paint on them?',answer:V-n,unit:'cubes',clue,start,steps:[...steps,['Take away the unpainted cubes.',`${V} − ${n} = ${V-n}`]],slips:[s(V,'all the cubes were counted',`Take away the ${n} cubes with no paint.`)]});
};

/* ---------- shade for symmetry and a fraction ---------- */
const symmetry=(m:Maker)=>{
 const v=m.variant(3),x=m.until(()=>{const rows=m.r.int(4,5),half=m.r.int(2,3),N=rows*half*2;
   const state=range(rows*half).map(()=>m.r.pick([0,0,0,1,1,2,3])),both=state.filter(q=>q===3).length,single=state.filter(q=>q===1||q===2).length;
   const now=2*both+single,even=now+single,target=2*m.r.int(Math.ceil((even+2)/2),Math.floor((even+10)/2));return {rows,half,N,state,now,single,target};},x=>x.single>=2&&x.target<x.N);
 const {rows,half,N,state,now,single,target}=x,flat=v===1,d=gcd(target,N),frac=`${target/d}/${N/d}`;
 const place=(c:number,r:number):Pt[]=>flat?rect(r*3,c*3,3,3):rect(c*3,r*3,3,3);
 const items:FigureItem[]=state.flatMap((q,i)=>{const r=Math.floor(i/half),c=i%half;return [{k:'poly' as const,p:place(c,r),fill:(q&1)?'shade' as const:'none' as const},{k:'poly' as const,p:place(2*half-1-c,r),fill:(q&2)?'shade' as const:'none' as const}];});
 const H=rows*3,a:Pt=flat?[-2,half*3]:[half*3,H+2],b:Pt=flat?[H+2,half*3]:[half*3,-2];
 items.push({k:'line',p:[a,b],dash:true},words(a,'A',flat?-9:0,flat?0:10),words(b,'B',flat?9:0,flat?0:-10));
 const picture=figure(`A grid of ${N} equal squares with a dashed line AB down its middle${flat?', drawn across':''}. Some of the squares are shaded.`,items);
 const context=[`The figure is made of ${N} equal squares. Some of them are shaded.`,`More squares are to be shaded so that AB is a line of symmetry and ${frac} of the whole figure is shaded.`];
 const clue='A line of symmetry means every shaded square has a shaded partner the same distance on the other side of the line.';
 const need=target-now,rest=need-single;
 const steps:Step[]=[['Find the shaded squares that have no shaded partner across AB. Each needs one.',`${single} squares`],['Find how many squares must be shaded altogether.',`${frac} of ${N} = ${target}`],['After the partners are shaded, this many are shaded.',`${now} + ${single} = ${now+single}`]];
 const start='Check the shaded squares one by one. Which ones have no partner on the other side of AB?';
 if(v<2)return m.pair({context,picture,ask:'(a) How many squares must be shaded just to give each shaded square a partner? (b) How many more squares must then be shaded to reach the fraction?',clue,start,
  steps:[...steps,['(a) The partners needed.',`${single}`],['(b) The rest, shaded in matching pairs.',`${target} − ${now+single} = ${rest}`]]},[single,rest],['(a) Partner squares','(b) More squares']);
 return m.ask({context,picture,ask:'How many more squares must be shaded altogether?',answer:need,unit:'squares',clue,start,steps:[...steps,['Count all the new squares.',`${target} − ${now} = ${need}`]],
  slips:[s(single,'only the partners were counted','Now shade more pairs until the fraction is reached.'),s(rest,'the partner squares were left out','The partner squares are new squares too.'),s(target,'all the shaded squares were counted',`${count(now,'square')} are already shaded.`)]});
};

const P=(id:string,family:string,from:number,title:string,objective:string,skillIds:string[],make:(m:Maker)=>ReturnType<Maker['ask']>):Pattern=>({id:`p6-fg7-${id}`,family,from:[from],title,objective,skillIds,make});
const PATTERNS:Pattern[]=[
 P('avoid-digit','read:p6-131',59712,'Add multiples and count those without a digit','Add numbers that go up in equal steps and count the ones that do not contain a digit.',['P4.S.FACT.03','P4.S.WN.05'],avoidDigit),
 P('two-rules','read:p6-132',24223,'Two number patterns taking turns','Split a pattern into the odd and even places and follow each rule.',['P4.S.WN.05'],interleaved),
 P('semicircles','read:p6-133',87178,'Shaded area in a growing semicircle pattern','Find how the shaded area changes as more small semicircles share a diameter.',['P6.S.CIRCLE.03','P6.S.RATIO.05'],semi),
 P('frame','read:p6-134',18926,'A frame on a number table','Use the balance of numbers around a centre to find averages and hidden numbers.',['P6.S.AVG.01','P4.S.WN.05'],frame),
 P('houses','read:p6-135',70119,'House numbers facing each other','Use the constant total of facing house numbers.',['P4.S.WN.05'],houses),
 P('booklet','read:p6-136',98819,'Page numbers on folded sheets','Use the way folded sheets pair front and back pages.',['P4.S.WN.05'],booklet),
 P('halve-stack','read:p6-137',81954,'Cut in half and stack again','Double repeatedly to find the number of pieces and the height of a stack.',['P4.S.MD.02','P5.S.DEC.02'],stack),
 P('spiral','read:p6-138',18104,'Numbers in a square spiral','Add growing side lengths to find the numbers at the corners of a spiral.',['P4.S.WN.05'],spiral),
 P('stairs','read:p6-139',27768,'A staircase built from cubes','Add consecutive numbers to link the height of a staircase with its cubes.',['P5.S.VOL.01','P4.S.WN.05'],stairs),
 P('cut-square','read:p6-140',29489,'Cut a square into triangles in a ratio','Link the areas of triangles of equal height to the lengths of their bases.',['P6.S.RATIO.05','P5.S.AREA.02'],cutSquare),
 P('fold-cut','read:p6-141',61503,'Fold, cut and open a square','Picture how a cut is mirrored when folded paper is opened.',['P4.S.SHAPE.01'],foldCut),
 P('wrong-tiles','read:p6-142',102130,'Spot the wrong tiles in a pattern','Find tiles that break a repeating pattern.',['P1.S.SHAPE.02','P2.S.SHAPE.01'],tiles),
 P('net-totals','read:p6-143',11818,'Cube net with equal line totals','Use equal totals to number a net and find opposite faces.',['P5.S.VOL.02'],net),
 P('repaint','read:p6-144',15090,'Glue cubes to paint the fewest faces','Find the most compact cuboid made from a number of cubes.',['P6.S.VOL.01','P5.S.VOL.01'],repaint),
 P('unpainted','read:p6-145',1754,'The cuboid that hides unpainted cubes','Work from the unpainted cubes back to the whole cuboid.',['P6.S.VOL.01','P5.S.VOL.03'],hidden),
 P('shade-symmetry','read:p6-146',24928,'Shade for symmetry and a fraction','Shade matching squares so that a figure is symmetrical and has a given fraction shaded.',['P4.S.FRAC.03'],symmetry),
];
export default define(6,PATTERNS);
