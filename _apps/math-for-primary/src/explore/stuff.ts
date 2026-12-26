import * as T from 'three';
import {DAY} from './alive';
import {relief,surface} from './surfaces';

/** What landmarks are made of. Everything polished mirrors the street around the child. */
export const POLISHED:{set:Set<T.MeshStandardMaterial>|null}={set:null};
/** The land around the place that is being built: its own meadow takes the same green. */
export const HERE={soil:new T.Color('#86ba4c')};
export const polish=<M extends T.MeshStandardMaterial>(m:M)=>{POLISHED.set?.add(m);return m;};
const HASH='float hb(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
/** Glass walls with a furnished room behind every pane: curtains, a bed, lamps, some still awake at night. The texture measures are metres. */
export function rooms(o:{wide:number;high:number;deep?:number;tint?:string;awake?:number;office?:boolean}){const m=new T.MeshStandardMaterial({color:o.tint??'#9fb4bf',roughness:.05,metalness:.88,envMapIntensity:1.15}),f=(v:number)=>v.toFixed(3),deep=o.deep??5.5;
 m.onBeforeCompile=s=>{s.uniforms.uDay=DAY;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vAt;varying vec3 vSpot,vSide,vAlong;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=uv;vSpot=(modelMatrix*vec4(position,1.)).xyz;vSide=normalize(mat3(modelMatrix)*normal);vAlong=normalize(cross(vec3(0.,1.,0.),vSide));');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec2 vAt;varying vec3 vSpot,vSide,vAlong;uniform float uDay;${HASH}
vec3 within(vec2 at,vec3 d,out float light){vec2 cell=vec2(${f(o.wide)},${f(o.high)}),id=floor(at/cell),p=fract(at/cell)*cell;float q=hb(id),q2=hb(id*1.7+3.1),q3=hb(id*2.3+8.7);vec3 far=vec3(((d.x>0.?cell.x:0.)-p.x)/(abs(d.x)<1e-4?1e-4:d.x),((d.y>0.?cell.y:0.)-p.y)/(abs(d.y)<1e-4?1e-4:d.y),${f(deep)}/max(.02,d.z));float k=min(far.x,min(far.y,far.z));vec3 h=vec3(p,0.)+d*k;vec2 w=h.xy/cell;
 vec3 wall=mix(vec3(.74,.68,.58),mix(vec3(.62,.64,.62),vec3(.7,.56,.44),q2),q),c;light=step(1.-${f(o.awake??.5)},q3);
 if(k==far.z){c=wall*.7;${o.office?'c=mix(c,vec3(.5,.52,.55),step(.5,fract(w.x*3.))*step(w.y,.5)*.6);':`float bed=step(w.y,.42)*step(abs(w.x-.5),.34);c=mix(c,vec3(.3,.2,.13)*(1.+q2),bed);c=mix(c,vec3(.55,.5,.45)*(.6+.8*q),step(abs(w.y-.7),.12)*step(abs(w.x-.5),.2));`}}
 else if(k==far.y)c=d.y>0.?vec3(.84,.82,.78):mix(vec3(.42,.3,.2),vec3(.5,.46,.42),step(.5,q2));else c=wall*.55;
 ${o.office?'':`{/* The bed stands in the room. */float u=(${f(deep*.45)})/max(.02,d.z);vec3 b=vec3(p,0.)+d*u;if(u<k&&b.y<.62&&abs(b.x-cell.x*.5)<.95&&b.y>.1)c=mix(vec3(.86,.84,.8),vec3(.5,.42,.36),step(b.y,.3));}`}
 float lamp=exp(-dot(h-vec3(cell.x*.16,.95,${f(deep*.9)}),h-vec3(cell.x*.16,.95,${f(deep*.9)}))*1.6)+exp(-dot(h-vec3(cell.x*.84,.95,${f(deep*.9)}),h-vec3(cell.x*.84,.95,${f(deep*.9)}))*1.6);${o.office?'lamp=step(k,far.y+.001)*step(0.,d.y)*step(.35,fract(h.z*.6))*step(abs(fract(h.x*.9)-.5),.22);':''}
 c*=mix(vec3(.2)+lamp*.8*mix(1.,light,1.-uDay),vec3(1.,.86,.66)*(.5+lamp*2.4),light*(1.-uDay))*mix(1.,.55,h.z/${f(deep)});c*=mix(1.,1.7,uDay*(1.-smoothstep(0.,3.,h.z)));
 // Sheer curtains and heavy ones, each pulled as far as the guest likes.
 vec2 g=p/cell;float open=.12+.8*q2,cloth=max(step(g.x,.5-open*.5),step(.5+open*.5,g.x)),fold=.8+.2*sin(at.x*26.);vec3 cur=mix(vec3(.86,.83,.77),vec3(.52,.42,.36),step(.8,q))*fold;c=mix(c,cur*mix(vec3(.1,.11,.14)+vec3(.62,.5,.34)*light,vec3(.62),uDay),cloth*.9);return c;}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 ray=normalize(vSpot-cameraPosition),n=normalize(vSide);float face=clamp(-dot(ray,n),0.,1.),near=1.-smoothstep(150.,330.,distance(vSpot,cameraPosition)),mirror=mix(.16,1.,pow(1.-face,2.4));vec3 d=vec3(dot(ray,vAlong),ray.y,max(.02,-dot(ray,n)));float light;vec3 c=within(vAt,d,light);vec3 flat_=mix(vec3(.05,.06,.08),vec3(.7,.55,.36),light*(1.-uDay))*mix(1.,.5,uDay);
 totalEmissiveRadiance+=mix(flat_,c,near)*(1.-mirror)*mix(1.25,.5,uDay);diffuseColor.rgb*=mirror*mix(.55,1.,uDay);
 // Each pane sits a hair differently in its frame, so the reflections break.
 vec2 pane=floor(vAt/vec2(${f(o.wide/3)},${f(o.high)}));normal=normalize(normal+(vec3(hb(pane),hb(pane+7.),hb(pane+13.))-.5)*.022);}`);};m.customProgramCacheKey=()=>`rooms${o.wide}${o.high}${deep}${o.awake}${o.office}`;return polish(m);}
/** Metal or stone in large plates: fine joints, and no two plates quite the same. */
export function plates(o:{color:string;wide:number;high:number;rough?:number;metal?:number;joint?:number}){const m=new T.MeshStandardMaterial({color:o.color,roughness:o.rough??.42,metalness:o.metal??.25,envMapIntensity:.9}),f=(v:number)=>v.toFixed(3);m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vAt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=uv;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec2 vAt;${HASH}`).replace('#include <color_fragment>',`#include <color_fragment>
 {vec2 c=vec2(${f(o.wide)},${f(o.high)}),q=vAt/c,e=min(fract(q),1.-fract(q))*c;vec2 px=fwidth(vAt);float w=${f(o.joint??.018)};vec2 l=1.-smoothstep(vec2(w),vec2(w)+px*1.5,e);l*=clamp(w*2.6/max(px,vec2(1e-4)),0.,1.);float gap=max(l.x,l.y);float tone=hb(floor(q));diffuseColor.rgb*=mix(.95+.09*tone,.42,gap);/* Rain leaves faint streaks below the joints. */diffuseColor.rgb*=1.-.07*hb(vec2(floor(vAt.x*7.),1.))*smoothstep(0.,1.,1.-fract(q.y));}`);};m.customProgramCacheKey=()=>`plates${o.wide}${o.high}${o.joint}`;return m;}
const tiled=(t:T.Texture|null|undefined,n:number)=>{if(!t)return null;const c=t.clone();c.wrapS=c.wrapT=T.RepeatWrapping;c.repeat.set(1/n,1/n);c.needsUpdate=true;return c;};
/** Photographed stone, wood or paving, laid in metres. */
export const laid=(what:Parameters<typeof surface>[0],size:number,color='#ffffff',rough=.85)=>{let r:T.Texture|null=null;try{r=tiled(relief(what as Parameters<typeof relief>[0]),size);}catch{/* Smooth. */}return new T.MeshStandardMaterial({color,map:tiled(surface(what),size),normalMap:r,roughness:rough});};
/** Something that shines at night and is merely bright by day. */
export function shining(color:string,night=3,day=.25){/* A lamp should look bright, not burn a white hole into the picture: strong ones are held back. */night=night>1.6?1.6+(night-1.6)*.36:night;const m=new T.MeshStandardMaterial({color:'#e9ecee',emissive:color,emissiveIntensity:1,roughness:.4});m.onBeforeCompile=s=>{s.uniforms.uDay=DAY;s.fragmentShader='uniform float uDay;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(${night.toFixed(2)},${day.toFixed(2)},uDay);`);};m.customProgramCacheKey=()=>`shining${night}${day}`;return m;}
