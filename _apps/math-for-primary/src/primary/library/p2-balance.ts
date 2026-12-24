import {define,type Pattern,type Maker} from './define';
import {figure,table,rect,type FigureItem} from './figure';
import {cap,count} from '../core/kit';

/** Comparing mass on a balance: heavier, lighter, and counting equal cubes. */
const THINGS=['pear','mango','cup','book','ball','toy car','shoe','teddy'];
const row=(n:number,s='★')=>Array(n).fill(s).join(' ');
/** Some different whole numbers from lo to hi, in a random order. */
const distinct=(m:Maker,n:number,lo:number,hi:number)=>m.r.shuffle(Array.from({length:hi-lo+1},(_,i)=>lo+i)).slice(0,n);
const some=<T,>(m:Maker,list:readonly T[],n:number):T[]=>m.r.shuffle([...list]).slice(0,n);

/** A weighing scale. `left` and `right` are the heights of the two pans. */
function scale(left:number,right:number):FigureItem[]{
 return [{k:'poly',p:[[9,0],[11,0],[10,4]],fill:'b'},{k:'line',p:[[3,left],[10,4],[17,right]]},
  {k:'line',p:[[0.5,left],[6.5,left]]},{k:'line',p:[[13.5,right],[19.5,right]]}];
}
const thing=(x:number,y:number,name:string):FigureItem[]=>[{k:'poly',p:rect(x,y,5,2.4),fill:'a'},{k:'text',at:[x+2.5,y+1.2],t:name}];

const PATTERNS:Pattern[]=[
 {id:'p2-mass-cubes',family:'measurement:F008',from:[65148],title:'How heavy is it in cubes?',objective:'Count equal cubes on a balance to say how heavy an object is.',skillIds:['P2.S.MEASURE.01'],
  make:m=>{
   const v=m.variant(2),[a,b]=some(m,THINGS,2),n=m.r.int(3,9),k=m.r.int(2,n-1);
   const draw=(name:string,c:number)=>figure(`A level balance. The ${name} is on one side. The other side has ${c} equal cubes.`,[...scale(6,6),...thing(1,6,name),
    ...Array.from({length:c},(_,i)=>({k:'poly' as const,p:rect(13.5+(i%5)*1.2,6+Math.floor(i/5)*1.2,1.2,1.2),fill:'c' as const}))]);
   if(!v)return m.ask({ask:`How many cubes are as heavy as the ${a}?`,answer:n,unit:'cubes',context:['The balance is level.'],picture:draw(a,n),
    clue:'When the balance is level, both sides are just as heavy.',start:'Count the cubes on the other side. Do the bottom row first.',
    steps:[['The two sides are equally heavy.'],['Count the cubes.',`${n} cubes`]],slips:[{value:n+1,slip:'one cube was counted twice',say:'Count again. Touch each cube one time only.'},{value:n-1,slip:'one cube was missed',say:'Count again. Look for a cube you missed.'}]});
   const other=n-k;
   return m.ask({ask:`How many cubes heavier is the ${a} than the ${b}?`,answer:k,unit:'cubes',context:[`The ${b} is as heavy as ${count(other,'cube')}.`,`The picture shows the ${a} on a level balance.`],picture:draw(a,n),
    clue:'Find how heavy each thing is. Then take away.',start:`Count the cubes that balance the ${a}. Compare with ${other}.`,
    steps:[[`Count the cubes for the ${a}.`,`${n} cubes`],['Take away.',`${n} − ${other} = ${k}`]],slips:[{value:n,slip:`the mass of the ${a} was given`,say:`That is how heavy the ${a} is. How many more is that than ${other}?`},{value:n+other,slip:'the cubes were added',say:'To find how much heavier, take away.'}]});
  }},
 {id:'p2-heavier-lighter',family:'measurement:F010',from:[52916,56046],title:'Which is heavier and which is lighter?',objective:'Compare and order how heavy things are, using a balance or cubes.',skillIds:['P2.S.MEASURE.01'],
  make:m=>{
   if(!m.variant(2)){
    const [a,b]=some(m,THINGS,2),leftHeavy=m.r.pick([true,false]),heavy=m.r.pick([true,false]),H=leftHeavy?a:b,L=leftHeavy?b:a,word=heavy?'heavier':'lighter';
    return m.choose({ask:`Which is ${word}, the ${a} or the ${b}?`,answer:heavy?H:L,context:['Look at the balance.'],
     picture:figure(`A balance that is not level. The side with the ${H} is down. The side with the ${L} is up.`,[...scale(leftHeavy?3:6,leftHeavy?6:3),...thing(1,leftHeavy?3:6,a),...thing(14,leftHeavy?6:3,b)]),
     clue:'The heavier side of a balance goes down.',start:'Look which side is down and which side is up.',
     steps:[[`The side with the ${H} is down, so the ${H} is heavier.`],[`The ${L} is up, so the ${L} is lighter.`],[`The answer is the ${heavy?H:L}.`]]},[a,b]);
   }
   const three=some(m,THINGS,3),ns=distinct(m,3,2,9),sorted=[0,1,2].sort((i,j)=>ns[i]-ns[j]),join=(o:number[])=>o.map(i=>three[i]).join(', ');
   const [p,q,r]=sorted;
   return m.choose({ask:'Which list goes from the lightest to the heaviest?',answer:join(sorted),context:['The table shows how many cubes balance each thing.'],picture:table('How heavy',['Thing','Cubes'],three.map((t,i)=>[cap(t),row(ns[i],'■')])),
    clue:'More cubes means heavier.',start:'Count the cubes for each thing. Find the smallest number first.',
    steps:[['Count the cubes.',three.map((t,i)=>`${t}: ${ns[i]}`).join(', ')],['Put the numbers in order, smallest first.',sorted.map(i=>ns[i]).join(', ')],[`So the order is ${join(sorted)}.`]]},[join([r,q,p]),join([q,p,r]),join([p,r,q])]);
  }},
];
export default define(2,PATTERNS);
