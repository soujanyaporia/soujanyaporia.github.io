import { useState } from 'react';
import { useProgress } from '../state/ProgressContext';
import { useAccount } from '../school/AccountContext';
import type { Track } from '../school/curriculum';
import { readRun } from '../playground/session';
import { learningRewards } from '../teach/rewards';
import { readAttempts,reviewDue } from '../teach/progress';
import { browserStorage } from '../primary/sessionStore';
import { activityBand } from '../primary/progress';
import { lessonsForLevel } from '../teach/index';
import { Band } from '../primary/PrimaryHome';
import { Passport } from '../home/Passport';
import { learningSummary } from './learningSummary';
export function LearningProgress(){
 const {progress,emit,scope,syncStatus}=useProgress(),{user}=useAccount(),rewards=learningRewards(progress);
 const [view,setView]=useState<'lessons'|'activities'|'missions'>('lessons'),[filter,setFilter]=useState<'all'|'started'|'finished'>('all'),[limit,setLimit]=useState(60);
 const level=progress.primary?.selection?.level??1,track=level<5?'standard':progress.primary?.selection?.track??'standard',s=learningSummary(progress,level,track),attempts=readAttempts(browserStorage(),scope);
 function select(n:number,t:Track=track){emit({id:crypto.randomUUID(),at:Date.now(),kind:'primary_selection',level:n,track:n<5?'standard':t});}
 const rows=view==='lessons'?s.lessons.map(l=>{const n=progress.nodes[`learn.${l.id}`],started=!!attempts[l.id]||!!n;return {id:l.id,title:l.title,done:!!n?.completions,started,stars:n?.bestStars??0,href:`#/teach/${l.id}`,detail:n?.completions?`Completed ${n.completions} time${n.completions===1?'':'s'}`:started?'In progress on this device':'Not started'};}):view==='activities'?s.activities.map(a=>{const r=progress.primary.activities[a.id];return {id:a.id,title:a.title,done:!!r?.sessions,started:!!r?.attempts,stars:r?.stars??0,href:`#/activity/${a.id}`,detail:r?.attempts?`${r.firstTry} of ${r.attempts} right first time, ${activityBand(r).toLowerCase()}`:'Not started'};}):s.missions.map(m=>{const n=progress.nodes[`mission.${m.id}`],run=readRun(browserStorage(),scope,m);return {id:m.id,title:m.title,done:!!n?.completions,started:!!n||!!run,stars:n?.bestStars??0,href:`#/missions/${m.id}`,detail:run&&!run.finishedAt?`Puzzle ${run.round+1} of 4`:n?.completions?'All four puzzles solved':'Not started'};});
 const shown=rows.filter(r=>filter==='all'||(filter==='started'?r.started&&!r.done:r.done)),reviews=s.lessons.filter(l=>reviewDue(progress,l).due).slice(0,3);
 const years=([1,2,3,4,5,6] as const).map(n=>{const all=lessonsForLevel(n,n<5?'standard':track),done=all.filter(l=>progress.nodes[`learn.${l.id}`]?.completions).length;return {n,done,total:all.length};});
 return <main className="learn-page progress-page" data-level={level}><Band/><header className="learn-top"><div><h1>My stars</h1><p>{rewards.streak>1?`${rewards.streak} days in a row. `:''}{progress.totals.attempted?`${progress.totals.attempted.toLocaleString('en-SG')} questions answered, ${progress.totals.stars} stars.`:'Finish a lesson and its tile lights up.'}</p></div></header>
 <div className="year-wall" role="group" aria-label="Choose a year">{years.map(y=><button key={y.n} type="button" data-level={y.n} aria-pressed={y.n===level} aria-label={`Primary ${y.n}: ${y.done} of ${y.total} lessons finished`} onClick={()=>select(y.n,track)}><b aria-hidden="true">{y.n}</b><i aria-hidden="true"><u style={{width:`${100*y.done/y.total}%`}}/></i><span>{y.done} of {y.total}</span></button>)}</div>
 {level>=5&&<div className="track-pick" role="group" aria-label="Curriculum path">{(['standard','foundation'] as const).map(t=><button key={t} type="button" aria-pressed={t===track} onClick={()=>select(level,t)}>{t==='standard'?'Standard':'Foundation'}</button>)}</div>}
 <Passport level={level} track={track}/>
 {reviews.length>0&&<section className="learn-flag review"><h2>Look again</h2><span>A few quick questions on each</span><ul>{reviews.map(l=><li key={l.id}><a href={`#/teach/${l.id}/review`}>{l.title}</a></li>)}</ul></section>}
 <div className="home-section-head progress-head"><h2>Primary {level}{track==='foundation'?' Foundation':''}</h2><label>Show <select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">Everything</option><option value="started">In progress</option><option value="finished">Finished</option></select></label></div>
 <nav className="topic-choices" aria-label="Type of work">{(['lessons','activities','missions'] as const).map(v=><button key={v} type="button" aria-pressed={v===view} onClick={()=>{setView(v);setFilter('all');}}>{v==='activities'?'Practice':v[0].toUpperCase()+v.slice(1)}: {(v==='lessons'?s.finishedLessons:v==='activities'?s.finishedActivities:s.finishedMissions).length} of {s[v].length}</button>)}</nav>
 <p className="sr-only" role="status">{shown.length} shown</p>
 <ol className="lesson-rows">{shown.slice(0,limit).map((r,i)=><li key={r.id} className="lesson-row"><span className={`lesson-tile ${r.done?r.stars===3?'is-mastered':'is-learned':r.started?'is-started':''}`} aria-hidden="true">{r.done?r.stars===3?'★':'✓':i+1}</span><div><h3><a href={r.href}>{r.title}</a></h3><p>{r.detail}</p></div><div className="lesson-row-side"><span>{r.done?`${r.stars} of 3 stars`:r.started?'In progress':''}</span></div></li>)}</ol>
 {shown.length>limit&&<button type="button" className="btn-line skill-more" onClick={()=>setLimit(n=>n+60)}>Show more</button>}
 {!shown.length&&<section className="lesson-none"><h2>Nothing here yet</h2><p>{filter==='finished'?'Finished':'Unfinished'} work will show up here.</p><button className="btn-line" onClick={()=>setFilter('all')}>Show everything</button></section>}
 <footer className="app-note progress-foot"><p><strong>For grown-ups:</strong> stars show practice in this app. They are not a formal assessment. {user?.role==='student'?'Finished work is saved to the school account. Unfinished lessons and missions stay on this device.':'Guest progress stays in this browser unless you save or move it.'} {syncStatus}</p><p>{rewards.xp} XP, {rewards.gems} gems. <a href="#/about/passport">Move my progress</a> · <a href="#/coverage">Syllabus coverage</a> · <a href="#/legacy-progress">Original skills, badges and settings</a></p></footer></main>;
}
