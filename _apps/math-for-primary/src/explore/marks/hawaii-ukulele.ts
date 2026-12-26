import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason} from '../mason';
import {laid,polish,shining} from '../stuff';
import {bush,foliage} from '../trees';
import {flowerBed,petalsOf} from '../blooms';
import {many,noise,spot,turned} from './turned';
import {crafted,planks} from './homes-parts';
import {TAU,flames,ground,grove,hip,lavaWall,seat,tiki,timber} from './islands-kit';

/**
 * The Ukulele Stage: a small stage of koa under a roof of cedar shakes, where players sit on stools with their ukuleles, a
 * microphone and two speakers; curved rows of benches on the lawn face it. By the way in stands a great ukulele carved from koa
 * on a plinth of lava stone, so that everybody knows what is played here. Front looks to +z; metres.
 */
/** A soprano ukulele, 53 cm long, standing on the foot of its body, face to +z: body, top, dark wood, strings and tuners. */
function uke(){const body=timber(.08),top=new Mason(),dark=new Mason(),metal=new Mason(),N=26,W=(s:number)=>Math.pow(Math.max(0,Math.sin(Math.PI*s)),.5)*(.092-.026*Math.exp(-(((s-.56)/.13)**2))-.014*s),L=.235,D=.032,ring:[number,number][]=[];
 for(let i=0;i<=N;i++){const s=i/N;ring.push([W(s),s*L]);}for(let i=N-1;i>0;i--){const s=i/N;ring.push([-W(s),s*L]);}const M=ring.length,cy=L*.45;
 for(let i=0;i<M;i++){const a=ring[i],b=ring[(i+1)%M];body.quad([a[0],a[1],-D],[b[0],b[1],-D],[b[0],b[1],D],[a[0],a[1],D]);body.quad([0,cy,-D],[0,cy,-D],[b[0],b[1],-D],[a[0],a[1],-D]);}
 top.sheet(1,M,(i,j)=>{const p=ring[j%M];return [p[0]*i,cy+(p[1]-cy)*i,D];},(i,j)=>{const p=ring[j%M];return [p[0]*i+.3,cy+(p[1]-cy)*i];});
 // The sound hole, neck, fretboard with frets, head with tuners, bridge and four strings.
 dark.sheet(1,24,(i,j)=>{const a=-j/24*TAU,r=.026*i;return [Math.cos(a)*r,.162+Math.sin(a)*r,D+.001];},(i,j)=>[i,j],true);
 body.box(0,L+.08,-.004,.036,.17,.04);dark.box(0,L+.07,.019,.04,.2,.006);for(let i=0;i<12;i++)metal.box(0,L-.025+.016*i*(1-i*.018),.0235,.04,.0015,.002);body.box(0,L+.2,-.006,.055,.085,.016);for(const e of [-1,1])for(const k of [0,1])metal.rod([e*.02,L+.18+k*.035,-.006],[e*.045,L+.18+k*.035,-.006],.004,5);
 dark.box(0,.06,.035,.07,.008,.012);for(let i=0;i<4;i++){const x=(i-1.5)*.0095;metal.rod([x,.06,.04],[x,L+.17,.023],.0006+.0002*i,3);}
 const o=(m:Mason)=>m.mesh(new T.MeshBasicMaterial()).geometry;return {body:o(body),top:o(top),dark:o(dark),metal:o(metal)};}
export function ukulele():Moving{const g=new T.Group(),turf=new Mason(),koa=timber(.14),floor=new Mason(),stone=new Mason(),roof=new Mason(),cloth=new Mason(),black=new Mason(),metal=new Mason(),glow=new Mason(),cane=new Mason(),pot=new Mason(),path=new Mason(),wire=new Mason(),ukes:T.Matrix4[]=[],torches:T.Matrix4[]=[],bulbs:T.Matrix4[]=[];
 ground(turf,14.2,(x,z)=>.04+.03*noise(x*.4,z*.4,2),{nr:12,na:80});
 // ---- The stage: a foot of lava stone, a floor of koa boards, steps, six posts and a roof of shakes; a woven mat behind.
 const SZ=-7.4,SW=3.8,SD=2.2,SH=.62;stone.box(0,SH/2-.05,SZ,SW*2,SH-.1,SD*2);for(let i=0;i<Math.round(SW*2/.13);i++)floor.box(-SW+.065+i*.13,SH-.02,SZ,.12,.04,SD*2+.08);koa.box(0,SH-.09,SZ+SD+.04,SW*2+.08,.1,.08);for(const [k,h] of [[0,.42],[1,.21]] as const)stone.box(0,h/2,SZ+SD+.28+k*.34,2.6,h,.34);
 for(const x of [-SW+.18,SW-.18])for(const z of [SZ-SD+.18,SZ+SD-.18])koa.rod([x,SH,z],[x,SH+2.9,z],.12,10,.1);for(const z of [SZ-SD+.18,SZ+SD-.18])koa.box(0,SH+2.95,z,SW*2+.3,.22,.22);for(const x of [-SW+.18,SW-.18])koa.box(x,SH+2.95,SZ,.22,.22,SD*2);koa.quad([-SW,SH+2.84,SZ-SD],[SW,SH+2.84,SZ-SD],[SW,SH+2.84,SZ+SD],[-SW,SH+2.84,SZ+SD]);hip(roof,0,SZ,SH+3.06,SW+1.1,SD+1.1,2.4,{thick:.2,top:.1});
 cloth.quad([-SW+.3,SH+.05,SZ-SD+.12],[SW-.3,SH+.05,SZ-SD+.12],[SW-.3,SH+2.75,SZ-SD+.12],[-SW+.3,SH+2.75,SZ-SD+.12],[0,0,SW*2-.6,2.7]);
 // Three stools with an ukulele on a stand beside each, a microphone, two speakers, a low table with a lei.
 for(const x of [-1.6,0,1.6]){const z=SZ-.3;turned(koa,[[.17,SH+.44],[.18,SH+.48],[.17,SH+.5]],{x,z,sides:18});koa.box(x,SH+.47,z,.34,.03,.34);for(const a of [-1,1])for(const b of [-1,1])koa.rod([x+a*.11,SH,z+b*.11],[x+a*.13,SH+.45,z+b*.13],.016,5);
  const s=x+.45;metal.rod([s,SH,z+.05],[s-.12,SH+.02,z-.1],.008,4);metal.rod([s,SH,z+.05],[s+.12,SH+.02,z-.1],.008,4);metal.rod([s,SH,z-.1],[s,SH+.3,z],.008,4);ukes.push(spot(s,SH+.03,z+.02,1,0,-.22));}
 metal.rod([0,SH,SZ+1.2],[0,SH+1.5,SZ+1.2],.012,6);metal.rod([0,SH,SZ+1.2],[0,SH+.02,SZ+1.2],.15,12,.14);metal.rod([0,SH+1.5,SZ+1.2],[0,SH+1.48,SZ+1.42],.012,6);black.rod([0,SH+1.48,SZ+1.42],[0,SH+1.47,SZ+1.55],.022,10,.028);
 for(const e of [-1,1]){const x=e*(SW-.7),z=SZ+SD-.6;black.box(x,SH+.4,z,.5,.8,.42,e*.3);metal.box(x+Math.sin(e*.3)*.215,SH+.5,z+Math.cos(e*.3)*.215,.36,.36,.01,e*.3);}
 // A string of lamps along the front beam and two torches at the steps.
 for(let i=0;i<=24;i++){const x=-SW+.3+(SW*2-.6)*i/24,y=SH+2.7-.18*Math.sin((i%8)/8*Math.PI);bulbs.push(spot(x,y,SZ+SD-.1,1));if(i)wire.rod([x-(SW*2-.6)/24,SH+2.7-.18*Math.sin(((i-1)%8)/8*Math.PI),SZ+SD-.1],[x,y,SZ+SD-.1],.006,3);}for(const x of [-1.7,1.7])torches.push(tiki(cane,pot,x,SZ+SD+1,.04,2.2));
 // ---- Curved rows of benches on the lawn, with an aisle up the middle.
 const seats:[number,number,number][]=[];for(let r=0;r<3;r++){const R=4.8+r*1.6;for(let k=0;k<5;k++)for(const e of [-1,1]){const a=e*(1.15/R+k*1.8/R);if(Math.abs(a)>1.15)continue;const x=Math.sin(a)*R,z=SZ+SD+Math.cos(a)*R-.6;if(Math.hypot(x,z)>12.8)continue;seats.push([x,z,a+Math.PI]);}}for(const [x,z,t] of seats)seat(koa,stone,x,z,t,.04,1.5);
 path.sheet(16,4,(i,j)=>{const z=-3.6+17.6*i/16,x=(j/4-.5)*1.8;return [x,.07,z];},(i,j)=>[(j/4-.5)*1.8,-3.6+17.6*i/16]);
 // ---- The great carved ukulele by the way in: six times the size of a real one, on a plinth of lava stone.
 const BX=-4.6,BZ=8.6,BIG=6.2;stone.box(BX,.35,BZ,1.5,.7,1.1);stone.box(BX,.74,BZ,1.7,.08,1.3);metal.rod([BX+.3,.78,BZ-.35],[BX+.12,1.6,BZ-.12],.03,8);metal.rod([BX-.3,.78,BZ-.35],[BX-.12,1.6,BZ-.12],.03,8);ukes.push(new T.Matrix4().compose(new T.Vector3(BX,.78,BZ+.1),new T.Quaternion().setFromEuler(new T.Euler(-.04,.35,0)),new T.Vector3(BIG,BIG,BIG)));
 // ---- Torches round the lawn, frangipani, flowers and hedges.
 for(let i=0;i<14;i++){const a=i/14*TAU+.2,x=Math.cos(a)*12.6,z=Math.sin(a)*12.6;if(Math.abs(x)<2.5&&z>0||z<-9)continue;torches.push(tiki(cane,pot,x,z,.04));}
 const trees:T.Matrix4[]=[],bushes:T.Matrix4[]=[],beds:T.Matrix4[]=[];for(const [x,z] of [[-8.4,-6.5],[8.4,-6.8],[5.6,10.4],[-10.4,4]] as const)trees.push(spot(x,.04,z,.85,x));for(let i=0;i<30;i++){const a=i/30*TAU,x=Math.cos(a)*13.5,z=Math.sin(a)*13.5;if(Math.abs(x)<2.2&&z>0)continue;bushes.push(spot(x,.04,z,.75+.3*noise(i,1,3),i));}for(const x of [-2.6,2.6,-5.6,5.6])beds.push(spot(x,.04,SZ+SD+.5,1.2,x));beds.push(spot(BX+1.3,.04,BZ+.6,1.2,1),spot(BX-1.2,.04,BZ+.5,1,2));
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 add(turf,laid('grass',3,'#9cc479',.96),false);add(koa,planks({color:'#87512c',wide:.14,long:2.4,rough:.45,worn:.12}));add(floor,planks({color:'#a0673c',wide:.13,long:2.6,rough:.35,worn:.08}));add(stone,lavaWall(.36));add(path,laid('paving',1.4,'#cfc6b4',.85),false);
 add(roof,crafted('shakes',`float row=floor(vAt.y/.26),u=vAt.x+h1(vec2(row,1.))*3.,id=floor(u/.21),t=h1(vec2(id,row)),r=fract(vAt.y/.26),e=min(fract(u/.21),1.-fract(u/.21))*.21,w=max(px.x,px.y),near=1.-smoothstep(.01,.06,w);c=vec3(.4,.31,.23)*(.62+.55*t)*(.8+.35*n3(vec3(vAt.x*9.,vAt.y*1.5,t*9.)));c=mix(c,vec3(.45,.45,.42),.35*fb3(vOwn*.6));c*=mix(.45,1.,smoothstep(0.,.1,r));c*=1.-.45*(1.-smoothstep(.003,.008+w,e))*near;ro=.92;bump=((1.-r)*.025+n3(vec3(vAt.x*30.,vAt.y*3.,t))*.004)*near;`));
 add(cloth,crafted('lauhala',`vec2 q=vAt*vec2(14.,14.);float a=step(.5,fract((floor(q.x)+floor(q.y))*.5)),w=fract(a>.5?q.x:q.y);c=vec3(.72,.6,.42)*(.8+.25*h1(floor(q)))*(.75+.25*sin(w*3.1416));ro=.9;bump=sin(w*3.1416)*.003;`),false);
 add(black,new T.MeshStandardMaterial({color:'#1c1c1e',roughness:.6}));add(metal,polish(new T.MeshStandardMaterial({color:'#b9bcbf',roughness:.3,metalness:.85})));add(glow,shining('#ffd49a',5,.3),false);add(wire,new T.MeshStandardMaterial({color:'#1d1b19',roughness:.6}),false);
 add(cane,crafted('bamboo','float k=fract(vAt.y/.42);c=vec3(.72,.6,.38)*(.8+.3*n3(vOwn*vec3(40.,2.,40.)));c*=1.-.35*smoothstep(.04,0.,abs(k-.5)-.46);ro=.5;'));add(pot,new T.MeshStandardMaterial({color:'#2a2420',roughness:.55,metalness:.3}));
 const u=uke();many(g,u.body,planks({color:'#7a4524',wide:.08,long:.6,rough:.3,worn:0}),ukes);many(g,u.top,crafted('ukeface','float a=n3(vec3(vAt.x*260.,vAt.y*6.,1.)),b=n3(vec3(vAt.x*40.,vAt.y*2.,4.));c=vec3(.8,.58,.33)*(.82+.16*a+.1*b);ro=.28;',{env:1.1}),ukes);many(g,u.dark,new T.MeshStandardMaterial({color:'#2a1a12',roughness:.4}),ukes);many(g,u.metal,new T.MeshStandardMaterial({color:'#d9d6cf',roughness:.3,metalness:.7}),ukes,false);
 many(g,new T.SphereGeometry(.045,10,8),shining('#ffd38a',6,.35),bulbs,false);grove(g,trees);many(g,bush().leaves[1],foliage('bush'),bushes);many(g,flowerBed()[2],petalsOf(),beds,false);
 const fire=flames(torches);g.add(fire.mesh);
 return {group:g,tick:t=>{fire.time.value=t;}};}
