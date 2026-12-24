import {useEffect,useId,useRef,useState,type PointerEvent as Ptr} from 'react';
import type {HillSpec} from './types';

export const group=(n:number)=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,',');
const X0=130,X1=870,LOW=330;
/** Height of the hill, 0 at the ends and 1 at the top. */
const rise=(t:number)=>(1-Math.cos(Math.min(1,Math.max(0,t))*2*Math.PI))/2,px=(t:number)=>X0+(X1-X0)*t;
const small=()=>typeof matchMedia!=='undefined'&&matchMedia('(max-width:620px)').matches;
const calm=()=>document.documentElement.dataset.motion==='reduced'||(typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches);
export const rollEnd=(h:HillSpec,v:number):'lo'|'hi'=>v>=(h.lo+h.hi)/2?'hi':'lo';

/**
 * `drag`: the child moves the ball and lets go. `pick`: the child taps an end. `roll`: count up to make the ball roll.
 */
export function Hill({hill,value,drag=false,pick,roll=0,to,onMove,onRolled,lit,short=false}:{/** The ground ends under the numbers, to leave room for keys. */short?:boolean;hill:HillSpec;value:number;drag?:boolean;pick?:(e:'lo'|'hi')=>void;roll?:number;to?:'lo'|'hi';onMove?:(v:number,done:boolean)=>void;onRolled?:()=>void;/** This end glows. */lit?:'lo'|'hi'|null}){
 const phone=small(),TOP=phone?(short?20:-130):96,big=phone?1.62:1,VY=phone?(short?-120:-330):0,VH=phone?(short?600:820):460,py=(t:number)=>LOW-(LOW-TOP)*rise(t),curve=(from:number,to:number,n=60)=>Array.from({length:n+1},(_,i)=>{const t=from+(to-from)*i/n;return `${px(t).toFixed(1)} ${py(t).toFixed(1)}`;}).join('L');
 const id=useId().replace(/\W/g,''),{lo,hi}=hill,span=hi-lo,step=span/100>=1?span/100:span/10,box=useRef<SVGSVGElement>(null),[t,setT]=useState((value-lo)/span),[held,setHeld]=useState(false),[spin,setSpin]=useState(0),raf=useRef(0);
 useEffect(()=>{setT((value-lo)/span);},[value,lo,span]);
 useEffect(()=>{if(!roll)return;const from=(value-lo)/span,end=(to??rollEnd(hill,value))==='hi'?1:0;if(calm()){setT(end);onRolled?.();return;}
  let pos=from,v=0,last=performance.now(),rest=0;const go=(now:number)=>{const dt=Math.min(.032,(now-last)/1000);last=now;const slope=Math.sin(pos*2*Math.PI),dir=end?1:-1;v+=(dir*Math.max(.35,Math.abs(slope))*2.1-v*1.15)*dt;pos+=v*dt;if(end?pos>=1:pos<=0){pos=end;v*=-.28;rest++;}setT(pos);setSpin(a=>a+v*dt*760);if(rest>2||rest&&Math.abs(v)<.04){setT(end);onRolled?.();return;}raf.current=requestAnimationFrame(go);};
  raf.current=requestAnimationFrame(go);return()=>cancelAnimationFrame(raf.current);
 },[roll]);
 const at=(e:Ptr)=>{const r=box.current!.getBoundingClientRect(),s=Math.max(1000/r.width,VH/r.height),x=(e.clientX-r.left-r.width/2)*s+500;return Math.min(hi,Math.max(lo,Math.round((lo+(x-X0)/(X1-X0)*span)/step)*step));};
 const move=(e:Ptr,done=false)=>{if(!drag||!held&&!done&&e.type!=='pointerdown')return;onMove?.(at(e),done);};
 const x=px(t),y=py(t)-40*big,shown=roll?null:value,ends=(['lo','hi'] as const).map(k=>({k,v:k==='lo'?lo:hi,x:k==='lo'?X0:X1}));
 return <svg ref={box} className={`hill ${drag?'can-drag':''}`} viewBox={`0 ${VY} 1000 ${VH}`} role="img" aria-label={`A hill from ${group(lo)} to ${group(hi)}. The ball is at ${group(value)}.`}
  onPointerDown={e=>{if(!drag)return;e.currentTarget.setPointerCapture(e.pointerId);setHeld(true);move(e);}} onPointerMove={move} onPointerUp={e=>{if(held){setHeld(false);move(e,true);}}} onPointerCancel={()=>setHeld(false)}>
  <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" y1="96" x2="0" y2="470"><stop offset="0" stopColor="#8fd48a"/><stop offset=".55" stopColor="#5fb878"/><stop offset="1" stopColor="#3f9468"/></linearGradient><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfe9f7"/><stop offset="1" stopColor="#e8f5ee"/></linearGradient><radialGradient id={`${id}b`} cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#ffb199"/><stop offset=".45" stopColor="#f2643f"/><stop offset="1" stopColor="#b93a22"/></radialGradient><filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>
  <path d={`M0 ${LOW+20}C120 ${LOW-60} 220 ${LOW-120} 360 ${LOW-70}S640 ${LOW-190} 760 ${LOW-90}S930 ${LOW-60} 1000 ${LOW-40}C1120 ${LOW-20} 1260 ${LOW-130} 1420 ${LOW-60}S1800 ${LOW-90} 2400 ${LOW-40}V460H-1400V${LOW-50}C-900 ${LOW-120} -620 ${LOW-20} -420 ${LOW-80}S-120 ${LOW-20} 0 ${LOW+20}Z`} fill={`url(#${id}f)`}/>
  <path d={`M-1400 ${LOW+8}L${X0-30} ${LOW+8}Q${X0-10} ${LOW+4} ${curve(0,1)}Q${X1+10} ${LOW+4} ${X1+30} ${LOW+8}L2400 ${LOW+8}V${short?(phone?480:460):1700}H-1400Z`} fill={`url(#${id}g)`}/>
  <path d={`M${curve(0,1)}`} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="6" strokeLinecap="round"/>
  <line x1={px(.5)} x2={px(.5)} y1={TOP+16} y2={LOW-6} stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round"/>
  {Array.from({length:9},(_,i)=>(i+1)/10).map(k=><circle key={k} cx={px(k)} cy={py(k)+16} r={k===.5?0:4} fill="#fff" fillOpacity=".7"/>)}
  {ends.map(e=><g key={e.k} className={`hill-end ${pick?'can-pick':''} ${lit===e.k?'lit':''}`} {...(pick?{role:'button',tabIndex:0,'aria-label':`Roll to ${group(e.v)}`,onClick:()=>pick(e.k),onKeyDown:(k:React.KeyboardEvent)=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();pick(e.k);}}}:{})}><g transform={`translate(${phone?(e.k==='lo'?172:828):e.x} ${LOW+34}) scale(${phone?1.5:1})`}><rect x="-104" y="0" width="208" height="78" rx="26"/><text y="54" textAnchor="middle" fontSize="42" fontWeight="650">{group(e.v)}</text></g></g>)}
  <ellipse cx={x} cy={py(t)+4} rx="32" ry="8" fill="#14402c" opacity=".35" filter={`url(#${id}s)`}/>
  <g transform={`translate(${x} ${y+(held?-8:0)}) scale(${big})`} className="hill-ball"><circle r="38" fill={`url(#${id}b)`}/><g transform={`rotate(${spin})`}><path d="M-34-8Q0 12 34-8" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round"/></g>{shown!==null&&<g transform="translate(0 -76)"><rect x="-88" y="-34" width="176" height="60" rx="22" fill="#14233a"/><path d="M-12 24L0 38L12 24Z" fill="#14233a"/><text y="11" textAnchor="middle" fontSize="36" fontWeight="650" fill="#fff">{group(shown)}</text></g>}</g>
  {drag&&<foreignObject x="0" y="0" width="1" height="1"><input type="range" className="sr-only" aria-label="Move the ball" min={lo} max={hi} step={step} value={value} onChange={e=>onMove?.(Number(e.target.value),false)} onKeyUp={e=>{if(e.key==='Enter')onMove?.(value,true);}}/></foreignObject>}
 </svg>;
}
