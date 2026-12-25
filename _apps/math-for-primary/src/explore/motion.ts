import * as T from 'three';
import type {Ride} from '../game3d/real/place';

/**
 * How a vehicle sits on the road. Two wheels lean into a bend, just as far as the speed and the bend ask for; four wheels roll
 * outwards a little, dip when braking and lift when speeding up. Every wheel turns by exactly the distance the vehicle moved,
 * divided by its own radius, so a tyre never slides over the road.
 */
const near=(a:number,b:number,k:number)=>a+(b-a)*Math.min(1,k),clamp=(v:number,m:number)=>Math.max(-m,Math.min(m,v)),soft=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
/** How far a wheel turns on this stretch, in radians. */
export const rolled=(v:number,r:number,dt:number)=>v*dt/r;
/**
 * How blurred a wheel is, from 0 to 1. A camera sees single spokes only while they move much less than the gap between two of them
 * from one picture to the next; `turn` is how far the wheel turned for this picture.
 */
export const smeared=(turn:number)=>soft(.14,.33,Math.abs(turn));
interface Hub {o:T.Object3D;/** True radius on the road. */r:number;sign:number;spokes:T.Object3D[];disc:T.Mesh[];}
export class Motion{
 /** To the side and forwards, in radians. */
 lean=0;tip=0;private yaw=0;private push=0;private pedal=.25;private stop=1;private was=0;private v=0;private bars=0;private blur=0;private hubs=new WeakMap<Ride,Hub[]>();
 /** `moved` is how far the vehicle really went along its own direction in this step. */
 step(r:Ride,dt:number,dir:number,speed:number,going:boolean,t:number,moved=speed*dt){if(!dt)return;const turned=Math.atan2(Math.sin(dir-this.was),Math.cos(dir-this.was));this.was=dir;this.yaw=near(this.yaw,Math.abs(turned)>.6?0:turned/dt,dt*8);this.push=near(this.push,clamp((speed-this.v)/dt,30),dt*6);this.v=speed;const s=Math.abs(speed);if(Math.abs(moved)>3)moved=0;
  let hubs=this.hubs.get(r);if(!hubs)this.hubs.set(r,hubs=measure(r));let most=0;for(const h of hubs){const a=moved/h.r;most=Math.max(most,Math.abs(a));h.o.rotation.x=(h.o.rotation.x+a*h.sign)%(Math.PI*2);}
  this.blur=near(this.blur,smeared(most),dt*14);for(const h of hubs)show(h,r.bike?this.blur*.55:this.blur);
  this.bars=near(this.bars,s<.4&&!r.bike?this.bars*.98:clamp(Math.atan(2.6*this.yaw/(Math.sign(speed||1)*Math.max(s,r.bike?6:3.2))),r.bike?.3:.5),dt*8);for(const q of r.steer??[])q.o.rotation.y=q.base+this.bars;
  if(r.bike){this.stop=near(this.stop,s<.7&&!going?1:0,dt*7);if(this.stop<.02)this.stop=0;if(going&&s>.2)this.pedal+=Math.min(1.45,.35+s/9)*dt;const bend=-clamp(Math.atan(s*this.yaw/9.8),.62),slow=Math.sin(t*3.1)*.022*Math.max(0,1-s/5);this.lean=near(this.lean,(bend+slow)*(1-this.stop)-.13*this.stop,dt*9);this.tip=0;r.bike({pedal:this.pedal,stop:this.stop,steer:this.bars});}
  else{this.lean=near(this.lean,clamp(s*this.yaw*.0024,.05),dt*7);this.tip=near(this.tip,clamp(-this.push*.0021,.035),dt*7);}}
}
// ---- Motion blur, made from the wheel itself.
const boxOf=(o:T.Object3D,only?:(m:T.Mesh)=>boolean)=>{o.updateWorldMatrix(true,true);const inv=o.matrixWorld.clone().invert(),b=new T.Box3(),one=new T.Matrix4();o.traverse(n=>{const h=n as T.Mesh;if(!h.isMesh||h.userData.smear||only&&!only(h))return;h.geometry.computeBoundingBox();b.union(h.geometry.boundingBox!.clone().applyMatrix4(one.multiplyMatrices(inv,h.matrixWorld)));});return b;};
/** Measures every wheel once: its real size on the road and where its outer faces are. */
function measure(r:Ride):Hub[]{r.group.updateMatrixWorld(true);return r.wheels.flatMap(w=>{const real=(w as {real?:T.Object3D}).real??w;if(!(real instanceof T.Object3D))return [];const keep=real.rotation.x;real.rotation.x=0;const b=boxOf(real),s=new T.Vector3();real.getWorldScale(s);real.rotation.x=keep;if(b.isEmpty())return [];const radius=(b.max.y-b.min.y)/2*Math.abs(s.y);return [{o:real,r:Math.max(.05,radius),sign:real!==w||real.userData.flip?-1:1,spokes:(real.userData.wheel as {spokes?:T.Object3D[]}|undefined)?.spokes??[],disc:[]}];});}
let studio:{gl:T.WebGLRenderer;light:T.Texture|null}|null=null;const faces=new Map<string,T.Texture>();
/** The world lends its painter, so that wheels can be photographed. */
export const lendStudio=(gl:T.WebGLRenderer,light:T.Texture|null)=>{studio={gl,light};};
/** A photo of the wheel from the side, turned through a full circle and averaged: exactly what a camera sees at speed. */
function photo(o:T.Object3D,side:number,b:T.Box3):T.Texture|null{if(!studio)return null;const {gl,light}=studio,N=192,R=(b.max.y-b.min.y)/2,scene=new T.Scene(),copy=o.clone(true);copy.position.set(0,0,0);copy.rotation.set(0,0,0);copy.scale.setScalar(1);copy.updateMatrixWorld(true);copy.traverse(n=>{if(n.userData.smear)n.visible=false;});scene.add(copy,new T.HemisphereLight('#ffffff','#9aa4ad',1.5));scene.environment=light;const sun=new T.DirectionalLight('#ffffff',2.6);sun.position.set(side*4,3,2);scene.add(sun);const eye=new T.OrthographicCamera(-R,R,R,-R,.01,20);eye.position.set(side*8,0,0);eye.lookAt(0,0,0);const to=new T.WebGLRenderTarget(N,N,{type:T.HalfFloatType}),was=gl.getRenderTarget(),alpha=gl.getClearAlpha(),col=gl.getClearColor(new T.Color());gl.setClearColor('#000000',0);gl.setRenderTarget(to);gl.clear();gl.render(scene,eye);const px=new Uint16Array(N*N*4);gl.readRenderTargetPixels(to,0,0,N,N,px);gl.setRenderTarget(was);gl.setClearColor(col,alpha);to.dispose();
 // Rings: the mean of all colours at the same distance from the middle.
 const f=T.DataUtils.fromHalfFloat,M=N/2,sum=Array.from({length:M+2},()=>[0,0,0,0,0]);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=Math.hypot(x+.5-M,y+.5-M),i=Math.floor(d);if(i>M)continue;const j=(y*N+x)*4,a=Math.min(1,f(px[j+3])),q=sum[i];for(let e=0;e<3;e++)q[e]+=Math.min(3,f(px[j+e]));q[3]+=a;q[4]++;}
 const data=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=Math.hypot(x+.5-M,y+.5-M),i=Math.min(M,Math.floor(Math.max(0,d-.5))),k=Math.max(0,Math.min(1,d-.5-i)),p=sum[i],q=sum[Math.min(M,i+1)],j=(y*N+x)*4,g=(e:number)=>(p[e]/(p[4]||1))*(1-k)+(q[e]/(q[4]||1))*k;for(let e=0;e<3;e++){const v=g(e)*.55;data[j+e]=Math.round(255*Math.min(1,v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055));}data[j+3]=Math.round(255*Math.min(1,g(3))*(d>M-1?0:1));}
 const t=new T.DataTexture(data,N,N,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
/** Fades from sharp spokes to the averaged picture. Tyre and road contact stay as they are. */
function show(h:Hub,k:number){for(const s of h.spokes)s.visible=k<.985||!h.disc.length;if(k<.02){for(const d of h.disc)d.visible=false;return;}if(!h.disc.length){const b=boxOf(h.o);if(b.isEmpty())return;const R=(b.max.y-b.min.y)/2,own=h.o.userData.wheel as {rim:number;face:number}|undefined;for(const side of own?own.face?[1]:[1,-1]:[1,-1]){if(!own&&side>0?b.max.x<.02:!own&&b.min.x>-.02)continue;/* The rim lies deeper than the rubber: the disc stands just in front of the spokes. */let deep=0;const p=new T.Vector3(),inv=h.o.matrixWorld.clone().invert(),m=new T.Matrix4();h.o.traverse(n=>{const q=n as T.Mesh;if(!q.isMesh||q.userData.smear)return;m.multiplyMatrices(inv,q.matrixWorld);const a=q.geometry.attributes.position,step=Math.max(1,Math.floor(a.count/1500));for(let i=0;i<a.count;i+=step){p.fromBufferAttribute(a,i).applyMatrix4(m);if(Math.hypot(p.y,p.z)<R*.62)deep=Math.max(deep,p.x*side);}});if(own)deep=own.face;else if(!deep)continue;const key=`${h.o.children.length}:${R.toFixed(3)}:${deep.toFixed(3)}:${side}:${b.max.x.toFixed(3)}`;let t=faces.get(key);if(!t){const made=photo(h.o,side,b);if(!made)return;faces.set(key,t=made);}const rim=own?own.rim*.99:R*.7,g=new T.CircleGeometry(rim,40),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.5+q.getX(i)/(2*R),.5+q.getY(i)/(2*R));const d=new T.Mesh(g,new T.MeshStandardMaterial({map:t,transparent:true,opacity:0,roughness:.5,metalness:0,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.18,depthWrite:false}));d.rotation.y=side*Math.PI/2;d.position.x=side*(deep+.006);d.userData.smear=true;d.renderOrder=1;h.o.add(d);h.disc.push(d);}if(!h.disc.length)return;}
 for(const d of h.disc){d.visible=true;(d.material as T.Material).opacity=k;}}
export const forgetRings=()=>{for(const t of faces.values())t.dispose();faces.clear();studio=null;};
/** The averaged picture for the traffic, or null when nothing can be photographed yet. */
export const smearOf=(o:T.Object3D,side=1)=>photo(o,side,boxOf(o));
