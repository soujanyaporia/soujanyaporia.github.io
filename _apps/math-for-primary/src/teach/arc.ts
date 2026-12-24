import {tidyItem} from './clues';
import {rawGenerator} from './distinct';
import type {Gen,Lesson,RevealStep,Stage} from './model';
import {warmed} from './warm';
import {ownLesson} from './own';
import {grammar} from '../primary/core/grammar';

/**
 * The shape of a lesson.
 *
 * Every lesson moves through the same five chapters, and each screen has one job:
 *   Warm up      one question on the idea this lesson builds on
 *   See it       predict from the picture, then watch how it works (some lessons test the guess first)
 *   Do it        move the model yourself, then solve one together
 *   Your turn    with help first, then alone, ending with a story
 *   Show it      find a slip, explain the idea, then a short check
 *
 * The lesson builders produce a longer sequence. `reshape` joins the screens that asked a child to
 * look at the same picture twice, folds stories into independent practice, keeps one “what went
 * wrong?” question, and leaves the closing summary to the finish screen.
 */
export type Chapter='warm'|'see'|'do'|'turn'|'show';
export const CHAPTERS:{id:Chapter;label:string}[]=[{id:'warm',label:'Warm up'},{id:'see',label:'Find out'},{id:'do',label:'Together'},{id:'turn',label:'Climb'},{id:'show',label:'Show it'}];
export function chapterOf(stage:Stage):Chapter{
 if(stage.chapter)return stage.chapter;
 switch(stage.kind){
  case 'readiness':return 'warm';
  case 'hook':case 'notice':case 'explain':case 'discovery':return 'see';
  case 'play':return 'see';
  case 'explore':case 'worked':case 'connect':return 'do';
  case 'climb':return 'turn';
  case 'practice':return stage.challenge?'show':'turn';
  case 'apply':return 'turn';
  case 'reflect':case 'reason':case 'mastery':return 'show';
 }
}
const ORDER:Chapter[]=CHAPTERS.map(c=>c.id);
type Of<K extends Stage['kind']>=Extract<Stage,{kind:K}>;

const TITLES:Record<string,string>={
 'A new example, together':'Solve one together','Let’s solve our question together':'Solve it together','Worked example':'Solve one together',
 'Build your confidence':'Try it with help','Try it with help':'Try it with help','Try another example':'Now on your own','Try it on your own':'Now on your own',
 'Explain and check':'What went wrong?','Maths detective':'What went wrong?','Check what I know':'Show what you know','Teach it back':'Teach it back','The idea this lesson builds on':'Something you know','A building block we already know':'Something you know','Warm up your maths brain':'Something you know',
};
const retitle=(s:Stage):Stage=>TITLES[s.title]?{...s,title:TITLES[s.title]} as Stage:s;

/** Look first, then say what you think. A wrong guess points back to the picture instead of giving the answer. */
function predict(hook:Of<'hook'>|undefined,notice:Of<'notice'>):Stage{
 const look=notice.flow?.transition,same=new Set(notice.options.map(o=>o.reply)).size===1;
 const options=same?notice.options.map(o=>o.correct?{...o,reply:`Yes. ${o.reply}`}:{...o,reply:look&&look!==notice.text?`Look again. ${look}`:'Look at the picture once more. Does that fit what you see?'}):notice.options;
 return {...notice,title:notice.text,text:hook?.text??'',tool:hook?.tool??notice.tool,options};
}
/** Practice alone: the picture questions first, then the stories. */
function alone(practice:Of<'practice'>,apply:Of<'apply'>|undefined):Of<'practice'>{
 const own=Math.min(practice.count,apply?2:3),stories=apply?.count??0;if(!apply)return {...practice,count:own};
 const solo=rawGenerator(practice.gen),story=rawGenerator(apply.gen);
 // Redraws arrive as index + 1000k (see distinct.ts), so the position decides the kind of question.
 const gen:Gen=(seed,index)=>{const at=index%1000,step=index-at;return at<own?solo(seed,index):story(seed+7,at-own+step);};
 return {...practice,count:own+stories,stories,gen};
}
const SKIP=new Set(['key','kind','facet','rep','chapter','mode','visual','picture']);
const polish=<T,>(x:T):T=>{
 if(typeof x==='string')return grammar(x) as T;
 if(Array.isArray(x))return x.map(polish) as T;
 if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,k==='wrong'&&v&&typeof v==='object'?Object.fromEntries(Object.entries(v as Record<string,string>).map(([a,b])=>[grammar(a),grammar(b)])):SKIP.has(k)?v:polish(v)])) as T;
 return x;
};
/** The words of a walkthrough are recorded, so only what stands around them is polished. */
const seen=<T extends RevealStep>(f:T):T=>({...polish({...f,text:'',narration:undefined}),text:f.text,...(f.narration?{narration:f.narration}:{})});
/** “Why does this work?” comes once, on the last picture it explains, not on every picture. */
const reasonOnce=<T extends RevealStep>(frames:T[]):T[]=>frames.map((f,i)=>f.because&&frames.slice(i+1).some(g=>g.because===f.because)?{...f,because:undefined}:f);
export function reshape(lesson:Lesson):Lesson{
 const own=ownLesson(lesson.id);
 const find=<K extends Stage['kind']>(k:K)=>lesson.stages.find((s):s is Of<K>=>s.kind===k);
 const notice=find('notice'),hook=find('hook'),apply=find('apply'),guided=lesson.stages.some(s=>s.kind==='practice'&&s.mode==='guided'&&!s.challenge);
 const solo=lesson.stages.filter((s):s is Of<'practice'>=>s.kind==='practice'&&s.mode==='independent'&&!s.challenge),lastSolo=solo.at(-1);
 // A picture that only introduces the next prediction joins it. A notice that follows a task stays where it is.
 const joins=!!hook&&!!notice&&lesson.stages.indexOf(notice)===lesson.stages.indexOf(hook)+1;
 // Where a lesson lets children test their prediction before the explanation, keep that order.
 const explain=lesson.stages.findIndex(s=>s.kind==='explain');
 const stages=lesson.stages.map((s,i):Stage=>s.kind==='explore'&&i<explain?{...s,chapter:'see'}:s).flatMap((s):Stage[]=>{
  if(s.kind==='hook')return joins?[]:[s];
  if(s.kind==='notice'){const p=predict(joins?hook:undefined,s);return [joins||p.kind!=='notice'?p:{...p,title:s.title,text:s.text}];}
  if(s===lastSolo&&guided)return [alone(s,apply)];
  if(s.kind==='apply')return lastSolo&&guided?[]:[s];
  if(s.kind==='reason'&&!own?.trap)return [{...s,items:s.items.slice(0,1)}];
  if(s.kind==='discovery')return [];
  if(s.kind==='readiness')return [warmed(lesson.id,s)];
  // Hand-designed lessons: teach, trip over the likely mistake, then explain, all on the lesson's own outcome.
  if(s.kind==='worked'&&own?.together)return [{...s,title:'Solve one together',problem:own.together.problem,tool:own.together.tool??own.together.steps[0].tool,steps:own.together.steps}];
  if(s.kind==='reflect'&&own?.explain)return [{...s,text:own.explain.ask,tool:own.explain.tool??s.tool,explanation:own.explain.say.length>2||!own.predict?own.explain.say:[...own.explain.say,own.predict.why]}];
  if(s.kind==='reason'&&own?.trap){const t=own.trap,choices=[t.right,...t.wrong.map(w=>w[0])],turn=lesson.id.length%choices.length;
   return [{...s,items:[{key:`trap-${lesson.id}`,prompt:t.story,answer:t.right,choices:[...choices.slice(turn),...choices.slice(0,turn)],facet:'reasoning',hints:[t.clue],steps:[t.clue,t.fix],check:t.fix,wrong:Object.fromEntries(t.wrong),another:[{title:'Go back to the idea',steps:own.explain?.say??[t.fix]}],...(t.tool?{tool:t.tool,requiresModel:true}:{})}]}];}
  if(s.kind==='explain')return [{...s,...(s.frames?{frames:reasonOnce(s.frames)}:{}),...(s.alternatives?{alternatives:s.alternatives.map(a=>({...a,frames:reasonOnce(a.frames)}))}:{})}];
  return [s];
 }).map(retitle);
 // Keep the builders' order inside a chapter; the chapters themselves always run in the same order.
 const ordered=ORDER.flatMap(ch=>stages.filter(s=>chapterOf(s)===ch));
 const show=ordered.filter(s=>chapterOf(s)==='show'),rank=(s:Stage)=>s.kind==='reason'?0:s.kind==='reflect'?1:s.kind==='mastery'?2:3;
 const clear=(gen:Gen):Gen=>{const raw=rawGenerator(gen);return (seed,index)=>polish(tidyItem(raw(seed,index)));};
 const tidied=(s:Stage):Stage=>{switch(s.kind){case 'readiness':case 'reason':return polish({...s,items:s.items.map(tidyItem)});case 'practice':return s.challenge?s:{...s,gen:clear(s.gen)};case 'apply':return {...s,gen:clear(s.gen)};case 'mastery':return {...s,gens:s.gens.map(g=>({...g,gen:clear(g.gen)}))};case 'explain':return {...s,...(s.frames?{frames:s.frames.map(seen)}:{}),...(s.alternatives?{alternatives:s.alternatives.map(a=>({...a,frames:a.frames.map(seen)}))}:{})};case 'worked':case 'reflect':case 'notice':case 'connect':return polish(s);default:return s;}};
 return {...lesson,...(own?.outcome?{outcome:own.outcome,canDo:[own.outcome,...lesson.canDo.slice(1)]}:{}),...(lesson.mission?{mission:polish({...lesson.mission,...(own?.together?{question:own.together.problem}:{})})}:{}),revision:`${lesson.revision??''}+arc-2026-12`,stages:[...ordered.filter(s=>chapterOf(s)!=='show'),...show.sort((a,b)=>rank(a)-rank(b))].map(s=>tidied({...s,chapter:chapterOf(s)}))};
}
