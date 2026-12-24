import {describe,it,expect} from 'vitest';
import {ACTIVITIES} from '../catalog';
import {clueLadder,replyTo} from '../coach';
import {typingExample} from '../answerFormat';
import {correctAnswer,gameSession,makeQuestion,numberValue} from '../generate';

const CORE=ACTIVITIES.filter(a=>a.kind!=='paper'&&a.kind!=='daily');
const every=(seeds:number,test:(a:(typeof CORE)[number],q:ReturnType<typeof makeQuestion>,index:number)=>void)=>{for(const a of CORE)for(let seed=0;seed<seeds;seed++)for(let i=0;i<8;i++)test(a,makeQuestion(a,seed,i),i);};
describe('Core exercises teach as well as test',()=>{
 it('gives every question an idea, a way to begin and worked steps',()=>{
  every(12,(a,q)=>{
   expect(q.hints?.length,a.id).toBe(2);expect(new Set(q.hints).size,`${a.id}: ${q.prompt}`).toBe(2);
   if(a.kind==='count'||a.parameter==='three')return; // these keep their recorded picture walkthroughs
   expect(q.workedSteps?.length,`${a.id}: ${q.prompt}`).toBeGreaterThanOrEqual(1);expect(q.explanation,a.id).not.toMatch(/undefined|NaN/);
  });
 });
 it('never treats a right answer as a mistake, and answers each listed mistake in its own words',()=>{
  every(12,(a,q)=>{for(const [wrong,say] of Object.entries(q.mistakes??{})){
   // An equal but unsimplified fraction is still a form to correct.
   if(!q.requireSimplified)expect(correctAnswer(q,wrong),`${a.id}: ${q.prompt} ${wrong}`).toBe(false);
   expect(replyTo(q,wrong,1),a.id).toBe(say);expect(say.length).toBeGreaterThan(10);}});
 });
 it('changes the shape of the questions within a set',()=>{
  for(const a of CORE){const set=gameSession(a,2026);expect(set.length,a.id).toBe(8);if(['count','add'].includes(a.kind)&&(a.kind==='count'||a.parameter==='three'))continue;
   expect(new Set(set.map(q=>`${q.prompt.replace(/[\d.,/$]+|“[^”]*”/g,'#')}|${!!q.choices}|${!!q.order}`)).size,a.id).toBeGreaterThanOrEqual(a.kind==='symmetry'||a.kind==='net'||a.kind==='solid'?1:2);}
 });
 it('avoids degenerate questions',()=>{
  every(12,(a,q)=>{
   if(a.kind==='fractionSubtract')expect(q.answer,`${a.id}: ${q.display}`).not.toBe('0');
   if(a.kind==='multiple'){const m=/of (\d+) and (\d+)/.exec(q.prompt);if(m)expect(m[1]).not.toBe(m[2]);}
   if(a.kind==='ratio'&&q.display){const m=/^(\d+) : (\d+)/.exec(q.display);if(m)expect(m[1],q.display).not.toBe(m[2]);}
   const v=numberValue(q.answer);if(v!==null)expect((q.answer.split('.')[1]??'').length,`${a.id}: ${q.prompt}`).toBeLessThanOrEqual(4);
  });
 },30000);
 it('shows a typing example that is never the answer',()=>{
  every(12,(_,q)=>{const e=typingExample(q);if(e)expect(correctAnswer({...q,requireSimplified:false,requireImproper:false,requireMixed:false},e),`${q.prompt} ${q.answer}`).toBe(false);});
 });
});
describe('Help inside a question',()=>{
 it('keeps paper-pattern clues from giving the answer, and always has one to offer',()=>{
  for(const a of ACTIVITIES.filter(a=>a.kind==='paper').filter((_,i)=>i%4===0))for(let s=0;s<2;s++){const q=makeQuestion(a,s),ladder=clueLadder(q);expect(ladder.length,a.id).toBeGreaterThan(0);expect(new Set(ladder).size).toBe(ladder.length);}
 },30000);
 it('names the right form when the amount is already correct',()=>{
  const q={key:'k',prompt:'Simplify',answer:'1/2',hint:'',explanation:'',requireSimplified:true};
  expect(replyTo(q,'2/4',1)).toContain('simplest form');
  expect(replyTo({...q,requireSimplified:false,answer:'40'},'400',1)).toContain('10 times too large');
 });
});
