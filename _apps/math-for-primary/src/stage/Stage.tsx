import {useEffect,useRef,useState,type PointerEvent,type ReactNode} from 'react';
import type {Paint,Pic,Picture,Shape} from './types';
import './stage.css';

export const PAINT:Record<Paint,[fill:string,edge:string,ink:string]>={blue:['#4a90e2','#2f6cb5','#fff'],sky:['#bfe0fb','#7fb5e2','#14233a'],teal:['#2bb3a3','#1b867a','#fff'],green:['#4cb872','#2f8c51','#fff'],lime:['#c4e58a','#93bd4f','#14233a'],yellow:['#ffcf4a','#dfa017','#14233a'],orange:['#ff9a3d','#d9731a','#14233a'],red:['#ef5b52','#bd3a33','#fff'],pink:['#ffb3cd','#e27fa3','#14233a'],purple:['#9a78dd','#7452b5','#fff'],brown:['#b98454','#8d5f36','#fff'],grey:['#c5ced8','#98a5b3','#14233a'],pale:['#eaf0f6','#c4d0dc','#14233a'],white:['#ffffff','#9fb2c5','#14233a'],ink:['#14233a','#0b1626','#fff'],none:['transparent','transparent','#14233a']};
/** Words in colour must still be easy to read. */
const WORD:Record<Paint,string>={blue:'#2468b4',sky:'#2468b4',teal:'#13776b',green:'#237a43',lime:'#55791a',yellow:'#936300',orange:'#b2540c',red:'#c23a32',pink:'#b8406c',purple:'#6a47ad',brown:'#7d5029',grey:'#5b6a7a',pale:'#5b6a7a',white:'#ffffff',ink:'#14233a',none:'transparent'};

// ---- Gliding from one picture to the next.
type Live=Shape&{_s?:number;_f?:[string,string,string,string,number]};
const NUM=['x','y','w','h','r','x2','y2','up','from','to','rot','size'] as const,ease=(t:number)=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,pop=(t:number)=>1+2.2*(t-1)**3+1.2*(t-1)**2;
const num=(s:string)=>/^\$?\d{1,3}(,\d{3})*(\.\d+)?$|^\$?\d+$/.test(s);
function between(a:Shape|undefined,b:Shape|undefined,ms:number,span:number):Live|null{
 const lag=Math.min(900,(b??a)!.d??0),t=Math.min(1,Math.max(0,(ms-(b?lag:0))/span));
 if(!b)return t>=1?null:{...a!,o:(a!.o??1)*(1-t),_s:1-.25*t};
 if(!a||a.k!==b.k){if(t<=0)return {...b,o:0};return t>=1?b:{...b,o:(b.o??1)*Math.min(1,t*2.2),_s:b.k==='line'||b.k==='hop'||b.k==='brace'||b.k==='text'?1:.4+.6*pop(t)};}
 if(t>=1)return b;const e=ease(t),out={...b} as unknown as Record<string,unknown>,p=a as unknown as Record<string,unknown>,q=b as unknown as Record<string,unknown>;
 for(const k of NUM){const u=p[k],v=q[k];if(typeof u==='number'&&typeof v==='number')out[k]=u+(v-u)*e;else if(k==='rot'&&(u||v))out[k]=((u as number)??0)+(((v as number)??0)-((u as number)??0))*e;}
 out.o=(a.o??1)+((b.o??1)-(a.o??1))*e;
 if(a.k==='poly'&&b.k==='poly'&&a.pts.length===b.pts.length)out.pts=b.pts.map((v,i)=>[a.pts[i][0]+(v[0]-a.pts[i][0])*e,a.pts[i][1]+(v[1]-a.pts[i][1])*e]);
 if('fill' in a&&'fill' in b&&a.fill!==b.fill&&a.fill&&b.fill)out._f=[PAINT[a.fill][0],PAINT[b.fill][0],PAINT[a.fill][1],PAINT[b.fill][1],e];
 const u=p.t,v=q.t;if(typeof u==='string'&&typeof v==='string'&&u!==v){if(num(u)&&num(v)&&!u.includes('.')&&!v.includes('.')){const g=(s:string)=>Number(s.replace(/[$,]/g,'')),n=Math.round(g(u)+(g(v)-g(u))*e);out.t=(v.startsWith('$')?'$':'')+(v.includes(',')||n>9999?n.toLocaleString('en-SG'):String(n));}else if(e<.5)out.t=u;}
 return out as unknown as Live;
}
const calm=()=>typeof document!=='undefined'&&(document.documentElement.dataset.motion==='reduced'||(typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches));
/** The shapes to draw right now, on their way to `to`. */
export function useGlide(to:Picture,span=750):Live[]{
 const [now,setNow]=useState<Live[]>(()=>to),from=useRef<Live[]>([]),shown=useRef<Live[]>(calm()?to:[]),first=useRef(true);
 useEffect(()=>{if(calm()){shown.current=to;setNow(to);return;}from.current=first.current?[]:shown.current;first.current=false;const was=new Map(from.current.map(s=>[s.id,s])),will=new Set(to.map(s=>s.id)),gone=from.current.filter(s=>!will.has(s.id)),began=performance.now();let raf=0;
  const step=(t:number)=>{const ms=t-began,out:Live[]=[];for(const s of gone){const q=between(s,undefined,ms,span*.5);if(q)out.push(q);}for(const s of to){const q=between(was.get(s.id),s,ms,span);if(q)out.push(q);}shown.current=out;setNow(out);if(ms<span+950)raf=requestAnimationFrame(step);else{shown.current=to;setNow(to);}};step(began+.01);raf=requestAnimationFrame(step);return()=>cancelAnimationFrame(raf);
 },[to,span]);
 return now;
}
// ---- Drawing.
const mix=(s:Live):[string,string]=>{const f=PAINT['fill' in s&&s.fill?s.fill:'ink'];if(!s._f)return [f[0],f[1]];const m=(a:string,b:string,e:number)=>{if(a==='transparent'||b==='transparent')return e<.5?a:b;const h=(c:string,i:number)=>parseInt(c.length===4?c[i+1]+c[i+1]:c.slice(1+i*2,3+i*2),16);return `rgb(${[0,1,2].map(i=>Math.round(h(a,i)+(h(b,i)-h(a,i))*e)).join()})`;};return [m(s._f[0],s._f[1],s._f[4]),m(s._f[2],s._f[3],s._f[4])];};
const Words=({x,y,t,size,fill,bold=true,at='middle'}:{x:number;y:number;t:string;size:number;fill:string;bold?:boolean;at?:string})=><text x={x} y={y} fontSize={size} fill={fill} fontWeight={bold?650:500} textAnchor={at as 'middle'}>{t}</text>;
const wedge=(r:number,a:number,b:number)=>{if(b-a>=359.9)return `M0 ${-r}A${r} ${r} 0 1 1 -.01 ${-r}Z`;const p=(d:number)=>{const q=(d-90)*Math.PI/180;return `${(Math.cos(q)*r).toFixed(2)} ${(Math.sin(q)*r).toFixed(2)}`;};return `M0 0L${p(a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${p(b)}Z`;};
function Draw({s}:{s:Live}){
 const [f,e]=mix(s);
 switch(s.k){
  case 'box':{const r=Math.min(s.r??2.4,s.w/2,s.h/2),deep=s.flat?0:Math.min(2.2,s.h*.16),ink=s.ink?PAINT[s.ink][0]:PAINT[s.fill][2],size=s.size??Math.min(9,s.h*.6,s.t?s.w/(s.t.length*.6):9);return <>{deep>0&&<rect x={-s.w/2} y={-s.h/2+deep*.6} width={s.w} height={s.h} rx={r} fill={e}/>}<rect x={-s.w/2} y={-s.h/2-deep*.4} width={s.w} height={s.h} rx={r} fill={f} stroke={s.line||s.fill==='white'?e:'none'} strokeWidth={s.line||s.fill==='white'?.7:0}/>{s.t&&<Words x={0} y={size*.35-deep*.4} t={s.t} size={size} fill={ink}/>}</>;}
  case 'dot':{const size=s.size??Math.min(s.r*1.05,s.t?s.r*2.9/Math.max(1.6,s.t.length):9);return <><circle r={s.r} cy={Math.min(1,s.r*.13)} fill={e}/><circle r={s.r} cy={-Math.min(.3,s.r*.05)} fill={f} stroke={s.fill==='white'?e:'none'} strokeWidth=".6"/>{s.r>2&&s.fill!=='white'&&<ellipse cx={-s.r*.32} cy={-s.r*.45} rx={s.r*.26} ry={s.r*.16} fill="#fff" opacity=".45" transform="rotate(-30)"/>}{s.t&&<Words x={0} y={size*.35} t={s.t} size={size} fill={s.ink?PAINT[s.ink][0]:PAINT[s.fill][2]}/>}</>;}
  case 'text':return <Words x={0} y={0} t={s.t} size={s.size??8} fill={WORD[s.fill??'ink']} bold={s.bold} at={s.at}/>;
  case 'line':{const dx=s.x2-s.x,dy=s.y2-s.y,l=Math.hypot(dx,dy)||1,w=s.w??1,h=s.arrow?w*3.1:0,ux=dx/l,uy=dy/l;return <><line x1={0} y1={0} x2={dx-ux*h*.8} y2={dy-uy*h*.8} stroke={f} strokeWidth={w} strokeLinecap="round" strokeDasharray={s.dash?`${w*2.4} ${w*2.2}`:undefined}/>{s.arrow&&<path d={`M${dx} ${dy}L${dx-ux*h-uy*h*.62} ${dy-uy*h+ux*h*.62}L${dx-ux*h+uy*h*.62} ${dy-uy*h-ux*h*.62}Z`} fill={f}/>}</>;}
  case 'hop':{const dx=s.x2-s.x,dy=s.y2-s.y,w=s.w??1.3,sx=Math.sign(dx)||1,h=3.6,up=s.up;return <><path d={`M0 0C${dx*.12} ${-up*1.34} ${dx*.88} ${dy-up*1.34} ${dx-(s.arrow?sx*h*.12:0)} ${dy-(s.arrow?Math.sign(up)*h*.7:0)}`} fill="none" stroke={f} strokeWidth={w} strokeLinecap="round"/>{s.arrow&&<path d={`M${dx} ${dy}l${-sx*h*.95} ${-Math.sign(up)*h*.72}l${sx*h*1.05} ${-Math.sign(up)*h*.5}Z`} fill={f}/>}</>;}
  case 'pie':return <path d={wedge(s.r,s.from,s.to)} fill={f} stroke={PAINT[s.fill==='white'?'white':s.fill][1]} strokeWidth=".7" strokeLinejoin="round"/>;
  case 'arc':{const w=s.w??1.2,p=(d:number)=>`${(Math.cos(d*Math.PI/180)*s.r).toFixed(2)} ${(-Math.sin(d*Math.PI/180)*s.r).toFixed(2)}`,sw=s.to-s.from;if(Math.abs(sw-90)<.01){const a=s.from*Math.PI/180,b=s.to*Math.PI/180,q=s.r*.8;return <path d={`M${Math.cos(a)*q} ${-Math.sin(a)*q}L${(Math.cos(a)+Math.cos(b))*q} ${-(Math.sin(a)+Math.sin(b))*q}L${Math.cos(b)*q} ${-Math.sin(b)*q}`} fill="none" stroke={f} strokeWidth={w}/>;}return <path d={`M0 0L${p(s.from)}A${s.r} ${s.r} 0 ${Math.abs(sw)>180?1:0} 0 ${p(s.to)}Z`} fill={f} fillOpacity=".28" stroke={f} strokeWidth={w} strokeLinejoin="round"/>;}
  case 'poly':return <path d={`M${s.pts.map(p=>`${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}Z`} fill={f} stroke={s.line||s.fill==='white'?e:'none'} strokeWidth=".8" strokeLinejoin="round"/>;
  case 'frac':{const z=s.size??10,w=Math.max(s.n.length,s.b.length)*z*.62+z*.25,c=WORD[s.fill??'ink'];return <><Words x={0} y={-z*.24} t={s.n} size={z} fill={c}/><line x1={-w/2} x2={w/2} y1={0} y2={0} stroke={c} strokeWidth={z*.1} strokeLinecap="round"/><Words x={0} y={z*.94} t={s.b} size={z} fill={c}/></>;}
  case 'brace':{const l=s.x2-s.x,q=s.over?-1:1,z=s.size??7.5,m=l/2,c=WORD[s.fill??'ink'];return <><path d={`M0 0Q0 ${2.6*q} 2.6 ${2.6*q}L${m-2.6} ${2.6*q}Q${m} ${2.6*q} ${m} ${5.2*q}Q${m} ${2.6*q} ${m+2.6} ${2.6*q}L${l-2.6} ${2.6*q}Q${l} ${2.6*q} ${l} 0`} fill="none" stroke={c} strokeWidth=".9" strokeLinecap="round"/><Words x={m} y={s.over?-7.4:6.8+z*.74} t={s.t} size={z} fill={c}/></>;}
  case 'pic':return <g transform={`scale(${s.w/20}) translate(-10 -10)`}>{PICS[s.n]}</g>;
 }}
const fan=(s:{r:number;from:number;to:number},r:number)=>{const p=(d:number)=>`${(Math.cos(d*Math.PI/180)*r).toFixed(2)} ${(-Math.sin(d*Math.PI/180)*r).toFixed(2)}`;return `M0 0L${p(s.from)}A${r} ${r} 0 ${Math.abs(s.to-s.from)>180?1:0} 0 ${p(s.to)}Z`;},corners=(s:{pts:[number,number][]})=>`M${s.pts.map(p=>p.join(' ')).join('L')}Z`;
/** Where a finger can touch a shape: a little bigger than the shape, and in the same place. */
function Touch({s}:{s:Live}){const no={fill:'transparent'};switch(s.k){
 case 'box':return <rect x={-Math.max(s.w,8)/2} y={-Math.max(s.h,8)/2} width={Math.max(s.w,8)} height={Math.max(s.h,8)} {...no}/>;
 // Short of its ends, so that lines which meet do not steal each other’s taps.
 case 'line':case 'hop':{const x=s.x2-s.x,y=s.y2-s.y,e=Math.min(.2,5/(Math.hypot(x,y)||1));return <line x1={x*e} y1={y*e} x2={x*(1-e)} y2={y*(1-e)} stroke="transparent" strokeWidth="9" strokeLinecap="butt"/>;}
 case 'brace':return <rect x={0} y={s.over?-14:0} width={s.x2-s.x} height={14} {...no}/>;
 case 'arc':return <path d={fan(s,Math.max(s.r*1.45,11))} {...no}/>;
 case 'pie':return <path d={wedge(s.r,s.from,s.to)} {...no}/>;
 case 'poly':return <path d={corners(s)} fill="transparent" stroke="transparent" strokeWidth="3"/>;
 case 'text':{const z=s.size??8,l=Math.max(9,s.t.length*z*.62);return <rect x={s.at==='start'?-1:s.at==='end'?1-l:-l/2} y={-z*.95} width={l} height={z*1.35} {...no}/>;}
 default:return <circle r={s.k==='dot'?Math.max(6,s.r):s.k==='pic'?Math.max(6,s.w*.55):9} {...no}/>;}}
/** The dark outline round a chosen shape. */
function Ring({s}:{s:Live}){switch(s.k){
 case 'box':return <rect x={-s.w/2-1.4} y={-s.h/2-1.8} width={s.w+2.8} height={s.h+3.6} rx="3" className="ring"/>;
 case 'line':case 'hop':return <line x1={0} y1={0} x2={s.x2-s.x} y2={s.y2-s.y} className="ring on-line" strokeLinecap="round"/>;
 case 'arc':return <path d={fan(s,s.r)} className="ring" strokeLinejoin="round"/>;
 case 'pie':return <path d={wedge(s.r,s.from,s.to)} className="ring" strokeLinejoin="round"/>;
 case 'poly':return <path d={corners(s)} className="ring" strokeLinejoin="round"/>;
 case 'text':{const z=s.size??8,l=s.t.length*z*.62+3;return <rect x={s.at==='start'?-1.5:s.at==='end'?1.5-l:-l/2} y={-z*.95} width={l} height={z*1.35} rx="2.4" className="ring"/>;}
 case 'brace':return null;
 default:return <circle r={s.k==='dot'?s.r+1.6:s.k==='pic'?s.w*.55+1.6:9} className="ring"/>;}}
/** `hit` makes the named shapes tappable; `hot` rings the chosen ones. */
export function Stage({pic,label,span,hit,hot,good,onTap,drag,onDrop,onMove,children}:{pic:Picture;label?:string;span?:number;hit?:string[];hot?:string[];good?:string[];onTap?:(id:string)=>void;/** Shapes that can be dragged. */drag?:string[];onDrop?:(id:string,x:number,y:number)=>void;onMove?:(x:number,y:number,end:boolean)=>void;children?:ReactNode}){
 const now=useGlide(pic,span),svg=useRef<SVGSVGElement>(null),[held,setHeld]=useState<{id:string;dx:number;dy:number;x:number;y:number}|null>(null);
 const spot=(e:PointerEvent)=>{const m=svg.current!.getScreenCTM()!,p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return [Math.min(157,Math.max(3,p.x)),Math.min(87,Math.max(3,p.y))] as const;};
 const sliding=useRef(false),pieces=!!drag?.length;
 // A second guard for iPad: while a finger is on a picture with pieces to drag, the page must not scroll away under it.
 useEffect(()=>{const el=svg.current;if(!el||!pieces)return;const stop=(e:TouchEvent)=>{if(e.cancelable)e.preventDefault();};el.addEventListener('touchmove',stop,{passive:false});return()=>el.removeEventListener('touchmove',stop);},[pieces]);
 return <svg ref={svg} className={`stage ${onMove?'can-slide':''} ${pieces?'can-drag':''}`} viewBox="0 0 160 90" role="img" aria-label={label??'Moving picture'}
  onPointerDown={onMove?e=>{sliding.current=true;e.currentTarget.setPointerCapture(e.pointerId);onMove(...spot(e),false);}:undefined}
  onPointerMove={onMove?e=>{if(sliding.current)onMove(...spot(e),false);}:held?e=>{const [x,y]=spot(e);setHeld(h=>h&&{...h,x:x-h.dx,y:y-h.dy});}:undefined}
  onPointerUp={onMove?e=>{if(sliding.current){sliding.current=false;onMove(...spot(e),true);}}:held?()=>{const h=held;setHeld(null);onDrop?.(h.id,h.x,h.y);}:undefined}
  onPointerCancel={()=>{sliding.current=false;setHeld(null);}}>
  {[...now.filter(s=>s.id!==held?.id),...now.filter(s=>s.id===held?.id)].map(s=>{const up=held?.id===s.id,x=up?held!.x:s.x,y=up?held!.y:s.y,tap=hit?.includes(s.id),can=drag?.includes(s.id);
   return <g key={s.id} transform={`translate(${x} ${y}) rotate(${s.rot??0}) scale(${(s._s??1)*(up?1.12:1)})`} opacity={s.o??1} pointerEvents={(hit||drag)&&!tap&&!can?'none':undefined} className={`${tap?'is-tap':''} ${can?'is-drag':''} ${hot?.includes(s.id)?'is-hot':''} ${good?.includes(s.id)?'is-good':''}`} {...(tap?{role:'button',tabIndex:0,'aria-pressed':!!hot?.includes(s.id),'aria-label':`${'t' in s&&s.t?s.t:s.k==='pic'?s.n:s.id}`,onClick:()=>onTap?.(s.id),onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();onTap?.(s.id);}}}:{})}
    onPointerDown={can?e=>{const [px,py]=spot(e);svg.current!.setPointerCapture(e.pointerId);setHeld({id:s.id,dx:px-s.x,dy:py-s.y,x:s.x,y:s.y});}:undefined}>
    {(tap||can)&&<Touch s={s}/>}{tap||can?<g pointerEvents="none"><Draw s={s}/></g>:<Draw s={s}/>}{hot?.includes(s.id)&&<Ring s={s}/>}</g>;})}
  {children}
 </svg>;
}
const P=(d:string,fill:string,k?:string)=><path key={k??d} d={d} fill={fill}/>;
/** Small drawings on a 20 by 20 square. */
const PICS:Record<Pic,ReactNode>={
 apple:<>{P('M10 6C7 3.6 2 5 2 10.6 2 15 5 19 7.6 19c1 0 1.6-.5 2.4-.5s1.4.5 2.4.5C15 19 18 15 18 10.6 18 5 13 3.6 10 6Z','#e8493f')}{P('M10 6c0-2 .8-3.6 2.2-4.6l1 .9C11.8 3.3 11 4.500 11 6Z','#7a4b2a')}{P('M12 4c1-2 3.300-2.700 5-2.200C16.600 3.800 14.500 5 12 4Z','#58a944')}<ellipse cx="6" cy="9" rx="1.500" ry="2.400" fill="#fff" opacity=".4"/></>,
 orange:<><circle cx="10" cy="11" r="8" fill="#ff9a2e"/>{P('M10 4c.8-2 3-2.800 5-2.200C14.400 4 12.400 5 10 4Z','#58a944')}<ellipse cx="6.600" cy="8" rx="2" ry="1.500" fill="#fff" opacity=".4"/></>,
 cookie:<><circle cx="10" cy="10.500" r="8.600" fill="#b9793f"/><circle cx="10" cy="9.900" r="8.600" fill="#dba565"/>{[[7,6.500],[12.500,6],[14.500,11],[9.500,11],[6,13],[11.500,15]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.350" fill="#5a3420"/>)}</>,
 cake:<>{P('M2 9h16v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 2 17Z','#f6d9a8')}{P('M2 9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3c-1.300 1.600-2.700 1.600-4 0-1.300 1.600-2.700 1.600-4 0-1.300 1.600-2.700 1.600-4 0-1.300 1.600-2.700 1.600-4 0Z','#ff8fb0')}<rect x="9.300" y="3" width="1.400" height="4" fill="#5aa9e6"/>{P('M10 .6c1 1 1 2.300 0 2.500-1-.2-1-1.500 0-2.500Z','#ffb81f')}</>,
 pizza:<>{P('M10 19 1.800 4.500C6.500 1 13.500 1 18.200 4.500Z','#ffd25e')}{P('M1.800 4.500C6.500 1 13.500 1 18.200 4.500l-1 1.900C13 3.500 7 3.500 2.800 6.400Z','#c9843e')}<circle cx="8" cy="8" r="1.500" fill="#d8453b"/><circle cx="12.500" cy="8.500" r="1.500" fill="#d8453b"/><circle cx="10" cy="13" r="1.400" fill="#d8453b"/></>,
 ball:<><circle cx="10" cy="10" r="8.600" fill="#ef5b52"/>{P('M2 7c5 2 11 2 16 0a8.600 8.600 0 0 1 0 6c-5-2-11-2-16 0a8.600 8.600 0 0 1 0-6Z','#fff')}<ellipse cx="7" cy="5" rx="2" ry="1.200" fill="#fff" opacity=".6"/></>,
 star:P('M10 1.500 12.600 7l6 .8-4.400 4.200 1.100 6L10 15.100 4.700 18l1.100-6L1.400 7.800l6-.8Z','#ffc02e'),
 flower:<>{[0,72,144,216,288].map(a=><ellipse key={a} cx="10" cy="5" rx="3.200" ry="4" fill="#ff8fb0" transform={`rotate(${a} 10 10)`}/>)}<circle cx="10" cy="10" r="3" fill="#ffcf4a"/></>,
 fish:<>{P('M1 10c3-5.500 10-6 13.500-1.500L19 5v10l-4.500-3.500C11 16 4 15.500 1 10Z','#ff9a3d')}<circle cx="5.500" cy="9" r="1.100" fill="#14233a"/>{P('M9 6.500c1.500 2 1.500 5 0 7','#ffcf8f')}</>,
 book:<>{P('M2 3h7a1.500 1.500 0 0 1 1 .5V18a2 2 0 0 0-1.500-.7H2Z','#4a90e2')}{P('M18 3h-7a1.500 1.500 0 0 0-1 .5V18a2 2 0 0 1 1.500-.7H18Z','#2f6cb5')}{P('M3.500 6h4.500v1H3.500zM3.500 9h4.500v1H3.500zM12 6h4.500v1H12zM12 9h4.500v1H12z','#fff')}</>,
 pencil:<g transform="rotate(45 10 10)"><rect x="8" y="1" width="4" height="2.500" rx="1" fill="#ff8fb0"/><rect x="8" y="3.500" width="4" height="11" fill="#ffcf4a"/>{P('M8 14.500h4L10 19Z','#f2d2a6')}{P('M9.200 17.200h1.600L10 19Z','#14233a')}</g>,
 bus:<><rect x="1" y="4" width="18" height="11.500" rx="2.500" fill="#ef5b52"/>{[2.600,7,11.400].map(x=><rect key={x} x={x} y="6" width="3.600" height="3.800" rx=".7" fill="#d9f0fb"/>)}<rect x="15.600" y="6" width="2.400" height="7" rx=".6" fill="#d9f0fb"/><circle cx="5.500" cy="15.800" r="2.200" fill="#26303d"/><circle cx="14" cy="15.800" r="2.200" fill="#26303d"/></>,
 car:<>{P('M1.500 11.500 4 7.500C5 6 6 5.500 7.500 5.500h4.500c1.300 0 2.300.5 3.200 1.500l2.300 3 1 .8v4h-17Z','#4a90e2')}{P('M5 10l1.500-2.400c.4-.6.800-.8 1.500-.8h1.300V10zM10.500 6.800H12c.8 0 1.300.3 1.800.9L15.500 10h-5z','#d9f0fb')}<circle cx="5.800" cy="14.800" r="2.200" fill="#26303d"/><circle cx="14.200" cy="14.800" r="2.200" fill="#26303d"/></>,
 shirt:P('M7 2 1 5.500l2 4.500 2.500-1V18h9V9l2.500 1 2-4.500L13 2c-1 2-5 2-6 0Z','#2bb3a3'),
 jar:<><rect x="5" y="1.500" width="10" height="3" rx="1" fill="#b98454"/><rect x="3" y="4" width="14" height="14.500" rx="3.500" fill="#d9f0fb" stroke="#7fb5e2" strokeWidth=".7"/><rect x="4" y="9" width="12" height="8.500" rx="2.500" fill="#ff9a3d"/></>,
 bottle:<><rect x="8" y="1" width="4" height="2.500" rx=".8" fill="#ef5b52"/>{P('M8.500 3.500h3v2.500c2.500 1 3 2.500 3 4.500v6.500a1.800 1.800 0 0 1-1.800 1.800H7.300A1.800 1.800 0 0 1 5.500 17v-6.500c0-2 .5-3.500 3-4.500Z','#bfe0fb')}<rect x="5.500" y="11" width="9" height="4" fill="#4a90e2"/></>,
 egg:<>{P('M10 2c4 0 6.800 6 6.800 10a6.800 6.800 0 0 1-13.600 0C3.200 8 6 2 10 2Z','#f6e3c6')}<ellipse cx="7.500" cy="8" rx="1.500" ry="2.500" fill="#fff" opacity=".7"/></>,
 bird:<>{P('M3 11a7 7 0 0 1 13.500-2.500L19.500 10l-3 1.500A7 7 0 0 1 3 13L.5 9.500Z','#5aa9e6')}{P('M6 10c2-2 6-1.500 6.500 1-1.500 2.500-5 2.500-6.500-1Z','#2f6cb5')}<circle cx="14.300" cy="8.300" r=".9" fill="#14233a"/>{P('M16.500 8.500 19.500 10l-3 1.500Z','#ffb81f')}</>,
 leaf:<>{P('M2 18C1 8 7 2 18 2c0 11-5 16-13 14.500Z','#4cb872')}{P('M2 18 13 6.500l.6.6L2.800 18.500Z','#2f8c51')}</>,
 gift:<><rect x="2" y="8" width="16" height="10.500" rx="1.200" fill="#9a78dd"/><rect x="1" y="5.500" width="18" height="4" rx="1" fill="#7452b5"/><rect x="8.600" y="5.500" width="2.800" height="13" fill="#ffcf4a"/>{P('M10 5.500C7 5.500 4 4 5.500 2S9.500 3 10 5.500c.5-2.500 3-5.500 4.500-3.500S13 5.500 10 5.500Z','#ffcf4a')}</>,
 balloon:<><ellipse cx="10" cy="7.500" rx="6" ry="7" fill="#ef5b52"/>{P('M9 14.300h2l.6 1.500H8.400Z','#bd3a33')}<path d="M10 15.800c2 1.500-1.500 2.500 0 4" fill="none" stroke="#98a5b3" strokeWidth=".6"/><ellipse cx="7.700" cy="5" rx="1.300" ry="2" fill="#fff" opacity=".5"/></>,
 coin:<><circle cx="10" cy="10.600" r="8.300" fill="#c98f14"/><circle cx="10" cy="9.800" r="8.300" fill="#ffcf4a"/><circle cx="10" cy="9.800" r="6.300" fill="none" stroke="#dfa017" strokeWidth=".9"/></>,
 bag:<>{P('M3 7h14l1.300 10a1.700 1.700 0 0 1-1.700 1.900H3.400A1.700 1.700 0 0 1 1.700 17Z','#ff9a3d')}<path d="M6.500 9V5.500a3.500 3.500 0 0 1 7 0V9" fill="none" stroke="#8d5f36" strokeWidth="1.200" strokeLinecap="round"/></>,
 tree:<><rect x="8.700" y="12" width="2.600" height="7" fill="#8d5f36"/><circle cx="10" cy="7" r="6" fill="#4cb872"/><circle cx="5.800" cy="9.500" r="4" fill="#3da363"/><circle cx="14.200" cy="9.500" r="4" fill="#5fc583"/></>,
 house:<><rect x="3.500" y="8.500" width="13" height="10" fill="#fff0d6"/>{P('M10 1.500 1 9.500h18Z','#ef5b52')}<rect x="8.300" y="12.500" width="3.400" height="6" fill="#8d5f36"/><rect x="4.900" y="11" width="2.300" height="2.500" fill="#7fb5e2"/><rect x="12.800" y="11" width="2.300" height="2.500" fill="#7fb5e2"/></>,
 boy:<>{P('M3 20c0-4.500 3-6.500 7-6.500s7 2 7 6.500Z','#4a90e2')}<circle cx="10" cy="8" r="5.500" fill="#e8b48a"/>{P('M4.300 8C4 3.500 7 1.500 10.500 1.700 14 1.500 16 4 15.700 8c-1-2-2-3-3-3.300C10 5.800 6 5 4.300 8Z','#3a2a20')}<circle cx="8" cy="8.700" r=".75" fill="#14233a"/><circle cx="12" cy="8.700" r=".75" fill="#14233a"/><path d="M8.300 11c1 .9 2.400.9 3.400 0" fill="none" stroke="#a3543c" strokeWidth=".7" strokeLinecap="round"/></>,
 girl:<>{P('M4.200 13C2 7 5 1.500 10 1.500S18 7 15.800 13Z','#5a3420')}{P('M3 20c0-4.500 3-6.500 7-6.500s7 2 7 6.500Z','#ff8fb0')}<circle cx="10" cy="8.300" r="5.200" fill="#f0c7a0"/>{P('M4.800 8C5 4 8 3 10 3s5 1 5.200 5C13 7 11.500 6 11 4.800 10 6.500 7 7.500 4.800 8Z','#5a3420')}<circle cx="8" cy="9" r=".75" fill="#14233a"/><circle cx="12" cy="9" r=".75" fill="#14233a"/><path d="M8.300 11.200c1 .9 2.400.9 3.400 0" fill="none" stroke="#a3543c" strokeWidth=".7" strokeLinecap="round"/></>,
 sun:<>{[0,45,90,135,180,225,270,315].map(a=><rect key={a} x="9.200" y=".3" width="1.600" height="3.200" rx=".8" fill="#ffb81f" transform={`rotate(${a} 10 10)`}/>)}<circle cx="10" cy="10" r="5.300" fill="#ffcf4a"/></>,
 cup:<>{P('M3 4h12l-1.300 13a1.700 1.700 0 0 1-1.700 1.500H6A1.700 1.700 0 0 1 4.300 17Z','#5aa9e6')}{P('M3.300 7h11.400l-.3 3H3.600Z','#fff')}<rect x="11" y="0" width="1.300" height="8" rx=".6" fill="#ef5b52" transform="rotate(14 11 4)"/></>,
 ticket:<>{P('M1 5h18v3.500a1.800 1.800 0 0 0 0 3V15H1v-3.500a1.800 1.800 0 0 0 0-3Z','#ffcf4a')}<path d="M13 5.500v9" stroke="#dfa017" strokeWidth=".8" strokeDasharray="1.200 1"/><rect x="3.500" y="8" width="7" height="1.200" fill="#8a5a00"/><rect x="3.500" y="10.800" width="5" height="1.200" fill="#8a5a00"/></>,
};
