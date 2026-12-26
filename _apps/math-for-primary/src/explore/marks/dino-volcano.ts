import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason} from '../mason';
import {laid,shining} from '../stuff';
import {barkOf,bush,foliage,grow} from '../trees';
import {fernClump,petalsOf} from '../blooms';
import {palm,palmBark,palmLeaf} from '../palms';
import {Rock,TAU,blend,crag,firerock,ink,mix,noise,rough,ss,steam,stones,wood,type Puff,type Tint} from './fire-kit';
import {guard,postLamp,seat,timber} from './islands-kit';
import {many,spot} from './turned';

/**
 * The Volcano: a steep cone of ash and basalt, 36 m high. Rain has cut its gullies: the slopes are worn down by running water, cell by
 * cell, before the skin is laid over them. The rim is broken towards the visitors, so that the crater glows through the gap, and lava creeps
 * from it down three gullies under a dark crust. Jungle climbs its foot; a path leads to a lookout with a timber rail. Front looks to +z; metres.
 */
const N=150,HALF=44,DX=HALF*2/(N-1),TOP=36,RIM=7.2;
/** The worn slopes, as heights on a square grid, and how much water runs through each cell. */
function worn(){const h=new Float32Array(N*N),A=new Float32Array(N*N),to=new Int32Array(N*N),far=new Float32Array(N*N),order=new Int32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-HALF+i*DX,z=-HALF+j*DX,r=Math.hypot(x,z)*(1+.13*rough(x*.045+3,1,z*.045,2)),s=Math.max(0,Math.min(1,(r-RIM)/(37-RIM))),ang=Math.atan2(x,z),gap=Math.exp(-(ang*ang)/.3)+.62*Math.exp(-((ang+1.05)**2)/.05)+.55*Math.exp(-((ang-1.25)**2)/.05);h[j*N+i]=(TOP+3.2*rough(Math.sin(ang)*1.6,8,Math.cos(ang)*1.6,3)-gap*8.6*ss(17,6,r))*(1-s)**1.42+rough(x*.13,4,z*.13,4)*4.4*ss(1,.7,s)*ss(4,12,r)+noise(x*1.9,2,z*1.9)*.35;}
 const B=2048,head=new Int32Array(B+1),D=[-1,1,-N,N,-N-1,-N+1,N-1,N+1];
 for(let round=0;round<16;round++){head.fill(0);const q=(v:number)=>Math.max(0,Math.min(B-1,(v+4)/(TOP+14)*B|0));for(let c=0;c<N*N;c++)head[q(h[c])+1]++;for(let b=0;b<B;b++)head[b+1]+=head[b];for(let c=0;c<N*N;c++)order[head[q(h[c])]++]=c;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const c=j*N+i;to[c]=c;A[c]=DX*DX;if(!i||!j||i===N-1||j===N-1)continue;let best=0;for(let e=0;e<8;e++){const d=e<4?DX:DX*1.4142,s=(h[c]-h[c+D[e]])/d;if(s>best){best=s;to[c]=c+D[e];far[c]=d;}}}
  for(let o=N*N-1;o>=0;o--){const c=order[o];if(to[c]!==c)A[to[c]]+=A[c];}for(let o=0;o<N*N;o++){const c=order[o];if(to[c]===c)continue;const k=.05*Math.sqrt(A[c])/far[c];h[c]=(h[c]+k*h[to[c]])/(1+k);}}
 return {h,A};}
const pick=(g:Float32Array,x:number,z:number)=>{const u=Math.max(0,Math.min(N-1.001,(x+HALF)/DX)),v=Math.max(0,Math.min(N-1.001,(z+HALF)/DX)),i=u|0,j=v|0,a=u-i,b=v-j,c=j*N+i;return (g[c]*(1-a)+g[c+1]*a)*(1-b)+(g[c+N]*(1-a)+g[c+N+1]*a)*b;};
const LAKE=26.5,apron=(x:number,z:number)=>.07+.12*noise(x*.3,1,z*.3)*ss(1.8,4,Math.abs(x)+Math.max(0,34-z));
export function volcano():Moving{const g=new T.Group(),{h,A}=worn(),rock=new Rock();
 /* Where the lava runs: from the gap in the rim, always downhill. */
 const paths=[[.04,29.5,1.9],[-1.05,27,1.3],[1.25,25.5,1.25]].map(([a0,end,w],q)=>{const P:{x:number;z:number;y:number;s:number}[]=[];const from=a0>.5||a0<-.5?RIM-.6:2;let x=Math.sin(a0)*from,z=Math.cos(a0)*from,dx=Math.sin(a0),dz=Math.cos(a0),s=0;for(let i=0;i<150;i++){const r=Math.hypot(x,z);if(r>end)break;P.push({x,z,y:0,s});if(r>RIM-1.5){const e=.9,gx=pick(h,x+e,z)-pick(h,x-e,z),gz=pick(h,x,z+e)-pick(h,x,z-e),l=Math.hypot(gx,gz)||1;dx=dx*.72-gx/l*.28+x/r*.06;dz=dz*.72-gz/l*.28+z/r*.06;const k=Math.hypot(dx,dz);dx/=k;dz/=k;}x+=dx*.4;z+=dz*.4;s+=.4;}
  for(const p of P)p.y=Math.hypot(p.x,p.z)<(q?RIM+.5:RIM+1)?LAKE+(q?2.4:.12):Math.max(.35,pick(h,p.x,p.z));for(let t=0;t<5;t++)for(let i=1;i<P.length-1;i++)P[i].y=(P[i-1].y+P[i].y*2+P[i+1].y)/4;for(let i=1;i<P.length;i++)P[i].y=Math.min(P[i].y,P[i-1].y-.01);return {P,w,L:s};});
 const mask=new Uint8Array(N*N);for(const {P} of paths)for(let q=0;q<P.length;q+=4){const u=Math.round((P[q].x+HALF)/DX),v=Math.round((P[q].z+HALF)/DX);for(let b=-9;b<=9;b++)for(let a=-9;a<=9;a++){const c=(v+b)*N+u+a;if(c>=0&&c<N*N)mask[c]=1;}}
 const near=(x:number,z:number)=>{if(!mask[Math.round((z+HALF)/DX)*N+Math.round((x+HALF)/DX)])return null;let best=1e9,k=0,run=0,side=0;for(let q=0;q<paths.length;q++){const P=paths[q].P;for(let i=0;i<P.length;i+=2){const a=x-P[i].x,b=z-P[i].z,d=a*a+b*b;if(d<best){best=d;k=q;run=i;}}}if(best>30)return null;const P=paths[k].P;let i=run,d=best;for(const e of [run-1,run+1])if(P[e]){const q=(x-P[e].x)**2+(z-P[e].z)**2;if(q<d){d=q;i=e;}}const p=P[i],n=P[Math.min(P.length-1,i+1)],m=P[Math.max(0,i-1)],tx=n.x-m.x,tz=n.z-m.z,l=Math.hypot(tx,tz)||1,ax=x-p.x,az=z-p.z,along=(ax*tx+az*tz)/l;side=(ax*tz-az*tx)/l;const over=i===P.length-1?Math.max(0,along):0,at=p.s/paths[k].L;return {d:Math.hypot(side,over),side,s:p.s+along,y:p.y-(i<P.length-1?along*(m.y-n.y)/l:0),w:paths[k].w*(.8+.5*noise(p.s*.45,k,3))*(1-.25*ss(.9,1,at)),at,k};};
 /* The skin: rings round the middle, close together where the slope is. */
 const NA=220,R:number[]=[];for(let r=0;r<HALF-1;r+=r<3?.6:r<33?.33:r<37?.45:1.2)R.push(r);R.push(HALF-1);const heat=new Float32Array(R.length*(NA+1)),run=new Float32Array(R.length*(NA+1)*2),green=new Float32Array(R.length*(NA+1));
 const surface=(x:number,z:number)=>{const r=Math.hypot(x,z),ang=Math.atan2(x,z),low=apron(x,z);let calm=1,y=pick(h,x,z);
   /* The crater: broken walls round a small lake of lava, and the gap in front. */const rim=RIM+.9*rough(Math.sin(ang)*2,3,Math.cos(ang)*2,3),edge=rim-r;if(edge>-1.2){const wall=LAKE+Math.max(0,r-3.7+.6*rough(x*.7,2,z*.7,3))*2.7*(1+.35*rough(x*1.1,y*.5,z*1.1,3));y=Math.min(y,Math.max(LAKE,wall));}
   y=Math.max(y,low);const here=ss(31.4,33,z)*ss(9,7,Math.abs(x));y=mix(y,.09,here);const foot=ss(29,37,r+4.5*ss(.5,0,Math.abs(ang)));y=mix(y,Math.max(low,Math.min(y,low+.4)),foot);let hot=r<rim?.44*ss(LAKE+9,LAKE,y):0,u=x,v=z;if(y<LAKE+.05&&r<rim){hot=.62+.3*ss(4.2,1.5,r);u=x;v=z;}
   const n=r>RIM-3?near(x,z):null;if(n){const e=n.d/n.w;if(e<3){calm=ss(1.05,2.6,e);const flow=n.y+.1-.22*Math.min(1,e*e);if(e<1)y=mix(y,flow,ss(1.3,.8,e));else y=mix(y,Math.max(Math.min(y,n.y+1.6),n.y-.2+.5*Math.exp(-(((e-1.25)/.3)**2))),ss(2.6,1.2,e));const cool=mix(.92,.3,n.at);if(e<1.02&&r>3.2){hot=.52+.48*(1-e**2.4)*cool*ss(1,.86,n.at)+.03;u=n.side+n.k*37;v=n.s;}else if(r>RIM)hot=Math.max(hot,.42*cool*Math.exp(-(e-1)*1.1));}}
   return {y,hot,u,v,low,calm};};
 rock.sheet(R.length-1,NA,(i,j)=>{const a=j/NA*TAU,r=R[i],x=Math.sin(a)*r,z=Math.cos(a)*r,s=surface(x,z),q=i*(NA+1)+j,rough_=s.hot>.5?0:ss(.4,4,s.y-s.low)*s.calm;heat[q]=s.hot;run[q*2]=s.u;run[q*2+1]=s.v;green[q]=s.y-s.low;const c=rough_?crag(x*1.1,s.y*1.1,z*1.1)*.8*rough_:0;return [x+x/(r||1)*c*.55,s.y+c*.8,z+z/(r||1)*c*.55];},
  (i,j,p,up)=>{const q=i*(NA+1)+j,hot=heat[q],y=p[1],a=noise(p[0]*.22,y*.2,p[2]*.22),b=noise(p[0]*.9,y*.9,p[2]*.9),wet=Math.min(1,Math.sqrt(pick(A,p[0],p[2]))/9);let c:Tint=blend(ink('#3f3835'),ink('#61554c'),a);c=blend(c,ink('#2b2827'),.75*wet);c=blend(c,ink('#623726'),.7*ss(TOP-15,TOP-3,y+a*8)*(1-wet*.5));c=blend(c,ink('#857a70'),.5*ss(TOP-9,TOP-1,y+b*4)*ss(.55,.8,up[1]));
   /* Moss, grass and scrub hold on where it is not too steep. */const g0=ss(20,5,y+a*11-5+b*4)*ss(.3,.62,up[1]+b*.2);c=blend(c,blend(ink('#33491c'),ink('#5a6a2c'),b),g0*.92);if(green[q]<.35)c=blend(c,blend(ink('#4c4a2c'),ink('#5b6b30'),a),.8);c[3]=hot;return c;},{uv:(i,j)=>{const q=(i*(NA+1)+j)*2;return [run[q],run[q+1]];}});
 const ground=(x:number,z:number)=>surface(x,z).y,S=stones(5,6,4);
 /* Blocks that rolled down and lie at the foot, some half buried. */
 for(let i=0;i<70;i++){const a=noise(i*1.7,2,5)*TAU*1.6,r=27+13*noise(i*2.3,8,1),x=Math.sin(a)*r,z=Math.cos(a)*r;if(z>30&&Math.abs(x)<9)continue;const n=near(x,z);if(n&&n.d<n.w*1.7)continue;const k=.35+1.15*noise(i*3.1,4,4)**2.2;rock.put(S[i%5],spot(x,ground(x,z)+k*.15,z,[k,k*.8,k*1.1],i*2.1,.3*noise(i,1,1),.3),blend(ink('#4b443e'),ink('#6d6258'),noise(i,5,5)));}
 const fire=firerock({flow:.16});g.add(rock.mesh(fire.mat));
 // ---- The path and the lookout: gravel, a timber rail, two benches, lamps.
 const path=new Mason(),rail=timber(.1),boards=timber(.15),feet=new Mason(),metal=new Mason(),glow=new Mason();path.sheet(14,8,(i,j)=>{const z=33.6+9.2*i/14,w=mix(5.4,1.7,ss(34.5,38,z));return [(j/8-.5)*2*w,.215,z];},(i,j)=>[(j-4)*.9,i*.66]);
 guard(rail,[[-6,.1,36.4],[-5.6,.1,33.4],[5.6,.1,33.4],[6,.1,36.4]],{high:1.05,gap:1.7});for(const x of [-3.9,3.9]){seat(boards,feet,x,35.1,Math.PI,.2,1.7);postLamp(metal,glow,x*1.42,37.2,.05,2.7);}
 const add=(m:Mason,k:T.Material,s=true)=>g.add(m.mesh(k,s)),pine=wood();add(path,laid('rubble',2.2,'#a59a8c',.97),false);add(rail,pine);add(boards,pine);add(feet,laid('stone',1.4,'#7d756c',.9));add(metal,new T.MeshStandardMaterial({color:'#2d2a27',roughness:.45,metalness:.6}));add(glow,shining('#ffcf90',1.8,.25),false);
 // ---- Jungle: tall trees and palms at the foot, bushes up the lower slopes, ferns by the path.
 const tall:T.Matrix4[]=[],palms:T.Matrix4[]=[],shrubs:T.Matrix4[]=[],ferns:T.Matrix4[]=[];
 for(let i=0;i<84;i++){const a=i/84*TAU+.06*rough(i,1,1,1),r=36.5+4.6*noise(i*1.9,7,2),x=Math.sin(a)*r,z=Math.cos(a)*r;if(z>24&&Math.abs(x)<14)continue;const n=near(x,z);if(n&&n.d<4)continue;(i%4<1?palms:tall).push(spot(x,ground(x,z)-.1,z,(i%4<1?.62:.55)+.28*noise(i,3,8),i*2.4));}
 for(let i=0;i<430;i++){const a=noise(i*1.37,3,3)*TAU*1.7,r=24+17.5*noise(i*2.71,5,1),x=Math.sin(a)*r,z=Math.cos(a)*r,y=ground(x,z);if((z>29&&Math.abs(x)<7.5)||y>12)continue;const n=near(x,z);if(n&&n.d<n.w*2.4)continue;(i%25?shrubs:ferns).push(spot(x,y-.12,z,(i%4?.6:1)+.7*noise(i,9,4),i*1.9));}
 for(const [x,z] of [[-7.6,35],[7.8,34.6],[-7,39],[7.2,39.6],[-3.4,41.2],[3.5,41],[-9.6,37.6],[9.8,38]] as const)ferns.push(spot(x,.1,z,1.5+.3*noise(x,1,z),x));
 const tr=grow('twist');many(g,tr.leaves[2],foliage('leaf'),tall);many(g,tr.bark![2],barkOf(),tall);many(g,bush().leaves[2],foliage('bush'),shrubs);many(g,fernClump()[2],petalsOf(),ferns,false);const pm=palm();many(g,pm.bark![1],palmBark(),palms);many(g,pm.leaves[1],palmLeaf(),palms);
 // ---- Smoke: a thin plume leans with the wind; wisps stand over the lava.
 const puffs:Puff[]=[];for(let i=0;i<46;i++)puffs.push({from:[(noise(i,1,1)-.5)*4,LAKE+3,(noise(i,2,2)-.5)*4],drift:[.75+.25*noise(i,3,3),1.15+.35*noise(i,4,4),-.35],size:2.4,grow:8.5,life:19,thick:.34,pale:.42+.2*noise(i,5,5)});for(const {P} of paths)for(let i=0;i<7;i++){const p=P[Math.floor(P.length*(.25+.1*i))];if(p)puffs.push({from:[p.x,p.y+.2,p.z],drift:[.35,.55,-.1],size:.7,grow:2.6,life:6,thick:.16,pale:.8});}
 const smoke=steam(puffs,{glow:'#7a2408'});g.add(smoke.mesh);
 return {group:g,tick:t=>{fire.time.value=t;smoke.time.value=t;}};}
