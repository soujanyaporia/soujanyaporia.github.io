import {lazy,Suspense,useMemo,useState} from 'react';
import {gradePath,papersPath,syllabusPath} from '../seo/paths';
import type {TileState} from '../ui/Mosaic';
import {World3D,themeKey} from '../game3d/World3D';
import {Arrival} from '../home/Arrival';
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
import {PRACTICE_TOPIC_NAMES,practiceTopicHref,topicPracticeChoices} from './topicPractice';
import {themeOf} from '../game3d/themes';
import {Photo} from '../home/Story';
import {lessonsForLevel,type LessonMeta} from '../teach/index';
import {lessonState,readAttempts,reviewDue} from '../teach/progress';
import {VOICE} from '../teach/voice';
import './primary.css';
import '../home/sheet.css';
import '../explore/explore.css';

const kv=browserStorage(),Explore=lazy(()=>import('../explore/Explore').then(m=>({default:m.Explore})));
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
/** The top of every page outside the game: the child's own world, so that it still feels like one place. */
export function Band(){
 const {scope}=useProgress();return <div className="band" aria-hidden="true"><Photo id={themeOf(kv?.getItem(themeKey(scope))).id} eager/></div>;
}
/** Practice in one place. The same tabs sit on top of each kind. */
export function PractiseTabs({now}:{now:'daily'|'papers'|'skills'|'missions'}){
 return <><Band/><nav className="practise-tabs" aria-label="Kinds of practice">{([['daily','Six a day'],['skills','One skill'],['missions','Puzzles'],['papers','Papers']] as const).map(([k,t])=><a key={k} href={`#/${k}`} aria-current={k===now?'page':undefined}>{t}</a>)}</nav></>;
}
/** The pages that can be read, printed and sent to somebody else, for this year. */
export function ReadingLinks({level,track}:{level:number;track:Track}){const t=level<5?'standard':track,n=`P${level}${t==='foundation'?' Foundation':''}`;return <nav className="reading-links" aria-label={`${n} pages to read or print`}><h2>To read or print</h2><p><a href={papersPath(level,t)}>{n} practice paper with answers</a><a href={gradePath(level,t)}>{n} questions with answers</a><a href={syllabusPath(level,t)}>What {n} covers</a></p></nav>;}
/** One skill at a time, in the order of the syllabus. Every skill of the year is here. */
export function SkillsPage(){
 const {progress}=useProgress(),{unfinished}=useSessions(),{level,track,select}=useLevel();
 const activities=activitiesFor(level,track),records=progress.primary?.activities??{},skills=activities.filter(a=>a.kind!=='daily'&&(a.kind!=='paper'||a.onlySkill)),openBy=new Map(unfinished.map(s=>[s.activityId,s]));
 const groups=new Map<string,Activity[]>();for(const a of skills){const code=a.skillIds[0].split('.')[2];groups.set(code,[...(groups.get(code)??[]),a]);}
 const order=[...new Set(CURRICULUM_SKILLS.filter(s=>s.level===level&&s.track===track).map(s=>s.id.split('.')[2]))];
 return <main className="learn-page" data-level={level}><PractiseTabs now="skills"/><header className="learn-top"><div><h1>One skill</h1><p>Pick the one thing you want to get better at.</p></div><div className="level-row"><LevelPicker level={level} track={track} onSelect={select}/></div></header>
   {[...groups].sort((a,b)=>(order.indexOf(a[0])+99)%99-(order.indexOf(b[0])+99)%99).map(([code,list])=><section className="skill-group" key={code} aria-labelledby={`skills-${code}`}><h2 id={`skills-${code}`}>{PRACTICE_TOPIC_NAMES[code]??code}</h2>
   <ul className="skill-list">{list.map(a=>{const s=openBy.get(a.id),r=records[a.id];return <li key={a.id}><a href={`#/activity/${a.id}`}><TopicPreview kind={a.onlySkill?PREVIEW[code]??'place':a.kind}/><span><strong>{a.title}</strong>{(s||r?.attempts)?<small>{s?`Carry on at question ${resumePosition(s)+1}`:activityBand(r!)}</small>:null}</span></a></li>;})}</ul></section>)}
  <ReadingLinks level={level} track={track}/></main>;
}
/** A small picture for skills that have no game of their own. */
const PREVIEW:Record<string,Activity['kind']>={WN:'place',AS:'add',MD:'multiply',FACT:'factor',FRAC:'fractionShade',MONEY:'money',DEC:'decimalPlace',PCT:'percent',RATE:'rate',RATIO:'ratio',ALG:'algebra',LENGTH:'length',MEASURE:'unitConvert',TIME:'clock',AREA:'area',VOL:'volume',ANGLE:'angleType',LINES:'parallel',SYM:'symmetry',SHAPE:'shape',SOLID:'solid',CIRCLE:'circle',GRAPH:'barGraph',AVG:'average'};
/** Has the game greeted this person since the page was opened? */
let greeted=false;
/** The app opens on the lessons: one road through the year. Play is the big map. Someone new is welcomed first, whichever door they take. */
export function PrimaryHome({welcome=false,play=false}:{welcome?:boolean;play?:boolean}){
 const {user}=useAccount(),{progress,emit}=useProgress(),now=useLevel(),known=!!user||!!progress.primary?.selection||progress.totals.attempted>0,[arriving,setArriving]=useState(false);
 if((welcome||!known)&&!arriving)return <Arrival resume={known?`P${now.level}${now.track==='foundation'?' Foundation':''}`:undefined} onGo={(level,track)=>{setArriving(true);greeted=true;window.scrollTo(0,0);emit({id:crypto.randomUUID(),at:Date.now(),kind:'primary_selection',level,track});if(welcome)window.location.hash='#/';}}/>;
 return <Road arriving={arriving&&!play} play={play}/>;
}
function Road({arriving,play}:{arriving:boolean;play:boolean}){
 const {user}=useAccount(),{progress,scope}=useProgress(),{level,track,select}=useLevel(),tile=useLessonTiles(),[hello]=useState(()=>{const first=!greeted;greeted=true;return first;});
 const lessons=lessonsForLevel(level,track),stateOf=new Map(lessons.map(l=>[l.id,tile(l)])),topics=new Set(topicPracticeChoices(activitiesFor(level,track)).map(t=>t.code));
 const next=lessons.find(l=>stateOf.get(l.id)==='started')??lessons.find(l=>stateOf.get(l.id)==='new')??lessons.find(l=>stateOf.get(l.id)==='due')??lessons[lessons.length-1],name=user?.name||progress.profile.name;
 const key=lessons.map(l=>stateOf.get(l.id)).join(),zones=useMemo(()=>byTopic(lessons).map(g=>({code:g.code,title:g.title,practise:topics.has(g.code)?practiceTopicHref(level,track,g.code):null,levels:g.lessons.map(l=>({id:l.id,title:l.title,idea:VOICE.get(l.id)?.idea??l.objective,state:stateOf.get(l.id)!,stars:progress.nodes[`learn.${l.id}`]?.bestStars??0}))})),[level,track,key]);
 if(play)return <main className="home game-home" data-level={level}><h1 className="sr-only">{name?`Hello, ${name}. `:''}Primary {level}{track==='foundation'?' Foundation':''} maths</h1><Suspense fallback={<section className="game"/>}><Explore level={level} track={track} lesson={{id:next.id,title:next.title}} picker={<LevelPicker level={level} track={track} onSelect={select}/>}/></Suspense></main>;
 return <main className="home game-home" data-level={level}><h1 className="sr-only">{name?`Hello, ${name}. `:''}Primary {level}{track==='foundation'?' Foundation':''} maths</h1>
  <World3D key={`${level}:${track}`} year={`${level}:${track}`} zones={zones} next={next.id} scope={scope} kv={kv} yearName={`P${level}`} arriving={arriving} aloud={level<=2} hello={hello?`${name&&name!=='Explorer'?`Welcome back, ${name}!`:'Welcome back!'} Ready to drive on?`:undefined} picker={<LevelPicker level={level} track={track} onSelect={select}/>}/>
 </main>;
}
