import {useState} from 'react';
import {Icon} from '../ui/Icon';
import {TILE_WORDS} from '../ui/Mosaic';
import {byTopic,LevelPicker,useLessonTiles,useLevel} from '../primary/PrimaryHome';
import {browserStorage} from '../primary/sessionStore';
import {useProgress} from '../state/ProgressContext';
import {lessonsForLevel} from './index';
import {matchesLesson} from './learningUi';
import {readAttempts} from './progress';
import {VOICE} from './voice';
import {useWorld} from '../journey/Journey';
import {arrived,currentTopic,placeFor} from '../journey/themes';
import {Scene} from '../journey/Scene';
import {journeyTopics} from '../journey/topics';
import './teach.css';

const kv=browserStorage();
/** Every lesson for a year, in teaching order. One row per lesson: what it is called, its big idea, and the way in. */
export function LearnIndex(){
 const {scope,progress}=useProgress(),world=useWorld(),{level,track,select}=useLevel(),tile=useLessonTiles(),[query,setQuery]=useState('');
 const attempts=readAttempts(kv,scope),lessons=lessonsForLevel(level,track),number=new Map(byTopic(lessons).flatMap(g=>g.lessons.map((l,i)=>[l.id,i+1] as const)));
 const found=lessons.filter(l=>matchesLesson(l,query)||(VOICE.get(l.id)?.idea.toLowerCase().includes(query.trim().toLowerCase())??false)),due=lessons.filter(l=>tile(l)==='due');
 const resume=lessons.filter(l=>{const a=attempts[l.id];return a&&a.completedAt===null&&(a.stage>0||Object.keys(a.items).length>0);}).sort((a,b)=>attempts[b.id].updatedAt-attempts[a.id].updatedAt)[0];
 const stops=journeyTopics(progress,level,track),stop=new Map(stops.map((t,i)=>[t.code,{place:placeFor(world.art,i,stops.length),shown:arrived(t.done,t.total)}]));
 const at=currentTopic(stops),here=placeFor(world.art,at,stops.length);
 return <main className="learn-page" data-level={level} style={world.style}>
  <header className="learn-top learn-hero">{here&&<Scene place={here} shown={arrived(stops[at].done,stops[at].total)}/>}<div><h1>Learn</h1><p>Primary {level}{track==='foundation'?' Foundation':''}: {lessons.length} lessons, about ten minutes each.</p></div><div className="level-row"><LevelPicker level={level} track={track} onSelect={(n,t)=>{select(n,t);setQuery('');}}/></div></header>
  <label className="learn-search"><span className="sr-only">Find a lesson</span><Icon name="search" size={23}/><input type="search" value={query} placeholder="Find a lesson: fractions, time, angles…" onChange={e=>setQuery(e.target.value)}/></label>
  {!query.trim()&&resume&&<section className="learn-flag" aria-label="Carry on"><h2>{resume.title}</h2><a className="btn-main" href={`#/teach/${resume.id}${attempts[resume.id].mode==='learn'?'':'/'+attempts[resume.id].mode}`}>Carry on</a></section>}
  {!query.trim()&&due.length>0&&<section className="learn-flag review" aria-label="Ready to look at again"><h2>Look again</h2><span>A few quick questions on each</span><ul>{due.map(l=><li key={l.id}><a href={`#/teach/${l.id}/review`}>{l.title}</a></li>)}</ul></section>}
  <p className="sr-only" role="status">{query.trim()?`${found.length} lessons found`:''}</p>
  {byTopic(found).map(g=><section className="lesson-group" key={g.code} aria-labelledby={`topic-${g.code}`}><header>{stop.get(g.code)?.place&&<span className="lesson-group-scene"><Scene place={stop.get(g.code)!.place!} shown={stop.get(g.code)!.shown}/></span>}<h2 id={`topic-${g.code}`}>{g.title}</h2><span>{g.lessons.length} {g.lessons.length===1?'lesson':'lessons'}</span></header>
   <ol className="lesson-rows">{g.lessons.map(l=>{const state=tile(l);return <li key={l.id} className="lesson-row"><span className={`lesson-tile is-${state}`} aria-hidden="true">{state==='mastered'?'★':state==='learned'?'✓':state==='due'?'↻':number.get(l.id)}</span><div><h3><a href={`#/teach/${l.id}`}>{l.title}<span className="sr-only">, {TILE_WORDS[state]}</span></a></h3><p>{VOICE.get(l.id)?.idea}</p></div>
    <div className="lesson-row-side"><span>{l.minutes} min</span><a href={`#/watch/${l.id}`}>Watch<span className="sr-only">: {l.title}</span></a><a href={`#/teach/${l.id}/challenge`}>Challenge<span className="sr-only">: {l.title}</span></a></div></li>;})}</ol></section>)}
  {!found.length&&<section className="lesson-none"><h2>No lesson matches “{query.trim()}”</h2><p>Try a shorter word, or look in another level.</p><button type="button" className="btn-line" onClick={()=>setQuery('')}>Show every P{level} lesson</button></section>}
  <nav className="home-more" aria-label="For adults"><a href="#/coverage">Syllabus coverage</a><a href={`#/guide/${(resume??lessons[0]).id}`}>Lesson notes for adults</a></nav>
  <p className="app-note">Made with the help of AI. Ask a teacher or parent if something looks wrong.</p>
 </main>;
}
