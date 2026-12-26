import * as T from 'three';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {laid,shining} from '../stuff';
import {coat,crafted,Mason,planks,TAU} from './homes-parts';
import {side} from './homesc-parts';
import {stairs,turned,washed} from './turned';
import {bar,beachSand,dallah,dice,fronds,many,merlon,plaster,pointed,rug,spot,windTower} from './shores-kit';

/**
 * The old fort: walls of coral stone under lime plaster around a square court, a great round tower and a square one at the front
 * corners, a smaller round tower behind, battlements of pointed merlons, wooden water spouts, a gate under a pointed arch with
 * studded doors standing open. In the court: an arcade with a wind tower, a hut of palm fronds, a well, two date palms and an old
 * sailing boat on its stands. It is a museum now: there are no guns anywhere. The front looks to +z; measures are metres.
 */
const R=17.2,H=6.2,WK=5.3,TH=.9,S=8;
export function fort():Moving{const g=new T.Group(),r=dice(3),ground=new Mason(),pave=new Mason(),wall=new Mason(),dark=new Mason(),wood=new Mason(),iron=new Mason(),frond=new Mason(),bulbs=new Mason(),hull=new Mason(),rope=new Mason(),carpet=new Mason(),brass=new Mason(),court=new Mason(),clay=new Mason();
 ground.sheet(30,120,(i,j)=>{const a=j/120*TAU,q=R*i/30;return [Math.sin(a)*q,.03,Math.cos(a)*q];},(i,j)=>[i,j]);
 // The court is paved with old stone; a path of slabs leads up to the gate.
 court.quad([-S+TH,.06,S-TH],[S-TH,.06,S-TH],[S-TH,.06,-S+TH],[-S+TH,.06,-S+TH],[-S,-S,S,S]);pave.quad([-2.4,.05,R-.4],[2.4,.05,R-.4],[2.4,.05,S],[-2.4,.05,S],[-2.4,R,2.4,S]);
 // ---- The four walls: outside face, inside face, the walk, the parapet with its merlons, loopholes and water spouts.
 const gate:[number,number,number,number]=[-1.7,1.7,0,4.5];for(const t of [0,Math.PI/2,Math.PI,-Math.PI/2]){const o=side(Math.sin(t)*S,Math.cos(t)*S,t),i=side(Math.sin(t)*(S-TH),Math.cos(t)*(S-TH),t+Math.PI),front=t===0,U=S,slits:[number,number,number,number][]=[-5,-2.6,2.6,5].map(u=>[u-.12,u+.12,3.6,4.2]);
  o.holes(wall,-U,U,0,H,front?[...slits.filter(h=>Math.abs(h[0])>2),gate]:slits,.3);if(front)o.reveal(wall,gate,TH,0,false);i.holes(wall,-U+TH,U-TH,0,WK,front?[[-1.7,1.7,0,4.5]]:[],0);for(const h of slits)if(!front||Math.abs(h[0])>2)o.pane(dark,h[0],h[1],h[2],h[3],-.3);
  if(front){/* The gate goes right through: its sides, the curved head inside and out. */pointed(wall,o.at,-1.7,1.7,3.2,1.3,4.5,TH);pointed(wall,i.at,-1.7,1.7,3.2,1.3,4.5,0);o.block(wall,-2.1,2.1,0,.25,0,.2);}
  {const a=o.at(-U+TH,WK,-.32),b=o.at(U-TH,WK,-.32),c=i.at(-U+TH,WK),d=i.at(U-TH,WK);wall.quad(a,b,c,d);}i.pane(wall,-U+.32,U-.32,WK,H,-(TH-.32));
  {const a=o.at(-U,H),b=o.at(U,H),c=o.at(U,H,-.32),d=o.at(-U,H,-.32);wall.quad(a,b,c,d);}
  for(let k=0;k<17;k++){const u=-U+.5+k*(2*U-1)/16,p=o.at(u,H,-.16);merlon(wall,p[0],p[1],p[2],.36,.62,t);}
  o.block(wall,-U,U,H-.5,H-.36,0,.07);o.block(wall,-U,U,.0,.45,0,.08);
  for(const u of [-3.6,3.6]){const p=o.at(u,WK+.12,.1),q=o.at(u,WK+.18,.85);wood.rod(p,q,.07,6);}}
 // ---- The towers: a great round one front left, a square one front right, a smaller round one behind on the left.
 const round=(x:number,z:number,rad:number,h:number)=>{turned(wall,[[rad+.18,0],[rad+.18,.5],[rad,.6],[rad*.94,h-.5],[rad*.97,h-.44],[rad*.97,h-.3],[rad*.94,h-.28],[rad*.94,h]],{x,z,sides:48});turned(wall,[[rad*.94,h],[rad*.94-.32,h],[rad*.94-.32,h-.6],[0,h-.6]],{x,z,sides:48});
  const n=Math.round(rad*TAU/.95);for(let k=0;k<n;k++){const a=k/n*TAU;merlon(wall,x+Math.sin(a)*(rad*.94-.16),h,z+Math.cos(a)*(rad*.94-.16),.36,.62,a);}
  for(const [a,y] of [[.6,3],[2.4,5.2],[-1,6.4],[3.6,h-1.6]]){if(y>h-1)continue;const p:V3=[x+Math.sin(a)*rad*.95,y,z+Math.cos(a)*rad*.95];dark.box(p[0],p[1],p[2],.26,.5,.14,a);wall.box(p[0]+Math.sin(a)*.04,p[1]-.3,p[2]+Math.cos(a)*.04,.42,.06,.18,a);}
  for(const a of [.3,1.9,3.5,5.1]){const q=rad*.94;wood.rod([x+Math.sin(a)*q,h-.7,z+Math.cos(a)*q],[x+Math.sin(a)*(q+.7),h-.62,z+Math.cos(a)*(q+.7)],.07,6);}};
 round(-S,S,3.1,10.2);round(-S,-S,2.1,8.2);
 {const x=S,z=S,w=5.2,h=10.6;for(const t of [0,Math.PI/2,Math.PI,-Math.PI/2]){const f=side(x+Math.sin(t)*w/2,z+Math.cos(t)*w/2,t),wins:[number,number,number,number][]=[[-.3,.3,6.6,7.4],[-.3,.3,8.6,9.4]];f.holes(wall,-w/2,w/2,0,h,wins,.3);for(const q of wins){f.pane(dark,q[0],q[1],q[2],q[3],-.3);f.block(wood,q[0]-.06,q[1]+.06,q[3],q[3]+.08,-.05,.08);}
   f.block(wall,-w/2,w/2,h-.6,h-.45,0,.07);for(let k=0;k<6;k++){const u=-w/2+.4+k*(w-.8)/5,p=f.at(u,h,-.16);merlon(wall,p[0],p[1],p[2],.36,.62,t);}const a=f.at(-w/2,h),b=f.at(w/2,h),c=f.at(w/2,h,-.32),d=f.at(-w/2,h,-.32);wall.quad(a,b,c,d);}
  wall.quad([x-w/2+.32,h-.5,z+w/2-.32],[x+w/2-.32,h-.5,z+w/2-.32],[x+w/2-.32,h-.5,z-w/2+.32],[x-w/2+.32,h-.5,z-w/2+.32]);}
 // ---- The gate: two doors of thick planks with rows of iron studs, standing open into the court, and a lantern either side.
 for(const e of [-1,1]){const hx=e*1.62,hz=S-TH+.05,a=1.2,c=Math.cos(a),sn=Math.sin(a),w=1.6,L=(u:number,y:number,v:number):V3=>[hx-e*u*c-v*e*sn,y,hz-u*sn+v*c];
  for(let k=0;k<8;k++){const u0=k*w/8+.004,u1=(k+1)*w/8-.004,A=L(u0,.1,0),B=L(u1,.1,0),C=L(u1,4,0),D=L(u0,4,0),A2=L(u0,.1,-.12),B2=L(u1,.1,-.12),C2=L(u1,4,-.12),D2=L(u0,4,-.12);if(e>0){wood.quad(B,A,D,C);wood.quad(A2,B2,C2,D2);}else{wood.quad(A,B,C,D);wood.quad(B2,A2,D2,C2);}}
  {const E=L(w,.1,0),F=L(w,4,0),G=L(w,4,-.12),Hh=L(w,.1,-.12);e>0?wood.quad(Hh,E,F,G):wood.quad(E,Hh,G,F);const a1=L(0,4,0),b1=L(w,4,0),c1=L(w,4,-.12),d1=L(0,4,-.12);e>0?wood.quad(a1,d1,c1,b1):wood.quad(d1,a1,b1,c1);}
  for(const y of [.6,1.6,2.6,3.6])for(let k=0;k<7;k++){const p=L(.12+k*.23,y,.02);iron.box(p[0],p[1],p[2],.05,.05,.03,-e*a);}for(const y of [.4,3.7]){const p=L(w/2,y,.015);iron.box(p[0],p[1],p[2],w-.1,.06,.02,-e*a);}}
 for(const e of [-1,1]){const x=e*2.5,z=S+.25;iron.rod([x,3.6,S+.02],[x,3.7,z+.15],.02,6);turned(brass,[[0,3.1],[.12,3.1],[.13,3.14],[0,3.16]],{x,z:z+.15,sides:8});for(let i=0;i<4;i++){const a=i/4*TAU+.4;brass.rod([x+Math.sin(a)*.11,3.16,z+.15+Math.cos(a)*.11],[x+Math.sin(a)*.11,3.45,z+.15+Math.cos(a)*.11],.01,4);}bulbs.rod([x,3.16,z+.15],[x,3.45,z+.15],.095,8,.095,true);turned(brass,[[0,3.45],[.13,3.45],[.04,3.58],[0,3.6]],{x,z:z+.15,sides:8});}
 // ---- The arcade along the back of the court: pointed arches on square piers, a flat roof with merlons and a wind tower.
 {const z0=-S+TH,d=3.2,z1=z0+d,ah=3.4,n=5,u0=-5.4,u1=4.2,f=side((u0+u1)/2,z1,0),fi=side((u0+u1)/2,z1-.45,Math.PI),L=(u1-u0)/2,W=2*L/n;const holes:[number,number,number,number][]=Array.from({length:n},(_,k)=>[-L+k*W+.32,-L+(k+1)*W-.32,0,ah-.2]);
  f.holes(wall,-L,L,0,ah+.6,holes,.45);fi.holes(wall,-L,L,0,ah,holes.map(([a,b,c,d])=>[-b,-a,c,d] as [number,number,number,number]),0);for(const [a,b] of holes){pointed(wall,f.at,a,b,ah-1.2,1.0,ah-.2,.45);pointed(wall,fi.at,-b,-a,ah-1.2,1.0,ah-.2,0);}
  wall.quad([u0,ah+.6,z1],[u1,ah+.6,z1],[u1,ah+.6,z0],[u0,ah+.6,z0]);dark.quad([u0,ah,z0+.02],[u1,ah,z0+.02],[u1,ah,z1-.45],[u0,ah,z1-.45]);for(const x of [u0,u1])wall.box(x,(ah+.6)/2,(z0+z1)/2,.3,ah+.6,d,0);
  for(let k=0;k<n;k++){const x=u0+W*(k+.5);dark.box(x,1.1,z0+.03,.95,2.0,.04);wood.box(x,1.1,z0+.05,.85,1.9,.04);}carpet.quad([u0+.6,.08,z1-.6],[u1-.6,.08,z1-.6],[u1-.6,.08,z0+.5],[u0+.6,.08,z0+.5],[0,0,1,1]);
  for(let k=0;k<12;k++){const p=f.at(-L+.4+k*(2*L-.8)/11,ah+.6,-.16);merlon(wall,p[0],p[1],p[2],.32,.5,0);}windTower({wall,dark,wood},1.6,z0+1.4,ah+.6,2.2,4.6);
  dallah(brass,-2,.08,z1-1.4,.28,.6);dallah(brass,-1.6,.08,z1-1.2,.22,2);}
 // ---- Stairs to the wall walk on the inside of the left wall.
 stairs(wall,-S+TH+.55,4.4,.06,-1.6,WK,1.1,18);{const x=-S+TH+1.18,A:V3=[x,0,4.6],B:V3=[x,0,-1.6],C:V3=[x,WK+.9,-1.6],D:V3=[x,.9,4.6];wall.quad(A,B,C,D);const q=(p:V3):V3=>[p[0]-.16,p[1],p[2]];wall.quad(q(B),q(A),q(D),q(C));wall.quad([x-.16,.9,4.6],[x,.9,4.6],[x,0,4.6],[x-.16,0,4.6]);bar(wall,[x-.08,.9,4.6],[x-.08,WK+.9,-1.6],.22,.07);}
 // ---- A hut of palm fronds in the corner, the well, two date palms and the old boat on its stands.
 {const x=5.0,z=3.2,w=2.8,d=2.4,h=2.3;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])wood.rod([x+a*w/2,0,z+b*d/2],[x+a*w/2,h+.1,z+b*d/2],.06,6);
  frond.quad([x-w/2,.05,z+d/2],[x+w/2,.05,z+d/2],[x+w/2,h,z+d/2],[x-w/2,h,z+d/2],[0,0,w,h]);frond.quad([x+w/2,.05,z+d/2],[x+w/2,.05,z-d/2],[x+w/2,h,z-d/2],[x+w/2,h,z+d/2],[0,0,d,h]);frond.quad([x+w/2,.05,z-d/2],[x-w/2,.05,z-d/2],[x-w/2,h,z-d/2],[x+w/2,h,z-d/2],[0,0,w,h]);frond.quad([x-w/2,.05,z-d/2],[x-w/2,.05,z+d/2-.9],[x-w/2,h,z+d/2-.9],[x-w/2,h,z-d/2],[0,0,d-.9,h]);
  frond.quad([x-w/2-.2,h,z+d/2+.2],[x+w/2+.2,h,z+d/2+.2],[x,h+1,z],[x,h+1,z],[0,0,w,1.6]);frond.quad([x+w/2+.2,h,z+d/2+.2],[x+w/2+.2,h,z-d/2-.2],[x,h+1,z],[x,h+1,z],[0,0,d,1.6]);frond.quad([x+w/2+.2,h,z-d/2-.2],[x-w/2-.2,h,z-d/2-.2],[x,h+1,z],[x,h+1,z],[0,0,w,1.6]);frond.quad([x-w/2-.2,h,z-d/2-.2],[x-w/2-.2,h,z+d/2+.2],[x,h+1,z],[x,h+1,z],[0,0,d,1.6]);}
 {const x=3.6,z=-1.6;turned(wall,[[.85,0],[.85,.75],[.9,.78],[.9,.86],[.66,.86],[.66,.3]],{x,z,sides:32});dark.sheet(1,32,(i,j)=>{const a=j/32*TAU,k=i?.66:0;return [x+Math.sin(a)*k,.32,z+Math.cos(a)*k];},(i,j)=>[i,j]);for(const e of [-1,1])wood.box(x+e*.92,1.2,z,.14,2.4,.14);wood.box(x,2.36,z,2.1,.14,.16);rope.rod([x,2.3,z],[x,.95,z],.01,4);turned(clay,[[0,.6],[.14,.62],[.16,.78],[.15,.92],[0,.95]],{x,z,sides:12});}
 const palms=[spot(-4.6,.05,-1.4,.64,1,.06,-.05),spot(.6,.05,-2.4,.7,2.3,-.05,.04)];
 {/* The boat: a hull of planks that rises to a pointed bow and a high stern, a mast, a deck, resting on three stands. */const x=-2.6,z=3.2,y0=.95,L=5.6,B=1.1,P=(k:number,j:number):V3=>{const u=k*2-1,w=B*Math.max(.02,1-Math.abs(u)**(u>0?2.2:3)),a=j/10*Math.PI,lift=.35*Math.max(0,u)**2+.25*Math.max(0,-u)**2;return [x+u*L/2,y0+lift+(1-Math.sin(a)*.9)*0-Math.sin(a)*.85*(1-.3*Math.abs(u))+.85,z+Math.cos(a)*w];};
  hull.sheet(24,10,(i,j)=>P(i/24,j),(i,j)=>[i/24*L,j/10*2],true);for(let i=0;i<24;i++){const a=P(i/24,0),b=P((i+1)/24,0),c=P(i/24,10),d=P((i+1)/24,10);wood.rod(a,b,.05,6);wood.rod(c,d,.05,6);}for(let i=1;i<5;i++){const a=P(i/5,0),b=P(i/5,10);wood.box((a[0]+b[0])/2,a[1]-.02,(a[2]+b[2])/2,.22,.05,Math.abs(a[2]-b[2]),0);}
  for(const k of [.22,.5,.78]){const p=P(k,5);wood.box(p[0],(p[1]+.05)/2,z,.12,p[1]-.05,1.5);wood.box(p[0],.12,z,.3,.12,1.7);}wood.rod([x-.4,y0+.3,z],[x-.6,y0+5.2,z],.07,8,.045);wood.rod([x-2.4,y0+1.1,z],[x+1.4,y0+5.6,z],.04,6,.025);for(const [a,b] of [[[x-.6,y0+5.1,z],[x+2.8,y0+1.1,z]],[[x-.6,y0+5.1,z],[x-2.7,y0+1.0,z]],[[x-.6,y0+4.8,z],[x-.8,y0+1.0,z-1]],[[x-.6,y0+4.8,z],[x-.8,y0+1.0,z+1]]] as [V3,V3][])rope.rod(a,b,.008,4);}
 // ---- Outside: planters with palms either side of the path, lanterns on posts, floodlights at the foot of the walls.
 const outPalms=[spot(-4.4,.5,S+3.4,.62,1,.05),spot(4.4,.5,S+3.4,.66,2,-.05)];for(const x of [-4.4,4.4]){turned(wall,[[1.1,0],[1.1,.5],[1.18,.52],[1.18,.6],[1.0,.6],[1.0,.45],[0,.45]],{x,z:S+3.4,sides:28});}
 for(const [x,z] of [[-2.9,S+5.2],[2.9,S+5.2],[-2.9,S+8.4],[2.9,S+8.4]] as const){iron.rod([x,0,z],[x,.2,z],.09,10);iron.rod([x,.2,z],[x,2.6,z],.045,8,.035);turned(brass,[[0,2.6],[.13,2.6],[.14,2.64],[0,2.66]],{x,z,sides:8});for(let i=0;i<4;i++){const a=i/4*TAU+.4;brass.rod([x+Math.sin(a)*.12,2.66,z+Math.cos(a)*.12],[x+Math.sin(a)*.12,2.98,z+Math.cos(a)*.12],.01,4);}bulbs.rod([x,2.66,z],[x,2.98,z],.1,8,.1,true);turned(brass,[[0,2.98],[.14,2.98],[.04,3.12],[0,3.14]],{x,z,sides:8});}
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size){const o=m.mesh(k,s);g.add(o);return o;}return null;};
 add(ground,beachSand('#d7b583','step(abs(q.x),3.)*step(7.,q.y)*.8+step(max(abs(q.x),abs(q.y)),8.)'),false);add(pave,laid('paving',2.6,'#cdbb9c',.88),false);add(court,laid('paving',3,'#d6c4a2',.9),false);
 add(wall,washed(plaster('#d9c39c',.22),.3,7,.55));add(dark,coat('#2a221b',.95),false);add(wood,planks({color:'#6a4a30',wide:.2,long:4,gap:.006,worn:.45,rough:.85}));add(iron,coat('#2d2a27',.55,.6));add(brass,coat('#b8893a',.32,.85));add(frond,fronds());add(bulbs,shining('#ffc879',6,.3),false);
 add(hull,planks({color:'#7a5534',wide:.18,long:6,gap:.008,worn:.5,side:T.DoubleSide}));add(rope,coat('#a88d66',.95));add(carpet,rug('#7d1d1a','#22324d'));add(clay,crafted('clay',`float a=fb3(vOwn*3.);c=mix(vec3(.5,.28,.15),vec3(.62,.4,.24),a);ro=.85;`));
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,[...palms,...outPalms],true);void r;
 return {group:g};}
