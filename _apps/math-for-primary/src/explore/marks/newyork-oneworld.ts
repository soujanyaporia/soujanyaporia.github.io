import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {matt} from '../../game3d/real/kit';
import {DAY} from '../alive';
import {Mason,type V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {bush,foliage,grow,barkOf} from '../trees';

/**
 * The tall glass tower: a square foot wrapped in glass fins, then eight long glass triangles that lean in turn by turn, so that
 * half way up the plan has eight sides and at the top it is a square again, turned by an eighth. A ringed mast stands on the roof.
 */
const LOW=14.6,HIGH=104,FLOOR=2.05,FLOORS=Math.round((HIGH-LOW)/FLOOR),A=9.6,R=A;/* The upper square touches the middles of the lower one. */
const mix=(a:number,b:number,k:number)=>a+(b-a)*k;
/** Glass that mirrors the sky by day; at night one sees which offices are still at work. */
function mirror(){const m=new T.MeshStandardMaterial({color:'#8db6d2',roughness:.045,metalness:1,envMapIntensity:1.55});m.onBeforeCompile=s=>{s.uniforms.uDay=DAY;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vAt;varying vec3 vSpot;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=uv;vSpot=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vAt;varying vec3 vSpot;uniform float uDay;float hb(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
{float y=fract(vAt.y/${FLOOR.toFixed(3)});/* The floor behind the glass shows as a darker line; panes differ a little. */diffuseColor.rgb*=mix(.72,1.,smoothstep(.1,.2,y))*(.93+.1*hb(floor(vAt/vec2(1.2,${FLOOR.toFixed(3)}))));}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec2 q=vAt/vec2(1.2,${FLOOR.toFixed(3)}),id=floor(q),p=fract(q);normal=normalize(normal+(vec3(hb(id),hb(id+7.),hb(id+13.))-.5)*.013);
vec2 suite=floor(vec2(id.x/5.,id.y));float on=step(.42,hb(suite))*step(.12,hb(id+3.)),far=smoothstep(60.,260.,distance(vSpot,cameraPosition));float lamps=smoothstep(.62,.9,p.y)*step(abs(p.x-.5),.34)*2.+.55;vec3 warm=mix(vec3(1.,.8,.52),vec3(.82,.92,1.),step(.62,hb(suite+5.)));
totalEmissiveRadiance+=warm*on*mix(lamps,.95,far)*smoothstep(.12,.2,p.y)*(1.-smoothstep(.1,.6,uDay))*.62;}`);};m.customProgramCacheKey=()=>'oneworldmirror';return polish(m);}
export function oneworld():Moving{const g=new T.Group(),skin=new Mason(),steel=new Mason(),edge=new Mason(),fin:T.Matrix4[]=[],core=new Mason(),hall=new Mason(),stone=new Mason(),pave=new Mason(),line=new Mason(),mast=new Mason(),red=new Mason(),lamp=new Mason(),dark=new Mason(),green:T.Matrix4[]=[],trees:T.Matrix4[]=[],U=new T.Vector3(0,1,0);
 const corner=(i:number,y:number):V3=>{const a=(i+.5)*Math.PI/2;return [Math.sin(a)*A*Math.SQRT2,y,Math.cos(a)*A*Math.SQRT2];},tip=(i:number,y:number):V3=>{const a=i*Math.PI/2;return [Math.sin(a)*R,y,Math.cos(a)*R];},on=(a:V3,b:V3,k:number):V3=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
 // ---- The shaft. Each of the eight faces is cut floor by floor; behind the panes are lit offices.
 const strip=(l0:V3,r0:V3,l1:V3,r1:V3,run:number)=>{/* One face between two slanting edges. */const lowWide=Math.hypot(r0[0]-l0[0],r0[2]-l0[2])>.1,e0=lowWide?l0:l1,e1=lowWide?r0:r1,n=new T.Vector3().crossVectors(new T.Vector3(e1[0]-e0[0],0,e1[2]-e0[2]),new T.Vector3(l1[0]-l0[0],l1[1]-l0[1],l1[2]-l0[2])).normalize(),out=(p:V3,o:number):V3=>[p[0]+n.x*o,p[1]+n.y*o,p[2]+n.z*o],mid=(l0[0]+r0[0]+l1[0]+r1[0])/4,mz=(l0[2]+r0[2]+l1[2]+r1[2])/4,ax=new T.Vector3(n.z,0,-n.x).normalize(),U0=(p:V3)=>run+(p[0]-mid)*ax.x+(p[2]-mz)*ax.z;
  for(let f=0;f<FLOORS;f++){const a=f/FLOORS,b=(f+1)/FLOORS,p=on(l0,l1,a),q=on(r0,r1,a),s=on(r0,r1,b),t=on(l0,l1,b),y=f*FLOOR,w0=Math.hypot(q[0]-p[0],q[2]-p[2]),w1=Math.hypot(s[0]-t[0],s[2]-t[2]);
   if(w0>.02&&w1>.02){skin.quad(p,q,s,t,[U0(p),y,U0(q),y+FLOOR]);}else if(w0>.02)skin.quad(p,q,s,s,[U0(p),y,U0(q),y+FLOOR]);else skin.quad(p,p,s,t,[U0(t),y,U0(s),y+FLOOR]);
   if(f&&w0>.3)line.quad(out(on(p,q,.004),.02),out(on(p,q,.996),.02),out([mix(p[0],q[0],.996),p[1]+.09,mix(p[2],q[2],.996)],.02),out([mix(p[0],q[0],.004),p[1]+.09,mix(p[2],q[2],.004)],.02));}
  /* Upright bars, cut off by the slanting edges. */const L0=lowWide?l0:l1,R0=lowWide?r0:r1,tipOf=lowWide?l1:l0,m=on(L0,R0,.5),bars=Math.round(Math.hypot(R0[0]-L0[0],R0[2]-L0[2])/1.2);for(let i=1;i<bars;i++){const k=i/bars,h=1-Math.abs(k-.5)*2,a=on(L0,R0,k);line.rod(out(a,.03),out([a[0]+(tipOf[0]-m[0])*h,a[1]+(tipOf[1]-m[1])*h,a[2]+(tipOf[2]-m[2])*h],.03),.03,4);}};
 for(let i=0;i<4;i++){const l=corner(i-1,LOW),r=corner(i,LOW),t=tip(i,HIGH),t2=tip(i+1,HIGH);strip(l,r,t,t,i*90+500);strip(r,r,t,t2,i*90+545);
  /* The eight long edges are trimmed with bright steel. */edge.rod(l,t,.13,8);edge.rod(r,t,.13,8);}
 // Dark bands where the machines are.
 for(const [f,n] of [[0,1],[30,1],[FLOORS-2,2]] as const)for(let i=0;i<4;i++){const k0=f/FLOORS,k1=(f+n)/FLOORS,P=(j:number,k:number,s:0|1):V3=>s?on(corner(j,LOW),tip(j+1,HIGH),k):on(corner(j,LOW),tip(j,HIGH),k),grow_=(p:V3):V3=>[p[0]*1.004,p[1],p[2]*1.004];for(const [a,b] of [[(k:number)=>P(i-1,k,1),(k:number)=>P(i,k,0)],[(k:number)=>P(i,k,0),(k:number)=>P(i,k,1)]] as const){const a0=grow_(a(k0)),b0=grow_(b(k0)),b1=grow_(b(k1)),a1=grow_(a(k1));if(Math.hypot(a0[0]-b0[0],a0[2]-b0[2])+Math.hypot(a1[0]-b1[0],a1[2]-b1[2])>.2)core.quad(a0,b0,b1,a1);}}
 // ---- The parapet and the roof, the ring and the mast.
 const sq=(k:number,y:number,o:number)=>{const a=tip(k,y);return [a[0]*o,y,a[2]*o] as V3;};
 for(let k=0;k<4;k++){const a=sq(k,HIGH,1),b=sq(k+1,HIGH,1),a1=sq(k,HIGH+2.1,1),b1=sq(k+1,HIGH+2.1,1);steel.quad(a,b,b1,a1);const ai=sq(k,HIGH+2.1,.95),bi=sq(k+1,HIGH+2.1,.95),af=sq(k,HIGH+.2,.95),bf=sq(k+1,HIGH+.2,.95);steel.quad(a1,b1,bi,ai);steel.quad(bf,af,ai,bi);for(let e=0;e<=16;e++){const p=on(a,b,e/16),q=on(a1,b1,e/16);edge.rod([p[0]*1.004,p[1],p[2]*1.004],[q[0]*1.004,q[1],q[2]*1.004],.05,4);}edge.rod(a,b,.11,6);edge.rod(a1,b1,.13,6);const c=sq(k,HIGH+1.95,1.012),d=sq(k+1,HIGH+1.95,1.012);lamp.rod(c,d,.05,5);}
 steel.quad(sq(0,HIGH+.2,.95),sq(1,HIGH+.2,.95),sq(2,HIGH+.2,.95),sq(3,HIGH+.2,.95));
 for(const [x,z,w,h,d] of [[-3,-2,3,1.6,2.2],[3.2,1.5,2.4,1.3,2.6],[1,-4.4,2,1.4,1.6]] as const){dark.box(x,HIGH+.2+h/2,z,w,h,d);for(let i=0;i<5;i++)edge.box(x-w/2+(i+.5)*w/5,HIGH+.2+h/2,z+d/2+.03,.06,h*.8,.05);}
 const B=HIGH+1.2;mast.rod([0,HIGH+.2,0],[0,B+2.4,0],1.5,20,1.25);const RR=4.6;for(const [r,y] of [[RR,B+2.2],[RR,B+3.3],[RR*.82,B+2.2]] as const)for(let i=0;i<48;i++){const p=(j:number):V3=>[Math.sin(j/48*6.2832)*r,y,Math.cos(j/48*6.2832)*r];edge.rod(p(i),p(i+1),.1,6);}
 for(let i=0;i<24;i++){const a=i/24*6.2832,s=Math.sin(a),c=Math.cos(a);edge.rod([s*RR,B+2.2,c*RR],[s*RR,B+3.3,c*RR],.06,5);edge.rod([s*RR,B+3.3,c*RR],[Math.sin(a+.2618)*RR,B+2.2,Math.cos(a+.2618)*RR],.04,4);if(i%3===0){edge.rod([s*1.2,B+2.3,c*1.2],[s*RR,B+2.2,c*RR],.08,6);edge.rod([s*RR,B+.0,c*RR],[s*RR,B+2.2,c*RR],.1,6);edge.rod([s*RR,B+3.3,c*RR],[s*.35,B+14,c*.35],.035,4);}}
 /* Stage by stage thinner, with round platforms, white and grey. */
 let y=B+2.4;const stages:[number,number,number][]=[[4.6,.84,.78],[5.6,.68,.62],[5.8,.55,.48],[5.8,.42,.35],[5.4,.3,.22],[5,.18,.09]];stages.forEach(([h,a,b],i)=>{mast.rod([0,y,0],[0,y+h,0],a,16,b);for(const [k,r] of [[0,a*1.55],[.5,a*1.25]] as const){mast.rod([0,y+h*k,0],[0,y+h*k+.12,0],r,18);mast.rod([0,y+h*k+.12,0],[0,y+h*k+.121,0],r,18,.01);mast.rod([0,y+h*k-.001,0],[0,y+h*k,0],.01,18,r);}for(let e=0;e<6;e++){const t=e/6*6.2832+i*.4;edge.rod([Math.sin(t)*a*1.2,y+.1,Math.cos(t)*a*1.2],[Math.sin(t)*a*1.05,y+h*.9,Math.cos(t)*a*1.05],.03,4);}if(i%2)red.rod([0,y+h-.25,0],[0,y+h-.05,0],b*1.5,10);y+=h;});
 const top=y;red.rod([0,top,0],[0,top+.5,0],.22,12,.16);red.rod([0,top+.5,0],[0,top+.501,0],.16,12,.01);
 // ---- The foot: a square block of stone and glass behind hundreds of slanting glass fins.
 const F=A+.05,face=(k:number)=>(x:number,yy:number,z:number):V3=>{const a=k*Math.PI/2,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));return [x*c+z*s,yy,-x*s+z*c];};
 for(let k=0;k<4;k++){const t=face(k),turn=k*Math.PI/2,b=(m:Mason,x:number,yy:number,z:number,w:number,h:number,d:number,skip='')=>m.box(...t(x,yy,z),w,h,d,turn,skip);
  core.quad(t(-F,5.6,F-.55),t(F,5.6,F-.55),t(F,LOW,F-.55),t(-F,LOW,F-.55));/* Street level: a tall glass hall in the middle, stone at the sides. */hall.quad(t(-5.6,.2,F-1.4),t(5.6,.2,F-1.4),t(5.6,5.6,F-1.4),t(-5.6,5.6,F-1.4),[k*40,0,k*40+11.2,5.4]);for(const e of [-1,1]){stone.box(...t(e*(5.6+(F-5.6)/2),2.85,F-.7),F-5.6,5.5,1.4,turn);}b(stone,0,5.66,F-.65,F*2,.24,1.5);
  for(let i=0;i<=8;i++){const x=-5.6+i*1.4;b(steel,x,2.9,F-1.32,.09,5.4,.16);}for(const h of [2.75,4.2])b(steel,0,h,F-1.32,11.2,.1,.14);
  /* Doors that turn, a canopy with lamps, steps. */for(const x of [-2.1,2.1]){for(let i=0;i<20;i++){const a0=i/20*6.2832,a1=(i+1)/20*6.2832,p=(a:number,h:number)=>t(x+Math.sin(a)*1.05,h,F-.75+Math.cos(a)*1.05);if(i%10<8)steel.quad(p(a0,2.6),p(a1,2.6),p(a1,2.85),p(a0,2.85));if(i%4===0)steel.rod(p(a0,.2),p(a0,2.6),.035,6);}steel.rod(t(x,2.85,F-.75),t(x,2.86,F-.75),1.06,20,.01);for(const a of [.4,1.97])hallpane(t,x,a);}
  b(steel,0,3.6,F+.9,8.4,.16,2.6);b(lamp,0,3.51,F+.9,7.8,.03,2.1);for(const x of [-3.9,3.9])steel.rod(t(x,.1,F+1.9),t(x,3.55,F+1.9),.09,10);for(const x of [-3,0,3])steel.rod(t(x,3.66,F+2),t(x,5.5,F+.1),.03,5);
  for(let s=0;s<2;s++)stone.box(...t(0,.09+.05*(2-s),F+.4+s*.4+.4),11.5+s*.8,.1*(2-s)+.06,1.1+s*.8,turn);
  /* The fins: thin blades of glass, each turned a little further, in four rows. */for(let r=0;r<5;r++)for(let i=0;i<40;i++){const x=-F+.24+i*(2*F-.48)/39,h=(LOW-5.95)/5,p=t(x,5.95+h*(r+.5),F-.1),a=turn+.5+.42*Math.sin(i*.33+r*.9);fin.push(new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromAxisAngle(U,a),new T.Vector3(.5,h-.12,.035)));}
  for(let r=0;r<=5;r++)b(steel,0,5.92+r*(LOW-5.95)/5,F-.2,2*F,.07,.12);b(steel,0,LOW,F-.2,2*F+.1,.3,.6);b(lamp,0,5.86,F-.35,2*F-.6,.05,.08);
  // The street: a row of trees in square beds, benches, posts, lamps.
  for(const x of [-9.4,-5.9,5.9,9.4]){const q=t(x,.1,12.9+(Math.abs(x)>9?-.6:0));trees.push(new T.Matrix4().compose(new T.Vector3(...q),new T.Quaternion().setFromAxisAngle(U,x*2+k),new T.Vector3(.5,.52,.5)));stone.box(q[0],.22,q[2],1.7,.24,1.7,turn);for(let e=0;e<3;e++)green.push(new T.Matrix4().compose(new T.Vector3(q[0]+Math.sin(e*2.1)*.5,.24,q[2]+Math.cos(e*2.1)*.5),new T.Quaternion().setFromAxisAngle(U,e),new T.Vector3(.42,.34,.42)));}
  for(let i=0;i<7;i++){const q=t(-3+i,.09,15.4);steel.rod(q,[q[0],.95,q[2]],.07,8);lamp.rod([q[0],.9,q[2]],[q[0],.94,q[2]],.075,8);}
  for(const x of [-7.7,7.7]){const q=t(x,0,13);steel.rod([q[0],.09,q[2]],[q[0],4.2,q[2]],.07,8,.045);const e=t(x,4.2,14);steel.rod([q[0],4.2,q[2]],e,.04,6);lamp.box(e[0],4.16,e[2],.5,.05,.5,turn);b(stone,x,.42,14.3,2,.12,.55);b(stone,x,.24,14.3,1.6,.3,.35);}}
 function hallpane(t:(x:number,y:number,z:number)=>V3,x:number,a:number){const s=Math.sin(a)*1,c=Math.cos(a)*1;steel.rod(t(x-s,.95,F-.75-c),t(x+s,.95,F-.75+c),.03,5);steel.rod(t(x-s,2.5,F-.75-c),t(x+s,2.5,F-.75+c),.03,5);}
 pave.sheet(1,60,(i,j)=>{const a=j/60*Math.PI*2,r=i?17.9:0;return [Math.sin(a)*r,.09,Math.cos(a)*r];},(i,j)=>{const a=j/60*Math.PI*2,r=i?17.9:0;return [Math.sin(a)*r,Math.cos(a)*r];});
 // ---- What it is made of.
 const pane=mirror(),frame=polish(new T.MeshStandardMaterial({color:'#7f97a8',roughness:.3,metalness:.85}));
 const bright=polish(new T.MeshStandardMaterial({color:'#e3eaee',roughness:.22,metalness:.9})),brushed=polish(new T.MeshStandardMaterial({color:'#c6ced3',roughness:.34,metalness:.75})),blade=polish(new T.MeshPhysicalMaterial({color:'#d4ecf2',transparent:true,opacity:.42,roughness:.05,metalness:.1,envMapIntensity:1.8,side:T.DoubleSide,depthWrite:false,emissive:'#8fc4ff'}));blade.onBeforeCompile=s=>{s.uniforms.uDay=DAY;s.fragmentShader='uniform float uDay;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(.55,0.,uDay);');};
 const beacon=new T.MeshStandardMaterial({color:'#b3423a',emissive:'#ff3b2c',emissiveIntensity:1,roughness:.4});
 g.add(skin.mesh(pane),line.mesh(frame,false),edge.mesh(bright),steel.mesh(brushed),core.mesh(polish(new T.MeshStandardMaterial({color:'#5a6a74',roughness:.28,metalness:.7}))),hall.mesh(rooms({wide:3.7,high:5.4,deep:8,awake:1,office:true,tint:'#b9c6cc'})),stone.mesh(plates({color:'#d5d6d3',wide:1.5,high:.9,rough:.5,metal:.05})),pave.mesh(laid('paving',2.6,'#d3d3cf',.85),false),mast.mesh(matt('#eef1f3',.4,{metalness:.3})),red.mesh(beacon,false),lamp.mesh(shining('#e4f1ff',3.4,.2),false),dark.mesh(matt('#59626a',.6,{metalness:.4})));
 const many=(geo:T.BufferGeometry,m:T.Material,l:T.Matrix4[],shade=true)=>{const o=new T.InstancedMesh(geo,m,l.length);l.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=shade;o.receiveShadow=true;o.computeBoundingSphere();g.add(o);return o;};
 many(new T.BoxGeometry(1,1,1),blade,fin,false).renderOrder=2;const b=bush();many(b.leaves[1],foliage('bush'),green);const tr=grow('round');many(tr.leaves[1],foliage('leaf'),trees);if(tr.bark)many(tr.bark[1],barkOf(),trees);
 return {group:g,tick:t=>{const n=DAY.value<.4;beacon.emissiveIntensity=(n?5:1)*(.25+.75*Math.max(0,Math.sin(t*2.1))**2);}};}
