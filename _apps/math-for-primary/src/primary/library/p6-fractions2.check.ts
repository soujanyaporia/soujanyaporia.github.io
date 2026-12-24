import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,Pt} from './figure';

/** Solved by trying values: fractions are read from the words and every candidate is tested. */
const g=(a:number,b:number):number=>b?g(b,a%b):Math.abs(a);
const show=(n:number,d:number)=>{const k=g(n,d)||1;return d/k===1?String(n/k):`${n/k}/${d/k}`;};
const fr=(t:string)=>(t.match(/\d+\/\d+/g)??[]).map(x=>x.split('/').map(Number) as [number,number]);
/** Whole numbers and decimals that are not part of a fraction. */
const ints=(t:string)=>nums(t.replace(/\d+\/\d+/g,' '));
const text=(q:Seen)=>(q.context??[]).join(' ');
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error(`${list.length} answers`);return list[0];};
const find=(max:number,fits:(x:number)=>boolean,min=1)=>{const out:number[]=[];for(let x=min;x<=max&&out.length<2;x++)if(fits(x))out.push(x);return only(out);};
const whole=(x:number)=>Math.abs(x-Math.round(x))<1e-7;
const near=(a:number,b:number)=>Math.abs(a-b)<1e-7;
/** The fraction with a small bottom number equal to a value. */
const asFraction=(x:number,max=4000)=>{for(let d=1;d<=max;d++)if(whole(x*d))return show(Math.round(x*d),d);throw Error('no fraction');};
const val=([a,b]:[number,number])=>a/b;
const area=(p:Pt[])=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0))/2;
const polys=(q:Seen)=>(q.picture as {items:FigureItem[]}).items.flatMap(i=>i.k==='poly'?[i]:[]);
const times=(t:string)=>Number(/(\d+) times/.exec(t)![1]);

const checks:Record<string,Check>={
 'p6-equal-remainders-start':q=>{const t=text(q),F=fr(t).map(val),N=ints(t);
  if(/green/.test(q.prompt)){const [p,a,b]=F,blue=p*(1-a)/(1-b);return asFraction(1-p-blue);}
  if(/coins/.test(t)){const [a,b]=F,value=N[N.length-1],n=find(3000,x=>{const left=x*(1-a),other=left/(1-b);return whole(left)&&whole(other)&&near(left*1.5,value);});return n/2;}
  const [a,b]=F,T=N[0],first=find(T,x=>near(x*(1-a),(T-x)*(1-b)));
  return /girls/.test(q.prompt)?T-first:first*a;},
 'p6-shaded-segments':q=>{const p=polys(q),t=text(q);
  if(/big square/.test(q.prompt)){const all=Math.max(...p.map(i=>Math.max(...i.p.map(x=>x[0]))))**2;return asFraction(p.filter(i=>i.fill==='shade').reduce((s,i)=>s+area(i.p),0)/all);}
  if(/PDC|P is a point/.test(t)){const whole_=area(p[0].p);return asFraction(p.filter(i=>i.fill==='shade').reduce((s,i)=>s+area(i.p),0)/whole_);}
  const part=(name:string)=>{const m=new RegExp(`${name} = (\\d+)/(\\d+)`).exec(t);return m?Number(m[1])/Number(m[2]):.5;},e=part('AE'),f=part('BF');
  const tri=area([[0,0],[e,1],[1,1-f]]),paper=p[1].fill==='paper',shade=paper?1-tri:tri;
  if(!near(area(p[1].p)/area(p[0].p),tri))throw Error('drawing differs');
  return asFraction(/unshaded\?/.test(q.prompt)?1-shade:shade);},
 'p6-sold-and-unsold':q=>{const t=text(q),F=fr(t).map(val),N=ints(t);
  if(/red apples/.test(q.prompt)){const [a,c,e]=F,R=N[0],G=find(3000,x=>near(R/(R+x),a)),all=find(6000,x=>near(x*c,G)),Gu=all-G,Ru=find(6000,x=>near(Gu/(Gu+x),e));return R+Ru;}
  if(/fruits/.test(q.prompt)){const [,c,e]=F,left=N[N.length-1];return find(6000,x=>near(x*(1-c)*(1-e),left));}
  if(/chocolate/.test(q.prompt)){const [a,c,e]=F,left=N[N.length-1],T=find(6000,x=>near(x*(1-a)*(1-e),left));return T*a*c;}
  const [a,b,e]=F,[T,S]=N,black=T-Math.round(T*a)-Math.round(T*b),sold=find(black,x=>near(x+T*a*e,S),0);return black-sold;},
 'p6-unknown-stage':q=>{const t=text(q),F=fr(t),N=ints(t);
  /* every fraction with a small bottom number is tried */
  const tryAll=(fits:(x:number)=>boolean)=>{const out=new Set<string>();for(let d=2;d<=120;d++)for(let n=1;n<d;n++)if(fits(n/d))out.add(show(n,d));return only([...out]);};
  if(/coupons/.test(t)){const [c,r]=F.map(val);return tryAll(x=>{const second=(1-x)*c,third=1-x-second;return near(third,(x+second)*r);});}
  if(/jug/.test(q.prompt)){const [a,c]=F.map(val);return tryAll(x=>near((1-x)*(1-a),c));}
  if(/capacity/.test(q.prompt)){const [a,c]=F.map(val),add=N[N.length-1];return find(2000,x=>near(x*a*(1-c)+add,x));}
  const [a]=F.map(val),[cups,away]=N;let left=0;for(let i=away;i<cups;i++)left+=a/cups;return asFraction(1-left);},
 'p6-missing-decimal':q=>{const s=q.display!,side=(t:string)=>t.split('+').reduce((a,p)=>a+(p.includes('/')?val(fr(p)[0]):Number(p)),0);
  if(!s.includes('□'))return Math.round(side(s)*1000)/1000;
  const [left,right]=s.split('=');
  if(left.includes('−'))return Math.round((Number(right)+Number(left.split('−')[1]))*1000)/1000;
  const rest=Number(right)-side(left.split('+').filter(p=>!p.includes('□')).join('+'));
  return /fraction/.test(q.prompt)?asFraction(Math.round(rest*1000)/1000):Math.round(rest*1000)/1000;},
 'p6-change-then-fraction':q=>{const t=text(q),F=fr(t).map(val),N=ints(t);
  if(/money/.test(q.prompt)){const [a,b,e]=F,got=N[0];return find(5000,x=>near(x*(1-a)*(1-b)+got,x*e));}
  if(/Station A/.test(t)){const h=Number(/1\/(\d+) of them/.exec(t)![1]),a=val(fr(t)[1]),[on,X,Y]=ints(t),P=find(3000,x=>near(x-X+Y,x*a)),S=find(3000,x=>near(x-x/h+on,P));return JSON.stringify([String(P-X+Y),String(S)]);}
  const [a]=F,[X,Y]=N,P=find(3000,x=>near(x-X+Y,x*a));return P-X+Y;},
 'p6-equal-use':q=>{const t=text(q),F=fr(t);
  if(/beads/.test(t)){const T=ints(t)[0];return find(T,u=>F.every(([a,b])=>u*b%a===0)&&F.reduce((s,[a,b])=>s+u*b/a,0)===T);}
  const [x,y]=F.map(val),used=1000000,c=used/(1-x),v=used/(1-y);return asFraction(Math.round(2*used/(c+v)*1e12)/1e12);},
 'p6-second-removal':q=>{const t=text(q),F=fr(t).map(val),N=ints(t),[a,c]=F;
  if(/stickers/.test(q.prompt)){const first=N[0],T=find(5000,x=>near(x*a,first));return (T-first)*c;}
  const left=N[N.length-1],T=find(5000,x=>near((x-x*a)*(1-c),left));
  return /shoes/.test(q.prompt)?T*a:T*a/Number(/on (\d+) books/.exec(t)![1]);},
 'p6-linked-fractions':q=>{const t=text(q),F=fr(t).map(val),N=ints(t),[a,c]=F;
  if(/puzzle/.test(q.prompt)){const two=N[0];return find(5000,x=>near(x*a*(1-c),two));}
  if(/school/.test(q.prompt)){const band=N[0];return find(5000,x=>near(x*a*c,band));}
  return Math.round(N[0]*1000*a*c*1000)/1000;},
 'p6-one-fraction-link':q=>{const t=text(q);
  if(q.display){const [a,c]=fr(q.display);return show(c[0]*a[1],c[1]*a[0]);}
  if(/beads/.test(t)){const a=val(fr(t)[0]),R=ints(t)[0],T=find(5000,x=>near(x*(1-a),R));return T-R;}
  const [a,l]=fr(t),n=l[0]*a[1],d=l[1]*(a[1]-a[0]),k=g(n,d),x=n/k,y=d/k;return y===1?String(x):x>y?`${Math.floor(x/y)} ${x%y}/${y}`:`${x}/${y}`;},
 'p6-fraction-transfers':q=>{const t=text(q),F=fr(t).map(val),N=ints(t);
  if(/cards/.test(q.prompt)){const [a,c]=F,[n,T]=N;let y=find(T,x=>x*(n+1)===T),x=T-y;const g1=x*a;x-=g1;y+=g1;const g2=y*c;return Math.round(x+g2);}
  if(/marbles/.test(q.prompt)){const [a,c]=F,[,y,z]=N,x=N[0];return Math.round(z+(y+x*a)*c);}
  const [p,a]=F,B=1e6,A=B*p;return asFraction(Math.round((A+B*a)/(A+B)*1e12)/1e12);},
 'p6-selected-subgroup':q=>{const t=text(q),F=fr(t),N=ints(t);
  if(/glasses/.test(q.prompt)){const [a,c]=F.map(val),[x,y]=N,G=find(2000,v=>near(v*a,x)),R=find(2000,v=>near(v*c,y));return show(x+y,G+R);}
  const [a,c,s]=F.map(val);
  if(/large green/.test(q.prompt)){const L=N[0],x=L*s,G=x/a,R=(L-x)/c;return asFraction(x/(G+R));}
  const sold=1000000,G=sold*s/a,R=sold*(1-s)/c;return asFraction(Math.round(sold/(G+R)*1e12)/1e12);},
 'p6-equal-halves':q=>{const t=text(q),N=ints(t);
  if(/rectangle/.test(q.prompt)){const p=polys(q),shaded=p.filter(i=>i.fill==='shade').reduce((s,i)=>s+area(i.p),0),all=p.reduce((s,i)=>s+area(i.p),0),known=N[N.length-1];return find(20000,A=>near(A*shaded/all,known));}
  const [x,y]=fr(t).map(val),left=N[0],each=find(2000,v=>near(v*(2-x-y),left));return each*x;},
 'p6-weighted-price':q=>{const t=text(q);
  if(/shirt/.test(q.prompt)){const [n,d]=fr(t)[0],b=Number(/and (\d+) identical/.exec(t)![1]);return show(n,d*(b+times(t)));}
  if(/pen/.test(q.prompt)){const [p,f,T]=ints(t),n=times(t);return find(100000,c=>p*c+f*n*c===Math.round(T*100))/100;}
  const [a,b,x,y,T]=ints(t.replace(/got 1 bun\b/,'got 1 bun'));return find(T,c=>c%y===0&&c/y*x*a+c*b===T);},
 'p6-fraction-and-fixed':q=>{const t=text(q),F=fr(t);
  if(/juice/.test(q.prompt)){const [w,a,give]=F;return asFraction(val(w)*(1-val(a))-val(give));}
  const a=val(F[0]),[N,x]=ints(t);
  if(/stamps/.test(q.prompt))return Math.round((N-x)*(1-a));
  return Math.round(N-N*a-x);},
 'p6-ratio-cut-twice':q=>{const t=text(q),[p,qq,r,s,L]=ints(t),long=/longest/.test(t);
  return find(6000,T=>{const a=T*p/(p+qq),pieces=[a*r/(r+s),a*s/(r+s),T-a];return near(long?Math.max(...pieces):Math.min(...pieces),L);});},
};
export default checks;
