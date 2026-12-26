import * as T from 'three';
import type {Open} from './world';
import {FURNITURE,faded,kept,sizeOf,soon,type Band} from './furniture';
import {city,nearestStreet,regionAt,ROAD,WALK,type Region} from './plan';
import {bays} from './parked';

/** Street furniture, playgrounds and garden things, all made in code in furniture.ts. `model` is the real model they replaced (the tests still check it); `near` keeps full detail further away. */
export const THINGS:Record<string,{model:string;k?:number;turn?:number;/** Closer than this it is drawn in full. */near?:number}>={bench:{model:'bench'},bin:{model:'bin'},busstop:{model:'shelter',k:.86},pot:{model:'plantpot'},hydrant:{model:'hydrant'},umbrella:{model:'umbrella'},postbox:{model:'postbox'},slide:{model:'slide'},swing:{model:'swing'},seesaw:{model:'seesaw'},bikes:{model:'bikerack'},hotdog:{model:'hotdog'},newsstand:{model:'newsstand'},kiosk:{model:'newsstand'},phonebox:{model:'phonebox'},cafe:{model:'cafe'},fountain:{model:'fountain',k:1.25},easel:{model:'easel'},snowman:{model:'snowman'},sled:{model:'sled'},rock:{model:'boulder',k:.8},surfboard:{model:'surfboard'},deckchair:{model:'lounger'},parasol:{model:'umbrella'},hay:{model:'hay'},scarecrow:{model:'scarecrow'},wheelbarrow:{model:'wheelbarrow'},crates:{model:'crate'},barrel:{model:'barrel'},cone:{model:'cone'},igloo:{model:'igloo'},picnic:{model:'picnic'},totem:{model:'totem'},campfire:{model:'campfire'},forklift:{model:'forklift'},anchor:{model:'anchor'},bollard:{model:'bollard'},tent:{model:'tent'},rugs:{model:'bedouin',k:.55},beehive:{model:'beehive'},sunflowers:{model:'sunflower'},pumpkin:{model:'pumpkin'},mushroom:{model:'mushroom'},boat:{model:'rowboat'},egg:{model:'nest'},icecream:{model:'hotdog'},goldcar:{model:'plantpot'},cactus:{model:'cactus',k:.42},crab:{model:'crab'},tikitorch:{model:'tikitorch'},geyser:{model:'geyser',k:.34},lavarock:{model:'lavarock',k:.8},picnictable:{model:'picnictable'},bananaplant:{model:'bananaplant'},hammock:{model:'hammock'},pineapples:{model:'pineapple',k:1.3},cocopalm:{model:'cocopalm',near:75},scooters:{model:'bikerack'},
 // Whole houses, which keep their full shape further away.
 'house:thatch':{model:'thatch',near:130},'house:stone':{model:'stonecottage',near:130},'house:brick':{model:'brickcottage',near:130},'house:villa':{model:'balivilla',k:.52,near:130},'house:beach':{model:'beachhut',near:110},lamp:{model:'lamp'},lampModern:{model:'lamp'}};
export interface Spot3 {what:string;x:number;y:number;z:number;turn:number;k:number}
/** Lamps of steel and glass where the city is new. */
const MODERN=new Set<Region>(['bay','dubai','newyork','harbour']);
/** The pavement: from just behind the kerb, or behind the parking bays, to its back edge. */
const KERB=ROAD+.35,BAYS=ROAD+2.4,BACK=WALK+.1;
/** Sets one object on its pavement, in place: lamps face the road, the rest keep off the kerb and out of the parking bays, turned along the kerb if only that fits. What fits neither way becomes a bench; what would stand in another street is left out. */
function settle(o:Spot3){const n=nearestStreet(o.x,o.z);if(n.street<0||n.d>WALK+1)return;if(n.d<.5){o.what='';return;}const C=city(),S=C.streets[n.street],[ax,az]=C.nodes[S.a],[bx,bz]=C.nodes[S.b],vx=(bx-ax)/S.long,vz=(bz-az)/S.long,ux=(o.x-n.x)/n.d,uz=(o.z-n.z)/n.d;
 if(o.what==='lamp'){o.turn=Math.atan2(-ux,-uz);if(MODERN.has(regionAt(o.x,o.z)))o.what='lampModern';return;}
 const b=sizeOf(o.what);if(!b)return;const reach=Math.max(-b.all.min.x,b.all.max.x,-b.all.min.z,b.all.max.z)*o.k,inner=bays(n.street).some(q=>(q.x-n.x)*ux+(q.z-n.z)*uz>0&&Math.abs((q.x-o.x)*vx+(q.z-o.z)*vz)<3.2+reach)?BAYS:KERB;
 /* How far it reaches towards the road and away from it, from its middle. */const span=(B:T.Box3,turn:number)=>{const c=Math.cos(turn),s=Math.sin(turn);let a0=1e9,a1=-1e9;for(const X of [B.min.x,B.max.x])for(const Z of [B.min.z,B.max.z]){const a=((X*c+Z*s)*ux+(-X*s+Z*c)*uz)*o.k;a0=Math.min(a0,a);a1=Math.max(a1,a);}return [a0,a1];};
 // Its foot stands on the pavement (a big stall may step back onto the verge where there are no bays); what is higher up may reach out over the kerb, never over the road.
 for(const back of inner===KERB?[BACK,BACK+.6]:[BACK])for(const turn of [o.turn,o.turn+Math.PI/2]){const [f0,f1]=span(b.foot,turn),[a0]=span(b.all,turn),lo=Math.max(inner-f0,ROAD+.05-a0),hi=back-f1;if(lo>hi)continue;const d=Math.min(Math.max(n.d,lo),hi);o.turn=turn;o.x=n.x+ux*d;o.z=n.z+uz*d;
  // Where streets meet at a sharp angle the next street may come close: then it is left out.
  const m=nearestStreet(o.x,o.z);if(m.street!==n.street&&m.d<KERB+Math.max(-b.foot.min.x,b.foot.max.x,-b.foot.min.z,b.foot.max.z)*o.k)o.what='';return;}
 if(o.what!=='bench'){o.what='bench';settle(o);}}
/** All of them near the child, one instanced mesh per piece and kind: full detail close by, the light shape further away, handed over by a dither so that nothing pops. */
export class Things{
 private lots=new Map<string,Spot3[]>();private mesh=new Map<string,T.InstancedMesh[]>();private dirty=true;private at=[1e9,1e9];
 constructor(private w:Open){}
 /** The list is settled in place, so that the solid posts made from it afterwards stand where the objects are. */
 set(key:string,l:Spot3[]){for(const o of l)if(FURNITURE[o.what])settle(o);this.lots.set(key,l);this.dirty=true;}
 drop(key:string){if(this.lots.delete(key))this.dirty=true;}
 /** Where full detail gives way and where the light shape thins away, from the eye. */
 private band(what:string):Band{const low=this.w.low,n=(THINGS[what]?.near??46)*(low?.6:1),f=low?95:170;return [n*.9,n*1.1,f-(low?12:20),f];}
 step(){const {w}=this,e=w.eye.position;if(!this.dirty&&Math.hypot(e.x-this.at[0],e.z-this.at[1])<4)return;this.dirty=false;this.at=[e.x,e.z];
  // Each object joins both sides near a hand-over, with room for the eye to move before the next look.
  const M=12,lists=new Map<string,Spot3[]>(),add=(k:string,o:Spot3)=>{const l=lists.get(k);if(l)l.push(o);else lists.set(k,[o]);};
  for(const l of this.lots.values())for(const o of l){if(!FURNITURE[o.what])continue;const [n0,n1,,f1]=this.band(o.what),d=Math.hypot(o.x-e.x,o.z-e.z);if(d<n1+M)add(`${o.what}|1`,o);if(d>n0-M&&d<f1+M){add(`${o.what}|0`,o);soon(o.what);}}
  const m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3(),up=T.Object3D.DEFAULT_UP;
  for(const [k,l] of lists){let g=this.mesh.get(k);if(!g||g[0].instanceMatrix.count<l.length){for(const o of g??[]){w.scene.remove(o);o.dispose();}const [what,side]=k.split('|'),near=side==='1',b=this.band(what),size=Math.ceil(l.length*1.5)+4;
    g=kept(what,near).map(p=>{const o=new T.InstancedMesh(p.geo,faded(p.mat,!near,b),size);o.frustumCulled=false;o.castShadow=near&&!p.mat.transparent;o.receiveShadow=true;w.scene.add(o);return o;});this.mesh.set(k,g);}
   l.forEach((o,i)=>{m.compose(v.set(o.x,o.y,o.z),q.setFromAxisAngle(up,o.turn+(THINGS[o.what]?.turn??0)),s.setScalar(o.k));for(const x of g!)x.setMatrixAt(i,m);});}
  for(const [k,g] of this.mesh){const n=lists.get(k)?.length??0;for(const x of g){x.count=n;x.instanceMatrix.needsUpdate=true;}}}
}
/** The objects round a place, made at once in full detail: one instanced mesh per piece and kind. Size 1.4 was the usual size of the old drawn ones; real objects keep their true size. */
export function placed(list:[string,number,number,number?,number?][]):T.Group{const g=new T.Group(),by=new Map<string,T.Matrix4[]>();for(const [w,x,z,turn=0,k=1.4] of list){if(!FURNITURE[w])continue;const l=by.get(w)??[];by.set(w,l);l.push(new T.Matrix4().compose(new T.Vector3(x,.05,z),new T.Quaternion().setFromAxisAngle(T.Object3D.DEFAULT_UP,turn+(THINGS[w]?.turn??0)),new T.Vector3().setScalar(Math.max(1,k/1.4))));}
 for(const [w,l] of by)for(const p of kept(w,true)){const o=new T.InstancedMesh(p.geo,p.mat,l.length);l.forEach((m,i)=>o.setMatrixAt(i,m));o.castShadow=!p.mat.transparent;o.receiveShadow=true;o.userData.shared=true;g.add(o);}return g;}
/** Houses that are whole models instead of painted fronts. */
export const HOUSES:Partial<Record<string,string[]>>={cottage:['house:thatch','house:stone','house:brick','house:thatch','house:stone'],bale:['house:villa'],beachhut:['house:beach']};
