import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,polish,rooms} from '../stuff';
import {many,spot,turned,vapour} from './turned';
import {planks,slates} from './country-kit';
import {TAU,bench,blanket,chalet,face,firs,flames,frame,heap,ice,icicle,icicles,logEnd,logs,rocks,snowRock,snowy,wallOf,type Frame,type Hut} from './wilds-kit';

/**
 * The cheese hut of a high pasture: a small chalet with a balcony; on one side an open kitchen where a copper cauldron of milk hangs
 * from a swinging crane over the fire; on the other a lean-to with racks of round cheeses ripening and a counter with one wheel cut
 * open. A painted sign of a wedge of cheese hangs at the corner; smoke rises from the chimney. Front looks to +z; metres.
 */
export function cheese():Moving{const g=new T.Group(),H:Hut={stone:new Mason(),logs:new Mason(),trim:new Mason(),roof:new Mason(),snow:new Mason(),pane:new Mason(),paint:new Mason(),ends:[],ice:[]},wood=new Mason(),iron=new Mason(),copper=new Mason(),milk=new Mason(),cut=new Mason(),rind=new Mason(),sign=new Mason(),tin=new Mason(),stones=new Mason(),hearth=new Mason(),wheels:T.Matrix4[]=[],stack:T.Matrix4[]=[];
 const X=-.6,Z=-3.2,W=3,D=3.1;chalet(H,{x:X,z:Z,w:6,d:6.2,base:2.3,up:2.5,pitch:.55,over:1,balcony:true,door:true,chimney:-1.4});
 /* A lean-to against a wall: frame u runs out from the wall, the roof falls from yHigh there to yLow at the eave. */
 const lean=(F:Frame,L:number,w0:number,w1:number,yHigh:number,yLow:number,t=.16)=>{const o=(u:number,w:number):V3=>{const a=F.at(u,0,w),b=F.at(0,0,0);return [a[0]-b[0],0,a[2]-b[2]];},top:[V3,V3,V3,V3]=[F.at(L+.35,yLow+t,w1),F.at(L+.35,yLow+t,w0),F.at(0,yHigh+t,w0),F.at(0,yHigh+t,w1)];
  face(H.roof,...top,[...o(.2,0)].map((v,i)=>i===1?1:v) as V3);face(H.trim,F.at(L+.35,yLow,w0),F.at(L+.35,yLow,w1),F.at(0,yHigh,w1),F.at(0,yHigh,w0),[0,-1,0]);face(H.trim,F.at(L+.35,yLow,w1),F.at(L+.35,yLow,w0),F.at(L+.35,yLow+t,w0),F.at(L+.35,yLow+t,w1),o(1,0));
  for(const w of [w0,w1])face(H.trim,F.at(0,yHigh,w),F.at(L+.35,yLow,w),F.at(L+.35,yLow+t,w),F.at(0,yHigh+t,w),o(0,w-(w0+w1)/2));blanket(H.snow,...top,.2,.08);icicles(H.ice,F.at(L+.35,yLow-.02,w1),F.at(L+.35,yLow-.02,w0),L*3+w0);
  const n=Math.max(2,Math.round((w1-w0)/2.4));for(let i=0;i<=n;i++){const w=w0+.15+(w1-w0-.3)*i/n;F.box(H.trim,L-.1,(yLow-.12)/2,w,.18,yLow-.12,.18);}F.box(H.trim,L-.1,yLow-.1,(w0+w1)/2,.2,.2,w1-w0);};
 // ---- The cellar side: racks of cheeses ripening, a counter with a cut wheel.
 const R=frame(X+W,Z,0);lean(R,3.2,-3,3.3,3.15,2.45);for(const y of [.45,1.05,1.65]){R.box(wood,.42,y,0,.6,.05,5.6);for(let i=0;i<9;i++)wheels.push(spot(...R.at(.42+(i%2)*.03,y+.025,-2.5+i*.62),[1+(i%3)*.04,1,1+(i%3)*.04],i));}for(const w of [-2.75,0,2.75])R.box(wood,.42,.95,w,.6,1.9,.06);
 {const G=frame(X+W+1.9,Z+2.7,0);G.box(wood,0,.88,0,1.9,.07,.8);for(const e of [-1,1])for(const f of [-1,1])G.box(wood,e*.85,.43,f*.32,.08,.86,.08);G.box(wood,0,.25,0,1.8,.04,.7);for(let i=0;i<4;i++)stack.push(spot(...G.at(.45,.92+i*.13,0),[1.25,1,1.25],i*.7));
  const c=G.at(-.35,0,.02),q=.3,h=.13,y0=.92,a0=.75;turned(rind,[[0,y0],[q-.02,y0],[q,y0+.02],[q+.008,y0+h/2],[q,y0+h-.02],[q-.02,y0+h],[0,y0+h]],{x:c[0],z:c[2],sides:30,from:a0,to:TAU});for(const [a,s] of [[a0,1],[TAU,-1]] as const){const e:V3=[Math.cos(a)*(q-.01),0,Math.sin(a)*(q-.01)];face(cut,[c[0],y0+.002,c[2]],[c[0]+e[0],y0+.002,c[2]+e[2]],[c[0]+e[0],y0+h-.002,c[2]+e[2]],[c[0],y0+h-.002,c[2]],[s*Math.sin(a),0,-s*Math.cos(a)],[0,0,q,h]);}
}
 // ---- The kitchen side: a hearth of stones, the fire, the copper cauldron on its crane.
 const K=frame(X-W,Z,Math.PI);lean(K,2.9,-3,2.6,3.15,2.5);{const c=K.at(1.4,0,-.2);hearth.box(c[0],.12,c[2],1.9,.24,1.9);for(let i=0;i<9;i++){const a=i/9*TAU;rocks(stones,[[c[0]+Math.cos(a)*.62,c[2]+Math.sin(a)*.62,.15,.14]],.2);}K.box(H.stone,.25,1.1,-.2,.5,2.2,2.4);
  const p=K.at(.55,0,1.15);wood.rod([p[0],.24,p[2]],[p[0],2.45,p[2]],.09,10);const arm=K.at(1.4,0,-.2);wood.rod([p[0],2.2,p[2]],[arm[0],2.2,arm[2]],.07,8);wood.rod([p[0],1.5,p[2]],[(p[0]+arm[0])/2,2.18,(p[2]+arm[2])/2],.05,6);iron.rod([arm[0],2.15,arm[2]],[arm[0],1.75,arm[2]],.015,4);
  const y=.9;turned(copper,[[0,y],[.3,y+.02],[.46,y+.14],[.53,y+.34],[.55,y+.58],[.6,y+.62],[.56,y+.65],[.52,y+.6],[.5,y+.35],[.43,y+.17],[.28,y+.08],[0,y+.06]],{x:arm[0],z:arm[2],sides:32,soft:true});turned(milk,[[.505,y+.5],[0,y+.5]],{x:arm[0],z:arm[2],sides:32});
  iron.rod([arm[0]-.6,y+.62,arm[2]],[arm[0],1.75,arm[2]],.014,4);iron.rod([arm[0]+.6,y+.62,arm[2]],[arm[0],1.75,arm[2]],.014,4);}
 const fire=flames(.55,.7);fire.group.position.copy(new T.Vector3(...K.at(1.4,.24,-.2)));g.add(fire.group);
 // ---- The sign at the corner, a bench, churns, firewood under the eaves.
 {const G=wallOf(frame(X,Z),0),c=G.at(-W-.05,2.9,D+.05);iron.rod(c,[c[0],c[1],c[2]+1.1],.025,6);iron.rod([c[0],c[1]-.45,c[2]],[c[0],c[1]-.02,c[2]+.7],.018,5);for(const z of [.25,.95]){iron.rod([c[0],c[1],c[2]+z],[c[0],c[1]-.18,c[2]+z],.008,4);}const s=(z:number,y:number,e:number):V3=>[c[0]+e*.025,c[1]-.18-y,c[2]+z];sign.quad(s(1.05,.7,1),s(.15,.7,1),s(.15,0,1),s(1.05,0,1),[0,0,1,1]);sign.quad(s(.15,.7,-1),s(1.05,.7,-1),s(1.05,0,-1),s(.15,0,-1),[0,0,1,1]);H.trim.box(c[0],c[1]-.53,c[2]+.6,.04,.78,.98);}
 bench(wood,iron,frame(X,Z),1.5,D+.45,0,1.5);for(let i=0;i<2;i++){const p=[X-1.9+i*.42,Z+D+.45];turned(tin,[[0,0],[.17,0],[.18,.02],[.18,.42],[.13,.51],[.09,.55],[.09,.63],[.115,.65],[.115,.71],[0,.73]],{x:p[0],z:p[1],sides:22});}
 const pile:T.Matrix4[]=[];for(let r=0;r<5;r++)for(let i=0;i<14-r;i++)pile.push(spot(X-1.6+i*.21+r*.1,.11+r*.19,Z-D-.45,[.4,.1+(i*7%3)*.008,.1],Math.PI/2));
 // ---- Snow, rocks, firs, the smoke.
 for(const [x,z,w,d,h] of [[-7.6,-6,1.6,2.4,.42],[7.4,-7,1.8,2,.4],[-6.6,4.6,1.4,1.2,.3],[7.6,4.2,1.2,1.4,.28],[0,-9.4,3,1,.36]] as const)heap(H.snow,x,z,w,d,h);
 rocks(stones,[[-8.6,-1.6,1,.9],[8.8,-2.4,1.1,.95],[-4.4,-9.2,.9,.8]]);firs(g,[[-7.4,-8.4,.62],[6.6,-9.2,.7],[-9.4,2.4,.48],[9.6,1.6,.44]].map(([x,z,s])=>spot(x,.02,z,s,x)));
 const top=frame(X,Z).at(-1.4,0,-D*.3),smoke=vapour(Array.from({length:12},(_,i)=>({from:[top[0],7.2,top[2]] as V3,drift:[.18,.45,.05] as V3,size:.35,grow:1.6,life:8+i%5})),{color:'#d9dde0',thick:.2});g.add(smoke.mesh);
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 const pic=document.createElement('canvas');pic.width=256;pic.height=200;{const c=pic.getContext('2d')!;c.fillStyle='#efe3c4';c.fillRect(0,0,256,200);c.strokeStyle='#6b3d1e';c.lineWidth=10;c.strokeRect(6,6,244,188);c.fillStyle='#f2c64a';c.beginPath();c.moveTo(40,150);c.lineTo(216,150);c.lineTo(216,95);c.lineTo(40,62);c.closePath();c.fill();c.fillStyle='#e0a72e';c.beginPath();c.moveTo(40,62);c.lineTo(216,95);c.lineTo(216,108);c.lineTo(40,74);c.closePath();c.fill();c.fillStyle='#c8902a';for(const [x,y,r] of [[80,118,11],[120,128,8],[160,115,13],[196,132,7],[60,96,6],[140,104,5],[100,140,5]])c.beginPath(),c.arc(x,y,r,0,TAU),c.fill();c.strokeStyle='#8a5a22';c.lineWidth=3;c.strokeRect(40,62,176,88);}
 const pt=new T.CanvasTexture(pic);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;
 const paste=document.createElement('canvas');paste.width=paste.height=128;{const c=paste.getContext('2d')!;c.fillStyle='#f3dd8e';c.fillRect(0,0,128,128);c.fillStyle='#d9bc62';for(let i=0;i<9;i++){c.beginPath();c.arc((i*53)%128,(i*37+20)%128,5+(i%3)*3,0,TAU);c.fill();}}const ct=new T.CanvasTexture(paste);ct.colorSpace=T.SRGBColorSpace;ct.wrapS=ct.wrapT=T.RepeatWrapping;ct.repeat.set(3,3);
 const wheel=new Mason();turned(wheel,[[0,0],[.24,0],[.26,.015],[.268,.06],[.26,.105],[.24,.12],[0,.12]],{sides:28});const rindM=new T.MeshStandardMaterial({color:'#d9a441',roughness:.62});
 add(H.stone,laid('stone',2.2,'#b6afa3',.92));add(H.logs,planks({color:'#80562f',wide:.21,across:true,worn:.15,rough:.9}));add(H.trim,laid('wood',1.6,'#6b4a31',.8));add(H.roof,slates({color:'#6b645c',moss:.25,wide:.3,high:.22}));add(H.snow,snowy());add(H.pane,rooms({wide:.86,high:1.15,deep:3,awake:.9}),false);add(H.paint,planks({color:'#8b2f27',wide:.14,worn:.25}));
 add(wood,laid('wood',1.2,'#b08b62',.8));add(iron,new T.MeshStandardMaterial({color:'#2a2d30',roughness:.5,metalness:.6}));add(copper,polish(new T.MeshStandardMaterial({color:'#c46b3c',roughness:.24,metalness:1})));add(milk,new T.MeshStandardMaterial({color:'#f6f3e8',roughness:.3}),false);add(rind,rindM);add(cut,new T.MeshStandardMaterial({map:ct,roughness:.55}),false);
 add(sign,new T.MeshStandardMaterial({map:pt,roughness:.8}),false);add(tin,polish(new T.MeshStandardMaterial({color:'#d4d9dc',roughness:.24,metalness:.9})));add(stones,snowRock());add(hearth,laid('stone',1.2,'#8f8a82',.95));
 many(g,wheel.mesh(rindM).geometry,rindM,[...wheels,...stack]);many(g,logs(),laid('wood',.8,'#9a7650',.9),pile);many(g,logEnd(),laid('wood',1,'#6b482c',.85),H.ends);many(g,icicle(),ice(),H.ice,false);
 return {group:g,tick:t=>{fire.time.value=t;smoke.time.value=t;}};}
