import {extent,type Fill,type FigureItem,type FigurePicture,type Pt,type TablePicture} from './figure';
import './figure.css';

const PAINT:Record<Fill,string>={a:'#d6ecd9',b:'#ffe3a6',c:'#cfe3fa',d:'#ffd3d9',shade:'#9fb8d8',paper:'#ffffff',none:'none'};
const W=400,PAD=38,TALL=300;
export function FigureView({model:m}:{model:FigurePicture}){
 const b=extent(m.items),w=Math.max(b.x1-b.x0,1e-6),h=Math.max(b.y1-b.y0,1e-6),s=Math.min((W-2*PAD)/w,(TALL-2*PAD)/h),H=Math.max(90,h*s+2*PAD),ox=(W-w*s)/2,oy=(H-h*s)/2;
 const X=(p:Pt)=>ox+(p[0]-b.x0)*s,Y=(p:Pt)=>H-oy-(p[1]-b.y0)*s,at=(p:Pt)=>`${X(p).toFixed(1)} ${Y(p).toFixed(1)}`;
 // Labels are measured as they are placed, so the drawing grows to hold them and none is cut off.
 const box={l:0,r:W,t:0,b:H};
 const words=(x:number,y:number,t:string,key:string|number,big=false)=>{const half=t.length*(big?7.4:5.7)+5,tall=big?15:12;box.l=Math.min(box.l,x-half);box.r=Math.max(box.r,x+half);box.t=Math.min(box.t,y-tall);box.b=Math.max(box.b,y+tall);return <text key={key} x={x} y={y} dy=".35em" textAnchor="middle" className={big?'figure-big':undefined}>{t}</text>;};
 const draw=(i:FigureItem,n:number)=>{
  switch(i.k){
   case 'poly':return <polygon key={n} points={i.p.map(p=>`${X(p).toFixed(1)},${Y(p).toFixed(1)}`).join(' ')} fill={PAINT[i.fill??'none']} strokeDasharray={i.dash?'6 5':undefined} strokeWidth={i.thin?1.4:undefined}/>;
   case 'line':return <polyline key={n} points={i.p.map(p=>`${X(p).toFixed(1)},${Y(p).toFixed(1)}`).join(' ')} fill="none" strokeDasharray={i.dash?'6 5':undefined} strokeWidth={i.thin?1.4:undefined} markerEnd={i.arrow?'url(#figure-arrow)':undefined}/>;
   case 'circle':return <circle key={n} cx={X(i.c)} cy={Y(i.c)} r={i.r*s} fill={PAINT[i.fill??'none']} strokeDasharray={i.dash?'6 5':undefined}/>;
   case 'sector':case 'arc':{const p=(d:number):Pt=>[i.c[0]+i.r*Math.cos(d*Math.PI/180),i.c[1]+i.r*Math.sin(d*Math.PI/180)],big=Math.abs(i.to-i.from)>180?1:0,sweep=i.to>i.from?0:1,curve=`A${i.r*s} ${i.r*s} 0 ${big} ${sweep} ${at(p(i.to))}`;
    return i.k==='sector'?<path key={n} d={`M${at(i.c)}L${at(p(i.from))}${curve}Z`} fill={PAINT[i.fill??'none']}/>:<path key={n} d={`M${at(p(i.from))}${curve}`} fill="none" strokeDasharray={i.dash?'6 5':undefined}/>;}
   case 'outline':return <path key={n} d={`M${at(i.start)}${i.to.map(e=>e.r?`A${e.r*s} ${e.r*s} 0 ${e.large?1:0} ${e.cw?1:0} ${at(e.p)}`:`L${at(e.p)}`).join('')}Z`} fill={PAINT[i.fill??'none']}/>;
   case 'dot':return <circle key={n} cx={X(i.at)} cy={Y(i.at)} r="3.4" className="figure-dot"/>;
   case 'text':return words(X(i.at)+(i.dx??0),Y(i.at)-(i.dy??0),i.t,n,i.big);
   case 'angle':{
    const dir=(p:Pt)=>Math.atan2(p[1]-i.at[1],p[0]-i.at[0]);let from=dir(i.a),turn=dir(i.b)-from;while(turn<=-Math.PI)turn+=2*Math.PI;while(turn>Math.PI)turn-=2*Math.PI;
    if(i.reflex)turn=turn>0?turn-2*Math.PI:turn+2*Math.PI;
    const cx=X(i.at),cy=Y(i.at),on=(r:number,a:number)=>`${(cx+r*Math.cos(a)).toFixed(1)} ${(cy-r*Math.sin(a)).toFixed(1)}`,mid=from+turn/2;
    if(i.right)return <path key={n} d={`M${on(13,from)}L${on(13*Math.SQRT2,mid)}L${on(13,from+turn)}`} fill="none" className="figure-mark"/>;
    const size=Math.abs(turn),r=size<.5?34:size<.9?26:20,out=i.far??(size<.35?62:size<.6?52:size<1?43:36);
    return <g key={n}><path d={`M${on(r,from)}A${r} ${r} 0 ${size>Math.PI?1:0} ${turn>0?0:1} ${on(r,from+turn)}`} fill="none" className="figure-mark"/>{i.t&&words(cx+out*Math.cos(mid),cy-out*Math.sin(mid),i.t,'t')}</g>;}
   case 'side':{
    const dx=X(i.b)-X(i.a),dy=Y(i.b)-Y(i.a),d=Math.hypot(dx,dy)||1,sign=i.flip?-1:1,nx=sign*dy/d,ny=-sign*dx/d,gap=i.bar?12:0,out=gap+Math.abs(ny)*14+Math.abs(nx)*(i.t.length*5.2+9),mx=(X(i.a)+X(i.b))/2,my=(Y(i.a)+Y(i.b))/2;
    return <g key={n}>{i.bar&&<path className="figure-bar" d={`M${X(i.a)+nx*gap} ${Y(i.a)+ny*gap}L${X(i.b)+nx*gap} ${Y(i.b)+ny*gap}M${X(i.a)+nx*(gap-5)} ${Y(i.a)+ny*(gap-5)}l${nx*10} ${ny*10}M${X(i.b)+nx*(gap-5)} ${Y(i.b)+ny*(gap-5)}l${nx*10} ${ny*10}`}/>}{words(mx+nx*out,my+ny*out,i.t,'t')}</g>;}
   case 'equal':case 'parallel':{
    const dx=X(i.b)-X(i.a),dy=Y(i.b)-Y(i.a),d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,mx=(X(i.a)+X(i.b))/2,my=(Y(i.a)+Y(i.b))/2,count=i.n??1;
    return <g key={n} className="figure-mark">{Array.from({length:count},(_,k)=>{const o=(k-(count-1)/2)*6,x=mx+ux*o,y=my+uy*o;return i.k==='equal'?<path key={k} d={`M${x-uy*6} ${y+ux*6}L${x+uy*6} ${y-ux*6}`}/>:<path key={k} fill="none" d={`M${x-ux*5-uy*5} ${y-uy*5+ux*5}L${x} ${y}L${x-ux*5+uy*5} ${y-uy*5-ux*5}`}/>;})}</g>;}
  }
 };
 // Shapes first, then marks and words, so a fill never covers a label.
 const top=(i:FigureItem)=>i.k==='text'||i.k==='angle'||i.k==='side'||i.k==='equal'||i.k==='parallel'||i.k==='dot';
 const shapes=m.items.map((i,n)=>top(i)?null:draw(i,n)),labels=m.items.map((i,n)=>top(i)?draw(i,n):null);
 return <figure className="paper-figure"><svg viewBox={`${box.l.toFixed(0)} ${box.t.toFixed(0)} ${(box.r-box.l).toFixed(0)} ${(box.b-box.t).toFixed(0)}`} role="img" aria-label={m.label}>
  <defs><marker id="figure-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" className="figure-dot"/></marker></defs>
  {shapes}{labels}
 </svg>{m.note&&<figcaption>{m.note}</figcaption>}</figure>;
}
export function TableView({model:m}:{model:TablePicture}){
 return <div className="paper-table"><table><caption>{m.caption}</caption>{m.head.length>0&&<thead><tr>{m.head.map((h,i)=><th key={i} scope="col">{h}</th>)}</tr></thead>}
  <tbody>{m.rows.map((r,i)=><tr key={i}>{r.map((c,j)=>j===0?<th key={j} scope="row">{c}</th>:<td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;
}
