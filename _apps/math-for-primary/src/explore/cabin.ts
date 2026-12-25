import * as T from 'three';
import {DAY} from './alive';

/**
 * Buses, vans and trucks get real glass: behind every window lies the inside of the vehicle, with rows of seats, passengers, a lit
 * ceiling and the windows of the other side, all in the right place from wherever one looks. The bodywork is lacquered.
 */
export function cabin(o:{map:T.Texture;shine:T.Texture;size:[w:number,h:number,l:number];up:number;floors:[floor:number,ceiling:number][];rows:boolean;tint?:string}):T.MeshPhysicalMaterial{
 const m=new T.MeshPhysicalMaterial({map:o.map,roughnessMap:o.shine,metalnessMap:o.shine,roughness:1,metalness:1,envMapIntensity:1.05,clearcoat:1,clearcoatRoughness:.04}),[w,,l]=o.size,f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=s=>{s.uniforms.uDay=DAY;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;varying vec3 vEye;varying vec3 vN0;varying float vWho;').replace('#include <begin_vertex>',`#include <begin_vertex>
 vO=position;vN0=normal;mat4 toW=modelMatrix;
 #ifdef USE_INSTANCING
 toW=modelMatrix*instanceMatrix;vWho=float(gl_InstanceID);
 #else
 vWho=7.;
 #endif
 vEye=(inverse(toW)*vec4(cameraPosition,1.)).xyz;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO;varying vec3 vEye;varying vec3 vN0;varying float vWho;uniform float uDay;
float hc(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/** What the eye meets inside, between one floor and one ceiling. */
vec3 inner(vec3 p,vec3 d,float lo,float hi,out float glow){float W=${f(w/2-.06)},L=${f(l/2-.08)};vec3 inv=1./(d+vec3(1e-5)*sign(d+1e-6));float tx=((d.x>0.?W:-W)-p.x)*inv.x,ty=((d.y>0.?hi:lo)-p.y)*inv.y,tz=((d.z>0.?L:-L)-p.z)*inv.z,t=min(tx,min(ty,tz));vec3 q=p+d*t,c;glow=0.;
 if(t==ty){if(d.y>0.){float strip=smoothstep(.09,.05,abs(abs(q.x)-.62));glow=strip;c=mix(vec3(.62,.64,.64),vec3(1.),strip);}else c=mix(vec3(.13,.14,.16),vec3(.3,.3,.31),smoothstep(.3,.24,abs(q.x)));}
 else{/* The other side: a wall below and above, and between them daylight. */float open=smoothstep(lo+.72,lo+.76,q.y)*smoothstep(hi-.2,hi-.24,q.y);if(t==tx)open*=smoothstep(.03,.06,abs(fract(q.z/1.45)-.5)*1.);c=mix(vec3(.4,.42,.42),mix(vec3(.05,.08,.15),vec3(.62,.72,.8),uDay),open);glow=open*uDay*.35;}
 ${o.rows?`float step0=.86,k0=d.z>0.?ceil(p.z/step0):floor(p.z/step0),best=t;for(int i=0;i<7;i++){float z=(k0+float(i)*sign(d.z))*step0,u=(z-p.z)*inv.z;if(u<=0.||u>=best||abs(z)>L-.7)continue;vec3 a=p+d*u;float side=abs(a.x);float id=floor(z/step0+.5)*7.+floor(a.x/.46)+vWho*13.;float mx=(fract(side/.46)-.5)*.46;
  float back=step(.3,side)*step(side,1.22)*step(a.y,lo+1.02)*step(lo+.3,a.y)*step(abs(mx),.205);float y=a.y-lo;
  if(hc(vec2(id,3.))>.52&&side>.3){/* Somebody sits here. */float head=length(vec2(mx*1.15,y-1.24)),sh=step(abs(mx),.2-.35*max(0.,y-1.))*step(y,1.12)*step(.6,y);vec3 skin=mix(vec3(.72,.5,.38),vec3(.3,.18,.12),hc(vec2(id,5.))),hair=mix(vec3(.04,.03,.03),vec3(.22,.13,.07),hc(vec2(id,9.)));if(head<.125){c=mix(skin,hair,smoothstep(-.02,.03,y-1.25))*(.35+.65*sqrt(max(0.,1.-head*head/.0157)))*.8;glow=0.;best=u;continue;}if(sh>.5){c=.2+.5*vec3(hc(vec2(id,1.)),hc(vec2(id,2.)),hc(vec2(id,4.)));c*=.62*(.35+.65*sqrt(max(0.,1.-mx*mx/.042)))*mix(.7,1.,smoothstep(.6,1.1,y));glow=0.;best=u;continue;}}
  if(back>.5){float edge=smoothstep(.205,.17,abs(mx))*smoothstep(1.02,.96,y);c=mix(vec3(.05,.05,.06),mix(vec3(.1,.2,.42),vec3(.16,.32,.5),step(.5,fract(y*9.+mx*9.))*.35),edge)*(.75+.25*step(.86,y));glow=0.;best=u;}
  if(abs(side-.3)<.018&&y<${f(2)}){c=vec3(.75,.62,.12);glow=0.;best=u;}}t=best;`:`{float u=(1.1-p.z)*inv.z;if(d.z<0.&&p.z>1.2&&u>0.&&u<t){vec3 a=p+d*u;float mx=abs(abs(a.x)-.42),y=a.y-lo;if(mx<.25&&y<1.05){c=vec3(.1,.11,.13);glow=0.;t=u;}if(a.x>0.&&length(vec2(a.x-.42,y-1.22))<.13){c=vec3(.45,.3,.22);t=u;}}}`}
 return c*mix(.95,.36,smoothstep(0.,5.,t));}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float pane=smoothstep(.45,.56,metalnessFactor)*smoothstep(.2,.1,roughnessFactor);if(pane>.01){vec3 d=normalize(vO-vEye),n=normalize(vN0);float lo=${f(o.floors[0][0])},hi=${f(o.floors[0][1])};${o.floors[1]?`if(vO.y>${f((o.floors[0][1]+o.floors[1][0])/2)}){lo=${f(o.floors[1][0])};hi=${f(o.floors[1][1])};}`:''}
 float lamp;vec3 c=inner(vO-n*.04,d,lo,hi,lamp);float face=clamp(-dot(d,n),0.,1.),mirror=.1+.9*pow(1.-face,3.2);vec3 light=mix(vec3(1.,.93,.8)*.85,vec3(.3,.33,.36),uDay);totalEmissiveRadiance+=(c*light+vec3(1.,.95,.85)*lamp*mix(1.5,.5,uDay))*(1.-mirror)*pane*${o.rows?'1.':'.6'};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.015,.018),pane);metalnessFactor*=1.-pane;roughnessFactor=mix(roughnessFactor,.03,pane);}
  else{float away=clamp(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);diffuseColor.rgb*=mix(1.,.62,pow(away,2.))*mix(.86,1.,smoothstep(.3,1.1,vO.y));}}`);};m.customProgramCacheKey=()=>`cabin${f(w)}${f(l)}${o.floors.flat().join()}${o.rows}`;return m;}
