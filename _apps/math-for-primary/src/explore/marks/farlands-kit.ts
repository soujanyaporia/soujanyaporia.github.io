import * as T from 'three';
import type {V3} from '../mason';
import {polish,shining} from '../stuff';
import {bush} from '../trees';
import {crafted,dyed,tinted} from './homes-parts';
import {courses,dice,many,Mason,put} from './country-kit';

/** What the farm, the English country and the volcano places share: gates, puddles, crates, lanterns, benches, apple trees, flowers. */
export type Tree={bark:Mason;leaves:T.Matrix4[];fruit:T.Matrix4[];ink:T.Color[]};
const TAU=Math.PI*2;
/** A point on a line that is turned about the upright: `u` along it, `o` out to its left. */
export const along=(x:number,z:number,turn:number)=>(u:number,y:number,o=0):V3=>[x+Math.cos(turn)*u+Math.sin(turn)*o,y,z-Math.sin(turn)*u+Math.cos(turn)*o];

/** Rain water lying in hollows of a track: still and dark, mirrors the sky; wet mud round it. Each is x, z, radius, and how long it is along `turn`. */
export function puddles(l:[x:number,z:number,r:number,long?:number,turn?:number][],seed=3){const water=new Mason(),mud=new Mason(),r=dice(seed),N=36;
 for(const [x,z,R,long=1,turn=0] of l){const f1=r()*6,f2=r()*6,f3=r()*6,w=Array.from({length:N+1},(_,j)=>{const a=j/N*TAU;return .9+.18*Math.sin(2*a+f1)+.1*Math.sin(3*a+f2)+.05*Math.sin(5*a+f3);}),edge=(j:number,k:number):[number,number]=>{const a=j/N*TAU,q=R*k*(w[j%N]*.7+.3*w[(j+1)%N]),u=Math.sin(a)*q*long,o=Math.cos(a)*q;return [x+Math.cos(turn)*u+Math.sin(turn)*o,z-Math.sin(turn)*u+Math.cos(turn)*o];};
  water.sheet(1,N,(i,j)=>{const [a,b]=i?edge(j,1):[x,z];return [a,.105,b];},(i,j)=>{const [a,b]=i?edge(j,1):[x,z];return [a,b];});
  mud.sheet(2,N,(i,j)=>{const [a,b]=edge(j,1+i*.22);return [a,.098+.004*(2-i),b];},(i,j)=>{const [a,b]=edge(j,1+i*.22);return [a,b];});}
 const g=new T.Group(),wet=polish(new T.MeshStandardMaterial({color:'#57524a',roughness:.06,metalness:.55,envMapIntensity:1.2}));g.add(water.mesh(wet,false),mud.mesh(crafted('wetmud','float n=fb3(vOwn*3.),m=fb3(vOwn*17.);c=mix(vec3(.13,.095,.065),vec3(.24,.18,.12),n)*(.85+.3*m);ro=.62+.25*m;bump=m*.004;',{rough:.7}),false));return g;}

/** A field gate of five bars with its brace, between a hanging post and a closing post. It is hung at x,z and closes along `turn`; `open` swings it. */
export function fieldGate(m:Mason,iron:Mason,x:number,z:number,turn:number,open=0,w=3.3){const shut=along(x,z,turn),p=along(x,z,turn+open);
 for(const [u,h] of [[-.14,1.55],[w+.16,1.4]] as const){const c=shut(u,h/2-.25);m.box(c[0],c[1],c[2],.22,h+.5,.22,turn);const t=shut(u,h);m.box(t[0],t[1]+.03,t[2],.25,.06,.25,turn);}
 const rails=[.16,.37,.58,.82,1.1];for(const [i,y] of rails.entries()){const c=p(w/2,y);m.box(c[0],c[1],c[2],w-.06,i===4?.11:.085,i===4?.08:.045,turn+open);}
 for(const [u,t] of [[.06,.13],[w-.05,.09]] as const){const c=p(u,.62);m.box(c[0],c[1],c[2],t,1.12,.08,turn+open);}
 /* The long brace from the foot of the hanging stile to the top rail, and its short partner. */for(const [a,b] of [[[.12,.18],[w*.62,1.06]],[[w*.62,1.06],[w*.62+.5,.2]]] as const){const A=p(a[0],a[1],-.05),B=p(b[0],b[1],-.05);m.rod(A,B,.04,4);}
 for(const y of [.25,1.0]){const c=p(.22,y,.03);iron.box(c[0],c[1],c[2],.5,.04,.012,turn+open);const h=shut(-.02,y);iron.rod([h[0],y-.05,h[2]],[h[0],y+.07,h[2]],.022,6);}
 if(open<.05){const c=p(w-.02,1.02,.04);iron.box(c[0],c[1],c[2],.16,.05,.02,turn);}return m;}

/** An apple crate of slats, 50 by 32 cm, standing on y=0, open at the top. */
export function crate(){const m=new Mason(true),W=.5,D=.32,H=.3;for(let i=0;i<3;i++)m.box(0,.012,-D/2+.05+i*.11,W-.02,.022,.09);
 for(const e of [-1,1]){for(const y of [.05,.15,.255])m.box(0,y,e*(D/2-.008),W,.075,.016);m.box(e*(W/2-.01),H/2,0,.02,H,D-.03);m.box(e*(W/2-.012),H-.04,0,.024,.06,D-.04);for(const k of [-1,1])m.box(e*(W/2-.03),H/2,k*(D/2-.03),.04,H,.04);}
 return m.mesh(new T.MeshBasicMaterial()).geometry;}
/** Fruit or vegetables in rows: copies of `shape` laid over a box w by d at height y, each in its own colour. */
export function heap(at:T.Matrix4,w:number,d:number,y:number,r:number,tones:string[],out:{l:T.Matrix4[];c:T.Color[]},seed=5,rows=2){const q=dice(seed),n=Math.max(1,Math.floor(w/(r*2))),k=Math.max(1,Math.floor(d/(r*2))),v=new T.Vector3();for(let h=0;h<rows;h++)for(let i=0;i<n-h;i++)for(let j=0;j<k-h;j++){v.set(-w/2+r*(1+h)+i*r*2+(q()-.5)*r*.2,y+r*(.8+h*1.4),-d/2+r*(1+h)+j*r*2+(q()-.5)*r*.2).applyMatrix4(at);const s=r*(.88+q()*.2);out.l.push(put(v.x,v.y,v.z,q()*6,s,s*.92,s,q()-.5,q()-.5));out.c.push(new T.Color(tones[Math.floor(q()*tones.length)]).multiplyScalar(.85+q()*.3));}}

/** A lantern on a timber post with an iron arm: glass that glows after dark. */
export function postLamp(wood:Mason,iron:Mason,glow:Mason,x:number,z:number,turn=0,high=2.9){const p=along(x,z,turn);wood.box(x,high/2,z,.16,high,.16,turn);wood.box(x,high+.03,z,.22,.06,.22,turn);const a=p(0,high-.35,.08),b=p(0,high-.35,.62),c=p(0,high-.62,.62);iron.rod(a,b,.022,6);iron.rod(p(0,high-.62,.08),p(0,high-.36,.4),.016,5);iron.rod(b,c,.012,5);lantern(iron,glow,c[0],c[1]-.38,c[2]);return wood;}
/** A small four-sided lantern hanging with its foot at y. */
export function lantern(iron:Mason,glow:Mason,x:number,y:number,z:number){iron.rod([x,y,z],[x,y+.04,z],.12,4,.12,true);glow.rod([x,y+.04,z],[x,y+.3,z],.1,4,.115);for(let i=0;i<4;i++){const a=i/4*TAU+Math.PI/4;iron.rod([x+Math.sin(a)*.115,y+.03,z+Math.cos(a)*.115],[x+Math.sin(a)*.13,y+.31,z+Math.cos(a)*.13],.012,4);}iron.rod([x,y+.3,z],[x,y+.42,z],.16,4,.03,true);iron.rod([x,y+.42,z],[x,y+.47,z],.025,6);return glow;}
export const lampGlass=()=>shining('#ffc46e',7,.35);

/** A garden bench of oak slats on two cast feet, 1.7 m long; its front looks along +z when `turn` is 0. */
export function bench(wood:Mason,iron:Mason,x:number,z:number,turn=0,long=1.7,y=0){const q=along(x,z,turn),p=(u:number,h:number,o=0)=>q(u,h+y,o);for(let i=0;i<4;i++){const c=p(0,.44,-.18+i*.12);wood.box(c[0],c[1],c[2],long,.035,.1,turn);}for(let i=0;i<3;i++){const c=p(0,.6+i*.12,-.3-i*.02);wood.box(c[0],c[1],c[2],long,.09,.025,turn);}
 for(const e of [-1,1]){const u=e*(long/2-.16);iron.rod(p(u,0,.18),p(u,.43,.12),.025,6);iron.rod(p(u,0,-.24),p(u,.43,-.2),.025,6);iron.rod(p(u,.43,-.24),p(u,.95,-.34),.022,6);iron.rod(p(u,.43,.2),p(u,.43,-.24),.02,6);iron.rod(p(u,.62,.17),p(u,.62,-.08),.018,6);iron.rod(p(u,.43,.17),p(u,.62,.17),.018,6);}return wood;}

/** An old apple tree: a short trunk, limbs that open like a bowl, leaves in clumps, ripe apples on the outside of the crown. */
export function appleTree(t:Tree,x:number,z:number,seed:number,k=1,ripe=10){const r=dice(seed),lx=(r()-.5)*.22,lz=(r()-.5)*.22,h=(1.05+r()*.35)*k,F:V3=[x+lx,h,z+lz];
 t.bark.rod([x,-.05,z],[x,.32,z],.25*k,10,.15*k);t.bark.rod([x,.3,z],[x+lx*.5,h*.6,z+lz*.5],.15*k,10,.13*k);t.bark.rod([x+lx*.5,h*.6,z+lz*.5],F,.13*k,10,.115*k);
 const clump=(c:V3,s:number)=>{t.leaves.push(put(c[0],c[1]-.5*s,c[2],r()*6,s,s*.82,s));for(let i=0;i<ripe;i++){const a=r()*TAU,y=-.85+r()*1.05,q=Math.sqrt(1-y*y),R=.92+r()*.1;const v=r()*.006+.038;t.fruit.push(put(c[0]+Math.cos(a)*q*s*1.05*R,c[1]+.1*s+y*s*.55*R,c[2]+Math.sin(a)*q*s*1.05*R,a,v*1.05,v*.95,v*1.05));t.ink.push(new T.Color(['#a8231b','#c0331f','#8c1e17','#c9592a','#b8862e'][Math.floor(r()**1.4*5)]));}};
 const n=4+Math.floor(r()*2);for(let i=0;i<n;i++){const a=i/n*TAU+r()*.6,L=(1.5+r()*.5)*k,d=[Math.cos(a),Math.sin(a)],M:V3=[F[0]+d[0]*L*.5,F[1]+L*.32,F[2]+d[1]*L*.5],E:V3=[M[0]+d[0]*L*.42,M[1]+L*.42,M[2]+d[1]*L*.42];
  t.bark.rod(F,M,.085*k,7,.06*k);t.bark.rod(M,E,.06*k,6,.025*k);clump(E,(.78+r()*.22)*k);
  for(const e of [-1,1]){const b=a+e*(.7+r()*.4),S:V3=[M[0]+Math.cos(b)*L*.45,M[1]+L*(.05+r()*.25),M[2]+Math.sin(b)*L*.45];t.bark.rod(M,S,.04*k,5,.015*k);if(r()<.7)clump(S,(.6+r()*.2)*k);}}
 const top:V3=[F[0],F[1]+1.55*k,F[2]];t.bark.rod(F,top,.07*k,6,.02*k);clump(top,.85*k);
 /* Windfalls in the grass. */for(let i=0;i<3;i++){const a=r()*TAU,q=.6+r()*1.4;t.fruit.push(put(x+Math.cos(a)*q*k,.125,z+Math.sin(a)*q*k,a,.04,.036,.04));t.ink.push(new T.Color('#7a2a17'));}}
/** The leaves and the apples of a set of trees as two meshes. */
export function crowns(t:Tree,leaf:T.Material,fine=1){const fruit=many(new T.SphereGeometry(1,5,4),new T.MeshStandardMaterial({color:'#ffffff',roughness:.42,envMapIntensity:1}),t.fruit,false,t.ink);return [many(bush().leaves[fine],leaf,t.leaves,true),fruit];}

/** Small flowers in the grass: a stem, petals round a heart. White petals take the colour of the copy. */
export function blooms(l:[x:number,z:number,color:string,size?:number,y?:number][],seed=9){const r=dice(seed),petal=new T.CircleGeometry(.5,6).rotateX(-Math.PI/2).translate(0,.24,0),heart=new T.CircleGeometry(.16,5).rotateX(-Math.PI/2).translate(0,.245,0),stem=new T.PlaneGeometry(.06,.24).translate(0,.12,0),g=tinted([[petal,'#ffffff'],[heart,'#e9b521'],[stem,'#4d6b25']]),m=dyed(new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide}));
 const o=many(g,m,l.map(([x,z,,s=1,y=.06])=>put(x,y,z,r()*6,.09*s,(.7+r()*.6)*s,.09*s,(r()-.5)*.3,(r()-.5)*.3)),false);l.forEach((q,i)=>o.setColorAt(i,new T.Color(q[2])));return o;}
/** Scatter: `n` points in a ring between r0 and r1 that `keep` lets through. */
export function scatter(n:number,r0:number,r1:number,keep:(x:number,z:number)=>boolean,seed=1){const r=dice(seed),l:[number,number][]=[];for(let i=0;i<n*4&&l.length<n;i++){const a=r()*TAU,q=Math.sqrt(r0*r0+(r1*r1-r0*r0)*r()),x=Math.sin(a)*q,z=Math.cos(a)*q;if(keep(x,z))l.push([x,z]);}return l;}

/** A square timber or bar from a to b: `w` across, `h` upright (or along `up`). */
export function bar(m:Mason,a:V3,b:V3,w:number,h:number){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),s=new T.Vector3().crossVectors(d,new T.Vector3(0,1,0));if(s.lengthSq()<1e-6)s.set(1,0,0);s.normalize();const u=new T.Vector3().crossVectors(s,d),P=(p:V3,i:number,j:number):V3=>[p[0]+s.x*i*w/2+u.x*j*h/2,p[1]+s.y*i*w/2+u.y*j*h/2,p[2]+s.z*i*w/2+u.z*j*h/2];
 m.quad(P(a,1,1),P(b,1,1),P(b,-1,1),P(a,-1,1));m.quad(P(a,-1,-1),P(b,-1,-1),P(b,1,-1),P(a,1,-1));m.quad(P(a,1,-1),P(b,1,-1),P(b,1,1),P(a,1,1));m.quad(P(a,-1,1),P(b,-1,1),P(b,-1,-1),P(a,-1,-1));m.quad(P(b,1,-1),P(b,-1,-1),P(b,-1,1),P(b,1,1));m.quad(P(a,-1,-1),P(a,1,-1),P(a,1,1),P(a,-1,1));return m;}
/** An opening in a wall of a hut: which wall (0 front, 1 back, 2 right, 3 left), across from u0 to u1, up from y0 to y1. */
export type Gap={side:0|1|2|3;u0:number;u1:number;y0:number;y1:number;door?:boolean};
export type HutKit={frame:Mason;board:Mason;roof:Mason;pane:Mason;trim:Mason;iron:Mason};
/**
 * A timber hut of weatherboards on a sole plate, its ridge along its width: corner posts, windows of four panes, ledged doors,
 * a roof of tiles in courses with barge boards and a ridge. With `open` its front is posts and a beam. Gives back its own frame.
 */
export function hut(k:HutKit,o:{x:number;z:number;turn?:number;w:number;d:number;eave:number;rise:number;open?:boolean;gaps?:Gap[];over?:number;foot?:number;tile?:[number,number]}){const T0=o.turn??0,c=Math.cos(T0),s=Math.sin(T0),L=(x:number,y:number,z:number):V3=>[o.x+c*x+s*z,y,o.z-s*x+c*z],W=o.w/2,D=o.d/2,y0=o.foot??.14,ov=o.over??.4;
 const side=[(u:number,y:number,q=0)=>L(u,y,D+q),(u:number,y:number,q=0)=>L(-u,y,-D-q),(u:number,y:number,q=0)=>L(W+q,y,-u),(u:number,y:number,q=0)=>L(-W-q,y,u)],half=[W,W,D,D],turn=[T0,T0+Math.PI,T0+Math.PI/2,T0-Math.PI/2],high=(i:number,u:number)=>i<2?o.eave:o.eave+o.rise*(1-Math.abs(u)/D);
 for(let i=0;i<4;i++){const f=side[i],h=half[i],gs=(o.gaps??[]).filter(q=>q.side===i),open=i===0&&o.open;const us=[...new Set([-h,h,...(i>1?[0]:[]),...gs.flatMap(q=>[q.u0,q.u1])])].sort((a,b)=>a-b),ys=[...new Set([y0,o.eave,...gs.flatMap(q=>[q.y0,q.y1])])].sort((a,b)=>a-b);
  for(let a=0;a<us.length-1;a++){const u0=us[a],u1=us[a+1],um=(u0+u1)/2;if(!open)for(let b=0;b<ys.length-1;b++){const v0=ys[b],v1=ys[b+1];if(gs.some(q=>um>q.u0&&um<q.u1&&(v0+v1)/2>q.y0&&(v0+v1)/2<q.y1))continue;for(const e of [0,1])k.board.sheet(1,1,(p,j)=>f(p?u1:u0,j?v1:v0,e?-.045:0),(p,j)=>[p?u1:u0,j?v1:v0],!!e);}
   if(i>1)for(const e of [0,1])k.board.sheet(1,1,(p,j)=>{const u=p?u1:u0;return f(u,j?high(i,u):o.eave,e?-.045:0);},(p,j)=>{const u=p?u1:u0;return [u,j?high(i,u):o.eave];},!!e);}
  /* The sole plate, and the trims, panes and doors of the openings. */if(!open){const m=f(0,y0-.06,.03);k.frame.box(m[0],m[1],m[2],h*2+.1,.14,.1,turn[i]);}
  for(const q of gs){const um=(q.u0+q.u1)/2,ym=(q.y0+q.y1)/2,bx=(u:number,y:number,w:number,hh:number,d=.05,o2=.025,m=k.trim)=>{const p=f(u,y,o2);m.box(p[0],p[1],p[2],w,hh,d,turn[i]);};
   for(const e of [-1,1])bx(e<0?q.u0-.05:q.u1+.05,ym,.1,q.y1-q.y0+.2,.05);bx(um,q.y1+.06,q.u1-q.u0+.3,.12,.07,.03);for(const [a,b] of [[q.u0,q.u1]])for(const e of [0,1]){const A=f(e?b:a,q.y0,0),B=f(e?b:a,q.y1,0),C=f(e?b:a,q.y1,-.045),Dd=f(e?b:a,q.y0,-.045);e?k.trim.quad(A,B,C,Dd):k.trim.quad(Dd,C,B,A);}
   const A=f(q.u0,q.y1,0),B=f(q.u1,q.y1,0),C=f(q.u1,q.y1,-.045),E=f(q.u0,q.y1,-.045);k.trim.quad(B,A,E,C);
   if(q.door){const n=Math.round((q.u1-q.u0)/.15),w=(q.u1-q.u0)/n;for(let j=0;j<n;j++)bx(q.u0+w*(j+.5),ym,w-.006,q.y1-q.y0-.02,.035,-.03,k.frame);for(const y of [q.y0+.25,ym,q.y1-.25])bx(um,y,q.u1-q.u0-.1,.12,.03,-.06,k.frame);const p=f(q.u1-.12,ym,.0);k.iron.rod(p,f(q.u1-.12,ym,.06),.012,6);k.iron.rod(f(q.u1-.12,ym+.05,.06),f(q.u1-.12,ym-.12,.06),.015,6);}
   else{const p0=f(q.u0,q.y0,-.03),p1=f(q.u1,q.y0,-.03),p2=f(q.u1,q.y1,-.03),p3=f(q.u0,q.y1,-.03);k.pane.quad(p0,p1,p2,p3,[q.u0,q.y0,q.u1,q.y1]);bx(um,ym,.04,q.y1-q.y0,.03,-.02);bx(um,ym,q.u1-q.u0,.04,.03,-.02);bx(um,q.y0-.05,q.u1-q.u0+.2,.06,.14,.06);}}}
 /* Corner posts, and for an open front, posts and a beam. */for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const p=L(a*(W+.02),(y0+o.eave)/2,b*(D+.02));k.trim.box(p[0],p[1],p[2],.13,o.eave-y0,.13,T0);}
 if(o.open){const n=Math.max(1,Math.round(o.w/3));for(let i=1;i<n;i++){const p=L(-W+o.w*i/n,(y0+o.eave)/2,D);k.frame.box(p[0],p[1],p[2],.16,o.eave-y0,.16,T0);}const p=L(0,o.eave-.11,D);k.frame.box(p[0],p[1],p[2],o.w+.1,.22,.16,T0);}
 /* The roof: tiles in courses, its underside, barge boards and a ridge of round tiles. */const sl=o.rise/D,ye=o.eave-ov*sl+.06,yt=o.eave+o.rise+.06,G=W+.3,[row,lift]=o.tile??[.24,.035];
 courses(k.roof,L(-G,ye,D+ov),L(G,ye,D+ov),L(G,yt,0),L(-G,yt,0),row,lift);courses(k.roof,L(G,ye,-D-ov),L(-G,ye,-D-ov),L(-G,yt,0),L(G,yt,0),row,lift);
 for(const e of [1,-1]){k.frame.quad(L(e*G,ye-.04,e*(D+ov)),L(-e*G,ye-.04,e*(D+ov)),L(-e*G,yt-.04,0),L(e*G,yt-.04,0));bar(k.trim,L(-G,ye-.06,e*(D+ov)),L(G,ye-.06,e*(D+ov)),.04,.18);for(const g of [1,-1])bar(k.trim,L(g*(G+.02),ye-.05,e*(D+ov+.02)),L(g*(G+.02),yt+.02,0),.04,.24);}
 k.roof.rod(L(-G-.05,yt+.02,0),L(G+.05,yt+.02,0),.11,10,.11,true);k.roof.rod(L(G+.05,yt+.02,0),L(-G-.05,yt+.02,0),.11,10,.11,true);return L;}
/** A sunflower about `H` m tall as one shape with its colours: a hairy stem, broad leaves that hang, a head 30 cm across bent towards +z and down. */
export function sunflower(H=2.1){const parts:[T.BufferGeometry,string][]=[],m=()=>new Mason(),geo=(q:Mason)=>q.mesh(new T.MeshBasicMaterial()).geometry,b=.5,n=new T.Vector3(0,-Math.sin(b),Math.cos(b)),v=new T.Vector3(0,Math.cos(b),Math.sin(b)),C=new T.Vector3(0,H,.14),P=(x:number,y:number,d:number):V3=>{const p=C.clone().addScaledVector(v,y).addScaledVector(n,d);p.x+=x;return [p.x,p.y,p.z];},ring=(r:number,a:number,d=0)=>P(Math.cos(a)*r,Math.sin(a)*r,d);
 const stem=m();stem.rod([0,0,0],[0,H-.3,.0],.022,5,.017);stem.rod([0,H-.3,0],P(0,0,-.07),.017,5,.02);
 for(let i=0;i<4;i++){const y=H*(.18+i*.16),a=i*2.4+.6,c=Math.cos(a),s=Math.sin(a),L=.48-i*.05,at=(k:number,w:number):V3=>{const d=k*k*.55+Math.abs(w)*.25;return [c*(k+.05)-s*w,y+k*.32-d*(.5+L),s*(k+.05)+c*w];},q=(k:number,w:number)=>at(k*L,w*L);stem.rod([0,y-.02,0],at(.05,0),.01,4,.008);
  for(const e of [-1,1]){const A=q(.1,0),B=q(.32,.44*e),C=q(.68,.38*e),M=q(.72,0),Tp=q(1.05,0);e<0?stem.quad(A,B,C,M):stem.quad(A,M,C,B);e<0?stem.quad(M,C,Tp,Tp):stem.quad(M,Tp,C,C);}}
 const disc=m(),N=10;for(let i=0;i<N;i++){const a=i/N*TAU,c=i/N*TAU+TAU/N;disc.quad(P(0,0,.04),ring(.13,a,.006),ring(.13,c,.006),ring(.13,c,.006),[0,a,1,c]);}
 const back=m();for(let i=0;i<6;i++){const a=i/6*TAU,c=a+TAU/6;back.quad(ring(.15,c,0),ring(.15,a,0),ring(.05,a,-.07),ring(.05,c,-.07));}
 const petals=m(),K=19;for(let i=0;i<K;i++){const a=i/K*TAU,w=TAU/K*.62,l=.085+(i*7%3)*.014,b=(i%2)*.012;petals.quad(ring(.118,a-w*.7,.008),ring(.118,a+w*.7,.008),ring(.13+l,a+w*.55+b,.035+(i%3)*.012),ring(.13+l,a-w*.55+b,.035+(i%3)*.012),[0,0,1,1]);}
 parts.push([geo(stem),'#3d5a1c'],[geo(back),'#5b7428'],[geo(disc),'#3f2a14'],[geo(petals),'#f0b51b']);return tinted(parts);}
/** Smooth noise, 0 to 1, from three numbers. */
export function soft(x:number,y:number,z:number){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=(t:number)=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k),h=(a:number,b:number,c:number)=>{let q=Math.imul(i+a,374761393)+Math.imul(j+b,668265263)+Math.imul(k+c,1274126177)|0;q=Math.imul(q^q>>>13,1274126177);return((q^q>>>16)>>>0)/4294967296;},l=(a:number,b:number,t:number)=>a+(b-a)*t;return l(l(l(h(0,0,0),h(1,0,0),u),l(h(0,1,0),h(1,1,0),u),v),l(l(h(0,0,1),h(1,0,1),u),l(h(0,1,1),h(1,1,1),u),v),w);}
/** A clipped hedge from a to b (on the ground), `wide` thick and `high` tall, with rounded ends and top; its skin swells and dips like leaves do. */
export function hedgeRun(m:Mason,a:[number,number],b:[number,number],wide=.85,high=2.2,step=.32){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-d[1],d[0]],h=wide/2,rr=Math.min(.28,wide*.38,high*.4),loop:{c:[number,number];o:[number,number]}[]=[],arc=(c:[number,number],f0:number,f1:number,k:number)=>{for(let i=1;i<=k;i++){const f=f0+(f1-f0)*i/k;loop.push({c,o:[n[0]*Math.cos(f)+d[0]*Math.sin(f),n[1]*Math.cos(f)+d[1]*Math.sin(f)]});}},line=(p:[number,number],q:[number,number],o:[number,number])=>{const k=Math.max(1,Math.round(L/step));for(let i=1;i<=k;i++)loop.push({c:[p[0]+(q[0]-p[0])*i/k,p[1]+(q[1]-p[1])*i/k],o});};
 loop.push({c:a,o:[n[0],n[1]]});line(a,b,[n[0],n[1]]);arc(b,0,Math.PI,7);line(b,a,[-n[0],-n[1]]);arc(a,Math.PI,Math.PI*2,7);
 const rows:[number,number,number][]=[];for(let j=0;j<=7;j++)rows.push([h,(high-rr)*j/7,0]);for(let j=1;j<=4;j++){const t=j/4*Math.PI/2;rows.push([h-rr+rr*Math.cos(t),high-rr+rr*Math.sin(t),t]);}for(let j=1;j<=2;j++)rows.push([(h-rr)*(1-j/2),high,Math.PI/2]);
 m.sheet(loop.length-1,rows.length-1,(i,j)=>{const {c,o}=loop[i],[q,y,t]=rows[j],x=c[0]+o[0]*q,z=c[1]+o[1]*q,e=(soft(x*1.7,y*1.7,z*1.7)-.5)*.16+(soft(x*5.3,y*5.3,z*5.3)-.5)*.07,k=Math.min(1,y/.25),dx=o[0]*Math.cos(t)*e*k,dz=o[1]*Math.cos(t)*e*k;return [x+dx,y+Math.sin(t)*e,z+dz];},(i,j)=>{const {c,o}=loop[i],[q,y]=rows[j];return [c[0]+o[0]*q+c[1]*.3,y];});return m;}
/** Clipped yew or beech: small leaves in clumps, deep shade between them, fresh green on the outside. */
export const clipped=(color='#3d5a26')=>crafted(`clipped${color}`,`float a=fb3(vOwn*2.3),b=fb3(vOwn*9.),l=fb3(vOwn*31.),k=smoothstep(.3,.75,b*.6+l*.5);c=${(()=>{const q=new T.Color(color);return `vec3(${q.r.toFixed(3)},${q.g.toFixed(3)},${q.b.toFixed(3)})`;})()}*(.55+.65*a)*mix(.45,1.15,k);c=mix(c,c*vec3(1.15,1.2,.8),smoothstep(.7,.9,l)*.5);ro=.82-.2*l;bump=(b*.03+l*.018);`,{rough:.85});
/** A place on a wall: `u` along it to the right, `y` up, `o` outwards. */
export type Face=(u:number,y:number,o?:number)=>V3;
/** A wall of boards seen from both sides, with openings [u0,u1,y0,y1] and their reveals; `top` lets it rise to a curve over y1 (give `cols` to follow it). */
export function panel(m:Mason,f:Face,u0:number,u1:number,y0:number,y1:number,holes:[number,number,number,number][]=[],top?:(u:number)=>number,cols:number[]=[],thick=.045){const us=[...new Set([u0,u1,...cols,...holes.flatMap(h=>[h[0],h[1]])])].filter(u=>u>=u0&&u<=u1).sort((a,b)=>a-b),ys=[...new Set([y0,y1,...holes.flatMap(h=>[h[2],h[3]])])].filter(y=>y>=y0&&y<=y1).sort((a,b)=>a-b);
 for(let a=0;a<us.length-1;a++){const ua=us[a],ub=us[a+1],um=(ua+ub)/2;for(let b=0;b<ys.length-1;b++){const va=ys[b],vb=ys[b+1];if(holes.some(h=>um>h[0]&&um<h[1]&&(va+vb)/2>h[2]&&(va+vb)/2<h[3]))continue;for(const e of [0,1])m.sheet(1,1,(p,j)=>f(p?ub:ua,j?vb:va,e?-thick:0),(p,j)=>[p?ub:ua,j?vb:va],!!e);}
  if(top)for(const e of [0,1])m.sheet(1,1,(p,j)=>{const u=p?ub:ua;return f(u,j?top(u):y1,e?-thick:0);},(p,j)=>{const u=p?ub:ua;return [u,j?top(u):y1];},!!e);}
 for(const [a,b,c,d] of holes){m.quad(f(a,c,-thick),f(a,d,-thick),f(a,d),f(a,c));m.quad(f(b,c),f(b,d),f(b,d,-thick),f(b,c,-thick));m.quad(f(a,d),f(a,d,-thick),f(b,d,-thick),f(b,d));m.quad(f(a,c,-thick),f(a,c),f(b,c),f(b,c,-thick));}return m;}
/** A window of `cols` by `rows` panes in a painted frame with a sill, set in an opening of a wall that faces along `turn`. */
export function casement(trim:Mason,pane:Mason,f:Face,turn:number,u0:number,u1:number,y0:number,y1:number,cols=2,rows=2){const w=u1-u0,h=y1-y0,um=(u0+u1)/2,ym=(y0+y1)/2,bx=(u:number,y:number,a:number,b:number,d:number,o:number)=>{const p=f(u,y,o);trim.box(p[0],p[1],p[2],a,b,d,turn);};
 pane.quad(f(u0,y0,-.03),f(u1,y0,-.03),f(u1,y1,-.03),f(u0,y1,-.03),[u0,y0,u1,y1]);for(const e of [-1,1]){bx(e<0?u0-.04:u1+.04,ym,.08,h+.16,.05,.01);bx(um,e<0?y0-.04:y1+.04,w+.16,.08,.05,.01);bx(e<0?u0+.02:u1-.02,ym,.04,h,.04,-.02);bx(um,e<0?y0+.02:y1-.02,w,.04,.04,-.02);}
 for(let i=1;i<cols;i++)bx(u0+w*i/cols,ym,.025,h,.03,-.022);for(let i=1;i<rows;i++)bx(um,y0+h*i/rows,w,.025,.03,-.022);bx(um,y0-.09,w+.22,.05,.12,.05);return trim;}
/** A white picket fence through some points: posts, two rails, and pales with pointed tops, `high` tall. */
export function pickets(m:Mason,p:[number,number][],high=.95,gap=.12){for(let i=0;i<p.length-1;i++){const [a,b]=p[i],[c,d]=p[i+1],L=Math.hypot(c-a,d-b),t=Math.atan2(-(d-b),c-a),nx=Math.sin(t)*.045,nz=Math.cos(t)*.045,k=Math.max(1,Math.round(L/gap));m.box(a,high/2+.02,b,.09,high+.08,.09,t);if(i===p.length-2)m.box(c,high/2+.02,d,.09,high+.08,.09,t);
 for(const y of [.25,high-.22])m.box((a+c)/2-nx,y,(b+d)/2-nz,L,.07,.025,t);for(let e=0;e<k;e++){const q=(e+.5)/k,x=a+(c-a)*q+nx*.2,z=b+(d-b)*q+nz*.2,h=high-.06;m.box(x,h/2+.04,z,.07,h,.018,t);const c0=Math.cos(t),s0=Math.sin(t),P=(u:number,y:number,o:number):V3=>[x+c0*u+s0*o,y,z-s0*u+c0*o];for(const s of [1,-1]){const o=s*.009;s>0?m.quad(P(-.035,h+.04,o),P(.035,h+.04,o),P(0,h+.1,o),P(0,h+.1,o)):m.quad(P(.035,h+.04,o),P(-.035,h+.04,o),P(0,h+.1,o),P(0,h+.1,o));}m.quad(P(.035,h+.04,.009),P(.035,h+.04,-.009),P(0,h+.1,-.009),P(0,h+.1,.009));m.quad(P(-.035,h+.04,-.009),P(-.035,h+.04,.009),P(0,h+.1,.009),P(0,h+.1,-.009));}}return m;}
/** A ribbed pumpkin 1 m across on y=0 (scale it); its stalk on top. */
export function pumpkin(ribs=10,seg=40,rows=8){const P:number[]=[],I:number[]=[],U:number[]=[],at=(i:number,j:number)=>{const a=i/seg*TAU,t=j/rows*Math.PI,k=1-.11*Math.pow(Math.abs(Math.sin(a*ribs/2)),.6),s=Math.sin(t),c=Math.cos(t),dip=.16*Math.exp(-t*t*7)+.12*Math.exp(-((Math.PI-t)**2)*7);return [Math.sin(a)*s*k*.5,(.5-c*.5)*.66+(t<.5?dip:t>Math.PI-.5?-dip:0)*.5,Math.cos(a)*s*k*.5];};
 for(let i=0;i<=seg;i++)for(let j=0;j<=rows;j++){P.push(...at(i,j));U.push(i/seg,j/rows);if(i<seg&&j<rows){const a=i*(rows+1)+j,b=a+rows+1;I.push(a,b,a+1,b,b+1,a+1);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(!(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.5))n.setXYZ(i,0,P[i*3+1]>.3?1:-1,0);
 const s=new Mason();s.rod([0,.6,0],[.02,.74,.01],.045,6,.03);s.rod([.02,.74,.01],[.06,.78,.02],.03,6,.022);const st=s.mesh(new T.MeshBasicMaterial()).geometry;return {body:g,stalk:st};}
/** A broad leaf with five lobes on its stalk, like a pumpkin's or a vine's, about 40 cm across. */
export function lobed(){const m=new Mason(),N=15,r=(a:number)=>.2*(.72+.28*Math.pow(Math.abs(Math.cos(a*2.5)),.7)),C:V3=[0,.32,.03];m.rod([0,0,0],[0,.3,.02],.012,4,.009);
 for(let i=0;i<N;i++){const a=i/N*TAU-Math.PI/2,b=(i+1)/N*TAU-Math.PI/2,p=(q:number,k:number):V3=>[Math.cos(q)*r(q)*k,C[1]+.04*k-.07*k*k*k+(Math.sin(q)>0?.02:-.03)*k,C[2]+Math.sin(q)*r(q)*k];m.quad(C,p(a,1),p(b,1),p(b,1));}
 return m.mesh(new T.MeshBasicMaterial()).geometry;}
/** A gabled roof of tiles or slates in courses over a frame L (ridge along local x): underside, fascia and barge boards, a ridge. */
export function gable(k:{roof:Mason;trim:Mason;under:Mason},L:(x:number,y:number,z:number)=>V3,W:number,D:number,eave:number,rise:number,o:{over?:number;verge?:number;tile?:[number,number];ridge?:number}={}){const ov=o.over??.4,sl=rise/D,ye=eave-ov*sl+.06,yt=eave+rise+.06,G=W+(o.verge??.3),[row,lift]=o.tile??[.24,.035];
 courses(k.roof,L(-G,ye,D+ov),L(G,ye,D+ov),L(G,yt,0),L(-G,yt,0),row,lift);courses(k.roof,L(G,ye,-D-ov),L(-G,ye,-D-ov),L(-G,yt,0),L(G,yt,0),row,lift);
 for(const e of [1,-1]){k.under.quad(L(e*G,ye-.04,e*(D+ov)),L(-e*G,ye-.04,e*(D+ov)),L(-e*G,yt-.04,0),L(e*G,yt-.04,0));bar(k.trim,L(-G,ye-.06,e*(D+ov)),L(G,ye-.06,e*(D+ov)),.04,.2);for(const g of [1,-1])bar(k.trim,L(g*(G+.02),ye-.05,e*(D+ov+.02)),L(g*(G+.02),yt+.02,0),.04,.26);}
 const R=o.ridge??.11;k.roof.rod(L(-G-.05,yt+.02,0),L(G+.05,yt+.02,0),R,10,R,true);k.roof.rod(L(G+.05,yt+.02,0),L(-G-.05,yt+.02,0),R,10,R,true);}
/** A thatched roof as one piece in its own frame: thick at the eaves, rounded at the verges, a raised ridge. Place the mesh it gives. */
export function thatch(W:number,D:number,eave:number,rise:number,m:T.Material){const s=new T.Shape(),ov=.55,th=.42;s.moveTo(-(D+ov),eave-.62);s.lineTo(-(D+ov+.08),eave-.62+th);s.quadraticCurveTo(-D*.3,eave+rise*.75+th*.9,0,eave+rise+th+.12);s.quadraticCurveTo(D*.3,eave+rise*.75+th*.9,D+ov+.08,eave-.62+th);s.lineTo(D+ov,eave-.62);s.lineTo(D-.1,eave-.12);s.lineTo(0,eave+rise-.1);s.lineTo(-(D-.1),eave-.12);s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth:W*2+.5,bevelEnabled:true,bevelSize:.14,bevelThickness:.2,bevelSegments:3,curveSegments:16});geo.translate(0,0,-(W+.25));geo.rotateY(Math.PI/2);geo.computeVertexNormals();
 const r=new T.Mesh(geo,m);r.castShadow=r.receiveShadow=true;return r;}
/** Long straw laid in courses, combed down the slope, grey and mossy where it has weathered. */
export const straw=()=>crafted('thatch','float s=fb3(vec3(vOwn.x*55.,vOwn.y*2.2,vOwn.z*2.2)),t=fb3(vec3(vOwn.x*9.,vOwn.y*.9,vOwn.z*.9)),w=fb3(vOwn*1.1),f=fb3(vec3(vOwn.x*160.,vOwn.y*8.,vOwn.z*8.));c=mix(vec3(.3,.22,.12),vec3(.58,.45,.26),s*.7+f*.3)*(.78+.3*t);c=mix(c,vec3(.34,.33,.29),smoothstep(.6,.85,w)*.3);c=mix(c,vec3(.25,.3,.12),smoothstep(.7,.85,fb3(vOwn*2.7))*.5);ro=.95;bump=s*.03+f*.012;',{rough:.95,env:.5});
export type Home={wall:Mason;trim:Mason;pane:Mason;roof:Mason;under:Mason;iron:Mason;brick:Mason;door:Mason};
/**
 * A cottage of one or two floors, its ridge along its width: walls 30 cm thick with deep reveals, windows of small panes, a ledged
 * door under a little porch, chimneys of brick with pots at the gable ends, and a roof of tiles (or none, for thatch). Gives its frame.
 */
export function cottage(k:Home,o:{x:number;z:number;turn?:number;w:number;d:number;eave:number;rise:number;thatched?:boolean;door?:number;wins:[side:0|1|2|3,u:number,y:number,w:number,h:number][];stacks?:number[];porch?:boolean;tile?:[number,number]}){const T0=o.turn??0,c=Math.cos(T0),s=Math.sin(T0),L=(x:number,y:number,z:number):V3=>[o.x+c*x+s*z,y,o.z-s*x+c*z],W=o.w/2,D=o.d/2,th=.3;
 const face:Face[]=[(u,y,q=0)=>L(u,y,D+q),(u,y,q=0)=>L(-u,y,-D-q),(u,y,q=0)=>L(W+q,y,-u),(u,y,q=0)=>L(-W-q,y,u)],half=[W,W,D,D],turn=[T0,T0+Math.PI,T0+Math.PI/2,T0-Math.PI/2],du=o.door??0;
 for(let i=0;i<4;i++){const f=face[i],holes:[number,number,number,number][]=o.wins.filter(w=>w[0]===i).map(([,u,y,w,h])=>[u-w/2,u+w/2,y,y+h]);if(i===0)holes.push([du-.48,du+.48,.12,2.1]);panel(k.wall,f,-half[i],half[i],.05,o.eave,holes,i>1?u=>o.eave+o.rise*(1-Math.abs(u)/D):undefined,i>1?[0]:[],th);
  for(const [a,b,y0,y1] of holes){if(i===0&&a===du-.48)continue;const g:Face=(u,y,q=0)=>f(u,y,q-.13);casement(k.trim,k.pane,g,turn[i],a,b,y0,y1,b-a>.8?3:2,y1-y0>1?3:2);const p=f((a+b)/2,y0-.06,.05);k.brick.box(p[0],p[1],p[2],b-a+.3,.1,.22,turn[i]);}
  const p=f(0,.2,.04);k.brick.box(p[0],p[1],p[2],half[i]*2+.1,.36,.1,turn[i]);}
 /* The door of boards with its frame, step and knocker; the porch on brackets. */{const f=(u:number,y:number,q=0)=>face[0](u,y,q),bx=(m:Mason,u:number,y:number,w:number,h:number,d:number,q:number)=>{const p=f(u,y,q);m.box(p[0],p[1],p[2],w,h,d,T0);};for(let i=0;i<6;i++)bx(k.door,du-.42+.14*(i+.5),1.1,.135,1.96,.04,-.18);for(const y of [.4,1.1,1.8])bx(k.door,du,y,.84,.1,.03,-.21);for(const e of [-1,1])bx(k.trim,du+e*.47,1.1,.08,2.0,.32,-.13);bx(k.trim,du,2.09,1.02,.08,.32,-.13);bx(k.brick,du,.07,1.3,.14,.5,.2);const q=f(du+.25,1.15,-.15);k.iron.rod(q,f(du+.25,1.15,-.1),.03,8);
  if(o.porch){const y=2.5,P=(u:number,yy:number,q:number)=>f(du+u,yy,q);k.roof.quad(P(-.85,y,.95),P(0,y+.5,.95),P(0,y+.5,0),P(-.85,y,0));k.roof.quad(P(0,y+.5,.95),P(.85,y,.95),P(.85,y,0),P(0,y+.5,0));k.under.quad(P(0,y+.46,.95),P(-.85,y-.04,.95),P(-.85,y-.04,0),P(0,y+.46,0));k.under.quad(P(.85,y-.04,.95),P(0,y+.46,.95),P(0,y+.46,0),P(.85,y-.04,0));k.trim.quad(P(-.75,y,.9),P(.75,y,.9),P(0,y+.44,.9),P(0,y+.44,.9));
   for(const e of [-1,1]){bar(k.trim,P(e*.85,y-.02,.97),P(0,y+.49,.97),.05,.16);bar(k.trim,P(e*.7,y-.02,.85),P(e*.7,y-.6,.04),.07,.07);bar(k.trim,P(e*.7,y-.02,.85),P(e*.7,y-.02,.04),.07,.09);}}}
 /* Chimney stacks at the gable ends, each with a band, a cap and two pots. */for(const e of o.stacks??[]){const x=e*(W-.45),h=o.eave+o.rise*.4,t=o.eave+o.rise+.95,p=L(x,(h+t)/2,0);k.brick.box(p[0],p[1],p[2],.85,t-h,.6,T0);const q=L(x,t-.25,0);k.brick.box(q[0],q[1],q[2],.95,.08,.7,T0);const r=L(x,t+.04,0);k.brick.box(r[0],r[1],r[2],.92,.1,.68,T0);for(const f of [-.2,.2]){const b=L(x+f,t+.08,0);k.roof.rod(b,[b[0],b[1]+.42,b[2]],.11,10,.085,true);}}
 if(!o.thatched)gable({roof:k.roof,trim:k.trim,under:k.under},L,W,D,o.eave,o.rise,{tile:o.tile,over:.35,verge:.25});return L;}
/** What a sunflower is made of: seeds in crossing spirals on the disc, petals with round tips and fine veins, leaves of uneven green. */
export function petalled(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide,alphaTest:.5});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;varying vec3 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=uv;vL=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;varying vec3 vL;float hq(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}').replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 k=vColor.rgb;if(k.r<.15&&k.g<.06){float r=clamp(vQ.x,0.,1.),a=vQ.y,sp=sin(a*21.+r*44.)*sin(a*34.-r*61.);diffuseColor.rgb=mix(vec3(.16,.1,.05),vec3(.36,.24,.1),smoothstep(-.2,.6,sp))*mix(.55,1.15,smoothstep(.15,.9,r));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.42,.12),smoothstep(.8,.97,r)*.6*step(.3,sp));}
 else if(k.r>.45&&k.b<.1){vec2 q=vQ-vec2(.5,0.);float w=.5*sqrt(max(0.,1.-pow(vQ.y,2.6)))+.02;if(abs(q.x)>w)discard;diffuseColor.rgb*=.86+.2*vQ.y-.12*abs(sin(q.x*40.))+.1*(hq(floor(vL.xz*300.))-.5);}
 else diffuseColor.rgb*=.86+.14*sin(vL.y*9.+vL.x*30.)+.08*hq(floor(vL.xz*60.));}`);};m.customProgramCacheKey=()=>'petalled';return m;}
/** Flower spikes on thin stems, like lavender: x, z, colour, height in metres; they lean a little outward from their clump. */
export function spikes(l:[x:number,z:number,color:string,high?:number][],seed=4){const r=dice(seed),g=tinted([[new T.CylinderGeometry(.004,.006,1,3).translate(0,.5,0),'#6f7d55'],[new T.CylinderGeometry(.016,.022,.22,5).translate(0,.97,0),'#ffffff'],[new T.ConeGeometry(.016,.06,5).translate(0,1.11,0),'#ffffff']]),m=dyed(new T.MeshStandardMaterial({roughness:.8}));
 const o=many(g,m,l.map(([x,z,,h=.5])=>put(x,.06,z,r()*6,1.4,h,1.4,(r()-.5)*.35,(r()-.5)*.35)),false);l.forEach((q,i)=>o.setColorAt(i,new T.Color(q[2]).multiplyScalar(.85+r()*.3)));return o;}
