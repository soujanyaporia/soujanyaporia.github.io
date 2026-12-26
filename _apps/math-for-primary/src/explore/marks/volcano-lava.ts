import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,shining} from '../stuff';
import {bush,foliage} from '../trees';
import {fernClump,petalsOf} from '../blooms';
import {Rock,TAU,blend,crag,firerock,floor,ink,mix,noise,rough,ss,steam,steps,stones,wood,type Puff} from './fire-kit';
import {bar,board,guard,postLamp,scope,seat,timber} from './islands-kit';
import {many,spot} from './turned';

/**
 * Lava Lookout: a lake of lava under a slowly drifting crust, in a horseshoe of layered basalt up to 13 m high. Stairs climb from the gate
 * to a timber deck that stands on the low front bank and reaches out over the edge of the lake. Front looks to +z; metres.
 */
const CZ=-5,OUT=37,DY=3.5,LAKE=.42;
const edgeAt=(a:number)=>17+3.2*rough(Math.sin(a)*1.3+4,2,Math.cos(a)*1.3,3)*2*ss(.5,1.1,Math.abs(a))+1.1*rough(Math.sin(a)*5,1,Math.cos(a)*5,2),highAt=(a:number)=>mix(1.35,10.5+7*rough(Math.sin(a)*1.7,9,Math.cos(a)*1.7,3),ss(.62,1.5,Math.abs(a)));
const outer=(a:number)=>{const c=Math.cos(a);return -CZ*c+Math.sqrt(OUT*OUT-CZ*CZ*(1-c*c));};
export function lava():Moving{const g=new T.Group(),rock=new Rock(),NA=300,I0=20,I1=48,I2=22,NI=I0+I1+I2,heat=new Float32Array((NI+1)*(NA+1));
 const place=(a:number,t:number,rim:number)=>{/* `t` metres behind the shore */const W=highAt(a),D=rim,x0=Math.sin(a),z0=Math.cos(a),r=edgeAt(a)+t,x=x0*r,z=CZ+z0*r,cliff=ss(0,1.2+W*.24,t),back=1-ss(3.2+W*.15,Math.max(8,D-1.5),t);let y=LAKE+W*cliff*back;y=Math.max(y*1,mix(LAKE,.08+.16*noise(x*.35,1,z*.35),ss(1,4,t)));
  /* The way in is level. */const way=ss(18.5,21,z)*ss(9,5,Math.abs(x));y=mix(y,.09,way);const m=ss(0,.8,t)*ss(.2,2.4,y)*(1-way)*(W>3?1:.45),c=crag(x*.9,y*.9+3,z*.9)*1.15*m;return [x+x0*c,Math.max(.07,y+c*.35),z+z0*c] as V3;};
 rock.sheet(NI,NA,(i,j)=>{const a=j/NA*TAU,A=a>Math.PI?a-TAU:a,E=edgeAt(A),q=i*(NA+1)+j;if(i<=I0){const k=(i/I0)**.8,r=E*k,x=Math.sin(a)*r,z=CZ+Math.cos(a)*r;heat[q]=.6+.3*noise(x*.13,5,z*.13)+.1*noise(x*.4,2,z*.4)-.06*ss(.9,1,k);return [x,LAKE+.05*rough(x*.5,1,z*.5,2),z];}
   const D=outer(a)-E,t=i<=I0+I1?.05+6.2*((i-I0)/I1)**1.25:mix(6.25,D,((i-I0-I1)/I2)**1.15),p=place(A,t,D);heat[q]=t<.3?.5:.46*Math.exp(-(p[1]-LAKE)/3.4)*ss(9,1,t);return p;},
  (i,j,p,up)=>{const hot=heat[i*(NA+1)+j],a=noise(p[0]*.25,p[1]*.3,p[2]*.25),b=noise(p[0]*.9,p[1]*.9,p[2]*.9),l=noise(p[0]*.05,p[1]*.75+a,p[2]*.05);let c=blend(ink('#35302e'),ink('#5c5149'),a*.6+l*.5);c=blend(c,ink('#57392d'),.5*ss(.55,.75,l));c=blend(c,ink('#8b7a5a'),.35*ss(.68,.85,b)*ss(3,8,p[1]));const flat=ss(.75,.93,up[1])*ss(.0,.3,.44-hot);c=blend(c,ink('#4a4038'),.5*flat);c=blend(c,blend(ink('#3c4a20'),ink('#66692f'),b),.85*flat*ss(.45,.62,a+.25*ss(20,34,Math.hypot(p[0],p[2]))));c[3]=hot;return c;},{uv:(_i,_j,p)=>[p[0],p[2]]});
 const heightAt=(x:number,z:number)=>{const a=Math.atan2(x,z-CZ),r=Math.hypot(x,z-CZ);return place(a,r-edgeAt(a),outer(a)-edgeAt(a))[1];};
 const S=stones(5,7,2),lie=(x:number,z:number,k:number,i:number,y=heightAt(x,z),h=0)=>rock.put(S[i%5],spot(x,y+k*.12,z,[k,k*.75,k*1.1],i*2.1,.25,.2),(p)=>{const c=blend(ink('#38322f'),ink('#5a4f48'),noise(i,5,5));c[3]=h?h*ss(1.1*k,.0,p[1]-y):0;return c;});
 for(let i=0;i<34;i++){const a=(noise(i*1.7,2,5)-.5)*2.9,r=edgeAt(a)+.6+3.4*noise(i*2.1,7,7),x=Math.sin(a)*r,z=CZ+Math.cos(a)*r,k=.4+.9*noise(i*3.3,4,4)**2;if(Math.abs(x)<5.4)continue;lie(x,z,k,i,undefined,r-edgeAt(a)<1.6?.4:0);}
 for(let i=0;i<26;i++){const a=noise(i*1.9,2,8)*TAU,r=31+4.5*noise(i*2.3,3,3),x=Math.sin(a)*r,z=Math.cos(a)*r;if(z>12&&Math.abs(x)<8)continue;lie(x,z,.4+1.1*noise(i,6,2)**2,i);}
 /* Slabs of old crust that froze at the shore, and two islands. */for(const [x,z,k] of [[-6.5,-8,1.7],[-7.9,-7,1.1],[7.4,-13,1.5],[3.8,2.6,.8]] as const)lie(x,z,k,Math.round(x*3+40),LAKE-.25*k,.46);
 const fire=firerock({flow:.045});g.add(rock.mesh(fire.mat));
 // ---- The deck: piles on the bank, struts under the part that reaches out, railings all round, benches, glasses, a shelter.
 const boards=timber(.16),frame=timber(.2),rail=timber(.1),feet=new Mason(),metal=new Mason(),glow=new Mason(),path=new Mason(),face=new Mason(),W=9,Z0=21.6,Z1=13.4,Z2=9.4;
 floor(boards,frame,-W/2,W/2,Z2,Z0,DY,(x,z)=>z<13.2?null:heightAt(x,z));for(const x of [-W/2+.4,-1.4,1.4,W/2-.4]){bar(frame,[x,1.5,Z1+.1],[x,DY-.3,Z2+.4],.2,.2);frame.box(x,DY-.24,(Z1+Z2)/2,.16,.26,Z1-Z2);}frame.box(0,DY-.4,Z2+.45,W,.2,.2);
 guard(rail,[[1.7,DY,Z0],[W/2-.06,DY,Z0],[W/2-.06,DY,Z2+.06],[-W/2+.06,DY,Z2+.06],[-W/2+.06,DY,Z0],[-1.7,DY,Z0]],{high:1.15,gap:1.7});
 steps(boards,frame,[0,.1,28.4],[0,DY,Z0],3.2,20,rail);
 for(const x of [-2.9,2.9])seat(boards,feet,x,16.4,Math.PI,DY,1.9);scope(metal,-2.2,Z2+.55,Math.PI,DY);scope(metal,2.2,Z2+.55,Math.PI,DY);
 /* The shelter: four posts, a shingled roof over the back of the deck. */{const x0=3.9,z0=20.9,z1=17.7,H=2.5;for(const x of [-x0,x0])for(const z of [z0,z1]){frame.box(x,DY+H/2,z,.18,H,.18);bar(frame,[x,DY+H-.7,z],[x-Math.sign(x)*.7,DY+H-.02,z],.09,.1);}for(const z of [z0,z1])frame.box(0,DY+H+.08,z,x0*2+.7,.2,.16);const roof=timber(.2),n=9,zm=(z0+z1)/2,half=2.35,up=1.05;for(const s of [-1,1])for(let i=0;i<n;i++){const k0=i/n,k1=(i+1)/n+.02,P=(k:number,x:number,o:number):V3=>[x,DY+H+.12+up*k+o,zm+s*half*(1-k)],a=P(k0,-4.7,.05),b=P(k0,4.7,.05),c=P(k1,4.7,.02),d=P(k1,-4.7,.02);s>0?roof.quad(a,b,c,d,[0,i*.27,9.4,i*.27+.27]):roof.quad(b,a,d,c,[0,i*.27,9.4,i*.27+.27]);const e=P(k0,-4.7,.0),f=P(k0,4.7,.0);s>0?roof.quad(e,f,b,a):roof.quad(f,e,a,b);}
  for(const x of [-4.4,-2.2,0,2.2,4.4])for(const s of [-1,1])bar(frame,[x,DY+H+.02,zm+s*half],[x,DY+H+.06+up,zm],.09,.13);roof.box(0,DY+H+.2+up,zm,9.5,.07,.34);for(const s of [-1,1])for(const x of [-4.72,4.72])bar(frame,[x,DY+H+.1,zm+s*half],[x,DY+H+.16+up,zm],.05,.2);
  /* Its ceiling, seen from below. */for(const s of [-1,1]){const a:V3=[-4.65,DY+H+.13,zm+s*half],b:V3=[4.65,DY+H+.13,zm+s*half],c:V3=[4.65,DY+H+.13+up,zm],d:V3=[-4.65,DY+H+.13+up,zm];s>0?boards.quad(b,a,d,c):boards.quad(a,b,c,d);}g.add(roof.mesh(laid('slate',1.6,'#8d7a68',.92)));for(const x of [-2.2,2.2]){metal.rod([x,DY+H+.02,zm],[x,DY+H-.3,zm],.012,5);metal.rod([x,DY+H-.34,zm],[x,DY+H-.28,zm],.13,10,.03);glow.rod([x,DY+H-.46,zm],[x,DY+H-.34,zm],.07,10,.1);}}
 path.sheet(16,6,(i,j)=>{const z=27.9+8.4*i/16;return [(j/6-.5)*(3.6+.5*noise(z,j,2)),.13,z];},(i,j)=>[j*.6,i*.55]);for(const z of [34.6,29.4])for(const x of [-2.5,2.5])postLamp(metal,glow,x,z,.05,2.7);for(const x of [-4.1,4.1])postLamp(metal,glow,x,Z2+.3,DY,2.1);board(rail,face,-4.6,30.6,.35,1.5,.95,.05);
 const add=(m:Mason,k:T.Material,s=true)=>g.add(m.mesh(k,s)),pine=wood();add(boards,pine);add(frame,wood(true));add(rail,pine);add(path,laid('rubble',2.2,'#8d837a',.97),false);add(feet,laid('stone',1.4,'#6d655e',.9));add(metal,new T.MeshStandardMaterial({color:'#2d2a27',roughness:.45,metalness:.6}));add(glow,shining('#ffcf90',1.8,.25),false);
 {/* The board shows how the lake is made: rock, a chamber of lava, the lake on top. */const cv=document.createElement('canvas');cv.width=320;cv.height=200;const x=cv.getContext('2d')!;x.fillStyle='#efe6d4';x.fillRect(0,0,320,200);x.fillStyle='#bfd6df';x.fillRect(12,12,296,70);x.fillStyle='#6b5c50';x.beginPath();x.moveTo(12,96);x.lineTo(90,46);x.lineTo(118,74);x.lineTo(202,74);x.lineTo(232,44);x.lineTo(308,92);x.lineTo(308,188);x.lineTo(12,188);x.fill();for(let i=0;i<4;i++){x.strokeStyle=i%2?'#7d6c5e':'#594b41';x.lineWidth=5;x.beginPath();x.moveTo(12,118+i*20);x.quadraticCurveTo(160,104+i*20,308,116+i*20);x.stroke();}x.fillStyle='#d9481a';x.beginPath();x.moveTo(116,72);x.lineTo(204,72);x.lineTo(186,88);x.lineTo(168,92);x.lineTo(172,146);x.lineTo(148,146);x.lineTo(152,92);x.lineTo(132,88);x.fill();x.beginPath();x.ellipse(160,162,76,24,0,0,7);x.fill();x.fillStyle='#f6a13a';x.beginPath();x.ellipse(160,164,48,12,0,0,7);x.fill();const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;add(face,new T.MeshStandardMaterial({map:t,roughness:.6}),false);}
 // ---- The first plants on young rock: ferns in the cracks, low bushes on the outer slopes.
 const ferns:T.Matrix4[]=[],shrubs:T.Matrix4[]=[];for(let i=0;i<150;i++){const a=noise(i*1.37,3,3)*TAU*1.7,r=24+12.5*noise(i*2.71,5,1),x=Math.sin(a)*r,z=Math.cos(a)*r,A=Math.atan2(x,z-CZ);if((z>8&&Math.abs(x)<5.6)||Math.hypot(x,z-CZ)<edgeAt(A)+4)continue;(i%5?shrubs:ferns).push(spot(x,heightAt(x,z)-.1,z,(i%5?.45:.8)+.6*noise(i,9,4),i*1.9));}for(const [x,z] of [[-3.6,32],[3.7,31.2],[-6.4,33.4],[6.6,29],[-5.6,24.6],[5.8,23.8]] as const)ferns.push(spot(x,.08,z,1.1+.3*noise(x,1,z),x));
 many(g,bush().leaves[1],foliage('bush'),shrubs);many(g,fernClump()[2],petalsOf(),ferns,false);
 // ---- Thin fumes over the lake and from two vents in the wall.
 const puffs:Puff[]=[];for(let i=0;i<26;i++){const a=noise(i,1,1)*TAU,r=13*Math.sqrt(noise(i,2,2));puffs.push({from:[Math.sin(a)*r,LAKE+.3,CZ-2+Math.cos(a)*r],drift:[.3,.55+.3*noise(i,3,3),-.15],size:1.6,grow:5,life:11,thick:.13,pale:.85});}for(const [x,z] of [[-20,-9],[15,-21.5]] as const)for(let i=0;i<9;i++)puffs.push({from:[x,heightAt(x,z)-.2,z],drift:[.35,.9,-.1],size:.5,grow:3,life:7,thick:.3});
 const fume=steam(puffs,{glow:'#5c1c06'});g.add(fume.mesh);
 return {group:g,tick:t=>{fire.time.value=t;fume.time.value=t;}};}
