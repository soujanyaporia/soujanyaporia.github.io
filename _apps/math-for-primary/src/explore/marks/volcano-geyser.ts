import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason} from '../mason';
import {laid,shining} from '../stuff';
import {bush,foliage} from '../trees';
import {fernClump,petalsOf} from '../blooms';
import {Rock,TAU,blend,crag,firerock,floor,hotwater,ink,mix,noise,rough,ss,steam,stones,wood,type Puff,type Tint} from './fire-kit';
import {board,guard,postLamp,seat,timber} from './islands-kit';
import {many,spot} from './turned';

/**
 * The Big Geyser: a deep blue pool on top of a mound of sinter, its overflow caught in terrace after terrace, each with a raised lip.
 * What lives in the water paints it by how hot it is: blue, turquoise, yellow, orange, rust. Every half minute the pool begins to boil
 * and a column of water climbs to 14 m, stands for a while and sinks back. Front looks to +z; metres.
 */
const CZ=-4,STEPS=5,HIGH=.36,TOP=.12+STEPS*HIGH,R0=3.5;
/** How the mound falls away: distance from the pool, bent by noise, cut into steps. */
function terrace(x:number,z:number){const dx=x,dz=z-CZ,r=Math.hypot(dx,dz),a=Math.atan2(dx,dz),bend=1.8*rough(Math.sin(a)*1.6+3,2,Math.cos(a)*1.6,3)+.8*rough(x*.55,5,z*.55,3)*ss(3,6,r)+.16*rough(x*2.2,8,z*2.2,2)*ss(3,5,r),q=r+bend,u=(q-R0)/1.45,i=Math.floor(u),f=u-i;return {q,u,i,f,r,a};}
const land=(x:number,z:number)=>.08+.14*noise(x*.3,3,z*.3)*ss(9,14,Math.hypot(x,z))*ss(8,5,Math.abs(x)<8&&z>4?7.9:5);
function bed(x:number,z:number){const t=terrace(x,z);if(t.u<0)return {y:TOP-.12-2.2*ss(0,-2.2,t.u)+.2*Math.exp(-(((t.u+.1)/.09)**2)),t,water:TOP};const n=Math.min(STEPS,t.i+1),level=Math.max(.05,TOP-n*HIGH);if(n>=STEPS)return {y:Math.max(land(x,z),mix(level+.1,land(x,z),ss(0,.5,t.u-STEPS+1))),t,water:-1};
 const lip=ss(.6,.86,t.f)*.17*(1-ss(.93,1.02,t.f)*.3)*(.75+.5*noise(x*2.6,1,z*2.6)),drop=ss(.95,1,t.f)*HIGH*.45,wall=ss(.1,0,t.f)*HIGH*.42;return {y:level-.05+lip-drop+wall+.02*rough(x*4,2,z*4,2),t,water:level+.055};}
export function geyser():Moving{const g=new T.Group(),rock=new Rock(),water=new Mason(),NA=300,R:number[]=[];for(let r=.001;r<17.4;r+=r<2.6?.5:r<12.6?.105:.55)R.push(r);R.push(17.5);
 const xz=(i:number,j:number)=>{const a=j/NA*TAU,far=-CZ*Math.cos(a)+Math.sqrt(17.5*17.5-(CZ*Math.sin(a))**2),r=R[i]<12?R[i]:mix(12,far,(R[i]-12)/5.5);return [Math.sin(a)*r,CZ+Math.cos(a)*r] as const;};
 const tone=(x:number,z:number,u:number):Tint=>{const k=u+1.1*(noise(x*.8,4,z*.8)-.5)+.8*(noise(x/(Math.hypot(x,z-CZ)+.1)*4.5+9,2,(z-CZ)/(Math.hypot(x,z-CZ)+.1)*4.5)-.5);let c=blend(ink('#e4dcc8'),ink('#d9b24a'),ss(-.1,.9,k));c=blend(c,ink('#c8762a'),ss(.8,2,k));c=blend(c,ink('#8f4a26'),ss(2,3.4,k));return blend(c,ink('#b9ae9c'),ss(3.4,4.6,k));};
 rock.sheet(R.length-1,NA,(i,j)=>{const [x,z]=xz(i,j),b=bed(x,z);return [x,b.y,z];},(_i,_j,p,up)=>{const t=terrace(p[0],p[2]),a=noise(p[0]*.6,1,p[2]*.6),b=noise(p[0]*2.4,3,p[2]*2.4);let c=tone(p[0],p[2],t.u);if(t.u<0)c=blend(ink('#e8e2d2'),ink('#2f7f96'),ss(-.12,-1.4,t.u));/* Dripping lips are bleached pale. */c=blend(c,ink('#efe6d2'),.65*ss(.62,.9,t.f)*(t.u>0?1:0)*(1-ss(4,5,t.u))*(.5+b*.6));c=blend(c,ink('#6b4a34'),.35*ss(.75,.4,up[1])*(t.u>0?1:0));const out=ss(4.3,6,t.u+a*1.2);c=blend(c,blend(ink('#8d8069'),ink('#a89a80'),b),out);c=blend(c,blend(ink('#44542a'),ink('#6d7538'),b),ss(6.2,8.6,t.u+a*2.4-(Math.abs(p[0])<7&&p[2]>4?2.5:0)));c[3]=0;return c;});
 water.sheet(R.findIndex(r=>r>12),NA,(i,j)=>{const [x,z]=xz(i,j),b=bed(x,z),t=b.t;/* It drops to the next step under the lip, where nobody sees it. */const y=t.u<0?TOP:b.water<0?-.3:t.f>.84?b.water-.3:b.water;return [x,y,z];},(i,j)=>{const [x,z]=xz(i,j);return [x,z];});
 const sea=hotwater(water,(x,_y,z)=>{const t=terrace(x,z);if(t.u<0){let c=blend(ink('#0c4f86'),ink('#1f9fc0'),ss(-1.9,-.6,t.u));c=blend(c,ink('#7fd6c4'),ss(-.7,-.15,t.u));return c;}const c=tone(x,z,t.u);return blend(c,ink('#5f9f8a'),.35*ss(1.8,.2,t.u));},{wave:.16});sea.mesh.castShadow=false;
 // ---- Boulders behind and at the sides.
 const S=stones(5,7,6);for(let i=0;i<30;i++){const a=.95+(TAU-1.9)*noise(i*1.7,2,5),r=11.6+4.4*noise(i*2.3,8,1),x=Math.sin(a)*r*.98,z=Math.cos(a)*r;if(terrace(x,z).u<4.4)continue;const k=.3+1.15*noise(i*3.1,4,4)**2;rock.put(S[i%5],spot(x,land(x,z)+k*.15,z,[k,k*.8,k*1.15],i*2.1,.25,.2),(_p,up)=>blend(blend(ink('#5b514a'),ink('#857868'),noise(i,5,5)),ink('#56612f'),.5*ss(.6,.95,up[1])));}
 /* A low ridge of rock closes the back. */rock.sheet(26,120,(i,j)=>{const a=1.75+(TAU-3.5)*j/120,k=i/26,w=Math.sin(Math.PI*j/120)**.6,r=13.1+3.9*k,h=(1.5+2.6*noise(j*.09,3,3))*w*Math.sin(Math.min(1,k*1.25)*Math.PI*.9+.05)**.75,x=Math.sin(a)*r,z=Math.cos(a)*r,c=crag(x*1.3,h*1.3+4,z*1.3)*.5*Math.min(1,h);return [x-Math.sin(a)*c,Math.max(.02,h+c*.4),z-Math.cos(a)*c];},(_i,_j,p,up)=>{const b=noise(p[0]*.9,p[1]*1.4,p[2]*.9);return blend(blend(ink('#51473f'),ink('#7d6f60'),b),blend(ink('#3d4c22'),ink('#66702f'),b),.9*ss(.5,.85,up[1]));},{flip:false});
 const fire=firerock();g.add(rock.mesh(fire.mat),sea.mesh);
 // ---- The boardwalk: two steps up, a rail towards the hot water, benches, lamps, a board that shows the clock of the geyser.
 const boards=timber(.16),frame=timber(.16),rail=timber(.1),feet=new Mason(),metal=new Mason(),glow=new Mason(),path=new Mason(),face=new Mason(),Y=.46,Z0=9.3,Z1=12.3;floor(boards,frame,-6.6,6.6,Z0,Z1,Y,()=>0);guard(rail,[[-6.5,Y,Z1-.06],[-6.5,Y,Z0+.08],[6.5,Y,Z0+.08],[6.5,Y,Z1-.06]],{high:1.1,gap:1.6});guard(rail,[[-6.5,Y,Z1-.06],[-2.2,Y,Z1-.06]],{high:1.1,gap:1.6});guard(rail,[[2.2,Y,Z1-.06],[6.5,Y,Z1-.06]],{high:1.1,gap:1.6});
 for(let i=0;i<2;i++)boards.box(0,.13+i*.155,Z1+.52-i*.33,4.2,.06,.36);for(const x of [-2,0,2])frame.box(x,.12,Z1+.35,.08,.22,.62);for(const x of [-4.4,4.4])seat(boards,feet,x,11.5,Math.PI,Y,1.8);for(const x of [-6.1,6.1])postLamp(metal,glow,x,Z1-.4,Y,2.3);for(const x of [-2.7,2.7])postLamp(metal,glow,x,16,.05,2.6);
 path.sheet(10,6,(i,j)=>{const z=12.75+4.5*i/10;return [(j/6-.5)*(4+.4*noise(z,j,2)),.15-.01*(i===10?1:0),z];},(i,j)=>[j*.66,i*.45]);board(rail,face,5.4,14.6,-.4,1.4,.9,.05);
 const add=(m:Mason,k:T.Material,s=true)=>g.add(m.mesh(k,s)),pine=wood();add(boards,pine);add(rail,pine);add(frame,wood(true));add(path,laid('rubble',2.2,'#b0a591',.97),false);add(feet,laid('stone',1.4,'#8a8073',.9));add(metal,new T.MeshStandardMaterial({color:'#2d2a27',roughness:.45,metalness:.6}));add(glow,shining('#ffcf90',1.8,.25),false);
 {const cv=document.createElement('canvas');cv.width=280;cv.height=180;const x=cv.getContext('2d')!;x.fillStyle='#f0eadb';x.fillRect(0,0,280,180);x.strokeStyle='#40586a';x.lineWidth=5;x.beginPath();x.arc(74,90,50,0,7);x.stroke();for(let i=0;i<12;i++){const a=i/12*TAU;x.beginPath();x.moveTo(74+Math.cos(a)*42,90+Math.sin(a)*42);x.lineTo(74+Math.cos(a)*48,90+Math.sin(a)*48);x.stroke();}x.fillStyle='#4aa0c4';x.beginPath();x.moveTo(74,90);x.arc(74,90,38,-Math.PI/2,Math.PI/2);x.fill();x.fillStyle='#8a6a4a';x.fillRect(142,140,126,24);x.fillStyle='#5aa9cc';x.beginPath();x.moveTo(196,140);x.quadraticCurveTo(200,60,186,26);x.quadraticCurveTo(206,12,224,26);x.quadraticCurveTo(210,60,214,140);x.fill();const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;add(face,new T.MeshStandardMaterial({map:t,roughness:.6}),false);}
 const ferns:T.Matrix4[]=[],shrubs:T.Matrix4[]=[];for(let i=0;i<80;i++){const a=1.05+(TAU-2.1)*noise(i*1.37,3,3),r=13+4*noise(i*2.71,5,1),x=Math.sin(a)*r,z=Math.cos(a)*r;if(terrace(x,z).u<5.4)continue;(i%4?shrubs:ferns).push(spot(x,.02+(Math.cos(a)<-.2?1.1*noise(i,2,2):0),z,(i%4?.5:.8)+.6*noise(i,9,4),i*1.9));}for(const [x,z] of [[-8.2,12.6],[8.4,12.2],[-4.4,15.8],[8,14.8],[-9.6,10.4],[10,9.8]] as const)ferns.push(spot(x,.05,z,1.1,x));
 many(g,bush().leaves[1],foliage('bush'),shrubs);many(g,fernClump()[2],petalsOf(),ferns,false);
 // ---- The column: a core of white water, spray that falls outside it, a cloud of steam that the wind takes, and thin steam all day.
 const puffs:Puff[]=[],n=(i:number,k:number)=>noise(i*1.31,k,k*2.7)-.5;for(let i=0;i<150;i++){const v=9+8.2*noise(i*2.7,1,1)**.6,s=.55+.9*(1-v/17);puffs.push({from:[n(i,2)*.7,TOP-.15,CZ+n(i,3)*.7],drift:[n(i,4)*1.7*s+.2,v,n(i,5)*1.7*s-.1],size:.45,grow:1.05,life:1.95*v/9.8,thick:.85,fall:9.8,jet:true,long:2.3});}
 for(let i=0;i<90;i++){const v=6+9*noise(i*2.1,7,1);puffs.push({from:[n(i,2)*.9,TOP-.1,CZ+n(i,3)*.9],drift:[n(i,4)*4.2+.3,v,n(i,5)*4.2],size:.12,grow:.42,life:2*v/9.8,thick:.8,fall:9.8,jet:true,long:1.8});}
 for(let i=0;i<44;i++)puffs.push({from:[n(i,2)*1.6,TOP+.4,CZ+n(i,3)*1.6],drift:[.9+n(i,4)*.5,2.1+1.3*noise(i,6,6),-.5+n(i,5)*.5],size:1.4,grow:6.4,life:6.5,thick:.3,jet:true});
 for(let i=0;i<22;i++)puffs.push({from:[n(i,2)*5.5,TOP+.1,CZ+n(i,3)*5.5],drift:[.35,.6,-.15],size:.8,grow:3,life:6,thick:.17});
 const jet=steam(puffs,{low:TOP});g.add(jet.mesh);
 /* Thirty seconds: 4 to rise, 11 to stand and pulse, 5 to sink, then rest. */const strong=(t:number)=>{const k=((t%30)+30)%30,p=ss(1,6,k)*(1-ss(16,22,k));return p*(.9+.1*Math.sin(t*1.9)*Math.sin(t*.77+1))+.13*(1-p)*(.6+.4*Math.sin(t*1.3));};
 return {group:g,tick:t=>{jet.time.value=t;jet.power.value=strong(t);sea.tick(t);}};}
