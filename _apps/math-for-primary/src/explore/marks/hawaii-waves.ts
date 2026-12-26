import * as T from 'three';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import {DAY} from '../alive';
import {Mason,type V3} from '../mason';
import {polish,shining} from '../stuff';
import {ripples} from '../../game3d/real/kit';
import {many,noise,spot,vapour} from './turned';
import {crafted,planks} from './homes-parts';
import {TAU,timber,board,guard,lava,mound,postLamp,seat,surf,surfboard} from './islands-kit';

/**
 * Big Wave Beach: a cove of pale sand between two headlands of lava rock. Out on the reef the swell stands up and breaks in
 * spray; each wave runs in across the bay and dies on the sand in foam. On the beach: a lifeguard tower on stilts with its ramp,
 * a rack of surfboards, a shower, benches and a sign of the waves. Front looks to +z (the sea is behind, to -z); metres.
 */
const SEA=.35,R=19.6;
const ss=(a:number,b:number,v:number)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const sand=(x:number,z:number)=>{const r=Math.hypot(x,z),y=.26+.62*ss(-4,6,z)-.06*Math.max(0,-4-z)+.55*ss(10,16,Math.abs(x))+.05*noise(x*.4,z*.4,1);return y+(.04-y)*Math.max(0,Math.min(1,(r-17.6)/2.4))*(z>-2?1:0);};
export function waves():Moving{const g=new T.Group(),beach=new Mason(),rock=new Mason(),water=new Mason(),wood=timber(),paint=timber(),pane=new Mason(),roof=new Mason(),steel=new Mason(),red=new Mason(),face=new Mason(),cloth=new Mason(),stone=new Mason(),metal=new Mason(),glow=new Mason(),boards:{m:T.Matrix4;c:string}[]=[],palms:T.Matrix4[]=[];
 // ---- Sand, and the water of the cove: a fine grid so that the swell can rise in it.
 beach.sheet(34,150,(i,j)=>{const a=-j/150*TAU,r=20*i/34,x=Math.cos(a)*r,z=Math.sin(a)*r;return [x,sand(x,z),z];},(i,j)=>{const a=-j/150*TAU,r=20*i/34;return [Math.cos(a)*r,Math.sin(a)*r];});
 water.sheet(44,150,(i,j)=>{const a=.12-j/150*(Math.PI+.24),r=R*i/44;return [Math.cos(a)*r,SEA,Math.sin(a)*r];},(i,j)=>{const a=.12-j/150*(Math.PI+.24),r=R*i/44;return [Math.cos(a)*r,Math.sin(a)*r];});
 // ---- Headlands of lava rock on both sides, and the reef across the mouth of the cove.
 for(const e of [-1,1]){for(const [x,z,rx,rz,h] of [[17.2,-2,3.6,6.5,3.2],[15.6,-8.5,3,4.2,2.4],[18.2,4.6,2.4,4,2.2],[13.6,-13,2.4,2.6,1.5],[16.8,-11.6,2.6,3,2.1]] as const)mound(rock,e*x,z,rx,rz,h,x*e+z,{y:-.4,nu:12,nv:26});}
 for(let i=0;i<26;i++){const a=-.18-i/25*(Math.PI-.36),r=18.6+.8*noise(i*1.7,2,3),s=.8+.9*noise(i*2.3,5,1);mound(rock,Math.cos(a)*r,Math.sin(a)*r,s*1.3,s,s*.7,i*3.1,{y:-.1,nu:7,nv:14});}
 // ---- The lifeguard tower: stilts with braces, a deck with railings, a hut with windows all round, a ramp to the sand.
 const X=8.2,Z=2.6,TU=Math.PI+.45,c=Math.cos(TU),s=Math.sin(TU),F=(u:number,y:number,w:number):V3=>[X+u*c+w*s,y,Z-u*s+w*c],Y0=sand(X,Z)-.2,D=Y0+2.6;
 for(const u of [-1.4,1.4])for(const w of [-1.4,1.4]){wood.box(...F(u,(Y0+D)/2,w),.16,D-Y0,.16,TU);stone.box(...F(u,Y0+.15,w),.5,.3,.5,TU);}
 for(const u of [-1.4,1.4]){const a=F(u,Y0+.4,-1.4),b=F(u,D-.3,1.4);wood.rod(a,b,.05,6);wood.rod(F(u,Y0+.4,1.4),F(u,D-.3,-1.4),.05,6);}for(const w of [-1.4,1.4]){wood.rod(F(-1.4,Y0+.4,w),F(1.4,D-.3,w),.05,6);wood.rod(F(1.4,Y0+.4,w),F(-1.4,D-.3,w),.05,6);}
 wood.box(...F(0,D-.1,0),3.4,.2,3.4,TU);for(let i=0;i<20;i++)wood.box(...F(-1.62+i*.17,D+.02,0),.15,.04,3.5,TU);
 guard(paint,[F(.4,D+.04,-1.68),F(-1.68,D+.04,-1.68),F(-1.68,D+.04,1.68),F(1.68,D+.04,1.68),F(1.68,D+.04,-1.68)],{high:1.05,gap:1.1,w:.08});
 // The hut: boards painted, a band of windows, a door at the back, a low roof with a deep brim.
 const H=2.25,hu=1.15,hw=1.05;for(const [u0,w0,u1,w1] of [[-hu,hw,hu,hw],[hu,hw,hu,-hw],[hu,-hw,-hu,-hw],[-hu,-hw,-hu,hw]] as const){const a=F(u0,0,w0),b=F(u1,0,w1),q=(p:V3,y:number):V3=>[p[0],D+y,p[2]];paint.quad(q(a,0),q(b,0),q(b,.95),q(a,.95));paint.quad(q(a,1.95),q(b,1.95),q(b,H),q(a,H));pane.quad(q(a,.95),q(b,.95),q(b,1.95),q(a,1.95));for(const k of [0,.5,1])paint.box((a[0]+(b[0]-a[0])*k),D+1.45,(a[2]+(b[2]-a[2])*k),.07,1,.07,TU);paint.box((a[0]+b[0])/2,D+.98,(a[2]+b[2])/2,Math.hypot(b[0]-a[0],b[2]-a[2])+.1,.06,.08,Math.atan2(-(b[2]-a[2]),b[0]-a[0]));}
 red.box(...F(.45,D+1,-hw-.03),.8,1.9,.05,TU);roof.box(...F(0,D+H+.08,0),hu*2+1.1,.14,hw*2+1.1,TU);roof.box(...F(0,D+H+.24,0),hu*2+.5,.18,hw*2+.5,TU);steel.rod(F(-.9,D+H+.3,-.6),F(-.9,D+H+3.4,-.6),.03,8);cloth.quad(F(-.9,D+H+2.6,-.6),F(-.9,D+H+2.6,.45),F(-.9,D+H+3.35,.45),F(-.9,D+H+3.35,-.6));
 // The ramp to the sand, with railings on both sides.
 {const a=F(.95,D,-1.7),b=F(.95,Y0+.25,-6.6),L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.round(L/.18);for(let i=0;i<n;i++){const k=(i+.5)/n,p:V3=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];wood.box(p[0],p[1]-.02,p[2],1.1,.05,.16,TU);}for(const e of [-.55,.55]){wood.rod(F(.95+e,Y0,-6.4),F(.95+e,D-.12,-1.7),.06,6);guard(paint,[F(.95+e,D,-1.7),F(.95+e,Y0+.25,-6.6)],{high:1,gap:1.6,w:.07});}for(const w of [-3.2,-4.9])for(const e of [-.55,.55])wood.box(...F(.95+e,(Y0+(D+(Y0-D)*(w+1.7)/-4.9))/2,w),.12,D+(Y0-D)*(w+1.7)/-4.9-Y0,.12,TU);}
 // A rescue board against the stilts, and a shower on a post of timber.
 boards.push({m:new T.Matrix4().compose(new T.Vector3(...F(1.62,Y0+1.25,-.2)),new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2+.12,-TU+Math.PI/2,0,'YXZ')),new T.Vector3(1,1,1.2)),c:'#d63a2a'});
 {const x=-2.6,z=7.4,y=sand(x,z)-.1;wood.box(x,y+1.3,z,.16,2.6,.16);steel.rod([x,y+2.4,z],[x+.5,y+2.4,z],.025,8);steel.rod([x+.5,y+2.42,z],[x+.5,y+2.3,z],.08,12,.1);stone.box(x+.4,y+.06,z,1.2,.12,1.2);steel.rod([x+.12,y+1.05,z],[x+.2,y+1.05,z],.03,6);}
 // ---- The rack of surfboards: an A-frame of timber with boards standing in it, colours of a surf school.
 {const x=-6.4,z=5.6,y=sand(x,z)-.1,C=['#f4f1ea','#3a8fd0','#f2b62f','#e25c3c','#2fae9d','#f4f1ea','#d94f87','#7fc04a'];for(const e of [-1,1]){wood.rod([x+e*2.3,y,z-.7],[x+e*2.3,y+1.9,z],.06,6);wood.rod([x+e*2.3,y,z+.7],[x+e*2.3,y+1.9,z],.06,6);}wood.rod([x-2.4,y+1.9,z],[x+2.4,y+1.9,z],.06,8);for(const k of [-.45,.45])wood.box(x,y+.32,z+k,4.8,.08,.12);
  C.forEach((col,i)=>boards.push({m:new T.Matrix4().compose(new T.Vector3(x-1.95+i*.56,y+1.25,z+(i%2?.18:-.18)),new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2+(i%2?.1:-.1),Math.PI,0,'YXZ')),new T.Vector3(1,1,.95+(i%3)*.08)),c:col}));}
 // Benches of timber on lava feet along the top of the beach, a sign of the waves, palms.
 for(const [x,z,t] of [[-9.5,12.2,Math.PI+.35],[-4.6,13.4,Math.PI+.1],[4.6,13.4,Math.PI-.1],[9.5,12.2,Math.PI-.35]] as const)seat(wood,stone,x,z,t,sand(x,z)-.06);
 for(const [x,z] of [[-7.4,15.6],[7.4,15.6],[-1.6,16.4]] as const)postLamp(metal,glow,x,z,sand(x,z)-.08,3.2);glow.box(...F(0,D+H-.1,0),.5,.08,.5,TU);
 board(wood,face,3.4,9.4,.25,1.5,.95,sand(3.4,9.4)-.05);
 for(const [x,z,k] of [[-13,9,1],[-15.6,4,.85],[13.2,9.4,.95],[11.6,14.5,.8],[-10.5,15,.9],[15.4,-.2,.75],[-12,-3,.8]] as const)palms.push(spot(x,sand(x,z)-.1,z,k,x*z,.05*Math.sign(x),.06));
 // ---- Materials.
 const add=(m:Mason,k:T.Material,sh=true)=>{if(m.size)g.add(m.mesh(k,sh));};
 add(beach,crafted('beachsand',`vec2 q=vOwn.xz;float w=max(length(fwidth(q)),1e-5),near=1.-smoothstep(.004,.02,w),wet=1.-smoothstep(.36,.62,vOwn.y+.06*n3(vec3(q*.8,1.)));c=vec3(.89,.81,.64)*(.86+.18*n3(vec3(q*1.3,1.))+.08*n3(vec3(q*9.,2.))+(h1(floor(q*230.))-.5)*.25*near);c=mix(c,vec3(.55,.46,.33),wet*.75);ro=mix(.95,.32,wet);bump=(n3(vec3(q*vec2(2.,6.),3.))*.012*(1.-wet)+n3(vec3(q*34.,5.))*.003)*(1.-smoothstep(.02,.1,w));`),false);
 add(rock,lava('#3a3532',.75));add(wood,planks({color:'#9a7550',wide:.14,long:2.4,rough:.7,worn:.35}));add(paint,planks({color:'#f0c64a',wide:.13,long:3,rough:.6,worn:.15}));add(roof,new T.MeshStandardMaterial({color:'#e9ece9',roughness:.5,metalness:.3}));add(steel,polish(new T.MeshStandardMaterial({color:'#c9cdd0',roughness:.3,metalness:.85})));add(red,new T.MeshStandardMaterial({color:'#c8372a',roughness:.6}));add(stone,lava('#45403b',-5));
 add(pane,polish(new T.MeshPhysicalMaterial({color:'#9fb8c0',transparent:true,opacity:.35,roughness:.05,envMapIntensity:1.3,side:T.DoubleSide,depthWrite:false})),false);
 {const cv=document.createElement('canvas');cv.width=256;cv.height=160;const x=cv.getContext('2d')!;x.fillStyle='#f3efe4';x.fillRect(0,0,256,160);x.fillStyle='#1d5fa0';x.fillRect(8,8,240,144);x.strokeStyle='#ffffff';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(26,118);x.bezierCurveTo(70,120,82,40,140,36);x.bezierCurveTo(190,34,206,78,180,96);x.bezierCurveTo(160,108,146,90,158,78);x.stroke();x.beginPath();x.moveTo(26,136);x.lineTo(230,136);x.stroke();x.fillStyle='#f2c23a';x.beginPath();x.moveTo(206,30);x.lineTo(232,76);x.lineTo(180,76);x.closePath();x.fill();x.fillStyle='#1d5fa0';x.fillRect(204,46,4,16);x.fillRect(204,66,4,4);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;add(face,new T.MeshStandardMaterial({map:t,roughness:.6}),false);}
 {const m=new T.MeshStandardMaterial({color:'#e2b52c',roughness:.8,side:T.DoubleSide});add(cloth,m,false);}add(metal,new T.MeshStandardMaterial({color:'#2d2a27',roughness:.45,metalness:.6}));add(glow,shining('#ffd9a0',5,.3),false);
 // The swell: three waves at a time stand up over the reef, run in, steepen and spill over in foam, and die on the sand.
 const time={value:0},wave=ripples();wave.repeat.set(.17,.17);const wm=polish(new T.MeshStandardMaterial({color:'#ffffff',vertexColors:false,roughness:.07,metalness:.04,normalMap:wave,normalScale:new T.Vector2(.3,.3),envMapIntensity:1.1}));
 wm.onBeforeCompile=sh=>{sh.uniforms.uTime=time;sh.uniforms.uDay=DAY;const H=`uniform float uTime;varying float vFoam,vDeep;varying vec3 vAtW;
float sw(vec2 p,out float foam){float h=0.;foam=0.;float r=length(p);for(int i=0;i<3;i++){float k=fract(uTime*.055+float(i)/3.),zc=-16.5+k*15.2,d=p.y-zc,a=1.9*pow(max(0.,sin(min(1.,k*1.25)*3.1416)),.6)*(1.-k*.5)*(.85+.15*sin(p.x*.23+float(i)*2.))*(1.-smoothstep(13.,17.5,abs(p.x)))*(1.-smoothstep(16.5,19.,r)),w=d>0.?mix(1.6,.8,k):mix(3.4,2.4,k);float e=exp(-d*d/(w*w));h+=a*e;foam+=(smoothstep(.2,.6,k)*smoothstep(.5,.95,e)*step(-.6,d)+smoothstep(.45,.8,k)*smoothstep(.15,.6,e)*step(d,0.)*.8)*min(1.,a*1.4);}return h;}`;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+H).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{float f;vec2 p=position.xz;float h0=sw(p,f),hx=sw(p+vec2(.25,0.),f),hz=sw(p+vec2(0.,.25),f);objectNormal=normalize(vec3(-(hx-h0)/.25,1.,-(hz-h0)/.25));}').replace('#include <begin_vertex>','#include <begin_vertex>\n{float f;transformed.y+=sw(position.xz,f);vFoam=f;vDeep=smoothstep(1.,14.,-position.z);vAtW=position;}');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTime,uDay;varying float vFoam,vDeep;varying vec3 vAtW;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}').replace('#include <color_fragment>',`#include <color_fragment>
 vec3 shallow=vec3(.27,.72,.7),deep=vec3(.05,.33,.45);diffuseColor.rgb=mix(shallow,deep,vDeep*(.8+.3*nn(vAtW.xz*.2)));float q=nn(vAtW.xz*vec2(1.2,2.5)+vec2(0.,uTime*.3))*.6+nn(vAtW.xz*5.)*.4,fo=smoothstep(.2,.7,vFoam*(.6+.8*q));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,.97)*mix(.2,1.,uDay),fo*.9);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.8,smoothstep(.2,.7,vFoam));');};wm.customProgramCacheKey=()=>'bigwaves';
 {const o=water.mesh(wm,false);o.frustumCulled=false;g.add(o);}
 const foam=surf(Array.from({length:61},(_,i)=>{const x=-15+i*.5;let z=-2.3;for(let k=0;k<12;k++){if(sand(x,z)>SEA)z-=.2;else z+=.1;}return [x,SEA,z] as V3;}),()=>[0,-1],4.5,{rows:3,speed:.055});g.add(foam.mesh);
 const spray=vapour(Array.from({length:60},(_,i)=>{const a=-.4-i/59*(Math.PI-.8),r=17.8;return {from:[Math.cos(a)*r,SEA+.3,Math.sin(a)*r] as V3,drift:[-Math.cos(a)*.7,.9+.5*noise(i,2,2),-Math.sin(a)*.7] as V3,size:1.2,grow:3,life:3+(i%4)*.6};}),{thick:.3,fall:1.4});g.add(spray.mesh);
 {const geo=surfboard(),o=many(g,geo,new T.MeshStandardMaterial({color:'#ffffff',roughness:.25,envMapIntensity:1.1}),boards.map(b=>b.m));boards.forEach((b,i)=>o.setColorAt(i,new T.Color(b.c)));}
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms);
 return {group:g,tick:t=>{time.value=t;foam.time.value=t;spray.time.value=t;wave.offset.set(t*.006,t*.016);}};}
