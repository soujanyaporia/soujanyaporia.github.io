import {describe,expect,it} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ACTIVITIES,activityById} from '../primary/catalog';
import {correctAnswer,makeQuestion} from '../primary/generate';
import {modelOf,statements,equationsIn,numbersIn,type Model} from './maths';
import {MovingModel,describe as say} from './Models';
import {buildDemo,posterScene,usedNumbers} from './scenes';
import {fixedExamples,method,similarQuestion} from './similar';

const kind=(eq:string)=>{const m=modelOf(eq);return m.k==='terms'||m.k==='area'?`${m.k}:${m.look}`:m.k;};
describe('reading an equation',()=>{
 it.each([['$96 ÷ 4 = $24','share'],['50 + 77 = 127','terms:bar'],['180° − 90° − 41° = 49°','terms:angle'],['6 × 6 = 36 cm²','area:grid'],['23 × 20 = 460','area:split'],['1/2 × 12 × 3 = 18 cm²','area:half'],['17 ÷ 5 = 3 remainder 2','measure'],['25% × 140 = 35','percent'],['806 ÷ 310 × 100 = 260','percent'],['16/24 = 2/3','same'],['1/5 < 1/2 < 3/4','order'],['526 ≈ 530','round'],['0.3 : 0.45 = 2 : 3','ratio'],['1:20 pm + 35 minutes = 1:55 pm','time'],['5 × 4 × 3 = 60 cm³','solid'],['3/8 × 24 = 9','share'],['1 unit = 42 ÷ 2 = 21','share'],['450 = 400 + 50','terms:bar']])('%s is drawn as %s',(eq,k)=>expect(kind(eq)).toBe(k));
 it('draws nothing when the arithmetic is not true or not arithmetic',()=>{for(const eq of ['50 + 77 = 128','96 ÷ 4 = 25','5x + 3 = 28','Box 4: 4','45 minutes','16/24 = 3/4','3 > 5','526 ≈ 600','1:20 pm + 30 minutes = 1:55 pm'])expect(modelOf(eq).k,eq).toBe('words');});
 it('keeps separate statements apart and finds an equation in a sentence',()=>{expect(statements('5 + 3 = 8 units; 513 − 25 = 488')).toEqual(['5 + 3 = 8 units','513 − 25 = 488']);expect(statements('5, 10, 15, 20')).toHaveLength(1);expect(equationsIn('One unit: 33 ÷ 3 = 11 counters.')[0]).toContain('33 ÷ 3 = 11');expect(equationsIn('Total = 3 + 6 = 9 units = 9 × 8 = $72.')).toEqual(['3 + 6 = 9 units','9 × 8 = $72']);expect(equationsIn('The ratio of A to B is 5:3.')).toEqual(['5 : 3']);expect(equationsIn('It starts at 9:40.')).toEqual([]);expect(numbersIn('Mei has 3 3/4 m and 1,250 g').map(n=>n.v)).toEqual([3.75,1250]);});
});
/** The arithmetic behind a picture, worked out again from the picture alone. */
function holds(m:Model):boolean{
 const near=(a:number,b:number)=>Math.abs(a-b)<=1e-6*Math.max(1,Math.abs(a),Math.abs(b));
 switch(m.k){
  case 'terms':return near(m.terms.reduce((a,t)=>a+(t.take?-t.v:t.v),0),m.total.v);
  case 'groups':return near(m.n*m.each.v,m.total.v)&&m.n>=1;
  case 'share':return near(m.total.v/m.n*m.take,m.part.v)&&Number.isInteger(m.n);
  case 'measure':return near(m.count*m.size.v+m.rest,m.total.v);
  case 'area':return near(m.a.v*m.b.v/(m.look==='half'?2:1),m.total.v);
  case 'solid':return near(m.a.v*m.b.v*m.c.v,m.total.v);
  case 'same':return near(m.a.v,m.b.v);
  case 'round':return m.lo<=m.v.v&&m.v.v<=m.hi&&Math.abs(m.v.v-m.to)<=(m.hi-m.lo)/2+1e-9;
  default:return true;
 }
}
const all=ACTIVITIES.filter(a=>a.kind!=='daily'&&a.parameter!=='mixed');
describe('every question has a demonstration',()=>{
 // Four slices, so that one slow slice is easy to find.
 for(let slice=0;slice<4;slice++)it(`slice ${slice+1}`,()=>{
  const bad:string[]=[];
  all.forEach((a,i)=>{if(i%4!==slice)return;const q=makeQuestion(a,4100+i,i%5),d=buildDemo(q);
   if(d.scenes.length<2||d.scenes.at(-1)!.kind!=='answer'||!d.answer)bad.push(`${a.id}: too short`);
   for(const [n,s] of d.scenes.entries()){if(!s.say.trim())bad.push(`${a.id}: nothing to say at ${n}`);if(!holds(s.model))bad.push(`${a.id}: false picture for ${s.eq}`);if(usedNumbers(s).some(Number.isNaN))bad.push(`${a.id}: number`);
    if(s.model.k!=='words')for(const p of [0,1,2] as const){const html=renderToStaticMarkup(createElement(MovingModel,{m:s.model,phase:p}));if(!html||/NaN|Infinity|undefined/.test(html+say(s.model)))bad.push(`${a.id}: broken picture for ${s.eq}`);}}
   if(posterScene(d)>=d.scenes.length)bad.push(`${a.id}: poster`);
  });
  expect(bad.slice(0,12)).toEqual([]);
 });
});
describe('a question like this one',()=>{
 it('is solved in the same way, and is the fixed voiced example nearly every time',()=>{
  let asked=0,fixed=0,same=0;const told:string[]=[];
  all.forEach((a,i)=>{if(i%12)return;const ex=fixedExamples(a);expect(ex.length,a.id).toBeLessThanOrEqual(3);expect(new Set(ex.map(e=>e.method)).size,a.id).toBe(ex.length);
   for(let k=0;k<3;k++){const q=makeQuestion(a,300+i*7+k,k),o=similarQuestion(q,a.id);if(!o)continue;asked++;if(ex.some(e=>e.question===o))fixed++;if(method(o)===method(q))same++;if(o.answer===q.answer&&/\d/.test(q.answer))told.push(a.id);}});
  expect(told).toEqual([]);expect(same/asked).toBeGreaterThan(.97);expect(fixed/asked).toBeGreaterThan(.85);
 });
 it('makes a new one when the fixed one was already watched',()=>{const a=all.find(x=>x.kind==='paper')!,q=makeQuestion(a,9,0),first=similarQuestion(q,a.id),again=similarQuestion(q,a.id,true);expect(first).toBe(similarQuestion(q,a.id));expect(fixedExamples(a).some(e=>e.question===again)).toBe(false);});
 it('is of the same kind, solvable, and never the same question or answer',()=>{
  let none=0,seen=0;
  all.forEach((a,i)=>{if(i%25)return;seen++;const q=makeQuestion(a,77+i,2),o=similarQuestion(q,a.id);if(!o){none++;return;}if(/\d/.test(q.answer))expect(o.answer,a.id).not.toBe(q.answer);expect(correctAnswer(o,o.answer),a.id).toBe(true);expect(o.prompt+JSON.stringify([o.context,o.display,o.picture,o.choices])).not.toBe(q.prompt+JSON.stringify([q.context,q.display,q.picture,q.choices]));});
  expect(none/seen).toBeLessThan(.08);
 });
 it('returns nothing for an unknown activity',()=>{const q=makeQuestion(activityById(all[0].id)!,1,0);expect(similarQuestion({...q,sourceActivityId:'not-there'})).toBeNull();});
});
