import {useEffect,useMemo,useState} from 'react';
import type {Question} from '../primary/generate';
import {track} from '../analytics';
import {Icon} from '../ui/Icon';
import {buildDemo,demoSeconds,posterScene} from './scenes';
import {MovingModel} from './Models';
import {DemoPlayer,loadVoices} from './DemoPlayer';
import {similarQuestion} from './similar';
import './demo.css';

type Where='paper'|'practice'|'lesson';
/** A moment from the film itself, so the button shows what will play. */
function Poster({q}:{q:Question}){
 const scene=useMemo(()=>{const d=buildDemo(q),i=posterScene(d);return i<0?null:d.scenes[i];},[q]);
 return <span className="demo-poster" aria-hidden="true">{scene?<span className="demo-poster-in"><MovingModel m={scene.model} phase={1}/></span>:<span className="demo-poster-sum">{q.display??'1  2  3'}</span>}<span className="demo-play-badge"><Icon name="play" size={34} filled/></span></span>;
}
/** The large button that opens the demonstration of this very question. */
export function DemoCard({question:q,missed=false,where,after,start=false,onClosed}:{question:Question;missed?:boolean;where:Where;after?:{label:string;act:()=>void};start?:boolean;onClosed?:()=>void}){
 const [open,setOpen]=useState(start),demo=useMemo(()=>buildDemo(q),[q]);
 useEffect(()=>{void loadVoices();},[]);
 return <><button type="button" className={`demo-card${missed?' missed':''}`} data-no-tap="true" onClick={()=>{track('demo_open',{place:where,mode:'this',missed});setOpen(true);}}>
  <Poster q={q}/><span className="demo-card-words"><strong>{missed?'See how to get it':'Watch it worked out'}</strong><span>A moving picture with your numbers</span><small>{demo.steps} step{demo.steps===1?'':'s'}, about {demoSeconds(demo)} seconds</small></span></button>
  {open&&<DemoPlayer question={q} mode="this" onClose={()=>{setOpen(false);onClosed?.();}} after={after}/>}</>;
}
/** Types whose fixed example was already watched since the app opened. The next time, a new one is made. */
const watched=new Set<string>();
/** Help before answering: another question of the same kind, worked out. It never gives this answer away. */
export function DemoLike({question:q,activityId,where,strong=false}:{question:Question;activityId?:string;where:Where;strong?:boolean}){
 const [like,setLike]=useState<Question|null>(null),[none,setNone]=useState(false);
 useEffect(()=>{void loadVoices();},[]);
 if(none)return <p className="demo-none" role="status">There is no second question of this kind to show. Try a clue.</p>;
 return <><button type="button" className={`demo-like${strong?' strong':''}`} data-no-tap="true" onClick={()=>{const type=q.sourceActivityId??activityId??'',found=similarQuestion(q,activityId,watched.has(type));if(!found){setNone(true);return;}watched.add(type);track('demo_open',{place:where,mode:'like'});setLike(found);}}><i><Icon name="play" size={20} filled/></i><span><strong>Watch one like this</strong><small>{strong?'See the steps, then try yours again':'Same kind of question, different numbers'}</small></span></button>
  {like&&<DemoPlayer question={like} mode="like" onClose={()=>setLike(null)}/>}</>;
}
