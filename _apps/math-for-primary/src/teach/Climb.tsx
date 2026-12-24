import {useMemo,useState} from 'react';
import type {Question} from '../primary/generate';
import {useFeedbackSound} from '../ui/Adventure';
import {ToolView} from './tools/Tools';
import type {Gen,Item,Lesson,Stage} from './model';
import type {ClimbState,ItemRecord} from './progress';
import {paperLadder} from './lessonApplicationSelection';
import {PaperTry} from './LessonApplicationCard';
import {ItemCard} from './LessonPlayer';

/** Two right in a row, first try and without help, moves up a level. Two misses at a level move down one. */
export const UP=2,DOWN=2,MOST=14;
export const freshClimb=():ClimbState=>({level:0,run:0,miss:0,n:0,top:0,seen:[],over:false});
export function climbNext(s:ClimbState,result:'first'|'helped'|'shown',levels:number,prompt:string):ClimbState{
 const n=s.n+1,seen=[...s.seen,prompt].slice(-20);let {level,run,miss}=s;
 if(result==='first'){run++;miss=0;if(run>=UP){level++;run=0;}}else{run=0;if(result==='shown'){miss++;if(miss>=DOWN){level=Math.max(0,level-1);miss=0;}}}
 return {level:Math.min(level,levels),run,miss,n,top:Math.max(s.top,level),seen,over:level>=levels||n>=MOST};
}
interface Level {name:string;line:string;gen?:Gen;guided?:boolean;papers?:Question[]}
/** Easy to hard: with a picture, alone, then as school papers ask it, then the longest ones. */
export function climbLevels(lesson:Lesson,seed:number):Level[]{
 const practice=lesson.stages.filter((s):s is Extract<Stage,{kind:'practice'}>=>s.kind==='practice'),guided=practice.find(s=>s.mode==='guided'&&!s.challenge),solo=practice.find(s=>s.mode==='independent'&&!s.challenge),hard=practice.find(s=>s.challenge),papers=paperLadder(lesson,seed),half=Math.ceil(papers.length/2);
 return [guided&&{name:'Easy start',line:'The picture is there to help.',gen:guided.gen,guided:true},solo&&{name:'On your own',line:'You know how. Trust yourself.',gen:solo.gen},
  papers.length>=2?{name:'School questions',line:'This is how schools ask it.',papers:papers.slice(0,half)}:undefined,papers.length>=4?{name:'The top',line:'The hardest ones. Take your time.',papers:papers.slice(half)}:hard?{name:'The top',line:'More than one step. Take your time.',gen:hard.gen}:undefined].filter(Boolean) as Level[];
}
export function Climb({lesson,seed,index,state,onState,onRecord,done,onDone,reminder}:{lesson:Lesson;seed:number;index:number;state?:ClimbState;onState:(s:ClimbState)=>void;onRecord:(item:Item,r:ItemRecord)=>void;done:boolean;onDone:()=>void;reminder?:{text:string;tool?:Parameters<typeof ToolView>[0]['tool']}}){
 const feedbackSound=useFeedbackSound(),levels=useMemo(()=>climbLevels(lesson,seed+index),[lesson,seed,index]),s=state??freshClimb(),[result,setResult]=useState<'first'|'helped'|'shown'|null>(null),[dropped,setDropped]=useState(false),at=Math.min(s.level,levels.length-1),level=levels[at];
 const q=useMemo(()=>{if(level.papers){const fresh=level.papers.filter(p=>!s.seen.includes(p.prompt));return {paper:(fresh.length?fresh:level.papers)[s.n%(fresh.length||level.papers.length)]};}
  let item=level.gen!(seed+index*1009+s.n*7,s.n%6);for(let k=1;k<8&&s.seen.includes(item.prompt+(item.display??''));k++)item=level.gen!(seed+index*1009+s.n*7+k*131,(s.n+k)%6);return {item:{...item,key:`climb-${s.n}`}};},[level,s.n]);
 const prompt=q.paper?q.paper.prompt:q.item!.prompt+(q.item!.display??''),height=Math.min(1,(s.level+Math.min(s.run,UP)/UP)/levels.length);
 const answered=(r:'first'|'helped'|'shown',answer:string,rec?:ItemRecord)=>{setResult(r);if(r!=='shown')feedbackSound('correct');onRecord(q.item??{key:`climb-${s.n}`,prompt,answer,hints:[],steps:[]},rec??{answer,correct:r!=='shown',firstTry:r==='first',hints:r==='first'?0:1,tries:1,at:Date.now()});};
 const move=()=>{const n=climbNext(s,result!,levels.length,prompt);setDropped(n.level<s.level);setResult(null);onState(n);if(n.over&&!done)onDone();window.scrollTo({top:0});};
 const over=s.over,road=<div className="climb-road" role="img" aria-label={over?`You reached level ${Math.min(s.top+1,levels.length)} of ${levels.length}`:`Level ${at+1} of ${levels.length}: ${level.name}`}><svg viewBox="0 0 800 130" aria-hidden="true"><path d="M20 116C200 112 300 92 420 66S640 22 780 16" fill="none" stroke="#d5dfe8" strokeWidth="20" strokeLinecap="round"/><path d="M20 116C200 112 300 92 420 66S640 22 780 16" fill="none" stroke="#ffc02e" strokeWidth="20" strokeLinecap="round" pathLength="1" strokeDasharray={`${Math.max(.001,height)} 2`} className="climb-done"/>{levels.map((l,i)=>{const t=(i+1)/levels.length,y=[116,90,62,30,16],k=t*4,b=Math.min(3,Math.floor(k)),yy=y[b]+(y[b+1]-y[b])*(k-b),x=20+760*t;return <g key={l.name} transform={`translate(${Math.min(774,x)} ${yy})`}><circle r="15" fill={i<s.top?'#1f9d62':'#fff'} stroke="#14233a" strokeWidth="4"/>{i<s.top&&<path d="M-6 0L-1 6L7-6" fill="none" stroke="#fff" strokeWidth="4"/>}</g>;})}</svg></div>;
 if(over)return <section className="stage-card climb-stage">{road}<h2>{s.top>=levels.length?'You reached the top!':`You reached “${levels[Math.min(s.top,levels.length-1)].name}”`}</h2><p className="stage-text">{s.top>=levels.length?`${s.n} questions, all the way up. You are ready to show it.`:'Good climbing. You can come back and go higher another day.'}</p><button type="button" className="btn-line" onClick={()=>onState(freshClimb())}>Climb again with new questions</button></section>;
 return <section className="stage-card climb-stage">{road}<div className="climb-head"><h2>{level.name}</h2><p>{level.line}</p><span className="climb-run" role="img" aria-label={`${s.run} in a row. Two in a row moves you up.`}>{Array.from({length:UP},(_,i)=><i key={i} className={i<s.run||result==='first'&&i===s.run?'on':''}/>)}</span></div>
  {dropped&&reminder&&!result&&<aside className="climb-reminder"><strong>Remember this picture</strong>{reminder.tool&&<ToolView tool={reminder.tool}/>}<p>{reminder.text}</p></aside>}
  {q.paper?<PaperTry key={`${s.n}:${q.paper.key}`} question={q.paper} level={lesson.level} onDone={r=>answered(r==='later'?'helped':r,q.paper!.answer)} onNext={move} nextLabel={result==='first'&&s.run+1>=UP?'Up a level!':'Next'}/>
  :<ItemCard key={q.item!.key} item={q.item!} guided={!!level.guided} level={lesson.level} onDone={r=>answered(!r.correct?'shown':r.firstTry?'first':'helped',r.answer,r)} onNext={move} nextLabel={result==='first'&&s.run+1>=UP?'Up a level!':'Next'}/>}
 </section>;
}
