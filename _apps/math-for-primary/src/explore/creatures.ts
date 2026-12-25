import {CRANKS,type Two} from './people';
import {crankset} from './wheel';
import * as T from 'three';
import {unzip} from '../game3d/real/sculpt';
import type {Ride} from '../game3d/real/place';
import {mount,type Style} from './wheel';
import {NEAR,type Open} from './world';

/**
 * Real-looking animals, dinosaurs, monsters and rides. The models come from Mint's free library (CC0); scripts/build-creatures.mjs
 * gives them their true size, teaches their legs to walk and cuts out the wheels.
 */
interface Part {name:string;start:number;count:number;y?:number;z?:number;r?:number}
interface Head {n:number;t:number;frames:number;walk:number;hip:number;span:number;size:[number,number,number];parts:Part[]}
interface Kind {head:Head;geo:T.BufferGeometry;map:T.Texture;shine:T.Texture|null;pos:{value:T.DataTexture};nor:{value:T.DataTexture};herd:{mesh:T.InstancedMesh;pose:T.InstancedBufferAttribute;n:number}|null;cuts:Map<string,T.BufferGeometry>}
const up4=(v:number)=>Math.ceil(v/4)*4;
/** Which real animals stand for each kind that lives in the world. */
export const REAL:Record<string,string[]>={dog:['retriever','beagle','collie'],cat:['tabby','siamese'],squirrel:['squirrel'],pigeon:['pigeon'],cow:['cow','highland'],sheep:['sheep'],pig:['pig'],hen:['hen','rooster'],camel:['camel'],goat:['goat'],penguin:['penguin'],monkey:['macaque'],flamingo:['flamingo'],turtle:['tortoise'],babydino:['raptor'],parrot:['macaw'],duck:['duck','swan'],crabby:['crab'],otter:['otter'],horse:['horse'],gull:['gull'],elephant:['elephant','babyelephant'],komodo:['komodo'],seaturtle:['seaturtle']};
const SHINY=['hatchback','hothatch','citycar','crossover','estate','minivan','pickup','bicycle','roadbike','superbike','scooter','motorbike','tractor','icevan','saloon','blackcab','golem','treant','brassbot','mammoth','kraken','greendragon','golddragon','tram'];
const patch=(k:{pos:{value:T.Texture};nor:{value:T.Texture}},s:{uniforms:Record<string,unknown>;vertexShader:string},normals:boolean)=>{s.uniforms.uPos=k.pos;s.uniforms.uNor=k.nor;s.vertexShader='attribute vec3 aPose;uniform highp sampler2D uPos;uniform highp sampler2D uNor;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=mix(texelFetch(uPos,ivec2(gl_VertexID%4096,gl_VertexID/4096+int(aPose.x)),0).xyz,texelFetch(uPos,ivec2(gl_VertexID%4096,gl_VertexID/4096+int(aPose.y)),0).xyz,aPose.z);');if(normals)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(-.502+mix(texelFetch(uNor,ivec2(gl_VertexID%4096,gl_VertexID/4096+int(aPose.x)),0).xyz,texelFetch(uNor,ivec2(gl_VertexID%4096,gl_VertexID/4096+int(aPose.y)),0).xyz,aPose.z));');};
export class Creatures{
 private kinds=new Map<string,Kind>();private asked=new Map<string,Promise<void>>();
 constructor(private w:Open){}
 has(id:string){return this.kinds.has(id);}
 /** Fetches what is needed, once. Whatever cannot load simply stays away. */
 need(ids:string[]):Promise<unknown>{return Promise.all(ids.map(id=>{let p=this.asked.get(id);if(!p)this.asked.set(id,p=this.load(id).catch(()=>{this.asked.delete(id);}));return p;}));}
 private async load(id:string){const base=`${import.meta.env.BASE_URL}models/creatures/${id}`,tl=new T.TextureLoader(),[raw,map,shine]=await Promise.all([unzip(`${base}.bin.gz`),tl.loadAsync(`${base}.webp`),SHINY.includes(id)?tl.loadAsync(`${base}-shine.webp`).catch(()=>null):null]);if(this.w.gone)return;const len=new DataView(raw).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,len))) as Head;let at=4+len;const I=new Uint16Array(raw.slice(at,at+h.t*2));at+=up4(h.t*2);const Q=new Uint16Array(raw.slice(at,at+h.n*4));at+=up4(h.n*4);const M=new Int16Array(raw.slice(at,at+h.n*h.frames*6));at+=up4(h.n*h.frames*6);const K=new Int8Array(raw.slice(at,at+h.n*h.frames*3));
  // Every pose fills whole rows of 4096 points, so that a detailed animal fits as well.
  const rows=Math.ceil(h.n/4096),W=Math.min(4096,h.n),wide=rows>1?4096:W,pos=new Uint16Array(wide*rows*h.frames*4),nor=new Uint8Array(wide*rows*h.frames*4),half=T.DataUtils.toHalfFloat,flat=new Float32Array(h.n*3),fn=new Float32Array(h.n*3),stand=h.frames-1;for(let f=0;f<h.frames;f++)for(let i=0;i<h.n;i++){const a=(f*h.n+i)*3,b=(f*rows*wide+(rows>1?i:i))*4;for(let e=0;e<3;e++){const v=M[a+e]/32767*h.span;pos[b+e]=half(v);nor[b+e]=K[a+e]+128;if(f===stand){flat[i*3+e]=v;fn[i*3+e]=K[a+e]/127;}}pos[b+3]=half(1);nor[b+3]=255;}
  const tex=(d:Uint16Array|Uint8Array,t:T.TextureDataType)=>{const x=new T.DataTexture(d,wide,rows*h.frames,T.RGBAFormat,t);x.magFilter=x.minFilter=T.NearestFilter;x.needsUpdate=true;return x;};map.colorSpace=T.SRGBColorSpace;for(const t of [map,shine])if(t){t.flipY=false;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(flat,3));g.setAttribute('normal',new T.BufferAttribute(fn,3));g.setAttribute('uv',new T.BufferAttribute(Q,2,true));g.setIndex(new T.BufferAttribute(I,1));// The middle of each wheel, measured from its own rubber: a wheel that turns round any other point would wobble.
  for(const p of h.parts)if(p.r){let y=p.y!,z=p.z!,R=p.r;const seen=new Set<number>();for(let i=p.start;i<p.start+p.count;i++)seen.add(I[i]);for(let round=0;round<6;round++){const far=Array.from({length:36},()=>0);for(const i of seen){const a=Math.atan2(flat[i*3+2]-z,flat[i*3+1]-y),k=Math.floor((a+Math.PI)/(2*Math.PI)*36)%36;far[k]=Math.max(far[k],Math.hypot(flat[i*3+1]-y,flat[i*3+2]-z));}const mid=[...far].sort((a,b)=>a-b)[18];let dy=0,dz=0,n=0;far.forEach((f,k)=>{if(Math.abs(f-mid)>mid*.08)return;const a=(k+.5)/36*2*Math.PI-Math.PI;dy+=(f-mid)*Math.cos(a);dz+=(f-mid)*Math.sin(a);n++;});if(n<12)break;y+=2*dy/n;z+=2*dz/n;R=mid;}if(Math.hypot(y-p.y!,z-p.z!)<p.r*.12){p.y=y;p.z=z;p.r=R;}}
  this.kinds.set(id,{head:{...h,walk:h.walk},geo:g,map,shine,pos:{value:tex(pos,T.HalfFloatType)},nor:{value:tex(nor,T.UnsignedByteType)},herd:null,cuts:new Map()});}
 private rows(k:Kind){return Math.ceil(k.head.n/4096);}
 private material(k:Kind){return new T.MeshStandardMaterial({map:k.map,roughness:k.shine?1:.86,metalness:k.shine?1:0,roughnessMap:k.shine,metalnessMap:k.shine,envMapIntensity:k.shine?1.25:.9});}
 /** How long, high and wide it really is. */
 size(id:string){return this.kinds.get(id)?.head.size??null;}
 // ---- Many animals at once.
 private group(k:Kind){if(k.herd)return k.herd;const max=22,g=k.geo.clone(),pose=new T.InstancedBufferAttribute(new Float32Array(max*3),3);pose.setUsage(T.DynamicDrawUsage);g.setAttribute('aPose',pose);const m=NEAR(this.material(k)),before=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{before.call(m,s,r);patch(k,s,true);};m.customProgramCacheKey=()=>'herd';const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});d.onBeforeCompile=s=>patch(k,s,false);d.customProgramCacheKey=()=>'herd-shade';const o=new T.InstancedMesh(g,m,max);o.customDepthMaterial=d;o.count=0;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;this.w.scene.add(o);return k.herd={mesh:o,pose,n:0};}
 private m=new T.Matrix4();private q=new T.Quaternion();private e=new T.Euler();private v=new T.Vector3();private s=new T.Vector3();
 begin(){for(const k of this.kinds.values())if(k.herd)k.herd.n=0;}
 /** One animal. `phase` is how far through its step it is, or null when it stands. */
 put(id:string,x:number,y:number,z:number,dir:number,phase:number|null,size=1,tilt=0):boolean{const k=this.kinds.get(id);if(!k)return false;const h=this.group(k);if(h.n>=h.mesh.instanceMatrix.count)return true;const r=this.rows(k),n=k.head.walk;let a=(k.head.frames-1)*r,b=a,f=0;if(phase!==null&&n){const p=((phase%1)+1)%1*n;a=Math.floor(p)%n*r;b=(Math.floor(p)+1)%n*r;f=p-Math.floor(p);}h.pose.setXYZ(h.n,a,b,f);h.mesh.setMatrixAt(h.n++,this.m.compose(this.v.set(x,y,z),this.q.setFromEuler(this.e.set(tilt,dir,0,'YXZ')),this.s.setScalar(size)));return true;}
 end(){for(const k of this.kinds.values())if(k.herd){k.herd.mesh.count=k.herd.n;k.herd.mesh.instanceMatrix.needsUpdate=true;k.herd.pose.needsUpdate=true;}}
 // ---- One of a kind: at a place, as a monster, or to ride on.
 /** One animal by itself. `act` makes it walk: how far through its step, or null to stand. */
 one(id:string):{mesh:T.Object3D;act:(phase:number|null)=>void;/** Metres for one full step. */stride:number;/** Breathing and swaying: grows with the height. */sway:{value:T.Vector2}}|null{const sway={value:new T.Vector2()};const k=this.kinds.get(id);if(!k)return null;const g=k.geo.clone(),r=this.rows(k),n=k.head.walk,end=(k.head.frames-1)*r,pose=new T.InstancedBufferAttribute(new Float32Array([end,end,0]),3);g.setAttribute('aPose',pose);const m=this.material(k);const bend=(s:{uniforms:Record<string,unknown>;vertexShader:string})=>{s.uniforms.uSway=sway;s.vertexShader='uniform vec2 uSway;\n'+s.vertexShader.replace('int(aPose.y)),0).xyz,aPose.z);','int(aPose.y)),0).xyz,aPose.z);transformed.xz+=uSway*transformed.y*transformed.y;');};m.onBeforeCompile=s=>{patch(k,s,true);bend(s);};m.customProgramCacheKey=()=>'creature';const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});d.onBeforeCompile=s=>{patch(k,s,false);bend(s);};d.customProgramCacheKey=()=>'creature-shade';const o=new T.InstancedMesh(g,m,1);o.setMatrixAt(0,new T.Matrix4());o.customDepthMaterial=d;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;return {mesh:o,sway,stride:this.stride(id),act:p=>{if(p===null||!n)pose.setXYZ(0,end,end,0);else{const s=((p%1)+1)%1*n,a=Math.floor(s)%n;pose.setXYZ(0,a*r,(a+1)%n*r,s-Math.floor(s));}pose.needsUpdate=true;}};}
 stride(id:string){return (this.kinds.get(id)?.head.hip??.5)*1.65;}
 /** Some of the triangles, with only the points they need. */
 private cut(k:Kind,from:Uint16Array):T.BufferGeometry{const key=`${from.length}:${from[0]}:${from[from.length-1]}`,had=k.cuts.get(key);if(had)return had;const map=new Map<number,number>(),ix=from.map(i=>{let n=map.get(i);if(n===undefined)map.set(i,n=map.size);return n;}),g=new T.BufferGeometry();for(const [name,size] of [['position',3],['normal',3],['uv',2]] as const){const a=k.geo.attributes[name] as T.BufferAttribute,A=a.array as Float32Array|Uint16Array,o=new (A.constructor as Float32ArrayConstructor)(map.size*size);for(const [i,n] of map)for(let e=0;e<size;e++)o[n*size+e]=A[i*size+e];g.setAttribute(name,new T.BufferAttribute(o,size,a.normalized));}g.setIndex(new T.BufferAttribute(ix,1));k.cuts.set(key,g);return g;}
 /** Something with wheels, in pieces: the body, wheels that turn, and whatever moves with the steering. */
 ride(id:string,tint?:string):Ride|null{const k=this.kinds.get(id);if(!k)return null;const m=lacquered(id,this.material(k),tint),group=new T.Group(),wheels:T.Object3D[]=[],steer:NonNullable<Ride['steer']>=[],P=k.geo.attributes.position,I=k.geo.index!.array as Uint16Array,two=id in AXIS;
  const piece=(from:Uint16Array,x=0,y=0,z=0)=>{const o=new T.Mesh(this.cut(k,from),m);o.castShadow=o.receiveShadow=true;o.position.set(-x,-y,-z);const h=new T.Group();h.position.set(x,y,z);h.add(o);return h;},cut=(p:Part)=>I.slice(p.start,p.start+p.count),part=(n:string)=>k.head.parts.find(p=>p.name===n);
  group.add(piece(cut(part('body')!)));const front=part('front')!,rear=part('rear')!,style=WHEELS[id]??'city';
  if(!two){for(const [p,steering] of [[front,true],[rear,false]] as const){const a=cut(p);for(const side of [1,-1]){let lo=1e9,hi=-1e9;for(const i of a){const x=P.getX(i);if(Math.sign(x)!==side||Math.hypot(P.getY(i)-p.y!,P.getZ(i)-p.z!)<p.r!*.82)continue;lo=Math.min(lo,Math.abs(x));hi=Math.max(hi,Math.abs(x));}if(hi<0)continue;const m=mount(style,side*(lo+hi)/2,p.y!,p.z!,p.r!,(hi-lo)/2);group.add(m.turn);wheels.push(m.spin);if(steering)steer.push({o:m.turn,base:0});}}return {group,wheels,heads:[],steer,r:front.r};}
  const back=mount(style,0,rear.y!,rear.z!,rear.r!,null);group.add(back.turn);wheels.push(back.spin);
  const [z1,y1]=AXIS[id],axis=new T.Vector3(0,y1-front.y!,z1-front.z!).normalize(),fork=piece(cut(part('fork')!),0,front.y,front.z),turning=mount(style,0,0,0,front.r!,null);fork.add(turning.turn);group.add(fork);wheels.push(turning.spin);const at=CRANKS[id as Two],pedals=at&&crankset(at[2],id==='roadbike');if(pedals){pedals.group.position.set(0,at![0],at![1]);group.add(pedals.group);}
  return {group,wheels,heads:[],r:front.r,fork,bike:o=>{fork.quaternion.setFromAxisAngle(axis,o.steer);pedals?.turn(o.pedal*Math.PI*2);}};}
 /** Something that stands still: the full shape, or the light one for far away. */
 thing(id:string,part:'body'|'far'):{geo:T.BufferGeometry;mat:T.MeshStandardMaterial}|null{const k=this.kinds.get(id);if(!k)return null;const p=k.head.parts.find(q=>q.name===part);return {geo:p?this.cut(k,(k.geo.index!.array as Uint16Array).slice(p.start,p.start+p.count)):k.geo,mat:this.material(k)};}
 /** A light body for the traffic, without its wheels, and where those wheels go. */
 traffic(id:string):{geo:T.BufferGeometry;mat:T.MeshStandardMaterial;wheels:{x:number;r:number;z:number[]}}|null{const k=this.kinds.get(id);if(!k)return null;const b=k.head.parts.find(p=>p.name==='body')!,g=this.cut(k,(k.geo.index!.array as Uint16Array).slice(b.start,b.start+b.count));const w=k.head.parts.filter(p=>p.r);const mat=lacquered(id,this.material(k),undefined,true);this.w.mirrors.add(mat);return {geo:g,mat,wheels:{x:k.head.size[0]*.41,r:w[0]?.r??.35,z:w.map(p=>p.z!)}};}
}
/** The wheels each ride wears. */
const WHEELS:Record<string,Style>={tour:'classic',jeep:'offroad',taxi:'city',icevan:'steel',racer:'multi',truck4:'monster',buggy:'offroad',tractor:'tractor',bicycle:'spoked',roadbike:'aero',superbike:'moto',scooter:'scooter',motorbike:'moto'};
/** The top of the steering axis of each bike: z and y. */
const AXIS:Record<string,[number,number]>={bicycle:[.353,1.09],roadbike:[.33,.95],superbike:[.5,.93],scooter:[.35,1.12],motorbike:[.43,1.19]};
/** The paint of each model as it was made, so that a child can choose another colour. */
const PAINT:Record<string,string>={scooter:'#aee1cd',tour:'#769aa3',jeep:'#364e26',truck4:'#2f4a7a',tractor:'#b43739'};
/** Paint that keeps its colour, and what is lacquered all over. */
const FIXED:Record<string,string>={taxi:'#e2b83c',motorbike:'#1f4a35',superbike:'#d8412c',buggy:'#e0a83a'},ALL=['icevan','racer','saloon','blackcab','citycar','crossover','pickup','hatchback','hothatch','estate','minivan'];
/** Everyday cars that take any paint: the colour each was made in, and whether that is nearly white. */
const BLACK=['citycar','crossover','pickup','blackcab'],DYE:Record<string,[from:string,pale:boolean]>={hatchback:['#c9bda9',true],hothatch:['#d9dade',true],estate:['#3a4486',false],minivan:['#4d7676',false],saloon:['#41604f',false],tour:['#769aa3',false],jeep:['#364e26',false]};
/** The body of a vehicle: paint under lacquer mirrors the street, dark glass and chrome shine, rubber and cloth stay dull. The paint may change its colour. */
function lacquered(id:string,o:T.MeshStandardMaterial,to?:string,many=false){const dye=many?DYE[id]:undefined,black=BLACK.includes(id);const m=new T.MeshPhysicalMaterial({map:o.map,roughness:black?.42:o.roughness,metalness:black?.12:o.metalness,roughnessMap:black?null:o.roughnessMap,metalnessMap:black?null:o.metalnessMap,envMapIntensity:1.1,clearcoat:1,clearcoatRoughness:.03}),from=dye?.[0]??PAINT[id]??FIXED[id]??'#d0d4d8',a=new T.Color(from),b=new T.Color(to&&PAINT[id]?to:from),all=ALL.includes(id)?1:0,maps=!!o.roughnessMap&&!black;if(to&&PAINT[id]){const h={h:0,s:0,l:0};b.getHSL(h);b.setHSL(h.h,Math.min(1,h.s*1.12),h.l*.9);}
 m.onBeforeCompile=s=>{s.uniforms.uFrom={value:a};s.uniforms.uTo={value:b};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');s.fragmentShader='uniform vec3 uFrom;uniform vec3 uTo;varying vec3 vO;float vPaint;float vGlass;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {vec3 c=diffuseColor.rgb,g=vec3(1./3.),d=uFrom/dot(uFrom,vec3(1.))-g,p=c/max(.004,dot(c,vec3(1.)))-g;float l=max(.02,length(d)),k=dot(p,d/l)/l,off=length(p-d*k)/l,w=smoothstep(.3,.62,k)*(1.-smoothstep(.55,1.,off));vec3 y=vec3(.3,.5,.2);float lum=dot(c,y);vPaint=${black?'1.':`max(w,${all}.*smoothstep(.02,.16,lum))`};vGlass=${maps?'0.':'(1.-smoothstep(.012,.05,lum))*(1.-vPaint)'};
 ${dye?.[1]?'w=smoothstep(.13,.3,lum)*(1.-smoothstep(.12,.24,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))));vPaint=w;':''}vec3 painted=uTo*clamp(lum/dot(uFrom,y),0.,1.9);${to&&PAINT[id]?'':'painted=c;'}
 #if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
 ${dye?'painted=vColor.rgb*clamp(lum/dot(uFrom,y),0.,1.45);':''}
 #endif
 diffuseColor.rgb=mix(c,painted,w);
 // Seen along the body, lacquered paint is deeper; low down it carries a little dust.
 float away=clamp(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);diffuseColor.rgb*=mix(1.,mix(1.04,.5,pow(away,1.8)),vPaint);}`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
 material.clearcoat*=max(vPaint,vGlass*.85);material.roughness=mix(material.roughness,min(material.roughness,.42),vPaint);`);};if(dye){const old=m.onBeforeCompile;m.onBeforeCompile=(s,g)=>{old.call(m,s,g);/* The colour of each car goes on its paint only. */s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','');};}m.customProgramCacheKey=()=>`lacquered${all}${maps}${!!(to&&PAINT[id])}${dye?dye[1]?2:1:0}${black}`;return m;}
/** The animals and rides of the world that is open now. */
let open:Creatures|null=null;
export const zoo=()=>open;
export const openZoo=(w:Open)=>open=new Creatures(w);
export const closeZoo=()=>{open=null;};
