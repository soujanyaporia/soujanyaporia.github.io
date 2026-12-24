import type {Check,Seen} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';

/** The drawing is to scale: read the lettered points, prove each stated fact, then measure the angle asked for. */
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
function reader(q:Seen){
 const at=new Map(items(q).flatMap(i=>i.k==='text'&&/^[A-Z]$/.test(i.t)?[[i.t,i.at] as [string,Pt]]:[]));
 const p=(n:string)=>{const v=at.get(n);if(!v)throw Error('no point '+n);return v;};
 const len=(s:string)=>Math.hypot(p(s[0])[0]-p(s[1])[0],p(s[0])[1]-p(s[1])[1]);
 const ang=(s:string)=>angleOf(p(s[1]),p(s[0]),p(s[2]));
 return {p,len,ang,names:[...at.keys()]};
}
const near=(a:number,b:number,what:string)=>{if(Math.abs(a-b)>1e-6)throw Error(`${what}: ${a} is not ${b}`);};
function facts(q:Seen){
 const {p,len,ang,names}=reader(q),text=q.context!.join(' ');let n=0;
 const each=(re:RegExp,f:(m:RegExpMatchArray)=>void)=>{for(const m of text.matchAll(re)){f(m);n++;}};
 const cross=(a:string,b:string,c:string,d:string)=>(p(b)[0]-p(a)[0])*(p(d)[1]-p(c)[1])-(p(b)[1]-p(a)[1])*(p(d)[0]-p(c)[0]);
 each(/([A-Z]{4}) is a (square|rectangle)/g,([,v,kind])=>{const [a,b,c,d]=v;near(cross(a,b,d,c),0,'parallel');near(cross(a,d,b,c),0,'parallel');near(ang(a+b+c),90,'corner');if(kind==='square')near(len(a+b),len(b+c),'square');});
 each(/\b([A-Z]{2}) = ([A-Z]{2})\b/g,([,x,y])=>near(len(x),len(y),`${x}=${y}`));
 each(/∠([A-Z]{3}) = (\d+)°/g,([,k,v])=>near(ang(k),Number(v),k));
 each(/reflex angle ([A-Z]{3}) is (\d+)°/g,([,k,v])=>near(360-ang(k),Number(v),'reflex '+k));
 each(/Triangle ([A-Z]{3}) has a right angle at ([A-Z])/g,([,t,v])=>near(ang(t.replace(v,'')[0]+v+t.replace(v,'')[1]),90,'right angle'));
 each(/O is the centre of the circle/g,()=>{const o='O';for(const l of names.filter(x=>x!==o))near(len(o+l),len(o+names.filter(x=>x!==o)[0]),'radius '+l);});
 each(/([A-Z]{2}) is a diameter/g,([,d])=>{near(len('O'+d[0]),len('O'+d[1]),'diameter');near(ang(d[0]+'O'+d[1]),180,'diameter straight');});
 const ratio=text.match(/in the ratio (\d+) : (\d+) : (\d+)/);
 if(ratio&&q.picture){const [a,b,c]=[ang('EAB'),ang('EBA'),ang('AEB')],[x,y,z]=ratio.slice(1).map(Number);near(a*y,b*x,'ratio ab');near(b*z,c*y,'ratio bc');n++;}
 if(!n)throw Error('no facts read');
 return ang;
}
const checks:Record<string,Check>={
 'p6-triangle-angle-ratio':q=>{
  if(q.picture){const ang=facts(q);return Number(ang(q.prompt.match(/∠([A-Z]{3})/)![1]).toFixed(6));}
  const [a,b,c]=q.context![0].match(/ratio (\d+) : (\d+) : (\d+)/)!.slice(1).map(Number);
  const fits:number[][]=[];for(let u=1;u<=180;u++)if((a+b+c)*u===180)fits.push([a*u,b*u,c*u]);
  if(fits.length!==1)throw Error('no single triangle');const t=fits[0];
  return /smallest angle/.test(q.prompt)&&!/difference/.test(q.prompt)?Math.min(...t):/largest angle\./.test(q.prompt)?Math.max(...t):Math.max(...t)-Math.min(...t);
 },
 'p6-reflex-corner-angle':q=>{const ang=facts(q);return Number(ang(q.prompt.match(/∠([A-Z]{3})/)![1]).toFixed(6));},
 'p6-circle-radii-triangles':q=>{const ang=facts(q);return Number(ang(q.prompt.match(/∠([A-Z]{3})/)![1]).toFixed(6));},
};
export default checks;
