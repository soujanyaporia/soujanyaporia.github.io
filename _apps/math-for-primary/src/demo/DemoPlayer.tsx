import {useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import type {Question} from '../primary/generate';
import {Picture} from '../primary/Picture';
import {PaperMaterials} from '../primary/PaperMaterials';
import {showQuestionPicture} from '../primary/answerDisplay';
import {GridDrawing} from '../primary/GridDrawing';
import {GroupingBuilder} from '../primary/GroupingBuilder';
import {Batch8AngleConstruction} from '../primary/paperImports/Batch8AngleConstruction';
import {addRecordings,playNarration,recordingFor,stopNarration,type VoicePlayback} from '../media/narration';
import {Icon} from '../ui/Icon';
import {useDialogFocus} from '../ui/useDialogFocus';
import {buildDemo,hueOf,readingTime,usedNumbers,type Demo,type Scene} from './scenes';
import {numbersIn} from './maths';
import {HUES,MovingModel,type Phase} from './Models';
import './demo.css';

let voices:Promise<void>|null=null,loaded=false;
/** The list of recorded sentences. The buttons ask for it early: Safari allows sound only right after a tap, so nothing may be waited for then. */
export const loadVoices=()=>voices??=import('./demo-voices.json').then(d=>{addRecordings(d.default.clips);loaded=true;}).catch(()=>{voices=null;});

/** Numbers this step uses are lit in the question, so a pupil sees where each one came from. */
function Lit({text,values}:{text:string;values:number[]}){
 const out:ReactNode[]=[];let at=0;
 for(const n of numbersIn(text)){if(!values.includes(n.v))continue;out.push(text.slice(at,n.at),<mark key={n.at}>{text.slice(n.at,n.end)}</mark>);at=n.end;}
 return <>{out}{text.slice(at)}</>;
}
/** The equation, written as it happens: the parts first, the result last. */
export function Equation({eq,phase,demo,scene}:{eq:string;phase:Phase;demo:Demo;scene:number}){
 const cut=Math.max(eq.lastIndexOf('='),eq.lastIndexOf('≈')),left=cut<0?eq:eq.slice(0,cut),right=cut<0?'':eq.slice(cut+1).trim();
 const chips=(text:string,from:string,including:boolean)=>{const out:ReactNode[]=[];let at=0;for(const n of numbersIn(text)){const h=hueOf(demo,n.v,scene,including);out.push(text.slice(at,n.at),<b key={from+n.at} style={h>=0?{background:HUES[h%HUES.length]}:undefined} className={h>=0?'found':'given'}>{text.slice(n.at,n.end)}</b>);at=n.end;}out.push(text.slice(at));return out;};
 return <p className={`demo-eq${eq.length>34?' long':''}${eq.length>70?' longer':''}`}><span>{chips(left,'l',false)}</span>{cut>=0&&<span className="demo-result">{eq[cut]} {phase>1?<span className="demo-pop" key="r">{chips(right,'r',true)}</span>:<span className="demo-ask" aria-hidden="true">?</span>}</span>}</p>;
}
/** Lights the labels in a drawing that this step talks about. Works for every kind of drawing. */
function light(root:HTMLElement|null,s:Scene){
 if(!root)return;const says=`${s.say} ${s.eq??''}`,used=new Set([...usedNumbers(s),...numbersIn(s.say).map(n=>n.v)]),names=new Set(says.match(/∠?[A-Z]{2,}\b/g)?.flatMap(w=>[...w.replace('∠','')])??[]);
 for(const m of says.matchAll(/\b(?:point|angle|side|line|figure|shape|container|box|tank|square|circle|triangle)s? ([A-Z])\b/gi))names.add(m[1]);
 for(const el of root.querySelectorAll<Element>('svg text, td, th, dd, dt, figcaption span')){
  const t=el.textContent?.trim()??'',ns=numbersIn(t);
  const on=s.kind==='step'&&t.length>0&&t.length<=24&&(ns.length===1&&used.has(ns[0].v)||/^∠?[A-Z]$/.test(t)&&names.has(t.replace('∠',''))||/^∠?[a-z]$/.test(t)&&new RegExp(`(?:∠|angle )${t.replace('∠','')}\\b`).test(says)||/^[A-Za-z]{3,}$/.test(t)&&new RegExp(`\\b${t}\\b`).test(says));
  el.classList.toggle('demo-lit',on);
 }
}
/** Questions answered by drawing or sorting: the empty board, or the finished one. */
const none=()=>{};
const board=(q:Question,value:string)=>q.gridDrawing?<GridDrawing spec={q.gridDrawing} value={value} onChange={none} disabled/>:q.angleConstruction?<Batch8AngleConstruction spec={q.angleConstruction} value={value} onChange={none} disabled/>:q.grouping?<GroupingBuilder spec={q.grouping} value={value} onChange={none} disabled/>:null;
export interface DemoProps {
 question:Question;
 /** 'this' works out the question on the screen; 'like' shows another of the same kind first. */
 mode:'this'|'like';
 onClose:()=>void;
 /** The main button at the end. */
 after?:{label:string;act:()=>void};
}
export function DemoPlayer({question:q,mode,onClose,after}:DemoProps){
 const demo=useMemo(()=>buildDemo(q),[q]),n=demo.scenes.length;
 const [at,setAt]=useState(0),[phase,setPhase]=useState<Phase>(0),[playing,setPlaying]=useState(true),[ended,setEnded]=useState(false),[slow,setSlow]=useState(false),[sound,setSound]=useState(true),[ready,setReady]=useState(loaded),[turn,setTurn]=useState(0);
 const ref=useDialogFocus(true,onClose),picture=useRef<HTMLDivElement>(null),asked=useRef<HTMLElement>(null),voice=useRef<VoicePlayback|null>(null),scene=demo.scenes[at];
 useEffect(()=>{let on=true;void loadVoices().then(()=>{if(on)setReady(true);});return()=>{on=false;};},[]);
 useEffect(()=>{const before=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=before;stopNarration();};},[]);
 const go=(to:number,play=playing)=>{setEnded(false);setAt(Math.max(0,Math.min(n-1,to)));setPhase(0);setTurn(t=>t+1);setPlaying(play);};
 const next=()=>{if(at<n-1)go(at+1);else{setPlaying(false);setEnded(true);}},nextNow=useRef(next);nextNow.current=next;
 // The clock of one screen. The picture moves, the result appears, and the next screen waits for the voice.
 useEffect(()=>{
  if(!playing||!ready)return;
  const pace=slow?1.6:1,timers:number[]=[],later=(ms:number,f:()=>void)=>timers.push(window.setTimeout(f,ms*pace));
  let spoken=false,read=false;const done=()=>{if(spoken&&read)later(350,()=>nextNow.current());};
  if(phase<1)later(1100,()=>setPhase(1));if(phase<2)later(phase<1?2600:1500,()=>setPhase(2));
  const speak=sound&&!!recordingFor(scene.say);
  later(speak?Math.min(readingTime(scene),phase>1?2500:5200):readingTime(scene),()=>{read=true;done();});
  if(speak)voice.current=playNarration(scene.say,{rate:slow?.85:1,onEnd:()=>{spoken=true;done();},onError:()=>{spoken=true;done();}});else spoken=true;
  return()=>{timers.forEach(clearTimeout);voice.current?.stop();voice.current=null;};
 },[at,playing,ready,slow,sound,turn]);// eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{light(picture.current,scene);
  // On a phone the question scrolls in a small window: bring the part being used into sight.
  const pane=asked.current,lit=picture.current&&(picture.current.querySelector('.demo-lit')||!pane?.querySelector('mark'))&&scene.kind==='step'?picture.current:pane?.querySelector<HTMLElement>('mark');
  if(pane&&lit){const a=lit.getBoundingClientRect(),b=pane.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)pane.scrollTop+=lit===picture.current||a.height>b.height?a.bottom-b.bottom+8:a.top-b.top-30;}
 },[scene,at,turn]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.closest?.('button,select,input')&&e.key===' ')return;if(e.key==='ArrowRight'&&at<n-1)go(at+1);else if(e.key==='ArrowLeft'&&at>0)go(at-1);else if(e.key===' '){e.preventDefault();toggle();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);});
 const toggle=()=>{if(ended||(at===n-1&&phase===2&&!playing))go(0,true);else setPlaying(v=>!v);};
 // With the player paused, the arrow buttons show the finished screen at once.
 useEffect(()=>{if(!playing&&ready&&!ended){const t=[window.setTimeout(()=>setPhase(p=>p<1?1:p),350),window.setTimeout(()=>setPhase(2),1500)];return()=>t.forEach(clearTimeout);}},[at,playing,ready,turn,ended]);
 const lit=scene.kind==='step'?usedNumbers(scene).filter(v=>hueOf(demo,v,at)<0):[],hasPicture=!!q.picture&&showQuestionPicture(q)&&!q.angleConstruction,drawn=!!(q.gridDrawing||q.angleConstruction||q.grouping);
 const hue=(v:number)=>hueOf(demo,v,at,true),model=scene.model.k!=='words',textOnly=scene.kind==='step'&&!model&&!scene.eq&&!scene.picture&&!scene.counting;
 const title=mode==='this'?'Watch it worked out':'Watch one like this';
 return createPortal(<div className="demo-back"><div ref={ref} className={`demo${hasPicture||drawn?' has-picture':''}`} role="dialog" aria-modal="true" aria-label={title}>
  <header className="demo-top"><h2>{title}</h2>{mode==='like'&&<p>The numbers are different from yours.</p>}<button type="button" className="demo-close" aria-label="Close" onClick={onClose}><Icon name="close" size={26}/></button></header>
  <div className="demo-body">
   <section className="demo-question" ref={asked} tabIndex={-1} aria-label="The question"><div className="demo-words">{q.context?.map((c,i)=><p key={i}><Lit text={c} values={lit}/></p>)}<p className="demo-prompt"><Lit text={q.prompt} values={lit}/></p>{q.display&&<p className="demo-display"><Lit text={q.display} values={lit}/></p>}</div>{hasPicture&&<div className="demo-picture" ref={picture}><PaperMaterials model={q.picture!}/></div>}{drawn&&<div className="demo-picture demo-board">{board(q,'')}</div>}</section>
   <section className={`demo-stage kind-${scene.kind}${textOnly?' text-only':''}`} aria-label={scene.kind==='idea'?'The idea':scene.kind==='answer'?'The answer':`Step ${scene.step} of ${demo.steps}`}>
    <p className="demo-label">{scene.kind==='idea'?'The idea':scene.kind==='answer'?'The answer':`Step ${scene.step} of ${demo.steps}`}</p>
    <div className="demo-show" key={`${at}-${turn}`}>
     {scene.kind==='idea'&&<div className="demo-idea"><Icon name="bulb" size={54}/></div>}
     {scene.kind==='answer'?<>{q.choices?<ul className="demo-choices">{q.choices.map(c=><li key={c} className={phase>0?c===q.answer?'yes':'no':''}>{c}{c===q.answer&&phase>0&&<Icon name="check" size={24} strokeWidth={3.4}/>}</li>)}</ul>:drawn?<div className="demo-board done">{board(q,q.answer)}</div>:<p className={`demo-answer${demo.answer.length>28?' long':''}`}>{demo.answer}</p>}</>:<>
      {scene.counting?<div className="demo-counting" role="img" aria-label={`${scene.counting.lit} of ${scene.counting.total} counted`}>{Array.from({length:scene.counting.total},(_,i)=><span key={i} className={i<scene.counting!.lit?'on':''}>{i<scene.counting!.lit?i+1:''}</span>)}</div>:scene.picture?<div className="demo-step-picture"><Picture model={scene.picture}/></div>:null}
      <MovingModel m={scene.model} phase={phase} hue={hue}/>
      {scene.eq&&scene.model.k!=='cards'&&<Equation eq={scene.eq} phase={phase} demo={demo} scene={at}/>}
     </>}
    </div>
    {scene.kind!=='answer'&&<p className={`demo-say${scene.say.length>95?' long':''}`} aria-live="polite">{scene.say}</p>}
    {ended&&<div className="demo-end">{after?<button type="button" className="demo-main" onClick={()=>{onClose();after.act();}}>{after.label}</button>:<button type="button" className="demo-main" onClick={onClose}>{mode==='like'?'Now try yours':'Back to my question'}</button>}<button type="button" className="demo-again" onClick={()=>go(0,true)}><Icon name="refresh" size={22}/>Watch again</button></div>}
   </section>
  </div>
  <footer className="demo-keys">
   <div className="demo-line" role="group" aria-label="Go to a part">{demo.scenes.map((s,i)=><button type="button" key={i} aria-label={s.kind==='idea'?'The idea':s.kind==='answer'?'The answer':`Part ${i+1}: step ${s.step}`} aria-current={i===at?'step':undefined} className={i<at||ended?'done':i===at?'now':''} onClick={()=>go(i)}/>)}</div>
   <button type="button" className="demo-small" aria-pressed={slow} onClick={()=>setSlow(v=>!v)}>Slow</button>
   <button type="button" aria-label="Back one step" disabled={at===0} onClick={()=>go(at-1)}><Icon name="back" size={28}/></button>
   <button type="button" className="demo-play" aria-label={playing?'Pause':ended?'Watch again':'Play'} onClick={toggle}><Icon name={playing?'pause':ended?'refresh':'play'} size={32} filled={!ended}/></button>
   <button type="button" aria-label="Next step" disabled={at===n-1} onClick={()=>go(at+1)}><Icon name="arrowRight" size={28}/></button>
   <button type="button" className="demo-small" aria-pressed={sound} onClick={()=>setSound(v=>!v)}><Icon name="speaker" size={22}/><span>Voice</span></button>
  </footer>
 </div></div>,document.body);
}
