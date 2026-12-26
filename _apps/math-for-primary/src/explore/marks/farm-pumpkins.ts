import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {bush,foliage} from '../trees';
import {crafted} from './homes-parts';
import {chamfered,dice,fence,leaded,many,Mason,meadow,planks,put,slates,strawy,tufts} from './country-kit';
import {bench,crate,fieldGate,hut,lampGlass,lantern,lobed,postLamp,puddles,pumpkin,scatter} from './farlands-kit';

/**
 * A pumpkin patch at harvest: ridges of earth with straw laid along them, big leaves on long stalks, and pumpkins of every size,
 * orange, pale and green, lying among them. In front, a little open stall with pumpkins stacked on bales of straw; a track with
 * puddles comes in through a gate. Front to +z; metres.
 */
const RIM=15.2;
export function pumpkins():Moving{const g=new T.Group(),r=dice(71),wood=new Mason(true),frame=new Mason(true),board=new Mason(),tiles=new Mason(),pane=new Mason(),trim=new Mason(true),iron=new Mason(),glow=new Mason(),straw=new Mason(),vine=new Mason();
 // ---- The patch: a ridge every 2.4 m, straw along it, a vine that wanders, leaves, and pumpkins where the flowers were.
 const patch=(x:number,z:number)=>Math.hypot(x,z)<13.6&&!(Math.abs(x)<5.4&&z>5.2)&&Math.abs(x)>1.2,fruit:T.Matrix4[]=[],ink:T.Color[]=[],leaves:T.Matrix4[]=[],tones=['#e2731c','#d9651a','#ec8a2a','#c95a16','#e2731c','#d9651a','#e8d9b8','#a9b6a4','#5f7a3c'];
 for(let x=-12;x<=12.1;x+=2.4){if(Math.abs(x)<1.3)continue;let last:[number,number,number]|null=null;for(let z=-13.4;z<13.4;z+=.5){const wx=x+.35*Math.sin(z*.9+x),wz=z;if(!patch(wx,wz)){last=null;continue;}const p:[number,number,number]=[wx,.14,wz];if(last)vine.rod(last,p,.018,5);last=p;
   straw.quad([wx-.5,.115,wz+.27],[wx+.5,.115,wz+.27],[wx+.5,.115,wz-.27],[wx-.5,.115,wz-.27],[0,wz,1,wz+.54]);
   for(let k=0;k<4;k++){const a=r()*6.283,q=.15+r()*1.0,s=.95+r()*.7;leaves.push(put(wx+Math.cos(a)*q,.1,wz+Math.sin(a)*q,r()*6.283,s,s*(.45+r()*.4),s,(r()-.5)*.6,(r()-.5)*.6));}
   if(r()<.36){const k=.26+r()**1.6*.36,c=tones[Math.floor(r()*tones.length)];fruit.push(put(wx+(r()-.5)*.6,.1,wz+(r()-.5)*.3,r()*6.283,k,k*(.85+r()*.3),k,(r()-.5)*.15,(r()-.5)*.15));ink.push(new T.Color(c).multiplyScalar(.85+r()*.25));}}}
 // ---- The stall: open to the yard, bales in steps with pumpkins on them, crates of small ones, a lantern.
 const L=hut({frame,board,roof:tiles,pane,trim,iron},{x:-5.6,z:9.4,turn:.35,w:4.4,d:2.4,eave:2.3,rise:.8,open:true,gaps:[{side:3,u0:-.4,u1:.4,y0:1.1,y1:1.7}]}),bales:T.Matrix4[]=[];
 const bale=(p:[number,number,number],t:number)=>bales.push(put(p[0],p[1],p[2],t+(r()-.5)*.08,1.0,.42,.5)),show=(p:[number,number,number],k:number)=>{fruit.push(put(p[0],p[1],p[2],r()*6.283,k,k*(.85+r()*.2),k));ink.push(new T.Color(tones[Math.floor(r()*6)]).multiplyScalar(.9+r()*.2));};
 for(const [u,o,y] of [[-1.4,.4,.3],[0,.4,.3],[1.4,.4,.3],[-.7,-.25,.3],[.7,-.25,.3],[-.7,-.25,.72],[.7,-.25,.72]] as const){const p=L(u,y,o);bale(p,.35);for(const e of [-.25,.25]){const q=L(u+e,y+.21,o);show(q,.3+r()*.12);}}
 for(const [x,z,t] of [[-1.6,11.6,.3],[1.9,12.2,-.4],[-2.6,12.4,.9]] as const){bale([x,.31,z],t);for(const e of [-.28,.28])show([x+Math.cos(t)*e,.52,z-Math.sin(t)*e],.34+r()*.1);}
 const crates:T.Matrix4[]=[],small:T.Matrix4[]=[];for(const [u,o] of [[-1.7,1.5],[-1.15,1.55],[1.6,1.5]] as const){const p=L(u,.1,o);crates.push(put(p[0],p[1],p[2],.35));for(const e of [-.12,.12])small.push(put(p[0]+Math.cos(.35)*e,p[1]+.24,p[2]-Math.sin(.35)*e,r()*6,.13+r()*.03));}
 for(const u of [-1.2,1.2]){const p=L(u,0,.6);iron.rod([p[0],2.05,p[2]],[p[0],2.2,p[2]],.008,4);lantern(iron,glow,p[0],1.58,p[2]);}frame.box(...L(-1.2,2.2,0),.12,.16,2.4,.35);frame.box(...L(1.2,2.2,0),.12,.16,2.4,.35);
 // ---- The fence, the gate swung back, a lamp and a bench by the track; a hedge behind.
 const arc=(a0:number,a1:number,n:number)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [Math.sin(a)*RIM,Math.cos(a)*RIM] as [number,number];}),gap=Math.asin(1.95/RIM);
 fence(wood,arc(gap,1.85,9),{high:1.15,step:2.2});fence(wood,arc(-gap,-1.85,9),{high:1.15,step:2.2});fieldGate(wood,iron,-1.81,Math.sqrt(RIM*RIM-1.95**2),0,2.75,3.6);postLamp(wood,iron,glow,2.7,14.4,-Math.PI/2);bench(wood,iron,4.2,9.6,-.4);
 const hedge:T.Matrix4[]=[];for(let a=1.9;a<Math.PI*2-1.9;a+=.085){const q=RIM+(r()-.5)*.4,k=1.05+r()*.3;hedge.push(put(Math.sin(a)*q,-.05,Math.cos(a)*q,r()*6,k,1.3+r()*.4,k));}
 // ---- The ground: dark earth in ridges, ruts and puddles in the yard, grass round about.
 g.add(meadow(RIM+.8,'float f=step(length(p),13.9)*(1.-step(5.,p.y)*step(abs(p.x),5.6));float ridge=.6+.4*smoothstep(.2,.9,abs(fract((p.x+1.2)/2.4)-.5)*2.);float lane=smoothstep(4.5,6.,p.y)*smoothstep(.62,.3,abs(abs(p.x)-.82));float yard=smoothstep(1.,.75,length((p-vec2(-1.,9.6))/vec2(5.2,3.)));return max(max(f*ridge,lane),yard*.9);',undefined,26,80));
 g.add(puddles([[.82,13.4,.4,2,Math.PI/2],[-.8,11.6,.34,1.8,Math.PI/2],[1.3,8.4,.6,1.5,.4]]));
 const grass:[number,number,number][]=[];for(const [x,z] of scatter(420,0,RIM+.6,(x,z)=>!patch(x,z)&&Math.hypot(x+1,z-9.6)>4&&!(Math.abs(Math.abs(x)-.82)<.5&&z>5),6))grass.push([x,z,.22+r()*.3]);g.add(tufts(grass,.2));
 // ---- Materials.
 const P=pumpkin(),skin=new T.MeshStandardMaterial({color:'#ffffff',roughness:.5,envMapIntensity:.8});skin.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRib;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRib=uv;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRib;').replace('#include <color_fragment>','#include <color_fragment>\n{float rib=pow(abs(sin(vRib.x*31.416)),.5),sp=fract(sin(dot(floor(vRib*vec2(160.,40.)),vec2(12.9,78.2)))*43758.5);diffuseColor.rgb*=.78+.26*rib+.06*sp;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.36,.2),smoothstep(.12,0.,vRib.y)*.6);}');};skin.customProgramCacheKey=()=>'pumpkin';
 const leafMat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.66,side:T.DoubleSide}),leafInk=leaves.map(()=>new T.Color('#2f4f1a').lerp(new T.Color('#56742c'),r()*.7));
 const bg=chamfered(.06);{const u=bg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*.5,u.getX(i));}const hay=strawy();
 g.add(many(P.body,skin,fruit,true,ink),many(P.stalk,new T.MeshStandardMaterial({color:'#6b6a3c',roughness:.85}),fruit,false),many(P.body,skin,small,true,small.map(()=>new T.Color('#e88a2a'))),many(lobed(),leafMat,leaves,true,leafInk),many(bg,hay,bales,true),many(crate(),planks({color:'#b89a72',wide:.1,worn:.2}),crates,true),many(bush().leaves[0],foliage('bush'),hedge,true),
  vine.mesh(new T.MeshStandardMaterial({color:'#4f6a2a',roughness:.8})),straw.mesh(crafted('strewn','float e=min(vAt.x,1.-vAt.x),n=fb3(vOwn*2.6),a=fb3(vec3(vOwn.x*70.+vOwn.z*20.,vOwn.z*6.,1.)),b=fb3(vec3(vOwn.z*70.-vOwn.x*25.,vOwn.x*6.,2.));if(e<.06+.3*n*n)discard;c=mix(vec3(.36,.27,.12),vec3(.64,.5,.26),max(a,b))*(.7+.35*n);ro=.95;bump=max(a,b)*.01;',{rough:.95}),false),wood.mesh(planks({color:'#8c7f6c',wide:.18,worn:.3,bare:'#a39a8a'})),frame.mesh(planks({color:'#7a6650',wide:.14,worn:.3})),board.mesh(planks({color:'#7a3324',wide:.2,across:true,gap:.004,worn:.3,bare:'#8c8271'})),trim.mesh(planks({color:'#e8e4d8',wide:.12,worn:.25})),tiles.mesh(slates({color:'#8f4b33',wide:.26,high:.24,moss:.45,vary:.55})),pane.mesh(leaded({size:60,night:1.9}),false),iron.mesh(new T.MeshStandardMaterial({color:'#2b2a29',roughness:.5,metalness:.7})),glow.mesh(lampGlass(),false));
 return {group:g};}
