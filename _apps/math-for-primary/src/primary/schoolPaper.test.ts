import {describe,expect,it} from 'vitest';
import {correctAnswer} from './generate';
import {createPaperAttempt,paperMarks,restorePaperAttempt} from './paperAttempt';
import {generatePracticePaper,parsePracticePaperCode,serializePaperResume,restorePaperResume} from './practicePaper';
import {lessonsToRevisit} from './PracticePapers';
import {questionCount,schoolFormats,totalMarks} from './schoolPaper';

const ALL=[1,2,3,4,5,6].flatMap(level=>schoolFormats(level,'standard').map(f=>({level,f})));
const make=(level:number,topic:string,seed:number)=>generatePracticePaper({level,track:'standard',count:0,topic,seed});
describe('Papers laid out like school papers',()=>{
 it('keeps the marks schools use',()=>{
  const marks=(level:number)=>schoolFormats(level,'standard').filter(f=>!f.id.endsWith('HALF')).map(totalMarks);
  expect([1,2,3,4,5,6].map(marks)).toEqual([[30],[36],[80],[100],[50,50],[50,50]]);expect(schoolFormats(6,'foundation')).toEqual([]);
 });
 it('fills every section with different kinds of question, each with one right answer',()=>{
  for(const {level,f} of ALL)for(let seed=0;seed<6;seed++){
   const p=make(level,f.id,seed),name=`P${level} ${f.id} ${seed}`;
   expect(p.items.length,name).toBe(questionCount(f));expect(p.items.reduce((s,i)=>s+i.marks!,0),name).toBe(totalMarks(f));expect(p.diversity.repeatedStructures,name).toBe(0);
   expect(p.sections!.reduce((s,x)=>s+x.count,0),name).toBe(p.items.length);
   for(const s of p.sections!.filter(s=>s.title.includes('Multiple choice')))for(const {question:q} of p.items.slice(s.start,s.start+s.count)){
    expect(q.choices?.length,`${name} ${q.prompt}`).toBeGreaterThanOrEqual(2);expect(q.choices!.filter(c=>correctAnswer(q,c)),`${name} ${q.prompt}`).toHaveLength(1);expect(new Set(q.choices).size).toBe(q.choices!.length);
   }
  }
 },30000);
 it('reopens from its code and from saved answers, and adds up marks',()=>{
  const p=make(6,'PAPERTWO',44),request=parsePracticePaperCode(p.code)!;expect(request).toEqual(p.request);expect(generatePracticePaper(request)).toEqual(p);
  const saved=createPaperAttempt(p);saved.answers[0]=p.items[0].question.answer;saved.answers[14]=p.items[14].question.answer;
  expect(restorePaperAttempt(JSON.stringify(saved))?.saved.answers).toEqual(saved.answers);expect(paperMarks(p,saved.answers)).toMatchObject({earned:p.items[0].marks!+p.items[14].marks!,total:50,correct:2});
  expect(restorePaperResume(serializePaperResume(p,p.items.map(()=>null),3))?.cursor).toBe(3);
 });
 it('sends missed questions to lessons that teach them',()=>{
  for(let level=1;level<=6;level++){const p=make(level,schoolFormats(level,'standard')[0].id,9),lessons=lessonsToRevisit(p,p.items.map(()=>false),99),covered=new Set(lessons.flatMap(l=>l.numbers));
   expect(covered.size/p.items.length,`P${level}`).toBeGreaterThan(.95);expect(lessonsToRevisit(p,p.items.map(()=>true))).toEqual([]);}
 });
 it('refuses a format the level does not have',()=>{expect(()=>make(3,'PAPERONE',1)).toThrow(RangeError);expect(parsePracticePaperCode('SGM15-P3S-0-PAPERONE-1-1')).toBeNull();});
});
