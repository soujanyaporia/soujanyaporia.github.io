import * as T from 'three';
import {describe,expect,it} from 'vitest';
import {eagle,growEagle,type Eagle,type Soaring} from './eagle';

const CRUISE:Soaring={dt:1/60,t:0,speed:18,climb:0,turn:0,effort:0,dive:0,land:0};
const meshOf=(e:Eagle)=>{const l:T.SkinnedMesh[]=[];e.group.traverse(q=>{if((q as T.SkinnedMesh).isSkinnedMesh)l.push(q as T.SkinnedMesh);else expect((q as T.Mesh).isMesh??false).toBe(false);});return l;};
const bone=(e:Eagle,name:string)=>{let b:T.Object3D|undefined;e.group.traverse(q=>{if(q.name===name)b=q;});if(!b)throw new Error(name);return b;};
/** Where the end of the longest quill is (the tip of the wing), in the space of the bird. */
const tip=(e:Eagle,s:'L'|'R')=>{e.group.updateMatrixWorld(true);return bone(e,'end7'+s).localToWorld(new T.Vector3((s==='L'?1:-1)*1.13,0,-.57));};
const fly=(e:Eagle,s:Partial<Soaring>,secs:number,each?:()=>void)=>{for(let i=0;i<secs*60;i++){e.step({...CRUISE,...s,t:i/60});each?.();}};

describe('the eagle',()=>{
 const E=eagle(),low=eagle(true);
 it('is one mesh within its budget, in both versions',()=>{for(const [e,a,b] of [[E,70000,140000],[low,15000,38000]] as const){const m=meshOf(e);expect(m.length).toBe(1);const n=m[0].geometry.index!.count/3;expect(n).toBeGreaterThan(a);expect(n).toBeLessThan(b);expect(m[0].castShadow&&m[0].receiveShadow).toBe(true);
  const p=m[0].geometry.getAttribute('position'),c=m[0].geometry.getAttribute('normal'),w=m[0].geometry.getAttribute('skinWeight');for(let i=0;i<p.count;i+=7){expect(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i))).toBe(true);expect(Math.hypot(c.getX(i),c.getY(i),c.getZ(i))).toBeCloseTo(1,3);expect(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)).toBeCloseTo(1,3);}}});
 it('can be built in slices',()=>{let n=0;const g=growEagle(true);while(!g.next().done)n++;expect(n).toBeGreaterThan(12);});
 it('spans about nine and a half metres in a glide, the same on both sides',()=>{const e=eagle(true);let l=0,r=0;fly(e,{},8,()=>{l+=tip(e,'L').x;r-=tip(e,'R').x;});l/=480;r/=480;expect(l+r).toBeGreaterThan(8.6);expect(l+r).toBeLessThan(10);expect(Math.abs(l-r)).toBeLessThan(.12);});
 it('beats its wings deeply when it works hard, and holds them still in a glide',()=>{const range=(effort:number)=>{const e=eagle(true);fly(e,{effort},2);let a=9,b=-9;fly(e,{effort},4,()=>{const y=tip(e,'L').y;a=Math.min(a,y);b=Math.max(b,y);});return b-a;};expect(range(1)).toBeGreaterThan(3.5);expect(range(0)).toBeLessThan(1);});
 it('tells of every downstroke once',()=>{const count=(effort:number,secs:number)=>{const e=eagle(true);let n=0;fly(e,{effort},secs,()=>{if(e.beat())n++;expect(e.beat()).toBe(false);});return n;};const n=count(1,20);expect(n).toBeGreaterThan(19);expect(n).toBeLessThan(30);const half=count(.4,40);expect(half).toBeGreaterThan(6);expect(half).toBeLessThan(38);expect(count(0,20)).toBe(0);});
 it('never jumps, whatever is asked of it',()=>{const e=eagle(true),mesh=meshOf(e)[0],B=mesh.skeleton.bones,old=B.map(b=>b.quaternion.clone()),at=B.map(b=>b.position.clone());let worst=0,who='',far=0,seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let s:Soaring={...CRUISE};
  for(let i=0;i<3600;i++){if(i%25===0)s={dt:1/60,t:0,speed:rnd()*60,climb:rnd()*2-1,turn:rnd()*2-1,effort:rnd(),dive:rnd()<.4?Math.round(rnd()):0,land:rnd()<.3?1:0};e.step({...s,t:i/60});if(i<2){B.forEach((b,k)=>{old[k].copy(b.quaternion);at[k].copy(b.position);});continue;}B.forEach((b,k)=>{if(/^lid/.test(b.name))return;const a=old[k].angleTo(b.quaternion);if(!(a<=worst)){worst=a;who=b.name;}far=Math.max(far,at[k].distanceTo(b.position));old[k].copy(b.quaternion);at[k].copy(b.position);});}
  expect(Number.isFinite(worst),who).toBe(true);expect(worst,who).toBeLessThan(.3);expect(far).toBeLessThan(.05);});
 it('bears odd numbers and long pauses',()=>{const e=eagle(true);e.step({dt:NaN,t:0,speed:NaN,climb:9,turn:-7,effort:NaN,dive:2,land:-1});e.step({...CRUISE,dt:5});e.step({...CRUISE,dt:0});for(const b of meshOf(e)[0].skeleton.bones)expect(Number.isFinite(b.quaternion.x+b.quaternion.w+b.position.y)).toBe(true);});
 it('keeps the rider on its back',()=>{const e=eagle(true);let a=9,b=-9;const v=new T.Vector3();for(const s of [{effort:1},{dive:1,speed:55},{land:1,speed:4},{turn:1}])fly(e,s,4,()=>{e.group.updateMatrixWorld(true);e.seat.getWorldPosition(v);a=Math.min(a,v.y);b=Math.max(b,v.y);expect(Math.abs(v.x)).toBeLessThan(.08);expect(v.z).toBeGreaterThan(.2);expect(v.z).toBeLessThan(.7);});expect(a).toBeGreaterThan(.2);expect(b).toBeLessThan(.85);for(const h of e.hands)expect(h.length()).toBeLessThan(.6);});
 it('holds its head level when it is tilted',()=>{const e=eagle(true);e.group.rotation.z=-.6;fly(e,{turn:1},3);e.group.updateMatrixWorld(true);const x=new T.Vector3(1,0,0).transformDirection(bone(e,'head').matrixWorld);expect(Math.abs(Math.asin(x.y))).toBeLessThan(.35);});
 it('cleans up after itself',()=>{let n=0;const g=new T.Group();g.add(low.group);const m=meshOf(low)[0];m.geometry.addEventListener('dispose',()=>n++);(m.material as T.Material).addEventListener('dispose',()=>n++);low.dispose();expect(n).toBe(2);expect(low.group.parent).toBe(null);});
});
