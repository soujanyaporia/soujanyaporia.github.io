import type {Check,Seen} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';

/** The drawings are to scale, so each check reads the points, proves the stated facts of them, and measures what is asked. */
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const near=(a:number,b:number,what:string)=>{if(Math.abs(a-b)>1e-6)throw Error(`${what}: ${a} is not ${b}`);};
function reader(q:Seen){
 const at=new Map(items(q).flatMap(i=>i.k==='text'&&/^[A-Z]$/.test(i.t)?[[i.t,i.at] as [string,Pt]]:[]));
 const p=(n:string)=>{const v=at.get(n);if(!v)throw Error('no point '+n);return v;};
 const len=(s:string)=>Math.hypot(p(s[0])[0]-p(s[1])[0],p(s[0])[1]-p(s[1])[1]);
 const ang=(s:string)=>angleOf(p(s[1]),p(s[0]),p(s[2]));
 const cross=(a:string,b:string,c:string,d:string)=>(p(b)[0]-p(a)[0])*(p(d)[1]-p(c)[1])-(p(b)[1]-p(a)[1])*(p(d)[0]-p(c)[0]);
 return {p,len,ang,cross};
}
function measure(q:Seen){
 const {len,ang,cross}=reader(q),text=q.context!.join(' ');let facts=0;
 const each=(re:RegExp,f:(m:RegExpMatchArray)=>void)=>{for(const m of text.matchAll(re)){f(m);facts++;}};
 each(/\b([A-Z]{2}) = ([A-Z]{2})\b/g,([,x,y])=>near(len(x),len(y),`${x}=${y}`));
 each(/∠([A-Z]{3}) = (\d+)°/g,([,s,n])=>near(ang(s),Number(n),s));
 each(/([A-Z]{4}) is a (rectangle|parallelogram)/g,([,s,kind])=>{const [a,b,c,d]=s;near(cross(a,b,d,c),0,'AB∥DC');near(cross(a,d,b,c),0,'AD∥BC');if(kind==='rectangle')near(ang(a+b+c),90,'right angle');});
 each(/E is a point on DC/g,()=>near(len('DE')+len('EC'),len('DC'),'E on DC'));
 each(/([A-Z]{3}) is a straight line/g,([,s])=>near(ang(s),180,s));
 each(/∠([A-Z]{3}) : ∠([A-Z]{3}) = (\d+) : (\d+)/g,([,x,y,a,b])=>near(ang(x)*Number(b),ang(y)*Number(a),'ratio'));
 if(!facts)throw Error('no facts read');
 const wanted=[...q.prompt.matchAll(/∠([A-Z]{3})/g)].map(x=>Number(ang(x[1]).toFixed(6)));
 if(!wanted.length)throw Error('nothing asked');
 return /^\(a\)/.test(q.prompt)?JSON.stringify(wanted.map(String)):wanted.length===1?wanted[0]:(()=>{throw Error('two asked');})();
}
const checks:Record<string,Check>={};
for(const id of ['connected-isosceles','parallelogram-angle-ratio','rectangle-isosceles-angle'])checks['p5-'+id]=measure;

checks['p5-crossing-lines-claims']=q=>{
 const val:Record<string,number>={};
 for(const i of items(q))if(i.k==='angle'&&i.t&&/^[a-f]$/.test(i.t))val[i.t]=angleOf(i.at,i.a,i.b);
 const side=(t:string)=>t.split('+').reduce((sum,x)=>{const k=x.trim().replace(/[∠°]/g,'');return sum+(/^\d+$/.test(k)?Number(k):val[k]);},0);
 const holds=(c:string)=>{const [l,r]=c.split('=');return Math.abs(side(l)-side(r))<1e-6;};
 const wantTrue=/is true/.test(q.prompt),fit=q.choices!.filter(c=>holds(c)===wantTrue);
 if(fit.length!==1)throw Error('statements that fit: '+fit.join(' / '));
 return fit[0];
};
checks['p5-count-acute-angles']=q=>{
 const marks=items(q).filter(i=>i.k==='angle') as Extract<FigureItem,{k:'angle'}>[];
 if(marks.length)return marks.filter(i=>angleOf(i.at,i.a,i.b)<90-1e-9).length;
 const poly=(items(q).find(i=>i.k==='poly') as Extract<FigureItem,{k:'poly'}>).p,n=poly.length;
 const area=poly.reduce((sum,v,i)=>{const w=poly[(i+1)%n];return sum+v[0]*w[1]-w[0]*v[1];},0);
 let count=0;
 for(let i=0;i<n;i++){const a=poly[(i+n-1)%n],v=poly[i],b=poly[(i+1)%n],small=angleOf(v,a,b),turn=(v[0]-a[0])*(b[1]-v[1])-(v[1]-a[1])*(b[0]-v[0]),reflex=area>0?turn<0:turn>0,inside=reflex?360-small:small;if(inside<90)count++;}
 return count;
};
checks['p5-grid-triangle-angle']=q=>{
 const {ang,len,cross}=reader(q),ids=[...q.prompt.matchAll(/∠([A-Z]{3})/g)];
 if(ids.length!==1)throw Error('one angle');
 const on=(a:string)=>{const v=reader(q).p(a);if(Math.abs(v[0]-Math.round(v[0]))>1e-9||Math.abs(v[1]-Math.round(v[1]))>1e-9)throw Error('off the grid');};
 for(const n of 'ABC')on(n);
 if(/BCD is a straight line/.test(q.context!.join(' ')))near(cross('B','C','C','D'),0,'BCD straight');
 void len;return Number(ang(ids[0][1]).toFixed(6));
};
checks['p5-which-parallelogram']=q=>{
 const polys=items(q).filter(i=>i.k==='poly') as Extract<FigureItem,{k:'poly'}>[],tags=items(q).filter(i=>i.k==='text') as Extract<FigureItem,{k:'text'}>[];
 const isPara=(p:Pt[])=>{const cr=(a:Pt,b:Pt,c:Pt,d:Pt)=>(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);return Math.abs(cr(p[0],p[1],p[3],p[2]))<1e-6&&Math.abs(cr(p[0],p[3],p[1],p[2]))<1e-6;};
 const label=(p:Pt[])=>{const cx=p.reduce((x,y)=>x+y[0],0)/4,cy=p.reduce((x,y)=>x+y[1],0)/4;return tags.reduce((b,t)=>Math.hypot(t.at[0]-cx,t.at[1]-cy)<Math.hypot(b.at[0]-cx,b.at[1]-cy)?t:b).t;};
 const wantNot=/not a parallelogram/.test(q.prompt),fit=polys.filter(p=>isPara(p.p)!==wantNot).map(p=>'Figure '+label(p.p));
 if(fit.length!==1)throw Error('figures that fit: '+fit.join(' / '));
 return fit[0];
};
export default checks;
