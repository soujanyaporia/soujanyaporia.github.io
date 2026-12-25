import { useEffect,useRef,useState,type CSSProperties } from 'react';
import { useProgress } from '../state/ProgressContext';
import { CompletionParty,SoundToggle } from '../ui/Adventure';
import { Icon } from '../ui/Icon';
import {Emblem} from '../ui/Emblem';
import { playSound } from '../lib/sound';
import { TopicPreview } from '../primary/TopicPreview';
import { stableId } from '../primary/session';
import { browserStorage } from '../primary/sessionStore';
import { ToolView } from '../teach/tools/Tools';
import { Scratchpad } from '../ui/Scratchpad';
import {SpeakButton} from '../ui/SpeakButton';
import { MISSION_ROUNDS,missionById,missionsFor,type Mission } from './catalog';
import { makeMission } from './generate';
import { freshRun,readRun,writeRun,type MissionRun } from './session';
import '../teach/teach.css';
import {LevelPicker,useLevel,PractiseTabs} from '../primary/PrimaryHome';
import './missions.css';
export function MissionLibrary(){
 const {progress,scope}=useProgress(),{level,track,select}=useLevel();
 return <main className="learn-page puzzles" data-level={level}><PractiseTabs now="missions"/><header className="learn-top"><div><h1>Puzzles</h1><p>Build the answer with your hands. Four puzzles in each.</p></div><div className="level-row"><LevelPicker level={level} track={track} onSelect={select}/></div></header>
  <ol className="lesson-rows">{missionsFor(level,track).map((m,i)=>{const n=progress.nodes[`mission.${m.id}`],run=readRun(browserStorage(),scope,m),open=run&&!run.finishedAt;return <li key={m.id} className="lesson-row"><span className={`lesson-tile ${n?.bestStars===3?'is-mastered':n?.completions?'is-learned':open?'is-started':''}`} aria-hidden="true">{n?.bestStars===3?'★':n?.completions?'✓':i+1}</span><div><h3><a href={`#/missions/${m.id}`}>{m.title}</a></h3><p>{m.about}</p></div><div className="lesson-row-side"><TopicPreview kind={m.preview}/><span>{open?`Puzzle ${run.round+1} of 4`:n?.completions?`${n.bestStars} of 3 stars`:''}</span></div></li>;})}</ol>
  <nav className="home-more" aria-label="More"><a href="#/lab"><Icon name="bulb" size={20}/>Play freely in the Maths Lab</a></nav></main>;
}
function MissionGame({mission:m}:{mission:Mission}){
 const {progress,emit,scope}=useProgress(),sound=progress.settings.sound;
 const [run,setRun]=useState(()=>readRun(browserStorage(),scope,m)??freshRun(m)),[feedback,setFeedback]=useState(''),[saved,setSaved]=useState(true),heading=useRef<HTMLHeadingElement>(null);
 const [help,setHelp]=useState(run.hint);
 const p=makeMission(m,run.seed,run.round),stars=run.clean===MISSION_ROUNDS?3:2;
 const update=(next:MissionRun)=>{const r={...next,updatedAt:Date.now()};setRun(r);setSaved(writeRun(browserStorage(),scope,m,r));};
 useEffect(()=>{if(run.finishedAt&&(progress.nodes[`mission.${m.id}`]?.lastAt??0)<run.finishedAt)emit({id:stableId(`mission-complete|${run.id}`),at:run.finishedAt,kind:'session',stars,lessonId:`mission.${m.id}`});},[run.finishedAt,run.id,stars,m.id,emit]);
 function check(){if(run.checked)return;const ok=p.accepts(run.tool);playSound(ok?'correct':'retry',sound);setFeedback(ok?p.explanation:'Not quite yet. Adjust your model and try again.');update({...run,tries:run.tries+1,checked:ok,clean:run.clean+Number(ok&&run.tries===0&&!run.hint)});}
 function next(){if(!run.checked)return;if(run.round===MISSION_ROUNDS-1){update({...run,finishedAt:Date.now()});return;}const round=run.round+1;update({...run,round,tool:makeMission(m,run.seed,round).initial,checked:false,hint:false,tries:0});setFeedback('');setHelp(false);requestAnimationFrame(()=>heading.current?.focus());}
 return <main className="player mission-player" data-level={m.level}><header className="player-bar"><div className="player-bar-inner"><a href="#/missions" className="player-close" aria-label="Save and leave this mission"><Icon name="close" size={24}/></a><h1>{m.title}{!run.finishedAt&&<small>Puzzle {run.round+1} of {MISSION_ROUNDS}</small>}</h1><div className="player-bar-end"><SoundToggle compact/></div>
  {!run.finishedAt&&<div className="step-tiles" role="progressbar" aria-label="Mission progress" aria-valuemin={0} aria-valuemax={MISSION_ROUNDS} aria-valuenow={run.round+Number(run.checked)} aria-valuetext={`Puzzle ${run.round+1} of ${MISSION_ROUNDS}`}>{Array.from({length:MISSION_ROUNDS},(_,i)=><i key={i} className={i<run.round||i===run.round&&run.checked?'done':i===run.round?'now':''}/>)}</div>}</div></header>
 {run.finishedAt?<div className="finish"><CompletionParty/><article className="finish-card"><header className="finish-top"><Emblem happy/><div><h1>Mission complete</h1><p>You built all {MISSION_ROUNDS} models in {m.title}.</p></div></header><div className="finish-body"><div className="star-row" role="img" aria-label={`${stars} of 3 stars`}>{[0,1,2].map(i=><span key={i} className={i<stars?'on':''} style={{'--i':i} as CSSProperties}>★</span>)}</div><p>{run.clean} of {MISSION_ROUNDS} worked on the first check without a clue.</p><div className="finish-actions"><a className="btn-main" href="#/missions">Choose another mission</a><button className="btn-line" onClick={()=>{update(freshRun(m));setFeedback('');setHelp(false);}}>Play with new numbers</button></div></div></article></div>:<>
 <div className="player-body"><section className="stage-card mission-workspace"><div className="mission-question"><h1 ref={heading} tabIndex={-1}>{p.prompt}</h1><SpeakButton text={p.prompt} label="Listen to the mission"/></div><div className={`mission-tool ${run.checked?'is-solved':''}`}><ToolView tool={run.tool} onChange={run.checked?undefined:tool=>{update({...run,tool});setFeedback('');}}/></div>
 {!run.checked&&<div className="mission-help"><button className="link-btn" aria-expanded={help} aria-controls="mission-help-panel" onClick={()=>setHelp(v=>!v)}>Need help? <span aria-hidden="true">{help?'−':'+'}</span></button></div>}
 {help&&!run.checked&&<div id="mission-help-panel" className="mission-help-panel"><div className="mission-help-options">
 {!run.hint&&<button className="btn btn-soft" data-hint="true" onClick={()=>update({...run,hint:true,hints:run.hints+Number(!run.hint)})}><Icon name="bulb"/>Give me a clue</button>}
 <button className="link-btn" onClick={()=>{update({...run,tool:p.initial});setFeedback('');}}>Start the model again</button></div>
 {run.hint&&<p className="mission-clue" role="status">{p.hint}</p>}
 {m.level>=3&&<Scratchpad storageKey={`mission:${m.id}:${run.id}:${run.round}`}/>}</div>}
 <div className={`mission-feedback ${run.checked?'success':feedback?'retry':''}`} role="status" aria-live="polite">{run.checked?<><Icon name="check"/><span>{p.explanation}</span></>:feedback}</div>
 {!saved&&<p className="mission-save-warning" role="status">This browser could not save your place. Keep this page open to continue.</p>}
 </section></div><nav className="player-foot" aria-label="Mission"><div className="player-foot-inner"><span className="stage-need"/>{run.checked?<button className="btn-main" onClick={next}>{run.round===MISSION_ROUNDS-1?'Finish mission':'Next puzzle'}</button>:<button className="btn-main" data-no-tap="true" onClick={check}>Check</button>}</div></nav></>}

 </main>;
}
export function MissionScreen({id}:{id:string}){const m=missionById(id);return m?<MissionGame key={m.id} mission={m}/>:<main className="teach"><h1>We could not find that mission.</h1><a className="btn" href="#/missions">See all missions</a></main>;}
