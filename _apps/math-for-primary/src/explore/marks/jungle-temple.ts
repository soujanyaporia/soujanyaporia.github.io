import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid} from '../stuff';
import {barkOf,foliage,grow} from '../trees';
import {palmTree} from '../palms';
import {many,noise,spot,vapour,vines,washed,weathered} from './turned';
import {Masonry,chamfered,flat,rock} from './country-kit';
import {broadLeaves,face,ferns,flames,jungleTrees,liana,rocks} from './wilds-kit';
import {petalsOf} from '../blooms';

/**
 * The lost temple: a pyramid of five stepped terraces laid stone by stone, a steep stair up its face to a shrine with a dark door,
 * a band of carved vines and a roof that steps in. A strangler fig has grown over one corner and pours its roots down the terraces;
 * lianas hang, moss sits on every ledge, blocks have fallen, and mist lies low. Braziers burn at the foot of the stair. Front +z.
 */
const TIERS=[8.2,6.8,5.4,4,2.7],TH=1.6;
export function temple():Moving{const g=new T.Group(),core=new Mason(),carve=new Mason(),dark=new Mason(),stair=new Mason(),roots=new Mason(),green=new Mason(),boulders=new Mason(),stones=new Masonry(['#8f8a78','#7f7c6c','#9c9682','#857f6a','#77735f'],7,.02),fallen:T.Matrix4[]=[],steps:T.Matrix4[]=[];
 const opt={high:.42,wide:.95,rough:1.6};
 // ---- The terraces: a core, stones laid on all four faces, a moulded lip at the top of each.
 TIERS.forEach((h,i)=>{const y0=i*TH,y1=y0+TH;core.box(0,y0+TH/2,0,h*2-.04,TH,h*2-.04,0,'u');for(let k=0;k<4;k++){const t=k*Math.PI/2,f=flat(Math.sin(t)*h,Math.cos(t)*h,t);stones.lay(f,-h,h,y0,y1-.22,opt);}core.box(0,y1-.11,0,h*2+.22,.22,h*2+.22);});
 // ---- The stair: forty steps between two sloping walls, straight up to the shrine.
 const Z0=TIERS[0]+2.2,Z1=TIERS[4],YT=TIERS.length*TH,n=40;for(let i=0;i<n;i++){const y=(i+1)*YT/n,z=Z0-(Z0-Z1)*(i+.5)/n;steps.push(spot(0,y-YT/n/2,z,[3.2,YT/n,(Z0-Z1)/n+.02],0,0,(noise(i,1,1)-.5)*.02));}for(const e of [-1,1]){for(const x of [e*1.6,e*2.1])core.sheet(1,1,(i,j)=>[x,j?(i?YT+.75:.75):0,i?Z1:Z0+.1],(i,j)=>[i?Z1:Z0+.1,j?(i?YT+.75:.75):0],(x===e*1.6?-e:e)<0);face(core,[e*1.6,.75,Z0+.1],[e*2.1,.75,Z0+.1],[e*2.1,YT+.75,Z1],[e*1.6,YT+.75,Z1],[0,1,.9]);face(core,[e*1.6,0,Z0+.1],[e*2.1,0,Z0+.1],[e*2.1,.75,Z0+.1],[e*1.6,.75,Z0+.1],[0,0,1]);core.box(e*1.85,.45,Z0+.45,.8,.9,.8);}
 for(let i=0;i<n;i++){const y=(i+1)*YT/n,z=Z0-(Z0-Z1)*(i+1)/n;stair.box(0,y/2,z+(Z0-Z1)/n/2,3.18,y-.01,(Z0-Z1)/n,0,'tfu');}
 // ---- The shrine: walls of dressed stone, a dark doorway, a band of carving, a roof that steps in three times, a finial.
 {const y=YT,h=2,H=3;core.box(0,y+H/2,-.2,h*2,H,h*2,0,'u');for(let k=0;k<4;k++){const t=k*Math.PI/2,f=flat(Math.sin(t)*h,-.2+Math.cos(t)*h,t);stones.lay(f,-h,h,y,y+H-.7,{...opt,holes:k===0?[{u0:-.6,u1:.6,y0:y,y1:y+2.1}]:[]});}
  dark.quad([-.6,y,1.82],[.6,y,1.82],[.6,y+2.1,1.82],[-.6,y+2.1,1.82]);for(const e of [-1,1])core.box(e*.75,y+1.05,1.86,.3,2.1,.3);core.box(0,y+2.28,1.88,1.9,.36,.34);
  for(let k=0;k<4;k++){const t=k*Math.PI/2,c=Math.cos(t),s=Math.sin(t),q=(u:number,v:number):V3=>[s*(h+.04)+c*u,y+H-.62+v,-.2+c*(h+.04)-s*u];carve.quad(q(-h,0),q(h,0),q(h,.52),q(-h,.52),[0,0,h*2,.52]);}
  let r=y+H;for(let i=0;i<4;i++){const w=h+.25-i*.48;core.box(0,r+.25,-.2,w*2,.5,w*2);r+=.5;}core.box(0,r+.4,-.2,.6,.8,.6);core.box(0,r+.95,-.2,.3,.3,.3);}
 // ---- The fig over the back left corner: a trunk of twisted roots, roots poured over the terraces, a crown, lianas.
 const FX=-4.6,FZ=-4.4,top=YT+3.4;for(let k=0;k<7;k++){const a=k/7*Math.PI*2;let q:V3=[FX+Math.cos(a)*.6,top+4,FZ+Math.sin(a)*.6];for(let j=1;j<=8;j++){const y=top+4-j*.95,tw=a+j*.35,p:V3=[FX+Math.cos(tw)*(.55+.05*j),y,FZ+Math.sin(tw)*(.55+.05*j)];roots.rod(q,p,.26-.012*j,8);q=p;}}
 for(let k=0;k<11;k++){const a=k/11*Math.PI*1.6+Math.PI*.55,dx=Math.cos(a),dz=Math.sin(a);let q:V3=[FX+dx*.7,YT+.2+.3*(k%3),FZ+dz*.7],r=.2-.008*k;for(let j=0;j<12;j++){const d=Math.hypot(q[0],q[2]),tier=Math.min(4,Math.floor(q[1]/TH)),edge=TIERS[Math.max(0,tier)],out=Math.max(Math.abs(q[0]),Math.abs(q[2]));let p:V3=[q[0]+dx*.85+(noise(k,j,1)-.5)*.5,q[1],q[2]+dz*.85+(noise(k,j,2)-.5)*.5];const o=Math.max(Math.abs(p[0]),Math.abs(p[2]));if(o>edge-.1&&q[1]>.3)p=[p[0],Math.max(0,q[1]-TH*.95),p[2]];else p=[p[0],Math.max(.05,tier*TH+(out>edge?0:.08)),p[2]];void d;roots.rod(q,p,r,7,r*.93);r*=.93;q=p;if(q[1]<=.06&&j>5)break;}}
 const fig=grow('twist'),crown=[spot(FX,top+1.2,FZ,1.5,.4)];many(g,fig.leaves[1],foliage('leaf'),crown);many(g,fig.bark![1],barkOf(),crown);
 for(let k=0;k<9;k++){const a=k*1.9,r=2.4+k%3*1.6,s:V3=[FX+Math.cos(a)*r,top+5+(k%2),FZ+Math.sin(a)*r];liana(green,s,[s[0]+1.2,Math.max(1.4,s[1]-6-k%4),s[2]+1.4],1.2,.03);}
 // ---- Fallen blocks, rocks, a path of flat stones, braziers at the stair.
 for(let i=0;i<26;i++){const a=i*2.4,r=9.5+(i%5)*1.6,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>8&&Math.abs(x)<3)continue;fallen.push(spot(x,.22,z,[.95,.44,.62],a*1.3,(noise(i,3,3)-.5)*.5,(noise(i,4,4)-.5)*.5));}
 rocks(boulders,[[-14.6,6,2,1.6],[15,-4,2.2,1.9],[11.4,11,1.4,1.1],[-11,-13.6,1.8,1.6],[6,-15,1.6,1.3]]);for(let i=0;i<9;i++){const z=Z0+1.6+i*1.25,x=Math.sin(i*1.3)*.5;fallen.push(spot(x,.02,z,[1.1,.12,.8],i*.7));}
 const fire=flames(.6,.85,2.2);fire.group.position.set(1.85,1.02,Z0+.45);const fire2=flames(.6,.85,2.2);fire2.group.position.set(-1.85,1.02,Z0+.45);g.add(fire.group,fire2.group);for(const e of [-1,1])core.box(e*1.85,.95,Z0+.45,.62,.12,.62);
 // ---- Green all round: rain trees, palms, ferns, broad leaves; mist that drifts in the low places.
 jungleTrees(g,[[-17,-10,1.2],[16.6,-12,1.25],[-18.4,3,1.05],[18,-1,1.1],[2,-18.6,1.2]]);
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,[spot(-11.6,0,2.4,.9,1),spot(12,0,-1.6,1,2.2),spot(-5.6,0,17,.85,3)]);
 ferns(g,[[-10,5,2.2],[-9,9,1.8],[10.6,6,2],[9.6,-7.6,2.4],[-11.4,-6,2.2],[-4,11.6,1.6],[4.4,12,1.7],[13,1.8,2],[-13,0,2.1],[3,-11,2],[-3,-11.6,2.4],[7.4,-11.4,1.8],[-7.4,-10.6,2],[11.6,-3,1.6]]);
 many(g,broadLeaves(),petalsOf(),[[-12.6,10,1.6],[12.8,9.4,1.5],[-8.6,-13.6,1.8],[9.4,-13,1.6],[-15.6,-3,1.4],[15.6,1,1.5],[3.6,14.8,1.2],[-3.4,14.6,1.3]].map(([x,z,k])=>spot(x,.02,z,k,x+z)),false);
 const mist=vapour(Array.from({length:26},(_,i)=>{const a=i*2.4,r=10+(i%4)*2.4;return {from:[Math.cos(a)*r,1.1,Math.sin(a)*r] as V3,drift:[.18,.03,.1] as V3,size:1.8,grow:2,life:16+i%5};}),{color:'#e8efe9',thick:.2});g.add(mist.mesh);
 // ---- Materials: stone with moss where rain stays; carving with vines and lichen; the door dark; roots of bark.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};const mossy=washed(weathered(laid('stone',2.2,'#a39f8c',.95),.85,{color:'#3e5a1e',wet:.3}),0,4,.22,'#ffb06a');
 add(core,mossy);add(stair,mossy);many(g,chamfered(.06),mossy,steps);g.add(...stones.meshes(washed(rock({color:'#ffffff',moss:.75,lichen:.5,bump:.06,grain:2.2,glow:.5}),0,4,.2,'#ffb06a')));add(carve,vines(1.2,'#b3ad98',.6));add(dark,new T.MeshStandardMaterial({color:'#0d0e0c',roughness:1}),false);add(roots,barkOf());add(green,new T.MeshStandardMaterial({color:'#3f5a2a',roughness:.85}));
 add(boulders,rock({color:'#8d8b7c',moss:.9,lichen:.4,bump:.06,grain:1.2}));many(g,chamfered(.08),mossy,fallen);
 return {group:g,tick:t=>{fire.time.value=fire2.time.value=t;mist.time.value=t;}};}
