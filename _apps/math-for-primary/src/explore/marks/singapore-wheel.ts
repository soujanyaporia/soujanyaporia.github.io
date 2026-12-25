import * as T from 'three';
import {palmTree} from '../../game3d/real/kit';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {bush,foliage} from '../trees';

/**
 * The great observation wheel. A lattice rim hangs on cables from a hub that two pairs of leaning legs carry; 28 glass cabins sit
 * outside the rim and stay upright. Below stands a terminal of three glass storeys; people board from its roof.
 * The front looks to +z; all measures are metres.
 */
const HUB=35,RIM=22,CAB=23.3,PODS=28,TAU=Math.PI*2,STOREY=3.4,ROOF=STOREY*3+.1;
/** A round tube bent to a ring in the upright plane. */
const hoop=(m:Mason,R:number,r:number,z:number,n:number,s:number,cx=0,cy=0)=>m.sheet(n,s,(i,j)=>{const a=i/n*TAU,b=j/s*TAU,q=R+r*Math.cos(b);return [cx+q*Math.cos(a),cy+q*Math.sin(a),z+r*Math.sin(b)];},(i,j)=>[i/n*TAU*R,j/s*TAU*r]);
const mix=(a:V3,b:V3,k:number):V3=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
/** A closed disc across a pipe's end that looks along z. */
const cap=(m:Mason,x:number,y:number,z:number,r:number,f:1|-1,n=28)=>m.sheet(1,n,(i,j)=>{const a=j/n*TAU;return [x+Math.cos(a)*r*(i||.001),y+Math.sin(a)*r*(i||.001),z];},(i,j)=>[i*r,j/n],f<0);
/** Two flanges bolted together on a leaning pipe. */
const collar=(m:Mason,a:V3,b:V3,k:number,r:number,h=.1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),p=(d:number)=>mix(a,b,k+d/L);m.rod(p(-h*1.4),p(-h),r,20,r*1.28);m.rod(p(-h),p(h),r*1.28,20);m.rod(p(h),p(h*1.4),r*1.28,20,r);};
export function wheel():Moving{const g=new T.Group(),turn=new T.Group(),U=new T.Vector3(0,1,0);turn.position.y=HUB;g.add(turn);
 const rim=new Mason(),cable=new Mason(),glow=new Mason(),steel=new Mason(),hub=new Mason(),white=new Mason(),glass=new Mason(),rail=new Mason(),strip=new Mason(),stone=new Mason(),pave=new Mason(),wood=new Mason(),black=new Mason(),bulbs=new Mason(),fins:T.Matrix4[]=[],green:T.Matrix4[]=[],palms:T.Matrix4[]=[];
 // ---- The rim: two outer tubes and one inner tube, laced together like a bridge.
 const at=(a:number,R:number,z:number):V3=>[Math.cos(a)*R,Math.sin(a)*R,z],N=PODS*4;for(const z of [-1.1,1.1])hoop(rim,RIM,.17,z,168,8);hoop(rim,RIM-1.25,.15,0,168,8);
 for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;rim.rod(at(a,RIM,-1.1),at(a,RIM,1.1),.085,6);for(const z of [-1.1,1.1]){rim.rod(at(a,RIM,z),at(a,RIM-1.25,0),.065,6);rim.rod(at(b,RIM,z),at(a,RIM-1.25,0),.05,5);}i%2?rim.rod(at(a,RIM,-1.1),at(b,RIM,1.1),.05,5):rim.rod(at(a,RIM,1.1),at(b,RIM,-1.1),.05,5);
  // A line of light in every bay, on both faces.
  for(const z of [-1.29,1.29])glow.rod(at(a+.006,RIM,z),at(b-.006,RIM,z),.085,5);}
 // Two bearing rings hold each cabin; brackets tie them to the rim.
 for(let i=0;i<PODS;i++){const a=i/PODS*TAU,c=at(a,CAB,0);for(const z of [-1.1,1.1]){hoop(rim,1.33,.075,z,30,6,c[0],c[1]);for(const e of [-1,1]){const o=e*.62,p:V3=[c[0]+Math.cos(a+Math.PI+o)*1.33,c[1]+Math.sin(a+Math.PI+o)*1.33,z];rim.rod(p,at(a+e*.052,RIM,z),.075,6);}rim.box(c[0]+Math.cos(a)*-1.36,c[1]+Math.sin(a)*-1.36,z,.34,.34,.26);}}
 // The spokes are cables: each pair spreads from the two flanges of the hub, some leaning forward, some back.
 for(let i=0;i<PODS*2;i++){const a=i/(PODS*2)*TAU;for(const z of [-1,1]){const o=(i%2?1:-1)*.5;cable.rod(at(a+o,1.55,z*1.75),at(a,RIM-1.25,0),.032,5);const p=mix(at(a+o,1.55,z*1.75),at(a,RIM-1.25,0),.055);cable.rod(at(a+o,1.55,z*1.75),p,.075,6);cable.rod(mix(at(a,RIM-1.25,0),p,.04),at(a,RIM-1.25,0),.065,6);}}
 // The hub: a drum between two flanges, with a ring of bolts.
 {const z0=2.0;hub.rod([0,0,-z0],[0,0,z0],1.05,36);for(const e of [-1,1] as const){hub.rod([0,0,e*1.6],[0,0,e*1.9],1.85,40);cap(hub,0,0,e*1.9,1.85,e,40);cap(hub,0,0,e*1.6,1.85,-e as 1|-1,40);for(let i=0;i<28;i++){const p=at(i/28*TAU,1.42,e*1.88);hub.rod(p,[p[0],p[1],e*1.99],.06,6);cap(hub,p[0],p[1],e*1.99,.06,e,6);}}}
 // ---- What stands still: the axle, its bearings, and four leaning legs.
 for(const e of [-1,1] as const){steel.rod([0,HUB,e*1.9],[0,HUB,e*4.5],.62,28);steel.rod([0,HUB,e*3.0],[0,HUB,e*4.3],1.15,32);cap(steel,0,HUB,e*4.3,1.15,e);cap(steel,0,HUB,e*3.0,1.15,-e as 1|-1);cap(steel,0,HUB,e*4.5,.62,e);for(let i=0;i<14;i++){const p=at(i/14*TAU,.9,0);steel.rod([p[0],HUB+p[1],e*4.28],[p[0],HUB+p[1],e*4.38],.055,6);}
  for(const s of [-1,1]){const foot:V3=[s*9.6,.1,e*12.4],head:V3=[s*.62,HUB-.75,e*3.75];steel.rod(foot,head,.62,24,.44);for(const k of [.14,.36,.58,.8])collar(steel,foot,head,k,.62-.18*k);
   /* The foot: a steel shoe on a concrete block, held by bolts. */stone.box(foot[0],.42,foot[2],2.7,.75,2.7,0,'u');stone.box(foot[0],.86,foot[2],2.1,.16,2.1,0,'u');steel.rod([foot[0],.94,foot[2]],mix(foot,head,.045),1.0,20,.62);for(let i=0;i<8;i++){const a=i/8*TAU+.4;steel.rod([foot[0]+Math.cos(a)*.92,.94,foot[2]+Math.sin(a)*.92],[foot[0]+Math.cos(a)*.92,1.14,foot[2]+Math.sin(a)*.92],.05,6);}
   /* A ladder with a safety rail climbs along each leg. */const up=(k:number,o:number):V3=>{const p=mix(foot,head,k),r=.62-.18*k+.17;return [p[0]+o,p[1]+.08,p[2]+e*r];};for(const o of [-.19,.19])steel.rod(up(.36,o),up(.97,o),.022,4);for(let i=0;i<60;i++){const k=.36+i/60*.61;steel.rod(up(k,-.19),up(k,.19),.014,4);}
   /* Stay cables run from the axle down to anchors at the edge of the square. */const an:V3=[s*13.2,.7,e*19.4];steel.rod([s*.3,HUB+.5,e*4.1],an,.055,6);steel.rod(mix(an,[s*.3,HUB+.5,e*4.1],.05),an,.11,8);stone.box(an[0],.38,an[2],1.7,.6,1.7,Math.atan2(an[0],an[2]),'u');steel.box(an[0],.74,an[2],.5,.24,.5,Math.atan2(an[0],an[2]));}
  /* Struts between the two legs. */for(const k of [.58,.8]){const A=mix([-9.6,.1,e*12.4],[-.62,HUB-.75,e*3.75],k),B:V3=[-A[0],A[1],A[2]];steel.rod(A,B,.2,14);collar(steel,A,B,.5,.2,.05);}
  /* A platform for the engineers beside the bearing. */steel.box(0,HUB-1.55,e*5.0,3.4,.1,1.3);for(const x of [-1.65,0,1.65])steel.rod([x,HUB-1.5,e*5.6],[x,HUB-.45,e*5.6],.03,5);for(const y of [-1,-.45])steel.rod([-1.65,HUB+y,e*5.6],[1.65,HUB+y,e*5.6],.028,5);for(const s of [-1,1])steel.rod([s*1.4,HUB-1.6,e*5.4],[s*1.05,HUB-2.4,e*4.0],.06,6);}
 // ---- The terminal: an oval of three glass storeys, each floor with a balcony around it.
 const ring=(a:number,b:number,n:number)=>{const M=720,s=[0];for(let i=1;i<=M;i++){const p=(i-1)/M*TAU,q=i/M*TAU;s.push(s[i-1]+Math.hypot(a*(Math.sin(q)-Math.sin(p)),b*(Math.cos(q)-Math.cos(p))));}let k=0;return Array.from({length:n+1},(_,i)=>{const w=s[M]*i/n;while(k<M-1&&s[k+1]<w)k++;const t=(k+(w-s[k])/(s[k+1]-s[k]))/M*TAU,l=Math.hypot(b*Math.sin(t),a*Math.cos(t));return {x:a*Math.sin(t),z:b*Math.cos(t),nx:b*Math.sin(t)/l,nz:a*Math.cos(t)/l};});};
 const PANES=48,floors:[number,number][]=[[14.4,7.3],[15.2,7.8],[14.7,7.5]];
 floors.forEach(([a,b],f)=>{const y0=.1+f*STOREY,y1=y0+STOREY,R=ring(a,b,PANES);for(let i=0;i<PANES;i++){const p=R[i],q=R[i+1],v=f*STOREY;glass.quad([p.x,y0,p.z],[q.x,y0,q.z],[q.x,y1-.3,q.z],[p.x,y1-.3,p.z],[i*1.55,v,i*1.55+1.55,v+STOREY]);
   /* A post at every pane, with a low rail and a transom. */fins.push(new T.Matrix4().compose(new T.Vector3(p.x+p.nx*.06,y0+STOREY/2,p.z+p.nz*.06),new T.Quaternion().setFromAxisAngle(U,Math.atan2(p.nx,p.nz)),new T.Vector3(.07,STOREY-.2,.2)));const m=Math.atan2(q.x-p.x,q.z-p.z)-Math.PI/2,w=Math.hypot(q.x-p.x,q.z-p.z);for(const h of [.12,2.35])white.box((p.x+q.x)/2,y0+h,(p.z+q.z)/2,w,.08,.13,m,'lrb');}
  const S=ring(a+(f===2?1.1:1.5),b+(f===2?.95:1.25),96),side=(i:number):V3=>[S[i].nx,0,S[i].nz],line=(y:number,o=0)=>S.map(p=>[p.x+p.nx*o,y,p.z+p.nz*o] as V3);
  /* The floor plate above this storey: a white rounded edge, a soffit, and a thin line of light. */white.sheet(96,6,(i,j)=>{const t=j/6*Math.PI,p=S[i];return [p.x+p.nx*Math.sin(t)*.2,y1-.22-Math.cos(t)*.2,p.z+p.nz*Math.sin(t)*.2];},(i,j)=>[i*.55,j*.1]);
  for(const [m,y,down] of [[stone,y1-.42,true],[pave,y1-.02,false]] as [Mason,number,boolean][])m.sheet(1,96,(i,j)=>[S[j].x*(i||.001),y,S[j].z*(i||.001)],(i,j)=>[S[j].x*i,S[j].z*i],down);
  strip.beam(line(y1-.45,-.32),.09,.03,side);
  /* The glass rail with a steel top. */rail.beam(line(y1-.02,-.06),.02,1.02,side);white.beam(line(y1+1,-.08),.06,.05,side);for(let i=0;i<96;i+=2){const p=S[i];white.box(p.x-p.nx*.1,y1+.48,p.z-p.nz*.1,.045,1,.045,Math.atan2(p.nx,p.nz),'tu');}
  /* Columns that carry the edge of the floor. */if(f<2)for(let i=0;i<96;i+=8){const p=S[i];white.rod([p.x-p.nx*.6,y0,p.z-p.nz*.6],[p.x-p.nx*.6,y1-.4,p.z-p.nz*.6],.14,14);}
  /* Planting on the balconies. */if(f<2)for(let i=0;i<96;i++)if((i*5+f*3)%8<5){const p=S[i],k=.36+((i*7)%5)*.05;green.push(new T.Matrix4().compose(new T.Vector3(p.x-p.nx*.4,y1-.05,p.z-p.nz*.4),new T.Quaternion().setFromAxisAngle(U,i*2.1),new T.Vector3(k*1.3,k,k)));}});
 // ---- The roof: raised platforms on both sides of the passing cabins, shelters over the queue, wheels that drive the rim.
 for(const e of [-1,1]){stone.box(0,ROOF+.27,e*3.45,11,.55,1.9,0,'u');wood.box(0,ROOF+.57,e*3.45,11.1,.06,2.0,0,'u');strip.box(0,ROOF+.5,e*2.47,10.8,.05,.03);for(const s of [-1,1]){/* Ramps. */for(let i=0;i<8;i++)wood.box(s*(5.75+i*.42),ROOF+.52-i*.065,e*3.45,.44,.08,1.7);for(const o of [-.85,.85])white.rod([s*5.5,ROOF+1.55,e*3.45+o],[s*8.9,ROOF+1.0,e*3.45+o],.03,6);}
  for(let i=0;i<=10;i++){const x=-5+i;white.box(x,ROOF+1.1,e*2.55,.06,1.05,.06);if(i<10&&i!==4&&i!==5)rail.quad([x+.05,ROOF+.64,e*2.55],[x+.95,ROOF+.64,e*2.55],[x+.95,ROOF+1.6,e*2.55],[x+.05,ROOF+1.6,e*2.55]);}
  /* A curved shelter on forked posts. */white.sheet(20,8,(i,j)=>{const u=j/8*2-1;return [-6.4+12.8*i/20,ROOF+3.35-.28*u*u*1.6,e*5.5+u*1.35];},(i,j)=>[12.8*i/20,j*.34],true);white.sheet(20,8,(i,j)=>{const u=j/8*2-1;return [-6.4+12.8*i/20,ROOF+3.27-.28*u*u*1.6,e*5.5+u*1.35];},(i,j)=>[12.8*i/20,j*.34]);strip.box(0,ROOF+3.2,e*5.5,12,.04,.09);for(let i=0;i<5;i++){const x=-5.6+i*2.8;white.rod([x,ROOF,e*5.5],[x,ROOF+2.3,e*5.5],.085,10);for(const o of [-1,1])white.rod([x,ROOF+2.25,e*5.5],[x,ROOF+3.05,e*5.5+o*1.0],.06,8,.04);}
  /* Drive units: a motor on a post presses a tyre against the rim. */for(const s of [-1,1]){const x=s*3.3,y=HUB-Math.sqrt(RIM*RIM-x*x);steel.rod([x,ROOF+.6,e*3.1],[x,y-.1,e*2.5],.16,12);steel.box(x,y+.02,e*2.35,.9,.5,.75);black.rod([x,y,e*1.42],[x,y,e*1.85],.42,24);cap(black,x,y,e*1.42,.42,-e as 1|-1,24);cap(black,x,y,e*1.85,.42,e as 1|-1,24);steel.rod([x,y,e*1.85],[x,y,e*2.1],.15,12);}}
 // ---- The way in: broad steps, a canopy on slim posts, sliding doors.
 {const z=7.3;white.box(0,3.0,z+3.3,11,.24,6.2);strip.box(0,2.86,z+3.3,10.2,.04,5.6);for(const x of [-5,-1.7,1.7,5])white.rod([x,.1,z+5.9],[x,2.9,z+5.9],.11,14);for(const x of [-3,0,3]){glass.box(x,1.4,z+.55,2.3,2.5,1,0,'u');white.box(x,2.72,z+.55,2.6,.16,1.3);for(const o of [-1.18,0,1.18])white.box(x+o,1.4,z+1.07,.07,2.5,.07);for(const o of [-.14,.14])steel.rod([x+o,.9,z+1.14],[x+o,1.8,z+1.14],.025,6);}for(let i=0;i<3;i++)stone.box(0,.09+.07*(3-i),z+6.6+i*.42-1.0,12+i*.9,.14*(3-i),2,0,'u');}
 // ---- The square: pale slabs in a circle, a darker band, benches, lamps, palms in stone rings, two hedges.
 const disc=(m:Mason,r0:number,r1:number,y:number)=>m.sheet(1,72,(i,j)=>{const a=j/72*TAU,r=i?r1:r0;return [Math.sin(a)*r,y,Math.cos(a)*r];},(i,j)=>{const a=j/72*TAU,r=i?r1:r0;return [Math.sin(a)*r,Math.cos(a)*r];});
 disc(pave,.01,24.6,.09);disc(stone,18.7,19.2,.105);disc(stone,24.2,24.7,.12);
 for(let i=0;i<14;i++){const a=(i+.5)/14*TAU,x=Math.sin(a)*21.8,z=Math.cos(a)*21.8;if(Math.abs(x)<4)continue;stone.rod([x,.09,z],[x,.55,z],.95,24);stone.sheet(1,24,(k,j)=>{const t=j/24*TAU,r=k?.95:.6;return [x+Math.sin(t)*r,.55,z+Math.cos(t)*r];},(k,j)=>[k,j*.2],true);if(i%2)palms.push(new T.Matrix4().compose(new T.Vector3(x,.4,z),new T.Quaternion().setFromAxisAngle(U,i*2.3),new T.Vector3(.8,.76+.03*(i%4),.8)));for(let e=0;e<5;e++)green.push(new T.Matrix4().compose(new T.Vector3(x+Math.cos(e*1.26)*.45,.45,z+Math.sin(e*1.26)*.45),new T.Quaternion().setFromAxisAngle(U,e+i),new T.Vector3(.5,i%2?.42:.75,.5)));}
 for(let i=0;i<20;i++){const a=(i+.5)/20*TAU,x=Math.sin(a)*19.9,z=Math.cos(a)*19.9;steel.rod([x,.09,z],[x,.95,z],.07,10);bulbs.rod([x,.95,z],[x,1.12,z],.085,10);steel.rod([x,1.12,z],[x,1.17,z],.1,10,.02);}
 for(const s of [-1,1])for(const z of [15.6,17.8]){const x=s*6.4;for(let i=0;i<5;i++)wood.box(x,.55,z-.24+i*.12,2.2,.05,.1);for(const o of [-.85,.85])stone.box(x+o,.31,z,.14,.44,.5);}
 for(const s of [-1,1])for(let i=0;i<22;i++){const t=s*(.62+i*.105),p={x:Math.sin(t)*17.6,z:Math.cos(t)*10.6};if(Math.hypot(Math.abs(p.x)-9.6,Math.abs(p.z)-12.4)<2.2)continue;green.push(new T.Matrix4().compose(new T.Vector3(p.x,.08,p.z),new T.Quaternion().setFromAxisAngle(U,i*1.9),new T.Vector3(.85,.8,.85)));}
 // ---- Materials.
 const paint=plates({color:'#f0f2f1',wide:2.4,high:1.2,rough:.42,metal:.12,joint:.012}),tube=polish(new T.MeshStandardMaterial({color:'#eef1f2',roughness:.34,metalness:.35})),wire=new T.MeshStandardMaterial({color:'#d5dadd',roughness:.35,metalness:.6}),clear=polish(new T.MeshPhysicalMaterial({color:'#cfe3e8',transparent:true,opacity:.26,roughness:.04,envMapIntensity:1.4,side:T.DoubleSide,depthWrite:false})),line=shining('#3f8dff',11,.12);
 turn.add(rim.mesh(tube),cable.mesh(wire,false),glow.mesh(line,false),hub.mesh(tube));
 g.add(steel.mesh(tube),white.mesh(paint),glass.mesh(rooms({wide:4.65,high:STOREY,deep:8,awake:.9,office:true,tint:'#a5bcc6'})),rail.mesh(clear,false),strip.mesh(shining('#ffe2b0',4.5,.2),false),stone.mesh(plates({color:'#b9b6ae',wide:1.2,high:.6,rough:.78,metal:0})),pave.mesh(laid('paving',2.6,'#e2ddd2',.86),false),wood.mesh(laid('wood',2.4,'#f2dcbc',.72),false),black.mesh(new T.MeshStandardMaterial({color:'#24272a',roughness:.85})),bulbs.mesh(shining('#ffdf9e',6,.3),false));
 const many=(geo:T.BufferGeometry,m:T.Material,l:T.Matrix4[],shade=false)=>{const o=new T.InstancedMesh(geo,m,l.length);l.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=shade;o.receiveShadow=true;o.computeBoundingSphere();g.add(o);return o;};
 many(new T.BoxGeometry(1,1,1),tube,fins);many(bush().leaves[1],foliage('bush'),green);for(const p of palmTree())many(p.geometry,p.material as T.Material,palms,true);
 // ---- One cabin: a glass barrel with rounded ends, ribs, a white belly, a floor, a bench, a cooler on the roof and a line of light.
 const shell=new Mason(),bones=new Mason(),lamp=new Mason(),H=2.3,rad=(z:number)=>1.2*Math.max(.02,1-Math.abs(z/H)**3.6)**.5,skin=(z:number,a:number,o=0):V3=>[Math.cos(a)*(rad(z)+o),Math.sin(a)*(rad(z)+o),z],Z=(i:number,n:number)=>H*Math.sin((i/n-.5)*Math.PI*.995);
 shell.sheet(18,28,(i,j)=>skin(Z(i,18),-j/28*TAU),(i,j)=>[i*.25,j*.27]);bones.sheet(16,10,(i,j)=>skin(Z(i,16),-Math.PI/2+.86-j/10*1.72,.025),(i,j)=>[i*.25,j*.2]);
 for(const z of [-1.92,-.42,.42,1.92])bones.sheet(26,4,(i,j)=>{const b=j/4*TAU,p=skin(z,i/26*TAU,.035*Math.cos(b)+.01);return [p[0],p[1],z+.05*Math.sin(b)];},(i,j)=>[i*.3,j*.05]);
 for(const a of [.05,.75,1.25,1.89,2.39,3.09])for(let i=0;i<12;i++)bones.rod(skin(Z(i,12),a,.012),skin(Z(i+1,12),a,.012),.026,4);
 bones.box(0,-.86,0,1.62,.07,3.9);bones.box(0,-.5,0,.55,.09,2);for(const z of [-.8,.8])bones.box(0,-.68,z,.4,.32,.09);bones.box(0,1.22,0,.75,.2,1.5);for(const s of [-1,1])bones.rod([s*.88,-.05,-1.7],[s*.88,-.05,1.7],.022,5);for(const s of [-1,1])lamp.box(s*.45,1.04,0,.07,.03,2.6);
 const pane=polish(new T.MeshStandardMaterial({color:'#a9c8d4',transparent:true,opacity:.42,roughness:.05,metalness:.55,envMapIntensity:1.5,depthWrite:false})),spots=Array.from({length:PODS},()=>new T.Matrix4()),pods=[many(bones.mesh(paint).geometry,tube,spots,true),many(lamp.mesh(paint).geometry,shining('#fff0cf',6,.4),spots),many(shell.mesh(paint).geometry,pane,spots)];pods[2].renderOrder=3;
 const m=new T.Matrix4(),place=(t:number)=>{turn.rotation.z=t*.03;for(let i=0;i<PODS;i++){const a=i/PODS*TAU+turn.rotation.z;m.makeTranslation(Math.cos(a)*CAB,HUB+Math.sin(a)*CAB,0);for(const p of pods)p.setMatrixAt(i,m);}for(const p of pods)p.instanceMatrix.needsUpdate=true;};place(0);for(const p of pods)p.computeBoundingSphere();
 return {group:g,tick:t=>{place(t);/* The colour of the rim drifts from blue to violet and back. */line.emissive.setHSL(.62+.13*Math.sin(t*.12),.95,.5);}};}
