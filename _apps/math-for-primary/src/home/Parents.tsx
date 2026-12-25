import type {Track} from '../school/curriculum';
import {Band} from '../primary/PrimaryHome';
import {activitiesFor} from '../primary/catalog';
import {lessonsForLevel} from '../teach/index';
import {reviewDue} from '../teach/progress';
import {VOICE} from '../teach/voice';
import {lessonDone} from '../journey/topics';
import {readWorld} from '../explore/save';
import {useProgress} from '../state/ProgressContext';
import {PlayTime} from './Battery';
import './parents.css';

const DAY=86400000,sgDay=(at:number)=>new Date(at+8*3600000).toISOString().slice(0,10);
/** One page for a parent: what was done this week, what was hard, and what to do next. Everything comes from this child's saved progress. */
export function Parents(){
 const {progress,scope}=useProgress(),world=readWorld(scope,0),level=progress.primary?.selection?.level??1,track:Track=level<5?'standard':progress.primary?.selection?.track??'standard',now=Date.now(),name=progress.profile.name&&progress.profile.name!=='Explorer'?progress.profile.name:'Your child';
 const lessons=lessonsForLevel(level,track),node=(id:string)=>progress.nodes[`learn.${id}`],every=[...new Map([1,2,3,4,5,6].flatMap(n=>[...lessonsForLevel(n,'standard'),...(n>4?lessonsForLevel(n,'foundation'):[])]).map(l=>[l.id,l])).values()],recent=every.filter(l=>node(l.id)?.completions&&now-node(l.id).lastAt<7*DAY).sort((a,b)=>node(b.id).lastAt-node(a.id).lastAt),done=lessons.filter(l=>lessonDone(progress,l)).length;
 const week=Array.from({length:7},(_,i)=>now-(6-i)*DAY).map(at=>({at,on:(progress.practiceDates??[]).includes(sgDay(at))||!!world.log[sgDay(at)]?.[1]})),drive=Array.from({length:7},(_,i)=>world.log[sgDay(now-i*DAY)]??[0,0]).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]]),days=week.filter(d=>d.on).length;
 const work=activitiesFor(level,track).flatMap(a=>{const r=progress.primary?.activities[a.id];return r?.attempts?[{a,r}]:[];}),answered=work.reduce((n,w)=>n+w.r.attempts,0),first=work.reduce((n,w)=>n+w.r.firstTry,0);
 const hard=[...lessons.filter(l=>node(l.id)?.completions&&node(l.id).lastStars===1).map(l=>({title:l.title,href:`#/teach/${l.id}/review`,why:'1 star last time'})),...work.filter(w=>w.r.attempts>=4&&w.r.firstTry/w.r.attempts<.5).sort((x,y)=>x.r.firstTry/x.r.attempts-y.r.firstTry/y.r.attempts).map(w=>({title:w.a.title,href:`#/activity/${w.a.id}`,why:`${w.r.firstTry} of ${w.r.attempts} right first time`}))].slice(0,4);
 const due=lessons.filter(l=>reviewDue(progress,l).due).slice(0,2),next=lessons.find(l=>!lessonDone(progress,l)),talk=recent[0]??every.filter(l=>node(l.id)?.completions).at(-1);
 const sum=(from:number)=>Array.from({length:7},(_,i)=>world.log[sgDay(now-(from+i)*DAY)]??[0,0]).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]]),before=sum(7),share=(q:number[])=>Math.round(100*q[0]/q[1]),today=sgDay(now),better=world.miss.filter(m=>m.ok>=2&&m.due>=today).map(m=>m.t),still=world.miss.filter(m=>m.ok<2).sort((a,b)=>a.ok-b.ok).map(m=>m.t),few=(l:string[])=>[...new Set(l)].slice(0,5);
 return <main className="learn-page parents" data-level={level}><Band/><header className="learn-top"><div><h1>{name}’s week</h1><p>Primary {level}{track==='foundation'?' Foundation':''}. For parents.</p></div></header>
  <section className="week" aria-label={`Practised on ${days} of the last 7 days`}>{week.map(d=><span key={d.at} className={d.on?'on':''}><i aria-hidden="true">{d.on?'★':''}</i>{new Date(d.at).toLocaleDateString('en-SG',{weekday:'short',timeZone:'Asia/Singapore'})}</span>)}</section>
  <ul className="facts"><li><b>{days}</b>{days===1?'day':'days'} of practice this week</li><li><b>{recent.length}</b>{recent.length===1?'lesson':'lessons'} finished this week</li><li><b>{done} of {lessons.length}</b>lessons done this year</li>{answered>=10&&<li><b>{Math.round(100*first/answered)}%</b>right first time, from {answered.toLocaleString('en-SG')} answers</li>}{drive[1]>0&&<li><b>{drive[0]} of {drive[1]}</b>right on the world map this week</li>}</ul>
  {(better.length>0||still.length>0||before[1]>=10&&drive[1]>=10)&&<section className="grown"><h2>This week’s summary</h2>{before[1]>=10&&drive[1]>=10&&<p>On the world map, <b>{share(drive)}%</b> of answers were right this week. Last week it was <b>{share(before)}%</b>.</p>}<div>{better.length>0&&<div className="is-better"><h3>Got better</h3><ul>{few(better).map(t=><li key={t}>{t}</li>)}</ul><p>Wrong at first, then right twice on different days.</p></div>}{still.length>0&&<div><h3>Still practising</h3><ul>{few(still).map(t=><li key={t}>{t}</li>)}</ul><p>These questions come back by themselves inside the missions.</p></div>}</div></section>}
  <div className="parents-two"><section><h2>What to do next</h2><ul className="todo">{due.map(l=><li key={l.id}><a href={`#/teach/${l.id}/review`}><b>Look again: {l.title}</b><span>A short check, so that it is not forgotten</span></a></li>)}{next?<li><a href={`#/teach/${next.id}`}><b>{next.title}</b><span>The next lesson, about 10 minutes</span></a></li>:<li><a href="#/papers"><b>Make a paper</b><span>Every lesson is done</span></a></li>}</ul></section>
   <section><h2>What was hard</h2>{hard.length?<ul className="todo is-hard">{hard.map(h=><li key={h.href}><a href={h.href}><b>{h.title}</b><span>{h.why}</span></a></li>)}</ul>:<p>{answered||done?'Nothing stands out. That is a good sign.':'Nothing yet. Come back after a few lessons.'}</p>}</section></div>
  {talk&&<section className="talk"><h2>Talk about it</h2><p>Ask: “Can you show me <b>{talk.title.replace(/[?.!]$/,'').toLowerCase()}</b>?”</p><p>The idea to listen for: {VOICE.get(talk.id)?.idea??talk.objective}</p></section>}
  <PlayTime scope={scope}/>
  <p className="small">This page uses only what is saved for this child{progress.profile.name?'':', and no name has been given'}. Stars show practice here. They are not a school mark. <a href="#/about/passport">Move progress to another device</a></p></main>;
}
