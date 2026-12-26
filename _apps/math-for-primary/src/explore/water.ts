import * as T from 'three';
import {ripples,rng} from '../game3d/real/kit';
import {shore} from './plan';

/**
 * The sea, the rivers and the lakes. Long waves lift the surface itself; three layers of ripples run over it in different directions;
 * towards the land the waves flatten, the ground shines through, and foam rolls in and dries up. Buildings are mirrored for real: the
 * world is drawn a second time, upside down and small, whenever water is in view.
 */
export const LEVEL=-1.15;
const SIDE=256,ROOM=640,WAVES:[angle:number,long:number,high:number][]=[[.5,31,.17],[1.15,19,.12],[-.15,12.5,.075],[1.9,7.4,.042],[.8,4.3,.021]];
/** White lace: thin lines between bubbles of many sizes, without seams. */
function lace(size=256){const d=new Uint8Array(size*size*4),r=rng(23),dots=[14,34].map(n=>Array.from({length:n*n},(_,i)=>[(i%n+r())/n,(Math.floor(i/n)+r())/n] as const));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){let v=0;dots.forEach((l,k)=>{const n=k?34:14,u=x/size,w=y/size,cx=Math.floor(u*n),cy=Math.floor(w*n);let a=9,b=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const q=l[((cy+j+n)%n)*n+(cx+i+n)%n];let dx=Math.abs(q[0]-u),dy=Math.abs(q[1]-w);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);const e=Math.hypot(dx,dy)*n;if(e<a){b=a;a=e;}else if(e<b)b=e;}v+=Math.max(0,1-(b-a)*(k?2.6:3.4))**2*(k?.5:.75);});const i=(y*size+x)*4;d[i]=d[i+1]=d[i+2]=Math.min(255,v*235);d[i+3]=255;}
 const t=new T.DataTexture(d,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;}
export class Sea{
 readonly mesh:T.Mesh;private u={t:{value:0},near:{value:null as T.Texture|null},mid:{value:new T.Vector3(0,0,ROOM)},ripple:{value:null as T.Texture|null},lace:{value:null as T.Texture|null},mirror:{value:null as T.Texture|null},view:{value:new T.Matrix4()},seen:{value:0},eye:{value:new T.Vector3()},wild:{value:1},lit:{value:1}};
 private maps=[0,1].map(()=>{const t=new T.DataTexture(new Uint16Array(SIDE*SIDE),SIDE,SIDE,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;return {t,x:1e9,z:1e9};});private front=0;private row=-1;private to=[0,0];private pic:T.WebGLRenderTarget|null=null;private cam=new T.PerspectiveCamera();private tick=0;
 constructor(private low:boolean){
  // Many small faces close by, few far away.
  const n=low?84:176,g=new T.PlaneGeometry(2,2,n,n).rotateX(-Math.PI/2),p=g.attributes.position as T.BufferAttribute,far=(v:number)=>Math.sign(v)*(62*Math.abs(v)+1140*Math.abs(v)**4.2);for(let i=0;i<p.count;i++)p.setXYZ(i,far(p.getX(i)),0,far(p.getZ(i)));g.deleteAttribute('uv');
  const r=ripples();r.generateMipmaps=true;r.minFilter=T.LinearMipmapLinearFilter;r.anisotropy=8;r.needsUpdate=true;this.u.ripple.value=r;this.u.lace.value=lace();this.u.near.value=this.maps[0].t;
  const m=new T.MeshStandardMaterial({color:0x1590a8,roughness:.07,metalness:0,envMapIntensity:1.15,transparent:true}),wave=WAVES.map(([a,l,h])=>{const k=2*Math.PI/l;return `w(p,vec2(${Math.cos(a).toFixed(4)},${Math.sin(a).toFixed(4)}),${k.toFixed(5)},${h.toFixed(4)},${Math.sqrt(9.8*k).toFixed(4)},o,s);`;}).join('');
  const SHARED=`uniform float t,wild;uniform sampler2D near;uniform vec3 mid;
void w(vec2 p,vec2 d,float k,float h,float v,inout vec3 o,inout vec2 s){float a=dot(p,d)*k-v*t,e=sin(a),c=cos(a);o.y+=h*(e+.22*sin(2.*a+1.5708)*-1.);o.xz-=d*h*.55*c;s+=d*h*k*(c+.44*sin(2.*a));}
void sea(vec2 p,out vec3 o,out vec2 s){o=vec3(0.);s=vec2(0.);${wave}}
/** Metres to the land; far out it is simply deep. */
float land(vec2 p){vec2 q=(p-mid.xy)/mid.z+.5;vec2 e=abs(q-.5);float v=texture2D(near,q).r;return mix(v,-40.,smoothstep(.45,.498,max(e.x,e.y)));}
float open(float s){return smoothstep(1.5,38.,-s);}`;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,this.u);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;varying float vUp;${SHARED}`).replace('#include <begin_vertex>',`vec3 transformed=position;vec2 p0=(modelMatrix*vec4(position,1.)).xz;vec3 o;vec2 sl;sea(p0,o,sl);float k0=open(land(p0))*wild*(1.-smoothstep(160.,420.,length(position.xz)));transformed+=o*vec3(k0);vUp=o.y*k0;`).replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;varying float vUp;uniform sampler2D ripple,lace,mirror;uniform mat4 view;uniform float seen,lit;uniform vec3 eye;${SHARED}
vec2 rip(vec2 p){return texture2D(ripple,p).xy*2.-1.;}
float sLand,sDeep,sFoam;vec3 wN;float sFar;`).replace('#include <color_fragment>',`
 sLand=land(vW.xz);sFar=length(vW-eye);float bed=smoothstep(-16.,7.,sLand);sDeep=max(0.,-1.15+vUp-(-4.4+4.4*bed));float op=open(sLand);
 // The slope of the long waves, and three layers of ripples that cross each other.
 vec3 wo;vec2 sl;sea(vW.xz,wo,sl);sl*=op*wild*(1.-smoothstep(200.,480.,sFar)*.6);vec2 p=vW.xz,bend=rip(p/47.+t*.006)*.9;
 vec2 fine=rip((p+bend)/11.3+vec2(t*.041,t*.026))*.55+rip((p-bend)/6.1+vec2(-t*.052,t*.043))*.42+rip((p*mat2(.8,.6,-.6,.8)+bend)/2.3+vec2(t*.11,-t*.09))*.3*(1.-smoothstep(12.,70.,sFar));
 float calm=mix(.34,1.,op)*wild;sl+=fine*.17*calm*(1.-smoothstep(60.,500.,sFar)*.72);wN=normalize(vec3(-sl.x,1.,-sl.y));
 // Towards the land: every few seconds a line of foam comes in, thins out, and the next one follows.
 float wob=rip(p/23.).x*1.6+rip(p/7.).y*.55,run=(-sLand+wob)*.62+t*.62,line=fract(run/6.2832),beat=smoothstep(.0,.12,line)*pow(1.-line,2.2),by=smoothstep(11.,1.2,-sLand+wob)*smoothstep(-1.4,.2,-sLand);
 float net=texture2D(lace,p/5.2+bend*.05+vec2(t*.008,0.)).r,net2=texture2D(lace,p/1.7-vec2(0.,t*.014)).r,web=max(net,net2*.8);
 float edge=smoothstep(.55,.06,sDeep)*smoothstep(-.02,.05,sDeep);sFoam=clamp(by*beat*2.3*mix(.35,1.,calm)*smoothstep(1.-beat*1.15,1.12-beat*.55,web+.32),0.,1.);sFoam=max(sFoam,edge*smoothstep(.28,.75,web+.25*sin(t*.9+wob))*.85);
 // White tops on the highest waves out at sea.
 float top=smoothstep(.27,.46,vUp+fine.x*.09)*op;sFoam=max(sFoam,top*smoothstep(.35,.8,web)*.75)*(1.-smoothstep(120.,330.,sFar));
 vec3 deep=diffuseColor.rgb*vec3(.13,.27,.36),mild=diffuseColor.rgb*vec3(1.35,1.2,1.02)+vec3(0.,.035,.03)*lit;float murk=1.-exp(-sDeep*.62);vec3 body=mix(mild,deep,murk*mix(.72,1.,op));body+=mild*max(0.,vUp)*.5;
 diffuseColor.rgb=mix(body,vec3(.86,.9,.92),sFoam);diffuseColor.a=max(sFoam,mix(.16,.985,1.-exp(-sDeep*1.05)));`).replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(mix(.055,.2,smoothstep(20.,360.,sFar)),.85,sFoam);`).replace('#include <normal_fragment_maps>',`normal=normalize((viewMatrix*vec4(wN,0.)).xyz);`).replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
 #ifdef USE_ENVMAP
 {vec4 q=view*vec4(vW.x,-1.15,vW.z,1.);vec2 uv=q.xy/q.w;uv+=wN.xz*vec2(.34,.5)*mix(1.,.42,smoothstep(10.,140.,sFar));if(seen>.5&&q.w>0.){vec4 c=texture2D(mirror,clamp(uv,.002,.998));vec4 c2=texture2D(mirror,clamp(uv+vec2(0.,wN.z*.12+.006),.002,.998));c=mix(c,c2,.35);vec2 e=smoothstep(vec2(0.),vec2(.05),uv)*smoothstep(vec2(0.),vec2(.05),1.-uv);radiance=mix(radiance,c.rgb/max(c.a,.001),c.a*e.x*e.y*seen);}}
 #endif`).replace('#include <opaque_fragment>',`/* What is mirrored is seen even where the water itself is clear. */float fr=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),4.);diffuseColor.a=max(diffuseColor.a,min(1.,fr*1.1+.03));\n#include <opaque_fragment>`);};m.customProgramCacheKey=()=>'sea2';
  this.mesh=new T.Mesh(g,m);this.mesh.position.y=LEVEL;this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;this.mesh.renderOrder=1;}
 /** How rough it is: rain and dusk stir the water, and at night less light comes out of it. */
 mood(rain:boolean,light:number){this.u.wild.value=rain?1.35:1;this.u.lit.value=light;}
 step(x:number,z:number,t:number,eye:T.Vector3){this.u.t.value=t%7200;this.u.eye.value.copy(eye);this.mesh.position.set(Math.round(x/2)*2,LEVEL,Math.round(z/2)*2);const now=this.maps[this.front],far=Math.hypot(x-now.x,z-now.z);if(this.row<0&&far>70){this.row=0;this.to=[Math.round(x/10)*10,Math.round(z/10)*10];}if(this.row>=0)this.chart(far>220?SIDE:8);}
 /** Measures the way to the land, a few lines in every picture, on a map that is shown when it is ready. */
 private chart(lines:number){const m=this.maps[1-this.front],d=m.t.image.data as Uint16Array,[cx,cz]=this.to;for(let e=0;e<lines&&this.row<SIDE;e++,this.row++){const z=cz+((this.row+.5)/SIDE-.5)*ROOM;for(let i=0;i<SIDE;i++)d[this.row*SIDE+i]=T.DataUtils.toHalfFloat(Math.max(-40,Math.min(12,shore(cx+((i+.5)/SIDE-.5)*ROOM,z))));}
  if(this.row<SIDE)return;this.row=-1;m.x=cx;m.z=cz;m.t.needsUpdate=true;this.front=1-this.front;this.u.near.value=m.t;this.u.mid.value.set(cx,cz,ROOM);}
 /** Is there water in front of the camera, near enough to mirror anything? */
 private inView(eye:T.PerspectiveCamera){const f=new T.Vector3(0,0,-1).transformDirection(eye.matrixWorld),l=Math.hypot(f.x,f.z)||1,a=Math.atan2(f.x/l,f.z/l);for(const w of [-.5,-.25,0,.25,.5])for(const d of [6,14,26,44,70,105])if(shore(eye.position.x+Math.sin(a+w)*d,eye.position.z+Math.cos(a+w)*d)<-1.5)return true;return false;}
 private wet=false;
 /** Draws the mirrored world. `hide` is what need not be in it. */
 reflect(gl:T.WebGLRenderer,scene:T.Scene,eye:T.PerspectiveCamera,w:number,h:number,hide:()=>()=>void){if(this.low)return;if(this.tick++%8===0)this.wet=this.inView(eye);if(!this.wet||eye.position.y<LEVEL+.4){this.u.seen.value=0;return;}if(this.tick%2&&this.u.seen.value)return;
  const W=Math.max(64,Math.round(w*.42)),H=Math.max(64,Math.round(h*.42));if(!this.pic){/* The same kind of picture as the world itself (film.ts): the graphics chip then needs nothing new for it. */this.pic=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(W,H,T.UnsignedIntType)});this.u.mirror.value=this.pic.texture;}else if(this.pic.width!==W||this.pic.height!==H)this.pic.setSize(W,H);
  const c=this.cam,f=new T.Vector3(0,0,-1).transformDirection(eye.matrixWorld),p=eye.position;c.position.set(p.x,2*LEVEL-p.y,p.z);c.up.set(0,-1,0).applyQuaternion(eye.quaternion);c.up.set(0,1,0).transformDirection(eye.matrixWorld);c.up.y*=-1;c.lookAt(p.x+f.x,2*LEVEL-p.y-f.y,p.z+f.z);c.near=eye.near;c.far=eye.far;c.updateMatrixWorld();c.projectionMatrix.copy(eye.projectionMatrix);
  this.u.view.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  // Nothing from below the water may get into the mirror: the picture begins at the surface.
  const plane=new T.Plane(new T.Vector3(0,1,0),-(LEVEL-.05)).applyMatrix4(c.matrixWorldInverse),q=new T.Vector4(),k=new T.Vector4(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant),e=c.projectionMatrix.elements;q.set((Math.sign(k.x)+e[8])/e[0],(Math.sign(k.y)+e[9])/e[5],-1,(1+e[10])/e[14]);k.multiplyScalar(2/k.dot(q));e[2]=k.x;e[6]=k.y;e[10]=k.z+1;e[14]=k.w;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const show=hide(),back=scene.background,shadows=gl.shadowMap.needsUpdate,auto=gl.shadowMap.autoUpdate,was=gl.getClearAlpha(),tone=gl.toneMapping;scene.background=null;this.mesh.visible=false;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=false;gl.setClearAlpha(0);gl.toneMapping=T.NoToneMapping;gl.setRenderTarget(this.pic);gl.clear();gl.render(scene,c);gl.setRenderTarget(null);gl.toneMapping=tone;gl.setClearAlpha(was);gl.shadowMap.autoUpdate=auto;gl.shadowMap.needsUpdate=shadows;scene.background=back;this.mesh.visible=true;show();this.u.seen.value=1;}
 dispose(){this.pic?.dispose();for(const m of this.maps)m.t.dispose();this.u.ripple.value?.dispose();this.u.lace.value?.dispose();}
}
