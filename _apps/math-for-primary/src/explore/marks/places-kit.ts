import * as T from 'three';
import {palmMeshes} from '../palms';
import {polish,shining} from '../stuff';
import {ripples} from '../../game3d/real/kit';
import {board} from './cities-kit';
import {Mason,outline,slab,type P2} from './homes-parts';
import {many,warmed} from './homesc-parts';
import {turned} from './turned';

/** Shared by the last places of the neighbourhood and the harbour: all plain paint of a place in four meshes, whatever the number of colours, so the graphics chip prepares few programs. */
export type Kind='matt'|'gloss'|'metal'|'glass'|'warm';
const MADE:Record<Kind,()=>T.MeshStandardMaterial>={matt:()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),gloss:()=>polish(new T.MeshStandardMaterial({vertexColors:true,roughness:.3,envMapIntensity:1.1})),metal:()=>polish(new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.8})),
 /* Dark window glass that mirrors the street. */glass:()=>polish(new T.MeshStandardMaterial({vertexColors:true,roughness:.06,metalness:.85,envMapIntensity:1.15})),
 /* Inside a lit room: keeps its own light after dark. */warm:()=>warmed(new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),'#fff2dc',.8)};
export class Paints{private l=new Map<string,{kind:Kind;color:string;m:Mason;more:T.BufferGeometry[]}>();
 private of(kind:Kind,color:string){const k=kind+color;let q=this.l.get(k);if(!q)this.l.set(k,q={kind,color,m:new Mason(),more:[]});return q;}
 matt(c:string){return this.of('matt',c).m;}gloss(c:string){return this.of('gloss',c).m;}metal(c:string){return this.of('metal',c).m;}glass(c='#3d5562'){return this.of('glass',c).m;}warm(c:string){return this.of('warm',c).m;}
 /** Any other shape in one of the colours, or with colours of its own. */
 shape(kind:Kind,c:string,g:T.BufferGeometry){this.of(kind,c).more.push(g);return this;}
 /** One mesh for each kind of paint. */
 build(g:T.Group){const none=new T.Material(),out:Partial<Record<Kind,T.Mesh>>={};for(const kind of ['matt','gloss','metal','glass','warm'] as const){const P:number[]=[],N:number[]=[],C:number[]=[],I:number[]=[];for(const q of this.l.values()){if(q.kind!==kind)continue;const c=new T.Color(q.color);for(const s of [...(q.m.size?[q.m.mesh(none).geometry]:[]),...q.more]){const at=P.length/3,p=s.attributes.position.array,n=s.attributes.normal.array;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i]);}const own=s.attributes.color?.array;if(own)for(let i=0;i<own.length;i++)C.push(own[i]);else for(let i=0;i<p.length/3;i++)C.push(c.r,c.g,c.b);if(s.index)for(let i=0;i<s.index.count;i++)I.push(s.index.array[i]+at);else for(let i=0;i<p.length/3;i++)I.push(i+at);}}
  if(!P.length)continue;const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(P,3));s.setAttribute('normal',new T.Float32BufferAttribute(N,3));s.setAttribute('color',new T.Float32BufferAttribute(C,3));s.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1));const o=new T.Mesh(s,MADE[kind]());o.castShadow=o.receiveShadow=true;g.add(o);out[kind]=o;}return out;}
 /** The whole thing many times, each kind of paint as one InstancedMesh. */
 copies(g:T.Group,l:T.Matrix4[],shade=true){const t=new T.Group();this.build(t);return (t.children as T.Mesh[]).slice().map(o=>many(g,o.geometry,o.material as T.Material,l,shade));}}
/** An outline in the upright plane along z ([z,y] points, anticlockwise), given a thickness across x, with rounded edges. */
export function across(pts:(P2|P2[])[],x:number,wide:number,round=.1,z=0,steps=6){return slab(outline(pts),wide,round,steps).rotateY(-Math.PI/2).translate(x,0,z);}
/** An outline seen from the front ([x,y] points, anticlockwise), given a length along z. */
export const along=(pts:(P2|P2[])[],z:number,long:number,round=.05,x=0,steps=6)=>slab(outline(pts),long,round,steps).translate(x,0,z);
/** A shape turned on a lathe round an axis along x (`way` 1), or z (`way` 0): [radius, place along the axis]. */
export function spun(l:P2[],x:number,y:number,z:number,way:0|1=1,n=28){const m=new Mason();turned(m,l,{sides:n});const g=m.mesh(new T.Material()).geometry;way?g.rotateZ(-Math.PI/2):g.rotateX(Math.PI/2);return g.translate(x,y,z);}
/** All signs, posters and screens of a place on one sheet: `add` draws one and gives back its place on the sheet for `quad`. */
export class Pictures{private cv=document.createElement('canvas');private c:CanvasRenderingContext2D;private x=2;private y=2;private row=0;readonly m=new Mason();
 constructor(private n=1024){this.cv.width=this.cv.height=n;this.c=this.cv.getContext('2d')!;}
 add(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void):[number,number,number,number]{if(this.x+w+2>this.n){this.x=2;this.y+=this.row+4;this.row=0;}const {c,x,y,n}=this;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);draw(c);c.restore();this.x+=w+4;this.row=Math.max(this.row,h);return [(x+1)/n,1-(y+h-1)/n,(x+w-1)/n,1-(y+1)/n];}
 /** `night`: how bright they are after dark. */
 build(g:T.Group,night=.8){if(!this.m.size)return;const t=new T.CanvasTexture(this.cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const k=board(t,1);k.emissiveIntensity=night;g.add(this.m.mesh(k,false));}}
/** Lamps: `night` 1.2 to 2 is bright enough. All of them share one program, whatever their colour. */
export const glow=(color:string,night=1.6)=>{const m=shining(color,6,.3);m.emissiveIntensity=night/6;m.color.lerp(new T.Color(color),.8);return m;};
/** Clear glass one can look through. */
export const windowGlass=(color='#a9c4c8',opacity=.2)=>polish(new T.MeshStandardMaterial({color,transparent:true,opacity,roughness:.05,metalness:.1,envMapIntensity:1.2,depthWrite:false}));
/** Water whose ripples drift slowly; each point may have its own colour. `tick` moves it. */
export function pond(m:Mason,color='#ffffff',o:{hue?:(x:number,z:number)=>T.Color;clear?:number;size?:number;rough?:number}={}){const wave=ripples(),s=o.size??.3;wave.repeat.set(s,s);const k=o.clear??0,geo=m.mesh(new T.Material()).geometry;if(o.hue){const p=geo.attributes.position,C:number[]=[];for(let i=0;i<p.count;i++){const c=o.hue(p.getX(i),p.getZ(i));C.push(c.r,c.g,c.b);}geo.setAttribute('color',new T.Float32BufferAttribute(C,3));}
 const mesh=new T.Mesh(geo,polish(new T.MeshStandardMaterial({color,vertexColors:!!o.hue,roughness:.07,metalness:.04,normalMap:wave,normalScale:new T.Vector2(o.rough??.32,o.rough??.32),envMapIntensity:1.1,transparent:k>0,opacity:1-k,depthWrite:!k})));mesh.receiveShadow=true;if(k)mesh.renderOrder=2;return {mesh,tick:(t:number)=>void wave.offset.set(t*.011,t*.017)};}
/** Coconut palms. */
export const palmsAt=(g:T.Group,l:T.Matrix4[])=>{for(const p of palmMeshes())many(g,p.geometry,p.material as T.Material,l);};
