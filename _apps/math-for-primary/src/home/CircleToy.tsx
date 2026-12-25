import {useState} from 'react';

/** Slide it, and a circle opens into a rectangle: why the area is π × r × r. */
const R=104,CX=335,CY=170;
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export function CircleToy(){
 const [t,setT]=useState(0),[n,setN]=useState(16),half=n/2,step=Math.PI*R/n,e=t*t*(3-2*t);
 const slices=Array.from({length:n},(_,i)=>{const top=i<half,k=top?i:i-half,a0=top?Math.PI+(k+.5)*Math.PI/half:Math.PI-(k+.5)*Math.PI/half,slot=(top?2*k:2*k+1)+.5;
  const x=mix(CX,CX-Math.PI*R/2+slot*step,e),y=mix(CY,CY+(top?R/2:-R/2),e),a=mix(a0,top?Math.PI*1.5:Math.PI*.5,e),w=Math.PI/n,p=(q:number)=>`${(x+R*Math.cos(q)).toFixed(2)} ${(y+R*Math.sin(q)).toFixed(2)}`;
  return <path key={i} d={`M${x.toFixed(2)} ${y.toFixed(2)}L${p(a-w)}A${R} ${R} 0 0 1 ${p(a+w)}Z`} fill={top?'#ff7b5c':'#3f8ff0'} stroke="#fff" strokeWidth={n>30?1:2.2} strokeLinejoin="round"/>;});
 const done=t>.97,wide=Math.PI*R;
 return <div className="toy"><svg viewBox="135 38 430 252" role="img" aria-label={done?'The slices make a rectangle, half the way round long and one radius tall':'A circle cut into slices'}>{slices}
   <g opacity={Math.max(0,(t-.9)*10)} stroke="#14233a" strokeWidth="3" fill="none" strokeLinecap="round"><path d={`M${CX-wide/2} ${CY+R/2+26}h${wide}m-9 -7l9 7l-9 7M${CX-wide/2+9} ${CY+R/2+19}l-9 7l9 7`}/><path d={`M${CX+wide/2+26} ${CY-R/2}v${R}m-7 -9l7 9l7 -9M${CX+wide/2+19} ${CY-R/2+9}l7 -9l7 9`}/><g stroke="none" fill="#14233a" fontSize="25" fontWeight="600"><text x={CX} y={CY+R/2+62} textAnchor="middle">half the way round: π × r</text><text x={CX+wide/2+44} y={CY+9}>r</text></g></g>
   <g opacity={Math.max(0,1-t*6)}><path d={`M${CX} ${CY}h${R}`} stroke="#14233a" strokeWidth="4" strokeLinecap="round"/><text x={CX+R/2} y={CY-10} textAnchor="middle" fontSize="25" fontWeight="700" fill="#14233a" stroke="#fff" strokeWidth="5" paintOrder="stroke">r</text></g></svg>
  <input type="range" min="0" max="100" value={Math.round(t*100)} onChange={x=>setT(Number(x.target.value)/100)} aria-label="Slide to open the circle" style={{'--at':`${t*100}%`} as React.CSSProperties}/>
  <p className="toy-say" role="status">{done?<>A rectangle! So the area is <b>π × r × r</b>.</>:t>0?'Keep going…':'Slide to open the circle.'}</p>
  {done&&<div className="toy-more"><span>Slices</span>{[8,16,48].map(k=><button key={k} type="button" aria-pressed={k===n} onClick={()=>setN(k)}>{k}</button>)}</div>}</div>;
}
