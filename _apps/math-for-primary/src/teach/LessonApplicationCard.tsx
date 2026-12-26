import {useMemo,useState} from 'react';
import {lessonApplications} from './lessonApplicationSelection';
import type {LessonMeta} from './handIndex';
import {QuestionContext} from '../primary/QuestionContext';
import {PaperMaterials} from '../primary/PaperMaterials';
import {PaperAnswer,PaperMarkedAnswer} from '../primary/PracticePapers';
import {correctAnswer,type Question} from '../primary/generate';
import {responseReady} from '../primary/answerFormat';
import {showQuestionPicture} from '../primary/answerDisplay';
import {clueLadder,replyTo} from '../primary/coach';
import {DemoCard,DemoLike} from '../demo/DemoCard';
import {useLate} from '../lesson/parts';

type Result='first'|'later'|'shown';
/**
 * The last step of a lesson: the same idea as school papers ask it. Three questions climb from short
 * to long, with clues and another try, so a new-looking question is met with help close by.
 */
export function LessonApplication({lesson,seed}:{lesson:Pick<LessonMeta,'id'|'level'|'track'|'skillIds'|'activityId'>;seed:number}){
 const [round,setRound]=useState(0),[index,setIndex]=useState(0),[results,setResults]=useState<Result[]>([]);
 const {examples:set,fromPapers}=useMemo(()=>lessonApplications(lesson,seed+round),[lesson,seed,round]);
 if(!set.length)return null;
 const last=index===set.length-1,next=()=>setIndex(i=>i+1);
 return <section className="stage-card lesson-application" aria-labelledby="in-papers"><h2 id="in-papers">{fromPapers?'In a school paper':'Use it in new problems'}</h2>
  {index<set.length?<>
   <p>{fromPapers?set.length===1?'Papers ask about this in their own way. Try one.':'Papers ask about this in their own way. Try these, from short to long.':'The same idea, asked in different ways.'}</p>
   {set.length>1&&<ol className="paper-climb" aria-label={`Question ${index+1} of ${set.length}`}>{set.map((_,i)=><li key={i} className={i<index?results[i]==='shown'?'shown':'done':i===index?'now':''}>{i+1}</li>)}</ol>}
   <PaperTry key={set[index].question.key} question={set[index].question} level={lesson.level} onDone={r=>setResults(a=>[...a.slice(0,index),r])} onNext={next} nextLabel={last?'Finish':'Next question'}/>
  </>:<><p>{summary(results)}</p><div className="finish-actions"><button type="button" className="teach-btn" onClick={()=>{setRound(r=>r+1);setIndex(0);setResults([]);}}>Try {set.length===1?'another':'new ones'}</button><a className="btn-line" href="#/papers">Make a whole paper</a></div></>}
 </section>;
}
function summary(r:Result[]){const alone=r.filter(x=>x==='first').length;return alone===r.length?'You solved every one on your first try. You can use this idea in a paper.':alone?`You solved ${alone} of ${r.length} on your first try. Try new ones for the rest.`:'These are harder than they look. Read the steps again, then try new ones.';}

export function PaperTry({question:q,level,onDone,onNext,nextLabel}:{question:Question;level:number;onDone:(r:Result)=>void;onNext:()=>void;nextLabel:string}){
 const ladder=useMemo(()=>clueLadder(q),[q]),[answer,setAnswer]=useState(''),[rung,setRung]=useState(0),[tries,setTries]=useState(0),[wrong,setWrong]=useState<string|null>(null),[done,setDone]=useState<Result|null>(null),late=useLate();
 const finish=(r:Result)=>{setDone(r);onDone(r);};
 const check=()=>{if(correctAnswer(q,answer))finish(tries||rung?'later':'first');else{setTries(t=>t+1);setWrong(answer);}};
 return <div className="paper-try"><QuestionContext question={q}/><h3>{q.prompt}</h3>{q.display&&<div className="math-display">{q.display}</div>}{q.picture&&!q.angleConstruction&&showQuestionPicture(q)&&<PaperMaterials model={q.picture}/>}
  {done?<><PaperMarkedAnswer question={q} value={answer} correct={done!=='shown'}/><DemoCard question={q} missed={done==='shown'} where="lesson"/><button type="button" className="teach-btn" onClick={onNext}>{nextLabel}</button></>
  :<><PaperAnswer question={q} value={answer} onChange={v=>{setAnswer(v);setWrong(null);}} level={level}/>
   {wrong!==null&&<div className="q-reply" role="status"><strong>Not yet</strong><p>{replyTo(q,wrong,tries)}</p></div>}
   {rung>0&&<ol className="clue-list" aria-label="Clues">{ladder.slice(0,rung).map((c,i)=><li key={i}><b>Clue {i+1}</b><span>{c}</span></li>)}</ol>}
   <div className="finish-actions"><button type="button" className="teach-btn" disabled={!responseReady(q,answer)||wrong!==null} onClick={check}>Check</button>{rung<ladder.length&&<button type="button" className="teach-btn soft" onClick={()=>setRung(n=>n+1)}>{rung?'Another clue':'Give me a clue'}</button>}{(tries>0||rung>0||late||!ladder.length)&&<button type="button" className="teach-btn soft" onClick={()=>{setAnswer('');finish('shown');}}>Show me how</button>}</div><DemoLike question={q} where="lesson" strong={tries>0}/></>}
 </div>;
}
