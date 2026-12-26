import * as T from 'three';
import {moveLike,works} from './thrift';

/**
 * How a new world comes into view without a halt. The graphics chip prepares a program for every kind of material, on a first visit up to a
 * second each; drawing something before its program is ready makes the whole game stand still. So everything new is drawn at once by a simple
 * stand-in with the same colours and pictures (a handful of light programs serve the whole world), and gets its true material as soon as
 * that is ready, the nearest things first. Only a few programs are asked for at a time, so that nothing important waits behind a long queue,
 * and only a few new ones are used in each picture, since the first use costs time again.
 */
type Mat=T.Material|T.Material[];
type Drawn=T.Object3D&{material:Mat;geometry?:T.BufferGeometry;boundingSphere?:T.Sphere|null;isInstancedMesh?:boolean;isMesh?:boolean};
interface Program {isReady():boolean}
interface Waiting {o:Drawn;/** The true material. */real:Mat;/** Who stands in for it. */sub:Mat|null;mask:number;near:number;/** 0: not asked for, 1: asked for the stand-in, 2: the stand-in is on, 3: asked for the true one. */at:0|1|2|3}
const listOf=(m:Mat)=>Array.isArray(m)?m:[m];
/** Programs in preparation at the same time: the chip works on about two at once, the others wait at its door. */
const DOOR=5;
const subs=new WeakMap<T.Material,Map<boolean,T.Material>>();let white:T.DataTexture|null=null;
/** The simple version of a material, or null when there is none. All of them use a picture, a white dot if need be, so that they share programs. */
function standIn(m:T.Material,coloured:boolean):T.Material|null{const s=m as T.MeshStandardMaterial;if(!s.isMeshStandardMaterial)return null;let of=subs.get(m);if(!of)subs.set(m,of=new Map());let q=of.get(coloured);if(q)return q;
 white??=(()=>{const t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;})();
 /* A white one without a picture works out its colours by itself: until then it is the grey-green of ground and stone rather than white. */const blank=!s.map&&!coloured&&works(m)&&Math.min(s.color.r,s.color.g,s.color.b)>.8;
 q=new T.MeshLambertMaterial({color:blank?'#8b8a76':s.color,map:s.map??white,emissive:s.emissiveMap?'#000000':s.emissive,emissiveIntensity:s.emissiveIntensity,vertexColors:coloured,alphaTest:Math.max(s.alphaTest,.01),transparent:s.transparent,opacity:s.opacity,side:s.side===T.FrontSide?T.FrontSide:T.DoubleSide,depthWrite:s.depthWrite,depthTest:s.depthTest,polygonOffset:s.polygonOffset,polygonOffsetFactor:s.polygonOffsetFactor,polygonOffsetUnits:s.polygonOffsetUnits,fog:s.fog});
 q.userData=m.userData;moveLike(q,m);of.set(coloured,q);return q;}
/** Whoever got a new child since the last picture. */
const touched=new Set<T.Object3D>();
{const P=T.Object3D.prototype as T.Object3D&{told?:boolean},add=P.add;if(!P.told){P.told=true;P.add=function(this:T.Object3D,...o:T.Object3D[]){touched.add(this);return add.apply(this,o);};}}
/** The material that draws a thing into the picture of its shadow, one for each kind of thing and picture, so that it never has to change. */
const darks=new Map<string,T.MeshDepthMaterial>();
function dark(o:Drawn,m:T.Material):T.Material{const c=m as T.MeshStandardMaterial,i=o as unknown as T.InstancedMesh,cut=c.alphaToCoverage?.5:c.alphaTest,map=cut>0?c.map??null:null,side=c.shadowSide??(c.side===T.FrontSide?T.BackSide:c.side===T.BackSide?T.FrontSide:T.DoubleSide),k=[map?.uuid,cut,side,!!i.isInstancedMesh,!!i.instanceColor,!!(o as {isSkinnedMesh?:boolean}).isSkinnedMesh,!!o.geometry?.morphAttributes.position].join();
 let d=darks.get(k);if(!d)darks.set(k,d=new T.MeshDepthMaterial({map,alphaTest:cut,side}));return d;}
const bare=new T.Scene();
/** Asks for the programs of the usual stand-ins while the world is still being built: they depend on the kinds of light, not on the world. */
export function early(gl:T.WebGLRenderer,into:T.WebGLRenderTarget|null,light:T.Texture|null,lamps:number){const S=new T.Scene(),sun=new T.DirectionalLight();sun.castShadow=true;S.add(sun,sun.target,new T.HemisphereLight());for(let i=0;i<lamps;i++){const l=new T.SpotLight();S.add(l,l.target);}S.environment=light;S.fog=new T.Fog('#fff',1,9);
 const all:T.Object3D[]=[],one=(colours:0|3|4,many:boolean,tinted:boolean,side:T.Side,clear:boolean)=>{const g=new T.PlaneGeometry(1,1);if(colours)g.setAttribute('color',new T.BufferAttribute(new Float32Array(4*colours).fill(1),colours));const m=standIn(new T.MeshStandardMaterial({side,transparent:clear,vertexColors:!!colours}),!!colours)!,o=many?new T.InstancedMesh(g,m,1):new T.Mesh(g,m);if(tinted)(o as unknown as T.InstancedMesh).setColorAt(0,new T.Color('#fff'));o.receiveShadow=true;all.push(o);};
 one(0,false,false,T.FrontSide,false);one(4,false,false,T.FrontSide,false);one(0,true,false,T.FrontSide,false);one(3,true,false,T.FrontSide,false);one(3,true,false,T.DoubleSide,false);one(0,true,true,T.FrontSide,false);one(0,false,false,T.DoubleSide,false);one(0,false,false,T.FrontSide,true);one(0,true,false,T.DoubleSide,false);one(0,true,false,T.FrontSide,true);one(3,true,true,T.FrontSide,false);
 const was=gl.getRenderTarget();gl.setRenderTarget(into);gl.compile({traverse:(f:(o:T.Object3D)=>void)=>all.forEach(f),traverseVisible:()=>{}} as unknown as T.Object3D,new T.PerspectiveCamera(),S);gl.setRenderTarget(was);}
interface Dim {o:T.Mesh;d:T.Material;cast:boolean;asked:boolean}
export class Curtain{
 /** Things whose shadow is not ready yet. */private dim:Dim[]=[];
 private seen=new WeakSet<T.Object3D>();private met=new WeakSet<T.Object3D>();private begun=false;private wait:Waiting[]=[];private known=new WeakSet<T.Texture>();/** Pictures that are not with the graphics chip yet; those being unpacked, and those that are. */private pictures:T.Texture[]=[];private late=new Set<T.Texture>();private unpacking=0;private open_:[T.Texture,unknown,ImageBitmap][]=[];
 private flying:Program[]=[];private shown=new WeakSet<Program>();private ball=new T.Sphere();private cone=new T.Frustum();private m=new T.Matrix4();private sorted=0;
 constructor(private gl:T.WebGLRenderer,private scene:T.Scene,private into:T.WebGLRenderTarget|null){}
 /** Until the first picture is whole, only what it needs is asked for. */private whole=false;
 /** Things that are not yet drawn as they should be. */get waiting(){return this.wait.length+this.dim.length;}
 private programs(m:Mat):Program[]{return listOf(m).flatMap(q=>{const p=(this.gl.properties.get(q) as {programs?:Map<string,Program>}).programs;return p?[...p.values()]:[];});}
 private ready(m:Mat){const p=this.programs(m);return p.length>0&&p.every(q=>q.isReady());}
 private good=new WeakMap<Program,boolean>();
 private sound(m:Mat){const c=this.gl.getContext();return this.programs(m).every(p=>{let g=this.good.get(p);if(g===undefined)this.good.set(p,g=!!c.getProgramParameter((p as unknown as {program:WebGLProgram}).program,c.LINK_STATUS));return g;});}
 /** How soon something is wanted: metres from the child to its edge, and later when it lies outside the view. */
 private near(o:Drawn,at:T.Vector3){const g=o.geometry,b=this.ball;/* Prepared for later. */if(o.userData.late)return 90;if(!o.frustumCulled||!g)return 0;if(o.isInstancedMesh){const i=o as unknown as T.InstancedMesh;if(!o.boundingSphere){if(!i.count)return 90;i.computeBoundingSphere();}b.copy(o.boundingSphere!);o.boundingSphere=null;}else{if(!g.boundingSphere)g.computeBoundingSphere();b.copy(g.boundingSphere!);}
  b.applyMatrix4(o.matrixWorld);return Math.max(0,b.center.distanceTo(at)-b.radius)+(this.cone.intersectsSphere(b)?0:60);}
 /** Looks for anything new below `part`. */
 private add(part:T.Object3D,at:T.Vector3){part.updateMatrixWorld();part.traverse(q=>{const o=q as Drawn;if(this.seen.has(o)||!o.material||!o.layers.mask)return;this.seen.add(o);const real=o.material,colour=!!o.geometry?.attributes.color,mine=o.isMesh?listOf(real).map(m=>standIn(m,m.vertexColors&&colour)):[null];
  const sub=mine.every(m=>m)?Array.isArray(real)?mine as T.Material[]:mine[0]:null;o.userData.real=real;this.wait.push({o,real,sub,mask:o.layers.mask,near:this.near(o,at),at:0});o.layers.mask=0;this.sorted=0;
  if(o.isMesh&&!Array.isArray(real)){const q=o as unknown as T.Mesh;q.customDepthMaterial??=dark(o,real);this.dim.push({o:q,d:q.customDepthMaterial,cast:q.castShadow,asked:false});q.castShadow=false;}
  for(const m of listOf(real))for(const v of Object.values(m)){const t=v as T.Texture|null;if(t?.isTexture&&t.image&&!(t as {isRenderTargetTexture?:boolean}).isRenderTargetTexture&&!this.known.has(t)){this.known.add(t);this.pictures.push(t);this.late.add(t);}}});}
 /** Asks for the programs of `some`. The renderer walks over what it is given: here just these, each dressed as it is going to be drawn. */
 private order(some:Waiting[],eye:T.Camera,real:boolean){const all=this.gl.info.programs as unknown as Program[],had=new Set(all);this.gl.compile({traverse:(f:(o:T.Object3D)=>void)=>some.forEach(w=>{const was=w.o.material;w.o.material=real?w.real:w.sub!;f(w.o);w.o.material=was;}),traverseVisible:()=>{}} as unknown as T.Object3D,eye,this.scene);for(const p of all)if(!had.has(p))this.flying.push(p);}
 private ask(eye:T.Camera){const was=this.gl.getRenderTarget();this.gl.setRenderTarget(this.into);
  // The stand-ins first, all together: they are few.
  const first=this.wait.filter(w=>w.at===0&&w.sub);if(first.length){this.order(first,eye,false);for(const w of first)w.at=1;}
  this.flying=this.flying.filter(p=>!p.isReady());const t0=performance.now();let i=0;
  if(this.whole)while(this.flying.length<DOOR&&performance.now()-t0<4){const some=this.dim.filter(q=>!q.asked).slice(0,24);if(!some.length)break;const all=this.gl.info.programs as unknown as Program[],had=new Set(all);
   this.gl.compile({traverse:(f:(o:T.Object3D)=>void)=>some.forEach(q=>{const was=q.o.material;q.o.material=q.d;f(q.o);q.o.material=was;q.asked=true;}),traverseVisible:()=>{}} as unknown as T.Object3D,eye,bare);for(const p of all)if(!had.has(p))this.flying.push(p);}
  while(this.flying.length<DOOR&&performance.now()-t0<5){const some:Waiting[]=[];for(;i<this.wait.length&&some.length<4;i++){const w=this.wait[i];if(w.at===2&&this.whole||w.at===0&&!w.sub&&(this.whole||!!w.o.userData.must))some.push(w);}if(!some.length)break;this.order(some,eye,true);for(const w of some)w.at=3;}
  this.gl.setRenderTarget(was);}
 /** Is another material ready for a thing that is already in the world? The first time it is asked for. */
 fits(o:T.Mesh,m:T.Material,eye:T.Camera):boolean{if(this.programs(m).length)return this.ready(m);const was=this.gl.getRenderTarget(),old=o.material;this.gl.setRenderTarget(this.into);const all=this.gl.info.programs as unknown as Program[],had=new Set(all);this.gl.compile({traverse:(f:(o:T.Object3D)=>void)=>{o.material=m;f(o);o.material=old;},traverseVisible:()=>{}} as unknown as T.Object3D,eye,this.scene);for(const p of all)if(!had.has(p))this.flying.push(p);this.gl.setRenderTarget(was);return this.ready(m);}
 /** Photographs are unpacked beside the game, not in its way; then a few go over with each picture. */
 private send(){const t0=performance.now(),much=this.whole?4:22;while(this.open_.length&&performance.now()-t0<much){const [t,img,b]=this.open_.shift()!;const d=t.source as {data:unknown};d.data=b;this.gl.initTexture(t);d.data=img;b.close();this.late.delete(t);}
  while(this.pictures.length&&this.unpacking<(this.whole?5:12)&&performance.now()-t0<much+3){const t=this.pictures.shift()!,img=t.image as unknown;if(typeof HTMLImageElement!=='undefined'&&img instanceof HTMLImageElement&&'createImageBitmap' in window){this.unpacking++;const done=()=>{this.unpacking--;};createImageBitmap(img,{imageOrientation:t.flipY?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(b=>{done();this.open_.push([t,img,b]);},()=>{done();this.late.delete(t);});}else{this.gl.initTexture(t);this.late.delete(t);}}}
 private clean(m:Mat){if(this.late.size)for(const q of listOf(m))for(const v of Object.values(q))if(this.late.has(v as T.Texture))return false;return true;}
 /** Once before every picture. `fresh`: how many programs may be drawn for the first time in it. */
 step(eye:T.Camera,at:T.Vector3,fresh=2){this.cone.setFromProjectionMatrix(this.m.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
  if(!this.begun){this.begun=true;this.add(this.scene,at);}else for(const p of touched){let r:T.Object3D=p;while(r.parent)r=r.parent;if(r===this.scene)for(const c of p===this.scene?p.children.filter(c=>!this.met.has(c)):[p]){this.met.add(c);this.add(c,at);}}touched.clear();
  this.send();
  /* A shadow falls as soon as it can. Whoever switches it on earlier has to wait. */if(this.dim.length)this.dim=this.dim.filter(q=>{if(q.o.castShadow){q.cast=true;q.o.castShadow=false;}if(!q.asked||!this.ready(q.d))return true;q.o.castShadow=q.cast;return false;});
  if(!this.wait.length&&!this.dim.length)return;
  // The child moves on: what is near now comes first.
  if(performance.now()-this.sorted>700){for(const w of this.wait)w.near=this.near(w.o,at);this.wait.sort((a,b)=>a.near-b.near);this.sorted=performance.now();}
  this.ask(eye);this.wait=this.wait.filter(w=>{if(w.at===1&&this.ready(w.sub!)&&this.clean(w.sub!)){/* A stand-in that does not work is left out. */if(!this.sound(w.sub!)){w.sub=null;w.at=0;return true;}w.o.material=w.sub!;w.o.layers.mask=w.mask;w.at=2;return true;}if(w.at!==3||!this.ready(w.real)||!this.clean(w.real))return true;
   const news=this.programs(w.real).filter(q=>!this.shown.has(q));if(news.length){if(fresh<=0)return true;fresh-=news.length;for(const q of news)this.shown.add(q);}
   /* Somebody may have given it another material meanwhile: that one stays. */if(w.o.material===w.sub||!w.sub)w.o.material=w.real;delete w.o.userData.real;w.o.layers.mask=w.mask;return false;});}
 /** Draws unseen until the world is whole: everything at least by its stand-in, and what has none but must not be missing (`userData.must`: the sea). Then it waits a
  * little longer for the true materials nearby, up to `extra` ms; on a later visit they are there at once. Never longer than `most` ms. */
 async open(eye:T.Camera,at:T.Vector3,reach:number,extra:number,most:number,draw:()=>void,tell:(share:number)=>void):Promise<void>{const t0=performance.now();let whole=0,drawn=0;/* The sky first, all alone: it cannot be prepared in the background. */this.begun=true;this.add(this.scene,at);draw();this.step(eye,at,0);
  const missing=()=>this.wait.filter(w=>w.at<2&&!!w.sub||!w.sub&&!!w.o.userData.must).length,plain=()=>this.wait.filter(w=>w.near<=reach).length,all=Math.max(1,missing()),some=Math.max(1,plain());
  for(;;){const n=missing(),now=performance.now();tell(.7*(1-n/all)+.3*(1-plain()/some));if(!n&&!whole){whole=now;this.whole=true;}if(whole&&(!plain()||now-whole>extra)||now-t0>most){this.whole=true;return;}await new Promise(r=>setTimeout(r,4));this.step(eye,at,6);/* Unseen pictures are drawn now and then only: they are there to warm up. */if(performance.now()-drawn>90){drawn=performance.now();draw();}}}
}
