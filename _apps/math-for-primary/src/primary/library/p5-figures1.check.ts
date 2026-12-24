import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,Pt} from './figure';

const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
/** Named points are the letters written on the figure. */
const points=(q:Seen)=>Object.fromEntries(items(q).flatMap(i=>i.k==='text'&&/^[A-Z]$/.test(i.t)?[[i.t,i.at]]:[])) as Record<string,Pt>;
const one=<T,>(a:T[])=>{if(a.length!==1)throw Error(`answers: ${a.length}`);return a[0];};
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const sub=(a:Pt,b:Pt):Pt=>[a[0]-b[0],a[1]-b[1]];
const cross=(a:Pt,b:Pt)=>a[0]*b[1]-a[1]*b[0],dot=(a:Pt,b:Pt)=>a[0]*b[0]+a[1]*b[1],len=(a:Pt)=>Math.hypot(a[0],a[1]);
const near=(a:number,b:number,e=1e-6)=>Math.abs(a-b)<e;
const L4=['P','Q','R','S'];
const shoelace=(p:Pt[])=>Math.abs(sum(p.map((a,i)=>{const b=p[(i+1)%p.length];return a[0]*b[1]-b[0]*a[1];})))/2;
const polys=(q:Seen)=>items(q).flatMap(i=>i.k==='poly'?[i.p]:[]);

const checks:Record<string,Check>={
 'p5-fourth-corner':q=>{const P=points(q),text=q.context![0];if(/rhombus/.test(text)&&!near(len(sub(P.B,P.A)),len(sub(P.C,P.B))))throw Error('not a rhombus');
  if(near(cross(sub(P.B,P.A),sub(P.C,P.B)),0))throw Error('collinear');
  const D=sub(add2(P.A,P.C),P.B);return one(L4.filter(n=>near(P[n][0],D[0])&&near(P[n][1],D[1])));},
 'p5-line-through-point':q=>{const P=points(q),u=sub(P.B,P.A),perp=/perpendicular/.test(q.prompt);
  return one(L4.filter(n=>{const d=sub(P[n],P.Z);return perp?near(dot(d,u),0)&&!near(cross(d,u),0):near(cross(d,u),0)&&!near(dot(d,u),0)&&len(d)>0;}));},
 'p5-isometric-cuboid':q=>{const f=polys(q);if(f.length!==3)throw Error('faces');const k=Math.sin(Math.PI/3);
  const top=f.reduce((a,b)=>Math.min(...b.map(p=>p[1]))>Math.min(...a.map(p=>p[1]))?b:a),others=f.filter(x=>x!==top);
  const area=(p:Pt[])=>shoelace(p)/k,At=area(top),A1=area(others[0]),A2=area(others[1]);
  const vol=Math.sqrt(At*A1*A2),n=Math.round(At);if(/volume/.test(q.prompt))return Math.round(vol);
  if(/bottom layer/.test(q.prompt))return n;
  const l=Math.sqrt(At*A1/A2),w=Math.sqrt(At*A2/A1),h=Math.sqrt(A1*A2/At),big=Math.round(Math.max(l,w,h));return big**3-Math.round(vol);},
 'p5-doubling-claims':q=>{const t=q.context![0],claim=q.display!;if(/faster|minutes/.test(claim))return 'Impossible to tell';
  const st=/(\d+) m on Day 1/.test(t)?Number(t.match(/(\d+) m on Day 1/)![1]):Number(t.match(/([\d.]+) km on Day 1/)![1])*1000,k=/twice/.test(t)?2:3;
  const day=Number(claim.match(/Day (\d+)/)?.[1]??claim.match(/first (\d+) days/)![1]);const val=Number(claim.match(/([\d.]+) km/)![1])*1000;
  const dist:number[]=[];let x=st;for(let i=0;i<day;i++){dist.push(x);x*=k;}
  const want=/total/.test(claim)?sum(dist):dist[day-1];return near(want,val,1e-6)?'True':'False';},
 'p5-parallelogram-from-angles':q=>{const P=points(q),pq=sub(P.Q,P.P),ur=sub(P.R,P.U),qr=sub(P.R,P.Q),pu=sub(P.U,P.P);
  if(!near(cross(qr,pu),0,1e-6))throw Error('QR not parallel to PU');
  const ang=(at:Pt,a:Pt,b:Pt)=>{const d=Math.abs(Math.atan2(a[1]-at[1],a[0]-at[0])-Math.atan2(b[1]-at[1],b[0]-at[0]))*180/Math.PI;return d>180?360-d:d;};
  const [aa,bb]=q.context!.slice(1).map(x=>nums(x.replace(/∠[A-Z]+/,''))[0]);
  if(!near(ang(P.P,P.Q,P.U),aa,1e-6))throw Error('angle at P');
  const atU=/PUR/.test(q.context![2])?ang(P.U,P.R,P.P):ang(P.U,P.R,P.S);if(!near(atU,bb,1e-6))throw Error('angle at U');
  return near(cross(pq,ur),0,1e-6)?'Yes':'No';},
 'p5-identify-rhombus':q=>{const ch=q.choices!;if(/true of every/.test(q.prompt))return one(ch.filter(c=>/four sides are equal/.test(c)));
  return one(ch.filter(c=>{if(/right angles/.test(c)&&!/no right/.test(c))return false;const n=nums(c);return n.length===4&&n.every(x=>x===n[0])&&/no right/.test(c);}));},
 'p5-exposed-faces':q=>{const H=rows(q).map(r=>r.slice(1).map(Number));let glued=0,cubes=0;const cnt:Record<number,number>={};
  const has=(r:number,c:number,z:number)=>r>=0&&c>=0&&r<H.length&&c<H[0].length&&H[r][c]>z;
  for(let r=0;r<H.length;r++)for(let c=0;c<H[0].length;c++)for(let z=0;z<H[r][c];z++){cubes++;const nb=[has(r,c,z+1),z>0,has(r+1,c,z),has(r-1,c,z),has(r,c+1,z),has(r,c-1,z)].filter(Boolean).length;glued+=nb;cnt[6-nb]=(cnt[6-nb]??0)+1;}
  if(nums(q.context![0])[0]!==cubes)throw Error('cube count');
  if(/altogether/.test(q.prompt))return 6*cubes-glued;return cnt[nums(q.prompt)[0]]??0;},
 'p5-claims-in-rectangle':q=>{const c=q.context![0],claim=q.display!;let a:number,b:number,h:number;
  if(/LM =/.test(c)){const [w,hh]=nums(c.slice(c.indexOf('LM')));h=hh;let yes=0,no=0;
   for(let i=1;i<200;i++){const x=w*i/200,Q:Pt=[x,0],P:Pt=[0,h],N:Pt=[w,h],u=sub(P,Q),v=sub(N,Q),d=dot(u,v);const ok=/obtuse/.test(claim)?d<-1e-9:d<=0;if(ok)yes++;else no++;}
   return yes>0&&no>0?'Not possible to tell':yes?'True':'False';}
  const t=nums(c.slice(c.indexOf('LQ')));[a,b,h]=t;const rect=(a+b)*h,pqn=rect/2,lqp=a*h/2,qmn=b*h/2;let ok:boolean;
  if(/ratio/.test(claim)){const [x,y]=nums(claim.slice(claim.indexOf('is ')));ok=near(x/y,lqp/qmn);}
  else if(/half/.test(claim))ok=near(pqn,rect/2);else if(/one third/.test(claim))ok=near(pqn,rect/3);
  else if(/equal to the total/.test(claim))ok=near(pqn,lqp+qmn);else if(/greater than the total/.test(claim))ok=pqn>lqp+qmn;
  else if(/right angle at Q/.test(claim))ok=near(dot([-a,h],[b,h]),0);else throw Error('claim');
  return ok?'True':'False';},
 'p5-right-angles-faces':q=>{let t=0;for(const [,n,name] of q.prompt.matchAll(/(\d+) (?:identical )?(cuboid|cube|triangular prism)s?/g)){const k=Number(n);t+=k*(name==='triangular prism'?(2*1+3*4):6*4);}return t;},
 'p5-cubes-removed':q=>{const sq=polys(q).filter(p=>p.length===4),texts=items(q).flatMap(i=>i.k==='text'?[i]:[]),x2=texts.find(t=>t.t==='Figure 2')!.at[0];
  const n1=sq.filter(p=>Math.min(...p.map(x=>x[0]))<x2-.5).length,n2=sq.length-n1;return n1-n2;},
 'p5-points-per-side':q=>{const t=q.context![0];const n=nums(t);
  if(/altogether/.test(q.prompt)){const dots=items(q).filter(i=>i.k==='dot').length;const d=n[n.length-1];const k=n[0];if(dots!==k*(d-1))throw Error('dots');return dots;}
  if(/each side/.test(q.prompt)){const N=n[n.length-1],k=n[0];const out:number[]=[];for(let d=2;d<=60;d++)if(k*(d-1)===N)out.push(d);return one(out);}
  const d=n[0],N=n[n.length-1],out:number[]=[];for(let k=3;k<=60;k++)if(k*(d-1)===N)out.push(k);return one(out);},
 'p5-successive-multipliers':q=>{const v=q.display!.split(',').map(x=>x.trim()).map(x=>x==='?'?NaN:Number(x)),g=v.findIndex(Number.isNaN),out:number[]=[];
  const n=g<0?v.length+1:v.length;
  // multipliers form an arithmetic sequence: try every first multiplier and step
  for(let m0=1;m0<=9;m0++)for(let up=1;up<=3;up++){const x:number[]=[v[0]];for(let i=1;i<n;i++)x.push(x[i-1]*(m0+up*(i-1)));if(v.every((y,i)=>Number.isNaN(y)||y===x[i]))out.push(g<0?x[n-1]:x[g]);}
  return one([...new Set(out)]);},
 'p5-alternating-differences':q=>{const t=nums(q.display!),d=t.slice(1).map((x,i)=>x-t[i]);let p=0;
  for(const c of [1,2,3])if(!p&&d.length>=2*c&&d.every((x,i)=>x===d[i%c]))p=c;
  if(p<2)throw Error('period');return t[t.length-1]+d[d.length%p];},
 'p5-cycle-alignment':q=>{const r=rows(q),[,a,b]=[0,r[0].slice(1),r[1].slice(1)],[c0]=nums(q.context![1]),[LA,LB]=q.context![1].match(/[A-Z]/g)!.slice(0,0).length?['A','S']:['A','S'];
  const period=(x:string[])=>{for(let p=1;p<=x.length/2;p++)if(x.every((y,i)=>y===x[i%p]))return p;throw Error('period');};
  const pa=period(a),pb=period(b),ia=a.indexOf(LA)+1,ib=b.indexOf(LB)+1;
  if(!((c0-ia)%pa===0&&(c0-ib)%pb===0))throw Error('not together at the stated column');
  for(let c=c0+1;c<2000;c++)if((c-ia)%pa===0&&(c-ib)%pb===0)return c;throw Error('none');},
 'p5-triangle-area-sequence':q=>{const tri=polys(q).filter(p=>p.length===3).map(p=>({b:Math.max(...p.map(x=>x[0]))-Math.min(...p.map(x=>x[0])),h:Math.max(...p.map(x=>x[1]))-Math.min(...p.map(x=>x[1]))}));
  if(tri.length!==3)throw Error('triangles');const db=tri[1].b-tri[0].b,dh=tri[1].h-tri[0].h;
  if(!near(tri[2].b-tri[1].b,db,1e-6)||!near(tri[2].h-tri[1].h,dh,1e-6))throw Error('not steady');
  const n=nums(q.prompt)[0];let t=0;for(let i=0;i<n;i++)t+=(tri[0].b+i*db)*(tri[0].h+i*dh)/2;return Math.round(t*1000)/1000;},
};
function add2(a:Pt,b:Pt):Pt{return [a[0]+b[0],a[1]+b[1]];}
export default checks;
