import type {Paintwork} from './props';
import type {Line} from './lines';
import {nearestStreet,ROAD,WALK,type P2} from './plan';
import {WIRE} from './rolling';

/** What lies under and over the trams and trains: grooved rails in a concrete bed, the wire on its poles, the bridge of the train. */
type V=[number,number,number];
/** How high the trains run: the top of the deck of the bridge. */
export const HIGH=9.2;
/** The contact wire of the trams, at the height where the pantograph meets it. */
export const WIRE_Y=.16+WIRE+.012;
const lefts=new WeakMap<Line,P2[]>();
/** At every corner of the line, the way to the left, lengthened so that a band keeps its width round the bend. */
function leftOf(l:Line){let L=lefts.get(l);if(L)return L;const P=l.path,n=P.length,seg=(i:number):P2=>{const a=P[i],b=P[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/d,-(b[0]-a[0])/d];};L=[];
 for(let i=0;i<n;i++){const p=seg(i===0?n-2:i-1),q=seg(i===n-1?0:i),m=[p[0]+q[0],p[1]+q[1]],k=Math.hypot(m[0],m[1]);if(k<1e-6){L.push(q);continue;}const c=(m[0]*q[0]+m[1]*q[1])/k;L.push([m[0]/k/Math.max(.5,c),m[1]/k/Math.max(.5,c)]);}lefts.set(l,L);return L;}
/** Lays the line in the pieces of the world that are `mine`; solid posts go into `posts`. */
export function lay(q:Paintwork,l:Line,mine:(x:number,z:number)=>boolean,posts:[number,number,number][]){const P=l.path,L=leftOf(l),tram=l.kind==='tram';
 for(let i=1;i<P.length;i++){const [ax,az]=P[i-1],[bx,bz]=P[i],d=Math.hypot(bx-ax,bz-az);if(d<.05)continue;const ux=(bx-ax)/d,uz=(bz-az)/d,sl:P2=[uz,-ux],n=Math.ceil(d/24);
  for(let k=0;k<n;k++){const a=k/n*d,b=(k+1)/n*d;if(!mine(ax+ux*(a+b)/2,az+uz*(a+b)/2))continue;const la=k===0?L[i-1]:sl,lb=k===n-1?L[i]:sl,F=(t:number,o:number,y:number):V=>{const f=(t-a)/(b-a),e0=la[0]+(lb[0]-la[0])*f,e1=la[1]+(lb[1]-la[1])*f;return [ax+ux*t+e0*o,y,az+uz*t+e1*o];};
   /** A face between two points of the cross-section, turned the way `want` says (sideways to the left, up). */
   const face=(t0:number,t1:number,p:[number,number],r:[number,number],ink:string,want:[number,number])=>{const A=F(t0,p[0],p[1]),B=F(t1,p[0],p[1]),C=F(t1,r[0],r[1]),D=F(t0,r[0],r[1]),u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],side=(nx*uz-nz*ux)*want[0]+ny*want[1];if(side>=0)q.quad(A,B,C,D,ink);else q.quad(D,C,B,A,ink);};
   const flat=(o0:number,o1:number,y:number,ink:string,t0=a,t1=b)=>face(t0,t1,[o0,y],[o1,y],ink,[0,1]);
   if(tram){// The bed of the track, its edging, and two grooved rails whose heads shine.
    flat(-1.5,1.5,.163,'#8f8b84');flat(-1.64,-1.5,.161,'#68645e');flat(1.5,1.64,.161,'#68645e');for(const e of [-1,1]){const o=(v:number)=>e*v;flat(Math.min(o(.6825),o(.7175)),Math.max(o(.6825),o(.7175)),.1735,'#24211e');flat(Math.min(o(.7175),o(.7825)),Math.max(o(.7175),o(.7825)),.1745,'#c9cdd0');flat(Math.min(o(.7825),o(.8)),Math.max(o(.7825),o(.8)),.174,'#77695e');}
    const s0=l.sum[i-1];for(let t=Math.ceil((s0+a)/6)*6-s0;t<b;t+=6)if(t>a)flat(-1.5,1.5,.1634,'#615d57',t,Math.min(b,t+.025));
    q.limb(F(a,0,WIRE_Y),F(b,0,WIRE_Y),.012,'#4a3b2e');}
   else{// A concrete box girder with parapets, sleepers and rails on its deck, and the third rail under a cover on the right.
    const yd=HIGH-.1,s0=l.sum[i-1],m=(a+b)/2,mid=F(m,0,0);
    /** A face across the line at `t`, looking forwards or back. */
    const across=(t:number,o0:number,o1:number,y0:number,y1:number,ink:string,back:boolean)=>{const A=F(t,o0,y0),B=F(t,o1,y0),C=F(t,o1,y1),D=F(t,o0,y1);if(back)q.quad(B,A,D,C,ink);else q.quad(A,B,C,D,ink);};
    flat(-2.05,2.05,yd,'#8e8b84');face(a,b,[-1.1,yd-1.9],[1.1,yd-1.9],'#a8a49c',[0,-1]);
    for(const e of [-1,1]){face(a,b,[e*2.05,yd],[e*2.05,yd+1.05],'#c9c5bd',[-e,0]);flat(e*2.05,e*2.35,yd+1.05,'#dedad2');face(a,b,[e*2.35,yd-.5],[e*2.35,yd+1.05],'#d3cfc7',[e,0]);face(a,b,[e*1.6,yd-.5],[e*2.35,yd-.5],'#b5b1a9',[0,-1]);face(a,b,[e*1.6,yd-.5],[e*1.1,yd-1.9],'#c4c0b8',[e,-.4]);
     // A rail: head, web and foot.
     flat(e*.7175,e*.7825,yd+.3,'#cfd3d6');face(a,b,[e*.7175,yd+.255],[e*.7175,yd+.3],'#7a6a5d',[-e,0]);face(a,b,[e*.7825,yd+.255],[e*.7825,yd+.3],'#7a6a5d',[e,0]);face(a,b,[e*.742,yd+.17],[e*.742,yd+.255],'#6a5a4e',[-e,0]);face(a,b,[e*.758,yd+.17],[e*.758,yd+.255],'#6a5a4e',[e,0]);flat(e*.68,e*.82,yd+.17,'#5f5045');}
    flat(-1.58,-1.32,yd+.37,'#d8cfa3');face(a,b,[-1.58,yd+.3],[-1.58,yd+.37],'#cfc59a',[-1,0]);flat(-1.49,-1.41,yd+.28,'#8a8f93');flat(1.72,2.02,yd+.18,'#9a978f');face(a,b,[1.72,yd],[1.72,yd+.18],'#8f8c85',[-1,0]);
    for(let t=Math.ceil((s0+a)/.65)*.65-s0;t<b;t+=.65){const t0=t-.12,t1=t+.12;if(t0<a||t1>b)continue;flat(-1.25,1.25,yd+.15,'#9d9a93',t0,t1);across(t1,-1.25,1.25,yd,yd+.15,'#8c8982',false);across(t0,-1.25,1.25,yd,yd+.15,'#8c8982',true);if(Math.round((s0+t)/.65)%5===0){const p=F(t,-1.45,0);q.box(p[0],yd,p[2],.1,.28,.1,'#6d5a45');}}
    // Portal frames over the street carry the girder: a leg on each pavement, a beam across. Stations bring their own.
    const L=l.long,sm=s0+m,station=l.stops.some(st=>{const d=((sm-st.s)%L+L)%L;return d>L-60||d<7;});
    if(b-a>8&&!station&&nearestStreet(mid[0],mid[2]).d<3){const t0=m-.65,t1=m+.65,lo=yd-3.05,hi=yd-2.0;face(t0,t1,[-7.8,lo],[7.8,lo],'#b9b5ad',[0,-1]);face(t0,t1,[-7.8,hi],[7.8,hi],'#c9c5bd',[0,1]);across(t1,-7.8,7.8,lo,hi,'#c4c0b8',false);across(t0,-7.8,7.8,lo,hi,'#c4c0b8',true);for(const e of [-1,1])face(t0,t1,[e*7.8,lo],[e*7.8,hi],'#bdb9b1',[e,0]);
     for(const e of [-1,1]){const o=e*(WALK-.65),p=F(m,o,0);posts.push([p[0],p[2],.5]);face(m-.375,m+.375,[o-.375,.1],[o-.375,lo],'#c2beb6',[-1,0]);face(m-.375,m+.375,[o+.375,.1],[o+.375,lo],'#c2beb6',[1,0]);across(m+.375,o-.375,o+.375,.1,lo,'#cdc9c1',false);across(m-.375,o-.375,o+.375,.1,lo,'#cdc9c1',true);q.box(p[0],.1,p[2],1.1,.25,1.1,'#a9a59d');for(const v of [-.8,.8]){const c=F(m,v,0);q.box(c[0],hi,c[2],.5,.1,.5,'#2a2c2e');}}}}}
  // Poles on both pavements hold the wire up on span wires, along the straight stretches.
  if(tram&&d>22){const m=Math.max(1,Math.ceil((d-14)/30)),gap=(d-14)/m;for(let j=0;j<=m;j++){const t=7+j*gap,x=ax+ux*t,z=az+uz*t;if(!mine(x,z))continue;if(l.stops.some(s=>Math.hypot(s.at[0]+Math.cos(s.dir)*6.4-x,s.at[1]-Math.sin(s.dir)*6.4-z)<9))continue;const at=(o:number,y:number):V=>[x+sl[0]*o,y,z+sl[1]*o],o=ROAD+.55;
    for(const e of [-1,1]){const [px,,pz]=at(e*o,0);posts.push([px,pz,.18]);q.box(px,.1,pz,.42,.22,.42,'#77756f').cyl(px,.32,pz,.115,.1,.25,'#3b4a49',10).limb(at(e*o,.55),at(e*o,7.05),.1,'#3b4a49',.072).ball(px,7.08,pz,.085,.06,.085,'#3b4a49',8).limb(at(e*o*.985,6.72),at(0,6.36),.009,'#2b2b2b');q.limb(at(e*(o-.1),6.62),at(e*(o-.1),6.82),.025,'#2b2b2b');}
    q.limb(at(0,6.36),at(0,WIRE_Y+.05),.008,'#2b2b2b').limb(at(0,6.1),at(0,6.26),.032,'#7a3b22').box(x,WIRE_Y-.01,z,.05,.07,.05,'#2b2b2b');}}}}
