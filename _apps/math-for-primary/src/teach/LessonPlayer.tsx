import {hasFlow} from '../lesson';
import {Play} from './Play';
import {ownLesson} from './own';
import type {ClimbState} from './progress';
import {WalkthroughControls} from '../media/WalkthroughControls';
import {CinemaModel} from '../media/CinemaModel';
import '../media/cinema.css';
import { PlaybackControls,StopVoiceOnExit } from '../media/PlaybackControls';
import { frameNarration } from '../media/frames';
import { useDialogFocus } from '../ui/useDialogFocus';
import { Scratchpad } from '../ui/Scratchpad';
import { CompletionParty, SoundToggle, useFeedbackSound } from '../ui/Adventure';
import {PictureKey,ExampleReplay,reflectionReplay} from './LearningSupport';
import {CHALLENGE_COUNT} from './depth/catalogue/challenges';
import {answerFormat,workedFeedback,supportRecommendation} from './learningUi';
import {nextUnansweredQuestion} from './flow';
import {withDistinctQuestions} from './distinct';
import {challengeEvidence} from './completionEvidence';
import {modelCaption} from './build/teachingNotes';
import {goalState} from './tools/moves';
import { Suspense,useEffect,useId,useMemo,useRef,useState,type CSSProperties,type ReactNode } from 'react';
import { useProgress } from '../state/ProgressContext';
import { SpeakButton } from '../ui/SpeakButton';
import { freshSeed } from '../engine/random';
import { newSessionId } from '../primary/session';
import { browserStorage } from '../primary/sessionStore';
import {lazyScreen} from '../app/boundary';
import { lessonById} from './catalog';
import { ToolView } from './tools/Tools';
import {questionModel} from './tools/questionModel';
import { feedbackFor,isCorrect } from './gen';
import { FACET_LABEL,type Facet,type Item,type Lesson,type PlayRound,type Stage,type Tool } from './model';
import { freshItemWork,mergeItemWork,type ItemWork,answerEventId,completeEventId,masteryStars,nodeId,questionKey,readAttempts,reviewDue,reviewNodeId,reviewStages,writeAttempt,type ItemRecord,type LessonAttempt,type LessonMode } from './progress';
import { learningRewards } from './rewards';
import {Icon} from '../ui/Icon';
import {Emblem} from '../ui/Emblem';
import {CHAPTERS,chapterOf} from './arc';
import {VOICE} from './voice';
import './teach.css';
const kv=browserStorage();
/** The closing question draws on every paper pattern, so its generators load only when a lesson ends. */
const Flow=lazyScreen(()=>import('../lesson/Flow').then(m=>m.Flow));
const Climb=lazyScreen(()=>import('./Climb').then(m=>m.Climb));
const ITEM_STAGES=['readiness','practice','apply','reason','mastery'];
/** Items for a stage: fixed items, or generated from the attempt's seed so a resumed lesson shows the same questions. */
export function stageItems(stage:Stage,seed:number,index:number):Item[]{
 switch(stage.kind){
  case 'readiness':case 'reason':return stage.items;
  case 'practice':case 'apply':return Array.from({length:stage.count},(_,i)=>stage.gen(seed+index*1009,i));
  case 'mastery':return stage.gens.map((g,i)=>({...g.gen(seed+index*1009,i),facet:g.facet}));
  default:return [];
 }
}
function newAttempt(lesson:Lesson,mode:LessonMode):LessonAttempt{const now=Date.now();return {v:1,revision:lesson.revision,lessonId:lesson.id,attemptId:newSessionId(),seed:freshSeed(),mode,stage:0,items:{},done:{},readinessMissed:false,confidence:null,startedAt:now,updatedAt:now,completedAt:null,stars:null};}
const isChallenge=(s:Stage)=>s.kind==='practice'&&!!s.challenge;
/**
 * The stages a mode plays. Learning keeps the challenge problems out of the lesson's flow; a
 * challenge attempt is the learning check followed by the multi-step problems. The challenge stage
 * is always last in a lesson, so the learning stages keep their positions and their seeding.
 */
export function stagesFor(lesson:Lesson,mode:LessonMode):Stage[]{
 const stages=mode==='review'?reviewStages(lesson):mode==='challenge'?[...lesson.stages.filter(s=>s.kind==='mastery'),...lesson.stages.filter(isChallenge)]:lesson.stages.filter(s=>!isChallenge(s));
 const all=withDistinctQuestions({...lesson,stages}).stages;
 return mode==='learn'?learnByDoing(lesson,all):all;
}
/**
 * A lesson as it is played: hands on first, then watch, do one together, climb, catch a mistake and show it.
 * The written stages stay as they are; the hands-on task becomes the opening and the practice sets become one climb.
 */
function learnByDoing(lesson:Lesson,all:Stage[]):Stage[]{
 const task=all.find((s):s is Extract<Stage,{kind:'explore'}>=>s.kind==='explore'),own=ownLesson(lesson.id)?.play,explain=all.find((s):s is Extract<Stage,{kind:'explain'}>=>s.kind==='explain'),key=explain?.frames?.at(-1);
 const rounds:PlayRound[]=own?.length?own:task?[{ask:task.text,tool:task.tool,goal:task.goal,yes:task.success,hint:task.goalHint}]:[];
 const play:Stage[]=rounds.length?[{kind:'play',title:'Find out',rounds}]:[],climb:Stage={kind:'climb',title:'Climb',reminder:key?{text:key.text,tool:key.tool}:undefined};
 const keep=all.filter(s=>!['explore','practice','apply','reflect'].includes(s.kind)),warm=keep.filter(s=>s.kind==='readiness'),teach=keep.filter(s=>!['readiness','reason','mastery'].includes(s.kind)),show=keep.filter(s=>s.kind==='reason'||s.kind==='mastery');
 return all.some(s=>s.kind==='practice')?[...warm,...play,...teach,climb,...show]:all;
}
export function LessonPlayer({id,mode='learn'}:{id:string;mode?:LessonMode}){
 const lesson=lessonById(id);
 if(!lesson)return <main className="school-page"><p className="school-eyebrow">Learn</p><h1>We could not find that lesson.</h1><a href="#/teach">See all lessons →</a></main>;
 if(hasFlow(id))return <Flow key={`${id}:${mode}`} lesson={lesson} mode={mode}/>;
 return <Player key={`${id}:${mode}`} lesson={lesson} mode={mode}/>;
}
function Player({lesson,mode}:{lesson:Lesson;mode:LessonMode}){
 const {progress,emit,scope,syncStatus}=useProgress();
 const stages=useMemo<Stage[]>(()=>stagesFor(lesson,mode),[lesson,mode]);
 const [attempt,setAttempt]=useState<LessonAttempt>(()=>{const saved=readAttempts(kv,scope)[lesson.id];return saved&&saved.revision===lesson.revision&&saved.completedAt===null&&saved.mode===mode&&saved.stage<stages.length?saved:newAttempt(lesson,mode);});
 const [updatedContent]=useState(()=>{const saved=readAttempts(kv,scope)[lesson.id];return !!saved&&saved.revision!==lesson.revision&&saved.completedAt===null;});
 // The question library is large, so it is fetched while the child is still on the first steps.
 useEffect(()=>{if(mode!=='learn')return;const t=window.setTimeout(()=>void import('./Climb').catch(()=>{/* It is fetched again when needed. */}),2500);return()=>clearTimeout(t);},[mode]);
 const ref=useRef(attempt),before=useRef(learningRewards(progress));
 const [banner,setBanner]=useState(()=>attempt.stage>0||Object.keys(attempt.items).length>0),[toast,setToast]=useState<string|null>(null),[leaving,setLeaving]=useState(false);
 const leaveRef=useDialogFocus(leaving,()=>setLeaving(false));
 useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(null),2800);return()=>clearTimeout(t);},[toast]);
 const patch=(f:(a:LessonAttempt)=>LessonAttempt)=>{const next={...f(ref.current),updatedAt:Date.now()};ref.current=next;setAttempt(next);writeAttempt(kv,scope,next);};
 const record=(stageIndex:number,kind:Stage['kind'],item:Item,r:ItemRecord)=>{
  const k=`${stageIndex}:${item.key}`;if(ref.current.items[k])return;
  patch(a=>({...a,items:{...a.items,[k]:r},readinessMissed:a.readinessMissed||(kind==='readiness'&&!r.firstTry)}));
  if(r.firstTry&&kind!=='readiness')setToast('First try! +8 XP');
  if(kind==='readiness')return; // warm-up questions are not recorded as practice evidence
  emit({id:answerEventId(ref.current.attemptId,stageIndex,item.key),at:r.at,kind:'primary_answer',activityId:lesson.activityId,questionKey:questionKey(lesson,stageIndex,item.key),answer:r.answer.slice(0,200),correct:r.correct,firstTry:r.firstTry,hints:r.hints,tries:r.tries});
 };
 function complete(){
  const results:{facet:Facet;correct:boolean;firstTry:boolean}[]=[];
  stages.forEach((s,si)=>{if(s.kind==='mastery')for(const it of stageItems(s,ref.current.seed,si)){const rec=ref.current.items[`${si}:${it.key}`];results.push({facet:it.facet??'direct',correct:!!rec?.correct,firstTry:!!rec?.firstTry});}});
  const stars=masteryStars(results),at=Date.now();patch(a=>({...a,completedAt:at,stars}));
  emit({id:completeEventId(ref.current.attemptId),at,kind:'session',stars,lessonId:mode==='review'?reviewNodeId(lesson):nodeId(lesson)});
 }
 const index=attempt.stage,stage=stages[index],items=useMemo(()=>stage?stageItems(stage,attempt.seed,index):[],[stage,attempt.seed,index]);
 if(attempt.completedAt!==null||!stage)return <Completion lesson={lesson} mode={mode} attempt={attempt} stages={stages} gained={before.current} syncStatus={syncStatus} onAgain={()=>{before.current=learningRewards(progress);patch(()=>newAttempt(lesson,mode));setBanner(false);}}/>;
 const complete_=ITEM_STAGES.includes(stage.kind)?items.every(it=>attempt.items[`${index}:${it.key}`]):(['explore','play','climb','notice','worked','connect','reflect'].includes(stage.kind)||stage.kind==='explain'&&!!stage.frames)?!!attempt.done[index]:true;
 const go=(to:number)=>{setBanner(false);if(to>=stages.length){complete();return;}patch(a=>({...a,stage:Math.max(0,to)}));window.scrollTo({top:0});};
 const assessed=stage.kind==='mastery';
 const chapter=chapterOf(stage),need=complete_?'':stage.kind==='reflect'?'Say it in your own words, then compare.':stage.kind==='play'?'Solve each challenge to go on.':stage.kind==='climb'?'Climb as high as you can.':stage.kind==='explore'?'Move the model, then press Check.':ITEM_STAGES.includes(stage.kind)?items.length>1?`${items.filter(it=>attempt.items[`${index}:${it.key}`]).length} of ${items.length} answered`:'Answer the question to go on.':stage.kind==='explain'?'Step through the pictures to go on.':stage.kind==='worked'||stage.kind==='connect'?'Go through each step to go on.':'Choose an answer to go on.';
 return <main className="player teach lesson-player" data-level={lesson.level}><StopVoiceOnExit/>
  <header className="player-bar"><div className="player-bar-inner"><button className="player-close" onClick={()=>setLeaving(true)} aria-label="Leave lesson"><Icon name="close" size={24}/></button><h1>{mode==='review'?'Look again: ':mode==='challenge'?'Challenge: ':''}{lesson.title}</h1><div className="player-bar-end"><SoundToggle compact/></div>
   {mode==='learn'?<ol className="chapter-rail" aria-label={`Step ${index+1} of ${stages.length}`}>{CHAPTERS.map(c=>{const at=stages.flatMap((x,i)=>chapterOf(x)===c.id?[i]:[]);return at.length?<li key={c.id} aria-current={c.id===chapter?'step':undefined}><span className="bits">{at.map(i=><i key={i} className={i<index?'done':i===index?'now':''}/>)}</span><span>{c.label}</span></li>:null;})}</ol>
    :<div className="step-tiles" role="progressbar" aria-label={`Step ${index+1} of ${stages.length}`} aria-valuemin={0} aria-valuemax={stages.length} aria-valuenow={index+1}>{stages.map((_,i)=><i key={i} className={i<index?'done':i===index?'now':''}/>)}</div>}</div></header>
  <div className="player-body">
  {updatedContent&&index===0&&<p className="resume-banner">This lesson has been rewritten, so it starts from the beginning. Your finished lessons and stars are kept.</p>}
  {banner&&<div className="resume-banner" role="status"><span><strong>Welcome back.</strong> You were here: {stage.title}</span><span className="resume-actions"><button onClick={()=>setBanner(false)}>Carry on</button><button onClick={()=>{patch(()=>newAttempt(lesson,mode));setBanner(false);}}>Start again</button></span></div>}
  {index===0&&lesson.outcome&&<p className="lesson-outcome"><strong>By the end, you can</strong> {lesson.outcome}.</p>}
  <StageView key={`${attempt.attemptId}:${index}`} lesson={lesson} stage={stage} index={index} items={items} attempt={attempt} onWork={(item,w)=>patch(a=>({...a,work:{...a.work,[`${index}:${item.key}`]:mergeItemWork(a.work?.[`${index}:${item.key}`],w)}}))} onRecord={(item,r)=>record(index,stage.kind,item,r)} onClimb={c=>patch(a=>({...a,climb:c}))} onDone={()=>patch(a=>({...a,done:{...a.done,[index]:true}}))} onConfidence={c=>patch(a=>({...a,confidence:c}))} reward={setToast}/>
  {lesson.level>=3&&ITEM_STAGES.includes(stage.kind)&&<Scratchpad storageKey={`${attempt.attemptId}:${index}`}/>}
  </div>
  <p className="player-note">Made with the help of AI: check anything that looks wrong with a teacher or parent. <span role="status">{syncStatus}</span></p>
  <nav className="player-foot" aria-label="Lesson steps"><div className="player-foot-inner">{index>0&&!assessed&&<button className="btn-line" onClick={()=>go(index-1)}>Back</button>}<span className="stage-need" aria-live="polite">{need}</span><button className="btn-main" disabled={!complete_} onClick={()=>go(index+1)}>{index+1>=stages.length?'Finish':chapterOf(stages[index+1])===chapter||mode!=='learn'?'Next':`Next: ${CHAPTERS.find(c=>c.id===chapterOf(stages[index+1]))!.label}`}</button></div></nav>
  {toast&&<div className="reward-toast" role="status">{toast}</div>}
  {leaving&&<div className="stop-backdrop" onClick={()=>setLeaving(false)}><div ref={leaveRef} className="stop-panel" role="dialog" aria-modal="true" aria-label="Leave the lesson?" onClick={e=>e.stopPropagation()}><strong>Stop for now?</strong><p>Your place is saved on this device. You will come back to this step.</p><button autoFocus onClick={()=>setLeaving(false)}>Keep going</button><a href="#/">Back to the road</a></div></div>}
 </main>;
}
function Card({title,text,children,read=true}:{title:string;text?:string;children?:ReactNode;read?:boolean}){return <section className="stage-card"><div className="stage-title"><h2>{title}</h2>{read&&<SpeakButton text={`${title}. ${text??''}`}/>}</div>{text&&<p className="stage-text">{text}</p>}{children}</section>;}
function StageView({lesson,stage,index,items,attempt,onRecord,onWork,onDone,onConfidence,onClimb,reward}:{onClimb:(c:ClimbState)=>void;lesson:Lesson;stage:Stage;index:number;items:Item[];attempt:LessonAttempt;onRecord:(item:Item,r:ItemRecord)=>void;onWork:(item:Item,w:ItemWork)=>void;onDone:()=>void;onConfidence:(c:number)=>void;reward:(t:string)=>void}){
 const done=!!attempt.done[index];
 switch(stage.kind){
  case 'hook':return <Card title={stage.title} text={stage.text}>{stage.tool&&<figure className="teaching-figure"><CinemaModel tool={stage.tool}/>{(stage.caption===stage.text?modelCaption(stage.tool):stage.caption??modelCaption(stage.tool))&&<figcaption>{stage.caption===stage.text?modelCaption(stage.tool):stage.caption??modelCaption(stage.tool)}</figcaption>}</figure>}{stage.tool&&<PictureKey tool={stage.tool} initiallyOpen/>}<p className="teacher-reassure">{stage.next??'On the next screen, we will stay with this picture and see how the idea works. You do not need to answer yet.'}</p></Card>;
  case 'explain':return <Explain stage={stage} done={done} onDone={onDone}/>;
  case 'discovery':return <Card title={stage.title} text={stage.text}><div className="discovery-moment" aria-hidden="true">✦</div>{stage.math&&<p className="stage-math">{stage.math}</p>}{stage.tool&&<figure className="teaching-figure"><CinemaModel tool={stage.tool}/>{(stage.caption===stage.text?modelCaption(stage.tool):stage.caption??modelCaption(stage.tool))&&<figcaption>{stage.caption===stage.text?modelCaption(stage.tool):stage.caption??modelCaption(stage.tool)}</figcaption>}</figure>}</Card>;
  case 'play':return <Play stage={stage} done={done} onDone={onDone} reward={reward}/>;
  case 'climb':return <Suspense fallback={<section className="stage-card"><p>Getting your questions…</p></section>}><Climb lesson={lesson} seed={attempt.seed} index={index} state={attempt.climb} onState={onClimb} onRecord={onRecord} done={done} onDone={onDone} reminder={stage.reminder}/></Suspense>;
  case 'explore':return <Explore stage={stage} done={done} onDone={onDone} reward={reward}/>;
  case 'notice':return <Notice stage={stage} done={done} onDone={onDone} reward={reward}/>;
  case 'connect':return <Connect stage={stage} done={done} onDone={onDone}/>;
  case 'reflect':return <Reflect stage={stage} done={done} onDone={onDone}/>;
  case 'worked':return <Worked stage={stage} done={done} onDone={onDone}/>;
  default:return <ItemsStage lesson={lesson} stage={stage} index={index} items={items} attempt={attempt} onRecord={onRecord} onWork={onWork} onConfidence={onConfidence}/>;
 }
}
function Reflect({stage,done,onDone}:{stage:Extract<Stage,{kind:'reflect'}>;done:boolean;onDone:()=>void}){
 const [compared,setCompared]=useState(done),[draft,setDraft]=useState(''),[choice,setChoice]=useState(''),[replay,setReplay]=useState(false);
 const [promptAt,setPromptAt]=useState(0),[ideaAt,setIdeaAt]=useState(done?stage.explanation.length-1:0);
 const lastPrompt=promptAt===stage.prompts.length-1,lastIdea=ideaAt===stage.explanation.length-1;
 return <Card title={stage.title} text={stage.text}>
  {stage.tool&&<figure className="teaching-figure"><ToolView tool={questionModel(stage.tool)}/></figure>}
  {!compared?<div className="reflection-focus">
   <p className="picture-count">{promptAt+1} of {stage.prompts.length}</p>
   <p className="reflection-question" aria-live="polite">{stage.prompts[promptAt]}</p>
   <p className="reflection-invitation">Say it aloud, or point to the picture.</p>
   <details className="reflection-writing"><summary>Write it down (optional)</summary><label className="reflection-draft">My explanation<textarea value={draft} onChange={e=>setDraft(e.target.value)} rows={3} maxLength={1200} placeholder="I think… because…"/></label><p className="evidence-note">Your words stay on this screen. They are not marked or sent.</p></details>
   <button className="teach-btn" onClick={()=>lastPrompt?setCompared(true):setPromptAt(n=>n+1)}>{lastPrompt?'Compare ideas':'Next thought →'}</button>
  </div>:<div className="reflection-compare">
   <h3>One way to explain it</h3><p className="picture-count">Idea {ideaAt+1} of {stage.explanation.length}</p>
   <p className="reflection-question" aria-live="polite">{stage.explanation[ideaAt]}</p>
   <div className="reflection-navigation">{ideaAt>0&&<button className="teach-btn soft" onClick={()=>setIdeaAt(n=>n-1)}>← Previous idea</button>}{!lastIdea&&<button className="teach-btn" onClick={()=>setIdeaAt(n=>n+1)}>Next idea →</button>}</div>
   {lastIdea&&<><p>{stage.transfer}</p><p>Can you explain it now?</p><div className="reflection-options" role="group" aria-label="How did explaining feel?">{['I can explain it','I’d like more practice'].map(c=><button className="teach-btn soft" aria-pressed={choice===c} key={c} onClick={()=>{setChoice(c);onDone();}}>{c}</button>)}</div></>}
   {choice==='I’d like more practice'&&!replay&&<button className="teach-btn soft" onClick={()=>setReplay(true)}>Show me the example again</button>}
   {replay&&<ExampleReplay example={reflectionReplay(stage)} label="Explain this picture" note="Keep the same picture. Follow one step at a time." returnLabel="Back to my explanation" onReturn={()=>setReplay(false)}/>}
  </div>}
 </Card>;
}
function Explain({stage,done,onDone}:{stage:Extract<Stage,{kind:'explain'}>;done:boolean;onDone:()=>void}){
 const [why,setWhy]=useState(false);
 if(stage.frames)return <VisualExplanation stage={stage} done={done} onDone={onDone}/>;
 return <Card title={stage.title} text={stage.text}>{stage.math&&<p className="stage-math">{stage.math}</p>}{stage.tool&&<ToolView tool={stage.tool}/>}{stage.why&&<div className="why-box"><button className="teach-btn soft" aria-expanded={why} onClick={()=>setWhy(w=>!w)}>{why?'Hide':'Why does this work?'}</button>{why&&<div className="why-answer"><h3>{stage.why.question}</h3><p>{stage.why.answer}</p>{stage.why.tool&&<ToolView tool={stage.why.tool}/>}</div>}</div>}</Card>;
}
/** On a phone, the next-picture button can be a full screen below the model. */
function useRevealScroll<T extends HTMLElement=HTMLElement>(step:string|number){
 const picture=useRef<T|null>(null),previous=useRef(step);
 useEffect(()=>{
  if(previous.current!==step){
   previous.current=step;
   if(picture.current&&picture.current.getBoundingClientRect().top<0)picture.current.scrollIntoView({block:'start',behavior:'instant'});
  }
 },[step]);
 return picture;
}
function VisualExplanation({stage,done,onDone}:{stage:Extract<Stage,{kind:'explain'}>;done:boolean;onDone:()=>void}){
 const ways=[{label:stage.method?.label??'Our first method',intro:stage.method?.intro,frames:stage.frames!},...(stage.alternatives??[])];
 const [way,setWay]=useState(0),[positions,setPositions]=useState<Record<number,number>>({0:0});
 const at=positions[way]??0,frames=ways[way].frames,f=frames[at],last=at===frames.length-1;
 const picture=useRevealScroll(`${way}-${at}`),methodStart=useRevealScroll<HTMLDivElement>(way);
 useEffect(()=>{if(way===0&&last&&!done)onDone();},[way,last,done,onDone]);
 const move=(n:number)=>{setPositions(v=>({...v,[way]:n}));if(way===0&&n===frames.length-1&&!done)onDone();};
 return <section className="visual-tutor narrated-stage stage-card">{way>0&&<p className="visual-tutor-label">Another way · optional</p>}<h2>{stage.title}</h2>
 {stage.example&&stage.example!==frames[0].text&&<div ref={methodStart} className="example-context"><strong>{way===0?'The question':'The same question, another way'}</strong><p>{stage.example}</p></div>}
 {ways.length>1&&<div className="method-context"><h3>{ways[way].label}</h3>{ways[way].intro&&<p>{ways[way].intro}</p>}{way>0&&<button className="link-btn" onClick={()=>setWay(0)}>← Return to the first method</button>}</div>}
 <p className="picture-count">Picture {at+1} of {frames.length}</p>
 <figure ref={picture} className="visual-tutor-picture teaching-figure"><CinemaModel key={way} tool={f.tool}/></figure>
 <div className="visual-tutor-say" aria-live="polite"><p>{f.text}</p></div>
 {f.math&&<p className="visual-tutor-math">{f.math}</p>}
 <div className="cinema-transport lesson-cinema-transport"><WalkthroughControls compact segments={frames.map(frame=>frameNarration(frame))} index={at} onFrame={move}/></div>
 {(f.caption??modelCaption(f.tool))&&<details className="cinema-insight"><summary>Look closer at the picture</summary><p>{f.caption??modelCaption(f.tool)}</p>{f.tool&&<PictureKey tool={f.tool}/>}</details>}
 {f.because&&<details className="cinema-insight"><summary>Why does this work?</summary><p>{f.because}</p><SpeakButton text={f.because}/></details>}
 {f.wonder&&<details className="wonder-card" key={`${way}-${at}-wonder`}><summary>Pause &amp; predict: {f.wonder.question}</summary><p>{f.wonder.answer}</p></details>}
 <nav className="visual-tutor-nav" aria-label="Picture steps">{at>0?<button className="teach-btn soft" aria-label="Previous picture" onClick={()=>move(at-1)}>Back</button>:<span/>}{last?<span className="method-finished" role="status">{way===0?'That is the whole idea ✓':'That is the other way ✓'}</span>:<button className="teach-btn" onClick={()=>move(at+1)}>Next picture</button>}</nav>
 {done&&ways.length>1&&<details className="optional-methods"><summary>See another way</summary><p>This solves the same question in a different way. You can skip it.</p><div className="method-choices">{ways.slice(1).map((w,i)=><button key={w.label} className="teach-btn soft" aria-pressed={way===i+1} onClick={()=>setWay(i+1)}>{w.label}</button>)}</div></details>}
 </section>;
}
function Explore({stage,done,onDone,reward}:{stage:Extract<Stage,{kind:'explore'}>;done:boolean;onDone:()=>void;reward:(t:string)=>void}){
 const [tool,setTool]=useState<Tool>(stage.tool),[message,setMessage]=useState<string|null>(null),[tries,setTries]=useState(0);
 const check=()=>{if(stage.goal(tool)){setMessage(stage.success);if(!done){onDone();reward('You built it!');}}else{setTries(n=>n+1);setMessage(`Not yet. ${stage.goalHint}`);}};
 const restart=()=>{setTool(stage.tool);setMessage(null);};
 return <Card title={stage.title} text={stage.text}><figure className="teaching-figure"><ToolView tool={tool} onChange={t=>{setTool(t);setMessage(null);}}/></figure>{done&&!message&&<p className="tool-tip">You completed this activity earlier. You can explore again or continue.</p>}<div className="stage-actions"><button className="teach-btn" onClick={check}>Check</button><button className="teach-btn soft" onClick={restart}>Start again</button>{!done&&tries>=2&&<button className="teach-btn soft" onClick={()=>{const target=goalState(stage.tool,stage.goal);if(target){setTool(target);setMessage(stage.success);onDone();}}}>Show me how</button>}</div>{message&&<p className={`stage-feedback${stage.goal(tool)?' good':''}`} role="status">{message}</p>}</Card>;
}
function Notice({stage,done,onDone,reward}:{stage:Extract<Stage,{kind:'notice'}>;done:boolean;onDone:()=>void;reward:(t:string)=>void}){
 const [picked,setPicked]=useState<number|null>(done?stage.options.findIndex(o=>o.correct):null);
 return <Card title={stage.title} text={stage.text}>{stage.tool&&<figure className="teaching-figure"><ToolView tool={stage.tool}/></figure>}<div className="notice-options" role="group" aria-label="Choose one">{stage.options.map((o,i)=><button key={i} className={picked===i?(o.correct?'right':'wrong'):''} aria-pressed={picked===i} onClick={()=>{setPicked(i);if(o.correct&&!done){onDone();reward('Good thinking');}}}>{o.text}</button>)}</div>{picked!==null&&<p className={`stage-feedback${stage.options[picked].correct?' good':''}`} role="status">{stage.options[picked].reply}</p>}</Card>;
}
function Connect({stage,done,onDone}:{stage:Extract<Stage,{kind:'connect'}>;done:boolean;onDone:()=>void}){
 const [shown,setShown]=useState(done?stage.rows.length:1);
 useEffect(()=>{if(shown>=stage.rows.length&&!done)onDone();},[shown,stage.rows.length,done,onDone]);
 return <Card title={stage.title} text={stage.text}><ol className="connect-rows">{stage.rows.slice(0,shown).map((r,i)=><li key={i} className="connect-row"><p>{r.text}</p>{r.math&&<p className="stage-math">{r.math}</p>}{r.tool&&<ToolView tool={r.tool}/>}{i<shown-1&&<span className="connect-arrow" aria-hidden="true">↓</span>}</li>)}</ol>{shown<stage.rows.length?<button className="teach-btn" onClick={()=>{const n=shown+1;setShown(n);if(n===stage.rows.length)onDone();}}>Show the next step ↓</button>:null}</Card>;
}
export function Worked({stage,done,onDone}:{stage:Extract<Stage,{kind:'worked'}>;done:boolean;onDone:()=>void}){
 const [shown,setShown]=useState(done?stage.steps.length:1),[answers,setAnswers]=useState<Record<number,string>>({}),[solved,setSolved]=useState<Record<number,boolean>>(()=>done?Object.fromEntries(stage.steps.map((_,i)=>[i,true])):{});
 const [errors,setErrors]=useState<Record<number,string>>({}),[clues,setClues]=useState<Record<number,boolean>>({}),[revealed,setRevealed]=useState<Record<number,boolean>>({});
 const i=shown-1,step=stage.steps[i],ask=step.ask,waiting=!!ask&&!solved[i],format=answerFormat(ask?.answer??'');
 const picture=useRevealScroll(shown);
 useEffect(()=>{if(shown===stage.steps.length&&!waiting&&!done)onDone();},[shown,stage.steps.length,waiting,done,onDone]);
 const check=(value=answers[i]??'')=>{if(!ask||!value.trim())return;setAnswers(a=>({...a,[i]:value}));if(isCorrect(ask,value)){setSolved(v=>({...v,[i]:true}));setErrors(v=>({...v,[i]:''}));}else setErrors(v=>({...v,[i]:workedFeedback(step,value)}));};
 const clue=ask?.hint??step.caption??modelCaption(step.tool??stage.tool)??step.text;
 return <Card title={stage.title} read={false}>
  <div className="stage-title"><p className="worked-problem">{stage.problem}</p><SpeakButton text={frameNarration(step,waiting)}/></div>
  <PlaybackControls compact text={frameNarration(step,waiting)} index={i} total={stage.steps.length} waiting={waiting} onNext={shown<stage.steps.length?()=>setShown(n=>n+1):undefined}/><p className="picture-count">Step {shown} of {stage.steps.length}{waiting?': your turn':''}</p>
  {(step.tool??stage.tool)&&<figure ref={picture} className="teaching-figure"><ToolView tool={(step.tool??stage.tool)!}/>{(step.caption??modelCaption(step.tool??stage.tool))&&<figcaption>{step.caption??modelCaption(step.tool??stage.tool)}</figcaption>}</figure>}
  {(step.tool??stage.tool)&&<PictureKey tool={(step.tool??stage.tool)!}/>}
  <div className="worked-current"><p>{step.text}</p>{step.because&&<p className="worked-because">{step.because}</p>}{step.math&&!waiting&&<p className="stage-math">{step.math}</p>}
   {ask&&(solved[i]?<p className="stage-feedback good" role="status">{revealed[i]?'Let’s use this answer:':'✓ Yes:'} {!revealed[i]&&answers[i]?.trim()&&answers[i].trim()!==ask.answer?`${answers[i].trim()} is the same value as ${ask.answer}`:ask.answer}{ask.unit?' '+ask.unit:''}. {revealed[i]?'Follow the next step to see how it fits.':'Now follow how it fits into the solution.'}</p>:<div className="worked-ask">
    <p><strong>{ask.prompt}</strong></p>
    {ask.choices?<div className="notice-options" role="group" aria-label="Your answer">{ask.choices.map(c=><button key={c} aria-pressed={answers[i]===c} className={answers[i]===c&&errors[i]?'wrong':''} onClick={()=>check(c)}>{c}</button>)}</div>:<form className="inline-answer" onSubmit={e=>{e.preventDefault();check();}}><input aria-label={ask.prompt} aria-invalid={!!errors[i]} aria-describedby={errors[i]?`worked-error-${i}`:undefined} inputMode={format.inputMode} autoComplete="off" maxLength={Math.min(200,Math.max(40,ask.answer.length+30))} placeholder={format.placeholder} value={answers[i]??''} onChange={e=>{setAnswers(a=>({...a,[i]:e.target.value}));setErrors(v=>({...v,[i]:''}));}}/>{ask.unit&&<span>{ask.unit}</span>}<button className="teach-btn" disabled={!answers[i]?.trim()}>Check</button></form>}
    {!ask.choices&&format.hint&&<p className="answer-format">{format.hint}</p>}
    <div aria-live="polite">{errors[i]&&<p id={`worked-error-${i}`} className="stage-feedback">{errors[i]}</p>}{clues[i]&&<p className="worked-clue"><strong>A clue:</strong> {clue}</p>}</div>
    <div className="help-row"><button className="link-btn" onClick={()=>setClues(v=>({...v,[i]:true}))}>Give me a clue</button><button className="link-btn" onClick={()=>{setRevealed(v=>({...v,[i]:true}));setSolved(v=>({...v,[i]:true}));}}>Show this step’s answer</button></div>
   </div>)}
  </div>
  <div className="visual-tutor-nav"><button className="teach-btn soft" disabled={shown===1} onClick={()=>setShown(n=>n-1)}>Back</button>{shown<stage.steps.length&&<button className="teach-btn" disabled={waiting} onClick={()=>setShown(n=>n+1)}>Next step</button>}</div>
 </Card>;
}
function ItemsStage({lesson,stage,index,items,attempt,onRecord,onWork,onConfidence}:{lesson:Lesson;stage:Stage;index:number;items:Item[];attempt:LessonAttempt;onRecord:(item:Item,r:ItemRecord)=>void;onWork:(item:Item,w:ItemWork)=>void;onConfidence:(c:number)=>void}){
 const open=items.findIndex(it=>!attempt.items[`${index}:${it.key}`]),[view,setView]=useState(open<0?items.length-1:open);
 const questionStart=useRevealScroll<HTMLDivElement>(view);
 const example=stage.kind==='readiness'?undefined:lesson.stages.find((s):s is Extract<Stage,{kind:'worked'}>=>s.kind==='worked');
 const item=items[Math.min(view,items.length-1)],guided=stage.kind==='readiness'||stage.kind==='reason'||(stage.kind==='practice'&&stage.mode==='guided')||stage.kind==='apply';
 const youngWarmup=lesson.level<=2&&stage.kind==='readiness';
 const title=youngWarmup?'A quick warm-up':'title' in stage?stage.title:'',text=youngWarmup?'Try this first. You can ask for help.':'text' in stage?stage.text:undefined,all=open<0;
 const nextOpen=nextUnansweredQuestion(items.map(it=>it.key),attempt.items,index,view);
 if(stage.kind==='mastery'&&attempt.confidence===null&&!Object.keys(attempt.items).some(k=>k.startsWith(`${index}:`)))return <Card title={title} text={text}><p className="stage-text">How sure do you feel about this idea?</p><div className="notice-options confidence" role="group" aria-label="How sure do you feel?">{['Not sure yet','Getting there','Very sure'].map((c,i)=><button key={c} onClick={()=>onConfidence(i)}>{c}</button>)}</div></Card>;
 return <Card title={title} text={text}>{items.length>1&&<div className="item-dots" role="group" aria-label="Questions in this step">{items.map((it,i)=>{const r=attempt.items[`${index}:${it.key}`];return <button key={it.key} aria-label={`Question ${i+1}${r?', answered':''}`} aria-current={i===view?'step':undefined} className={`${i===view?'now ':''}${r?(r.firstTry?'clean':r.correct?'ok':'shown'):''}`} onClick={()=>setView(i)}>{i+1}</button>;})}</div>}
  <p className="item-count">Question {view+1} of {items.length}</p>
  <div ref={questionStart}><ItemCard key={`${index}:${item.key}`} item={item} guided={guided} level={lesson.level} example={example} record={attempt.items[`${index}:${item.key}`]} savedWork={attempt.work?.[`${index}:${item.key}`]} onWork={w=>onWork(item,w)} onDone={r=>onRecord(item,r)} onNext={nextOpen!==null?()=>setView(nextOpen):undefined} nextLabel={nextOpen!==null&&nextOpen<view?`Go to question ${nextOpen+1} →`:'Next question'}/></div>
  {stage.kind==='readiness'&&all&&attempt.readinessMissed&&<details className="booster"><summary>Take one more look at the building block</summary>{stage.booster[0]?.tool&&<ToolView tool={stage.booster[0].tool}/>}<ol>{stage.booster.map((b,i)=><li key={i}><p>{b.text}</p>{b.math&&<p className="stage-math">{b.math}</p>}</li>)}</ol></details>}
  {stage.kind==='readiness'&&all&&!attempt.readinessMissed&&<p className="stage-feedback good">You’re ready for the next step.</p>}</Card>;
}
/** One question, with a clear route back from every kind of support. */
export function ItemCard({item,guided,level,record,savedWork,onWork,onDone,onNext,practiceOnly=false,nextLabel='Next question',example,returnContext}:{item:Item;guided:boolean;level:number;record?:ItemRecord;savedWork?:ItemWork;onWork?:(w:ItemWork)=>void;onDone:(r:ItemRecord)=>void;onNext?:()=>void;practiceOnly?:boolean;nextLabel?:string;example?:Extract<Stage,{kind:'worked'}>;returnContext?:string}){
 const [work,setWork]=useState<ItemWork>(()=>savedWork??freshItemWork(guided||item.facet==='visual'||!!item.requiresModel));
 const workRef=useRef(work),[support,setSupport]=useState<'menu'|'steps'|'example'|'smaller'|null>(null),[finished,setFinished]=useState<ItemRecord|null>(record??null);
 const {value,tries,hints,teach,other,usedRecovery,showTool,wrong}=work;
 const helpId=useId(),answerId=useId(),startRef=useRef<HTMLDivElement>(null),helpRef=useRef<HTMLDivElement>(null);
 const update=<K extends keyof ItemWork,>(key:K,v:ItemWork[K]|((old:ItemWork[K])=>ItemWork[K]))=>{
  const next=mergeItemWork(workRef.current,{...workRef.current,[key]:typeof v==='function'?v(workRef.current[key]):v});
  workRef.current=next;setWork(next);onWork?.(next);
 };
 const setValue=(v:string|((n:string)=>string))=>update('value',v),setHints=(v:number|((n:number)=>number))=>update('hints',v),setTeach=(v:number|((n:number)=>number))=>update('teach',v),setOther=(v:number|null|((n:number|null)=>number|null))=>update('other',v),setShowTool=(v:boolean)=>update('showTool',v),setWrong=(v:string|null)=>update('wrong',v);
 const format=answerFormat(item.answer),input=useRef<HTMLInputElement>(null),nextRef=useRef<HTMLButtonElement>(null);
 const helped=usedRecovery||hints>0||teach>0||other!==null||(showTool&&!guided&&item.facet!=='visual'&&!item.requiresModel);
 useEffect(()=>{if(finished)nextRef.current?.focus();},[finished]);
 useEffect(()=>{if(support){helpRef.current?.focus({preventScroll:true});helpRef.current?.scrollIntoView({block:'start',behavior:'instant'});}},[support]);
 const feedbackSound=useFeedbackSound();
 const finish=(r:ItemRecord)=>{if(r.correct)feedbackSound('correct');setFinished(r);setWrong(null);setSupport(null);if(!practiceOnly)onDone(r);};
 function check(v=value){
  if(finished||!v.trim())return;const n=tries+1;update('tries',n);
  if(isCorrect(item,v))finish({answer:v,correct:true,firstTry:n===1&&!helped,hints:helped?Math.max(1,hints):0,tries:n,at:Date.now()});
  else {feedbackSound('retry');setWrong(feedbackFor(item,v)??(n>=2?'Let’s find the part that is tricky. Use the help below, then return to this question.':'Not quite yet. Look at what the question asks you to find. You can change your answer or ask for help.'));}
 }
 const reveal=()=>finish({answer:value,correct:false,firstTry:false,hints:Math.max(1,hints),tries:Math.max(1,tries),at:Date.now()});
 const openSupport=(kind:typeof support)=>{
  if(kind==='steps'){setTeach(Math.max(1,teach));setShowTool(true);}
  if(kind==='example'||kind==='smaller')update('usedRecovery',true);
  setSupport(kind);
 };
 const returnToQuestion=()=>{setSupport(null);requestAnimationFrame(()=>{startRef.current?.scrollIntoView({block:'start',behavior:'instant'});(input.current??startRef.current)?.focus({preventScroll:true});});};
 const done=!!finished,choice=(c:string)=>{setValue(c);check(c);};
 const recommendation=supportRecommendation(item,work,!!example);
 return <div className={`item-card${done?' done':''}`} ref={startRef} tabIndex={-1}>
  <div className="item-top"><SpeakButton text={`${item.prompt} ${item.display??''} ${(showTool||done)?item.modelNote??'':''}`}/></div>
  <h3 className="item-prompt">{item.prompt}</h3>{item.display&&<div className="item-display">{item.display}</div>}
  {item.tool&&(showTool||done)&&<><figure className="teaching-figure"><ToolView tool={done?item.tool:questionModel(item.tool)}/>{item.modelNote&&<figcaption>{item.modelNote}</figcaption>}</figure></>}
  {item.tool&&!showTool&&!done&&<button type="button" className="link-btn" onClick={()=>setShowTool(true)}>Show me a picture</button>}
  {item.choices?<div className="item-choices" data-no-tap="true" role="group" aria-label="Answer choices">{item.choices.map(c=>{const mine=(finished?.answer??value)===c;return <button key={c} disabled={done} aria-pressed={mine} className={mine?(done&&finished?.correct?'right':wrong?'wrong':'picked'):''} onClick={()=>choice(c)}>{c}</button>;})}</div>:
   <form className="item-answer" onSubmit={e=>{e.preventDefault();check();}}><label>{finished&&!finished.correct?'Worked answer':'Your answer'}<span><input ref={input} value={finished?(finished.correct?finished.answer:item.answer):value} disabled={done} maxLength={Math.min(200,Math.max(40,item.answer.length+30))} aria-invalid={!!wrong} aria-describedby={wrong?answerId:undefined} onChange={e=>{setValue(e.target.value);setWrong(null);}} inputMode={format.inputMode} autoComplete="off" placeholder={format.placeholder}/>{item.unit&&<b>{item.unit}</b>}</span></label>
    {!done&&format.hint&&<p className="answer-format">{format.hint}</p>}
    {level<=2&&!done&&(format.inputMode!=='text'||item.answer.includes('/'))&&<details className="number-pad"><summary>Number buttons</summary><div className="teach-keypad">{['1','2','3','4','5','6','7','8','9','⌫','0',...(item.answer.includes('/')?['/']:[])].map(k=><button type="button" key={k} aria-label={k==='⌫'?'Delete':k} onClick={()=>{setValue(v=>k==='⌫'?v.slice(0,-1):(v+k).slice(0,6));setWrong(null);}}>{k}</button>)}</div></details>}
    {!done&&<button className="teach-btn" data-no-tap="true" disabled={!value.trim()}>Check my answer</button>}</form>}
  <div aria-live="polite">{wrong&&<p id={answerId} className="stage-feedback">{wrong}</p>}{done&&<div className="item-solution"><p className={finished!.correct?'item-right':'item-shown'}>{finished!.correct?`✓ ${finished!.firstTry?'Right first time!':'You got there.'}`:`The answer is ${item.answer}${item.unit?' '+item.unit:''}.`}</p>{item.check&&<p className="item-check"><strong>Check it:</strong> {item.check}</p>}{(!finished!.correct||teach>0)&&<ol className="teach-steps">{item.steps.map((s,i)=><li key={i}>{s}</li>)}</ol>}</div>}</div>
  {!done&&hints>0&&<div className="hint-panel"><p className="support-eyebrow">A clue for this question</p><ol className="hint-list">{item.hints.slice(0,hints).map((h,i)=><li key={i}>{h}</li>)}</ol><SpeakButton label="Read the clues aloud" text={item.hints.slice(0,hints).join('. ')}/></div>}
  {!done&&tries>=2&&!support&&<div className="support-suggestion"><strong>Let’s make this smaller.</strong><p>{recommendation.text}</p><button type="button" className="teach-btn soft" onClick={()=>openSupport(recommendation.kind)}>{recommendation.label}</button></div>}
  {!done&&<div className="help-entry"><button type="button" className="help-btn" aria-expanded={!!support} aria-controls={helpId} onClick={()=>support?setSupport(null):openSupport('menu')}>{support?'Close help':'Need help?'}</button></div>}
  {!done&&support&&<div className="learning-support" role="region" aria-label="Lesson help" tabIndex={-1} id={helpId} ref={helpRef}>
   <div className="support-return"><p className="support-eyebrow">Your question stays saved</p><button type="button" className="link-btn" onClick={returnToQuestion}>↑ Back to my question</button></div>
   <blockquote className="saved-question">{item.prompt} {item.display}{value&&<small>Your answer so far: {value}</small>}</blockquote>
   {support==='menu'&&<><h4>What would help?</h4><div className="support-options">
    {hints<item.hints.length&&<button type="button" onClick={()=>{setHints(h=>h+1);setSupport(null);}}><strong>{hints?'Another clue':'Give me a clue'}</strong><span>A small hint. You still work out the answer.</span></button>}
    <button type="button" onClick={()=>openSupport('steps')}><strong>Show me how to start</strong><span>Work through this question one step at a time.</span></button>
    <button type="button" onClick={reveal}><strong>Show the worked answer</strong><span>Read the steps and keep going. This question counts as answered with help.</span></button>
    {item.simpler&&<button type="button" onClick={()=>openSupport('smaller')}><strong>Try a smaller question</strong><span>Practise a building block, then come back.</span></button>}
    {example&&<button type="button" onClick={()=>openSupport('example')}><strong>Revisit the worked example</strong><span>Watch the earlier solution without losing your place.</span></button>}
   </div>{item.tool&&<PictureKey tool={item.tool} onOpen={()=>update('usedRecovery',true)}/>}</>}
   {support==='steps'&&<section className="coach-steps" aria-label="Work through this question"><div className="support-step-head"><h4>One step at a time</h4><SpeakButton label="Read this help step aloud" text={item.steps[Math.max(0,Math.min(teach,item.steps.length)-1)]??item.hints[0]??item.prompt}/></div>
    <p className="picture-count">Step {Math.min(teach,item.steps.length)} of {item.steps.length}</p>
    {item.tool&&<ToolView tool={questionModel(item.tool)}/>}
    <p className="coach-current" aria-live="polite">{item.steps[Math.max(0,Math.min(teach,item.steps.length)-1)]}</p>
    {teach>1&&<details className="earlier-clues"><summary>Earlier steps</summary><ol>{item.steps.slice(0,teach-1).map((s,i)=><li key={i}>{s}</li>)}</ol></details>}
    {teach<item.steps.length?<button type="button" className="teach-btn soft" onClick={()=>setTeach(t=>t+1)}>Show the next step →</button>:<p className="support-note">Now go back and use these steps. Your answer is still there to change.</p>}
    <button type="button" className="teach-btn" onClick={returnToQuestion}>Try my question again →</button>
   </section>}
   {support==='smaller'&&item.simpler&&<div className="recovery-question" role="region" aria-label="Smaller question"><p className="support-note">This practises one part of the idea. Then we will return to the question above.</p><ItemCard item={item.simpler} guided level={level} onDone={()=>{}} practiceOnly returnContext={item.hints[0]} onNext={returnToQuestion} nextLabel="Return to my question →"/></div>}
   {support==='example'&&example&&<ExampleReplay example={example} onReturn={returnToQuestion}/>}
   <details className="support-more"><summary>More ways to help</summary>
    {support!=='menu'&&<button type="button" className="link-btn" onClick={()=>setSupport('menu')}>Choose a different kind of help</button>}
    {item.another?.length?<button type="button" className="link-btn" onClick={()=>{update('usedRecovery',true);setOther(o=>o===null?0:(o+1)%item.another!.length);}}>See another method for this question</button>:null}
    {other!==null&&item.another?.[other]&&<div className="another-way"><h4>{item.another[other].title}</h4><ol className="teach-steps">{item.another[other].steps.map((s,i)=><li key={i}>{s}</li>)}</ol>{item.another[other].tool&&<ToolView tool={item.another[other].tool!}/>}</div>}
   </details>
  </div>}
  {done&&returnContext&&<p className="recovery-connection"><strong>Back to your original question:</strong> {returnContext}</p>}
  {done&&onNext&&<button ref={nextRef} className="teach-btn" onClick={onNext}>{nextLabel}</button>}
 </div>;
}
function Completion({lesson,mode,attempt,stages,gained,syncStatus,onAgain}:{lesson:Lesson;mode:LessonMode;attempt:LessonAttempt;stages:Stage[];gained:ReturnType<typeof learningRewards>;syncStatus:string;onAgain:()=>void}){
 const {progress}=useProgress(),after=learningRewards(progress),stars=attempt.stars??1,due=reviewDue(progress,lesson);
 const facets:{facet:Facet;correct:boolean;firstTry:boolean}[]=[];stages.forEach((s,si)=>{if(s.kind==='mastery')for(const it of stageItems(s,attempt.seed,si)){const r=attempt.items[`${si}:${it.key}`];facets.push({facet:it.facet??'direct',correct:!!r?.correct,firstTry:!!r?.firstTry});}});
 const mastered=stars===3&&mode!=='review';
 const challenge:{correct:boolean;firstTry:boolean}[]=[];stages.forEach((s,si)=>{if(s.kind==='practice'&&s.challenge)for(const it of stageItems(s,attempt.seed,si)){const r=attempt.items[`${si}:${it.key}`];challenge.push({correct:!!r?.correct,firstTry:!!r?.firstTry});}});
 const stretch=challengeEvidence(challenge);
 const idea=VOICE.get(lesson.id)?.idea,independent=facets.filter(f=>f.correct&&f.firstTry).length,again=(stars<3||stretch.needsPractice)&&mode!=='learn';
 return <main className="finish lesson-done" data-level={lesson.level}><CompletionParty/><article className="finish-card"><header className="finish-top"><Emblem happy/><div><h1>{mode==='review'?'You remembered it':mode==='challenge'?'Challenge done':mastered?'You’ve got it':stars===2?'Nearly there':'A good start'}</h1><p>{lesson.title}</p></div></header>
  <div className="finish-body">
   <div className="star-row" role="img" aria-label={`${stars} of 3 stars`}>{[0,1,2].map(i=><span key={i} className={i<stars?'on':''} style={{'--i':i} as CSSProperties}>★</span>)}</div>
   {lesson.outcome&&stars>=2&&<section className="big-idea"><span>Now you can</span><p>{lesson.outcome.replace(/^./,c=>c.toUpperCase())}.</p></section>}
   {idea&&<section className="big-idea"><span>The big idea</span><p>{idea}</p></section>}
   {facets.length>0&&<section><p>You solved <strong>{independent} of {facets.length}</strong> in the check on your first try.{mode==='learn'&&!mastered?' Come back to the ones that needed help.':''}</p><ul className="facet-list" aria-label="How the check went">{facets.map((f,i)=><li key={i} className={f.correct?(f.firstTry?'clean':'ok'):'again'}><span>{FACET_LABEL[f.facet].replace(/^./,c=>c.toUpperCase())}</span><small>{f.correct?(f.firstTry?'First try':'With help'):'Look again'}</small></li>)}</ul></section>}
   {challenge.length>0&&<section><h2>Your challenge</h2><p>{stretch.independent} of {stretch.total} solved first time without help.{stretch.supported>0&&` ${stretch.supported} solved after another try.`}{stretch.shown>0&&` ${stretch.shown} ${stretch.shown===1?'answer was':'answers were'} shown.`}</p></section>}
   <div className="finish-actions"><a className="btn-main" href="#/">{stars>=2?'Drive on':'Back to the road'}</a>{mode==='learn'&&stars>=2?<a className="btn-line" href={`#/teach/${lesson.id}/challenge`}>Try {CHALLENGE_COUNT} harder ones</a>:again?<a className="btn-line" href={`#/teach/${lesson.id}`}>Go through the lesson</a>:<button className="btn-line" onClick={onAgain}>{mode==='learn'?'Do it once more':'Try a new set'}</button>}</div>
   <p className="app-note" role="status">+{Math.max(0,after.xp-gained.xp)} XP, +{Math.max(0,after.gems-gained.gems)} gems. You are at level {after.level.level}, {after.level.title}.{due.at?` A quick look-again will be ready on ${new Date(due.at).toLocaleDateString('en-SG',{weekday:'long',day:'numeric',month:'long'})}.`:''} {syncStatus}</p>
  </div></article>
  </main>;
}
