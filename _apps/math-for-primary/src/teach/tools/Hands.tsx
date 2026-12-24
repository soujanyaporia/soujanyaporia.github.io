import {useRef,useState,type PointerEvent as Ptr,type ReactNode} from 'react';
import './hands.css';

/** Things a child moves with a finger to find an idea out. Each one is plain data, so a task can say where it starts and where it should end. */
export type HandsTool={kind:'hands'}&(
 /** A marker on a number line. `snap` lights the two round numbers it lies between, and the nearer one glows. */
 |{mode:'slide';min:number;max:number;step:number;value:number;snap?:number;unit?:string;ticks?:number}
 /** Place-value blocks, biggest place first. Ten of one can be swapped for one of the next, and back. */
 |{mode:'blocks';places:number[];counts:number[]}
 /** Put each card in a bin. `at` says which bin each card is in, or null. */
 |{mode:'sort';bins:string[];cards:string[];at:(number|null)[]}
 /** Put the cards in order, first to last. */
 |{mode:'order';cards:string[];ends?:[string,string]}
 /** Shade squares. `fixed` ones are given. `mirror` draws a fold line after that column. */
 |{mode:'grid';w:number;h:number;on:number[];fixed?:number[];mirror?:number}
 /** Choose how many equal pieces, then shade some. */
 |{mode:'cut';shape:'bar'|'circle';parts:number;shaded:number;lockParts?:boolean}
 /** Notes and coins in cents. `paid` counts how many of each. */
 |{mode:'pay';coins:number[];paid:number[]}
 /** Minutes after midnight on a round clock. */
 |{mode:'clock';minutes:number;step?:number});
export type HandsMode=HandsTool['mode'];

const show=(n:number)=>{const [w,d]=String(Math.round(n*1000)/1000).split('.');return w.replace(/\B(?=(\d{3})+$)/g,',')+(d?'.'+d:'');};
export const money=(c:number)=>c%100||c<100?`$${(c/100).toFixed(2)}`:`$${c/100}`;
const same=(a:number[],b:number[])=>a.length===b.length&&[...a].sort((x,y)=>x-y).every((v,i)=>v===[...b].sort((x,y)=>x-y)[i]);
/** Is this what the task asked for? The order of taps never matters. */
export function handsMatch(t:HandsTool,goal:HandsTool):boolean{
 if(t.mode==='slide'&&goal.mode==='slide')return Math.abs(t.value-goal.value)<t.step/2;
 if(t.mode==='blocks'&&goal.mode==='blocks')return t.counts.every((c,i)=>c===goal.counts[i]);
 if(t.mode==='sort'&&goal.mode==='sort')return t.at.every((c,i)=>c===goal.at[i]);
 if(t.mode==='order'&&goal.mode==='order')return t.cards.join('|')===goal.cards.join('|');
 if(t.mode==='grid'&&goal.mode==='grid')return same(t.on,goal.on);
 if(t.mode==='cut'&&goal.mode==='cut')return t.parts===goal.parts&&t.shaded===goal.shaded;
 if(t.mode==='pay'&&goal.mode==='pay')return paidTotal(t)===paidTotal(goal);
 if(t.mode==='clock'&&goal.mode==='clock')return t.minutes%720===goal.minutes%720;
 return false;
}
export const paidTotal=(t:Extract<HandsTool,{mode:'pay'}>)=>t.paid.reduce((n,k,i)=>n+k*t.coins[i],0);
export const blocksTotal=(t:Extract<HandsTool,{mode:'blocks'}>)=>t.counts.reduce((n,k,i)=>n+k*t.places[i],0);

type P<M extends HandsMode>={t:Extract<HandsTool,{mode:M}>;set?:(t:HandsTool)=>void};
const Pick=({children,label,onClick,disabled}:{children:ReactNode;label:string;onClick:()=>void;disabled?:boolean})=><button type="button" className="hand-btn" aria-label={label} disabled={disabled} onClick={onClick}>{children}</button>;

function Slide({t,set}:P<'slide'>){
 const box=useRef<SVGSVGElement>(null),span=t.max-t.min,x=(v:number)=>50+700*(v-t.min)/span,ticks=t.ticks??10,low=t.snap?Math.floor(t.value/t.snap+1e-9)*t.snap:0,up=t.snap&&Math.abs(low-t.value)>1e-9?low+t.snap:low,near=t.snap?(t.value-low>=t.snap/2-1e-9?up:low):null,exact=low===up;
 const to=(v:number)=>set?.({...t,value:Math.round(Math.min(t.max,Math.max(t.min,Math.round((v-t.min)/t.step)*t.step+t.min))*1000)/1000});
 const move=(e:Ptr)=>{if(!set||e.type==='pointermove'&&!(e.buttons&1))return;const r=box.current!.getBoundingClientRect();to(t.min+((e.clientX-r.left)/r.width*800-50)/700*span);};
 return <div className="hand-slide"><svg ref={box} viewBox="0 0 800 230" className={set?'live':''} onPointerDown={e=>{(e.currentTarget as Element).setPointerCapture?.(e.pointerId);move(e);}} onPointerMove={move} role="img" aria-label={`Number line from ${show(t.min)} to ${show(t.max)}. The marker is at ${show(t.value)}${t.unit?' '+t.unit:''}.`}>
  <rect x="50" y="138" width="700" height="12" rx="6" fill="#d8e2ec"/>
  {t.snap&&!exact&&<rect x={x(Math.min(near!,t.value))} y="138" width={Math.abs(x(near!)-x(t.value))} height="12" fill="#ffc02e"/>}
  {Array.from({length:ticks+1},(_,i)=>{const v=t.min+span*i/ticks,big=i===0||i===ticks||ticks%2===0&&i===ticks/2,lit=t.snap&&!exact&&Math.abs(v-near!)<1e-6,end=t.snap&&(Math.abs(v-low)<1e-6||Math.abs(v-up)<1e-6);return <g key={i}><line x1={x(v)} x2={x(v)} y1={big||end?122:130} y2="158" stroke="#4d6178" strokeWidth={big||end?5:3}/>{(big||end||ticks<=6||ticks<=10&&!t.snap&&i%(show(t.max).length>4?2:1)===0)&&<g className={lit?'hand-lit':''}>{lit&&<rect x={x(v)-52} y="168" width="104" height="42" rx="21" fill="#ffc02e"/>}<text x={x(v)} y="198" textAnchor="middle" fontSize={lit||end||big?26:ticks>8?17:21} fontWeight={lit||end||big?700:500} fill="#14233a">{show(v)}</text></g>}</g>;})}
  <g className="hand-marker" transform={`translate(${x(t.value)} 0)`}><path d="M0 136L-20 104H20Z" fill="#e4503f"/><rect x="-66" y="44" width="132" height="62" rx="20" fill="#e4503f"/><text x="0" y="86" textAnchor="middle" fontSize="32" fontWeight="700" fill="#fff">{show(t.value)}</text>{t.unit&&<text x="0" y="34" textAnchor="middle" fontSize="20" fill="#4d6178">{t.unit}</text>}</g>
 </svg>{set&&<div className="hand-row"><Pick label="A little less" onClick={()=>to(t.value-t.step)}>−</Pick><input type="range" aria-label="Move the marker" min={t.min} max={t.max} step={t.step} value={t.value} onChange={e=>to(Number(e.target.value))}/><Pick label="A little more" onClick={()=>to(t.value+t.step)}>+</Pick></div>}</div>;
}
const COLOUR:Record<number,string>={100000:'#8b5cf6',10000:'#e4503f',1000:'#1f9d62',100:'#2f7fd6',10:'#f08a24',1:'#ffc02e',.1:'#36b3a8',.01:'#d6589a',.001:'#7c8aa0'};
const NAME:Record<number,string>={100000:'hundred thousands',10000:'ten thousands',1000:'thousands',100:'hundreds',10:'tens',1:'ones',.1:'tenths',.01:'hundredths',.001:'thousandths'};
function Blocks({t,set}:P<'blocks'>){
 const change=(i:number,d:number)=>set?.({...t,counts:t.counts.map((c,j)=>j===i?Math.min(19,Math.max(0,c+d)):c)});
 const swapUp=(i:number)=>set?.({...t,counts:t.counts.map((c,j)=>j===i?c-10:j===i-1?c+1:c)}),swapDown=(i:number)=>set?.({...t,counts:t.counts.map((c,j)=>j===i?c-1:j===i+1?c+10:c)});
 return <div className="hand-blocks" style={{gridTemplateColumns:`repeat(${t.places.length},minmax(0,1fr))`}}>{t.places.map((p,i)=><section key={p} aria-label={`${t.counts[i]} ${NAME[p]}`}><h4>{NAME[p]}</h4>
  <div className="hand-pile">{Array.from({length:t.counts[i]},(_,k)=><i key={k} className={p>=1000?'cube':p===100?'flat':p===10?'rod':'unit'} style={{background:COLOUR[p]}}/>)}</div><strong>{t.counts[i]}</strong>
  {set&&<div className="hand-row"><Pick label={`Take away one of the ${NAME[p]}`} disabled={!t.counts[i]} onClick={()=>change(i,-1)}>−</Pick><Pick label={`Add one of the ${NAME[p]}`} disabled={t.counts[i]>=19} onClick={()=>change(i,1)}>+</Pick></div>}
  {set&&i>0&&t.counts[i]>=10&&<button type="button" className="hand-swap" onClick={()=>swapUp(i)}>Swap 10 for 1 {NAME[t.places[i-1]].replace(/s$/,'')}</button>}
  {set&&i<t.places.length-1&&t.counts[i]>0&&t.counts[i+1]<=9&&<button type="button" className="hand-swap quiet" onClick={()=>swapDown(i)}>Break 1 into 10 {NAME[t.places[i+1]]}</button>}</section>)}</div>;
}
/** Tap a card, then tap where it goes. Dragging works too. */
function Sort({t,set}:P<'sort'>){
 const [held,setHeld]=useState<number|null>(null),put=(card:number,bin:number|null)=>{set?.({...t,at:t.at.map((b,i)=>i===card?bin:b)});setHeld(null);},free=t.cards.map((_,i)=>i).filter(i=>t.at[i]===null);
 const card=(i:number)=><button key={i} type="button" className={`hand-card ${held===i?'held':''}`} aria-pressed={held===i} disabled={!set} draggable={!!set} onDragStart={e=>{e.dataTransfer.setData('text/plain',String(i));setHeld(i);}} onClick={e=>{e.stopPropagation();setHeld(held===i?null:i);}}>{t.cards[i]}</button>;
 return <div className="hand-sort"><div className="hand-tray" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();put(Number(e.dataTransfer.getData('text/plain')),null);}}>{free.length?free.map(card):<span>All placed</span>}</div>
  <div className="hand-bins">{t.bins.map((b,k)=><div key={b} className={`hand-bin ${held!==null?'open':''}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();put(Number(e.dataTransfer.getData('text/plain')),k);}} onClick={()=>{if(held!==null)put(held,k);}}><button type="button" disabled={held===null||!set} onClick={e=>{e.stopPropagation();if(held!==null)put(held,k);}}>{b}</button><div>{t.cards.map((_,i)=>i).filter(i=>t.at[i]===k).map(card)}</div></div>)}</div>{set&&<p className="hand-tip">{held===null?'Tap a card to pick it up.':`Now tap where “${t.cards[held]}” goes.`}</p>}</div>;
}
function Order({t,set}:P<'order'>){
 const [held,setHeld]=useState<number|null>(null),tap=(i:number)=>{if(held===null){setHeld(i);return;}if(held!==i){const c=[...t.cards];[c[held],c[i]]=[c[i],c[held]];set?.({...t,cards:c});}setHeld(null);};
 return <div className="hand-order">{t.ends&&<div className="hand-ends"><span>{t.ends[0]}</span><i/><span>{t.ends[1]}</span></div>}<ol>{t.cards.map((c,i)=><li key={i}><button type="button" className={`hand-card ${held===i?'held':''}`} aria-pressed={held===i} disabled={!set} onClick={()=>tap(i)}>{c}</button></li>)}</ol>{set&&<p className="hand-tip">{held===null?'Tap one card, then another, to swap them.':`Now tap the card to swap with “${t.cards[held]}”.`}</p>}</div>;
}
function Grid({t,set}:P<'grid'>){
 const on=new Set(t.on),fixed=new Set(t.fixed??[]),paint=useRef<boolean|null>(null);
 const flip=(i:number,to:boolean)=>{if(fixed.has(i)||!set||on.has(i)===to)return;set({...t,on:to?[...t.on,i]:t.on.filter(k=>k!==i)});};
 return <div className="hand-grid"><div style={{gridTemplateColumns:`repeat(${t.w},1fr)`,maxWidth:Math.min(620,t.w*66),aspectRatio:`${t.w}/${t.h}`}} onPointerUp={()=>{paint.current=null;}} onPointerLeave={()=>{paint.current=null;}}>{Array.from({length:t.w*t.h},(_,i)=><button key={i} type="button" disabled={!set||fixed.has(i)} aria-pressed={on.has(i)||fixed.has(i)} aria-label={`Row ${Math.floor(i/t.w)+1}, column ${i%t.w+1}`} className={`${fixed.has(i)?'fixed':on.has(i)?'on':''} ${t.mirror&&i%t.w===t.mirror-1?'fold':''}`} onPointerDown={()=>{paint.current=!on.has(i);flip(i,!on.has(i));}} onPointerEnter={e=>{if(paint.current!==null&&e.buttons&1)flip(i,paint.current);}} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip(i,!on.has(i));}}}/>)}</div><strong>{t.on.length+fixed.size} shaded</strong></div>;
}
function Cut({t,set}:P<'cut'>){
 const n=t.parts,tap=(i:number)=>set?.({...t,shaded:t.shaded===i+1?i:i+1}),live=!!set;
 return <div className="hand-cut"><svg viewBox={t.shape==='bar'?'0 0 800 170':'0 0 340 340'} className={t.shape} role="img" aria-label={`${t.shaded} of ${n} equal pieces shaded`}>{Array.from({length:n},(_,i)=>{const f=i<t.shaded?'#ffa62b':'#fff4dd';if(t.shape==='bar')return <rect key={i} x={10+780*i/n} y="15" width={780/n} height="140" fill={f} stroke="#14233a" strokeWidth="4" onClick={()=>tap(i)} className={live?'tap':''}/>;if(n===1)return <circle key={i} cx="170" cy="170" r="155" fill={f} stroke="#14233a" strokeWidth="4" onClick={()=>tap(i)} className={live?'tap':''}/>;const a=i/n*6.28319-1.5708,b=(i+1)/n*6.28319-1.5708;return <path key={i} d={`M170 170L${170+155*Math.cos(a)} ${170+155*Math.sin(a)}A155 155 0 ${n<2?1:0} 1 ${170+155*Math.cos(b)} ${170+155*Math.sin(b)}Z`} fill={f} stroke="#14233a" strokeWidth="4" strokeLinejoin="round" onClick={()=>tap(i)} className={live?'tap':''}/>;})}</svg>
  <p className="hand-say"><b>{t.shaded}</b> of <b>{n}</b> equal pieces</p>{live&&<div className="hand-row">{!t.lockParts&&<><span>Pieces</span><Pick label="Fewer pieces" disabled={n<=1} onClick={()=>set!({...t,parts:n-1,shaded:Math.min(t.shaded,n-1)})}>−</Pick><Pick label="More pieces" disabled={n>=12} onClick={()=>set!({...t,parts:n+1})}>+</Pick></>}<span>Shaded</span><Pick label="Shade one less" disabled={!t.shaded} onClick={()=>set!({...t,shaded:t.shaded-1})}>−</Pick><Pick label="Shade one more" disabled={t.shaded>=n} onClick={()=>set!({...t,shaded:t.shaded+1})}>+</Pick></div>}</div>;
}
const COIN:Record<number,string>={5:'#c8a25c',10:'#c9d2da',20:'#c9d2da',50:'#c9d2da',100:'#e6bd57',200:'#b69be0',500:'#8fcf9b',1000:'#f0958c',5000:'#8fbbe8',10000:'#f1b45f'};
function Pay({t,set}:P<'pay'>){
 const add=(i:number,d:number)=>set?.({...t,paid:t.paid.map((n,j)=>j===i?Math.max(0,Math.min(20,n+d)):n)}),face=(c:number)=><span className={c>=200?'note':'coin'} style={{background:COIN[c]??'#dfe6ec'}}>{c<100?`${c}¢`:`$${c/100}`}</span>;
 return <div className="hand-pay"><div className="hand-counter" aria-label={`On the counter: ${money(paidTotal(t))}`}>{t.paid.some(Boolean)?t.coins.flatMap((c,i)=>Array.from({length:t.paid[i]},(_,k)=><button key={`${c}-${k}`} type="button" disabled={!set} aria-label={`Take back ${money(c)}`} onClick={()=>add(i,-1)}>{face(c)}</button>)):<em>Tap money below to put it here</em>}</div><p className="hand-say"><b>{money(paidTotal(t))}</b></p>{set&&<div className="hand-purse">{t.coins.map((c,i)=><button key={c} type="button" aria-label={`Put down ${money(c)}`} onClick={()=>add(i,1)}>{face(c)}</button>)}</div>}</div>;
}
function Clock({t,set}:P<'clock'>){
 const box=useRef<SVGSVGElement>(null),last=useRef<number|null>(null),m=((t.minutes%1440)+1440)%1440,step=t.step??5,to=(v:number)=>set?.({...t,minutes:((v%1440)+1440)%1440}),h=Math.floor(m/60)%12||12;
 const turn=(e:Ptr)=>{if(!set||e.type==='pointermove'&&!(e.buttons&1))return;const r=box.current!.getBoundingClientRect(),a=(Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))/6.28319+1)%1,now=Math.round(a*60/step)*step%60,was=last.current??m%60;let d=now-was;if(d>30)d-=60;if(d<-30)d+=60;if(e.type==='pointerdown')d=((now-m%60+90)%60)-30;last.current=now;if(d)to(m+d);};
 return <div className="hand-clock"><svg ref={box} viewBox="0 0 340 340" className={set?'live':''} role="img" aria-label={`The clock shows ${h}:${String(m%60).padStart(2,'0')}`} onPointerDown={e=>{(e.currentTarget as Element).setPointerCapture?.(e.pointerId);last.current=null;turn(e);}} onPointerMove={turn}><circle cx="170" cy="170" r="160" fill="#fff" stroke="#14233a" strokeWidth="8"/>{Array.from({length:60},(_,i)=>{const a=i/60*6.28319;return <line key={i} x1={170+Math.sin(a)*150} y1={170-Math.cos(a)*150} x2={170+Math.sin(a)*(i%5?143:134)} y2={170-Math.cos(a)*(i%5?143:134)} stroke="#4d6178" strokeWidth={i%5?2:5}/>;})}{Array.from({length:12},(_,i)=>{const a=(i+1)/12*6.28319;return <text key={i} x={170+Math.sin(a)*112} y={180-Math.cos(a)*112} textAnchor="middle" fontSize="29" fontWeight="700" fill="#14233a">{i+1}</text>;})}<g transform={`rotate(${m/2} 170 170)`}><line x1="170" y1="184" x2="170" y2="96" stroke="#14233a" strokeWidth="13" strokeLinecap="round"/></g><g transform={`rotate(${m*6} 170 170)`}><line x1="170" y1="190" x2="170" y2="50" stroke="#e4503f" strokeWidth="8" strokeLinecap="round"/></g><circle cx="170" cy="170" r="11" fill="#14233a"/></svg>
  {set&&<div className="hand-row"><Pick label="One hour back" onClick={()=>to(m-60)}>−1 h</Pick><Pick label={`${step} minutes back`} onClick={()=>to(m-step)}>−{step}</Pick><Pick label={`${step} minutes on`} onClick={()=>to(m+step)}>+{step}</Pick><Pick label="One hour on" onClick={()=>to(m+60)}>+1 h</Pick></div>}</div>;
}
export function Hands({t,onChange}:{t:HandsTool;onChange?:(t:HandsTool)=>void}){
 const set=onChange;
 switch(t.mode){case 'slide':return <Slide t={t} set={set}/>;case 'blocks':return <Blocks t={t} set={set}/>;case 'sort':return <Sort t={t} set={set}/>;case 'order':return <Order t={t} set={set}/>;case 'grid':return <Grid t={t} set={set}/>;case 'cut':return <Cut t={t} set={set}/>;case 'pay':return <Pay t={t} set={set}/>;case 'clock':return <Clock t={t} set={set}/>;}
}
