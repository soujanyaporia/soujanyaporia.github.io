import {Rng,hashString} from '../../engine/random';
import type {Proof,Question} from '../generate';

export const RAG_PATTERN={
 id:'p6-ratio-change-unchanged-reference',
 level:6,
 title:'Ratio changes with an unchanged reference',
 objective:'Use a quantity that does not change to line up a starting ratio with a final ratio, then find an increase, a starting total or the unchanged amount.',
 skillIds:['P6.S.RATIO.01','P6.S.RATIO.02','P6.S.RATIO.04'],
 canonicalPatternId:'p6-ratio-change-with-unchanged-reference',
};

type Kind='increment'|'target-multiple'|'initial-total'|'unchanged-after-decrease';
const KINDS:Kind[]=['increment','target-multiple','initial-total','unchanged-after-decrease'];
type Step=[text:string,equation?:string];
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const lcm=(a:number,b:number)=>a/gcd(a,b)*b;
const op=(o:'+'|'-'|'*'|'/',a:Proof,b:Proof):Proof=>({op:o,a,b});

interface Align{a:number;b:number;c:number;d:number;L:number}
/** Ratios a:b then c:d where the second term stands for the unchanged quantity. */
function alignments(direction:1|-1):Align[]{
 const out:Align[]=[];
 for(let a=2;a<=9;a++)for(let b=2;b<=9;b++){
  if(gcd(a,b)!==1)continue;
  for(let c=2;c<=9;c++)for(let d=2;d<=9;d++){
   if(gcd(c,d)!==1||b===d||direction*(c*b-a*d)<=0)continue;
   const L=lcm(b,d);
   if(L>40||a*L/b+L>60)continue;
   out.push({a,b,c,d,L});
  }
 }
 return out;
}
const GROWTH=alignments(1),SHRINK=alignments(-1);

interface Share{p:number;q:number;r:number;m:number;t0:number}
/** Child 1 : others = 1 : p. Child 2 : others = q : r. All values whole at the smallest total t0. */
function shares():Share[]{
 const out:Share[]=[];
 for(let p=2;p<=8;p++)for(let q=2;q<=8;q++)for(let r=2;r<=9;r++){
  if(gcd(q,r)!==1)continue;
  const t0=lcm(1+p,q+r);
  if(t0>240)continue;
  const first=t0/(1+p),second=q*t0/(q+r);
  if(t0-first-second<2)continue;
  for(const m of [2,3])if(m*second>first)out.push({p,q,r,m,t0});
 }
 return out;
}
const SHARES=shares();

const PAIRS:[string,string][]=[['apples','pears'],['red beads','blue beads'],['pens','pencils'],['stamps','coins'],['mangoes','oranges'],['storybooks','comics']];
const BUYERS=['Mr Tan','Mrs Lim','Aisha','Daniel','Mei','Ravi'];
const CHILDREN=['Mia','Ken','Lena','Omar','Priya','Ben','Zara','Raj'];
const THINGS=['stickers','cards','marbles','stamps'];

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const kind=KINDS[(((Math.floor(seed)+index)%4)+4)%4];
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const build=(prompt:string,context:string[],answer:number,unit:string,hint:string,steps:Step[],proof:Proof):Question=>({
  key,prompt,context,answer:String(answer),unit,hint,
  explanation:steps.map(([text,equation])=>equation?`${text} ${equation}.`:text).join(' '),
  workedSteps:steps.map(([text,equation])=>({text,equation})),proof,
 });

 if(kind==='target-multiple'){
  const {p,q,r:rest,m,t0}=r.pick(SHARES);
  const scale=r.int(2,Math.max(2,Math.min(9,Math.floor(600/t0))));
  const total=t0*scale,first=total/(1+p),second=q*total/(q+rest),answer=m*second-first;
  const kids=r.shuffle(CHILDREN).slice(0,4),item=r.pick(THINGS),times=m===2?'twice':'three times';
  return build(
   `How many more ${item} must ${kids[0]} get so that ${kids[0]} has ${times} as many ${item} as ${kids[1]}?`,
   [
    `${kids[0]}, ${kids[1]}, ${kids[2]} and ${kids[3]} each have some ${item}.`,
    `The ratio of ${kids[0]}’s ${item} to the total number of ${item} the other three children have is 1 : ${p}.`,
    `The ratio of ${kids[1]}’s ${item} to the total number of ${item} the other three children have is ${q} : ${rest}.`,
    `${kids[0]} has ${first} ${item} at first. Only ${kids[0]} gets more ${item}; nobody else’s number changes.`,
   ],
   answer,item,
   `Use the same total for both ratios. ${kids[1]}’s ${item} do not change.`,
   [
    [`${kids[0]} is 1 part out of ${1+p} parts of the total, so find the total.`,`${first} × ${1+p} = ${total}`],
    [`${kids[1]} is ${q} parts out of ${q+rest} parts of the same total.`,`${total} ÷ ${q+rest} × ${q} = ${second}`],
    [`Find ${times} ${kids[1]}’s ${item}, then subtract what ${kids[0]} already has.`,`${m} × ${second} − ${first} = ${answer}`],
   ],
   op('-',op('*',m,op('*',op('/',op('*',first,1+p),q+rest),q)),first),
  );
 }

 const [i1,i2]=r.pick(PAIRS),{a,b,c,d,L}=r.pick(kind==='unchanged-after-decrease'?SHRINK:GROWTH),k=r.int(2,9);
 const ua=a*L/b,uc=c*L/d,s=L*k,first0=ua*k,first1=uc*k;
 const align:Step=[`Make the unchanged ${i2} the same number of parts in both ratios.`,`${a} : ${b} = ${ua} : ${L} and ${c} : ${d} = ${uc} : ${L}`];

 if(kind==='increment'){
  const total=first0+s,answer=first1-first0,buyer=r.pick(BUYERS);
  return build(
   `How many ${i1} did ${buyer} buy?`,
   [
    `${buyer} had ${total} ${i1} and ${i2} in all at first.`,
    `At first, the ratio of ${i1} to ${i2} was ${a} : ${b}.`,
    `${buyer} then bought some more ${i1}, but the number of ${i2} stayed the same. The ratio of ${i1} to ${i2} then became ${c} : ${d}.`,
   ],
   answer,i1,
   `The number of ${i2} does not change, so make it the same number of parts in both ratios.`,
   [
    align,
    ['Use the starting total to find how much one part is worth.',`${total} ÷ (${ua} + ${L}) = ${k}`],
    [`Find how many more parts of ${i1} there are now, then multiply by one part.`,`(${uc} − ${ua}) × ${k} = ${answer}`],
   ],
   op('*',op('-',uc,ua),op('/',total,ua+L)),
  );
 }
 if(kind==='initial-total'){
  const extra=first1-first0,total=first0+s,buyer=r.pick(BUYERS);
  return build(
   `How many ${i1} and ${i2} did ${buyer} have altogether at first?`,
   [
    `${buyer} had some ${i1} and ${i2}. At first, the ratio of ${i1} to ${i2} was ${a} : ${b}.`,
    `${buyer} then bought ${extra} more ${i1}. The number of ${i2} stayed the same, and the ratio of ${i1} to ${i2} became ${c} : ${d}.`,
   ],
   total,'items',
   `The extra ${i1} are the difference in parts between the two ratios, once ${i2} has the same number of parts in both.`,
   [
    align,
    ['The extra items are the change in parts, so find one part.',`${extra} ÷ (${uc} − ${ua}) = ${k}`],
    ['Find the starting total in parts, then multiply by one part.',`(${ua} + ${L}) × ${k} = ${total}`],
   ],
   op('*',ua+L,op('/',extra,uc-ua)),
  );
 }
 const sold=first0-first1;
 return build(
  `How many ${i2} did the shop have?`,
  [
   `A shop had some ${i1} and ${i2}. At first, the ratio of ${i1} to ${i2} was ${a} : ${b}.`,
   `The shop sold ${sold} ${i1}. No ${i2} were sold, and the ratio of ${i1} to ${i2} became ${c} : ${d}.`,
  ],
  s,i2,
  `The number of ${i2} does not change, so make it the same number of parts in both ratios.`,
  [
   align,
   [`The ${sold} ${i1} sold are the drop in parts, so find one part.`,`${sold} ÷ (${ua} − ${uc}) = ${k}`],
   [`The ${i2} are ${L} parts.`,`${L} × ${k} = ${s}`],
  ],
  op('*',L,op('/',sold,ua-uc)),
 );
}
