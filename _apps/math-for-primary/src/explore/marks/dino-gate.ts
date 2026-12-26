import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {barkOf,bush,foliage,grow} from '../trees';
import {fernClump,petalsOf} from '../blooms';
import {palm,palmBark,palmLeaf} from '../palms';
import {Rock,TAU,blend,firerock,ink,lash,log,mix,noise,rope,rough,ss,stones,wood} from './fire-kit';
import {flames,timber} from './islands-kit';
import {many,spot} from './turned';

/**
 * Dino Gate: two towers of whole tree trunks on feet of piled stone, ten metres high, joined by two great logs. Between them hangs a slab
 * with the footprint of a dinosaur. The heavy doors stand open; sharpened logs run off into the jungle on both sides; fire baskets light
 * the way at night. Front looks to +z; metres.
 */
const FIRES:V3[]=[[-3.95,3.05,3.3],[3.95,3.05,3.3],[-5.1,8.75,.75],[5.1,8.75,.75]];
const warm=(p:V3)=>{let h=0;for(const f of FIRES)h=Math.max(h,.3*Math.exp(-Math.hypot(p[0]-f[0],p[1]-f[1],p[2]-f[2])/1.5));return h;};
/** The footprint: three long toes and a heel, as a depth from 0 to 1. */
const print=(x:number,y:number)=>{const e=(cx:number,cy:number,a:number,b:number,t:number)=>{const c=Math.cos(t),s=Math.sin(t),u=(x-cx)*c+(y-cy)*s,v=-(x-cx)*s+(y-cy)*c,k=1-.35*v/b;return Math.hypot(u/(a*k),v/b);};return ss(1.12,.8,Math.min(e(0,-.36,.3,.34,0),e(0,.3,.17,.56,0),e(-.36,.12,.15,.48,.62),e(.36,.12,.15,.48,-.62)));};
export function gate():Moving{const g=new T.Group(),rock=new Rock(),R=13.5,land=(x:number,z:number)=>.08+.2*noise(x*.3,2,z*.3)*ss(3,6,Math.abs(x))-.035*Math.exp(-(((Math.abs(x)-.95)/.22)**2))*(1+.5*rough(z*.8,1,x));
 rock.sheet(70,130,(i,j)=>{const a=j/130*TAU,r=R*(i/70)**.85,x=Math.sin(a)*r,z=Math.cos(a)*r;return [x,land(x,z),z];},(_i,_j,p)=>{const a=noise(p[0]*.5,4,p[2]*.5),b=noise(p[0]*1.9,4,p[2]*1.9),way=ss(3.4,2.2,Math.abs(p[0])+(a-.5)*1.6);let c=blend(ink('#3f4d20'),ink('#69723a'),b);c=blend(c,blend(ink('#7d6248'),ink('#a18463'),b),way*.95);c=blend(c,ink('#5c4633'),.45*way*Math.exp(-(((Math.abs(p[0])-.95)/.3)**2)));c[3]=warm(p)*.8;return c;});
 // ---- Feet of piled stone, course by course, each stone set on the joint below.
 const S=stones(6,5,21),block=(x:number,y:number,z:number,w:number,h:number,d:number,turn:number,i:number)=>rock.put(S[i%6],spot(x,y,z,[w,h,d],turn,.05*Math.sin(i*3),.05*Math.cos(i*5)),(p,up)=>{const c=blend(blend(ink('#5a5149'),ink('#8d8172'),noise(i*1.7,3,3)),ink('#55632f'),.7*ss(.6,.95,up[1]+.35*(noise(p[0]*1.7,p[1],p[2]*1.7)-.5)));c[3]=warm(p);return c;});
 let n=0;for(const e of [-1,1]){for(let k=0;k<4;k++){const m=9-k,rad=1.72-k*.17;for(let i=0;i<m;i++){const a=(i+k*.5)/m*TAU;block(e*5.1+Math.sin(a)*rad,.3+k*.52,Math.cos(a)*rad*.95,.72,.42,.6,a,n++);}}block(e*5.1,2.15,0,1.45,.35,1.4,1,n++);}
 /* Pillars for the fire baskets in front. */for(const e of [-1,1]){for(let k=0;k<5;k++)for(let i=0;i<3;i++){const a=(i+k*.5)/3*TAU;block(e*3.95+Math.sin(a)*.3,.22+k*.44,3.3+Math.cos(a)*.3,.42,.31,.4,a,n++);}block(e*3.95,2.42,3.3,.62,.16,.6,.4,n++);}
 // ---- Trunks: three to a tower, two across, braces, a comb of points on top.
 const L=(a:V3,b:V3,r:number,r2:number,i:number,o={})=>log(rock,a,b,r,r2,i,{glow:warm,...o});
 for(const e of [-1,1]){L([e*4.55,.2,.62],[e*4.45,9.9,.5],.5,.4,e+3,{point:.7});L([e*5.95,.2,.5],[e*5.75,9.2,.42],.46,.38,e+6,{point:.7});L([e*5.2,.2,-.75],[e*5.1,9.5,-.55],.5,.4,e+9,{point:.7});L([e*4.2,3.2,-.55],[e*6.3,6.3,-.5],.2,.17,e+12,{sides:12});}
 L([-7.5,7.25,1.05],[7.3,7.35,1.02],.46,.4,20);L([-6.9,8.5,-.02],[7.1,8.42,.02],.4,.36,23);L([-6.6,6.9,-1.1],[6.7,7,-1.1],.33,.3,26);for(const e of [-1,1])L([e*4.3,5.1,.55],[e*2.7,7.05,.9],.2,.17,30+e,{sides:12});for(let i=0;i<9;i++){const x=-3.4+i*.85;L([x,7.55,.45],[x+.05*Math.sin(i*4),9.55+.35*Math.sin(i*2.3)-.03*x*x,.4],.17,.14,40+i,{point:.35,sides:12});}
 // ---- The palisade, bent back into the jungle.
 for(const e of [-1,1])for(let i=0;i<15;i++){const k=i/14,x=e*(7.2+5*k),z=-.2-2.6*k*k,h=4.4+.5*Math.sin(i*2.7)+.4*Math.sin(i*1.1+e);L([x,-.1,z],[x+.06*Math.sin(i*5),h,z+.05*Math.cos(i*3)],.215,.18,60+i+e*20,{point:.45,sides:12,rows:6});}
 for(const e of [-1,1])for(const y of [1.2,3.3])for(let i=0;i<3;i++){const P=(k:number):V3=>[e*(7+5.2*k),y,-.52-2.6*k*k];L(P(i/3),P((i+1)/3+.03),.1,.1,100+i+y,{sides:8,rows:3});}
 // ---- The slab with the footprint, its edges broken; it hangs in front of the logs.
 {const NX=64,NY=48,at=(i:number,j:number,f:number):V3=>{const u=j/NX*2-1,v=i/NY*2-1,s=1+.05*rough(u*2.4+3,v*2.4,1,3),edge=Math.max(Math.abs(u),Math.abs(v)),x=u*1.75*s*(1-.05*v*v),y=v*1.3*s*(1-.08*u*u);return [x,6.55+y,1.72+f*(.17*(1-ss(.86,1,edge)**2*.95)+.045*rough(x*2.2,y*2.2,2,4)-(f>0?.13*print(x*.98,(y+.03)*.98):0))];};
  for(const f of [1,-1])rock.sheet(NY,NX,(i,j)=>at(i,j,f),(_i,_j,p)=>{const x=p[0],y=p[1]-6.55,d=f>0?print(x*.98,(y+.03)*.98):0,b=noise(x*1.6,y*1.6,4);const c=blend(blend(ink('#857868'),ink('#b0a18a'),b),ink('#3f352c'),.8*d);c[3]=warm(p)*.6;return c;},{flip:f>0});}
 const fire=firerock({glow:'#ff9440'});g.add(rock.mesh(fire.mat));
 // ---- Ropes, doors, fire baskets.
 const cord=new Mason(),boards=timber(.3),iron=new Mason();for(const e of [-1,1]){for(const [x,y,z] of [[4.47,7.28,.52],[5.78,7.3,.45]] as const){lash(cord,[e*x,y+.62,z],[0,1,0],.48,4,.04);lash(cord,[e*x,y-.6,z],[0,1,0],.52,4,.04);}lash(cord,[e*4.95,7.3,1.04],[1,0,0],.5,5,.04);lash(cord,[e*5.12,8.46,0],[1,0,0],.45,5,.04);for(const x of [.95])lash(cord,[e*x,7.3,1.03],[1,0,0],.5,3,.035);}
 for(const x of [-1.15,1.15]){iron.box(x,7.42,1.935,.14,.95,.03);iron.box(x,7.9,1.45,.14,.03,1);iron.box(x,7.62,.96,.14,.56,.03);for(const y of [7.05,7.4,7.75])iron.rod([x,y,1.94],[x,y,1.975],.035,8,.02);}
 for(const e of [-1,1]){/* A leaf of the door, folded back: planks, a frame, straps and studs of iron. */const X=e*3.85,t=e*1.32,c=Math.cos(t),s=Math.sin(t),P=(u:number,o:number):[number,number]=>[X-e*u*c+o*s,.1+e*u*s*1-.1+o*c];const put=(m:Mason,u:number,y:number,o:number,w:number,h:number,d:number)=>{const [x,z]=P(u,o);m.box(x,y,-Math.abs(z)*1,w,h,d,-t);};for(let i=0;i<9;i++)put(boards,.2+i*.345,2.55+.05*Math.sin(i*2.9),0,.33,4.7+.1*Math.sin(i*2.9),.12);for(const y of [.75,2.5,4.3]){put(boards,1.58,y,.11,3.1,.26,.1);put(boards,1.58,y,-.11,3.1,.26,.1);put(iron,1.2,y+.0,.175,2.3,.1,.02);put(iron,1.2,y+.0,-.175,2.3,.1,.02);}for(const y of [.75,4.3])iron.rod([X,y-.2,-.0],[X,y+.2,-.0],.07,10);}
 for(const [x,y,z] of FIRES){for(let i=0;i<10;i++){const a=i/10*TAU,q=(r:number,h:number):V3=>[x+Math.sin(a)*r,y+h,z+Math.cos(a)*r];iron.rod(q(.12,-.42),q(.26,-.2),.016,5);iron.rod(q(.26,-.2),q(.33,.12),.016,5);}for(const [r,h] of [[.13,-.42],[.265,-.2],[.33,.1]] as const)iron.sheet(18,5,(i,j)=>{const a=i/18*TAU,b=j/5*TAU,q=r+Math.cos(b)*.02;return [x+Math.sin(a)*q,y+h+Math.sin(b)*.02,z+Math.cos(a)*q];},(i,j)=>[i*.1,j*.1]);iron.rod([x,y-.62,z],[x,y-.4,z],.05,8,.13);for(let i=0;i<6;i++){const a=i*1.1;boards.rod([x+Math.sin(a)*.2,y-.3,z+Math.cos(a)*.2],[x-Math.sin(a)*.17,y+.1+.03*i,z-Math.cos(a)*.17],.045,7);}}
 for(const e of [-1,1])iron.rod([e*5.1,7.5,.72],[e*5.1,8.2,.75],.045,8);
 const blaze=flames(FIRES.flatMap(([x,y,z])=>[spot(x,y-.2,z,1.7),spot(x+.1,y-.18,z+.05,1.25),spot(x-.1,y-.18,z-.04,1.2)]));g.add(blaze.mesh);
 const add=(m:Mason,k:T.Material,s=true)=>g.add(m.mesh(k,s));add(cord,rope());add(boards,wood(true));add(iron,new T.MeshStandardMaterial({color:'#2d2a27',roughness:.55,metalness:.6}));
 // ---- Jungle: ferns at every foot, creepers on the great logs, palms and trees behind the wall.
 const ferns:T.Matrix4[]=[],shrubs:T.Matrix4[]=[],tall:T.Matrix4[]=[],palms:T.Matrix4[]=[];for(const [x,z,k] of [[-3.1,4.1,.9],[3.1,4.2,.95],[-5,3.6,1.2],[5.1,3.5,1.15],[-6.9,2.2,1.3],[7,2,1.35],[-8.6,1.4,1.2],[8.8,1.2,1.1],[-10.6,.4,1.3],[10.5,.6,1.2],[-4.2,6.8,1],[4.4,7.2,1.05],[-7.6,5.2,1.25],[7.8,5.4,1.2],[-3.6,9.6,.8],[3.8,10,.85],[-3.2,-3.6,1],[3.3,-4,1]] as const)ferns.push(spot(x,land(x,z)-.04,z,k,x*3));
 for(let i=0;i<54;i++){const e=i%2?1:-1,x=e*(4.4+8*noise(i*1.3,2,2)),z=mix(-9.5,8.5,noise(i*2.1,3,3));if(Math.hypot(x,z)>12.6||(z>-3.6&&z<2.6)||(z>2.4&&Math.abs(x)<5.6))continue;shrubs.push(spot(x,land(x,z)-.08,z,.55+.6*noise(i,9,4),i*1.9));}for(const [x,y,z,k] of [[-6.6,7.7,1.05,.5],[6.4,7.72,1.05,.45],[-3.2,8.75,0,.4],[6.6,8.75,0,.5],[-6.4,8.8,0,.42],[-9,3.2,-.7,.5],[10,2.9,-1.2,.55]] as const)shrubs.push(spot(x,y-.12,z,k,x));
 for(const [x,z,k] of [[-9.4,-6.2,.78],[9.2,-6.6,.82],[-5.4,-9.8,.7],[6,-10.2,.72]] as const)tall.push(spot(x,.05,z,k,x));for(const [x,z,k] of [[-11,-3.6,.95],[11.2,-4,.9],[-7.6,-4.6,1.05],[7.4,-4.4,1],[-11.6,2.6,.8],[11.8,2.2,.84]] as const)palms.push(spot(x,.05,z,k,x*2));
 many(g,bush().leaves[1],foliage('bush'),shrubs);many(g,fernClump()[1],petalsOf(),ferns,false);const tr=grow('twist'),pm=palm();many(g,tr.leaves[1],foliage('leaf'),tall);many(g,tr.bark![1],barkOf(),tall);many(g,pm.bark![1],palmBark(),palms);many(g,pm.leaves[1],palmLeaf(),palms);
 return {group:g,tick:t=>{blaze.time.value=t;}};}
