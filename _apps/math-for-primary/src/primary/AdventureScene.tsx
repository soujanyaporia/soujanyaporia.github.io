import type { CSSProperties } from 'react';
import { Picture } from './Picture';
import type { Picture as PictureModel } from './generate';
import type { GameKind } from './catalog';

function Firefly({index}:{index:number}) {
  return <svg className="counting-firefly" style={{'--firefly-delay':`${index%5*.6}s`} as CSSProperties} viewBox="0 0 64 64" aria-hidden="true">
    <ellipse className="firefly-glow" cx="32" cy="39" rx="19" ry="17" fill="#ffe971" opacity=".2"/>
    <path d="M29 30C10 10 6 29 18 34L29 37M35 30C54 10 58 29 46 34L35 37" fill="#baf3de" stroke="#fffbe2" strokeWidth="1.5"/>
    <ellipse cx="32" cy="39" rx="10" ry="13" fill="#ffe563" stroke="#ffef9b" strokeWidth="2"/>
    <path d="M24 37h16M24 43h16" stroke="#d8ac3f" strokeWidth="2"/>
    <path d="M28 23l-4-7M36 23l4-7" stroke="#d9edc8" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="32" cy="27" r="8" fill="#315950"/>
    <circle cx="29" cy="26" r="1.7" fill="#fff"/><circle cx="35" cy="26" r="1.7" fill="#fff"/>
    <path d="M30 30q2 2 4 0" fill="none" stroke="#baf3de" strokeWidth="1.3"/>
  </svg>;
}

export function AdventureScene({model,kind,marked=[],onMark}:{model:PictureModel;kind:GameKind;marked?:number[];onMark?:(index:number)=>void}) {
  if (kind==='count' && model.type==='counters' && !model.group) return <div className="forest-question-scene">
    <div className="forest-counting-grid" role={onMark?'group':'img'} aria-label={`${model.count} fireflies`} style={{'--firefly-columns':Math.min(model.count,5)} as CSSProperties}>
      {Array.from({length:model.count},(_,i)=>onMark?<button type="button" key={i} className={`firefly-touch ${marked.includes(i)?'marked':''}`} aria-label={`${marked.includes(i)?'Unmark':'Mark'} firefly ${i+1}`} aria-pressed={marked.includes(i)} onClick={()=>onMark(i)}><Firefly index={i}/>{marked.includes(i)&&<span aria-hidden="true">✓</span>}</button>:<Firefly key={i} index={i}/>)}
    </div>
    <span className="scene-instruction">{onMark?'Tap a firefly to mark it as counted.':'Look closely. Count each firefly once.'}</span>
  </div>;
  return <div className={`illustrated-question scene-${model.type}`}><Picture model={model}/></div>;
}
