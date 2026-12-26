import {useRef} from 'react';
import {Icon} from '../ui/Icon';
import {useDialogFocus} from '../ui/useDialogFocus';
import {SIGHTS,type Sight} from './fly';
import {REGIONS,regionAt,type Region} from './plan';

/** Where to fly: the best-known places first, land by land. */
export function FlySheet({onFly,onClose}:{onFly:(s:Sight)=>void;onClose:()=>void}){
 const box=useDialogFocus(true,onClose),lands=new Map<Region,Sight[]>();for(const s of SIGHTS){const r=regionAt(...s.at);lands.set(r,[...(lands.get(r)??[]),s]);}
 return <div className="game-shade" onClick={onClose}><div className="game-card wide fly-card" ref={box} role="dialog" aria-modal="true" aria-labelledby="fly-title" onClick={e=>e.stopPropagation()}><button type="button" className="game-x" aria-label="Close" onClick={onClose}><Icon name="close" size={24}/></button><h2 id="fly-title">Where shall we fly?</h2><p>The eagle takes you. Your own ride waits for you.</p>
  {[...lands.entries()].map(([r,l])=><section key={r}><h3>{REGIONS[r].name}</h3><ul>{l.map(s=><li key={s.id}><button type="button" onClick={()=>onFly(s)}><span aria-hidden="true">{s.icon}</span><b>{s.name}</b></button></li>)}</ul></section>)}
 </div></div>;
}
/** A button that works for as long as it is held, by finger, mouse or key. */
function Hold({label,icon,on}:{label:string;icon:string;on:(v:boolean)=>void}){const held=useRef(false),set=(v:boolean)=>{if(held.current!==v){held.current=v;on(v);}};
 return <button type="button" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);set(true);}} onPointerUp={()=>set(false)} onPointerCancel={()=>set(false)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();set(true);}}} onKeyUp={()=>set(false)} onBlur={()=>set(false)} onContextMenu={e=>e.preventDefault()}><span aria-hidden="true">{icon}</span>{label}</button>;}
/** The controls while flying. */
export function FlyBar({sight,free,touch,onFast,onTour,onNext,onList,onDrive,onBack}:{sight:Sight;/** The child steers. */free:boolean;touch:boolean;onFast:(on:boolean)=>void;/** The eagle finds its own way again. */onTour:()=>void;onNext:(step:number)=>void;onList:()=>void;/** Drive there for real, where a street leads. */onDrive?:()=>void;onBack:()=>void}){
 return <><div className="fly-name" role="status"><button type="button" aria-label="The place before" onClick={()=>onNext(-1)}>‹</button><p><b><span aria-hidden="true">{sight.icon} </span>{free?'You are flying!':sight.name}</b><small>{free?touch?'Pull up to climb, down to dive, sideways to turn':'↑ climb, ↓ dive, ← → turn, Space faster':sight.fact||(touch?'Pull anywhere to steer the eagle':'Use the arrow keys to steer the eagle')}</small></p><button type="button" aria-label="The next place" onClick={()=>onNext(1)}>›</button></div>
  <div className="fly-climb"><Hold label="Faster" icon="💨" on={onFast}/></div>
  <div className="fly-bar"><button type="button" onClick={onList}><span aria-hidden="true">📍</span>Places</button>{free&&<button type="button" onClick={onTour}><span aria-hidden="true">🦅</span>Show me around</button>}{!free&&onDrive&&<button type="button" onClick={onDrive}><span aria-hidden="true">🚗</span>Drive there</button>}<button type="button" className="is-main" onClick={onBack}>Back to my ride</button></div></>;
}
