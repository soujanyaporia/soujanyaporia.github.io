import {describe,expect,it} from 'vitest';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import {correctAnswer,type Question} from '../generate';
import {RAG_PATTERN,makeRagQuestion} from './ragCompassIntersection';

const VEC=(name:string)=>({dx:name.includes('east')?1:name.includes('west')?-1:0,dy:name.includes('south')?1:name.includes('north')?-1:0});
interface Clue{kind:string;dx:number;dy:number;from:[number,number]}

function readGivens(q:Question){
 const picture=q.picture as unknown as {label:string;marks:{kind:string;text?:string}[]};
 const size=/with (\d+) columns and (\d+) rows/.exec(picture.label);
 expect(size).not.toBeNull();
 const W=Number(size![1]),H=Number(size![2]),points=new Map<string,[number,number]>();
 for(const m of picture.label.matchAll(/\b([XYZ]): column (\d+), row (\d+)\./g))points.set(m[1],[Number(m[2]),Number(m[3])]);
 const text=[...(q.context??[]),q.prompt].join(' ');
 const clues:Clue[]=[...text.matchAll(/(straight|diagonally) (north-east|north-west|south-east|south-west|north|south|east|west) of point ([XYZ])/g)].map(m=>({kind:m[1],...VEC(m[2]),from:points.get(m[3])!}));
 return {W,H,points,clues,picture};
}

function candidates(g:ReturnType<typeof readGivens>):[number,number][]{
 const found:[number,number][]=[];
 for(let c=1;c<=g.W;c++)for(let r=1;r<=g.H;r++){
  const ok=g.clues.every(cl=>{for(let k=1;k<=10;k++)if(cl.from[0]+k*cl.dx===c&&cl.from[1]+k*cl.dy===r)return true;return false;});
  if(ok)found.push([c,r]);
 }
 return found;
}

const compassName=(dc:number,dr:number)=>{
 if(!(dc===0||dr===0||Math.abs(dc)===Math.abs(dr))||(dc===0&&dr===0))return null;
 const v=Math.sign(dr)<0?'north':Math.sign(dr)>0?'south':'',h=Math.sign(dc)>0?'east':Math.sign(dc)<0?'west':'';
 return [v,h].filter(Boolean).join('-');
};

describe('compass intersection generator',()=>{
 it('has valid metadata',()=>{
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-location-from-intersecting-compass-constraints');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('solves every visible puzzle independently and matches the stored answer',()=>{
  const variants=new Set<string>(),sizes=new Set<string>();
  for(let seed=1;seed<=60;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),g=readGivens(q);
   sizes.add(`${g.W}x${g.H}`);
   expect(g.clues).toHaveLength(2);
   for(const cl of g.clues)expect(cl.kind==='diagonally').toBe(cl.dx!==0&&cl.dy!==0);
   for(const [c,r] of g.points.values()){expect(c).toBeGreaterThanOrEqual(1);expect(c).toBeLessThanOrEqual(g.W);expect(r).toBeGreaterThanOrEqual(1);expect(r).toBeLessThanOrEqual(g.H);}
   const squares=candidates(g);
   expect(squares).toHaveLength(1);
   const [col,row]=squares[0];
   expect(g.picture.marks.filter(m=>m.kind==='line').length).toBeGreaterThanOrEqual(g.W+g.H+2);
   expect(g.picture.marks.filter(m=>m.kind==='text'&&/^[XYZ]$/.test(m.text??'')).length).toBe(g.points.size);
   if(q.structuredResponse){
    variants.add('locate');
    expect(g.points.has('Z')).toBe(false);
    expect(q.structuredResponse.kind).toBe('number-pair');
    expect(correctAnswer(q,JSON.stringify([String(col),String(row)]))).toBe(true);
    expect(correctAnswer(q,JSON.stringify([String(col%g.W+1),String(row)]))).toBe(false);
    expect(correctAnswer(q,JSON.stringify([String(row),String(col)]))).toBe(col===row);
   }else{
    variants.add('direction');
    expect(q.prompt).toContain('point Z');
    const z=g.points.get('Z')!,expected=compassName(z[0]-col,z[1]-row);
    expect(expected).not.toBeNull();
    expect(q.answer.toLowerCase()).toBe(expected);
    expect(q.choices).toContain(q.answer);
    expect(new Set(q.choices).size).toBe(4);
    expect(correctAnswer(q,expected!)).toBe(true);
    const wrong=q.choices!.find(c=>c!==q.answer)!;
    expect(correctAnswer(q,wrong)).toBe(false);
   }
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(q.hint.length).toBeGreaterThan(10);
  }
  expect([...variants].sort()).toEqual(['direction','locate']);
  expect(sizes.size).toBeGreaterThan(1);
 });

 it('is deterministic and varies across seeds',()=>{
  expect(JSON.stringify(makeRagQuestion(7,2))).toBe(JSON.stringify(makeRagQuestion(7,2)));
  const prompts=new Set<string>();
  for(let seed=1;seed<=40;seed++){const q=makeRagQuestion(seed,0);prompts.add(JSON.stringify([q.context,q.prompt,(q.picture as unknown as {label:string}).label]));}
  expect(prompts.size).toBeGreaterThan(25);
 });

 it('contains no copied source wording',()=>{
  const text=JSON.stringify(RAG_PATTERN)+JSON.stringify(makeRagQuestion(3,1));
  expect(text).not.toMatch(/sgexam|Elenor|Claire|swimming complex/i);
 });
});
