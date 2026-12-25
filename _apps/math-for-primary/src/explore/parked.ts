import * as T from 'three';
import {city,rnd,ROAD,spots,streetsNear,WALK,type P2,type Region,type Street} from './plan';
import {plazas,shops} from './daily';
import {dropPosts,setPosts} from './posts';
import {waiting,lines} from './lines';
import type {Open} from './world';

/** Cars that are parked. Each stands in a painted bay beside the road, always the same car in the same bay. */
export interface Bay {x:number;z:number;dir:number;car:boolean;kind:number;ink:number}
const WHERE:Partial<Record<Region,number>>={bay:.42,homes:.55,newyork:.6,london:.62,paris:.62,dubai:.3,harbour:.35,hawaii:.35,country:.12,bali:.14};
const made=new Map<number,Bay[]>();export const OUT=ROAD+1.26;
let stops:P2[]|null=null;
export function bays(i:number):Bay[]{const had=made.get(i);if(had)return had;const C=city(),s:Street=C.streets[i],much=WHERE[s.region],out:Bay[]=[];made.set(i,out);if(!much||s.bridge||s.long<44)return out;stops??=[...lines().flatMap(l=>l.kind==='bus'||l.kind==='tram'?l.stops.map(q=>waiting(q)):[]),...shops().filter(q=>q.w>0).map(q=>q.door),...spots().map(q=>q.door),...plazas().map(q=>q.at)];const r=rnd(i*7+3),[ax,az]=C.nodes[s.a],[bx,bz]=C.nodes[s.b],dx=(bx-ax)/s.long,dz=(bz-az)/s.long;
 for(const side of [1,-1]){if(r()<.3)continue;for(let q=WALK+15;q<s.long-WALK-15;q+=6.1){const x=ax+dx*q+dz*side*OUT,z=az+dz*q-dx*side*OUT,row=r()<.86;if(!row||stops.some(p=>Math.hypot(p[0]-x,p[1]-z)<11))continue;out.push({x,z,dir:Math.atan2(dx*side,dz*side)+(r()-.5)*.03,car:r()<much,kind:Math.floor(r()*1000),ink:Math.floor(r()*1000)});}}return out;}
const KINDS=['saloon','hatchback','crossover','estate','minivan','hothatch','citycar','jeep','tour','pickup','taxi','saloon','hatchback'],INK=['#c8ccd0','#1b1d20','#8b1a1a','#22436f','#e9e7e0','#5c6166','#2d4a3a','#b59a6a','#3f4247','#dfe3e6'];
export class Parked{
 private mesh=new Map<string,T.InstancedMesh>();private key='';private asked=false;
 constructor(private w:Open){}
 step(){const {w}=this,zoo=w.zoo;if(!zoo)return;if(!this.asked){this.asked=true;void zoo.need([...new Set(KINDS)]).then(()=>{this.key='';});}const key=`${Math.round(w.x/18)},${Math.round(w.z/18)}`;if(key===this.key)return;const have=[...new Set(KINDS)].filter(k=>zoo.has(k));if(!have.length)return;this.key=key;const R=w.low?80:150,ids=new Set<number>();for(let a=-R;a<=R;a+=70)for(let b=-R;b<=R;b+=70)for(const i of streetsNear(w.x+a,w.z+b))ids.add(i);const all=[...ids].flatMap(bays).filter(b=>b.car).map(b=>({b,d:Math.hypot(b.x-w.x,b.z-w.z)})).filter(q=>q.d<R).sort((p,q)=>p.d-q.d).slice(0,w.low?14:44),n=new Map<string,number>(),m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),one=new T.Vector3(1,1,1),c=new T.Color();w.wheels?.hold([]);const still:[number,number,number,{x:number;r:number;z:number[]}][]=[];
  for(const {b} of all){const k=KINDS[b.kind%KINDS.length],id=zoo.has(k)?k:have[0];let o=this.mesh.get(id);if(!o){const t=zoo.traffic(id);if(!t)continue;o=new T.InstancedMesh(t.geo,t.mat,w.low?14:44);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.userData.hub=t.wheels;w.scene.add(o);this.mesh.set(id,o);}const i=n.get(id)??0;n.set(id,i+1);o.setMatrixAt(i,m.compose(v.set(b.x,.13,b.z),q.setFromAxisAngle(T.Object3D.DEFAULT_UP,b.dir),one));o.setColorAt(i,['taxi','blackcab','citycar','crossover','pickup'].includes(id)?c.set('#fff'):c.set(INK[b.ink%INK.length]));still.push([b.x,b.z,b.dir,o.userData.hub]);}
  for(const [id,o] of this.mesh){o.count=n.get(id)??0;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}w.wheels?.hold(still);setPosts('parked',all.flatMap(({b})=>[-1.25,0,1.25].map(k=>[b.x+Math.sin(b.dir)*k,b.z+Math.cos(b.dir)*k,.98] as [number,number,number])));}
 forget(){dropPosts('parked');}
}
