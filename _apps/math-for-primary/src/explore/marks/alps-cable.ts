import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {many,railing,spot,turned,washed} from './turned';
import {planks,slates} from './country-kit';
import {TAU,firs,frame,gableRoof,heap,ice,icicle,lantern,rocks,snowRock,snowy} from './wilds-kit';

/**
 * A cable car: the valley station with its great wheel turning under the roof, the mountain station high on a knoll of rock, and
 * between them the ropes (a thick track rope and a haul rope for each lane). Two red cabins hang from carriages that roll on the
 * track ropes: one climbs while the other comes down; each waits at its platform before it sets off again. Front looks to +z.
 */
const ZV=5.8,ZT=-12,X=2.4,Z1=1,Z2=-7.4,ropeAt=(z:number)=>{const s=Math.min(1,Math.max(0,(Z1-z)/(Z1-Z2)));return 4.6+8*s-1.3*s*(1-s);},ropeZ=(s:number)=>ZV-(ZV-ZT)*s,ropeY=(s:number)=>ropeAt(ropeZ(s));
export function cable():Moving{const g=new T.Group(),concrete=new Mason(),steel=new Mason(),rope=new Mason(),wood=new Mason(),roof=new Mason(),under=new Mason(),snow=new Mason(),pane=new Mason(),red=new Mason(),lamp=new Mason(),boulders=new Mason(),iron=new Mason(),glow=new Mason(),picture=new Mason(),cold:T.Matrix4[]=[];
 // ---- The ropes: a track rope for each lane anchored in both stations, a haul rope that runs round both wheels.
 const N=36;for(const e of [-1,1]){const p=(s:number,dy=0):V3=>[e*X,ropeY(s)+dy,ropeZ(s)];for(let i=0;i<N;i++){rope.rod(p(i/N),p((i+1)/N),.045,6);rope.rod(p(i/N,-.34),p((i+1)/N,-.34),.024,5);}}
 for(const [c,y,a0] of [[ZV,4.26,0],[ZT,12.26,Math.PI]] as const)for(let i=0;i<16;i++){const a=a0+i/16*Math.PI,b=a0+(i+1)/16*Math.PI;rope.rod([Math.cos(a)*X,y,c+Math.sin(a)*X],[Math.cos(b)*X,y,c+Math.sin(b)*X],.024,5);}
 /* A great wheel lying flat with its spokes, on a frame of steel; `turn` keeps it apart for the clock. */
 const wheels:T.Object3D[]=[];const wheel=(z:number,y:number)=>{const m=new Mason();turned(m,[[X-.12,-.16],[X+.06,-.14],[X+.06,-.08],[X-.02,-.06],[X-.02,.06],[X+.06,.08],[X+.06,.14],[X-.12,.16],[X-.12,-.16]],{sides:48});turned(m,[[.32,-.22],[.32,.22]],{sides:16});for(let i=0;i<8;i++){const a=i/8*TAU;m.rod([Math.cos(a)*.3,0,Math.sin(a)*.3],[Math.cos(a)*(X-.12),0,Math.sin(a)*(X-.12)],.06,6);}const o=m.mesh(polish(new T.MeshStandardMaterial({color:'#ccd2d6',roughness:.3,metalness:.85})));o.position.set(0,y-.34,z);g.add(o);wheels.push(o);steel.rod([0,y-.6,z],[0,y+1.6,z],.16,12);};
 // ---- The valley station: a concrete base with a boarding platform between the lanes, a hall of timber, an open bay and a roof.
 {const F=frame(0,5);concrete.box(0,.55,5,2.7,1.1,8,0,'u');for(const e of [-1,1]){concrete.box(e*4.03,.55,5,1.14,1.1,8,0,'u');concrete.box(e*X,.55,7.7,2.1,1.1,2.6,0,'u');concrete.box(e*X,.15,3.7,2.1,.3,5.4,0,'u');}
  for(let i=0;i<7;i++)concrete.box(0,.0786*(i+1),10.3-i*.21,3.6,.157*(i+1),.21,0,'u');for(const e of [-1,1])railing(steel,[[e*4.5,1.1,6.4],[e*4.5,1.1,1.1],[e*3.5,1.1,1.1]],1.05,1.6,.025);railing(steel,[[-1.3,1.1,1.1],[1.3,1.1,1.1]],1.05,1.3,.025);
  wood.box(0,2.5,7.75,9,2.8,2.5,0,'u');wood.box(0,5.15,8.95,9,2.5,.1);wood.quad([-4.5,6.4,9],[4.5,6.4,9],[0,6.4+4.5*.36,9],[0,6.4+4.5*.36,9]);for(const e of [-1,1])for(const z of [1.2,3.8,6.4])steel.box(e*4.4,3.8,z,.22,5.2,.22);steel.box(0,6.3,3.8,9,.24,.24);for(const e of [-1,1])steel.box(e*4.4,6.3,3.8,.24,.24,5.4);
  for(const e of [-1,1])for(const s of [-1,0,1])pane.box(e*4.52,2.6,7.75+s*.75,.04,1.2,.66);for(const u of [-3,-1.6,1.6,3])pane.box(u,2.6,9.02,1.1,1.2,.04);wood.box(0,2.1,9.06,1.6,2,.08);red.box(0,3.45,9.08,1.9,.12,.1);
  /* A sign of a cabin on its rope over the door. */picture.quad([-1.7,4.4,9.06],[1.7,4.4,9.06],[1.7,5.9,9.06],[-1.7,5.9,9.06],[0,0,1,1]);
  gableRoof({roof,under,snow,ice:cold},F,4.7,-4.4,4.4,6.42,.36,.6,.24,true,.3);wood.quad([4.7,6.42,.6],[-4.7,6.42,.6],[0,6.42+4.7*.36,.6],[0,6.42+4.7*.36,.6]);wheel(ZV,4.6);
  for(const e of [-1,1])lantern(iron,glow,[e*2.4,.05,11.6],3);}
 // ---- The mountain station on its knoll: concrete piers, a deck, the wheel under a roof, a beacon.
 {const F=frame(0,-11);rocks(boulders,[[0,-12,5.4,6.2],[-4.6,-9.6,2.8,4.4],[4.8,-13.2,3.2,5.6],[0,-15.8,3.6,6],[-3.6,-14.6,2.6,5.2],[5.6,-8.6,1.8,2.4]]);for(const e of [-1,1])for(const z of [-7.6,-10.6,-14.2])concrete.box(e*3.9,4.6,z,.6,9.2,.6);
  concrete.box(0,8.85,-12.7,9,.5,4.2);concrete.box(0,8.85,-8.9,2.7,.5,3.4);for(const e of [-1,1]){concrete.box(e*4.03,8.85,-8.9,1.14,.5,3.4);concrete.box(e*X,8.25,-8.9,2.1,.3,3.4);}for(const e of [-1,1])railing(steel,[[e*4.4,9.1,-14.6],[e*4.4,9.1,-7.3],[e*3.45,9.1,-7.3]],1.05,1.6,.025);railing(steel,[[-1.25,9.1,-7.3],[1.25,9.1,-7.3]],1.05,1.3,.025);
  wood.box(0,10.55,-13.9,9,2.9,1.8,0,'u');wood.box(0,13.05,-14.75,9,2.1,.1);for(const e of [-1,1])for(const z of [-7.4,-10.4])steel.box(e*4.4,11.6,z,.22,4.8,.22);for(const e of [-1,1])steel.box(e*4.4,14,-10.6,.24,.24,7.2);steel.box(0,14,-7.4,9,.24,.24);for(const u of [-3,0,3])pane.box(u,10.6,-12.98,1.4,1.2,.04);
  gableRoof({roof,under,snow,ice:cold},F,4.7,-3.9,3.7,14.1,.36,.6,.24,true,.3);wood.quad([-4.7,14.1,-14.9],[4.7,14.1,-14.9],[0,14.1+4.7*.36,-14.9],[0,14.1+4.7*.36,-14.9]);wheel(ZT,12.6);
  steel.rod([0,15.8,-11],[0,17.2,-11],.05,6);turned(red,[[.12,17.2],[.12,17.4],[0,17.46]],{x:0,z:-11,sides:12});}
 // ---- Snow, firs, rocks round about.
 for(const [x,z,w,d,h] of [[-9,4,2.4,3,.5],[9.4,3,2.2,3.2,.5],[-10,-6,2.6,3,.6],[10.6,-6,2.4,3,.6],[-6,12,2,1.6,.4],[6.6,12.6,2,1.4,.36]] as const)heap(snow,x,z,w,d,h);
 rocks(boulders,[[-12.4,-2,1.4,1.2],[12.6,.6,1.3,1.1],[-8.6,-14.4,1.6,1.8],[9.6,-15,1.8,2]]);
 firs(g,[[-11,-11,.9],[11.4,-11,.95],[-13.6,4.6,.66],[13.4,6,.6],[-6,-15.6,.6],[7.6,-16.6,.62],[-13,-5.6,.72]].map(([x,z,s])=>spot(x,.02,z,s,x*.9+z)));
 // ---- The two cabins and their carriages, drawn once and shown twice.
 const body=new Mason(),glass=new Mason(),alu=new Mason(),cart=new Mason();alu.rod([0,0,0],[0,-1.05,0],.06,8);alu.box(0,-1.08,0,.14,.1,1.9);for(const e of [-1,1])alu.rod([0,-1.08,e*.92],[0,-1.36,e*1.05],.04,6);alu.box(0,-1.43,0,1.92,.14,2.4);alu.box(0,-1.31,0,1.2,.12,1.4);
 body.box(0,-3.15,0,1.86,.62,2.36);body.box(0,-1.57,0,1.86,.14,2.36);glass.box(0,-2.17,0,1.8,1.1,2.3);for(const a of [-1,1])for(const b of [-1,1])alu.box(a*.9,-2.17,b*1.15,.08,1.12,.08);for(const a of [-1,1]){alu.box(a*.92,-2.17,0,.05,1.12,.06);alu.box(0,-2.17,a*1.16,.06,1.12,.05);}alu.box(0,-3.48,0,1.9,.05,2.4);alu.box(0,-2.82,0,1.9,.05,2.4);
 for(const e of [-1,1]){cart.box(0,-.12,e*.42,.14,.22,.5);cart.rod([-.14,.12,e*.45],[.14,.12,e*.45],.13,14);}cart.box(0,-.22,0,.26,.12,1.4);
 const sheen=shining('#ffd79a',.9,0);sheen.color.set('#27353e');sheen.roughness=.06;sheen.metalness=.6;polish(sheen);
 const two=()=>[new T.Matrix4(),new T.Matrix4()],parts=[[body,new T.MeshStandardMaterial({color:'#c0262b',roughness:.32,metalness:.25})],[glass,sheen],[alu,polish(new T.MeshStandardMaterial({color:'#c9ced1',roughness:.3,metalness:.85}))],[cart,new T.MeshStandardMaterial({color:'#3a4045',roughness:.5,metalness:.6})]] as const;
 const shown=parts.map(([m,k])=>{const o=new T.InstancedMesh(m.mesh(k).geometry,k,2);two().forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;g.add(o);return o;});
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};const cv=document.createElement('canvas');cv.width=320;cv.height=140;{const c=cv.getContext('2d')!;c.fillStyle='#b3242a';c.fillRect(0,0,320,140);c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(10,40);c.lineTo(310,12);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(160,26);c.lineTo(160,52);c.stroke();c.beginPath();c.roundRect(118,52,84,70,10);c.fill();c.fillStyle='#b3242a';for(const x of [128,163])c.fillRect(x,62,30,26);}const pt=new T.CanvasTexture(cv);pt.colorSpace=T.SRGBColorSpace;
 add(concrete,washed(plates({color:'#c4c0b8',wide:1.5,high:.75,rough:.85,metal:0}),0,10,.3));add(steel,polish(new T.MeshStandardMaterial({color:'#7f888e',roughness:.4,metalness:.8})));add(rope,new T.MeshStandardMaterial({color:'#3b3f42',roughness:.45,metalness:.7}),false);add(wood,planks({color:'#8a603c',wide:.16,worn:.2}));add(roof,slates({color:'#5e5a56',moss:.1}));add(under,laid('wood',1.4,'#6b4a31',.8));add(snow,snowy());
 add(pane,rooms({wide:1.1,high:1.6,deep:3,awake:1,office:true,tint:'#a9bec8'}),false);add(red,new T.MeshStandardMaterial({color:'#c0262b',roughness:.4}));add(lamp,shining('#ffe2b0',5,.3),false);add(boulders,snowRock());add(iron,new T.MeshStandardMaterial({color:'#2a2d30',roughness:.5,metalness:.6}));add(glow,shining('#ffc27a',6,.4),false);add(picture,new T.MeshStandardMaterial({map:pt,roughness:.6}),false);
 const beacon=new Mason();turned(beacon,[[.1,17.4],[.1,17.6],[0,17.65]],{x:0,z:-11,sides:10});add(beacon,shining('#ff2a1a',5,.8),false);
 many(g,icicle(),ice(),cold,false);
 /* The ride: wait at the bottom, climb, wait at the top, come down; the other cabin does the same the other way. */
 const WAIT=9,GO=22,P=2*(WAIT+GO),m4=new T.Matrix4();
 return {group:g,tick:t=>{const q=((t%P)+P)%P,e=(x:number)=>x*x*(3-2*x);let u=0,v=0;if(q<WAIT){u=0;v=0;}else if(q<WAIT+GO){u=e((q-WAIT)/GO);v=1;}else if(q<2*WAIT+GO){u=1;v=0;}else{u=1-e((q-2*WAIT-GO)/GO);v=-1;}
  void v;[u,1-u].forEach((k,i)=>{const x=i?-X:X,z=3.2-11.8*k,y=ropeAt(z),tilt=Math.atan2(ropeAt(z-.05)-y,.05);shown.forEach((o,j)=>{o.setMatrixAt(i,j===3?spot(x,y,z,1,0,tilt):m4.makeTranslation(x,y,z));o.instanceMatrix.needsUpdate=true;});});
  wheels.forEach((w,i)=>w.rotation.y=(i?-1:1)*u*11.8/X);}};}
