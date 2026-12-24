import type {Check,Seen} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';

/**
 * The drawing is to scale, so the checker reads the named points, proves that every stated fact is true of
 * them, and then measures the angle that is asked for.
 */
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
function reader(q:Seen){
 const at=new Map(items(q).flatMap(i=>i.k==='text'&&/^[A-Z]$/.test(i.t)?[[i.t,i.at] as [string,Pt]]:[]));
 const p=(n:string)=>{const v=at.get(n);if(!v)throw Error('no point '+n);return v;};
 const len=(s:string)=>Math.hypot(p(s[0])[0]-p(s[1])[0],p(s[0])[1]-p(s[1])[1]);
 const ang=(s:string)=>angleOf(p(s[1]),p(s[0]),p(s[2]));
 return {p,len,ang};
}
const near=(a:number,b:number,what:string)=>{if(Math.abs(a-b)>1e-6)throw Error(`${what}: ${a} is not ${b}`);};
function measure(q:Seen){
 const {p,len,ang}=reader(q),text=q.context!.join(' ');
 const cross=(a:string,b:string,c:string,d:string)=>(p(b)[0]-p(a)[0])*(p(d)[1]-p(c)[1])-(p(b)[1]-p(a)[1])*(p(d)[0]-p(c)[0]);
 const parallel=(x:string,y:string)=>near(cross(x[0],x[1],y[0],y[1]),0,`${x} parallel to ${y}`);
 let facts=0;const each=(re:RegExp,f:(m:RegExpMatchArray)=>void)=>{for(const m of text.matchAll(re)){f(m);facts++;}};
 each(/([A-Z]{4}) is a (square|rhombus|parallelogram)/g,([,s,kind])=>{const [a,b,c,d]=s;parallel(a+b,d+c);parallel(a+d,b+c);if(kind!=='parallelogram')near(len(a+b),len(b+c),'equal sides');if(kind==='square')near(ang(a+b+c),90,'right angle');});
 each(/([A-Z]{4}) is a trapezium with ([A-Z]{2}) parallel to ([A-Z]{2})/g,([,,x,y])=>parallel(x,y));
 each(/([A-Z]{3}) is an equilateral/g,([,s])=>{near(len(s[0]+s[1]),len(s[1]+s[2]),'equilateral');near(len(s[0]+s[1]),len(s[0]+s[2]),'equilateral');});
 each(/\b([A-Z]{2}) = ([A-Z]{2})\b/g,([,x,y])=>near(len(x),len(y),`${x}=${y}`));
 each(/\b([A-Z]{3}) is a straight line/g,([,s])=>near(ang(s),180,s+' straight'));
 each(/∠([A-Z]{3}) = (\d+)°/g,([,s,n])=>near(ang(s),Number(n),s));
 each(/∠([A-Z]{3}) is (\d+)° (smaller|larger) than ∠([A-Z]{3})/g,([,x,n,way,y])=>near(ang(x)-ang(y),way==='larger'?Number(n):-Number(n),x+' against '+y));
 const fold=text.match(/folded along the line ([A-Z]{2})/);
 if(fold)each(/corner ([A-Z]) lands at ([A-Z])/gi,([,from,to])=>{for(const end of fold[1])near(len(end+from),len(end+to),'fold');if(cross(fold[1][0],fold[1][1],fold[1][0],from)*cross(fold[1][0],fold[1][1],fold[1][0],to)>=0)throw Error('not folded over');});
 if(!facts)throw Error('no facts read');
 const wanted=[...q.prompt.matchAll(/∠([A-Z]{3})/g)];if(!wanted.length)throw Error('nothing asked');
 const total=wanted.reduce((sum,[,s])=>sum+ang(s),0);
 return Number(total.toFixed(6));
}
const only=(list:string[])=>{if(list.length!==1)throw Error('choices that fit: '+list.join(' / '));return list[0];};
const DIRS=['north','north-east','east','south-east','south','south-west','west','north-west'];
const ids=['square-equal-side-angle','angle-sum-two-angles','folded-quadrilateral-angle','isosceles-right-angle','rhombus-equal-side-triangle','isosceles-parallelogram','square-equilateral-angle','rhombus-diagonal-angle','square-parallelogram-angle','single-isosceles-angle','equilateral-angle-chase','square-diagonal-angle','angle-relationship'];
const checks:Record<string,Check>=Object.fromEntries(ids.map(id=>['p6-'+id,measure]));
checks['p6-parallel-interior-angles']=q=>{
 if(!q.choices)return measure(q);
 const m=q.context![0].match(/figure (\w{4}),/)!,[p,qq,r,s]=m[1],size=[...q.context![0].matchAll(/= (\d+)°/g)].map(x=>Number(x[1]));
 if(size.reduce((a,b)=>a+b,0)!==360)throw Error('angles do not make 360');
 // Walk round the figure: each side turns by the outside angle. Parallel sides point opposite ways.
 const heading=[0];for(const i of [1,2,3])heading[i]=heading[i-1]+180-size[i];
 const one=(heading[2]-heading[0])%180===0,two=(heading[3]-heading[1])%180===0;
 return only(q.choices.filter(c=>c===`${p}${qq} and ${s}${r}`?one&&!two:c===`${p}${s} and ${qq}${r}`?two&&!one:c.startsWith('Both')?one&&two:!one&&!two));
};
checks['p6-compass-turns']=q=>{
 const t=q.context![0],way=/anticlockwise/.test(t)?-1:1,turn=(start:number,deg:number)=>{let h=start*45;for(let i=0;i<deg;i++)h=(h+way+360)%360;return h/45;};
 const facing=t.match(/is facing ([a-z-]+)/)?.[1],goal=t.match(/to face ([a-z-]+)/)?.[1],deg=Number(t.match(/turns (\d+)°/)?.[1]);
 if(goal){for(let d=1;d<360;d++)if(turn(DIRS.indexOf(facing!),d)===DIRS.indexOf(goal))return d;throw Error('never');}
 if(/at first/.test(q.prompt))return only(q.choices!.filter(c=>turn(DIRS.indexOf(c),deg)===DIRS.indexOf(facing!)));
 return only(q.choices!.filter(c=>turn(DIRS.indexOf(facing!),deg)===DIRS.indexOf(c)));
};
checks['p6-quadrilateral-false-statement']=q=>{
 const {ang,p}=reader(q),text=q.context!.join(' ');
 for(const [,s,n] of text.matchAll(/∠([A-Z]{3}) = (\d+)°/g))near(ang(s),Number(n),s);
 const [a,b,c,d]=text.match(/([A-Z]{4}) is a/)![1],along=(x:string,y:string)=>[p(y)[0]-p(x)[0],p(y)[1]-p(x)[1]];
 const parallel=(u:number[],w:number[])=>near(u[0]*w[1]-u[1]*w[0],0,'parallel');
 parallel(along(a,b),along(d,c));if(/parallelogram/.test(text))parallel(along(d,a),along(c,b));
 const value=(side:string)=>side.split('+').reduce((sum,part)=>{const n=part.match(/∠([A-Z]{3})/);return sum+(n?ang(n[1]):Number(part.replace(/[° ]/g,'')));},0);
 return only(q.choices!.filter(x=>{const [l,r]=x.split('=');return Math.abs(value(l)-value(r))>1e-6;}));
};
export default checks;
