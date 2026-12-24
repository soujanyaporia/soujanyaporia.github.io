import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragP2PictographPairTotal';
import {structuredResponseCorrect} from './batch6MiddleResponse';

type Pic={type:string;layout:string;scale:number;rows:{label:string;wholeSymbols:number;halfSymbol:boolean}[]};
const KNOWN_SKILLS=['P2.S.GRAPH.01','P2.S.MD.01','P2.S.AS.01','P2.S.AS.02','P2.S.MD.02'];

/** Solve from visible givens only: picture rows, key and the total in the prompt. */
function visiblePairs(q:ReturnType<typeof makeRagQuestion>){
 const pic=q.picture as unknown as Pic;
 const total=Number(/by (\d+) pupils/.exec(q.prompt)![1]);
 const keyFromText=Number(/stands for (\d+) pupils/.exec((q.context??[]).join(' '))![1]);
 expect(keyFromText).toBe(pic.scale);
 const pairs:string[][]=[];
 for(let i=0;i<pic.rows.length;i++)for(let j=i+1;j<pic.rows.length;j++)
  if((pic.rows[i].wholeSymbols+pic.rows[j].wholeSymbols)*pic.scale===total)pairs.push([pic.rows[i].label,pic.rows[j].label]);
 return {pic,total,pairs};
}

describe('p2 pictograph pair with target total',()=>{
 it('has valid metadata',()=>{
  expect(RAG_PATTERN.level).toBe(2);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p2-pictograph-pair-with-target-total');
  for(const id of RAG_PATTERN.skillIds)expect(KNOWN_SKILLS).toContain(id);
 });
 it('is deterministic',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
 });
 it('has exactly one visible pair and grades it, across seeds',()=>{
  const forms=new Set<string>();
  for(let seed=1;seed<=60;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),{pic,total,pairs}=visiblePairs(q);
   expect(pic.rows).toHaveLength(5);
   expect(new Set(pic.rows.map(r=>r.label)).size).toBe(5);
   for(const row of pic.rows){expect(row.wholeSymbols).toBeGreaterThanOrEqual(1);expect(row.wholeSymbols).toBeLessThanOrEqual(9);expect(row.halfSymbol).toBe(false);}
   expect([2,3,4,5]).toContain(pic.scale);
   expect(total%pic.scale).toBe(0);
   expect(pairs).toHaveLength(1);
   const [a,b]=pairs[0];
   if(q.choices){
    forms.add('choice');
    expect(q.choices).toHaveLength(4);
    expect(new Set(q.choices).size).toBe(4);
    const matching=q.choices.filter(c=>{const [x,y]=c.split(' and ');return (x===a&&y===b)||(x===b&&y===a);});
    expect(matching).toHaveLength(1);
    expect(q.answer).toBe(matching[0]);
    for(const c of q.choices){
     const [x,y]=c.split(' and '),sx=pic.rows.find(r=>r.label===x)!.wholeSymbols,sy=pic.rows.find(r=>r.label===y)!.wholeSymbols;
     if(c!==q.answer)expect((sx+sy)*pic.scale).not.toBe(total);
    }
   }else{
    forms.add('named-pair');
    const spec=q.structuredResponse!;
    expect(spec.kind).toBe('named-pair');
    expect(structuredResponseCorrect(spec,q.answer,JSON.stringify([a,b]))).toBe(true);
    expect(structuredResponseCorrect(spec,q.answer,JSON.stringify([b,a]))).toBe(true);
    const other=pic.rows.map(r=>r.label).find(l=>l!==a&&l!==b)!;
    expect(structuredResponseCorrect(spec,q.answer,JSON.stringify([a,other]))).toBe(false);
    expect(structuredResponseCorrect(spec,q.answer,JSON.stringify([a,a]))).toBe(false);
   }
   const eq=q.workedSteps![0].equation!;
   expect(eq).toBe(`${total} ÷ ${pic.scale} = ${total/pic.scale}`);
  }
  expect(forms.size).toBe(2);
 });
});
