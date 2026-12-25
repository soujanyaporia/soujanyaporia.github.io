import {lazy,Suspense,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {newSessionId} from '../primary/session';
import {browserStorage} from '../primary/sessionStore';
import {numberValue} from '../primary/numberValue';
import {freshSeed} from '../engine/random';
import {useProgress} from '../state/ProgressContext';
import type {Lesson} from '../teach/model';
import {answerEventId,completeEventId,nodeId,questionKey,reviewNodeId,type ClimbState,type LessonMode} from '../teach/progress';
import {ToolView} from '../teach/tools/Tools';
import {roundDone} from '../teach/Play';
import {recordingFor} from '../media/narration';
import {Win} from '../home/Win';
import {speak,stopSpeaking} from '../lib/speech';
import {Stage} from '../stage/Stage';
import {useFeedbackSound} from '../ui/Adventure';
import {useDialogFocus} from '../ui/useDialogFocus';
import {Icon} from '../ui/Icon';
import {Hill} from './Hill';
import {commas,Keypad,Slot,useLate,type Report,type Sheet} from './parts';
import {loadFlow} from './index';
import {dragRight,solved} from './solve';
import type {Beat,FlowLesson} from './types';
import './flow.css';

type Practice=typeof import('./Practise');
const fresh:ClimbState={level:0,run:0,miss:0,n:0,top:0,seen:[],over:false};
/** Who waits with the child in each year. */
const FRIEND=['otter','otter','fox','cat','raccoon','corgi','fennec'];
/** How many right answers move a child up a step, and how many steps most lessons have. */
const UP=2,STEPS=5;
interface Saved {v:1;attempt:string;seed:number;at:number;climb:ClimbState|null}
const kv=browserStorage(),place=(scope:string,id:string)=>`math-for-primary.flow.v1:${scope}:${id}`;
const load=(scope:string,id:string,beats:number,first=0):Saved=>{try{const s=JSON.parse(kv?.getItem(place(scope,id))??'null');if(s?.v===1&&s.at<=beats&&typeof s.seed==='number')return s;}catch{/* Start fresh. */}return {v:1,attempt:newSessionId(),seed:freshSeed(),at:first,climb:null};};
/** The finger moves a number; the picture follows. */
function Slide({b,v,set,done}:{b:Extract<Beat,{k:'slide'}>;v:number;set:(v:number)=>void;done:boolean}){
 const step=b.step??1,snap=(x:number)=>Number((b.min+Math.round((x-b.min)/step)*step).toFixed(6)),pic=useMemo(()=>done&&b.then?b.then:b.pic(v),[b,v,done]);
 return <><Stage pic={pic} span={done?700:180} label={b.say} onMove={done?undefined:x=>set(snap(b.min+(b.max-b.min)*Math.min(1,Math.max(0,(x-12)/136))))}/>
  {!done&&<input className="fl-range" type="range" min={b.min} max={b.max} step={step} value={v} aria-label={b.say} onChange={e=>set(Number(e.target.value))} style={{'--at':`${100*(v-b.min)/(b.max-b.min)}%`} as React.CSSProperties}/>}</>;
}
/** The real table comes in its own file, only for lessons that use it. Where it cannot be shown, the drawing takes its place. */
const Table=lazy(()=>import('./Table'));let noTable=typeof WebGL2RenderingContext==='undefined';
/** One screen of teaching. It reports what the bottom button should do. */
function BeatView({beat:b,report,hint}:{beat:Beat;report:Report;hint:string|null}){
 const [flat,setFlat]=useState(noTable);
 const [val,setVal]=useState(b.k==='place'?b.start??b.hill.lo:b.k==='slide'?b.start:0),[put,setPut]=useState<Record<string,[number,number]>>({}),[taps,setTaps]=useState<string[]>([]),[wide,setWide]=useState(false),[roll,setRoll]=useState(0),[done,setDone]=useState(false),[picked,setPicked]=useState<number|null>(null),[stuck,setStuck]=useState(false),[text,setText]=useState(''),[bad,setBad]=useState(false),[on,setOn]=useState<number[]>([]),[tool,setTool]=useState(b.k==='make'?b.tool:null),miss=useRef(0),showed=useRef(false),late=useLate(),lit=done&&'hill' in b&&b.hill?(b.k==='watch'&&b.hill&&b.to?b.to:(('ball' in b&&b.ball!==undefined?b.ball:val)>=(b.hill.lo+b.hill.hi)/2?'hi':'lo')):null;
 const right=()=>{setDone(true);report({sheet:{good:true,text:b.after},ready:true,label:'Next',act:null,first:miss.current===0&&!showed.current,shown:showed.current,answer:text||(picked!==null&&b.k==='choose'?b.options[picked].t:String(val))});},no=(t:string)=>{miss.current++;report({sheet:{good:false,text:t}});if(miss.current>=2)setStuck(true);};
 /** “Show me”: the answer is put in place, then the screen ends as if it were done, so a stuck child can always go on. */
 const show=()=>{showed.current=true;setStuck(false);switch(b.k){case 'type':setText(b.answer);setBad(false);if(b.hill&&b.ball!==undefined)setRoll(1);else right();break;case 'slide':setVal(b.goal);right();break;case 'tap':setTaps(b.ok);right();break;case 'choose':setPicked(b.options.findIndex(o=>o.ok));right();break;case 'many':setOn(b.ok);right();break;case 'drag':setPut(solved(b));right();break;case 'place':setVal(b.at);setRoll(1);break;case 'end':setRoll(1);break;case 'make':if(b.done)setTool(b.done);right();break;default:right();}};
 useEffect(()=>{if(b.k==='watch'){const t=window.setTimeout(()=>{if(b.hill)setRoll(1);else right();},b.hill?900:b.then?2100:1500);return()=>clearTimeout(t);}},[b]);
 const checkType=()=>{if(b.k!=='type'||done||!text)return;if(numberValue(text)===numberValue(b.answer)&&!b.wrong?.[text]){if(b.hill&&b.ball!==undefined){setRoll(1);}else right();setBad(false);}else{setBad(true);no(b.wrong?.[text]??b.hint??'Not quite. Try again.');}};
 useEffect(()=>{if(done)return;if(b.k==='type')report({ready:!!text,label:'Check',act:checkType});else if(b.k==='many')report({ready:on.length>0,label:'Check',act:()=>{const extra=on.find(i=>!b.ok.includes(i));if(extra!==undefined)no(b.wrong[extra]??'One of these does not fit.');else if(on.length<b.ok.length)no('Those are right. There are more.');else right();}});else if(b.k==='slide')report({ready:wide,label:'Check',act:()=>{if(Math.abs(val-b.goal)<1e-6)right();else no(b.off?.(val)??b.hint??'Not there yet. Keep sliding.');}});
  else if(b.k==='tap')report({ready:taps.length>0,label:'Check',act:()=>{const extra=taps.find(i=>!b.ok.includes(i));if(extra!==undefined)no(typeof b.wrong==='string'?b.wrong:b.wrong[extra]??b.hint??'One of these does not fit.');else if(taps.length<b.ok.length)no('Yes, and there is more to tap.');else right();}});
  else if(b.k==='drag')report({ready:Object.keys(put).length>0,label:'Check',act:()=>{if(dragRight(b,put))right();else no(b.wrong);}});
  else if(b.k==='make')report({ready:true,label:'Check',act:()=>{if(roundDone({ask:'',yes:'',hint:'',tool:b.tool,done:b.done,goal:b.goal},tool!))right();else no(b.hint??'Not yet.');}});else report({ready:false,label:'',act:null});},[text,on,tool,done,bad,val,put,taps,wide]);
 const pic=useMemo(()=>{const p=done&&b.then?b.then:'pic' in b&&typeof b.pic!=='function'?b.pic:undefined;if(!p||p===b.then||b.k!=='drag')return p;/* A piece that has been moved is drawn last, so it sits on top of the box it was dropped in and never hides under it. */return [...p.filter(s=>!put[s.id]),...p.filter(s=>put[s.id]).map(s=>({...s,x:put[s.id][0],y:put[s.id][1]}))];},[b,done,put]);
 const spec=!flat&&b.table?(done&&b.thenTable?b.thenTable:typeof b.table==='function'?b.table(val):b.table):null;
 return <>
  {'story' in b&&b.story&&<p className="fl-story">{b.story}</p>}
  <h1 className="fl-say">{b.say}</h1>
  <div className={`fl-model k-${b.k==='watch'&&!b.hill?'see':b.k} ${pic||b.k==='slide'?'has-pic':''} ${spec?'has-real':''}`}>
   {spec&&<Suspense fallback={<div className="real-table is-waiting"/>}><Table spec={spec} label={b.say} hit={b.k==='tap'&&!done?b.hit:undefined} hot={b.k==='tap'?done?b.ok:taps:undefined} good={done&&b.k==='tap'?b.ok:undefined} onTap={id=>{setTaps(o=>o.includes(id)?o.filter(x=>x!==id):b.k==='tap'&&b.ok.length===1?[id]:[...o,id]);report({sheet:null});}} onFail={()=>{noTable=true;setFlat(true);}}/></Suspense>}
   {spec&&b.k==='slide'&&<div className="fl-share"><button type="button" aria-label={`One ${b.count?.[0]??'part'} less`} disabled={done||val<=b.min} onClick={()=>{setVal(v=>Math.max(b.min,v-(b.step??1)));setWide(true);report({sheet:null});}}>−</button><p role="status"><b>{val}</b>{val===1?b.count?.[0]:b.count?.[1]}</p><button type="button" aria-label={`One ${b.count?.[0]??'part'} more`} disabled={done||val>=b.max} onClick={()=>{setVal(v=>Math.min(b.max,v+(b.step??1)));setWide(true);report({sheet:null});}}>+</button></div>}
   {b.k==='slide'&&!spec&&<Slide b={b} v={val} done={done} set={v=>{setVal(v);setWide(true);report({sheet:null});}}/>}
   {pic&&!spec&&<Stage pic={pic} label={b.say} good={done&&b.k==='tap'&&!b.then?b.ok:undefined} hot={b.k==='tap'&&(!done||!b.then)?taps:undefined} hit={b.k==='tap'&&!done?b.hit:undefined} onTap={id=>{setTaps(o=>o.includes(id)?o.filter(x=>x!==id):b.k==='tap'&&b.ok.length===1?[id]:[...o,id]);report({sheet:null});}} drag={b.k==='drag'&&!done?b.move:undefined} onDrop={(id,x,y)=>{setPut(o=>({...o,[id]:[x,y]}));report({sheet:null});}}/>}
   {b.k==='place'&&<Hill hill={b.hill} value={val} drag={!roll} roll={roll} lit={lit} onRolled={right} onMove={(v,let_go)=>{setVal(v);if(let_go){if(v===b.at)setRoll(1);else no(`The ball is at ${commas(String(v))}. Move it to ${commas(String(b.at))}.`);}else report({sheet:null});}}/>}
   {b.k==='end'&&<Hill hill={b.hill} value={b.ball} roll={roll} lit={lit} onRolled={right} pick={roll?undefined:e=>{if((b.ball>=(b.hill.lo+b.hill.hi)/2?'hi':'lo')===e){report({sheet:null});setRoll(1);}else no(b.wrong);}}/>}
   {b.k==='watch'&&b.hill&&<><Hill hill={b.hill} value={b.ball} roll={roll} to={b.to} lit={lit} onRolled={right}/>{b.show&&done&&<p className="fl-show">{b.show}</p>}</>}
   {b.k==='choose'&&<div className={`fl-options ${b.options.every(o=>o.t.length<=9)?'short':''}`}>{b.options.map((o,i)=><button key={o.t} type="button" disabled={done} className={picked===i?(o.ok?'good':'bad'):''} onClick={()=>{setPicked(i);if(o.ok)right();else no(o.why??'Not this one.');}}>{o.t}</button>)}</div>}
   {b.k==='type'&&<>{b.hill&&b.ball!==undefined&&<Hill short hill={b.hill} value={b.ball} roll={roll} lit={lit} onRolled={right}/>}<div className="fl-enter"><Slot value={text} good={done?true:bad?false:null} unit={b.unit}/>{!done&&!roll&&<Keypad value={text} set={v=>{setText(v);setBad(false);report({sheet:null});}} extra={[...(/\./.test(b.answer)?['.']:[]),...(/\//.test(b.answer)?['/']:[])]} onEnter={checkType}/>}</div></>}
   {b.k==='many'&&<div className="fl-cards">{b.cards.map((c,i)=><button key={c} type="button" disabled={done} aria-pressed={on.includes(i)} className={done&&b.ok.includes(i)?'good':''} onClick={()=>{setOn(o=>o.includes(i)?o.filter(x=>x!==i):[...o,i]);report({sheet:null});}}>{c}</button>)}</div>}
   {b.k==='make'&&tool&&<ToolView tool={tool} onChange={done?undefined:t=>{setTool(t);report({sheet:null});}}/>}
  </div>
  {(stuck||late)&&!done&&!roll&&b.k!=='watch'&&<button type="button" className="fl-text" onClick={show}>Show me</button>}
  {hint&&!done&&<p className="fl-hint" role="status"><Icon name="bulb" size={24}/>{hint}</p>}
 </>;
}
/** Fetches the lesson’s screens, which takes a moment only the first time. */
/** “Look again” starts at the last three screens; “Harder one” goes straight to the hardest questions. */
export function Flow({lesson,mode='learn'}:{lesson:Lesson;mode?:LessonMode}){
 const [flow,setFlow]=useState<FlowLesson|null>(null),[lost,setLost]=useState(false);
 useEffect(()=>{let on=true;loadFlow(lesson.id).then(f=>{if(on)setFlow(f);}).catch(()=>{if(on)setLost(true);});return()=>{on=false;stopSpeaking();};},[lesson.id]);
 if(lost)return <main className="fl fl-end"><h1>This lesson did not load.</h1><button type="button" className="fl-go" onClick={()=>location.reload()}>Try again</button></main>;
 return flow?<Play lesson={lesson} flow={flow} mode={mode}/>:<main className="fl" aria-busy="true"/>;
}
function Play({lesson,flow,mode}:{lesson:Lesson;flow:FlowLesson;mode:LessonMode}){
 const spot=mode==='learn'?lesson.id:`${lesson.id}:${mode}`,first=mode==='learn'?0:mode==='review'?Math.max(0,flow.beats.length-3):flow.beats.length;
 const [P,setP]=useState<Practice|null>(null);useEffect(()=>{const t=window.setTimeout(()=>void import('./Practise').then(m=>setP(m)).catch(()=>{/* Asked for again below. */}),600);return()=>clearTimeout(t);},[]);
 const {scope,emit}=useProgress(),sound=useFeedbackSound(),[s,setS]=useState<Saved>(()=>load(scope,spot,flow.beats.length,first)),[sheet,setSheet]=useState<Sheet|null>(null),[bar,setBar]=useState<{ready:boolean;label:string}>({ready:false,label:''}),act=useRef<(()=>void)|null>(null),result=useRef<{first:boolean;answer:string;shown?:boolean}>({first:true,answer:''}),[hints,setHints]=useState(0),[leaving,setLeaving]=useState(false),[done,setDone]=useState(false),helped=useRef(false);
 const leaveRef=useDialogFocus(leaving,()=>setLeaving(false)),levels=useMemo(()=>P?P.climbLevels(lesson,s.seed):null,[P,lesson,s.seed]),steps=levels?.length??STEPS,teaching=s.at<flow.beats.length,climb=s.climb??(levels&&mode!=='learn'?{...fresh,level:mode==='challenge'?levels.length-1:Math.min(1,levels.length-1)}:fresh),level=levels?.[Math.min(climb.level,steps-1)];
 const save=(n:Saved)=>{setS(n);try{kv?.setItem(place(scope,spot),JSON.stringify(n));}catch{/* The lesson still works. */}};
 const q=useMemo(()=>{if(teaching||!level||!P)return null;if(level.papers){const fresh=level.papers.filter(p=>!climb.seen.includes(p.prompt)),pool=fresh.length?fresh:level.papers;const paper=pool[climb.n%pool.length],plain=P.plainPaper(paper);return plain?{item:plain}:{paper};}let it=level.gen!(s.seed+climb.n*7,climb.n%6);for(let k=1;k<8&&climb.seen.includes(it.prompt+(it.display??''));k++)it=level.gen!(s.seed+climb.n*7+k*131,(climb.n+k)%6);return {item:it};},[teaching,level,climb.n,s.seed,P]);
 const say=teaching?flow.beats[s.at].say:'',total=flow.beats.length+steps*UP,where=teaching?s.at:flow.beats.length+Math.min(steps*UP,climb.level*UP+climb.run);
 useEffect(()=>{if(say&&lesson.level<=2&&s.at>0&&recordingFor(say))speak(say);},[say]);
 const report:Report=r=>{if(r.sheet!==undefined){setSheet(r.sheet);if(r.sheet)sound(r.sheet.good?'correct':'retry');}if(r.ready!==undefined)setBar({ready:r.ready,label:r.label??''});if(r.act!==undefined)act.current=r.act;if(r.first!==undefined)result.current={first:r.first&&!helped.current,answer:r.answer??'',shown:r.shown};};
 const clear=()=>{setSheet(null);setBar({ready:false,label:''});act.current=null;setHints(0);helped.current=false;window.scrollTo({top:0});};
 const evidence=(key:string,correct:boolean)=>emit({id:answerEventId(s.attempt,s.at,key),at:Date.now(),kind:'primary_answer',activityId:lesson.activityId,questionKey:questionKey(lesson,s.at,key),answer:result.current.answer.slice(0,200),correct,firstTry:result.current.first,hints:result.current.first?0:1,tries:result.current.first?1:2});
 const finish=(c:ClimbState)=>{const stars=c.top>=steps?3:c.top>=steps/2?2:1;emit({id:completeEventId(s.attempt),at:Date.now(),kind:'session',stars,lessonId:mode==='review'?reviewNodeId(lesson):nodeId(lesson)});try{kv?.removeItem(place(scope,spot));}catch{/* Nothing to clear. */}setS({...s,climb:c});setDone(true);};
 const step=(shown=false)=>{if(teaching){const b=flow.beats[s.at];if(!['watch'].includes(b.k))evidence(`beat-${s.at}`,!shown);save({...s,at:s.at+1});}else{evidence(`climb-${climb.n}`,!shown);const n=P!.climbNext(climb,shown?'shown':result.current.first?'first':'helped',steps,q!.paper?q!.paper.prompt:q!.item!.prompt+(q!.item!.display??''));if(n.over){finish(n);return;}save({...s,climb:n});}clear();};
 const press=()=>{if(sheet?.good)step(!!result.current.shown);else act.current?.();},hintList=teaching?[flow.beats[s.at].hint].filter(Boolean) as string[]:q?.item?[...q.item.hints,...q.item.steps.slice(-1)]:[],hint=hints?hintList[Math.min(hints,hintList.length)-1]??null:null;
 useEffect(()=>{if(!sheet?.good)return;const k=(e:KeyboardEvent)=>{if(e.key==='Enter'){e.preventDefault();step(!!result.current.shown);}};const t=window.setTimeout(()=>window.addEventListener('keydown',k),350);return()=>{clearTimeout(t);window.removeEventListener('keydown',k);};});
 if(done){const stars=climb.top>=steps?3:climb.top>=steps/2?2:1;return <Win lesson={lesson} can={flow.can} stars={stars} again={stars<3?()=>{save({v:1,attempt:newSessionId(),seed:freshSeed(),at:flow.beats.length,climb:fresh});setDone(false);clear();}:undefined}/>;}
 const key=teaching?`b${s.at}`:`c${climb.n}`;let view:ReactNode;
 if(teaching)view=<BeatView key={key} beat={flow.beats[s.at]} report={report} hint={hint}/>;
 else if(!P||!q){view=<div className="fl-wait" role="status"><img src={`${import.meta.env.BASE_URL}friends/${FRIEND[lesson.level]??'otter'}.webp`} alt="" width="180" height="180"/><p>Getting your questions ready…</p></div>;}
 else if(q.item)view=<P.ItemView key={key} item={q!.item} report={report} hint={hint} model={flow.picture?.(q!.item.prompt+' '+(q!.item.display??''))??null}/>;
 else view=<div className="fl-paper"><P.PaperTry key={key} question={q!.paper!} level={lesson.level} onDone={r=>{result.current={first:r==='first',answer:q!.paper!.answer};sound(r==='shown'?'retry':'correct');result.current.first=r==='first';(result.current as {shown?:boolean}).shown=r==='shown';}} onNext={()=>step(!!(result.current as {shown?:boolean}).shown)} nextLabel="Next"/></div>;
 return <main className={`fl ${teaching?'':'is-climb'}`}>
  <header className="fl-top"><button type="button" aria-label="Leave the lesson" onClick={()=>setLeaving(true)}><Icon name="close" size={26}/></button><div className="fl-bar" role="progressbar" aria-label="How far you are" aria-valuemin={0} aria-valuemax={total} aria-valuenow={where}><i style={{width:`${Math.max(3,100*where/total)}%`}}/></div><div className="fl-tools">{say&&recordingFor(say)&&<button type="button" aria-label="Hear it" onClick={()=>speak(say)}><Icon name="speaker" size={26}/></button>}{hintList.length>0&&!sheet?.good&&<button type="button" className="bulb" aria-label="Give me a hint" onClick={()=>{setHints(h=>h+1);if(!teaching||!['place','slide'].includes(flow.beats[s.at].k))helped.current=true;}}><Icon name="bulb" size={26}/></button>}</div></header>
  <div className="fl-body" key={key}>{view}</div>
  <footer className={`fl-foot ${sheet?(sheet.good?'good':'bad'):''}`}><div>{sheet&&<p role="status">{sheet.text}</p>}{(bar.label||sheet?.good)&&<button type="button" className={`fl-go ${sheet?.good?'good':''}`} disabled={!bar.ready} onClick={press}>{sheet?.good?'Next':bar.label}</button>}</div></footer>
  {leaving&&<div className="fl-shade" onClick={()=>setLeaving(false)}><div ref={leaveRef} role="dialog" aria-modal="true" aria-label="Stop for now?" onClick={e=>e.stopPropagation()}><h2>Stop for now?</h2><p>We will keep your place.</p><button type="button" className="fl-go" onClick={()=>setLeaving(false)}>Keep going</button><a className="fl-text" href="#/">Stop</a></div></div>}
 </main>;
}
