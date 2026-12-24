import {useMemo} from 'react';
import type {TileState} from '../ui/Mosaic';
import {World3D} from '../game3d/World3D';
import {byTopic} from '../journey/topics';
import {activitiesFor,type Activity} from './catalog';
import {CURRICULUM_SKILLS,type Track} from '../school/curriculum';
import {useAccount} from '../school/AccountContext';
import {useProgress} from '../state/ProgressContext';
import {useSessions} from './SessionContext';
import {resumePosition} from './session';
import {browserStorage} from './sessionStore';
import {activityBand} from './progress';
import {TopicPreview} from './TopicPreview';
import {practiceTopicHref,topicPracticeChoices} from './topicPractice';
import {lessonsForLevel,type LessonMeta} from '../teach/index';
import {lessonState,readAttempts,reviewDue} from '../teach/progress';
import {VOICE} from '../teach/voice';
import './primary.css';

const kv=browserStorage();
const skillTitle=(a:Activity)=>CURRICULUM_SKILLS.find(s=>s.id===a.skillIds[0])?.title??a.title;
export {byTopic};
/** Each lesson's tile for the signed-in pupil or guest on this device. */
export function useLessonTiles(){
 const {progress,scope}=useProgress(),attempts=readAttempts(kv,scope);
 return (l:LessonMeta):TileState=>{const saved=attempts[l.id],open=saved?.mode==='learn'&&saved.completedAt===null?saved:undefined,state=lessonState(progress,l,open);return (state==='learned'||state==='mastered')&&reviewDue(progress,l).due?'due':state;};
}
export function LevelPicker({level,track,onSelect}:{level:number;track:Track;onSelect:(level:number,track:Track)=>void}){
 return <><div className="level-pick" role="group" aria-label="Choose your primary level">{[1,2,3,4,5,6].map(n=><button key={n} type="button" aria-pressed={n===level} aria-label={`Primary ${n}`} onClick={()=>onSelect(n,track)}>P{n}</button>)}</div>
 {level>=5&&<div className="track-pick" role="group" aria-label="Curriculum path">{(['standard','foundation'] as Track[]).map(t=><button key={t} type="button" aria-pressed={track===t} onClick={()=>onSelect(level,t)}>{t==='standard'?'Standard':'Foundation'}</button>)}</div>}</>;
}
export function useLevel(){
 const {classes}=useAccount(),{progress,emit}=useProgress(),chosen=progress.primary?.selection,level=chosen?.level??classes[0]?.level??1;
 const track:Track=level<5?'standard':chosen?.track??(classes[0]?.track==='foundation'?'foundation':'standard');
 return {level,track,select:(n:number,t:Track)=>emit({id:crypto.randomUUID(),at:Date.now(),kind:'primary_selection',level:n,track:n<5?'standard':t})};
}
/** Practice in one place. The same tabs sit on top of each kind. */
export function PractiseTabs({now}:{now:'daily'|'papers'|'skills'|'missions'}){
 return <nav className="practise-tabs" aria-label="Kinds of practice">{([['daily','Daily six'],['skills','One skill'],['missions','Puzzles'],['papers','Papers']] as const).map(([k,t])=><a key={k} href={`#/${k}`} aria-current={k===now?'page':undefined}>{t}</a>)}</nav>;
}
/** One skill at a time: eight questions on a single idea. */
export function SkillsPage(){
 const {progress}=useProgress(),{unfinished}=useSessions(),{level,track,select}=useLevel();
 const activities=activitiesFor(level,track),records=progress.primary?.activities??{},skills=activities.filter(a=>a.kind!=='paper'&&a.kind!=='daily'),openBy=new Map(unfinished.map(s=>[s.activityId,s]));
 return <main className="learn-page" data-level={level}><PractiseTabs now="skills"/><header className="learn-top"><div><h1>One skill</h1><p>Eight questions on a single idea.</p></div><div className="level-row"><LevelPicker level={level} track={track} onSelect={select}/></div></header>
   <ul className="skill-list">{skills.map(a=>{const s=openBy.get(a.id),r=records[a.id];return <li key={a.id}><a href={`#/activity/${a.id}`}><TopicPreview kind={a.kind}/><span><strong>{a.title}</strong><small>{s?`Carry on at question ${resumePosition(s)+1}`:r?.attempts?activityBand(r):skillTitle(a)}</small></span></a></li>;})}</ul>
  </main>;
}
/** Home is the game: one road through the year, with every lesson on it. */
export function PrimaryHome(){
 const {user}=useAccount(),{progress,scope}=useProgress(),{level,track,select}=useLevel(),tile=useLessonTiles();
 const lessons=lessonsForLevel(level,track),stateOf=new Map(lessons.map(l=>[l.id,tile(l)])),topics=new Set(topicPracticeChoices(activitiesFor(level,track)).map(t=>t.code));
 const next=lessons.find(l=>stateOf.get(l.id)==='started')??lessons.find(l=>stateOf.get(l.id)==='new')??lessons.find(l=>stateOf.get(l.id)==='due')??lessons[lessons.length-1],name=user?.name||progress.profile.name;
 const key=lessons.map(l=>stateOf.get(l.id)).join(),zones=useMemo(()=>byTopic(lessons).map(g=>({code:g.code,title:g.title,practise:topics.has(g.code)?practiceTopicHref(level,track,g.code):null,levels:g.lessons.map(l=>({id:l.id,title:l.title,idea:VOICE.get(l.id)?.idea??l.objective,state:stateOf.get(l.id)!,stars:progress.nodes[`learn.${l.id}`]?.bestStars??0}))})),[level,track,key]);
 return <main className="home game-home" data-level={level}><h1 className="sr-only">{name?`Hello, ${name}. `:''}Primary {level}{track==='foundation'?' Foundation':''} maths</h1>
  <div className="game-year"><LevelPicker level={level} track={track} onSelect={select}/></div>
  <World3D key={`${level}:${track}`} year={`${level}:${track}`} zones={zones} next={next.id} scope={scope} kv={kv} yearName={`P${level}`} picker={<LevelPicker level={level} track={track} onSelect={select}/>}/>
 </main>;
}
