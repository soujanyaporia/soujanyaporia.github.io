import * as T from 'three';
import {Mason,type V3} from '../mason';
import {barkOf,fir,foliage,grow} from '../trees';
import {fernClump,petalsOf} from '../blooms';
import {ripples} from '../../game3d/real/kit';
import {polish} from '../stuff';
import {DAY} from '../alive';
import {crag,many,noise,rough,spot,turned,washed,weathered} from './turned';

/** Shared parts of the mountain, jungle and dino places: frames that turn, faces that find their outside, snow, firs, rocks, chalets. Metres. */
export const TAU=Math.PI*2;
const sub=(a:V3,b:V3):V3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a:V3,b:V3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=(a:V3):V3=>{const l=Math.hypot(...a);return l>1e-9?[a[0]/l,a[1]/l,a[2]/l]:[0,1,0];};
/** A face whose front is the side `out` points to, whatever order its corners come in. */
export const face=(m:Mason,a:V3,b:V3,c:V3,d:V3,out:V3,uv?:[number,number,number,number])=>dot(cross(sub(b,a),sub(d,a)),out)<0?m.quad(d,c,b,a,uv):m.quad(a,b,c,d,uv);
/** A place turned about the upright: `at(u,y,w)` takes u to the right and w towards the front. */
export interface Frame {turn:number;at:(u:number,y:number,w:number)=>V3;box:(m:Mason,u:number,y:number,w:number,W:number,H:number,D:number,t?:number,skip?:string)=>void;sub:(u:number,w:number,t:number)=>Frame}
export const frame=(x:number,z:number,turn=0):Frame=>{const c=Math.cos(turn),s=Math.sin(turn),at=(u:number,y:number,w:number):V3=>[x+u*c+w*s,y,z-u*s+w*c];return {turn,at,box:(m,u,y,w,W,H,D,t=0,skip='')=>{const p=at(u,0,w);m.box(p[0],y,p[2],W,H,D,turn+t,skip);},sub:(u,w,t)=>{const p=at(u,0,w);return frame(p[0],p[2],turn+t);}};};
/** One of the four walls of a block `w` wide and `d` deep: k=0 front, 1 right, 2 back, 3 left. Its own w runs outward from the middle. */
export const wallOf=(F:Frame,k:number)=>F.sub(0,0,k*Math.PI/2);
/** A matrix from place, turn and size. */
export const at4=(p:V3,turn=0,s:number|V3=1,tilt=0,roll=0)=>spot(p[0],p[1],p[2],s,turn,tilt,roll);

// ---- Snow.
export const snowy=()=>washed(new T.MeshStandardMaterial({color:'#f3f7fc',roughness:.86,envMapIntensity:.8}),0,9,.12,'#ffe8c8');
/** A drift on a flat place, soft at its edges: middle, width, depth, height of the place it lies on. */
export function drift(m:Mason,cx:number,cz:number,w:number,d:number,y:number,h=.2,turn=0,lip=.05){const c=Math.cos(turn),s=Math.sin(turn),n=Math.min(30,Math.max(4,Math.round(w/.3))),k=Math.min(24,Math.max(3,Math.round(d/.3)));return m.sheet(n,k,(i,j)=>{const e=Math.min(1,Math.min(i,n-i,j,k-j)*.62),u=-w/2-lip+(w+lip*2)*i/n,v=d/2+lip-(d+lip*2)*j/k,X=cx+u*c+v*s,Z=cz-u*s+v*c,q=noise(X*1.3+7,Z*1.3,2);return [X+(noise(X*2,Z*2,5)-.5)*.06,y-.02+h*Math.sqrt(e)*(.55+.75*q),Z+(noise(X*2,Z*2,6)-.5)*.06];},(i,j)=>[i*.3,j*.3]);}
/** A heap of snow on the ground, `w` and `d` its half sizes; its rim is ragged and runs out into the ground. */
export const heap=(m:Mason,x:number,z:number,w:number,d:number,h:number,y=.07)=>m.sheet(9,28,(i,j)=>{const a=j/28*TAU,k=1+.22*(noise(Math.cos(a)*1.6+x,Math.sin(a)*1.6+z,4)-.5),r=(i/9)**.8*k,n=noise(x+Math.cos(a)*r*2.2,z+Math.sin(a)*r*2.2,3);return [x+Math.cos(a)*r*w,y-.04+h*Math.sqrt(Math.max(0,1-(i/9)**2))*(.6+.6*n),z+Math.sin(a)*r*d];},(i,j)=>[i*.3*w,j*.3],true);
/** A smooth line through a few points of a profile. */
export const smooth=(l:[number,number][],k=4):[number,number][]=>{const o:[number,number][]=[];for(let i=0;i<l.length-1;i++){const a=l[Math.max(0,i-1)],b=l[i],c=l[i+1],d=l[Math.min(l.length-1,i+2)];for(let e=0;e<k;e++){const t=e/k,t2=t*t,t3=t2*t,f=(q:number)=>.5*(2*b[q]+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(-a[q]+3*b[q]-3*c[q]+d[q])*t3);o.push([f(0),f(1)]);}}o.push(l[l.length-1]);return o;};
/** Snow lying on a sloping face a-b-c-d (eave a-b, top d-c, anticlockwise from above): thick in the middle, a lip over the eave. */
export function blanket(m:Mason,a:V3,b:V3,c:V3,d:V3,thick=.26,lip=.12){const N=unit(cross(sub(b,a),sub(d,a))),v=unit(sub(d,a)),L=Math.hypot(...sub(b,a)),H=Math.hypot(...sub(d,a)),n=Math.max(4,Math.min(48,Math.round(L/.34))),k=Math.max(3,Math.min(30,Math.round(H/.34)));
 return m.sheet(n,k,(i,j)=>{const s=i/n,t=j/k,P=[0,1,2].map(e=>(a[e]*(1-s)+b[e]*s)*(1-t)+(d[e]*(1-s)+c[e]*s)*t) as V3,q=noise(P[0]*1.2+3,P[1]*1.2,P[2]*1.2),e=Math.min(1,Math.min(i,n-i)*.55)*(j?Math.min(1,(k-j)*.8+.4):.55),o=.015+thick*Math.sqrt(e)*(.6+.6*q),back=j?0:lip;return [P[0]+N[0]*o-v[0]*back,P[1]+N[1]*o-v[1]*back-(j?0:.04),P[2]+N[2]*o-v[2]*back];},(i,j)=>[i*.3,j*.3]);}
/** Icicles along an eave from a to b. */
export function icicles(l:T.Matrix4[],a:V3,b:V3,seed=1,gap=.22){const L=Math.hypot(a[0]-b[0],a[2]-b[2]),n=Math.floor(L/gap);for(let i=1;i<n;i++){const k=i/n,q=noise(i*.7,seed,3);if(q<.36)continue;l.push(spot(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k+.01,a[2]+(b[2]-a[2])*k,[.7+q*.6,.1+(q-.36)**1.5*1.6,.7+q*.6],i*2.1));}}
export const icicle=()=>new T.ConeGeometry(.035,1,6,1,true).rotateX(Math.PI).translate(0,-.5,0);
export const ice=()=>new T.MeshStandardMaterial({color:'#e4f2fa',roughness:.06,metalness:.1,transparent:true,opacity:.82,envMapIntensity:1.5});
/** Fir trees whose tips carry snow. */
export function firs(g:T.Group,l:T.Matrix4[],snow=.62){const f=fir(),leaf=foliage('needle');if(snow>0){const o=leaf.onBeforeCompile,k=leaf.customProgramCacheKey();leaf.onBeforeCompile=(s,r)=>{o.call(leaf,s,r);s.vertexShader='varying float vTip;\n'+s.vertexShader.replace('#include <begin_vertex>','vTip=color.r;\n#include <begin_vertex>');s.fragmentShader='varying float vTip;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.88,.95),smoothstep(.55,1.05,vTip)*${snow.toFixed(2)});`);};leaf.customProgramCacheKey=()=>k+'snowy'+snow;}many(g,f.leaves[1],leaf,l);if(f.bark)many(g,f.bark[1],barkOf(),l);}
/** Rough rocks half sunk in the ground: [x, z, size, height]. */
export function rocks(m:Mason,l:readonly (readonly [number,number,number,number])[],y=.05){for(const [x,z,s,h] of l){const seed=x*3.7+z;m.sheet(18,26,(i,j)=>{const b=-.35+i/18*(Math.PI/2+.35),a=j/26*TAU,c=Math.cos(b),X=Math.cos(a)*c,Y=Math.sin(b),Z=Math.sin(a)*c,q=1+.42*rough(X*1.6+seed,Y*1.6,Z*1.6,4)+.1*Math.abs(rough(X*5+seed,Y*5,Z*5,2));return [x+X*s*q,y+Y*h*q,z+Z*s*q];},(i,j)=>[j*.35*s,i*.25*s]);}return m;}
export const snowRock=()=>weathered(crag(3.4,'#96938f',1.4),1.3,{color:'#f4f9ff'});

// ---- Small things.
/** A wooden bench on iron feet. */
export function bench(wood:Mason,iron:Mason,F:Frame,u:number,w:number,t=0,long=1.8){const B=F.sub(u,w,t);for(let i=0;i<4;i++)B.box(wood,0,.45,-.18+i*.13,long,.045,.11);for(let i=0;i<3;i++)B.box(wood,0,.63+i*.14,-.29-i*.025,long,.1,.035);for(const e of [-1,1]){B.box(iron,e*long*.38,.22,-.15,.06,.44,.06);B.box(iron,e*long*.38,.22,.17,.06,.44,.06);B.box(iron,e*long*.38,.42,.01,.06,.04,.44);B.box(iron,e*long*.38,.68,-.33,.05,.56,.04);}}
/** An iron lantern on a post, or (`wall`) on a bracket. */
export function lantern(iron:Mason,glow:Mason,p:V3,high=3.2,post=true){if(post){turned(iron,[[.17,p[1]],[.17,p[1]+.3],[.09,p[1]+.42],[.06,p[1]+.6],[.045,p[1]+high-.2],[.08,p[1]+high-.12]],{x:p[0],z:p[2],sides:10});}const y=p[1]+high;turned(glow,[[.1,y-.12],[.16,y+.05],[.16,y+.36],[.1,y+.42]],{x:p[0],z:p[2],sides:4,turn:TAU/8});for(let i=0;i<4;i++){const a=i/4*TAU+TAU/8;iron.rod([p[0]+Math.cos(a)*.17,y-.1,p[2]+Math.sin(a)*.17],[p[0]+Math.cos(a)*.17,y+.42,p[2]+Math.sin(a)*.17],.014,4);}turned(iron,[[.22,y+.4],[.25,y+.44],[.05,y+.66],[.07,y+.72],[0,y+.78]],{x:p[0],z:p[2],sides:4,turn:TAU/8});}

/** A gable roof on frame F: half width W, from w0 (back) to w1 (front), resting on walls of height `top`; slope p, eaves ov wide, t thick.
 Beams show under the eaves if asked. Gives back the height of the ridge. */
export function gableRoof(M:{roof:Mason;under:Mason;snow?:Mason;ice?:T.Matrix4[]},F:Frame,W:number,w0:number,w1:number,top:number,p:number,ov:number,t=.26,beams=true,snow=.3){const P=F.at,yb=(u:number)=>top+(W-Math.abs(u))*p,E=W+ov,R=top+W*p,out=(x:number,y:number,z:number):V3=>{const q=P(x,y,z),c=P(0,0,0);return [q[0]-c[0],y,q[2]-c[2]];};
 for(const e of [1,-1]){const A=e>0?w1:w0,B=e>0?w0:w1,top4:[V3,V3,V3,V3]=[P(e*E,yb(E)+t,A),P(e*E,yb(E)+t,B),P(0,R+t,B),P(0,R+t,A)];M.roof.quad(...top4,[0,0,w1-w0,Math.hypot(E,E*p)]);face(M.under,P(e*E,yb(E),w0),P(e*E,yb(E),w1),P(0,R,w1),P(0,R,w0),out(-e*p,-1,0));
  face(M.under,P(e*E,yb(E),w1),P(e*E,yb(E),w0),P(e*E,yb(E)+t,w0),P(e*E,yb(E)+t,w1),out(e,0,0));for(const [f,z] of [[1,w1],[-1,w0]])face(M.under,P(0,R,z),P(e*E,yb(E),z),P(e*E,yb(E)+t,z),P(0,R+t,z),out(0,0,f));
  if(M.snow&&snow)blanket(M.snow,...top4,snow);if(M.ice)icicles(M.ice,P(e*E,yb(E)-.02,A),P(e*E,yb(E)-.02,B),w0+e*3);if(beams)for(const u of [W*.5,W,E-.25])F.box(M.under,e*u,yb(u)-.11,(w0+w1)/2,.18,.22,w1-w0+.16);}
 if(beams)F.box(M.under,0,R-.11,(w0+w1)/2,.22,.22,w1-w0+.16);return R+t;}
// ---- A timber chalet on a stone storey, gable to the front, roof under snow.
export interface Hut {stone:Mason;logs:Mason;trim:Mason;roof:Mason;snow:Mason;pane:Mason;paint:Mason;ends:T.Matrix4[];ice:T.Matrix4[]}
/** A window in wall G (its plane at distance q): pane, frame, glazing bars, sill with snow, shutters if asked. */
export function casement(H:Hut,G:Frame,s:number,y0:number,h:number,ww:number,q:number,o:{shutters?:boolean;bars?:boolean;stone?:boolean}={}){const p=(u:number,y:number,e=0)=>G.at(u,y,q+e),fr=o.stone?H.stone:H.trim;H.pane.quad(p(s-ww/2,y0,.03),p(s+ww/2,y0,.03),p(s+ww/2,y0+h,.03),p(s-ww/2,y0+h,.03),[s*3+q*7,0,s*3+q*7+ww,h]);
 for(const e of [-1,1])G.box(fr,s+e*(ww/2+.06),y0+h/2,q+.06,.12,h+.18,.12);G.box(fr,s,y0+h+.08,q+.08,ww+.3,.14,.16);G.box(fr,s,y0-.05,q+.11,ww+.32,.08,.24);if(o.bars!==false){G.box(H.trim,s,y0+h/2,q+.05,.045,h,.03);G.box(H.trim,s,y0+h*.58,q+.05,ww,.045,.03);}
 if(o.shutters)for(const e of [-1,1]){const c=s+e*(ww*.75+.17);G.box(H.paint,c,y0+h/2,q+.05,ww/2+.02,h+.04,.05);for(const y of [.12,.5,.88])G.box(H.paint,c,y0+h*y,q+.085,ww/2-.06,.07,.025);}
 const c=p(s,0,.16);drift(H.snow,c[0],c[2],ww+.26,.2,y0-.01,.08,G.turn,0);}
/** The chalet; gives back the height of its ridge. */
export function chalet(H:Hut,o:{x:number;z:number;turn?:number;w:number;d:number;base:number;up:number;pitch?:number;over?:number;balcony?:boolean;door?:boolean;chimney?:number;glass?:boolean}){const F=frame(o.x,o.z,o.turn??0),P=F.at,{w,d,base,up}=o,W=w/2,D=d/2,top=base+up,p=o.pitch??.5,ov=o.over??1.1,t=.26,R=top+W*p,yb=(u:number)=>top+(W-Math.abs(u))*p,DD=D+ov;
 // Walls: stone below, laid logs above with their ends crossing at the corners.
 F.box(H.stone,0,base/2,0,w+.12,base,d+.12,0,'u');F.box(H.stone,0,base+.06,0,w+.24,.12,d+.24,0,'u');F.box(H.logs,0,(base+top)/2,0,w,up,d,0,'tu');
 for(let y=base+.105,i=0;y<top-.05;y+=.21,i++)for(const a of [-1,1])for(const b of [-1,1])H.ends.push(at4(i%2?P(a*W,y,b*(D+.16)):P(a*(W+.16),y,b*D),F.turn+(i%2?Math.PI/2:0),[.34,.19,.21]));
 H.logs.quad(P(-W,top,D),P(W,top,D),P(0,R,D),P(0,R,D),[-W,up,W,up+W*p]);H.logs.quad(P(W,top,-D),P(-W,top,-D),P(0,R,-D),P(0,R,-D),[-W,up,W,up+W*p]);
 gableRoof({roof:H.roof,under:H.trim,snow:H.snow,ice:H.ice},F,W,-DD,DD,top,p,ov,t);
 // Windows on every side; a balcony across the gable, a door.
 for(let k=0;k<(o.glass===false?0:4);k++){const G=wallOf(F,k),L=k%2?d:w,q=k%2?W:D,n=Math.max(1,Math.floor((L-.6)/1.9));for(let i=0;i<n;i++){const s=(i+.5)/n*L-L/2;casement(H,G,s,base+.75,1.15,.86,q,{shutters:true});if(base>1.8&&!(k===0&&o.door&&Math.abs(s)<1.3))casement(H,G,s,base-1.75,.9,.7,q+.06,{stone:true,bars:true});}}
 if(o.door){const G=wallOf(F,0);G.box(H.paint,0,.98,D+.08,1.08,1.96,.1);G.box(H.stone,0,2.08,D+.1,1.5,.22,.22);for(const e of [-1,1])G.box(H.stone,e*.66,1,D+.08,.2,2,.18);G.box(H.stone,0,.08,D+.5,1.8,.16,.8);G.box(H.stone,0,.24,D+.3,1.6,.16,.4);}
 if(o.balcony!==false){const y=base+.02,G=F;G.box(H.trim,0,y,D+.55,w+.4,.12,1.1);for(let i=-2;i<=2;i++)if(i)G.box(H.trim,i*w/5,y-.35,D+.3,.12,.6,.12);const n=Math.round((w+.3)/.16);for(let i=0;i<n;i++)G.box(H.paint,-(w+.3)/2+(i+.5)*(w+.3)/n,y+.5,D+1.05,.1,.82,.04);G.box(H.trim,0,y+.96,D+1.06,w+.42,.09,.16);G.box(H.trim,0,y+.12,D+1.06,w+.42,.1,.1);for(const e of [-1,1]){G.box(H.trim,e*(W+.15),y+.5,D+.55,.1,.82,1);}{const c=P(0,0,D+1.06);drift(H.snow,c[0],c[2],w+.36,.16,y+1.005,.1,F.turn,0);const b=P(0,0,D+.85);drift(H.snow,b[0],b[2],w+.2,.3,y+.06,.16,F.turn,.02);}}
 if(o.chimney!==undefined){const u=o.chimney,y=yb(u);F.box(H.stone,u,y+.5,-D*.3,.7,1.6,.7);F.box(H.stone,u,y+1.38,-D*.3,.86,.1,.86);const c=P(u,0,-D*.3);drift(H.snow,c[0],c[2],.8,.8,y+1.43,.14,F.turn,0);}
 return R+t;}
export const logEnd=()=>{const m=new Mason();m.box(0,0,0,1,1,1);return m.mesh(new T.MeshBasicMaterial()).geometry;};
/** A small fire: three crossed sheets of flame that rise and sway. Give `time.value` the clock. */
export function flames(w=.75,h=1.05,bright=1.6){const time={value:0},m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:time,uDay:DAY},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vU;uniform float uT,uDay;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 p=vU;float q=n(vec2(p.x*4.,p.y*3.-uT*2.2))*.6+n(vec2(p.x*9.,p.y*7.-uT*3.4))*.4,w=(.42-p.y*.36)*(1.-p.y);float d=abs(p.x-.5+(q-.5)*.18*p.y),a=smoothstep(w,w*.35,d)*smoothstep(1.,.25,p.y+q*.35)*smoothstep(0.,.08,p.y);vec3 c=mix(vec3(1.,.36,.06),vec3(1.,.86,.45),smoothstep(.6,0.,p.y+d*1.4));gl_FragColor=vec4(c*a*mix(${bright.toFixed(2)},.85,uDay),1.);}`}),group=new T.Group();
 for(let i=0;i<3;i++){const o=new T.Mesh(new T.PlaneGeometry(w,h).translate(0,h/2,0),m);o.rotation.y=i/3*Math.PI;o.renderOrder=7;group.add(o);}return {group,time};}
/** Logs cut and stacked: [x, y, z, turn, length]. */
export const logs=()=>new T.CylinderGeometry(1,1,1,9).rotateZ(Math.PI/2);
/** A clock dial with Roman hours and minute marks, as a picture. */
export function dial(paper='#f4efe2',ink='#1d1f24',ring='#b08a45'){const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d')!;c.fillStyle=ring;c.fillRect(0,0,512,512);c.fillStyle=paper;c.beginPath();c.arc(256,256,246,0,TAU);c.fill();c.translate(256,256);c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=5;c.beginPath();c.arc(0,0,232,0,TAU);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,190,0,TAU);c.stroke();for(let i=0;i<60;i++){c.save();c.rotate(i/60*TAU);c.fillRect(-(i%5?2:5),-232,i%5?4:10,i%5?14:24);c.restore();}c.font='bold 44px Georgia, serif';c.textAlign='center';c.textBaseline='middle';['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{const a=i/12*TAU;c.save();c.translate(Math.sin(a)*160,-Math.cos(a)*160);c.rotate(a);c.fillText(n,0,0);c.restore();});const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;}
/** A round face for a clock: a disc in wall frame G at height y, radius r, `out` in front of the wall plane q. */
export const disc=(m:Mason,G:Frame,u:number,y:number,r:number,q:number)=>m.sheet(1,40,(i,j)=>{const a=j/40*TAU;return G.at(u+Math.sin(a)*r*i,y+Math.cos(a)*r*i,q);},(i,j)=>{const a=j/40*TAU;return [.5+Math.sin(a)*.5*i,.5+Math.cos(a)*.5*i];},true);

// ---- The jungle: great trees on buttress roots, ferns, broad leaves, hanging lianas, still water.
/** Rain trees with buttresses at their foot: [x, z, size, turn]. */
export function jungleTrees(g:T.Group,l:readonly (readonly [number,number,number,number?])[]){const t=grow('twist'),at=l.map(([x,z,k,r])=>spot(x,0,z,k,r??x*1.7+z)),foot=new Mason();foot.sheet(10,48,(i,j)=>{const y=(i/10)**1.6*3.2,a=j/48*TAU,f=Math.max(0,Math.cos(a*5+.6))**5*(1-y/3.2)**2.2*1.5+Math.max(0,Math.cos(a*3+2))**8*(1-y/3.2)**3*.8,r=.42+.12*(1-y/3.2)+f;return [Math.cos(a)*r,y-.15,Math.sin(a)*r];},(i,j)=>[j/48*4,i*.32]);
 const bark=barkOf();many(g,t.bark![1],bark,at);many(g,foot.mesh(bark).geometry,bark,at);many(g,t.leaves[1],foliage('leaf'),at);}
/** Ferns as tall as a child or taller: [x, z, size]. */
export const ferns=(g:T.Group,l:readonly (readonly [number,number,number])[],y=.05)=>many(g,fernClump()[1],petalsOf(),l.map(([x,z,k])=>spot(x,y,z,[k,k*(.9+.25*noise(x,z,1)),k],x*3+z)),false);
/** A clump of broad leaves on long stalks, like wild bananas and elephant ears, coloured on its points. */
export function broadLeaves(){const m=new Mason(),C:number[]=[];for(let i=0;i<7;i++){const a=i*2.4,h=.7+(i%3)*.35,c=Math.cos(a),s=Math.sin(a),L=1.1+(i%2)*.35,base:V3=[c*.12,h,s*.12];m.rod([0,0,0],base,.035,5,.025);m.sheet(8,4,(u,v)=>{const t=u/8,w=Math.sin(Math.PI*Math.min(1,t*.95+.05))*.36*L*(1-t*.2),e=(v/4*2-1),d=t*L,drop=-(t*t)*.55*L+.18*t,fold=Math.abs(e)*.08;return [base[0]+c*d-s*e*w,base[1]+drop+fold,base[2]+s*d+c*e*w];},(u,v)=>[u,v]);}
 const g=m.mesh(new T.MeshBasicMaterial()).geometry,p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=Math.min(1,y/1.4);C.push(.035+.05*k,.09+.13*k,.02+.03*k);}g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g;}
/** A liana hanging from a to b with a sag. */
export function liana(m:Mason,a:V3,b:V3,sag:number,r=.035,n=10){let q=a;for(let i=1;i<=n;i++){const t=i/n,p:V3=[a[0]+(b[0]-a[0])*t+Math.sin(t*9+a[0])*.05,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];m.rod(q,p,r,5);q=p;}return m;}
/** Still water with slow ripples: give `tex.offset` the clock. */
export function stillWater(color='#2f4a3c'){const tex=ripples();tex.repeat.set(.35,.35);return {tex,mat:polish(new T.MeshStandardMaterial({color,roughness:.05,metalness:.1,normalMap:tex,normalScale:new T.Vector2(.18,.18),envMapIntensity:1.2}))};}
/** A block turned any way: middle, the three directions of its sides (unit), and its half sizes along them. */
export function obox(m:Mason,c:V3,a:V3,b:V3,n:V3,ha:number,hb:number,hn:number){const p=(i:number,j:number,k:number):V3=>[c[0]+a[0]*ha*i+b[0]*hb*j+n[0]*hn*k,c[1]+a[1]*ha*i+b[1]*hb*j+n[1]*hn*k,c[2]+a[2]*ha*i+b[2]*hb*j+n[2]*hn*k],neg=(v:V3):V3=>[-v[0],-v[1],-v[2]];
 face(m,p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),n);face(m,p(-1,-1,-1),p(1,-1,-1),p(1,1,-1),p(-1,1,-1),neg(n));face(m,p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1),b);face(m,p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1),neg(b));face(m,p(1,-1,-1),p(1,1,-1),p(1,1,1),p(1,-1,1),a);face(m,p(-1,-1,-1),p(-1,1,-1),p(-1,1,1),p(-1,-1,1),neg(a));return m;}
/** Water that runs: streaks of foam drift along v. Give `time.value` the clock. */
export function running(){const time={value:0},mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:time,uDay:DAY},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 vU;uniform float uT,uDay;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float s=n(vec2(vU.x*2.6,vU.y*1.2-uT*1.6))*.6+n(vec2(vU.x*6.,vU.y*3.-uT*2.2))*.4;vec3 c=mix(vec3(.09,.16,.14),vec3(.8,.88,.88),smoothstep(.7,.95,s)*.6);gl_FragColor=vec4(c*mix(.22,1.,uDay),.9);}'});return {time,mat};}
