import type {CSSProperties,ReactNode} from 'react';
import type {Model,Qty} from './maths';

/** 0 = the parts we know, 1 = the parts move, 2 = the result. */
export type Phase=0|1|2;
/** Colours that ink can be read on. Found results use them in order, so a number keeps its colour. */
export const HUES=['#5bb0ff','#2cc79d','#ff8a66','#b3a1ff','#ff8dbc','#8fd14f'];
const GIVEN='#ffd04d';
type Tint=(v:number,i:number)=>string;
const brief=(q:{text:string},max=12)=>q.text.length<=max?q.text:/^-?\$?[\d,.]+(?: \d+\/\d+|\/\d+)?[%°]?/.exec(q.text)?.[0]??q.text.slice(0,max);
const show=(n:number)=>String(Math.round(n*1e4)/1e4).replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g,',');
const pc=(n:number)=>`${Math.round(n*1000)/1000}%`;
const wait=(i:number,step=90):CSSProperties=>({transitionDelay:`${Math.min(i*step,1100)}ms`});

/** A bracket over or under part of a bar, with its size written on it. */
function Brace({from=0,to=100,text,on,under=false,strong=false}:{from?:number;to?:number;text:string;on:boolean;under?:boolean;strong?:boolean}){
 return <div className={`dm-brace${under?' under':''}${strong?' strong':''}${on?' on':''}`} style={{left:pc(from),width:pc(to-from)}}><i/><b>{text}</b></div>;
}
/** A block in a bar. Its label sits inside when there is room, and above it when there is not. */
function Block({left,width,text,color,style,className='',high=false}:{left:number;width:number;text?:string;color?:string;style?:CSSProperties;className?:string;high?:boolean}){
 const inside=!text||width>=text.length*2.55+2;
 return <div className={`dm-block ${className}`} style={{left:pc(left),width:pc(width),background:color,...style}}>{text&&<span className={inside?'':`out${high?' high':''}${left+width>92?' right':left<6?' left':''}`}>{text}</span>}</div>;
}
const Bar=({children,top=true,bottom=true}:{children:ReactNode;top?:boolean;bottom?:boolean})=><div className={`dm-bar${top?' has-top':''}${bottom?' has-bottom':''}`}><div className="dm-track">{children}</div></div>;
const Dot=({color,style,off}:{color:string;style?:CSSProperties;off?:boolean})=><i className={`dm-dot${off?' off':''}`} style={{background:color,...style}}/>;

function Terms({m,p,tint}:{m:Extract<Model,{k:'terms'}>;p:Phase;tint:Tint}){
 if(m.look==='angle')return <Angles m={m} p={p} tint={tint}/>;
 const plus=m.terms.filter(t=>!t.take),take=m.terms.filter(t=>t.take),all=plus.reduce((a,t)=>a+t.v,0);
 if(m.look==='dots'){let i=0;const gone=take.reduce((a,t)=>a+t.v,0);
  return <div className={`dm-dots${p>0?' joined':''}`}>{plus.map((t,g)=><span key={g} className="dm-group" style={{gridTemplateColumns:`repeat(${Math.min(5,t.v)},auto)`}}>{Array.from({length:t.v},()=>{const n=i++,off=n>=all-gone;return <Dot key={n} color={tint(t.v,g)} off={p>0&&off} style={wait(off?all-1-n:n,off?110:35)}/>;})}<b>{brief(t)}</b></span>)}{take.length>0&&<em className={p>0?'on':''}>take away {take.map(t=>show(t.v)).join(' and ')}</em>}<strong className={p>1?'on':''}>{brief(m.total,16)}</strong></div>;}
 const wholes=m.per?Math.max(1,Math.ceil(all-1e-9)):0,scale=m.per?100/wholes:100/all,gap=take.length||m.per?0:p===0?2.2:0,room=100-gap*(plus.length-1);let x=0;
 const left=all-take.reduce((a,t)=>a+t.v,0);let y=left;
 return <Bar>
  {m.per&&Array.from({length:wholes},(_,i)=><div key={`w${i}`} className="dm-whole" style={{left:pc(i*scale),width:pc(scale)}}/>)}
  {plus.map((t,i)=>{const w=t.v*scale*(m.per?1:room/100),at=x;x+=w+gap;return <Block key={i} left={at} width={w} text={brief(t)} color={tint(t.v,i)} high={i%2===1} style={wait(i)} className="in"/>;})}
  {take.map((t,i)=>{const w=t.v*scale,at=y*scale;y+=t.v;return <Block key={`t${i}`} left={at} width={w} text={`− ${brief(t)}`} className={`dm-take${p>0?' gone':''}`} style={wait(i,260)}/>;})}
  {m.per&&Math.round(wholes/m.per)<=40&&<div className="dm-ticks" style={{backgroundSize:`${pc(100/Math.round(wholes/m.per))} 100%`}}/>}
  <Brace to={left*scale} text={brief(m.total,18)} on={p>1} strong/>
 </Bar>;
}
const polar=(cx:number,cy:number,r:number,d:number)=>[cx+r*Math.cos(d*Math.PI/180),cy-r*Math.sin(d*Math.PI/180)];
function wedge(cx:number,cy:number,r:number,from:number,to:number){const [a,b]=polar(cx,cy,r,from),[c,d]=polar(cx,cy,r,to);return to-from>=359.9?`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`:`M${cx} ${cy}L${a} ${b}A${r} ${r} 0 ${to-from>180?1:0} 0 ${c} ${d}Z`;}
function Angles({m,p,tint}:{m:Extract<Model,{k:'terms'}>;p:Phase;tint:Tint}){
 const plus=m.terms.filter(t=>!t.take),take=m.terms.filter(t=>t.take),all=plus.reduce((a,t)=>a+t.v,0),tall=all>180,cx=180,cy=tall?112:140,r=tall?92:120;
 const label=(from:number,to:number,text:string,key:string,cls='')=>{const thin=to-from<24,[x,y]=polar(cx,cy,thin?r+20:r*.64,(from+to)/2);return <text key={key} x={x} y={y} dy=".35em" textAnchor="middle" className={cls}>{text}</text>;};
 const left=all-take.reduce((a,t)=>a+t.v,0);let at=take.length?left:0;
 const slices=(take.length?take:plus).map((t,i)=>{const from=at;at+=t.v;return {t,i,from,to:at};});
 return <svg className="dm-svg" viewBox={`-20 -14 400 ${tall?250:200}`}>
  <path d={wedge(cx,cy,r,0,all)} className="dm-ghost"/>
  {take.length>0&&<path d={wedge(cx,cy,r,0,left)} fill={tint(m.total.v,0)} className={`dm-fade${p>1?' on':''}`}/>}
  {slices.map(({t,i,from,to})=>{const [dx,dy]=polar(0,0,take.length&&p>0?9:0,(from+to)/2);return <g key={i} className={`dm-slice${take.length?p>0?' away':'':p>0||i===0?' on':''}`} style={{transform:`translate(${dx}px,${dy}px)`,...wait(i,240)}}><path d={wedge(cx,cy,r,from,to)} fill={take.length?'#dfe6ee':tint(t.v,i)}/>{label(from,to,t.text,'t')}</g>;})}
  {take.length>0&&p===0&&label(0,all,plus.map(t=>t.text).join(' + '),'all','big')}
  {take.length>0?p>1&&label(0,left,m.total.text,'left','big'):p>1&&<g className="dm-pop"><rect x={(tall?316:cx)-46} y={(tall?18:cy+26)-17} width="92" height="34" rx="17" fill="#0c1a2b"/><text x={tall?316:cx} y={tall?18:cy+26} dy=".35em" textAnchor="middle" fill="#fff" className="big">{m.total.text}</text></g>}
 </svg>;
}
/** Which of n equal parts to draw: all of them, or the first few, a gap and the last. */
function partsOf(n:number,limit=24):({i:number}|null)[]{return n<=limit?Array.from({length:Math.max(0,Math.floor(n))},(_,i)=>({i})):[{i:0},{i:1},{i:2},null,{i:n-1}];}
function Groups({m,p,tint}:{m:Extract<Model,{k:'groups'}>;p:Phase;tint:Tint}){
 const c=tint(m.each.v,0);
 if(m.dots)return <div className="dm-boxes">{Array.from({length:m.n},(_,g)=><span key={g} className={`dm-box${p>0||g===0?' on':''}`} style={wait(g,150)}>{Array.from({length:m.each.v},(_,i)=><Dot key={i} color={c}/>)}</span>)}<strong className={p>1?'on':''}>{brief(m.total,18)}</strong></div>;
 const parts=partsOf(m.n,12),w=100/parts.length,text=brief(m.each,14),fits=w>=text.length*2.55+3;
 return <Bar>{parts.map((x,k)=>x?<Block key={k} left={k*w+.4} width={w-.8} text={fits?text:undefined} color={c} className={`dm-copy${p>0||k===0?' on':''}`} style={wait(k,130)}/>:<div key={k} className={`dm-more${p>0?' on':''}`} style={{left:pc(k*w),width:pc(w)}}>…</div>)}
  {parts.map((x,k)=>x&&<small key={`n${k}`} className={`dm-count${p>0||k===0?' on':''}`} style={{left:pc(k*w),width:pc(w),...wait(k,130)}}>{x.i+1}</small>)}
  {!fits&&<small className="dm-note">each part is {text}</small>}
  <Brace to={100} text={brief(m.total,18)} on={p>1} strong/></Bar>;
}
function Share({m,p,tint}:{m:Extract<Model,{k:'share'}>;p:Phase;tint:Tint}){
 const c=tint(m.total.v,0),got=tint(m.part.v,1);
 if(m.dots&&m.take===1){const each=m.total.v/m.n;
  return <div className="dm-boxes">{p===0?<span className="dm-box on whole">{Array.from({length:m.total.v},(_,i)=><Dot key={i} color={c}/>)}</span>:Array.from({length:m.n},(_,g)=><span key={g} className={`dm-box on${p>1&&g===0?' pick':''}`}>{Array.from({length:each},(_,i)=><Dot key={i} color={c} style={{animationDelay:`${Math.min((i*m.n+g)*55,1200)}ms`}}/>)}</span>)}<strong className={p>1?'on':''}>{brief(m.part,18)} each</strong></div>;}
 // More parts taken than the whole has: draw enough parts for the larger amount.
 const shown=Math.max(m.n,m.take),parts=partsOf(shown),w=100/parts.length,keep=parts.length===shown?m.take:Math.min(m.take,3),whole=parts.length===shown?m.n*w:100;
 return <Bar>{parts.map((x,k)=>x?<Block key={k} left={k*w+(p>0?.35:0)} width={w-(p>0?.7:0)} color={p>1&&k<keep?got:c} className={`dm-part${p===0?' solid':''}${k>=m.n&&parts.length===shown?p>0?' extra':' hidden':''}`} style={wait(k,40)}/>:<div key={k} className="dm-more on" style={{left:pc(k*w),width:pc(w)}}>…</div>)}
  <Brace to={whole} text={brief(m.total,18)} on/>
  {p>0&&<small className="dm-note">{show(m.n)} equal parts</small>}
  <Brace to={keep*w} text={`${m.take>1&&parts.length===shown?`${m.take} parts = `:''}${brief(m.part,16)}`} on={p>1} under strong/></Bar>;
}
function Measure({m,p,tint}:{m:Extract<Model,{k:'measure'}>;p:Phase;tint:Tint}){
 const c=tint(m.size.v,0);
 if(m.dots)return <div className="dm-boxes">{Array.from({length:m.count},(_,g)=><span key={g} className={`dm-box${p>0?' on':' loose'}`} style={wait(g,150)}>{Array.from({length:m.size.v},(_,i)=><Dot key={i} color={c}/>)}</span>)}{m.rest>0&&<span className="dm-box loose">{Array.from({length:m.rest},(_,i)=><Dot key={i} color="#aab6c4"/>)}</span>}<strong className={p>1?'on':''}>{show(m.count)} group{m.count===1?'':'s'}{m.rest?`, ${m.rest} left`:''}</strong></div>;
 const parts=partsOf(m.count,12),tail=m.rest?parts.length===m.count?m.rest/m.size.v:.4:0,w=100/(parts.length+tail),text=brief(m.size,12),fits=w>=text.length*2.55+3;
 return <Bar><div className="dm-whole" style={{left:0,width:'100%'}}/>{parts.map((x,k)=>x?<Block key={k} left={k*w+.35} width={w-.7} color={c} text={fits?text:undefined} className={`dm-copy${p>0||k===0?' on':''}`} style={wait(k,150)}/>:<div key={k} className={`dm-more${p>0?' on':''}`} style={{left:pc(k*w),width:pc(w)}}>…</div>)}
  {parts.map((x,k)=>x&&<small key={`n${k}`} className={`dm-count${p>0||k===0?' on':''}`} style={{left:pc(k*w),width:pc(w),...wait(k,150)}}>{x.i+1}</small>)}
  {m.rest>0&&<Block left={parts.length*w+.35} width={tail*w-.35} color="#cfd8e2" text={`${show(m.rest)} left`} className={`dm-copy${p>1?' on':''}`}/>}
  {!fits&&<small className="dm-note">each part is {text}</small>}
  <Brace to={100} text={brief(m.total,18)} on/></Bar>;
}
function Percent({m,p,tint}:{m:Extract<Model,{k:'percent'}>;p:Phase;tint:Tint}){
 const max=Math.max(100,m.find,...m.marks.map(x=>x.pct)),marks=m.marks.filter((x,i,a)=>a.findIndex(y=>y.pct===x.pct)===i);
 return <div className="dm-percent"><div className="dm-scale"><div className="dm-pbar"><div className="dm-fill" style={{width:pc(100*100/max)}}/><div className="dm-fill find" style={{width:pc(p>0?m.find/max*100:0),background:tint(m.find,1)}}/></div>
  {marks.map((x,i)=>{const last=x.pct===m.find&&marks.length>1,at=x.pct/max*100,other=marks.find(y=>y!==x),near=other&&Math.abs(other.pct-x.pct)/max<.24?other.pct>x.pct?' l':' r':'';return <div key={i} className={`dm-mark${near}${!last||p>0?' on':''}`} style={{left:pc(at)}}><b>{show(x.pct)}%</b><i/><b className={!last||p>1?'':'ask'}>{!last||p>1?x.text:'?'}</b></div>;})}</div></div>;
}
function Area({m,p,tint}:{m:Extract<Model,{k:'area'}>;p:Phase;tint:Tint}){
 // The longer side lies along the bottom.
 const [a,b]=m.a.v>=m.b.v?[m.a,m.b]:[m.b,m.a],r=Math.min(3.2,Math.max(1,a.v/b.v)),h=Math.min(150,300/r),w=h*r,x=200-w/2,y=16,c=tint(m.total.v,1);
 const tens=(v:number)=>{const parts=[Math.floor(v/100)*100,Math.floor(v%100/10)*10,v%10].filter(n=>n>0);return parts;};
 const across=tens(a.v),down=tens(b.v),share=(list:number[],i:number)=>{const soft=list.map(n=>Math.sqrt(n)),s=soft.reduce((q,n)=>q+n,0);return [soft.slice(0,i).reduce((q,n)=>q+n,0)/s,soft[i]/s];};
 const pill=m.look==='split'?y+h+46:y+h/2;
 return <svg className="dm-svg" viewBox={`0 0 400 ${h+(m.look==='split'?86:58)}`}>
  {m.look==='split'?down.flatMap((d,j)=>across.map((k,i)=>{const [l,cw]=share(across,i),[t,ch]=share(down,j),n=j*across.length+i;return <g key={n} className={`dm-fade${p>0?' on':''}`} style={wait(n,260)}><rect x={x+l*w} y={y+t*h} width={cw*w} height={ch*h} fill={HUES[n%HUES.length]} stroke="#fff" strokeWidth="2"/><text x={x+(l+cw/2)*w} y={y+(t+ch/2)*h} dy=".35em" textAnchor="middle" className="small">{show(k*d)}</text></g>;}))
  :m.look==='grid'?Array.from({length:b.v},(_,j)=><g key={j} className={`dm-fade${p>0?' on':''}`} style={wait(j,140)}><rect x={x} y={y+j*h/b.v} width={w} height={h/b.v} fill={c}/>{Array.from({length:a.v},(_,i)=><rect key={i} x={x+i*w/a.v} y={y+j*h/b.v} width={w/a.v} height={h/b.v} fill="none" stroke="#ffffffc0" strokeWidth="1.5"/>)}</g>)
  :m.look==='half'?<><path d={`M${x} ${y+h}H${x+w}L${x} ${y}Z`} fill={c} className={`dm-fade${p>0?' on':''}`}/><path d={`M${x} ${y}H${x+w}V${y+h}Z`} fill="#eef2f6" stroke="#aab6c4" strokeDasharray="6 5"/></>
  :<rect x={x} y={y} width={w} height={h} fill={c} className={`dm-grow${p>0?' on':''}`}/>}
  <rect x={x} y={y} width={w} height={h} className="dm-line"/>
  {m.look==='split'?<>{across.map((k,i)=>{const [l,cw]=share(across,i);return <text key={i} x={x+(l+cw/2)*w} y={y+h+17} textAnchor="middle" className="small">{k}</text>;})}{down.map((k,i)=>{const [t,ch]=share(down,i);return <text key={i} x={x-9} y={y+(t+ch/2)*h} dy=".35em" textAnchor="end" className="small">{k}</text>;})}</>
  :<><text x={x+w/2} y={y+h+24} textAnchor="middle">{brief(a,18)}</text><text x={x-10} y={y+h/2} dy=".35em" textAnchor="end">{brief(b,10)}</text></>}
  {p>1&&<g className="dm-pop"><rect x={200-Math.max(44,brief(m.total,16).length*6.4+14)} y={pill-19} width={2*Math.max(44,brief(m.total,16).length*6.4+14)} height="38" rx="19" fill="#0c1a2b"/><text x="200" y={pill} dy=".35em" textAnchor="middle" fill="#fff"className="big">{brief(m.total,16)}</text></g>}
 </svg>;
}
function Solid({m,p,tint}:{m:Extract<Model,{k:'solid'}>;p:Phase;tint:Tint}){
 const big=Math.max(m.a.v,m.b.v,m.c.v),k=(v:number)=>Math.max(.28,v/big),W=150*k(m.a.v),D=80*k(m.b.v),H=120*k(m.c.v),n=Number.isInteger(m.c.v)&&m.c.v<=10?m.c.v:1,x=200-(W+D*.8)/2,base=34+H+D*.55,c=tint(m.total.v,1),dx=D*.8,dy=D*.55,cut=(v:number,on:boolean)=>on&&Number.isInteger(v)&&v<=10?v:1;
 return <svg className="dm-svg" viewBox={`0 0 400 ${base+34}`}>
  {Array.from({length:n},(_,i)=>{const h=H/n,b=base-i*h,t=b-h;return <g key={i} className={`dm-layer${p>0||i===0?' on':''}`} style={wait(i,190)}><path d={`M${x} ${b}V${t}H${x+W}V${b}Z`} fill={c}/><path d={`M${x} ${t}l${dx} ${-dy}h${W}l${-dx} ${dy}Z`} fill={c} style={{filter:'brightness(1.13)'}}/><path d={`M${x+W} ${b}l${dx} ${-dy}V${t-dy}l${-dx} ${dy}Z`} fill={c} style={{filter:'brightness(.86)'}}/>
   {Array.from({length:cut(m.a.v,n>1)-1},(_,j)=>{const q=x+(j+1)*W/m.a.v;return <path key={j} d={`M${q} ${b}V${t}l${dx} ${-dy}`} className="dm-thin"/>;})}{Array.from({length:cut(m.b.v,n>1)-1},(_,j)=>{const f=(j+1)/m.b.v;return <path key={`b${j}`} d={`M${x+dx*f} ${t-dy*f}h${W}v${h}`} className="dm-thin"/>;})}</g>;})}
  <text x={x+W/2} y={base+22} textAnchor="middle">{brief(m.a,10)}</text><text x={x+W+dx/2+12} y={base-dy/2+12} >{brief(m.b,10)}</text><text x={x-9} y={base-H/2} dy=".35em" textAnchor="end">{brief(m.c,10)}</text>
  {p>1&&<g className="dm-pop"><rect x={x+W/2-Math.max(46,brief(m.total,15).length*6.2+14)} y={base-H/2-18} width={2*Math.max(46,brief(m.total,15).length*6.2+14)} height="36" rx="18" fill="#0c1a2b"/><text x={x+W/2} y={base-H/2} dy=".35em" textAnchor="middle" fill="#fff" className="big">{brief(m.total,15)}</text></g>}
 </svg>;
}
function Same({m,p,tint}:{m:Extract<Model,{k:'same'}>;p:Phase;tint:Tint}){
 const wholes=Math.max(1,Math.ceil(m.a.v-1e-9)),row=(q:Qty,other:Qty,i:number,on:boolean)=>{const d=q.frac?.[1]??(other.frac&&!Number.isInteger(q.v)?other.frac[1]:1),cells=d*wholes;return <div className={`dm-same${on?' on':''}`} key={i}><b>{q.text}</b><div><i style={{width:pc(m.a.v/wholes*100),background:tint(q.v,i)}}/>{cells<=60&&<u style={{backgroundSize:`${pc(100/cells)} 100%`}}/>}{wholes>1&&<s style={{backgroundSize:`${pc(100/wholes)} 100%`}}/>}</div></div>;};
 return <div className="dm-sames">{row(m.a,m.b,0,true)}{row(m.b,m.a,0,p>0)}<small className={p>1?'on':''}>The same amount</small></div>;
}
function Ratio({m,p,tint}:{m:Extract<Model,{k:'ratio'}>;p:Phase;tint:Tint}){
 const r=m.rows[0],w=100/Math.max(...r);void tint;
 return <div className="dm-ratio">{r.map((n,i)=><div key={i} className={p>0||i===0?'on':''} style={wait(i,260)}><b>{n}</b><span>{Array.from({length:n},(_,k)=><i key={k} style={{width:`calc(${pc(w)} - 4px)`,background:HUES[i%HUES.length]}}/>)}</span></div>)}</div>;
}
function Order({m,p,tint}:{m:Extract<Model,{k:'order'}>;p:Phase;tint:Tint}){
 const v=m.items.map(x=>x.v),lo=Math.min(...v),hi=Math.max(...v),n=v.length,up=v[0]<v[n-1],X=(q:number)=>40+320*(hi===lo?.5:(q-lo)/(hi-lo)),slot=(i:number)=>200+((up?i:n-1-i)-(n-1)/2)*Math.min(118,340/n);
 return <svg className="dm-svg" viewBox="0 0 400 170"><path d="M14 42H386M378 35l9 7-9 7" className="dm-axis"/>{m.items.map((q,i)=><g key={i} className={`dm-fade${p>0||i===0?' on':''}`} style={wait(i,260)}><path d={`M${X(q.v)} 42L${slot(i)} 100`} className="dm-lead"/><circle cx={X(q.v)} cy="42" r="8" fill={tint(q.v,i)} stroke="#0c1a2b" strokeWidth="2"/><rect x={slot(i)-Math.min(56,160/n)} y="98" width={2*Math.min(56,160/n)} height="42" rx="12" fill={tint(q.v,i)}/><text x={slot(i)} y="119" dy=".35em" textAnchor="middle" className={q.text.length>6||n>5?'small':''}>{brief(q,n>5?7:9)}</text></g>)}<text x="14" y="18" className="small">smaller</text><text x="386" y="18" textAnchor="end" className="small">greater</text></svg>;
}
const Cards=({m,p}:{m:Extract<Model,{k:'cards'}>;p:Phase})=><div className="dm-cards">{m.items.map((t,i)=><span key={i} className={p>0||i===0?'on':''} style={wait(i,170)}>{m.arrow&&i>0&&<em aria-hidden="true">→</em>}<b>{t}</b></span>)}</div>;
function Round({m,p,tint}:{m:Extract<Model,{k:'round'}>;p:Phase;tint:Tint}){
 const X=(v:number)=>50+300*(v-m.lo)/(m.hi-m.lo),now=p>1?m.to:m.v.v,mid=(m.lo+m.hi)/2;
 return <svg className="dm-svg" viewBox="0 0 400 150"><path d="M26 84H374" className="dm-axis"/>{Array.from({length:11},(_,i)=><path key={i} d={`M${50+i*30} ${i%5?79:73}V${i%5?89:95}`} className="dm-axis"/>)}<text x="50" y="118" textAnchor="middle">{show(m.lo)}</text><text x="350" y="118" textAnchor="middle">{show(m.hi)}</text><text x="200" y="116" textAnchor="middle" className="small">halfway {show(mid)}</text>
  <path d={`M${X(m.v.v)} 84H${X(m.to)}`} className={`dm-near dm-fade${p>0?' on':''}`}/><g className="dm-slide" style={{transform:`translateX(${X(now)}px)`}}><path d="M0 72l-9-13h18Z" fill={tint(m.v.v,0)}/><rect x="-44" y="22" width="88" height="37" rx="12" fill={tint(m.v.v,0)}/><text x="0" y="41" dy=".35em" textAnchor="middle">{p>1?show(m.to):m.v.text}</text></g></svg>;
}
function Time({m,p}:{m:Extract<Model,{k:'time'}>;p:Phase}){
 const t=p>0?m.to:m.from,hand=(deg:number,len:number,w:number,color:string)=><g className="dm-hand" style={{transform:`rotate(${deg}deg)`}}><path d={`M0 8V${-len}`} stroke={color} strokeWidth={w} strokeLinecap="round"/></g>;
 return <div className="dm-time"><b>{m.labels[0]}</b><svg viewBox="-100 -100 200 200"><circle r="94" fill="#fff" stroke="#0c1a2b" strokeWidth="6"/>{Array.from({length:12},(_,i)=><text key={i} x={74*Math.sin((i+1)*Math.PI/6)} y={-74*Math.cos((i+1)*Math.PI/6)} dy=".36em" textAnchor="middle">{i+1}</text>)}{hand(t/2,44,8,'#0c1a2b')}{hand(t*6,64,5,'#2549d8')}<circle r="6" fill="#0c1a2b"/></svg><b className={p>1?'':'ask'}>{p>1?m.labels[1]:'?'}</b><small className={p>0?'on':''}>+ {m.gap}</small></div>;
}
/** The same information in words, for a screen reader. */
export function describe(m:Model):string{
 switch(m.k){
  case 'terms':return `${m.terms.map((t,i)=>`${i?t.take?'take away ':'join ':''}${t.text}`).join(', ')}. The result is ${m.total.text}.`;
  case 'groups':return `${show(m.n)} equal groups of ${m.each.text} make ${m.total.text}.`;
  case 'share':return `${m.total.text} in ${show(m.n)} equal parts. ${m.take} part${m.take===1?'':'s'} make ${m.part.text}.`;
  case 'measure':return `${m.size.text} fits into ${m.total.text} ${show(m.count)} times${m.rest?`, with ${m.rest} left`:''}.`;
  case 'percent':return m.marks.map(x=>`${show(x.pct)}% is ${x.text}`).join('. ')+'.';
  case 'area':return `A ${m.look==='half'?'triangle that is half of a rectangle':'rectangle'} with sides ${m.a.text} and ${m.b.text}. The area is ${m.total.text}.`;
  case 'solid':return `A box measuring ${m.a.text} by ${m.b.text} by ${m.c.text}. The volume is ${m.total.text}.`;
  case 'same':return `${m.a.text} and ${m.b.text} are the same amount.`;
  case 'ratio':return `Equal units in the ratio ${m.rows[0].join(' to ')}.`;
  case 'order':return `In order: ${m.items.map(x=>x.text).join(', ')}.`;
  case 'cards':return m.items.join(m.arrow?', then ':', ');
  case 'round':return `${m.v.text} lies between ${show(m.lo)} and ${show(m.hi)}. The nearer one is ${show(m.to)}.`;
  case 'time':return `From ${m.labels[0]}, ${m.gap} later is ${m.labels[1]}.`;
  case 'words':return '';
 }
}
export function MovingModel({m,phase:p,hue}:{m:Model;phase:Phase;hue?:(v:number)=>number}){
 if(m.k==='words')return null;
 const tint:Tint=(v,i)=>{const h=hue?.(v)??-1;return h>=0?HUES[h%HUES.length]:i===0?GIVEN:i===1&&!hue?HUES[1]:[GIVEN,'#ffb37a','#ffe59a','#f7c0a0'][i%4];};
 const inner=m.k==='terms'?<Terms m={m} p={p} tint={tint}/>:m.k==='groups'?<Groups m={m} p={p} tint={tint}/>:m.k==='share'?<Share m={m} p={p} tint={tint}/>:m.k==='measure'?<Measure m={m} p={p} tint={tint}/>:m.k==='percent'?<Percent m={m} p={p} tint={tint}/>:m.k==='area'?<Area m={m} p={p} tint={tint}/>:m.k==='solid'?<Solid m={m} p={p} tint={tint}/>:m.k==='same'?<Same m={m} p={p} tint={tint}/>:m.k==='ratio'?<Ratio m={m} p={p} tint={tint}/>:m.k==='order'?<Order m={m} p={p} tint={tint}/>:m.k==='cards'?<Cards m={m} p={p}/>:m.k==='round'?<Round m={m} p={p} tint={tint}/>:<Time m={m} p={p}/>;
 return <div className={`dm is-${m.k}`} data-phase={p} role="img" aria-label={describe(m)}>{inner}</div>;
}
