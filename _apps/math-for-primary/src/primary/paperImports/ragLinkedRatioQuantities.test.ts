import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragLinkedRatioQuantities';

const nums=(text:string)=>(text.match(/\d+/g)||[]).map(Number);
const pair=(text:string)=>{const m=/(\d+) : (\d+)/.exec(text);if(!m)throw new Error(`No ratio in ${text}`);return [Number(m[1]),Number(m[2])];};

// Independent solvers: each reads only the visible context and prompt.
function solve(q:{context?:string[];prompt:string}):number{
 const ctx=q.context||[];
 if(q.prompt.includes('mass of Bag 2')){
  const total=nums(ctx[0])[0];
  const k1=Number(/Bag 1 is (\d+) times/.exec(ctx[1])![1]);
  const k2=Number(/Bag 2 is (\d+) times/.exec(ctx[2])![1]);
  const third=total/(1+k2+k1*k2);
  return k2*third;
 }
 if(q.prompt.includes('more')){
  const [a,b]=pair(ctx[0]);
  const m=Number(/have (\d+) times as many/.exec(ctx[1])![1]);
  const known=Number(/have (\d+) \w+ altogether/.exec(ctx[2])![1]);
  const cUnits=(a+b)/m;
  const unit=known/(a+cUnits);
  return (b-a)*unit;
 }
 if(q.prompt.includes('shared altogether')){
  const [a,b]=pair(ctx[1]);
  const [c,d]=pair(ctx[2]);
  const z=Number(/\$(\d+)/.exec(ctx[3])![1]);
  return z*b*(c+d)/(d*b-a*c);
 }
 if(q.prompt.includes('in the box altogether')){
  const [a,b]=pair(ctx[1]);
  const [c,d]=pair(ctx[2]);
  const green=nums(ctx[3])[0];
  return green*(b*d+b*c+a*c)/(b*d);
 }
 throw new Error(`Unrecognised question: ${q.prompt}`);
}

describe('linked ratio quantities',()=>{
 it('has valid metadata for a Primary 6 pattern',()=>{
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-linked-ratio-quantities');
  expect(RAG_PATTERN.skillIds).toContain('P6.S.RATIO.01');
 });

 it('solver sanity checks on hand-worked examples',()=>{
  // Chain: total 40 kg, Bag 1 = 2 x Bag 2, Bag 2 = 3 x Bag 3: units 1+3+6=10, unit 4, Bag 2 = 12.
  expect(solve({prompt:'What is the mass of Bag 2 in kg?',context:['40 kg of rice is packed into three bags.','Bag 1 is 2 times as heavy as Bag 2.','Bag 2 is 3 times as heavy as Bag 3.']})).toBe(12);
  // Linked shares: 3:2, 3:5, third person gets $8, total 128.
  expect(solve({prompt:'How much money is shared altogether?',context:['A, B and C share some money.',"A's share to B's share is 3 : 2.","B's share to the total of A's and C's shares is 3 : 5.",'C receives $8.']})).toBe(128);
  // Shared term: 1:2 and 3:4, 8 green -> blue 6, red 3, total 17? 8*(8+6+3)/8 = 17.
  expect(solve({prompt:'How many counters are in the box altogether?',context:['A box holds red, blue and green counters.','The ratio of red counters to blue counters is 1 : 2.','The ratio of blue counters to green counters is 3 : 4.','There are 8 green counters.']})).toBe(17);
  // Pair difference: 2:3, A+B = 5 x C... C=1 unit when m=5: A+C = 3 units = 12 -> unit 4, difference 4.
  expect(solve({prompt:'How many more stickers does B have than A?',context:['A and B have some stickers. "A\'s number to B\'s number is 2 : 3.',"Together, A and B have 5 times as many stickers as C.",'A and C have 12 stickers altogether.']})).toBe(4);
 });

 it('matches an independent solution from the visible givens across seeds',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<8;index++){
   const q=makeRagQuestion(seed,index);
   const expected=solve(q);
   expect(Number.isInteger(expected)).toBe(true);
   expect(expected).toBeGreaterThan(0);
   expect(Number(q.answer)).toBeCloseTo(expected,6);
  }
 });

 it('visible givens are whole numbers and answers are not simply copied from a given',()=>{
  for(let seed=1;seed<=40;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   for(const line of q.context||[])expect(line).not.toMatch(/\d\.\d/);
   const stated=(q.context||[]).flatMap(nums);
   expect(stated).not.toContain(Number(q.answer)+0.5);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.unit).toBeTruthy();
  }
 });

 it('uses all four variants, is deterministic and gives varied questions',()=>{
  const kinds=new Set<string>(),seen=new Set<string>();
  for(let seed=1;seed<=50;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),again=makeRagQuestion(seed,index);
   expect(again).toEqual(q);
   kinds.add(q.prompt.startsWith('What is the mass')?'chain':q.prompt.includes('more')?'pair':q.prompt.includes('shared altogether')?'link':'term');
   seen.add(JSON.stringify([q.prompt,q.context,q.answer]));
  }
  expect(kinds.size).toBe(4);
  expect(seen.size).toBeGreaterThan(120);
 });
});
