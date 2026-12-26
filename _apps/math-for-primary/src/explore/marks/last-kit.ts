import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type {V3} from '../mason';
import {planks,type Mason} from './country-kit';
import {Rock,TAU,crag,noise,ss,type Tint} from './fire-kit';

/** What the last places of the jungle, the country and Fire Island share: land pressed into a circle, cliffs, and many colours in one mesh. Metres. */
/** Several builders in one mesh, each in its own colour (the colours lie in the points, so one kind of material serves them all). */
export type Dyed=[Mason,string,number?,T.Matrix4?];
export function dye(l:Dyed[],m:T.MeshStandardMaterial,shade=true){m.vertexColors=true;const o=new T.Mesh(mergeGeometries(l.filter(q=>q[0].size).map(([b,c,k=1,at])=>{const g=b.mesh(m).geometry,n=g.attributes.position.count,q=new T.Color(c).multiplyScalar(k),C=new Float32Array(n*3);for(let i=0;i<n;i++){C[i*3]=q.r;C[i*3+1]=q.g;C[i*3+2]=q.b;}g.setAttribute('color',new T.BufferAttribute(C,3));return at?g.applyMatrix4(at):g;})),m);o.castShadow=shade;o.receiveShadow=true;return o;}
/** Paint, plastic or metal in one plain stuff. */
export const plain=(roughness=.55,metalness=0)=>new T.MeshStandardMaterial({color:'#ffffff',roughness,metalness});
/** The land of a place, a net pressed into a circle: `h` gives its height, `tint` its colour. */
export const land=(rock:Rock,R:number,h:(x:number,z:number)=>number,tint:(p:V3,up:V3)=>Tint,N=110)=>rock.sheet(N,N,(i,j)=>{const u=i/N*2-1,v=j/N*2-1,x=R*v*Math.sqrt(1-u*u/2),z=R*u*Math.sqrt(1-v*v/2);return [x,h(x,z),z];},(_i,_j,p,up)=>tint(p,up));
/** A cliff with a flat top: `line` runs round its foot (points on the ground, from +x over +z), seen from its middle `c`. */
export function cliff(rock:Rock,line:[number,number][],c:[number,number],high:number,tint:(p:V3,up:V3)=>Tint,o:{seg?:number;rows?:number;amp?:number;lean?:number;scale?:number;low?:number;top?:(x:number,z:number)=>number}={}){const curve=new T.CatmullRomCurve3(line.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal'),seg=o.seg??120,side=o.rows??26,over=9,P=curve.getSpacedPoints(seg),amp=o.amp??.8,s=o.scale??.8,lean=o.lean??.12,low=o.low??-.3;
 return rock.sheet(side+over,seg,(i,j)=>{const p=P[j%seg],q=P[(j+1)%seg],b=P[(j+seg-1)%seg],tx=q.x-b.x,tz=q.z-b.z,tl=Math.hypot(tx,tz)||1,nx=tz/tl,nz=-tx/tl;
  if(i<=side){const k=i/side,y=low+(high-low)*k,edge=ss(.86,1,k),out=-lean*(y-low)+crag(p.x*s+3,y*s,p.z*s-5)*amp*(1-edge*.55)-edge*edge*.35;return [p.x+nx*out,y-(1-Math.sqrt(Math.max(0,1-edge*edge*.6)))*.5,p.z+nz*out];}
  const k=1-(i-side)/over,out=-lean*(high-low)+crag(p.x*s+3,high*s,p.z*s-5)*amp*.45-.35,x=p.x+nx*out,z=p.z+nz*out,X=c[0]+(x-c[0])*k,Z=c[1]+(z-c[1])*k;return [X,high+(o.top?.(X,Z)??.18*(noise(X*.7,3,Z*.7)-.5))*Math.min(1,(1-k)*4)+.1*Math.min(1,(1-k)*5)-.1,Z];},(_i,_j,p,up)=>tint(p,up),{round:true});}
/** A hump of land that fades out: 1 in the middle, 0 at the rim. */
export const hump=(x:number,z:number,cx:number,cz:number,rx:number,rz=rx)=>ss(1,0,Math.hypot((x-cx)/rx,(z-cz)/rz));
/** Points on a round line. */
export const orbit=(n:number,R:number,x=0,z=0,a0=0)=>Array.from({length:n},(_,i)=>[x+Math.sin(a0+i/n*TAU)*R,z+Math.cos(a0+i/n*TAU)*R,a0+i/n*TAU] as [number,number,number]);
/** Sawn boards that take their colour from the points: one kind of material for all timber of these places. */
export const boards=()=>planks({color:'#ffffff',wide:.14,worn:.22});
/** Signs, dials and labels in one picture: `draw` gets a cell of 512 by 256 at its own corner; faces ask for a cell by number (4 across, 4 down). */
export function atlas(draw:((c:CanvasRenderingContext2D,w:number,h:number)=>void)[]){const cv=document.createElement('canvas');cv.width=2048;cv.height=1024;const c=cv.getContext('2d')!;draw.forEach((d,i)=>{c.save();c.translate(i%4*512,Math.floor(i/4)*256);c.beginPath();c.rect(0,0,512,256);c.clip();d(c,512,256);c.restore();});const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 return {mat:(roughness=.5)=>new T.MeshStandardMaterial({map:t,roughness}),uv:(i:number):[number,number,number,number]=>{const u=i%4/4,v=1-Math.floor(i/4)/4;return [u+.0005,v-.25+.001,u+.2495,v-.001];}};}
/** Texture measures of a round face from a cell of an atlas: its middle and its half width and height. */
export const disk=(m:Mason,at:(u:number,v:number)=>V3,uv:[number,number,number,number],flip=false,n=36)=>{const u=(uv[0]+uv[2])/2,v=(uv[1]+uv[3])/2,b=(uv[3]-uv[1])/2*.98,a=b/2;return m.sheet(1,n,(i,j)=>{const t=j/n*TAU;return at(Math.sin(t)*i,Math.cos(t)*i);},(i,j)=>{const t=j/n*TAU;return [u+Math.sin(t)*a*i*(flip?-1:1),v+Math.cos(t)*b*i];},!flip);};
/** Windows of `leaded` glass with very large panes draw their lead lines where the texture measure is near nought; this moves them away, so that the whole window is lit. */
export function clear(o:T.Mesh){const u=o.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)+26);return o;}
/** A smooth body along z, such as a van or a helicopter: at each station [z, half width, foot, top, how square (2 is an oval, 5 a box with round corners)].
 *  `at` gives a point of its skin (k along it, a round it from the top over +x), `side` the point at a height; `skin` and `patch` lay cloth on it. */
export function hull(l:[number,number,number,number,number][]){const N=l.length-1,val=(k:number,c:number)=>{const u=Math.max(0,Math.min(.99999,k))*N,i=Math.floor(u),f=u-i,p=(j:number)=>l[Math.max(0,Math.min(N,j))][c],m0=(p(i+1)-p(i-1))/2*(i>0?1:.0),m1=(p(i+2)-p(i))/2*(i<N-1?1:.0),f2=f*f,f3=f2*f;return (2*f3-3*f2+1)*p(i)+(f3-2*f2+f)*m0+(-2*f3+3*f2)*p(i+1)+(f3-f2)*m1;};
 const find=(z:number)=>{let a=0,b=1;const up=l[N][0]>l[0][0];for(let i=0;i<22;i++){const m=(a+b)/2;(val(m,0)<z)===up?a=m:b=m;}return (a+b)/2;};
 const at=(k:number,a:number,o=0):V3=>{const z=val(k,0),w=Math.max(.001,val(k,1))+o,y0=val(k,2)-o,y1=val(k,3)+o,n=2/val(k,4),s=Math.sin(a),c=Math.cos(a);return [Math.sign(s)*Math.abs(s)**n*w,(y0+y1)/2+Math.sign(c)*Math.abs(c)**n*(y1-y0)/2,z];};
 const side=(e:number,z:number,y:number,o=0):V3=>{const k=find(z),n=val(k,4),y0=val(k,2),y1=val(k,3),t=Math.min(1,Math.abs((y-(y0+y1)/2)/((y1-y0)/2)));return [e*(val(k,1)*Math.max(0,1-t**n)**(1/n)+o),y,z];};
 const up=l[N][0]>l[0][0];
 return {at,side,val,find,/** The skin between two places along it and two angles. */skin:(m:Mason,k0:number,k1:number,nk:number,a0=0,a1=TAU,na=32,o=0)=>m.sheet(nk,na,(i,j)=>at(k0+(k1-k0)*i/nk,a0+(a1-a0)*j/na,o),(i,j)=>[i*.2,j*.2],!up),/** Closes an end; `out` bulges it. */end:(m:Mason,k:number,na=32,out=.02)=>m.sheet(3,na,(i,j)=>{const p=at(k,j/na*TAU),f=1-i/3,c=(val(k,2)+val(k,3))/2;return [p[0]*f,c+(p[1]-c)*f,p[2]+(k<.5===up?-1:1)*out*(1-f*f)];},(i,j)=>[i*.2,j*.2],k<.5),/** A piece of the side with four corners [z, height], such as a window or a door. */
  patch:(m:Mason,e:number,q:[[number,number],[number,number],[number,number],[number,number]],o=.004,n=6)=>m.sheet(n,n,(i,j)=>{const u=i/n,v=j/n,p=(c:number)=>(q[0][c]*(1-u)+q[1][c]*u)*(1-v)+(q[3][c]*(1-u)+q[2][c]*u)*v;return side(e,p(0),p(1),o);},(i,j)=>[i/n,j/n],e>0)};}
/** A line along points, as a thin seam or a trim. */
export const seam=(m:Mason,p:V3[],r=.004,n=4)=>{for(let i=1;i<p.length;i++)m.rod(p[i-1],p[i],r,n);return m;};
/** A round piece whose axis lies along x: `l` are pairs of radius and how far out along x, from the outer face inwards. */
export const axle=(m:Mason,at:V3,l:[number,number][],n=36,e=1)=>m.sheet(l.length-1,n,(i,j)=>{const a=j/n*TAU;return [at[0]+e*l[i][1],at[1]+Math.cos(a)*l[i][0],at[2]+Math.sin(a)*l[i][0]];},(i,j)=>[i*.05,j/n],e<0);
/** The wheel of a car or a van: tyre with shoulders, a steel disc with holes, nuts, a cap. `at` is the middle of its outer face. */
export function roadWheel(tyre:Mason,rim:Mason,dark:Mason,at:V3,r:number,w:number,e:number){axle(tyre,at,[[r*.64,-.012],[r*.7,.006],[r*.86,.008],[r*.96,-.014],[r,-.05],[r,-w+.05],[r*.96,-w+.014],[r*.66,-w]],40,e);for(let i=0;i<34;i++){const a=i/34*TAU,p=(d:number,q:number):V3=>[at[0]+e*q,at[1]+Math.cos(a+d)*(r+.004),at[2]+Math.sin(a+d)*(r+.004)];dark.rod(p(0,-.04),p(.05,-w/2),.006,3);dark.rod(p(.05,-w/2),p(0,-w+.04),.006,3);}
 axle(rim,at,[[.0,-.028],[r*.12,-.03],[r*.17,-.042],[r*.3,-.05],[r*.44,-.034],[r*.55,-.05],[r*.6,-.012],[r*.655,-.004],[r*.655,-.03]],36,e);for(let i=0;i<10;i++){const a=i/10*TAU;const c:V3=[at[0]-e*.036,at[1]+Math.cos(a)*r*.43,at[2]+Math.sin(a)*r*.43];dark.rod([c[0]-e*.01,c[1],c[2]],[c[0]+e*.004,c[1],c[2]],r*.055,8,r*.055,true);}for(let i=0;i<5;i++){const a=i/5*TAU,c:V3=[at[0]-e*.05,at[1]+Math.cos(a)*r*.24,at[2]+Math.sin(a)*r*.24];rim.rod(c,[c[0]+e*.022,c[1],c[2]],r*.04,6,r*.04,true);}}
