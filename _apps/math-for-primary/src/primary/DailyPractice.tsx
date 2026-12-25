import {useEffect,useRef,useState,type FormEvent} from 'react';
import {still} from '../game3d/World3D';
import type {Track} from '../school/curriculum';
import {useProgress} from '../state/ProgressContext';
import {ACTIVITIES} from './catalog';
import {DAILY_DAYS,DAILY_QUESTIONS,dailyId,dailyPlanDay,dailyTopics,firstDayForTopic,nextDailyDay} from './dailyCalendar';
import {useSessions} from './SessionContext';
import {resumePosition} from './session';
import {LevelPicker,useLevel,PractiseTabs} from './PrimaryHome';
import './daily.css';

export function DailyPractice(){
 const {level,track,select}=useLevel();
 return <main className="learn-page daily" data-level={level}><PractiseTabs now="daily"/>
  <header className="learn-top"><div><h1>Six a day</h1><p>Six questions. That is all for today.</p></div><div className="level-row"><LevelPicker level={level} track={track} onSelect={select}/></div></header>
  <DailyPath key={`${level}-${track}`} level={level} track={track}/>
 </main>;
}

function DailyPath({level,track}:{level:number;track:Track}){
 const {progress}=useProgress(),{unfinished,get}=useSessions(),records=progress.primary?.activities??{};
 const recommended=nextDailyDay(level,track,records,unfinished);
 const [picked,setPicked]=useState<number|null>(null),[jump,setJump]=useState('');
 const day=picked??recommended,plan=dailyPlanDay(level,track,day,ACTIVITIES)!;
 const topics=dailyTopics(level,track,ACTIVITIES),session=get(plan.id),open=unfinished.find(s=>s.activityId===plan.id);
 const complete=!!records[plan.id]?.sessions||!!session&&(session.completedAt!==null||session.results.length>=session.count);
 const completed=Array.from({length:DAILY_DAYS},(_,i)=>dailyId(level,track,i+1)).filter(id=>records[id]?.sessions).length;
 const answered=session?.results.length??0;
 useEffect(()=>setJump(String(day)),[day]);
 const choose=(n:number)=>setPicked(Math.max(1,Math.min(DAILY_DAYS,n)));
 function jumpToDay(e:FormEvent){e.preventDefault();const n=Number(jump);if(Number.isInteger(n)&&n>=1&&n<=DAILY_DAYS)window.location.hash=`#/activity/${dailyId(level,track,n)}`;}
 /** Show the first day of a topic in the big card, and bring the card into view. */
 const card=useRef<HTMLElement>(null);
 const topic=(code:string)=>{choose(firstDayForTopic(level,track,code,ACTIVITIES));card.current?.scrollIntoView({block:'center',behavior:still()?'auto':'smooth'});};
 const TERM=DAILY_DAYS/4,termStart=(plan.term-1)*TERM+1;
 return <>
  <section className="daily-today" ref={card} aria-labelledby="daily-title"><span className="daily-number" aria-hidden="true">{day}</span>
   <div><p>Day {day}{day===recommended&&!complete?', your next one':''}</p><h2 id="daily-title">{plan.review?'Mix and remember':plan.topic.title}</h2>
    <p>{complete?'Finished. You can open it again or try new questions.':open?`You are on question ${resumePosition(open)+1}. Your place is saved.`:plan.review?'A little of everything from this week and before.':'Six questions. A clue is there whenever you want one.'}</p></div>
   <div className="daily-go"><div className="daily-six" role="img" aria-label={`${Math.min(answered,DAILY_QUESTIONS)} of ${DAILY_QUESTIONS} questions answered`}>{Array.from({length:DAILY_QUESTIONS},(_,i)=><i key={i} className={i<answered?'done':''}/>)}</div><a className="btn-main" href={`#/activity/${plan.id}`}>{complete?'Open day':open?'Carry on':'Start day'} {day}</a></div>
  </section>
  <section className="daily-wall" aria-labelledby="wall-title"><div className="home-section-head"><h2 id="wall-title">Term {plan.term}</h2><div className="level-pick" role="group" aria-label="Choose a term">{[1,2,3,4].map(n=><button type="button" key={n} aria-pressed={plan.term===n} aria-label={`Term ${n}, days ${(n-1)*TERM+1} to ${n*TERM}`} onClick={()=>choose((n-1)*TERM+1)}>T{n}</button>)}</div></div>
   <div className="day-grid" role="group" aria-label={`Days ${termStart} to ${termStart+TERM-1}`}>{Array.from({length:TERM},(_,i)=>{const n=termStart+i,id=dailyId(level,track,n),done=!!records[id]?.sessions,started=unfinished.some(x=>x.activityId===id),mix=n%5===0;return <a href={`#/activity/${id}`} key={n} className={`lesson-tile${done?' is-learned':started?' is-started':''}${mix?' is-mix':''}`} aria-current={n===day?'step':undefined} aria-label={`Day ${n}${mix?', mixed questions':''}${done?', finished':started?', in progress':''}`}>{done?'✓':n}</a>;})}</div>
   <p className="daily-count"><strong>{completed} of {DAILY_DAYS}</strong> days finished. Every fifth day mixes everything so far.</p>
  </section>
  <section className="daily-jump"><label>Find a topic<select value={plan.topic.code} onChange={e=>topic(e.target.value)}>{topics.map(t=><option key={t.code} value={t.code}>{t.title}</option>)}</select></label><form onSubmit={jumpToDay}><label htmlFor="daily-jump">Open a day, 1 to {DAILY_DAYS}</label><div><input id="daily-jump" type="number" inputMode="numeric" required min="1" max={DAILY_DAYS} step="1" value={jump} onChange={e=>setJump(e.target.value)}/><button className="btn-line" type="submit">Go</button></div></form></section>
 </>;
}
