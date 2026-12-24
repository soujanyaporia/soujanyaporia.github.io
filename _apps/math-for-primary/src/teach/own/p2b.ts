import {f,draw,box,hand,type OwnLessons} from './types';
import type {Tool} from '../model';
import {polar,type Fill,type FigureItem,type Pt} from '../../primary/library/figure';

const words=(x:number,y:number,t:string,big?:boolean):FigureItem=>({k:'text',at:[x,y],t,...(big?{big}:{})});
const range=(a:number,n:number)=>Array.from({length:n},(_,i)=>a+i);

/** Two equal bars cut into the same number of pieces. */
const strips=(n:number,a:number,b:number):Tool=>({kind:'fractions',denominators:[n,n],shaded:[a,b]});
const strip=(n:number,a:number):Tool=>({kind:'fractions',denominators:[n],shaded:[a]});
/** A bar with its sum hidden, so the picture does not answer the question. */
const bare=(n:number,a:number):Tool=>({kind:'fractions',denominators:[n],shaded:[a],hideValue:true});

/** Notes and coins to move, in cents. It shows the total, so it is for `play` only. */
const purse=(coins:number[],paid:number[]):Tool=>hand({mode:'pay',coins,paid});
/** Notes and coins drawn without a total, so the child has to count them. */
const cash=(coins:number[],paid:number[]):Tool=>{
 const items:FigureItem[]=[],all=coins.flatMap((c,i)=>range(0,paid[i]).map(()=>c));
 all.forEach((c,i)=>{const x=(i%5)*3.4,y=-Math.floor(i/5)*3.4,t=c<100?`${c}c`:`$${c/100}`;
  if(c>=200)items.push({k:'poly',p:box(x-1.5,y-1,3,2),fill:'a'});else items.push({k:'circle',c:[x,y],r:1.4,fill:c===100?'b':'paper'});
  items.push(words(x,y,t,true));});
 return draw('Notes and coins',items);
};

/** Two price tags, each split into dollars and cents. `lit` colours the part that decides. */
const tags=(a:[string,string],b:[string,string],lit?:'dollars'|'cents'):Tool=>{
 const items:FigureItem[]=[words(3,6,'dollars'),words(9,6,'cents')];
 [a,b].forEach(([d,c],i)=>{const y=i?0:3;items.push({k:'poly',p:box(0,y,6,2.2),fill:lit==='dollars'?'b':'paper'},{k:'poly',p:box(6,y,6,2.2),fill:lit==='cents'?'b':'paper'},words(3,y+1.1,d,true),words(9,y+1.1,c,true));});
 return draw('Two price tags',items);
};
/** One long box for every 100 cents, and a small box for the cents left over. */
const bundles=(dollars:number,rest:number,say:'cents'|'dollars'):Tool=>{
 const items:FigureItem[]=[];
 range(0,dollars).forEach(i=>items.push({k:'poly',p:box(i*3.3,0,3,3),fill:'b'},words(i*3.3+1.5,1.5,say==='cents'?'100c':'$1',true)));
 if(rest)items.push({k:'poly',p:box(dollars*3.3+.6,0,3,1.8),fill:'c'},words(dollars*3.3+2.1,.9,`${rest}c`,true));
 return draw('Bundles of 100 cents, and the cents left over',items);
};

/** Ropes drawn to scale, one piece for each metre. `from` marks where the longer one sticks out. */
const ropes=(a:[string,number],b:[string,number],from?:number):Tool=>{
 const items:FigureItem[]=[];
 [a,b].forEach(([name,n],row)=>{const y=row?0:3.4;range(0,n).forEach(i=>items.push({k:'poly',p:box(i,y,1,1.1),fill:from!==undefined&&!row&&i>=from?'d':row?'c':'a'}));items.push(words(n/2,y+1.9,`${name}: ${n} m`));});
 return draw(`${a[0]} ${a[1]} metres and ${b[0]} ${b[1]} metres`,items);
};

/** A round weighing scale with the pointer on `value`. */
const dial=(max:number,step:number,value:number,unit:'g'|'kg'):Tool=>{
 const n=max/step,at=(v:number)=>225-270*v/max,items:FigureItem[]=[{k:'circle',c:[0,0],r:6,fill:'paper'}];
 range(0,n+1).forEach(i=>{const v=i*step,d=at(v);items.push({k:'line',p:[polar([0,0],5.3,d),polar([0,0],6,d)]});if(i%2===0)items.push({k:'text',at:polar([0,0],4.2,d),t:String(v)});});
 items.push({k:'line',p:[[0,0],polar([0,0],3.3,at(value))],arrow:true},{k:'dot',at:[0,0]},words(0,-3.4,unit,true));
 return draw(`A weighing scale marked in ${unit}`,items);
};

/** One square for each litre of water a container holds, poured out into litre cups. */
const litres=(a:[string,number],b:[string,number]):Tool=>{
 const items:FigureItem[]=[];
 [a,b].forEach(([name,n],row)=>{const y=row?0:3.6;range(0,n).forEach(i=>items.push({k:'poly',p:box(i*1.15,y,1,1.4),fill:'c'}));items.push(words(Math.max(n*1.15/2,3),y+2.2,`${name}: ${n} litres`));});
 return draw(`${a[0]} holds ${a[1]} litres and ${b[0].toLowerCase()} holds ${b[1]} litres`,items);
};
/** A tall thin vase beside a short wide basin, to show that height does not tell how much. */
const vessels=(labels:[string,string]):Tool=>draw('A tall thin vase and a short wide basin',[
 {k:'poly',p:box(0,0,2,9),fill:'c'},words(1,10,labels[0]),
 {k:'poly',p:[[6,0],[16,0],[17,4],[5,4]],fill:'c'},words(11,5,labels[1])]);

/** Boxes showing how to pick a unit: what you measure, then small or big. */
const chooser=(lit:'none'|'length'|'mass'|'volume'):Tool=>{
 const items:FigureItem[]=[];
 ([['length','Length','cm  or  m'],['mass','Mass','g  or  kg'],['volume','Water','litres']] as const).forEach(([key,name,unit],i)=>{const x=i*7;items.push({k:'poly',p:box(x,3,6,2.4),fill:lit===key?'b':'paper'},{k:'poly',p:box(x,0,6,3),fill:lit===key?'b':'paper'},words(x+3,4.2,name,true),words(x+3,1.5,unit));});
 return draw('Length uses cm or m. Mass uses g or kg. Water uses litres.',items);
};

const clock=(h:number,m:number):Tool=>hand({mode:'clock',minutes:h*60+m,step:1});

/** One long box for each full hour, and a shorter one for the minutes left over. */
const hours=(n:number,rest:number):Tool=>{
 const items:FigureItem[]=[];
 range(0,n).forEach(i=>items.push({k:'poly',p:box(i*6.3,0,6,2.5),fill:'b'},words(i*6.3+3,1.25,'60 min',true)));
 if(rest){const w=Math.max(rest/10,2.4);items.push({k:'poly',p:box(n*6.3,0,w,2.5),fill:'c'},words(n*6.3+w/2,1.25,`${rest}`,true));}
 return draw(`${n} hours of 60 minutes${rest?` and ${rest} more minutes`:''}`,items);
};

/** Shapes for patterns: kind, colour, big or small, and which way a triangle points. */
type S=['o'|'sq'|'tri'|'?',Fill?,('small'|'big')?,number?];
const row=(list:S[],group?:number):Tool=>{
 const items:FigureItem[]=[];
 list.forEach(([k,fill='a',size='big',turn=0],i)=>{const c:Pt=[i*3,0],r=size==='big'?1.2:.65;
  if(k==='?'){items.push(words(c[0],0,'?',true));return;}
  if(k==='o')items.push({k:'circle',c,r,fill});
  else if(k==='sq')items.push({k:'poly',p:box(c[0]-r,-r,2*r,2*r),fill});
  else items.push({k:'poly',p:[0,120,240].map(a=>polar(c,r*1.25,90-turn+a)),fill});
 });
 if(group)for(let i=0;i+group<=list.length;i+=group)items.push({k:'poly',p:box(i*3-1.4,-1.9,group*3-.2,3.8),dash:true,fill:'none'});
 return draw('A shape pattern',items);
};

const oval=(cx:number,cy:number,rx:number,ry:number,from=0,to=360):Pt[]=>range(0,25).map(i=>{const a=(from+(to-from)*i/24)*Math.PI/180;return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)] as Pt;});
type Solid='cube'|'cuboid'|'cylinder'|'cone'|'sphere'|'lying';
const solid=(s:Solid,x:number):FigureItem[]=>{
 const blockShape=(w:number,h:number):FigureItem[]=>[{k:'poly',p:box(x,0,w,h),fill:'c'},{k:'poly',p:[[x,h],[x+1.5,h+1.3],[x+w+1.5,h+1.3],[x+w,h]],fill:'a'},{k:'poly',p:[[x+w,0],[x+w+1.5,1.3],[x+w+1.5,h+1.3],[x+w,h]],fill:'b'}];
 if(s==='cube')return blockShape(3.5,3.5);
 if(s==='cuboid')return blockShape(6,3);
 if(s==='cylinder')return [{k:'poly',p:[...oval(x+2,0,2,.7,180,360),...oval(x+2,4.5,2,.7,0,180)],fill:'c'},{k:'poly',p:oval(x+2,4.5,2,.7),fill:'a'}];
 if(s==='lying')return [{k:'poly',p:[...oval(x+.7,2,.7,2,90,270),...oval(x+5.2,2,.7,2,270,450)],fill:'c'},{k:'poly',p:oval(x+5.2,2,.7,2),fill:'a'}];
 if(s==='cone')return [{k:'poly',p:[...oval(x+2,0,2,.7,180,360),[x+2,5]],fill:'c'},{k:'line',p:oval(x+2,0,2,.7,0,180),dash:true}];
 return [{k:'circle',c:[x+2.3,1.6],r:2.3,fill:'c'},{k:'line',p:oval(x+2.3,1.6,2.3,.6,180,360),thin:true},{k:'line',p:oval(x+2.3,1.6,2.3,.6,0,180),dash:true}];
};
const solids=(label:string,list:[Solid,number,string?][]):Tool=>draw(label,list.flatMap(([s,x,name])=>[...solid(s,x),...(name?[words(x+2.5,-1.8,name)]:[])]));

/** A picture graph: each circle stands for `key` things. `lit` colours some rows. */
const graph=(rows:[string,number][],key:number,lit:number[]=[]):Tool=>{
 const items:FigureItem[]=[];
 rows.forEach(([name,n],i)=>{const y=(rows.length-1-i)*2.2;items.push(words(-2.5,y,name));range(0,n).forEach(k=>items.push({k:'circle',c:[k*1.8+1,y],r:.7,fill:lit.includes(i)?'d':'b'}));});
 items.push({k:'circle',c:[0,-2.8],r:.7,fill:'b'},words(4.2,-2.8,`stands for ${key}`));
 return draw('A picture graph with a key',items);
};
const books:[string,number][]=[['Mon',3],['Tue',5],['Wed',2],['Thu',4]];
const fruit:[string,number][]=[['Apple',3],['Banana',5],['Grape',2],['Mango',4]];

const lessons:OwnLessons={
 'p2s-frac-04':{
  outcome:'say which is bigger when two fractions have the same bottom number',
  warm:{link:'Fractions count equal pieces. Name one piece first.',ask:'A cake is cut into 4 equal pieces. Ali eats 1 piece. What fraction does he eat?',answer:'1/4',choices:['1/4','1/3','4/1'],clue:'The bottom number counts all the equal pieces.',then:'There are 4 equal pieces and he eats 1, so he eats 1/4.',tool:{kind:'fractions',denominators:[4],shaded:[1],hideValue:true}},
  play:[
   {ask:'This bar has 6 equal pieces. Shade 4 sixths.',tool:hand({mode:'cut',shape:'bar',parts:6,shaded:1,lockParts:true}),done:hand({mode:'cut',shape:'bar',parts:6,shaded:4,lockParts:true}),yes:'4 pieces are shaded, so it is 4/6. Each new piece made the shaded part longer.',hint:'Count the shaded pieces. You need 4 of them.'},
   {ask:'Shade more than 3 eighths but less than 5 eighths.',tool:hand({mode:'cut',shape:'bar',parts:8,shaded:1,lockParts:true}),done:hand({mode:'cut',shape:'bar',parts:8,shaded:4,lockParts:true}),yes:'4/8 fits between them. With equal pieces, more pieces means a bigger fraction.',hint:'Find a number of pieces between 3 and 5.'},
   {ask:'Put these fractions in order, smallest first.',tool:hand({mode:'order',cards:['5/9','2/9','8/9','4/9'],ends:['smallest','biggest']}),done:hand({mode:'order',cards:['2/9','4/9','5/9','8/9'],ends:['smallest','biggest']}),yes:'All the pieces are ninths, so you only had to compare the top numbers: 2, 4, 5, 8.',hint:'Every piece is one ninth. Which card has the fewest pieces?'}],
  predict:{ask:'Both bars are cut into 7 equal pieces. Is 5 sevenths the same as 3 sevenths?',right:'No. 5 sevenths is more.',wrong:'Yes. Both are sevenths.',why:'Sevenths tells us the size of each piece. We still have to count the pieces: 5 pieces cover more than 3.',look:'Check that the bottom numbers match. Then count how many pieces each fraction has.',goal:'compare fractions with the same bottom number'},
  guide:{title:'Same size pieces, so count them',setup:'Aisha and Ben paint two fences of the same length. Aisha paints 3/7 and Ben paints 5/7. Who paints more?',frames:[
   f('Both fences are cut into 7 equal pieces. So every piece is the same size.',strips(7,0,0)),
   f('Aisha paints 3 of the pieces. Ben paints 5 of the pieces.',strips(7,3,5),'3/7 and 5/7'),
   f('Look along the bars. Ben\'s paint goes further, because 5 pieces are more than 3.',strips(7,3,5),'3/7 < 5/7'),
   f('So when the bottom numbers are the same, the bigger top number is the bigger fraction.',strips(7,3,5),'5/7 > 3/7')]},
  together:{problem:'Which is bigger, 7/10 or 4/10?',tool:strips(10,7,4),steps:[
   {text:'Look at the bottom numbers first. Both are 10, so all the pieces are the same size.',tool:strips(10,0,0)},
   {text:'Now count the pieces in each fraction.',tool:strips(10,7,4),ask:{prompt:'Which fraction has more pieces?',answer:'7/10',choices:['7/10','4/10'],hint:'Compare the top numbers.',wrong:{'4/10':'4/10 has 4 pieces. The other has 7 pieces.'}}},
   {text:'7 pieces cover more than 4 pieces. The open side of the sign faces the bigger fraction.',ask:{prompt:'Which sign goes here: 4/10 □ 7/10?',answer:'<',choices:['<','>'],hint:'The wide opening faces the bigger one.',wrong:{'>':'That says 4/10 is bigger. 4 pieces are fewer than 7 pieces.'}}},
  ]},
  trap:{story:'Mei says 3/8 and 6/8 are equal, because both have 8 at the bottom.',tool:strips(8,3,6),right:'The 8 only gives the size of each piece. She did not count the pieces.',wrong:[['She should make the pieces different sizes.','Equal pieces are what make a fraction. The pieces must stay the same size.'],['3/8 is bigger because 3 comes before 6.','Look at the bars. 3 pieces cover less than 6 pieces.']],clue:'Look at how much of each bar is shaded.',fix:'Both use eighths. 6 eighths are more than 3 eighths, so 6/8 > 3/8.'},
  explain:{ask:'Tell a friend how to choose the bigger of 2/5 and 4/5.',say:['Both are fifths, so the pieces are the same size.','4 pieces are more than 2 pieces.','So 4/5 is bigger.'],tool:strips(5,2,4)},
 },

 'p2s-frac-05':{
  outcome:'add and take away fractions with the same bottom number',
  warm:{link:'Before you add pieces, name them.',ask:'A bar has 5 equal pieces. 3 are shaded. What fraction is shaded?',answer:'3/5',choices:['3/5','3/2','5/3'],clue:'Count the shaded pieces, then all the pieces.',then:'3 of the 5 equal pieces are shaded, so it is 3/5.',tool:bare(5,3)},
  play:[
   {ask:'2 eighths of this circle are shaded. Shade 3 eighths more.',tool:hand({mode:'cut',shape:'circle',parts:8,shaded:2,lockParts:true}),done:hand({mode:'cut',shape:'circle',parts:8,shaded:5,lockParts:true}),yes:'Now 5 eighths are shaded. 2 eighths and 3 eighths make 5 eighths, and the pieces are still eighths.',hint:'Add 3 more pieces to the 2 you can see.'},
   {ask:'2 sixths are shaded. Shade more until you have 1 whole bar.',tool:hand({mode:'cut',shape:'bar',parts:6,shaded:2,lockParts:true}),done:hand({mode:'cut',shape:'bar',parts:6,shaded:6,lockParts:true}),yes:'You needed 4 sixths more. 6 sixths is the same as 1 whole.',hint:'The whole bar is full when no white piece is left.'},
   {ask:'7 ninths are shaded. Take away 4 ninths.',tool:hand({mode:'cut',shape:'bar',parts:9,shaded:7,lockParts:true}),done:hand({mode:'cut',shape:'bar',parts:9,shaded:3,lockParts:true}),yes:'3 ninths are left. You took away pieces, but each piece stayed one ninth.',hint:'Un-shade 4 pieces, one at a time.'}],
  predict:{ask:'We add 3 tenths and 4 tenths. Do we get tenths or twentieths?',right:'Tenths',wrong:'Twentieths',why:'We do not cut the bar again. Each piece is still a tenth, so we only count more of them.',look:'The pieces keep their size. Work with the top numbers and keep the bottom number.',goal:'add and take away fractions'},
  guide:{title:'Count the pieces, keep their name',setup:'A ribbon has 10 equal pieces. Nisha colours 3/10 red, then 4/10 more. How much is coloured?',frames:[
   f('The ribbon has 10 equal pieces. First, Nisha colours 3 of them.',strip(10,3),'3/10'),
   f('She colours 4 more. Count them all. There are 7 coloured pieces, and each is still 1 tenth.',strip(10,7),'3/10 + 4/10 = 7/10'),
   f('Do not add the 10s. The ribbon still has 10 pieces, not 20.',strip(10,7),'7/10'),
   f('Now take the colour off 2 of the coloured pieces. Count what is still coloured: 5 tenths.',strip(10,5),'7/10 − 2/10 = 5/10')]},
  together:{problem:'A cake has 8 equal pieces. Tom eats 2/8 and Siti eats 3/8. How much do they eat, and how much is left?',steps:[
   {text:'Start with the whole cake. It has 8 equal pieces, so 1 whole is 8 eighths.',tool:bare(8,0),math:'1 = 8/8'},
   {text:'Tom takes 2 pieces and Siti takes 3 pieces.',tool:bare(8,5),ask:{prompt:'What fraction do they eat altogether?',answer:'5/8',choices:['5/8','5/16','1/8'],hint:'Count the pieces eaten. There is only one cake.',wrong:{'5/16':'There is one cake with 8 pieces. Keep 8 at the bottom.','1/8':'That is the difference. “Altogether” means add.'}}},
   {text:'They eat 5 of the 8 pieces. Now take those away from the whole cake.',math:'8/8 − 5/8',ask:{prompt:'What fraction of the cake is left?',answer:'3/8',hint:'How many of the 8 pieces are not eaten?',wrong:{'5/8':'That is the part eaten. Find the part that is left.'}}},
   {text:'3 eighths are left. The 5 eaten and the 3 left make the whole cake again.',tool:bare(8,3),math:'5/8 + 3/8 = 8/8'},
  ]},
  trap:{story:'Kumar works out 1/6 + 4/6 and writes 5/12.',tool:bare(6,5),right:'He added the bottom numbers, but the pieces are still sixths.',wrong:[['He should take 1 away from 4.','The sign says add, so we put the pieces together.'],['The answer should be 1 whole.','Count the shaded pieces. One piece is still white.']],clue:'How many equal pieces does the bar have?',fix:'1 sixth and 4 sixths make 5 sixths: 1/6 + 4/6 = 5/6.'},
  explain:{ask:'Use the bar to tell a friend why the bottom number does not change when you add.',say:['The bar is cut into 7 equal pieces.','Adding only shades more of those pieces.','No piece gets smaller, so they are still sevenths.'],tool:bare(7,4)},
 },

 'p2s-money-01':{
  outcome:'write any amount with a $ sign and a point, such as $3.05',
  warm:{link:'Count some coins before writing amounts.',ask:'You have coins of 50 cents, 20 cents and 5 cents. How many cents is that?',answer:'75',unit:'cents',clue:'Start with 50 and count on.',then:'50 and 20 make 70, and 5 more make 75 cents.',tool:cash([50,20,5],[1,1,1])},
  play:[
   {ask:'Put 1 dollar and 25 cents on the counter.',tool:purse([100,10,5],[0,0,0]),done:purse([100,10,5],[1,2,1]),yes:'The counter says $1.25. The 1 before the point is dollars. The 25 after the point is cents.',hint:'Start with the $1 coin. Then make 25 cents with small coins.'},
   {ask:'Now show 1 dollar and 5 cents. Watch how it is written.',tool:purse([100,50,10,5],[0,0,0,0]),done:purse([100,50,10,5],[1,0,0,1]),yes:'It says $1.05. The 0 keeps the 5 in the cents place. $1.50 would be 50 cents.',hint:'You only need 2 coins.'},
   {ask:'Sort each amount under the way to write it.',tool:hand({mode:'sort',bins:['$3.08','$3.80'],cards:['308 cents','380 cents','3 dollars 8 cents','3 dollars 80 cents'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['$3.08','$3.80'],cards:['308 cents','380 cents','3 dollars 8 cents','3 dollars 80 cents'],at:[0,1,0,1]}),yes:'8 cents is written 08. 80 cents is written 80. There are always two cents digits.',hint:'Is it 8 cents or 80 cents after the 3 dollars?'}],
  predict:{ask:'Which is the right way to write 3 dollars and 5 cents?',right:'$3.05',wrong:'$3.5',why:'Two digits after the point are for cents. 5 cents is 05. $3.5 looks like 50 cents.',look:'Write the dollars, then the point, then exactly two digits for the cents.',goal:'write dollars and cents'},
  guide:{title:'Dollars, point, two digits',setup:'Lina counts 365 cents in her tin. How do we write this in dollars?',frames:[
   f('Here are Lina\'s coins. Together they make 365 cents.',cash([100,50,10,5],[3,1,1,1]),'365 cents'),
   f('Every 100 cents makes 1 dollar. She has 3 dollars and 65 cents left over.',bundles(3,65,'cents'),'300 + 65 = 365'),
   f('Write the 3 dollars, then a point, then the 65 cents. It is 3 dollars 65 cents.',cash([100,50,10,5],[3,1,1,1]),'365 cents = $3.65'),
   f('For 405 cents there are 4 dollars and only 5 cents. Write 05 after the point.',cash([100,5],[4,1]),'405 cents = $4.05'),
   f('Go backwards too. $2.30 is 2 dollars and 30 cents, which is 230 cents.',bundles(2,30,'cents'),'$2.30 = 230 cents')]},
  together:{problem:'Write 507 cents in dollars. Then write $6.40 in cents.',steps:[
   {text:'First make dollars. 500 cents make 5 dollars.',tool:bundles(5,0,'cents'),math:'500 cents = $5'},
   {text:'Now find the cents that are left over.',ask:{prompt:'507 cents is 5 dollars and how many cents?',answer:'7',unit:'cents',hint:'Take 500 away from 507.',wrong:{'70':'70 cents would make 570 cents. Look at 507 again.'}}},
   {text:'Write 5 dollars, a point, and two cents digits.',tool:bundles(5,7,'cents'),ask:{prompt:'How do we write it?',answer:'$5.07',choices:['$5.07','$5.70','$5.7'],hint:'7 cents needs two digits.',wrong:{'$5.70':'That is 5 dollars 70 cents.','$5.7':'This looks like 70 cents. Write 7 cents as 07.'}}},
   {text:'Now $6.40. The 6 dollars are 600 cents. The 40 after the point are cents.',ask:{prompt:'How many cents is $6.40?',answer:'640',unit:'cents',hint:'Put 600 cents and 40 cents together.',wrong:{'64':'6 dollars alone is 600 cents.','604':'The digits after the point are 40, not 4.'}}},
  ]},
  trap:{story:'Jia writes 208 cents as $2.8.',tool:bundles(2,8,'cents'),right:'She wrote 8 cents with only one digit. It should be 08.',wrong:[['She should write $20.8.','200 cents make only 2 dollars, not 20.'],['She should swap it to $8.02.','The 2 is the dollars, so it stays in front of the point.']],clue:'How many digits should come after the point?',fix:'208 cents is 2 dollars and 8 cents, so write $2.08.'},
  explain:{ask:'Teach a friend how to write 4 dollars and 9 cents.',say:['Write $4 for the dollars.','Put a point, then two digits for the cents.','9 cents is 09, so it is $4.09.']},
 },

 'p2s-money-02':{
  outcome:'say which of two prices costs more, and use < or >',
  warm:{link:'Comparing prices starts with knowing which money is worth more.',ask:'Which is more money, 3 dollars or 80 cents?',answer:'3 dollars',choices:['3 dollars','80 cents'],clue:'How many cents are in 1 dollar?',then:'3 dollars is 300 cents, so 3 dollars is more than 80 cents.'},
  play:[
   {ask:'Sort the price tags. Which cost more than $5?',tool:hand({mode:'sort',bins:['Less than $5','More than $5'],cards:['$4.90','$7.10','$4.05','$5.20'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Less than $5','More than $5'],cards:['$4.90','$7.10','$4.05','$5.20'],at:[0,1,0,1]}),yes:'You only needed the dollars. $4.90 has lots of cents, but it is still less than $5.',hint:'Look at the number before the point.'},
   {ask:'All these start with $3. Sort them around $3.50.',tool:hand({mode:'sort',bins:['Less than $3.50','More than $3.50'],cards:['$3.75','$3.15','$3.05','$3.80'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Less than $3.50','More than $3.50'],cards:['$3.75','$3.15','$3.05','$3.80'],at:[1,0,0,1]}),yes:'The dollars were all the same, so the cents decided it.',hint:'The dollars match. Compare the cents with 50.'},
   {ask:'Put these toy prices in order, cheapest first.',tool:hand({mode:'order',cards:['$6.05','$5.95','$6.50','$5.10'],ends:['cheapest','costs most']}),done:hand({mode:'order',cards:['$5.10','$5.95','$6.05','$6.50'],ends:['cheapest','costs most']}),yes:'First the $5 prices, then the $6 prices. Inside each group, the cents decide.',hint:'Find the prices with 5 dollars first.'}],
  predict:{ask:'Which costs more, $3.95 or $4.10?',right:'$4.10',wrong:'$3.95, because 95 is more than 10',why:'Dollars are worth more than cents. 4 dollars is already more than 3 dollars and 95 cents.',look:'Compare the dollars first. Look at the cents only when the dollars are the same.',goal:'compare two prices'},
  guide:{title:'Dollars first, then cents',setup:'A kite costs $8.15 and a ball costs $8.50. Which costs more?',frames:[
   f('Split each price into dollars and cents. The kite is on top and the ball is below.',tags(['8','15'],['8','50']),'$8.15 and $8.50'),
   f('Compare the dollars first. Both have 8 dollars, so we cannot decide yet.',tags(['8','15'],['8','50'],'dollars'),'8 = 8'),
   f('Now compare the cents. 50 cents is more than 15 cents, so the ball costs more.',tags(['8','15'],['8','50'],'cents'),'$8.15 < $8.50'),
   f('Now try $7.05 and $6.95. 7 dollars beats 6 dollars, so we can stop there.',tags(['7','05'],['6','95'],'dollars'),'$7.05 > $6.95')]},
  together:{problem:'Which is more, $9.08 or $9.80?',steps:[
   {text:'Start with the dollars. Both prices have 9 dollars.',tool:tags(['9','08'],['9','80'],'dollars')},
   {text:'The dollars are the same, so move to the cents.',tool:tags(['9','08'],['9','80'],'cents'),ask:{prompt:'Which has more cents?',answer:'$9.80',choices:['$9.08','$9.80'],hint:'One has 8 cents. The other has 80 cents.',wrong:{'$9.08':'08 means only 8 cents.'}}},
   {text:'80 cents is more than 8 cents. Now write the sign.',ask:{prompt:'Which sign goes here: $9.08 □ $9.80?',answer:'<',choices:['<','>'],hint:'The wide opening faces the bigger amount.',wrong:{'>':'That says $9.08 is more. It has fewer cents.'}}},
  ]},
  trap:{story:'Devi says $4.85 is more than $5.20, because 85 is more than 20.',tool:tags(['4','85'],['5','20']),right:'She compared the cents before the dollars.',wrong:[['She should add the dollars and cents.','4 is dollars and 85 is cents. We cannot just add the numbers.'],['The two prices are equal.','One has 4 dollars and the other has 5 dollars.']],clue:'Which part of a price is worth more?',fix:'4 dollars is less than 5 dollars, so $4.85 < $5.20.'},
  explain:{ask:'Tell a shopper how to find the cheaper of $2.60 and $2.45.',say:['Look at the dollars. Both are 2.','Then look at the cents. 45 is less than 60.','So $2.45 is cheaper.']},
 },

 'p2s-money-03':{
  outcome:'change dollars into cents and cents into dollars',
  warm:{link:'100 cents make 1 dollar. Start with coins of 10.',ask:'How many 10-cent coins make 1 dollar?',answer:'10',clue:'Count in tens until you reach 100 cents.',then:'10, 20, 30 and so on up to 100. That is 10 coins.',tool:cash([10],[1])},
  play:[
   {ask:'Make $2 using only 50-cent coins.',tool:purse([50],[0]),done:purse([50],[4]),yes:'4 coins of 50 cents make 200 cents. That is the same as $2.',hint:'Two 50-cent coins make 1 dollar.'},
   {ask:'Make 340 cents. Use $1 coins and 10-cent coins, and as few coins as you can.',tool:purse([100,10],[0,0]),done:purse([100,10],[3,4]),goal:t=>t.kind==='hands'&&t.mode==='pay'&&t.paid[0]===3&&t.paid[1]===4,yes:'3 dollar coins are the 300 cents. 4 ten-cent coins are the 40 cents. 340 cents is $3.40.',hint:'How many hundreds are in 340? Use that many $1 coins.'},
   {ask:'Put these amounts in order, smallest first.',tool:hand({mode:'order',cards:['$2','95 cents','150 cents','$1.20'],ends:['smallest','biggest']}),done:hand({mode:'order',cards:['95 cents','$1.20','150 cents','$2'],ends:['smallest','biggest']}),yes:'In cents they are 95, 120, 150 and 200. Using one unit makes them easy to compare.',hint:'Change $2 and $1.20 into cents.'}],
  predict:{ask:'How many cents is $4?',right:'400 cents',wrong:'40 cents',why:'Each dollar is 100 cents, so 4 dollars are 4 hundreds. 40 cents is less than even 1 dollar.',look:'Think of each dollar as a bundle of 100 cents.',goal:'change between dollars and cents'},
  guide:{title:'Bundles of 100',setup:'Omar has 520 cents. How much is that in dollars?',frames:[
   f('Make bundles of 100 cents. Omar can make 5 bundles, with 20 cents left.',bundles(5,20,'cents'),'520 = 500 + 20'),
   f('Each bundle can be swapped for 1 dollar. So 500 cents are 5 dollars.',bundles(5,20,'dollars'),'500 cents = $5'),
   f('Add the 20 cents after the point. Omar has 5 dollars 20 cents.',bundles(5,20,'dollars'),'520 cents = $5.20'),
   f('Go the other way with $3.07. 3 dollars are 300 cents, and 7 more make 307 cents.',bundles(3,7,'cents'),'$3.07 = 307 cents')]},
  together:{problem:'A toy car costs $4.35. How many cents is that? A book costs 720 cents. How many dollars is that?',steps:[
   {text:'For the car, start with the dollars. Each of the 4 dollars is 100 cents.',tool:bundles(4,0,'cents'),math:'$4 = 400 cents'},
   {text:'Now join on the cents after the point.',tool:bundles(4,35,'cents'),ask:{prompt:'How many cents is $4.35?',answer:'435',unit:'cents',hint:'400 cents and 35 more.',wrong:{'39':'Do not add 4 and 35. The 4 stands for 400 cents.'}}},
   {text:'For the book, go the other way. Look for the hundreds in 720.',ask:{prompt:'How many full dollars are in 720 cents?',answer:'7',unit:'dollars',hint:'Count the hundreds.',wrong:{'72':'72 counts tens. A dollar is 100 cents.'}}},
   {text:'7 dollars use 700 cents. There are 20 cents left.',tool:bundles(7,20,'dollars'),ask:{prompt:'What does the book cost?',answer:'$7.20',choices:['$7.20','$7.02','$72'],hint:'Dollars, point, then the cents that are left.',wrong:{'$7.02':'02 is 2 cents. There are 20 cents left.','$72':'$72 is 7200 cents.'}}},
  ]},
  trap:{story:'Farah says $3.04 is 34 cents.',tool:bundles(3,4,'cents'),right:'She did not change the 3 dollars into 300 cents.',wrong:[['She should say 3004 cents.','Each dollar is 100 cents, not 1000 cents.'],['She should say 340 cents.','340 cents is $3.40. Here there are only 4 cents after the point.']],clue:'How many cents is the 3 in front of the point?',fix:'$3.04 is 300 cents and 4 cents, which is 304 cents.'},
  explain:{ask:'Explain to a friend how to change 615 cents into dollars.',say:['100 cents make 1 dollar.','615 cents has 6 hundreds, so that is 6 dollars.','15 cents are left, so it is $6.15.']},
 },

 'p2s-money-04':{
  outcome:'count a handful of notes and coins and give the total in dollars',
  warm:{link:'Counting money starts with counting coins.',ask:'Ben has coins of 50 cents, 20 cents and 10 cents. How many cents does he have?',answer:'80',unit:'cents',clue:'Start with the biggest coin and count on.',then:'50 and 20 make 70, and 10 more make 80 cents.',tool:cash([50,20,10],[1,1,1])},
  play:[
   {ask:'Put down one $2 note, one $1 coin and one 50-cent coin.',tool:purse([200,100,50],[0,0,0]),done:purse([200,100,50],[1,1,1]),goal:t=>t.kind==='hands'&&t.mode==='pay'&&t.paid.every(k=>k===1),yes:'3 pieces of money, but they make $3.50. We add what each one is worth.',hint:'Tap each of the three once.'},
   {ask:'Make $3 with exactly 4 pieces of money.',tool:purse([200,100,50,20],[0,0,0,0]),done:purse([200,100,50,20],[0,2,2,0]),goal:t=>t.kind==='hands'&&t.mode==='pay'&&t.paid.reduce((a,b)=>a+b,0)===4&&t.paid.reduce((n,k,i)=>n+k*t.coins[i],0)===300,yes:'4 pieces made $3. The number of pieces does not tell you the amount. Their values do.',hint:'Try using two $1 coins. Then make the last dollar with 2 coins.'},
   {ask:'A game costs $7.85. Pay the exact amount.',tool:purse([500,200,50,20,10,5],[0,0,0,0,0,0]),done:purse([500,200,50,20,10,5],[1,1,1,1,1,1]),yes:'Notes made $7. Coins made 85 cents. Together that is $7.85.',hint:'Make the $7 first. Then make 85 cents.'}],
  predict:{ask:'You have some notes and coins. What do you add to find the total?',right:'What each one is worth',wrong:'How many pieces there are',why:'One $5 note is worth more than three 10-cent coins. Counting pieces does not tell the amount.',look:'Count the dollars and the cents separately. Then put them together.',goal:'count notes and coins'},
  guide:{title:'Dollars, then cents, then join',setup:'Hana has $6 in notes and coins, and also 50, 50, 20 and 5 cents. How much is that altogether?',frames:[
   f('Here is Hana\'s money. Keep the dollars in one pile and the cents in another.',cash([500,100,50,20,5],[1,1,2,1,1])),
   f('Count the dollars first. The 5 dollar note and the 1 dollar coin make 6 dollars.',cash([500,100],[1,1]),'$5 + $1 = $6'),
   f('Count the cents, biggest first. Say 50, 100, 120, 125.',cash([50,20,5],[2,1,1]),'50 + 50 + 20 + 5 = 125'),
   f('125 cents is 1 more dollar and 25 cents. Trade 100 cents for 1 dollar.',bundles(1,25,'cents'),'125 cents = $1.25'),
   f('Join them. 6 dollars and 1 dollar 25 cents make 7 dollars 25 cents.',cash([500,100,20,5],[1,2,1,1]),'$6 + $1.25 = $7.25')]},
  together:{problem:'Count $3 and coins of 50, 20, 20 and 20 cents. Give the total in dollars.',steps:[
   {text:'The dollars are ready: 3 dollars. Keep them to one side.',tool:cash([200,100],[1,1]),math:'$2 + $1 = $3'},
   {text:'Now count the cents. Start with 50 and count on in twenties.',tool:cash([50,20],[1,3]),ask:{prompt:'How many cents are there?',answer:'110',unit:'cents',hint:'50, then three jumps of 20.',wrong:{'90':'That counts only two of the 20-cent coins.'}}},
   {text:'There are more than 100 cents, so one more dollar can be made.',tool:bundles(1,10,'cents'),ask:{prompt:'What is the total?',answer:'$4.10',choices:['$4.10','$3.11','$4.01'],hint:'Add the new dollar to the 3 dollars.',wrong:{'$3.11':'110 cents is $1.10, so add it to $3.','$4.01':'There are 10 cents left, not 1 cent.'}}},
  ]},
  trap:{story:'Raju has a $2 note, a 50-cent coin and a 10-cent coin. He says he has $62.',tool:cash([200,50,10],[1,1,1]),right:'He added cents as if they were dollars.',wrong:[['He should count 3, because there are 3 pieces.','3 is the number of pieces, not what they are worth.'],['He should start with the 10-cent coin.','The order does not change the total. Check the units.']],clue:'Which of these are dollars and which are cents?',fix:'There is $2 and 60 cents, so he has $2.60.'},
  explain:{ask:'Teach a friend how to count a pile of notes and coins.',say:['Add the dollars.','Add the cents.','If there are 100 cents or more, make another dollar.'],tool:cash([200,100,50,10],[1,1,1,2])},
 },

 'p2s-measure-01':{
  outcome:'find how much longer one length is than another, in metres',
  warm:{link:'To find how much longer, we take away. Warm up first.',ask:'What is 12 − 9?',answer:'3',clue:'Count on from 9 to 12.',then:'12 − 9 = 3.'},
  play:[
   {ask:'Each square is 1 metre. The top rope is 9 m. Make a 4 m rope under it, starting at the left.',tool:hand({mode:'grid',w:12,h:2,on:[],fixed:range(0,9)}),done:hand({mode:'grid',w:12,h:2,on:range(12,4),fixed:range(0,9)}),yes:'Both ropes start at the same place. The 9 m rope sticks out further, so it is longer.',hint:'Shade 4 squares in the bottom row, starting at the left.'},
   {ask:'The ropes are 11 m and 5 m. Add to the short rope until they match.',tool:hand({mode:'grid',w:12,h:2,on:[],fixed:[...range(0,11),...range(12,5)]}),done:hand({mode:'grid',w:12,h:2,on:range(17,6),fixed:[...range(0,11),...range(12,5)]}),yes:'You added 6 squares. So the 11 m rope is 6 m longer than the 5 m rope.',hint:'Shade in the bottom row until it ends under the top rope.'},
   {ask:'A bus is 12 m long. A car is 4 m long. Move to how much longer the bus is.',tool:hand({mode:'slide',min:0,max:20,step:1,value:0,unit:'m'}),done:hand({mode:'slide',min:0,max:20,step:1,value:8,unit:'m'}),yes:'The bus is 8 m longer. Take the short length from the long one: 12 − 4 = 8.',hint:'Count on from 4 to 12.'}],
  predict:{ask:'One rope is 3 m and another is 14 m. How do we find how much longer the long one is?',right:'Take 3 away from 14',wrong:'Add 3 and 14',why:'Adding gives the two ropes joined end to end. “How much longer” is only the part that sticks out.',look:'Picture both lengths starting at the same place. Find the part that sticks out.',goal:'compare lengths in metres'},
  guide:{title:'Find the part that sticks out',setup:'A red rope is 13 m long. A blue rope is 4 m long. How much longer is the red rope?',frames:[
   f('A metre is 100 centimetres. Each block on these ropes stands for 1 metre.',ropes(['Red',13],['Blue',4])),
   f('Line the ropes up at the same end. The red rope goes further.',ropes(['Red',13],['Blue',4]),'13 m and 4 m'),
   f('The first 4 metres match. Only the pink part is extra.',ropes(['Red',13],['Blue',4],4)),
   f('Take 4 from 13. The red rope is 9 metres longer.',ropes(['Red',13],['Blue',4],4),'13 − 4 = 9')]},
  together:{problem:'A hall is 16 m long. A classroom is 7 m long. How much longer is the hall?',steps:[
   {text:'Line them up from the same end, so we can see which part is extra.',tool:ropes(['Hall',16],['Class',7])},
   {text:'The extra part of the hall is the difference.',tool:ropes(['Hall',16],['Class',7],7),ask:{prompt:'Which one finds the extra part?',answer:'16 − 7',choices:['16 − 7','16 + 7'],hint:'Do we want both lengths, or only the extra?',wrong:{'16 + 7':'That joins the two rooms end to end.'}}},
   {text:'Now work it out, and keep the unit.',ask:{prompt:'How much longer is the hall?',answer:'9',unit:'m',hint:'Count on from 7 to 16.',wrong:{'23':'23 m is both lengths added together.'}}},
  ]},
  trap:{story:'Sam has ropes of 6 m and 10 m. He says the longer one is 16 m longer.',tool:ropes(['Long',10],['Short',6],6),right:'He added the lengths instead of finding the extra part.',wrong:[['He should write 16 cm.','Changing the unit does not fix the sum.'],['The 6 m rope is the longer one.','10 metres is more than 6 metres.']],clue:'Can the extra part be longer than the whole rope?',fix:'10 − 6 = 4. The long rope is 4 m longer.'},
  explain:{ask:'Use the picture to explain how much longer 8 m is than 5 m.',say:['Start both ropes at the same end.','5 metres match, and 3 metres stick out.','So 8 m is 3 m longer than 5 m.'],tool:ropes(['Long',8],['Short',5],5)},
 },

 'p2s-measure-02':{
  outcome:'read a weighing scale in g or kg and say how much heavier one thing is',
  warm:{link:'You can find how much longer. Heavier works the same way.',ask:'One rope is 3 m and another is 9 m. How much longer is the second rope?',answer:'6',unit:'m',clue:'Count on from 3 to 9.',then:'9 − 3 = 6 m.',tool:ropes(['Long',9],['Short',3])},
  play:[
   {ask:'This scale goes up in hundreds. Show a melon of 700 g.',tool:hand({mode:'slide',min:0,max:1000,step:100,value:0,unit:'g'}),done:hand({mode:'slide',min:0,max:1000,step:100,value:700,unit:'g'}),yes:'You reached 700 g in 7 marks. Each mark on this scale is 100 g, not 1 g.',hint:'Move one mark at a time and count in hundreds.'},
   {ask:'Sort these. Which are lighter than 1 kg, and which are heavier?',tool:hand({mode:'sort',bins:['Lighter than 1 kg','Heavier than 1 kg'],cards:['a feather','a bicycle','a pencil','a big dog'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Lighter than 1 kg','Heavier than 1 kg'],cards:['a feather','a bicycle','a pencil','a big dog'],at:[0,1,0,1]}),yes:'Grams are good for light things. Kilograms are good for heavy things.',hint:'Think of a 1 kg bag of sugar. Is each thing easier to lift than that?'},
   {ask:'A box is 12 kg and a bag is 5 kg. Move to how much heavier the box is.',tool:hand({mode:'slide',min:0,max:15,step:1,value:0,unit:'kg',ticks:15}),done:hand({mode:'slide',min:0,max:15,step:1,value:7,unit:'kg',ticks:15}),yes:'The box is 7 kg heavier, because 12 − 5 = 7.',hint:'Count on from 5 to 12.'}],
  predict:{ask:'The pointer on a scale passes the marks 0, 100, 200. What is the next mark?',right:'300',wrong:'201',why:'The marks go up in equal jumps of 100. The next jump adds another 100, not 1.',look:'First find how much each mark is worth. Keep the unit with your answer.',goal:'read a scale and compare masses'},
  guide:{title:'Read the pointer, then compare',setup:'Grapes and apples are weighed on a scale. How much heavier are the apples?',frames:[
   f('This scale measures grams. Every small mark is worth 100 grams.',dial(1000,100,0,'g')),
   f('The pointer for the grapes is 1 mark past 200. So the grapes are 300 grams.',dial(1000,100,300,'g'),'300 g'),
   f('The pointer for the apples is on 800. The apples are 800 grams.',dial(1000,100,800,'g'),'800 g'),
   f('Both are in grams, so take 300 from 800. The apples are 500 grams heavier.',dial(1000,100,800,'g'),'800 − 300 = 500')]},
  together:{problem:'One sack of rice is 9 kg. A sack of flour is on the scale. How much heavier is the rice?',steps:[
   {text:'Check the unit on the scale. It says kg, and each mark is 1 kilogram.',tool:dial(10,1,0,'kg')},
   {text:'Now read where the pointer stops for the flour.',tool:dial(10,1,5,'kg'),ask:{prompt:'What is the mass of the flour?',answer:'5',unit:'kg',hint:'Start at the number 4. Count the marks up to the pointer.',wrong:{'6':'The pointer has not reached 6. Count one mark at a time.','4':'The pointer has gone past 4.'}}},
   {text:'Both masses are in kilograms, so we can compare them.',ask:{prompt:'How much heavier is the 9 kg rice?',answer:'4',unit:'kg',hint:'Take the flour from the rice.',wrong:{'14':'14 kg is both sacks together.'}}},
  ]},
  trap:{story:'Wei sees the pointer 6 marks after 0 on this scale. She says the bag is 6 g.',tool:dial(1000,100,600,'g'),right:'She counted each mark as 1 g, but each mark is 100 g.',wrong:[['She should say 6 kg.','Look at the unit on the scale. It shows g.'],['She should start at 1000.','We read from 0, the same as on a ruler.']],clue:'Look at the numbers printed on the scale.',fix:'6 marks of 100 g make 600 g.'},
  explain:{ask:'Show a friend how to read this scale.',say:['Look at the unit.','Find what each mark is worth.','Count from 0 up to the pointer.'],tool:dial(10,1,3,'kg')},
 },

 'p2s-measure-03':{
  outcome:'say in litres which container holds more, and how much more',
  warm:{link:'You can compare masses. Now compare water.',ask:'One bag is 2 kg and another is 9 kg. What is the difference?',answer:'7',unit:'kg',clue:'Count on from 2 to 9.',then:'9 − 2 = 7 kg.',tool:ropes(['Heavy',9],['Light',2])},
  play:[
   {ask:'Fill the pail with 6 litres of water.',tool:hand({mode:'slide',min:0,max:10,step:1,value:0,unit:'litres'}),done:hand({mode:'slide',min:0,max:10,step:1,value:6,unit:'litres'}),yes:'That is 6 one-litre bottles of water. Litres count how much liquid there is.',hint:'Move up one litre at a time.'},
   {ask:'Each square is 1 litre. A jug holds 4 litres. In the bottom row, show a pot that holds 3 litres more. Start at the left.',tool:hand({mode:'grid',w:10,h:2,on:[],fixed:range(0,4)}),done:hand({mode:'grid',w:10,h:2,on:range(10,7),fixed:range(0,4)}),yes:'The pot holds 7 litres: the same 4 as the jug, and 3 more.',hint:'First match the 4 squares. Then add 3.'},
   {ask:'Sort these. Which hold more than 1 litre when full?',tool:hand({mode:'sort',bins:['Less than 1 litre','More than 1 litre'],cards:['a teaspoon','a bathtub','a teacup','a big pail'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Less than 1 litre','More than 1 litre'],cards:['a teaspoon','a bathtub','a teacup','a big pail'],at:[0,1,0,1]}),yes:'A teaspoon or a cup holds less than 1 litre. A pail or a bathtub holds many litres.',hint:'Think of a 1-litre bottle. Could all of it fit inside?'}],
  predict:{ask:'Does a taller container always hold more water?',right:'No. A wide one can hold more.',wrong:'Yes. Taller means more.',why:'A tall thin vase has little room across. A short wide basin can take more water.',look:'Go by the number of litres, not by how tall something looks.',goal:'compare how much containers hold'},
  guide:{title:'Count the litres, not the height',setup:'A tall vase holds 3 litres. A wide basin holds 8 litres. Which holds more, and how much more?',frames:[
   f('The vase looks tall. But height alone does not tell us how much water fits.',vessels(['vase','basin'])),
   f('Pour each one into 1 litre cups. The vase fills 3 and the basin fills 8.',litres(['Basin',8],['Vase',3]),'8 litres and 3 litres'),
   f('8 cups are more than 3 cups. So the basin holds more.',litres(['Basin',8],['Vase',3]),'8 > 3'),
   f('Take 3 from 8. The basin holds 5 litres more.',litres(['Basin',8],['Vase',3]),'8 − 3 = 5')]},
  together:{problem:'A tank holds 12 litres. A pot holds 8 litres. How much more does the tank hold?',steps:[
   {text:'Think of both poured into 1 litre cups, lined up from the same end.',tool:litres(['Tank',12],['Pot',8])},
   {text:'We want only the extra cups that the tank fills.',ask:{prompt:'Which one finds them?',answer:'12 − 8',choices:['12 − 8','12 + 8'],hint:'The first 8 cups match.',wrong:{'12 + 8':'That is all the water in both containers.'}}},
   {text:'Work it out and keep the unit.',ask:{prompt:'How many litres more does the tank hold?',answer:'4',unit:'litres',hint:'Count on from 8 to 12.',wrong:{'20':'20 litres is both together.'}}},
  ]},
  trap:{story:'Priya says the vase holds more than the basin, because it is taller. The vase holds 2 litres and the basin 5 litres.',tool:vessels(['2 litres','5 litres']),right:'She used height to judge instead of the number of litres.',wrong:[['She should measure in metres.','Metres measure length. Water is measured in litres.'],['Both hold the same, as they both hold water.','They hold water, but not the same amount.']],clue:'What do the litre numbers say?',fix:'5 litres is more than 2 litres, so the basin holds more.'},
  explain:{ask:'Explain to a friend how to find which container holds more.',say:['Fill each one and pour it into litre jugs.','Count the litres.','The one with more litres holds more, even if it is shorter.'],tool:vessels(['tall','wide'])},
 },

 'p2s-measure-04':{
  outcome:'choose cm, m, g, kg or litres for the thing you are measuring',
  warm:{link:'Units have sizes. Compare two you know.',ask:'Which is longer, 1 m or 1 cm?',answer:'1 m',choices:['1 m','1 cm'],clue:'One of them is about the width of your fingertip.',then:'1 m is 100 cm, so 1 m is much longer than 1 cm.'},
  play:[
   {ask:'Small length or big length? Sort these.',tool:hand({mode:'sort',bins:['Measure in cm','Measure in m'],cards:['a crayon','a school field','a spoon','a bus'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Measure in cm','Measure in m'],cards:['a crayon','a school field','a spoon','a bus'],at:[0,1,0,1]}),yes:'Short things are measured in cm. Long things are measured in m.',hint:'Is it shorter than your arm? Then use cm.'},
   {ask:'Now how heavy? Choose g or kg.',tool:hand({mode:'sort',bins:['Weigh in g','Weigh in kg'],cards:['an egg','a child','a grape','a sack of rice'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Weigh in g','Weigh in kg'],cards:['an egg','a child','a grape','a sack of rice'],at:[0,1,0,1]}),yes:'Light things use grams. Heavy things use kilograms.',hint:'Could you hold many of them in one hand? Then use g.'},
   {ask:'What are you measuring? Sort by the kind of unit.',tool:hand({mode:'sort',bins:['cm or m','g or kg','litres'],cards:['height of a door','water in a tank','how heavy a cat is','length of a pen','juice in a jug','how heavy a coin is'],at:[null,null,null,null,null,null]}),done:hand({mode:'sort',bins:['cm or m','g or kg','litres'],cards:['height of a door','water in a tank','how heavy a cat is','length of a pen','juice in a jug','how heavy a coin is'],at:[0,2,1,0,2,1]}),yes:'First ask what you measure: how long, how heavy, or how much liquid.',hint:'How long goes with cm or m. How heavy goes with g or kg.'}],
  predict:{ask:'Which unit tells the length of a classroom?',right:'Metres',wrong:'Kilograms',why:'Kilograms tell how heavy something is. A length needs a length unit, and a classroom is long, so use metres.',look:'First decide: how long, how heavy, or how much liquid. Then decide if it is small or big.',goal:'choose a suitable unit'},
  guide:{title:'Two questions pick the unit',setup:'Which unit should we use for how heavy a pencil is?',frames:[
   f('Ask first, what are we measuring? Length, mass, or water each have their own units.',chooser('none')),
   f('How heavy is about mass. So we need grams or kilograms.',chooser('mass')),
   f('Is it light or heavy? A paper clip is about 1 gram. A bag of sugar can be 1 kilogram.',chooser('mass'),'1 g is light; 1 kg is heavy'),
   f('A pencil is light, much lighter than a bag of sugar. So we use grams.',chooser('mass'),'pencil: g')]},
  together:{problem:'Which unit should we use for how heavy a watermelon is?',steps:[
   {text:'Ask what we are measuring. “How heavy” means mass.',tool:chooser('mass')},
   {text:'Mass has two units here, one for light things and one for heavy things.',ask:{prompt:'Is a watermelon more like a paper clip or a bag of sugar?',answer:'a bag of sugar',choices:['a bag of sugar','a paper clip'],hint:'Think about lifting it.',wrong:{'a paper clip':'A paper clip is tiny. A watermelon needs your two hands.'}}},
   {text:'It is heavy, so pick the unit for heavy things.',ask:{prompt:'Which unit fits?',answer:'kg',choices:['kg','g','m'],hint:'Which unit do we use for a big bag of rice?',wrong:{'g':'Grams would give a very big number for a heavy melon.','m':'Metres measure length, not mass.'}}},
  ]},
  trap:{story:'Jun says his bedroom door is 2 cm tall.',tool:chooser('length'),right:'cm is far too small a unit here. 2 cm is about the width of 2 fingers.',wrong:[['He should use kg because a door is big.','kg tells how heavy. He is measuring how tall.'],['He should use litres.','Litres are for liquids.']],clue:'Show 2 cm with your fingers. Could you walk through that?',fix:'A door is about 2 m tall.'},
  explain:{ask:'How would you help a friend choose a unit for the water in a fish tank?',say:['First ask what we measure.','It is how much water, so use litres.'],tool:chooser('volume')},
 },

 'p2s-time-01':{
  outcome:'read any clock to the exact minute and say am or pm',
  warm:{link:'The long hand counts in fives. Practise that count.',ask:'5, 10, 15, 20. What number comes next?',answer:'25',clue:'Each number is 5 more.',then:'20 and 5 more is 25.',tool:{kind:'line',min:0,max:30,start:0,jumps:[5,5,5,5],step:5}},
  play:[
   {ask:'Turn the clock to 25 minutes past 9.',tool:hand({mode:'clock',minutes:540,step:5}),done:hand({mode:'clock',minutes:565,step:5}),yes:'The long hand points at 5, but it means 25 minutes. Each big number is 5 minutes.',hint:'Count in fives as the long hand moves to each big number.'},
   {ask:'Now move on to 28 minutes past 9.',tool:hand({mode:'clock',minutes:565,step:1}),done:hand({mode:'clock',minutes:568,step:1}),yes:'You moved 3 small marks past the 5. That is 25 and 3 more, so 28 minutes.',hint:'Each small mark is 1 minute.'},
   {ask:'Show 4:47.',tool:hand({mode:'clock',minutes:280,step:1}),done:hand({mode:'clock',minutes:287,step:1}),yes:'The long hand is 2 marks past the 9. The short hand is nearly at 5, but the hour is still 4.',hint:'The 9 means 45 minutes. Then count 2 more.'}],
  predict:{ask:'The long hand points at the 4. How many minutes is that?',right:'20 minutes',wrong:'4 minutes',why:'There are 5 small minute marks between big numbers. So the 4 means 4 fives, which is 20.',look:'Read the short hand for the hour. Count in fives, then ones, for the long hand.',goal:'tell the time to the minute'},
  guide:{title:'Hour first, then minutes',setup:'Dan wakes up before noon and sees this clock. What time is it?',frames:[
   f('Dan\'s clock has a short hour hand and a long minute hand.',clock(7,43)),
   f('The short hand is past 7 but has not reached 8. So the hour is 7.',clock(7,43),'7 o’clock and more'),
   f('For the long hand, count in fives to the 8. That is 40 minutes.',clock(7,40),'8 × 5 = 40'),
   f('Then count the small marks: 41, 42, 43.',clock(7,43),'40 + 3 = 43'),
   f('It is before noon, so we write 7:43 am. After noon we would write pm.',clock(7,43),'7:43 am')]},
  together:{problem:'Read this clock. It is after noon.',tool:clock(2,52),steps:[
   {text:'Start with the short hand. It is close to 3, so check carefully whether it has got there.',tool:clock(2,52),ask:{prompt:'What is the hour?',answer:'2',hint:'Take the number the short hand has already passed.',wrong:{'3':'It is nearly at 3, but not there yet.'}}},
   {text:'Now the long hand. It is 2 small marks past the 10.',ask:{prompt:'How many minutes is that?',answer:'52',unit:'minutes',hint:'The 10 stands for 10 fives.',wrong:{'12':'The 10 stands for 50 minutes, not 10.','10':'10 is the big number. Count in fives, then add the small marks.'}}},
   {text:'Now we have the hour and the minutes. The question says it is after noon.',ask:{prompt:'How do we write the time?',answer:'2:52 pm',choices:['2:52 pm','2:52 am','3:52 pm'],hint:'After noon uses pm.',wrong:{'2:52 am':'am is for before noon.','3:52 pm':'The short hand has not passed 3 yet.'}}},
  ]},
  trap:{story:'Lila reads this clock as 5:04.',tool:clock(5,20),right:'She read the 4 as 4 minutes. It stands for 20 minutes.',wrong:[['She should say the hour is 4.','The short hand is just past 5, so the hour is 5.'],['The long hand tells the hour.','The short hand tells the hour.']],clue:'How many minutes is each big number for the long hand?',fix:'Count 5, 10, 15, 20. The time is 5:20.'},
  explain:{ask:'Teach a younger child to read this clock.',say:['The short hand shows the hour.','Count in fives for the long hand.','Count any small marks in ones.'],tool:clock(10,35)},
 },

 'p2s-time-02':{
  outcome:'change hours and minutes into minutes, and back again',
  warm:{link:'Hours are made of minutes. Start on the clock face.',ask:'The long hand moves from 12 to 6. How many minutes pass?',answer:'30',unit:'minutes',clue:'Count in fives to the 6.',then:'6 fives make 30 minutes.',tool:clock(1,30)},
  play:[
   {ask:'It is 2 o’clock. Take the long hand all the way round once.',tool:hand({mode:'clock',minutes:120,step:5}),done:hand({mode:'clock',minutes:180,step:5}),yes:'One full turn is 60 minutes, and the hour hand moved 1 hour. So 1 hour is 60 minutes.',hint:'Keep going until the long hand is back at 12.'},
   {ask:'It is 1 o’clock. Move on 90 minutes.',tool:hand({mode:'clock',minutes:60,step:5}),done:hand({mode:'clock',minutes:150,step:5}),yes:'90 minutes took you to 2:30. That is 1 hour, then 30 minutes more.',hint:'Go one full turn for 60. Then 30 more.'},
   {ask:'Order these times, shortest first.',tool:hand({mode:'order',cards:['1 h 30 min','65 min','55 min','1 h'],ends:['shortest','longest']}),done:hand({mode:'order',cards:['55 min','1 h','65 min','1 h 30 min'],ends:['shortest','longest']}),yes:'In minutes they are 55, 60, 65 and 90.',hint:'Change every card into minutes.'}],
  predict:{ask:'How many minutes are in 1 hour and 20 minutes?',right:'80 minutes',wrong:'120 minutes',why:'An hour is 60 minutes, not 100. So it is 60 and 20, which is 80.',look:'Trade each hour for 60 minutes, or take out groups of 60.',goal:'change between hours and minutes'},
  guide:{title:'One hour is 60 minutes',setup:'A film lasts 1 h 45 min. How many minutes is that?',frames:[
   f('The long box is 1 hour, which is 60 minutes. Then there are 45 minutes more.',hours(1,45),'1 h 45 min'),
   f('Add them. 60 and 45 make 105 minutes.',hours(1,45),'60 + 45 = 105'),
   f('Now go back with 145 minutes. Take out 60, and then 60 again.',hours(2,25),'145 = 60 + 60 + 25'),
   f('Two groups of 60 are 2 hours. So 145 minutes is 2 hours 25 minutes.',hours(2,25),'145 min = 2 h 25 min')]},
  together:{problem:'How many minutes are 2 h 18 min? Then write 95 minutes in hours and minutes.',steps:[
   {text:'Each hour is 60 minutes, so 2 hours are two lots of 60.',tool:hours(2,0),math:'60 + 60 = 120'},
   {text:'Now join on the extra minutes.',tool:hours(2,18),ask:{prompt:'How many minutes are 2 h 18 min?',answer:'138',unit:'minutes',hint:'Add 18 to the 120 minutes.',wrong:{'218':'An hour is 60 minutes, not 100.','78':'That counts only 1 hour.'}}},
   {text:'For 95 minutes, take out one full hour of 60.',ask:{prompt:'How many minutes are left?',answer:'35',unit:'minutes',hint:'Take 60 from 95.',wrong:{'95':'Take away the 60 minutes that make 1 hour.'}}},
   {text:'There is 1 hour, with 35 minutes left over.',tool:hours(1,35),ask:{prompt:'What is 95 minutes?',answer:'1 h 35 min',choices:['1 h 35 min','9 h 5 min','95 h'],hint:'How many full 60s, and what is left?',wrong:{'9 h 5 min':'We cannot split the digits. Group by 60.','95 h':'These are minutes. 95 hours is much longer.'}}},
  ]},
  trap:{story:'Ali says 1 h 25 min is 125 minutes.',tool:hours(1,25),right:'He counted 1 hour as 100 minutes.',wrong:[['He should add 1 and 25 to get 26.','The 1 is an hour, so it is worth 60 minutes.'],['An hour has 30 minutes.','30 minutes is half an hour. A full turn is 60.']],clue:'What is 1 hour worth in minutes?',fix:'60 + 25 = 85 minutes.'},
  explain:{ask:'Use the boxes to explain 70 minutes in hours and minutes.',say:['60 minutes make 1 hour.','10 minutes are left.','So it is 1 h 10 min.'],tool:hours(1,10)},
 },

 'p2s-shape-01':{
  outcome:'find the group that repeats and say what comes next',
  warm:{link:'Patterns follow a rule. Find a rule in numbers first.',ask:'2, 4, 6, 8. What number comes next?',answer:'10',clue:'How much more is each number than the one before?',then:'8 and 2 more is 10.'},
  play:[
   {ask:'Make the pattern: big, small, small, and then the same again.',tool:hand({mode:'order',cards:['small','big','big','small','small','small']}),done:hand({mode:'order',cards:['big','small','small','big','small','small']}),yes:'The group “big, small, small” came twice. A pattern is a group that repeats.',hint:'Cards 1 and 4 should be big.'},
   {ask:'1 shaded, then 2 empty. Carry the pattern on to the end.',tool:hand({mode:'grid',w:15,h:1,on:[],fixed:[0,3,6]}),done:hand({mode:'grid',w:15,h:1,on:[9,12],fixed:[0,3,6]}),yes:'Every third square is shaded. The group of 3 keeps coming back.',hint:'After each shaded square, leave 2 empty.'},
   {ask:'An arrow makes a quarter turn to the right each time. Start at up.',tool:hand({mode:'order',cards:['left','up','down','right','down','up','left','right']}),done:hand({mode:'order',cards:['up','right','down','left','up','right','down','left']}),yes:'Up, right, down, left repeats. A pattern can turn, not only change shape or colour.',hint:'Turn your finger like a clock hand: up, then right, then what?'}],
  predict:{ask:'To find the next shape, should we look only at the last one?',right:'No. Find the whole repeating group.',wrong:'Yes. The last one tells us.',why:'The same shape can be followed by different shapes in different places. Only the whole group shows the order.',look:'Say the pattern aloud from the start and listen for where it begins again.',goal:'continue a pattern'},
  guide:{title:'Find the repeating group',setup:'A necklace goes circle, square, square, circle, square, square. What comes next?',frames:[
   f('Read the pattern from the start: circle, square, square, circle, square, square.',row([['o','a'],['sq','c'],['sq','c'],['o','a'],['sq','c'],['sq','c'],['?']])),
   f('Find where it starts again. The group is circle, square, square.',row([['o','a'],['sq','c'],['sq','c'],['o','a'],['sq','c'],['sq','c']],3)),
   f('The group has just finished. So a new group starts, and next is a circle.',row([['o','a'],['sq','c'],['sq','c'],['o','a'],['sq','c'],['sq','c'],['o','a']]),'next: circle'),
   f('Check size as well. Here it goes big, small, big, small. A big one comes next.',row([['o','b','big'],['o','b','small'],['o','b','big'],['o','b','small'],['?']]),'next: big'),
   f('Direction can repeat too. These turn up, right, down, left, then up again.',row([['tri','d','big',0],['tri','d','big',90],['tri','d','big',180],['tri','d','big',270],['tri','d','big',0]]))]},
  together:{problem:'What comes next? Big pink square, small pink square, big blue circle, big pink square, small pink square, big blue circle, big pink square.',tool:row([['sq','d'],['sq','d','small'],['o','c'],['sq','d'],['sq','d','small'],['o','c'],['sq','d'],['?']]),steps:[
   {text:'Find the first shape again. A big pink square comes back after the blue circle.',tool:row([['sq','d'],['sq','d','small'],['o','c'],['sq','d'],['sq','d','small'],['o','c']],3)},
   {text:'Count how many shapes are in one group.',ask:{prompt:'How many shapes repeat?',answer:'3',hint:'Count inside one dashed box.',wrong:{'2':'There are two squares and then a circle. That makes one group.','6':'6 shapes is two groups.'}}},
   {text:'The last shape we can see is a big pink square. It starts a new group.',ask:{prompt:'What comes next?',answer:'small pink square',choices:['small pink square','big pink square','big blue circle'],hint:'What is second in the group?',wrong:{'big pink square':'Look at size. The second square is small.','big blue circle':'The circle is third in the group.'}}},
  ]},
  trap:{story:'Sara looks at pink, pink, blue, pink. She says blue comes next, because blue came after pink before.',tool:row([['o','d'],['o','d'],['o','c'],['o','d'],['?']]),right:'She did not use the whole group. After the first pink comes another pink.',wrong:[['A new colour, gold, should come next.','A repeating pattern only uses what is in the group.'],['It should be a square.','Every shape here is a circle. Only the colour changes.']],clue:'Say the first three colours. Where are you in the next group?',fix:'The group is pink, pink, blue. So after the new pink comes pink.'},
  explain:{ask:'Tell a friend how you know what comes next here.',say:['Find the group that repeats.','Here it is square, triangle.','After the square comes a triangle.'],tool:row([['sq','a'],['tri','b'],['sq','a'],['tri','b'],['sq','a'],['?']])},
 },

 'p2s-shape-02':{
  outcome:'name a cube, cuboid, cone, cylinder and sphere, and say how you know',
  warm:{link:'Solids have flat faces. Remember your flat shapes first.',ask:'A shape has 4 square corners, 2 long sides and 2 short sides. What is it?',answer:'rectangle',choices:['rectangle','square','triangle'],clue:'Are all its sides the same length?',then:'It is a rectangle. A square has 4 sides of the same length.'},
  play:[
   {ask:'Which of these can roll, and which cannot?',tool:hand({mode:'sort',bins:['Can roll','Cannot roll'],cards:['ball','dice','soup tin','cereal box'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Can roll','Cannot roll'],cards:['ball','dice','soup tin','cereal box'],at:[0,1,0,1]}),yes:'The ball and the tin have curved surfaces, so they roll. The dice and the box have only flat faces.',hint:'Think of pushing each one. A tin can lie on its side.'},
   {ask:'Sort these things by their solid shape.',tool:hand({mode:'sort',bins:['Cube','Cuboid','Cylinder','Sphere'],cards:['dice','cereal box','soup tin','marble','shoe box','drum'],at:[null,null,null,null,null,null]}),done:hand({mode:'sort',bins:['Cube','Cuboid','Cylinder','Sphere'],cards:['dice','cereal box','soup tin','marble','shoe box','drum'],at:[0,1,2,3,1,2]}),yes:'A cube has square faces. A cuboid is longer one way. A cylinder has 2 round ends. A sphere is round all over.',hint:'Look for flat faces first. Are they squares, long rectangles, circles, or is there none?'},
   {ask:'Match each clue to its solid.',tool:hand({mode:'sort',bins:['Cube','Cylinder','Cone','Sphere'],cards:['1 flat circle and a point','no flat face','6 square faces','2 flat circles'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Cube','Cylinder','Cone','Sphere'],cards:['1 flat circle and a point','no flat face','6 square faces','2 flat circles'],at:[2,3,0,1]}),yes:'You can name a solid from its faces, its curved part and its point.',hint:'A tin has a circle at each end. A party hat has a point.'}],
  predict:{ask:'A tin can is turned on its side. Is it still a cylinder?',right:'Yes. It is the same shape.',wrong:'No. It has a new name.',why:'Turning it does not change its faces. It still has 2 flat circles and a curved part.',look:'Look at the flat faces, any curved part and any point. Turning does not change them.',goal:'name solid shapes'},
  guide:{title:'Faces tell you the name',setup:'How can we tell these five solids apart?',frames:[
   f('Here is a tin standing and lying down. Both are cylinders, with 2 flat circles.',solids('A cylinder standing and lying down',[['cylinder',0],['lying',7]])),
   f('A cube has 6 flat faces, and every one is a square. A dice is a cube.',solids('A cube',[['cube',0,'cube']])),
   f('A cuboid also has 6 flat faces, but they can be long rectangles. Think of a cereal box.',solids('A cube and a cuboid',[['cube',0,'cube'],['cuboid',8,'cuboid']])),
   f('A cylinder has 2 flat circles. A cone has only 1 flat circle and a point.',solids('A cylinder and a cone',[['cylinder',0,'cylinder'],['cone',8,'cone']])),
   f('A sphere is round all over, like a ball. It has no flat face and no point.',solids('A sphere',[['sphere',0,'sphere']]))]},
  together:{problem:'Name this solid.',tool:solids('A solid with a flat round base and a point',[['cone',0]]),steps:[
   {text:'Look for flat faces first. There is one, and it is a circle at the bottom.',tool:solids('The flat circle at the bottom of the solid',[['cone',0]])},
   {text:'Now look at the top of the solid.',ask:{prompt:'What is at the top?',answer:'a point',choices:['a point','a flat circle'],hint:'Could the solid stand upside down on its top?',wrong:{'a flat circle':'A flat circle would be wide. Look how the sides meet.'}}},
   {text:'One flat circle, a curved part and a point. Now give it its name.',ask:{prompt:'What is this solid?',answer:'cone',choices:['cone','cylinder','sphere'],hint:'Think of a party hat.',wrong:{'cylinder':'A cylinder has a flat circle at both ends.','sphere':'A sphere has no flat face.'}}},
  ]},
  trap:{story:'Ben holds a dice and calls it a square.',tool:solids('A dice',[['cube',0]]),right:'A square is flat. The dice is a solid with 6 square faces, so it is a cube.',wrong:[['It is a cuboid with no square faces.','Every face of a dice is a square.'],['It changes name each time it is rolled.','Turning a solid does not change its name.']],clue:'Can you hold a flat shape in your hand like this?',fix:'The dice is a cube. Each of its faces is a square.'},
  explain:{ask:'Tell a friend how a cylinder and a cone are different.',say:['A cylinder has 2 flat circles.','A cone has 1 flat circle and a point.'],tool:solids('A cylinder and a cone',[['cylinder',0,'cylinder'],['cone',8,'cone']])},
 },

 'p2s-graph-01':{
  outcome:'use the key to read a picture graph, compare groups and find the total',
  warm:{link:'A key works with equal groups.',ask:'What is 3 groups of 5?',answer:'15',clue:'Count in fives, 3 times.',then:'5, 10, 15. So 3 groups of 5 is 15.',tool:{kind:'groups',groups:3,size:5}},
  play:[
   {ask:'Each square stands for 2 apples. Show 8 apples.',tool:hand({mode:'grid',w:8,h:1,on:[]}),done:hand({mode:'grid',w:8,h:1,on:[0,1,2,3]}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===4,yes:'Only 4 squares show 8 apples. Count them in twos: 2, 4, 6, 8.',hint:'Count in twos as you shade.'},
   {ask:'Now each square stands for 5 children. Show 30 children.',tool:hand({mode:'grid',w:8,h:1,on:[]}),done:hand({mode:'grid',w:8,h:1,on:range(0,6)}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===6,yes:'6 squares show 30 children. The key tells what every square is worth.',hint:'Count in fives until you reach 30.'},
   {ask:'Top row is cats. Each square is 3 pets. Show dogs: 6 more than cats.',tool:hand({mode:'grid',w:8,h:2,on:[],fixed:range(0,4)}),done:hand({mode:'grid',w:8,h:2,on:range(8,6),fixed:range(0,4)}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===6&&t.on.every(i=>i>=8),yes:'Cats are 12 and dogs are 18. The 2 extra squares are worth 6 pets.',hint:'6 more pets is how many squares of 3?'}],
  predict:{ask:'Each circle stands for 5 books. Does a row of 3 circles mean 3 books?',right:'No. It means 15 books.',wrong:'Yes. There are 3 circles.',why:'The key says one circle is worth 5 books. So 3 circles are 5, 10, 15.',look:'Read the key first. Count along a row in jumps of that number.',goal:'read a picture graph'},
  guide:{title:'Read the key first',setup:'The graph shows books read in four days. How many more were read on the best day than the worst?',frames:[
   f('Look at the key first. Each circle stands for 5 books.',graph(books,5),'1 circle = 5 books'),
   f('Tuesday has the longest row. Count in fives: 5, 10, 15, 20, 25.',graph(books,5,[1]),'5 × 5 = 25'),
   f('Wednesday has the shortest row. It has 2 circles, so 10 books.',graph(books,5,[2]),'2 × 5 = 10'),
   f('Take the smallest from the biggest. 15 more books were read on Tuesday.',graph(books,5,[1,2]),'25 − 10 = 15'),
   f('For the total, count every circle. 14 circles are worth 70 books.',graph(books,5,[0,1,2,3]),'15 + 25 + 10 + 20 = 70')]},
  together:{problem:'The graph shows favourite fruits. How many more children chose banana than grape? How many children are there altogether?',tool:graph(fruit,4),steps:[
   {text:'Start with the key. Each circle stands for 4 children.',tool:graph(fruit,4)},
   {text:'Count the banana row in fours.',tool:graph(fruit,4,[1]),ask:{prompt:'How many children chose banana?',answer:'20',unit:'children',hint:'5 circles, counting in fours.',wrong:{'5':'5 is the number of circles. Each one is 4 children.'}}},
   {text:'Grape has 2 circles, which is 8 children.',tool:graph(fruit,4,[2]),math:'2 × 4 = 8',ask:{prompt:'How many more chose banana than grape?',answer:'12',unit:'children',hint:'Take 8 from the banana number.',wrong:{'3':'3 is the extra circles. Each is worth 4.','28':'That adds the two rows. “How many more” takes away.'}}},
   {text:'Now find the number for each fruit. Then add all four.',tool:graph(fruit,4,[0,1,2,3]),ask:{prompt:'How many children are there altogether?',answer:'56',unit:'children',hint:'Count each row in fours. Then add the four numbers.',wrong:{'14':'14 counts the circles. Use the key.'}}},
  ]},
  trap:{story:'Mina sees this graph. She says 2 more children like soccer than swimming.',tool:graph([['Soccer',5],['Swim',3]],2),right:'She counted the extra circles and forgot the key.',wrong:[['She should add the two rows.','“How many more” asks for the difference, not the total.'],['Each circle stands for 1 child.','Read the key under the graph.']],clue:'What is one circle worth?',fix:'Soccer is 10 and swimming is 6. 4 more children like soccer.'},
  explain:{ask:'Explain to a friend how to read this graph.',say:['Read the key first.','Count along each row in fours.','Take away to compare, or add to find the total.'],tool:graph([['Bus',4],['Walk',2]],4)},
 },
};
export default lessons;
