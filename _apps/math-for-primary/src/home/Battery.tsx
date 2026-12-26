import {useState} from 'react';
import {clearPin,DAILY,FORGOT,hasPin,LEARN,PLAY,pinOk,setPin,USUAL,useBattery,writeRules,type Rules} from './energy';
import './battery.css';
import './lock.css';

/** How full the battery is, as a picture, and the minutes of play that are left. */
export function BatteryIcon({share,label}:{share:number;label?:string}){const n=Math.ceil(share*5-1e-6);return <span className={`battery ${n<=1?'is-low':''}`} role="img" aria-label={label??`Energy: ${Math.round(share*100)} percent`}><i>{[1,2,3,4,5].map(k=><u key={k} className={k<=n?'on':''}/>)}</i></span>;}
const PELICAN=`${import.meta.env.BASE_URL}models/people/face/pelican-cap.webp`;
/** Minutes in words a child knows. */
const long=(m:number)=>m===30?'half an hour':m===60?'an hour':m===90?'an hour and a half':m===120?'two hours':`${m} minutes`;
/** When the battery is empty the map rests until learning fills it; after the day's play it opens again tomorrow. What the child has is safe. */
export function Rest({scope,lesson}:{scope:string;lesson:{id:string;title:string}}){const b=useBattery(scope),links=<><a className="game-play" href={`#/teach/${lesson.id}`}>Next lesson: {lesson.title}</a><a className="game-again" href="#/daily">Six a day</a></>;
 if(b.over)return <div className="game-shade rest-shade"><div className="game-card wide story-card rest-card is-day" role="dialog" aria-modal="true" aria-labelledby="rest-title"><img src={PELICAN} alt="" width="130" height="130"/><h2 id="rest-title">That’s all for today!</h2><p className="letter-line">You played for {long(b.rules.day)} today. Great driving!</p><p>Your map opens again <b>tomorrow</b>. Everything you found and won is saved. Lessons and practice are open all day.</p>{links}</div></div>;
 return <div className="game-shade rest-shade"><div className="game-card wide story-card rest-card" role="dialog" aria-modal="true" aria-labelledby="rest-title"><img src={PELICAN} alt="" width="130" height="130"/><h2 id="rest-title">Time to recharge!</h2><BatteryIcon share={b.level}/><p className="letter-line">You have been all over the map. Learning fills your battery again.</p><p>{b.need} more {b.need===1?'minute':'minutes'} of lessons or practice, and the map opens again. Everything you have is saved.</p>{links}</div></div>;}
/** For the end of a lesson or a practice: how much energy it has brought. */
export function Charged({scope}:{scope:string}){const b=useBattery(scope);if(!b.rules.on||b.level>=1&&!b.rest&&!b.over)return null;return <p className="charged"><BatteryIcon share={b.over?0:b.level}/>{b.over?'The map opens again tomorrow':b.rest?`${b.need} more ${b.need===1?'minute':'minutes'} until the map opens`:'You are charging your battery'}</p>;}

type Ask={k:'new'|'unlock';then:Partial<Rules>}|{k:'forgot'};
/** For parents: how long a child plays before learning again, and in one day. A PIN keeps the rules for grown-ups only. */
export function PlayTime({scope}:{scope:string}){
 const {rules}=useBattery(scope),[open,setOpen]=useState(false),[ask,setAsk]=useState<Ask|null>(null),[, redraw]=useState(0),locked=hasPin(scope)&&!open;
 const apply=(r:Partial<Rules>)=>writeRules(scope,{...rules,...r}),set=(r:Partial<Rules>)=>{if(!hasPin(scope))setAsk({k:'new',then:r});else if(!open)setAsk({k:'unlock',then:r});else apply(r);};
 const row=(name:string,l:number[],now:number,key:'play'|'learn'|'day')=><div className="time-row"><b>{name}</b><div role="group" aria-label={name}>{l.map(n=><button key={n} type="button" aria-pressed={now===n} onClick={()=>set({[key]:n})}>{n}</button>)}</div></div>;
 return <section className="play-time"><h2>Play time</h2>
  <p>{rules.on?`After ${rules.play} minutes on the map, ${rules.learn} minutes of lessons or practice open it again. At most ${rules.day} minutes of play a day. A mission can always be finished, and every day starts fresh.`:'The map is open all the time.'}</p>
  <p className={`pin-state ${locked?'is-locked':''}`}>{!hasPin(scope)?'You will choose a 4-digit PIN the first time you change something, so that only grown-ups can change these.':locked?'🔒 Locked with your PIN. Choose any setting to unlock it.':'🔓 Unlocked until you leave this page.'}{hasPin(scope)&&<button type="button" className="pin-link" onClick={()=>setAsk({k:'forgot'})}>Forgot the PIN?</button>}</p>
  <label className="time-switch"><input type="checkbox" checked={rules.on} onChange={e=>set({on:e.target.checked})}/><span>Play limits</span></label>
  {rules.on&&<>{row('Minutes of play in one go',PLAY,rules.play,'play')}{row('Minutes of learning that open the map again',LEARN,rules.learn,'learn')}{row('Minutes of play in one day',DAILY,rules.day,'day')}</>}
  {ask&&<PinAsk key={ask.k} ask={ask} scope={scope} onCancel={()=>setAsk(null)} onDone={()=>{if(ask.k!=='forgot'){setOpen(true);apply(ask.then);}setAsk(null);redraw(n=>n+1);}}/>}
 </section>;}
/** Choosing the PIN, typing it, or clearing a forgotten one. */
function PinAsk({ask,scope,onCancel,onDone}:{ask:Ask;scope:string;onCancel:()=>void;onDone:()=>void}){
 const [a,setA]=useState(''),[b,setB]=useState(''),[say,setSay]=useState(''),[tries,setTries]=useState(0),[wait,setWait]=useState(0),digits=(v:string)=>v.replace(/\D/g,'').slice(0,4);
 const go=(e:React.FormEvent)=>{e.preventDefault();if(ask.k==='new'){if(a.length<4)return setSay('Please type four digits.');if(a!==b)return setSay('The two PINs are not the same. Try again.');setPin(scope,a);onDone();}
  else if(ask.k==='unlock'){if(Date.now()<wait)return setSay('Too many tries. Please wait a minute.');if(pinOk(scope,a))return onDone();const n=tries+1;setTries(n);setA('');if(n>=5){setTries(0);setWait(Date.now()+60000);setSay('Too many tries. Please wait a minute.');}else setSay('That is not the PIN.');}
  else{if(clearPin(scope,a))return onDone();setSay('The sentence is not the same yet. Please copy it exactly.');}};
 const pin=(v:string,on:(v:string)=>void,label:string,first=false)=><label className="pin-field"><span>{label}</span><input type="password" inputMode="numeric" autoComplete="off" pattern="[0-9]*" maxLength={4} value={v} autoFocus={first} onChange={e=>{on(digits(e.target.value));setSay('');}}/></label>;
 return <form className="pin-ask" onSubmit={go} aria-label={ask.k==='forgot'?'Clear the PIN':ask.k==='new'?'Choose a PIN':'Enter the PIN'}>
  {ask.k==='new'&&<><h3>Choose a PIN for grown-ups</h3><p>Four digits that your child does not know. You will need them for every change on this page.</p><div className="pin-two">{pin(a,setA,'PIN',true)}{pin(b,setB,'The same again')}</div></>}
  {ask.k==='unlock'&&<><h3>Enter your PIN</h3>{pin(a,setA,'PIN',true)}</>}
  {ask.k==='forgot'&&<><h3>Forgot the PIN?</h3><p>Clearing it puts every play rule back to the usual ones: {USUAL.play} minutes of play in one go, {USUAL.learn} minutes of learning, and at most {USUAL.day} minutes a day. Then you can choose a new PIN. To clear it, type this sentence:</p><p className="pin-sentence">{FORGOT}</p><input className="pin-line" type="text" autoComplete="off" autoCapitalize="off" spellCheck={false} value={a} autoFocus aria-label="Type the sentence" onChange={e=>{setA(e.target.value);setSay('');}}/></>}
  <p className="pin-say" role="status">{say}</p>
  <div className="pin-do"><button type="submit" className="pin-go">{ask.k==='new'?'Save PIN':ask.k==='unlock'?'Unlock':'Clear the PIN'}</button><button type="button" onClick={onCancel}>Cancel</button></div>
 </form>;}
