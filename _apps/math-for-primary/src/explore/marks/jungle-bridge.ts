import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {laid,shining} from '../stuff';
import {bush,foliage} from '../trees';
import {petalsOf} from '../blooms';
import {palmTree} from '../palms';
import {many,spot} from './turned';
import {Mason} from './country-kit';
import {broadLeaves,ferns,jungleTrees,lantern,liana,obox,running} from './wilds-kit';
import {Rock,TAU,blend,firerock,hotwater,ink,lash,mix,noise,rope,ss,steam,steps,stones,wood,type Tint} from './fire-kit';
import {cliff,land,plain,dye} from './last-kit';

/**
 * A rope bridge over a gorge. Two cliffs stand left and right; between them a stream falls over a ledge at the back and runs into a
 * clear pool. The bridge hangs in a long curve from cliff to cliff: planks lashed to two foot ropes, hand ropes, and a net on each
 * side. A timber stair climbs each cliff, and ropes on posts guard the edges. The front looks to +z, into the gorge; metres.
 */
const H=4.7,BZ=-1.6,X=5.3,SAG=.95,POOL=.2;
/** The pool in front of the gorge and the bed of the stream: below 1 there is water. */
const wet=(x:number,z:number)=>{const a=Math.atan2(z-2.9,x),p=Math.hypot(x/3.5,(z-2.9)/2.7)*(1+.09*Math.sin(a*3+1)+.06*Math.sin(a*5)),s=z<3?Math.abs(x-.5*Math.sin(z*.6))/(1.25+.25*Math.sin(z*.9)):9;return Math.min(p,s);};
export function bridge():Moving{const g=new T.Group(),rock=new Rock(),earth=new Rock(),ropes=new Mason(),plank=new Mason(),log=new Mason(),iron=new Mason(),glow=new Mason(),vine=new Mason();
 const stone=(p:V3,up:V3):Tint=>{const b=noise(p[0]*1.4,p[1]*1.4,p[2]*1.4),a=noise(p[0]*.4,p[1]*.4,p[2]*.4+7);let c=blend(ink('#4f4a41'),ink('#8c8372'),a*.65+b*.35);c=blend(c,blend(ink('#38481f'),ink('#66743a'),b),ss(.4,.8,up[1]+a*.35-.1));return blend(c,ink('#3c4a2a'),.6*ss(.9,.1,p[1]+b*.5));};
 // ---- The ground: trodden earth in the middle and to the stairs, moss and leaves elsewhere, a stony rim round the water.
 land(earth,14,(x,z)=>{const d=wet(x,z),y=.08+.1*noise(x*.5,2,z*.5)*ss(2,5,Math.abs(x));return d<1.5?mix(y,mix(.02,.3,ss(.8,1.12,d)),ss(1.5,1.12,d)):y;},p=>{const [x,,z]=p,b=noise(x*1.8,4,z*1.8),a=noise(x*.45,4,z*.45),d=wet(x,z),way=Math.max(ss(3.2,2,Math.abs(x)+(z<6.5?9:0)),ss(1.5,.8,Math.abs(Math.abs(x)-8.1))*ss(7.5,9,z),ss(1.3,.7,Math.abs(z-10.6-.02*x*x+1.4))*ss(8.6,8,Math.abs(x)));let c=blend(blend(ink('#34461c'),ink('#62733a'),b),ink('#6d5b41'),.4*ss(.5,.75,a));c=blend(c,blend(ink('#6b5038'),ink('#93765a'),b),way*(.65+.35*a));return blend(c,ink('#6f685a',.7+.5*b),ss(1.5,1.15,d));},120);
 // ---- The two cliffs, and the ledge between them that the water falls over.
 const L:[number,number][]=[[-3.7,-2.5],[-4.2,1.5],[-5.6,4.1],[-9.2,4.2],[-11.7,2.4],[-12.6,-2.4],[-10.9,-7.6],[-6.4,-10.8],[-2.2,-9.4],[-2.4,-6]],flip=(l:[number,number][])=>l.map(([x,z],i)=>[-x+.35*Math.sin(i*2.1),z+.3*Math.cos(i*1.7)] as [number,number]).reverse();
 cliff(rock,L,[-7.6,-3],H,stone,{seg:150,amp:.95});cliff(rock,flip(L),[7.6,-3],H,stone,{seg:150,amp:.95});cliff(rock,[[3.4,-8.9],[2.2,-7.3],[0,-6.9],[-2.2,-7.3],[-3.4,-8.9],[-2.6,-11.5],[0,-12.4],[2.6,-11.5]],[0,-9.6],2.9,stone,{seg:80,rows:16,amp:.5,lean:.05});
 const S=stones(5,7,21),set=(x:number,z:number,k:number,i:number,y=0)=>rock.put(S[i%5],spot(x,y+k*.12,z,[k,k*.82,k*1.1],i*2.1,.12*Math.sin(i),.1*Math.cos(i)),(p,up)=>stone(p,up));let n=0;
 for(let i=0;i<22;i++){const a=i/22*TAU,x=Math.cos(a)*3.85,z=2.9+Math.sin(a)*3.0;if(z>1.2)set(x*(1+.05*Math.sin(i*3)),z,.24+.3*noise(i*2.3,1,1)*(z>5.4?.6:1.5),n++);}
 for(const [x,z,k] of [[-1.9,-.6,.6],[1.8,.2,.7],[.3,-2.8,.4],[-1.6,-4.4,.7],[1.7,-5.2,.75],[-3.9,4.6,.9],[4.4,4.5,1],[-5.2,5,.5],[6.1,4.7,.55],[-11.9,5.2,1],[12,4.9,.9],[-12.7,7,.5],[.9,1.1,.3],[-1.2,-6.6,.6],[1.4,-6.7,.65]] as const)set(x,z,k,n++);
 const fire=firerock();g.add(rock.mesh(fire.mat),earth.mesh(firerock({soft:true}).mat));
 // ---- Water: the pool, the stream, the fall, a little mist.
 const pool=new Mason();pool.sheet(8,56,(i,j)=>{const a=-j/56*TAU,k=i/8;return [Math.cos(a)*3.75*k,POOL,2.9+Math.sin(a)*2.95*k];},(i,j)=>{const a=-j/56*TAU,k=i/8;return [Math.cos(a)*3.75*k,Math.sin(a)*2.95*k];});const calm=hotwater(pool,(x,_y,z)=>{const d=wet(x,z);return blend(ink('#1f4a42'),ink('#5c8070'),ss(.35,1,d));},{wave:.2,clear:.08});g.add(calm.mesh);calm.mesh.castShadow=false;
 const run=running(),w=new Mason(),bed=(z:number)=>.5*Math.sin(z*.6);w.sheet(17,4,(i,j)=>{const z=-6.7+i*.44,u=(j/4-.5)*2.5;return [bed(z)+u,POOL+.01+.32*ss(-.5,-6.7,z)+.02*Math.sin(i*2.3+j)-.12*ss(-.6,.6,z),z];},(i,j)=>[j/4*2.5,-i*.44]);w.sheet(14,8,(i,j)=>{const k=i/14,z=k<.25?-8.3+k*4*1.25:-7.05+.45*Math.sqrt((k-.25)/.75),y=k<.25?2.95:2.95-2.45*((k-.25)/.75)**1.5,u=(j/8-.5)*(1.7+.6*k+.3*Math.sin(i*1.3+(j>4?2:0))*k);return [u,y+(k<.25?.02:0),z+.13*Math.sin(j*2.4+k*2)*Math.min(1,k*3)];},(i,j)=>[j/8*7,-i*.09]);
 const brook=w.mesh(run.mat,false);brook.renderOrder=3;g.add(brook);const mist=steam(Array.from({length:12},(_,i)=>({from:[-1.2+i%5*.6,.5,-6.3+.3*(i%3)] as V3,drift:[.05*Math.sin(i),.12,.1] as V3,size:1.7,grow:1.6,life:8+i%4,thick:.13})));g.add(mist.mesh);
 // ---- The bridge: planks on two foot ropes that hang in a curve, hand ropes, a net on each side.
 const at=(t:number,o:number,lift=0):V3=>[-X+t*2*X,H+.12+lift-SAG*4*t*(1-t)*(1-lift*.12),BZ+o],N=44;
 for(let i=0;i<N;i++){const p=at((i+.5)/N,0),q=at((i+.6)/N,0),d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d),a:V3=[d[0]/l,d[1]/l,0],j=.02*(noise(i,1,1)-.5);obox(plank,[p[0],p[1]+.02,p[2]+j*2],a,[j,0,1],[-a[1],a[0],0],.105,.58+.05*noise(i,2,2),.024);}
 for(const e of [-1,1]){const lo=(t:number)=>at(t,e*.48,-.03),hi=(t:number)=>at(t,e*.68,1.08),md=(t:number,k:number):V3=>{const a=lo(t),b=hi(t);return [a[0],a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];};
  for(let i=0;i<N;i++){ropes.rod(lo(i/N),lo((i+1)/N),.028,6);ropes.rod(hi(i/N),hi((i+1)/N),.032,6);ropes.rod(md(i/N,.5),md((i+1)/N,.5),.012,4);if(i%2===0){ropes.rod(lo(i/N),md((i+1)/N,.5),.009,3);ropes.rod(md((i+1)/N,.5),hi((i+2)/N),.009,3);ropes.rod(lo((i+2)/N),md((i+1)/N,.5),.009,3);ropes.rod(md((i+1)/N,.5),hi(i/N),.009,3);}if(i%4===0){ropes.rod(lo(i/N),hi(i/N),.015,4);/* The lashing. */ropes.rod([lo(i/N)[0]-.05,lo(i/N)[1],lo(i/N)[2]],[lo(i/N)[0]+.05,lo(i/N)[1],lo(i/N)[2]],.045,7);}}
  // ---- At each end two stout posts with a cross beam; the ropes run on over them to stakes in the rock.
  for(const s of [-1,1]){const x=s*(X+.15),top:V3=[x,H+1.55,BZ+e*.78],post:V3=[x,H-.7,BZ+e*.78],far:V3=[s*(X+2.9),H-.1,BZ+e*1.35];log.rod(post,[x,H+1.9,BZ+e*.78],.13,12,.11);log.rod([x,H+1.9,BZ+e*.78],[x,H+1.98,BZ+e*.78],.11,12,.02);ropes.rod(hi(s<0?0:1),[top[0],top[1]-.3,top[2]],.032,6);ropes.rod([top[0],top[1]-.3,top[2]],far,.03,6);lash(ropes,[x,H+1.24,BZ+e*.78],[0,1,0],.125,5,.022);lash(ropes,[x,H+.16,BZ+e*.78],[0,1,0],.13,4,.022);log.rod([far[0]-s*.1,H-.5,far[2]],[far[0]+s*.12,H+.4,far[2]],.075,8,.06);}}
 for(const s of [-1,1]){log.rod([s*(X+.15),H+1.62,BZ-1.05],[s*(X+.15),H+1.62,BZ+1.05],.09,10);for(let i=0;i<5;i++)plank.box(s*(X+.35+i*.27),H+.13,BZ,.25,.05,1.5);lantern(iron,glow,[s*(X+.15),H-.62,BZ+s*1.55],2.5);}
 // ---- Rope guards along the edges of the gorge and the front, on posts of bamboo-thick logs.
 for(const s of [-1,1]){const rail=(l:[number,number][])=>{for(let i=0;i<l.length;i++){const [x,z]=l[i],p=(k:number):V3=>[s*x,H+k,z];log.rod(p(-.5),p(1.12),.06,8,.05,true);if(i)for(const k of [.45,1]){const [a,b]=l[i-1],q:V3=[s*(a+x)/2,H+k-.07,(b+z)/2];ropes.rod([s*a,H+k,b],q,.016,5);ropes.rod(q,p(k),.016,5);}}};rail([[5.2,BZ+1.5],[5.5,.9],[6.3,2.3],[7.2,2.75]]);rail([[9.1,2.75],[10.3,1.6],[11.1,-.6]]);rail([[5.0,BZ-1.5],[4.8,-4.4],[4.4,-6.4]]);
  steps(plank,log,[s*8.15,.1,9.2],[s*8.15,H+.12,3.35],1.35,17,null);for(const e of [-1,1]){const u=s*8.15+e*.72;for(let i=0;i<=5;i++){const k=i/5,z=9.2-5.85*k,y=.1+(H+.02)*k;log.rod([u,k<.95?Math.max(-.1,y-1.9*k-.3):y-.3,z],[u,y+1.15,z],.055,8,.05,true);if(i){const k0=(i-1)/5,a=(h:number):V3=>[u,.1+(H+.02)*k0+h,9.2-5.85*k0];ropes.rod(a(1.08),[u,y+1.08,z],.022,6);ropes.rod(a(.6),[u,y+.6,z],.014,5);}}}
  /* Legs under the stair. */for(const k of [.35,.68]){const z=9.2-5.85*k,y=.1+H*k-.2;for(const e of [-.5,.5])log.rod([s*8.15+e,-.1,z],[s*8.15+e,y,z],.075,8);log.rod([s*8.15-.55,y*.4,z],[s*8.15+.55,y*.85,z],.04,6);}}
 // ---- Green: trees and palms on the cliffs, bushes over the edges, ferns by the water, lianas.
 const high=new T.Group();high.position.y=H-.25;jungleTrees(high,[[-10.2,-6.2,.62],[9.9,-6.8,.66],[-6.4,-8.4,.5],[6.6,-8.6,.52]]);g.add(high);for(const p of palmTree())many(g,p.geometry,p.material as T.Material,[spot(-10.6,H-.2,.6,.62,1),spot(10.7,H-.2,-2.2,.66,2.4),spot(12.6,0,6.6,.72,4)]);
 many(g,bush().leaves[1],foliage('bush'),[[-4.6,H-.3,.9,.75],[-3.5,H-.5,-5,.8],[4.3,H-.35,-4.6,.85],[-11.2,H-.35,2.3,.8],[11.3,H-.3,2.1,.9],[-12.6,-.1,4.2,1],[13,-.1,2.3,1.05],[6.2,H-.3,3.3,.6],[-6.1,H-.3,3.4,.55],[-3,2.3,-8.6,.9],[2.9,2.3,-8.8,1],[-13,-.1,-4,1.1],[13,-.1,-5,1.1]].map(([x,y,z,k],i)=>spot(x,y,z,k,i*1.7)));
 ferns(g,[[-4.6,3.4,1],[4.9,3.4,1.1],[-3.2,-.6,.8],[3,-3.4,.9],[-6.6,5,1.2],[6.7,5.4,1.1],[-11,6,1.3],[10.9,6.9,1.2],[-5.9,6.7,.8],[5.7,7,.8],[-2.7,-5.4,.9]],.12);many(g,broadLeaves(),petalsOf(),[[-10.4,8,.8],[10.2,8.6,.75],[-5,5.8,.6],[-12.2,1.4,.9]].map(([x,z,k])=>spot(x,.05,z,k,x+z)),false);
 for(let k=0;k<7;k++){const s=k%2?1:-1,z=-6+k*1.05,x=s*(3.7+.3*Math.sin(k*2));vine.rod([x,H-.1,z],[x-s*.12,H-1.4-k%3*.5,z],.02,5);liana(vine,[x+s*.6,H+.02,z-.2],[x,H-.1,z],.02,.02,3);}liana(vine,[-3.7,H-.1,-5.6],[3.7,H-.1,-5.2],1.5,.03,14);
 // ---- Materials.
 g.add(ropes.mesh(rope()),plank.mesh(wood()),log.mesh(laid('wood',1.4,'#8a6a4c',.88)),dye([[iron,'#24272a'],[vine,'#4a5a2a']],plain(.65,.1)),glow.mesh(shining('#ffc27a',1.9,.3),false));
 return {group:g,tick:t=>{run.time.value=t;mist.time.value=t;calm.tick(t);}};}
