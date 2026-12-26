import * as T from 'three';
import {ripples} from '../../game3d/real/kit';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {polish,shining} from '../stuff';
import {boulder,coat,crafted,Mason,planks,rock,TAU} from './homes-parts';
import {tufts} from './country-kit';
import {turned} from './turned';
import {dallah,dice,many,plaster,rug,smooth,spot} from './shores-kit';

/**
 * The oasis: a pool of clear water in a hollow of the desert, ringed with damp earth, grass and reeds, shaded by date palms hung
 * with fruit. A channel of stone brings water from the hills behind; a well with a frame, a wheel and a bucket stands beside it,
 * jars of clay wait in the shade, a garden of vegetables lies behind a wall of mud brick, and a rug is spread under the palms.
 * The front looks to +z; all measures are metres.
 */
const R=19,PX=-2.4,PZ=.4,PA=5.8,PB=4.3,WY=.34;
const pd=(x:number,z:number)=>{const u=(x-PX)/PA,v=(z-PZ)/PB,a=Math.atan2(v,u);return Math.hypot(u,v)/(1+.1*Math.sin(3*a+1)+.06*Math.sin(5*a+2));},
 ground=(x:number,z:number)=>{const r=Math.hypot(x,z);return .03+.5*smooth(18.6,13.5,r)-.45*smooth(1.12,.82,pd(x,z))+.04*(.5+.5*Math.sin(x*.6+z*.5))*smooth(19,14,r);};
export function oasis():Moving{const g=new T.Group(),r=dice(21),soil=new Mason(),water=new Mason(),wall=new Mason(),wood=new Mason(),rope=new Mason(),clay=new Mason(),brass=new Mason(),carpet=new Mason(),cushion=new Mason(),bulbs=new Mason(),dark=new Mason(),stream=new Mason();
 soil.sheet(60,160,(i,j)=>{const a=j/160*TAU,q=R*(i/60)**.9,x=Math.sin(a)*q,z=Math.cos(a)*q;return [x,ground(x,z),z];},(i,j)=>[i,j]);
 // ---- The pool.
 water.sheet(10,96,(i,j)=>{const a=j/96*TAU,k=1.1*i/10,s=1+.1*Math.sin(3*a+1)+.06*Math.sin(5*a+2),x=PX+Math.cos(a)*PA*k*s,z=PZ+Math.sin(a)*PB*k*s;return [x,WY,z];},(i,j)=>{const a=j/96*TAU,k=1.1*i/10;return [PX+Math.cos(a)*PA*k,PZ+Math.sin(a)*PB*k];},true);
 // Lily pads on the water, flat stones and boulders round the edge.
 const pads:T.Matrix4[]=[],rocks:T.Matrix4[]=[];for(let i=0;i<11;i++){const a=r()*TAU,k=.45+r()*.45,x=PX+Math.cos(a)*PA*k*.85,z=PZ+Math.sin(a)*PB*k*.85;pads.push(spot(x,WY+.005,z,.25+r()*.2,r()*TAU));}
 for(let i=0;i<26;i++){const a=i/26*TAU+r()*.1,s=1+.1*Math.sin(3*a+1)+.06*Math.sin(5*a+2),k=1.04+r()*.08,x=PX+Math.cos(a)*PA*k*s,z=PZ+Math.sin(a)*PB*k*s;if(i%3===0)continue;rocks.push(spot(x,ground(x,z)-.05,z,[.35+r()*.35,.18+r()*.14,.3+r()*.3],r()*TAU));}
 // ---- The channel from the hills: walls of stone and plaster, water that runs, a small gate of wood, a spill into the pool.
 const path:[number,number][]=[[5.6,-18.2],[4.6,-12],[2.6,-7.6],[.2,-4.6]];for(let i=0;i<path.length-1;i++){const [a,b]=path[i],[c,d]=path[i+1],L=Math.hypot(c-a,d-b),t=Math.atan2(c-a,d-b),n=Math.ceil(L/1.2);for(let k=0;k<n;k++){const x=a+(c-a)*(k+.5)/n,z=b+(d-b)*(k+.5)/n,y=Math.max(ground(x,z),WY+.02)+.02;for(const e of [-1,1])wall.box(x+Math.cos(t)*e*.33,y+.13,z-Math.sin(t)*e*.33,.18,.36,L/n+.02,t);wall.box(x,y-.04,z,.84,.12,L/n+.02,t);
  {const A:V3=[x-Math.cos(t)*.24-Math.sin(t)*L/n/2,y+.12,z+Math.sin(t)*.24-Math.cos(t)*L/n/2],B:V3=[x+Math.cos(t)*.24-Math.sin(t)*L/n/2,y+.12,z-Math.sin(t)*.24-Math.cos(t)*L/n/2],C:V3=[x+Math.cos(t)*.24+Math.sin(t)*L/n/2,y+.12,z-Math.sin(t)*.24+Math.cos(t)*L/n/2],D:V3=[x-Math.cos(t)*.24+Math.sin(t)*L/n/2,y+.12,z+Math.sin(t)*.24+Math.cos(t)*L/n/2];stream.quad(A,D,C,B,[(k+i*10)*L/n,-.24,(k+1+i*10)*L/n,.24]);}}}
 {const [x,z]=path[1],y=ground(x,z)+.04;for(const e of [-1,1])wood.box(x+e*.33,y+.45,z,.1,.7,.1);wood.box(x,y+.82,z,.8,.08,.1);wood.box(x,y+.4,z+.02,.48,.38,.04);}
 // ---- The well: a ring of plastered stone, a frame of two posts with a wheel, a rope and a leather bucket; a trough beside it.
 {const x=7.2,z=2.6,y=ground(x,z);turned(wall,[[.95,y-.1],[.95,y+.78],[1.0,y+.8],[1.0,y+.9],[.72,y+.9],[.72,y+.3]],{x,z,sides:40});dark.sheet(1,40,(i,j)=>{const a=j/40*TAU,k=i?.72:0;return [x+Math.sin(a)*k,y+.35,z+Math.cos(a)*k];},(i,j)=>[i,j]);
  for(const e of [-1,1])wood.box(x+e*1.02,y+1.25,z,.16,2.7,.16);wood.box(x,y+2.5,z,2.4,.16,.18);for(const e of [-1,1])wood.rod([x+e*.12,y+2.42,z],[x+e*.12,y+2.1,z],.03,6);
  const wh=y+2.05;for(let i=0;i<12;i++){const a=i/12*TAU,b=(i+1)/12*TAU;wood.rod([x,wh+Math.cos(a)*.26,z+Math.sin(a)*.26],[x,wh+Math.cos(b)*.26,z+Math.sin(b)*.26],.035,6);if(i%2===0)wood.rod([x,wh,z],[x,wh+Math.cos(a)*.26,z+Math.sin(a)*.26],.015,5);}wood.rod([x-.14,wh,z],[x+.14,wh,z],.04,8);
  rope.rod([x,wh-.26,z+.02],[x,y+1.05,z+.02],.01,5);rope.rod([x,wh+.1,z-.24],[x+.4,y+.9,z-1.1],.01,5);turned(clay,[[.0,y+.62],[.15,y+.64],[.17,y+.8],[.18,y+.96],[.16,y+.98],[.0,y+.98]],{x,z:z+.02,sides:14,soft:false});for(const e of [-1,1])rope.rod([x+e*.17,y+.97,z+.02],[x,y+1.08,z+.02],.006,4);
  wall.box(x+.2,y+.22,z+1.75,1.6,.44,.6,.2);dark.box(x+.2,y+.41,z+1.75,1.4,.02,.42,.2);}
 // Jars of clay in the shade, one lying on its side.
 for(const [x,z,k] of [[9.2,.4,1],[9.8,1.2,.8],[8.8,-.5,.9]] as const){const y=ground(x,z);turned(clay,[[.0,0],[.12,0],[.22,.12],[.26,.32],[.2,.5],[.1,.6],[.12,.66],[.1,.68],[.0,.6]].map(([a,b])=>[a*k,y+b*k] as [number,number]),{x,z,sides:18,soft:true});}
 // ---- The garden behind its wall of mud brick: a gate of palm wood, rows of greens, a fig.
 const gx=10.4,gz=-8.2,gw=6.2,gd=4.6;{const y=(x:number,z:number)=>ground(x,z);const seg=(a:[number,number],b:[number,number],gap=0)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/1.5);for(let k=0;k<n;k++){const m0=k/n,m1=(k+1)/n;if(gap&&Math.abs((m0+m1)/2-.5)<.13)continue;const x=a[0]+(b[0]-a[0])*(m0+m1)/2,z=a[1]+(b[1]-a[1])*(m0+m1)/2;wall.box(x,y(x,z)+.55,z,.32,1.3,L/n+.02,t);wall.box(x,y(x,z)+1.24,z,.4,.1,L/n+.02,t);}};
  const A:[number,number]=[gx-gw/2,gz-gd/2],B:[number,number]=[gx+gw/2,gz-gd/2],C:[number,number]=[gx+gw/2,gz+gd/2],D:[number,number]=[gx-gw/2,gz+gd/2];seg(A,B);seg(B,C);seg(C,D,1);seg(D,A);
  {const z=gz+gd/2,x=gx;for(const e of [-1,1])wall.box(x+e*.62,y(x,z)+.75,z,.42,1.7,.42);wood.box(x-.28,y(x,z)+.7,z+.05,.5,1.25,.05);for(let i=0;i<5;i++)wood.box(x-.48+i*.1,y(x,z)+.7,z+.08,.08,1.3,.02);}}
 const greens:[number,number,number,number][]=[];for(let i=0;i<4;i++)for(let k=0;k<9;k++){const x=gx-gw/2+.8+k*(gw-1.6)/8,z=gz-gd/2+.8+i*(gd-1.8)/3;greens.push([x,z,.45+r()*.2,ground(x,z)]);}
 // ---- A rug under the palms by the pool, cushions, a tray with coffee.
 {const x=-10.4,z=6.4,t=.3,c=Math.cos(t),s=Math.sin(t),P=(u:number,v:number):V3=>[x+u*c+v*s,ground(x+u*c+v*s,z-u*s+v*c)+.02,z-u*s+v*c];carpet.sheet(6,4,(i,j)=>P(-1.4+2.8*i/6,1-2*j/4),(i,j)=>[i/6,j/4]);
  for(let i=0;i<3;i++){const p=P(-1+i*1,-.8);cushion.rod([p[0]-c*.4,p[1]+.17,p[2]+s*.4],[p[0]+c*.4,p[1]+.17,p[2]-s*.4],.15,12,.15,true);}const p=P(0,.1);brass.rod([p[0],p[1],p[2]],[p[0],p[1]+.03,p[2]],.32,20,.32,true);dallah(brass,p[0],p[1]+.03,p[2],.26,1);}
 // ---- Date palms round the pool, each with bunches of fruit under its crown; reeds and grass at the water.
 const palms:T.Matrix4[]=[],dates:T.Matrix4[]=[],reeds:[number,number,number,number][]=[],grass:[number,number,number,number][]=[];
 const PL:[number,number,number][]=[[-9.2,-3.4,.78],[-7.6,4.8,.66],[-3.4,-5.8,.72],[2.8,-4.2,.6],[4.6,3.6,.7],[1.8,6.6,.64],[-5.2,7.6,.74],[-11.8,1.4,.6],[-12.8,9.2,.56],[6.4,-1.6,.82],[-14.6,-6.2,.68],[13.6,3.8,.62]];
 for(const [x,z,k] of PL){const m=spot(x,ground(x,z)-.12,z,k,x*1.7+z,(r()-.5)*.2,(r()-.5)*.2);palms.push(m);for(let i=0;i<4;i++){const a=i/4*TAU+r(),v=new T.Vector3(Math.cos(a)*.5,8.55,Math.sin(a)*.5).applyMatrix4(m);dates.push(spot(v.x,v.y,v.z,[.15*k/.7,.34*k/.7,.15*k/.7],a,(r()-.5)*.3));}}
 for(let i=0;i<70;i++){const a=r()*TAU,s=1+.1*Math.sin(3*a+1)+.06*Math.sin(5*a+2),k=.95+r()*.2,x=PX+Math.cos(a)*PA*k*s,z=PZ+Math.sin(a)*PB*k*s;if(z>PZ+PB*.6&&Math.abs(x-PX)<2.5)continue;reeds.push([x,z,1.2+r()*1.1,Math.max(ground(x,z),WY-.05)]);}
 for(let i=0;i<180;i++){const a=r()*TAU,q=1.1+r()*.9,x=PX+Math.cos(a)*PA*q,z=PZ+Math.sin(a)*PB*q;if(Math.hypot(x,z)>17.5)continue;grass.push([x,z,.45+r()*.5,ground(x,z)-.02]);}
 // ---- Lanterns on posts of palm wood.
 for(const [x,z] of [[5.2,5.4],[-6.6,9.8],[3.4,-8.4]] as const){const y=ground(x,z);wood.box(x,y+1.1,z,.12,2.3,.12);wood.box(x+.25,y+2.2,z,.5,.08,.08);rope.rod([x+.45,y+2.18,z],[x+.45,y+2.02,z],.005,4);turned(brass,[[.0,y+1.7],[.09,y+1.7],[.1,y+1.73],[0,y+1.75]],{x:x+.45,z,sides:8});for(let i=0;i<4;i++){const a=i/4*TAU+.4;brass.rod([x+.45+Math.sin(a)*.085,y+1.75,z+Math.cos(a)*.085],[x+.45+Math.sin(a)*.085,y+1.95,z+Math.cos(a)*.085],.008,4);}bulbs.rod([x+.45,y+1.75,z],[x+.45,y+1.95,z],.075,8,.075,true);turned(brass,[[0,y+1.95],[.1,y+1.95],[.03,y+2.04],[0,y+2.05]],{x:x+.45,z,sides:8});}
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size){const o=m.mesh(k,s);g.add(o);return o;}return null;};
 const f=(v:number)=>v.toFixed(2),L=(h:string)=>{const c=new T.Color(h);return `vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`;};
 add(soil,crafted('oasis ground',`vec2 q=vOwn.xz;vec2 u=vec2((q.x-(${f(PX)}))/${f(PA)},(q.y-(${f(PZ)}))/${f(PB)});float a=atan(u.y,u.x),d=length(u)/(1.+.1*sin(3.*a+1.)+.06*sin(5.*a+2.));float w=max(length(fwidth(q)),1e-5),near=1.-smoothstep(.003,.02,w),mid=1.-smoothstep(.02,.14,w);
 float rip=(sin((q.x*.6+q.y*.8+fb3(vec3(q*.21,4.))*3.6)*61.)*.5+.5)*smoothstep(.4,.7,n3(vec3(q*.16,8.)));vec3 sand=${L('#dcb27a')}*(.86+.15*n3(vec3(q*.8,1.))+.07*n3(vec3(q*5.,2.)));sand*=1.-.04*rip*rip*mid;
 float g=smoothstep(2.1,1.25,d+.25*(fb3(vec3(q*.5,3.))-.5)),damp=smoothstep(1.3,1.0,d),pat=smoothstep(.35,.6,fb3(vec3(q*1.4,7.)));vec3 earth=${L('#6b5236')}*(.8+.3*n3(vec3(q*4.,5.)));vec3 grass=mix(${L('#5d7a2e')},${L('#8f9a48')},n3(vec3(q*2.,9.)))*(.75+.35*h1(floor(q*90.))*near);
 c=mix(sand,earth,damp*.8);c=mix(c,grass,g*pat*(1.-smoothstep(1.,.92,d)));c=mix(c,c*.62,smoothstep(1.06,.96,d));float gr=h1(floor(q*250.));c*=1.+(gr-.5)*.25*near;ro=mix(.96,.8,damp);bump=rip*rip*.005*mid*(1.-damp)+(gr-.5)*.0012*near+n3(vec3(q*3.,6.))*.012*mid;`),false);
 const wave=ripples();wave.repeat.set(.25,.25);add(water,polish(new T.MeshStandardMaterial({color:'#2f6a62',roughness:.05,metalness:.05,normalMap:wave,normalScale:new T.Vector2(.22,.22),envMapIntensity:1.2,transparent:true,opacity:.9})),false);
 const run=ripples();run.repeat.set(1.2,.6);add(stream,polish(new T.MeshStandardMaterial({color:'#3d7a70',roughness:.05,metalness:.05,normalMap:run,normalScale:new T.Vector2(.5,.5),envMapIntensity:1.2})),false);
 add(wall,plaster('#c9a67a',.18));add(wood,planks({color:'#6f5238',wide:.12,long:2,gap:.003,worn:.5}));add(rope,coat('#a88d66',.95));add(brass,coat('#b8893a',.32,.85));add(carpet,rug('#7d1d1a','#22324d'));add(cushion,coat('#9a2a20',.9));add(bulbs,shining('#ffc879',6,.3),false);add(dark,crafted('deep water',`c=vec3(.06,.09,.09)*(.9+.2*n3(vOwn*6.));ro=.08;`),false);add(clay,clayM);
 many(g,new T.CircleGeometry(1,14,.3,TAU-.6).rotateX(-Math.PI/2),coat('#4d7a35',.5),pads,false);many(g,boulder(7),rock('#8b7b66',.4),rocks,true);
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms,true);many(g,new T.SphereGeometry(1,10,8).translate(0,-.5,0),crafted('dates',`float k=n3(vOwn*60.);float b=step(.55,n3(vOwn*14.));c=mix(vec3(.45,.16,.05),vec3(.72,.42,.1),k)*(.75+.3*b);ro=.4;bump=k*.003;`),dates,true);
 g.add(tufts(reeds,0),tufts(grass,.35),tufts(greens,0));
 return {group:g,tick:t=>{wave.offset.set(t*.008,t*.006);run.offset.set(-t*.5,0);}};}
const clayM=crafted('clay jar',`float a=fb3(vOwn*3.),b=n3(vOwn*40.);c=mix(vec3(.62,.38,.22),vec3(.74,.5,.32),a)*(.9+.15*b);ro=.85;bump=b*.002;`);
