import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {laid,polish} from '../stuff';
import {ripples} from '../../game3d/real/kit';
import {barkOf,bush,foliage,grow} from '../trees';
import {boulder,dice,flat,joined,many,Mason,Masonry,meadow,planks,put,rock,tufts} from './country-kit';
import {bench,blooms,lampGlass,lantern,scatter,spikes} from './farlands-kit';

/**
 * An old packhorse bridge of rough stone: one wide arch of dressed voussoirs over a brook, a hump-backed way of cobbles between
 * low parapets with coping stones. The brook runs clear over stones between grassy banks with reeds and flag irises; a willow
 * leans over the water. Front to +z, the brook runs across along x; metres.
 */
const H=1.4,SPAN=6.4,CROWN=2.4,DECK=3.05,HALF=1.6,zs=(x:number)=>.6*Math.sin(x*.22),bank=(x:number,z:number)=>{const t=Math.min(1,Math.max(0,(Math.abs(z-zs(x))-1.7)/2.7));return t*t*(3-2*t);},
 lift=(x:number,z:number)=>{const r=Math.hypot(x,z),e=(a:number,b:number,v:number)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};return H*bank(x,z)*(1-e(10.8,13.9,r))+.6*e(9.5,12.4,Math.abs(x))*(1-bank(x,z))*(1-e(12.6,14,r));},
 deck=(u:number)=>{const a=Math.abs(u);return a<3.4?DECK-.04*a*a:DECK-.04*3.4*3.4-(a-3.4)/3.6*(DECK-.04*11.56-H-.1);},WL=.44;
export function bridge2():Moving{const g=new T.Group(),r=dice(23),stone=new Masonry(['#9d9686','#8f897c','#aaa392','#857f73','#a1937c'],19,.008),core=new Mason(),cob=new Mason(),wood=new Mason(true),iron=new Mason(),glow=new Mason();
 // ---- The two faces of the bridge, each laid in strips that follow the hump of the road; the arch is cut through with its voussoirs.
 const L=7,S2=SPAN/2,RISE=1.6,SPRING=CROWN-RISE,curve=(u:number)=>Math.abs(u)>=S2?-1:SPRING+RISE*Math.sqrt(1-(u/S2)**2),vault=new Mason();
 for(const [e,turn] of [[1,Math.PI/2],[-1,-Math.PI/2]] as const){const f=flat(e*HALF,0,turn),n=Math.round(L*2/.7);for(let i=0;i<n;i++){const u0=-L+i*L*2/n,u1=u0+L*2/n,top=deck((u0+u1)/2)+.92,inSpan=u1>-S2&&u0<S2,ay=inSpan?Math.max(curve(Math.max(u0,-S2+.001)),curve(Math.min(u1,S2-.001)))+.02:-1,lo=inSpan?Math.min(curve(Math.max(u0,-S2+.001)),curve(Math.min(u1,S2-.001))):-.2;
   stone.lay(f,u0,u1,-.2,top,{holes:ay>0?[{u0:Math.max(u0,-S2),u1:Math.min(u1,S2),y0:-.3,y1:ay}]:[],high:.27,wide:.55,rough:2});core.quad(f.at(u0,lo,-.05),f.at(u1,lo,-.05),f.at(u1,top,-.05),f.at(u0,top,-.05));core.quad(f.at(u0,top,-.01),f.at(u1,top,-.01),f.at(u1,top,-.4),f.at(u0,top,-.4));}
  /* The voussoirs: dressed stones round the arch, each turned to its middle. */const K=19;for(let k=0;k<K;k++){const a0=Math.PI*k/K,a1=Math.PI*(k+1)/K,P=(a:number):[number,number]=>[Math.cos(a)*S2,SPRING+Math.sin(a)*RISE],[ua,ya]=P(a0),[ub,yb]=P(a1),um=(ua+ub)/2,ym=(ya+yb)/2,len=Math.hypot(ub-ua,yb-ya),nx=-(yb-ya)/len,ny=(ub-ua)/len,t=k%2?.42:.34;stone.cube(f.at(um-nx*t/2,ym-ny*t/2,.02),len*1.04,t,.5,turn,Math.atan2(yb-ya,ub-ua));}
  /* The parapet's inner face, and its coping of stones set on edge. */const fi=flat(e*(HALF-.42),0,turn+Math.PI);for(let i=0;i<n;i++){const u0=-L+i*L*2/n,u1=u0+L*2/n,d=deck((u0+u1)/2);stone.lay(fi,-u1,-u0,d-.05,d+.92,{high:.3,wide:.5});}
  for(let i=0;i<48;i++){const u=-L+.15+i*(L*2-.3)/47,d=deck(u),k=(deck(u+.05)-deck(u-.05))/.1;stone.cube(f.at(u,d+1.06,-.21),.27,.3,.5,turn,Math.atan(k),0);}}
 vault.sheet(24,2,(i,j)=>{const a=Math.PI*i/24;return [(j-1)*HALF,SPRING+Math.sin(a)*RISE,Math.cos(a)*S2];},(i,j)=>{const a=Math.PI*i/24;return [a*2,(j-1)*HALF];});
 // ---- The road over it: cobbles between the parapets, kerb stones along the foot of each.
 cob.sheet(56,1,(i,j)=>{const u=-L+L*2*i/56;return [(j?1:-1)*(HALF-.42),deck(u)+.02,u];},(i,j)=>{const u=-L+L*2*i/56;return [(j?1:-1)*(HALF-.42),u];});
 // ---- The brook: clear water over a stony bed, boulders in the stream, reeds and irises on the banks, a willow, a bench, a lamp.
 const wave=ripples();wave.repeat.set(.25,.25);const water=new Mason();water.sheet(44,2,(i,j)=>{const x=-11+22*i/44;return [x,WL,zs(x)+(j-1)*2.35];},(i,j)=>{const x=-11+22*i/44;return [x,zs(x)+(j-1)*2.35];},true);
 const rocks:T.BufferGeometry[]=[];for(let i=0;i<26;i++){const x=-10+r()*20,s=.25+r()*.45;if(Math.abs(x)<2.2)continue;rocks.push(boulder(s*1.3,s*.8,s,300+i,{cut:[6,5,5],round:4}).applyMatrix4(put(x,.05,zs(x)+(r()-.5)*3,r()*6,1)));}
 for(let i=0;i<30;i++){const x=-12+r()*24,side=r()<.5?-1:1,z=zs(x)+side*(2.4+r()*1.2),s=.3+r()*.5;if(Math.abs(x)<2.4)continue;rocks.push(boulder(s*1.4,s*.7,s,400+i,{cut:[6,5,5],round:4}).applyMatrix4(put(x,lift(x,z)-.12,z,r()*6,1)));}
 const grass:[number,number,number,number][]=[],irises:[number,number,string,number][]=[];for(let i=0;i<260;i++){const x=-11.5+r()*23,side=r()<.5?-1:1,z=zs(x)+side*(1.9+r()*.9);if(Math.abs(x)<HALF+.3)continue;grass.push([x,z,.8+r()*.7,lift(x,z)]);if(i%5===0)irises.push([x+.1,z,r()<.7?'#e8c21c':'#6c56b8',.9+r()*.2]);}
 for(const [x,z] of scatter(520,0,14,(x,z)=>bank(x,z)>.6&&Math.abs(x)>HALF+.8,7))grass.push([x,z,.2+r()*.3,lift(x,z)]);g.add(tufts(grass,.1));
 const fl=blooms(scatter(260,0,13.6,(x,z)=>bank(x,z)>.8&&Math.abs(x)>HALF+1,9).map(([x,z],i)=>[x,z,i%4?'#f6f3ea':'#f2c41c',1,lift(x,z)+.06] as [number,number,string,number,number]));g.add(fl);
 const ir=spikes(irises,6);{const m=new T.Matrix4(),v=new T.Vector3();for(let i=0;i<ir.count;i++){ir.getMatrixAt(i,m);v.setFromMatrixPosition(m);m.elements[13]=lift(v.x,v.z)+.02;ir.setMatrixAt(i,m);}}g.add(ir);
 const willow=grow('round'),at=[put(-6.5,lift(-6.5,-4.6)-.1,-4.6,2.4,1.05,1.1,1.05,.12,-.08),put(8.6,lift(8.6,5.6)-.1,5.6,.6,.9)];g.add(many(willow.bark![0],barkOf(),at,true),many(willow.leaves[0],foliage('leaf'),at,true));
 const bushes:T.Matrix4[]=[];for(const [x,z] of [[-10,6],[-9,-7.6],[6.2,-8.4],[10.6,-2.6],[4,8.8]])bushes.push(put(x,lift(x,z)-.05,z,r()*6,1.2,1.1,1.2));
 bench(wood,iron,4.4,6.4,-2.6,1.7,lift(4.4,6.4));
 {const y0=lift(-2.4,8),x=-2.4,z=8;wood.box(x,y0+1.45,z,.14,2.9,.14);iron.rod([x,y0+2.75,z],[x+.5,y0+2.75,z],.02,6);lantern(iron,glow,x+.5,y0+2.27,z);}
 g.add(meadow(14.4,'float d=abs(p.x);return smoothstep(1.4,1.,d)*step(4.6,abs(p.y));',lift,40,110));
 // ---- Materials.
 const wet=polish(new T.MeshStandardMaterial({color:'#4b5a50',roughness:.04,metalness:.2,normalMap:wave,normalScale:new T.Vector2(.35,.35),envMapIntensity:1.2,transparent:true,opacity:.86}));
 g.add(...stone.meshes(rock({color:'#ffffff',lichen:.5,moss:.55,bump:.06,grain:2})),core.mesh(new T.MeshStandardMaterial({color:'#5b564d',roughness:.95})),vault.mesh(rock({color:'#8d877b',moss:.5,grain:2})),cob.mesh(laid('cobble',1.6,'#a79f92',.9)),water.mesh(wet,false),joined(rocks,rock({color:'#8f8a80',moss:.7,lichen:.3})),many(bush().leaves[0],foliage('bush'),bushes,true),wood.mesh(planks({color:'#8f7a60',wide:.14,worn:.3})),iron.mesh(new T.MeshStandardMaterial({color:'#24282a',roughness:.5,metalness:.7})),glow.mesh(lampGlass(),false));
 return {group:g,tick:t=>{wave.offset.set(t*.12,0);}};}
