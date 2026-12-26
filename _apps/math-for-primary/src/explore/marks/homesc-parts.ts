import * as T from 'three';
import {DAY} from '../alive';
import {flowerBed,petalsOf} from '../blooms';
import {Mason,type V3} from '../mason';
import {laid,polish} from '../stuff';
import {bush,foliage} from '../trees';

/** Shared by the concert hall, stadium, library, fire station, bookshop and tea house. */
export const TAU=Math.PI*2;
export const luck=(seed:number)=>()=>(seed=(seed*16807)%2147483647)/2147483647;
type Hole=[number,number,number,number];
/** A wall to build against: u runs to the right along it, y up, o out of it. (x,z) is where u is zero; `turn` 0 looks to +z. */
export function side(x:number,z:number,turn=0){const c=Math.cos(turn),s=Math.sin(turn),at=(u:number,y:number,o=0):V3=>[x+u*c+o*s,y,z-u*s+o*c];
 const pane=(m:Mason,u0:number,u1:number,y0:number,y1:number,o=0,uv?:[number,number,number,number])=>{m.quad(at(u0,y0,o),at(u1,y0,o),at(u1,y1,o),at(u0,y1,o),uv??[u0,y0,u1,y1]);},
  block=(m:Mason,u0:number,u1:number,y0:number,y1:number,o0:number,o1:number,skip='')=>{const p=at((u0+u1)/2,(y0+y1)/2,(o0+o1)/2);m.box(p[0],p[1],p[2],u1-u0,y1-y0,o1-o0,turn,skip);},
  /* The four inner faces of an opening. */
  reveal=(m:Mason,[a,b,c0,d]:Hole,deep:number,o=0,head=true)=>{m.quad(at(a,c0,o),at(a,c0,o-deep),at(a,d,o-deep),at(a,d,o));m.quad(at(b,c0,o-deep),at(b,c0,o),at(b,d,o),at(b,d,o-deep));m.quad(at(a,c0,o),at(b,c0,o),at(b,c0,o-deep),at(a,c0,o-deep));if(head)m.quad(at(a,d,o-deep),at(b,d,o-deep),at(b,d,o),at(a,d,o));},
  /* A wall with openings cut out of it. */
  holes=(m:Mason,u0:number,u1:number,y0:number,y1:number,list:Hole[],deep=.25,o=0)=>{const us=[...new Set([u0,u1,...list.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b),ys=[...new Set([y0,y1,...list.flatMap(h=>[h[2],h[3]])])].sort((a,b)=>a-b);for(let i=0;i<us.length-1;i++)for(let j=0;j<ys.length-1;j++){const u=(us[i]+us[i+1])/2,y=(ys[j]+ys[j+1])/2;if(!list.some(h=>u>h[0]&&u<h[1]&&y>h[2]&&y<h[3]))pane(m,us[i],us[i+1],ys[j],ys[j+1],o);}for(const h of list)reveal(m,h,deep,o);},
  bow=(u0:number,u1:number,spring:number,rise:number,k:number):[number,number]=>[(u0+u1)/2-(u1-u0)/2*Math.cos(k*Math.PI),spring+rise*Math.sin(k*Math.PI)],
  /* Masonry over a round arch, up to a level top, with the curved underside. */
  arch=(m:Mason,u0:number,u1:number,spring:number,rise:number,top:number,deep:number,o=0,n=16)=>{for(let i=0;i<n;i++){const [a,p]=bow(u0,u1,spring,rise,i/n),[b,q]=bow(u0,u1,spring,rise,(i+1)/n);m.quad(at(a,p,o),at(b,q,o),at(b,top,o),at(a,top,o),[a,p,b,top]);m.quad(at(a,p,o-deep),at(b,q,o-deep),at(b,q,o),at(a,p,o));}},
  /* The round part of a window under such an arch. */
  fan=(m:Mason,u0:number,u1:number,spring:number,rise:number,o=0,n=16)=>{for(let i=0;i<n;i++){const [a,p]=bow(u0,u1,spring,rise,i/n),[b,q]=bow(u0,u1,spring,rise,(i+1)/n);m.quad(at(a,spring,o),at(b,spring,o),at(b,q,o),at(a,p,o),[a,spring,b,(p+q)/2]);}},
  /* A band that follows the arch: a row of wedge stones or a frame. */
  band=(m:Mason,u0:number,u1:number,spring:number,rise:number,w:number,o0:number,o1:number,n=16)=>{for(let i=0;i<n;i++){const A=bow(u0,u1,spring,rise,i/n),B=bow(u0,u1,spring,rise,(i+1)/n),C=bow(u0-w,u1+w,spring,rise+w,(i+1)/n),D=bow(u0-w,u1+w,spring,rise+w,i/n);m.quad(at(...A,o1),at(...B,o1),at(...C,o1),at(...D,o1));m.quad(at(...D,o1),at(...C,o1),at(...C,o0),at(...D,o0));m.quad(at(...A,o0),at(...B,o0),at(...B,o1),at(...A,o1));}};
 return {at,pane,block,reveal,holes,bow,arch,fan,band,turn};}
export type Side=ReturnType<typeof side>;
/** A flat ring that looks up. */
export const disc=(m:Mason,x:number,z:number,r0:number,r1:number,y:number,n=64,a0=0,a1=TAU)=>m.sheet(1,n,(i,j)=>{const a=a0+(a1-a0)*j/n,r=i?r1:Math.max(.01,r0);return [x+Math.sin(a)*r,y,z+Math.cos(a)*r];},(i,j)=>{const a=a0+(a1-a0)*j/n,r=i?r1:r0;return [x+Math.sin(a)*r,z+Math.cos(a)*r];});
/** An upright wall round a circle, seen from outside (or from inside with `inner`). */
export const hoop=(m:Mason,x:number,z:number,r:number,y0:number,y1:number,n=64,a0=0,a1=TAU,inner=false)=>{for(let i=0;i<n;i++){const p=(e:number,y:number):V3=>{const a=a0+(a1-a0)*e/n;return [x+Math.sin(a)*r,y,z+Math.cos(a)*r];},w=(a1-a0)*r/n,uv:[number,number,number,number]=[i*w,y0,(i+1)*w,y1];inner?m.quad(p(i+1,y0),p(i,y0),p(i,y1),p(i+1,y1),uv):m.quad(p(i,y0),p(i+1,y0),p(i+1,y1),p(i,y1),uv);}};
/** A small ball or knob. */
export const ball=(m:Mason,x:number,y:number,z:number,r:number,n=8,flat=1)=>m.sheet(n,n*2,(i,j)=>{const a=i/n*Math.PI,b=j/n*Math.PI;return [x+Math.sin(a)*Math.sin(b)*r,y+Math.cos(a)*r*flat,z+Math.sin(a)*Math.cos(b)*r];},(i,j)=>[i/n,j/n]);
/** Stone and paint that has stood in the rain: cloudy, streaked, never one flat colour. */
export const aged=(m:T.MeshStandardMaterial)=>{const p=laid('plaster',1.7).map;if(p){m.map=p;m.color.multiplyScalar(2.15);}const old=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{old.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nfloat soft(vec2 p);').replace('void main() {','float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hb(i),hb(i+vec2(1.,0.)),f.x),mix(hb(i+vec2(0.,1.)),hb(i+vec2(1.,1.)),f.x),f.y);}\nvoid main() {').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\ndiffuseColor.rgb*=mix(.8,1.07,soft(vAt*vec2(.7,.45))*.55+soft(vAt*vec2(5.,.35)+9.)*.45);');};m.customProgramCacheKey=()=>key.call(m)+'aged';return m;};
/** Any material that also gives a little light of its own after dark, as if lamps stood near it. */
export const warmed=<M extends T.MeshStandardMaterial>(m:M,glow:string,power:number)=>{const old=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{old.call(m,s,r);s.uniforms.uDark=DAY;s.uniforms.uWarm={value:new T.Color(glow)};s.fragmentShader='uniform float uDark;uniform vec3 uWarm;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uWarm*(1.-uDark)*${power.toFixed(3)};`);};m.customProgramCacheKey=()=>key.call(m)+'warmed'+glow+power;return m;};
/** Real see-through glass. */
export const clear=(tint='#cfe3e8',opacity=.2)=>polish(new T.MeshPhysicalMaterial({color:tint,transparent:true,opacity,roughness:.04,envMapIntensity:1.3,depthWrite:false}));
export const put=(x:number,y:number,z:number,sx=1,turn=0,sy=sx,sz=sx,tilt=0,roll=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(tilt,turn,roll,'YXZ')),new T.Vector3(sx,sy,sz));
export const many=(g:T.Group,geo:T.BufferGeometry,m:T.Material,l:T.Matrix4[],shade=true,hue?:(i:number)=>T.Color)=>{const o=new T.InstancedMesh(geo,m,l.length);l.forEach((q,i)=>{o.setMatrixAt(i,q);if(hue)o.setColorAt(i,hue(i));});o.castShadow=shade;o.receiveShadow=true;o.computeBoundingSphere();g.add(o);return o;};
/** Shrubs, hedges and climbing plants; `fine` 0 is the fullest. Where the colour is one of PETALS, flowers stand between the leaves. */
export const greens=(g:T.Group,l:T.Matrix4[],fine:0|1|2=1,hue?:(i:number)=>T.Color,shade=true)=>{const LEAF=['#eaffd8','#d2efc0','#f2ffcf'].map(c=>new T.Color(c)),gay=new Set<number>();if(hue)l.forEach((_,i)=>{if(PETALS.includes(hue(i)))gay.add(i);});const up=new T.Matrix4().makeScale(1.75,2.2,1.75);
 if(gay.size)many(g,flowerBed()[2],petalsOf(),[...gay].filter((_,i)=>gay.size<80||i%5<3).map(i=>l[i].clone().multiply(up)),false);return many(g,bush().leaves[fine],foliage('bush'),l,shade,hue&&(i=>gay.has(i)?LEAF[i%3]:hue(i)));};
export const PETALS=([[3.4,.75,2.2],[3.2,.6,.9],[2.1,.8,3.6],[3.4,2,.7],[2.8,2.6,2.8]] as const).map(c=>new T.Color(...c));
/** A lamp post: foot, shaft with rings, arm and a glass lantern. */
export function lantern(iron:Mason,light:Mason,x:number,z:number,h=3.6,y=.09){iron.rod([x,y,z],[x,y+.12,z],.17,12);iron.rod([x,y+.12,z],[x,y+.7,z],.11,12,.075);iron.rod([x,y+.7,z],[x,y+.76,z],.1,12);iron.rod([x,y+.76,z],[x,y+h-.6,z],.05,10,.038);iron.rod([x,y+h-.9,z],[x,y+h-.86,z],.08,10);for(const e of [-1,1])iron.rod([x-e*.28,y+h-.98,z],[x+e*.02,y+h-.98,z],.018,6);iron.rod([x,y+h-.6,z],[x,y+h-.54,z],.13,6,.17);light.rod([x,y+h-.54,z],[x,y+h-.14,z],.12,6,.17);for(let i=0;i<6;i++){const a=i/6*TAU;iron.rod([x+Math.cos(a)*.125,y+h-.54,z+Math.sin(a)*.125],[x+Math.cos(a)*.178,y+h-.14,z+Math.sin(a)*.178],.012,4);}iron.rod([x,y+h-.14,z],[x,y+h+.06,z],.22,6,.05);iron.rod([x,y+h+.06,z],[x,y+h+.2,z],.03,6,.008);}
/** A bench of wooden slats on iron legs. */
export function seat(wood:Mason,iron:Mason,x:number,z:number,t=0,w=1.8,y=.09){const f=side(x,z,t);for(let i=0;i<4;i++)f.block(wood,-w/2,w/2,y+.42,y+.46,-.2+i*.115,-.1+i*.115);for(let i=0;i<3;i++)f.block(wood,-w/2,w/2,y+.56+i*.13,y+.65+i*.13,-.27-i*.025,-.23-i*.025);for(const e of [-w/2+.15,w/2-.15]){f.block(iron,e-.025,e+.025,y,y+.42,-.22,-.17);f.block(iron,e-.025,e+.025,y,y+.42,.17,.22);f.block(iron,e-.025,e+.025,y+.36,y+.42,-.22,.22);iron.rod(f.at(e,y+.42,-.2),f.at(e,y+.93,-.3),.024,6);iron.rod(f.at(e,y+.64,-.24),f.at(e,y+.64,.2),.02,6);iron.rod(f.at(e,y+.64,.2),f.at(e,y+.42,.2),.02,6);}}
