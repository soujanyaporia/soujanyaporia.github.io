import * as T from 'three';
import {CLOCK,DAY} from './alive';
import {buildingsNear,inside} from './fill';
import {nearestStreet,regionAt,rnd,shore,spots,WALK,type Region} from './plan';
import type {Open} from './world';

/**
 * Real blades of grass round the child. Two layers: tufts of long, thin blades that bend in the wind out to about thirty metres, with
 * a few flowers and dry stalks; and close to the camera a short, dense sward of single blades laid in square metres that follow the slope,
 * so the ground is never a flat carpet underfoot. Both shrink smoothly to nothing at their edge, so nothing pops in.
 * No grass on paving: not on pavements, in buildings, or in the paved forecourt between a town building and its street.
 */
const INK:Partial<Record<Region,[low:string,high:string,much:number,flowers:number]>>={bay:['#2c4a18','#7fae48',1,.05],homes:['#2f4e18','#86b44a',1,.06],london:['#2a4517','#75a344',1,.05],paris:['#35501c','#8fb452',.9,.09],farm:['#46591c','#a9b957',1.1,.12],country:['#33521a','#93bd4c',1.2,.16],jungle:['#1f3c14','#5f9a3a',1.25,.05],bali:['#24451a','#74ad42',1.15,.1],nusa:['#4b5a24','#a7b262',.8,.05],hawaii:['#28481a','#7cb547',1.1,.12],dino:['#3a4d1a','#96a94a',.9,.04],newyork:['#38501f','#86a552',.55,.02],harbour:['#3f4d28','#8a9a60',.35,.02],alps:['#56684a','#cfdccb',.35,0]};
/** Buildings of the town stand behind a paved forecourt. */
const PAVED=new Set(['tower','flats','shops','terrace','paris','brownstone','warehouse','adobe']);
const CELL=6,PER=62,SOD=36;
/** Is grass allowed here? */
function bare(x:number,z:number,near:{at:[number,number];r:number}[]){if(nearestStreet(x,z).d<WALK+.18||shore(x,z)<10||near.some(p=>Math.hypot(p.at[0]-x,p.at[1]-z)<p.r*.88))return true;
 for(const h of buildingsNear(x,z)){if(inside(h,x,z,.12))return true;if(PAVED.has(h.kind)){const c=Math.cos(h.turn),s=Math.sin(h.turn),dx=x-h.x,dz=z-h.z,u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)<h.w/2+.6&&v>0&&v<h.d/2+8)return true;}}return false;}
/** Grass material: sways, and shrinks to nothing between `from` and `to` metres from the camera. */
function sward(from:number,to:number,key:string){const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide,envMapIntensity:.5});mat.onBeforeCompile=s=>{s.uniforms.uClock=CLOCK;s.uniforms.uDay=DAY;s.vertexShader='uniform float uClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{vec3 at=instanceMatrix[3].xyz;float far=distance(at.xz,cameraPosition.xz);transformed*=1.-smoothstep(${from.toFixed(1)},${to.toFixed(1)},far);float gust=sin(uClock*1.5+at.x*.31+at.z*.23)+.5*sin(uClock*3.7+at.x*1.1);transformed.x+=gust*.09*position.y*position.y*3.;transformed.z+=gust*.05*position.y*position.y*3.;}`);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');};mat.customProgramCacheKey=()=>key;return mat;}
const geo=(P:number[],N:number[],C:number[],I:number[])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g;};
export class Lawn{
 private mesh:T.InstancedMesh;private bloom:T.InstancedMesh;private sod:T.InstancedMesh;private n:number;private slots=new Map<string,number>();private free:number[]=[];private todo:number[][]=[];private key='';private zero=new T.Matrix4().makeScale(0,0,0);
 constructor(private w:Open){this.n=w.low?3:5;const cells=(this.n*2+1)**2,R=this.n*CELL,mat=sward(R*.55,R*.98,`lawn${this.n}`);
  // One tuft: eleven thin blades that lean and curve, dark at the root. Their light is that of the ground, so that the lawn stays one surface.
  const r=rnd(6),P:number[]=[],N:number[]=[],C:number[]=[],I:number[]=[];for(let b=0;b<11;b++){const a=r()*6.283,x=(r()-.5)*.26,z=(r()-.5)*.26,h=.12+r()*.3,lean=.04+r()*.2,W=.006+r()*.0045,cs=Math.cos(a),sn=Math.sin(a),k=P.length/3;for(let i=0;i<=2;i++){const t=i/2,w=W*(1-t**1.4),d=lean*t*t;for(const e of i===2?[0]:[-1,1]){P.push(x+cs*d-sn*w*e,h*t*(1-.15*t),z+sn*d+cs*w*e);N.push(cs*.2*t,1,sn*.2*t);const c=.48+.5*t+r()*.08;C.push(c,c,c);}}I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4);}
  this.mesh=new T.InstancedMesh(geo(P,N,C,I),mat,cells*PER);
  const f:number[]=[],fn:number[]=[],fc:number[]=[],fi:number[]=[];for(let p=0;p<6;p++){const a=p*1.047,k=f.length/3;f.push(0,.34,0,Math.cos(a-.35)*.045,.355,Math.sin(a-.35)*.045,Math.cos(a)*.062,.35,Math.sin(a)*.062,Math.cos(a+.35)*.045,.355,Math.sin(a+.35)*.045);for(let i=0;i<4;i++){fn.push(0,1,0);fc.push(...(i?[1,1,1]:[1,.75,.2]));}fi.push(k,k+1,k+2,k,k+2,k+3);}{const k=f.length/3;f.push(-.004,0,0,.004,0,0,.003,.34,0,-.003,.34,0);for(let i=0;i<4;i++){fn.push(0,1,0);fc.push(.2,.42,.12);}fi.push(k,k+1,k+2,k,k+2,k+3);}
  this.bloom=new T.InstancedMesh(geo(f,fn,fc,fi),mat,cells*6);
  // The sward: a square metre of short single blades, used only in the cells round the camera.
  const q=rnd(9),sp:number[]=[],sn:number[]=[],sc:number[]=[],si:number[]=[];for(let b=0;b<96;b++){const x=q()-.5,z=q()-.5,a=q()*6.283,h=.05+q()*.1,w=.005+q()*.005,lean=.02+q()*.05,cs=Math.cos(a),s=Math.sin(a),k=sp.length/3,c=.72+q()*.12;sp.push(x-s*w,0,z+cs*w,x+s*w,0,z-cs*w,x+cs*lean,h,z+s*lean);sn.push(0,1,0,0,1,0,cs*.2,1,s*.2);sc.push(c,c,c,c,c,c,.95,.95,.95);si.push(k,k+1,k+2);}
  const near=Math.min(2,this.n)*CELL;this.sod=new T.InstancedMesh(geo(sp,sn,sc,si),sward(near*.5,near*.95,`sod${near}`),(Math.min(2,this.n)*2+1)**2*SOD);
  for(const o of [this.mesh,this.bloom,this.sod]){o.frustumCulled=false;o.receiveShadow=true;o.castShadow=false;for(let i=0;i<o.count;i++){o.setMatrixAt(i,this.zero);o.setColorAt(i,new T.Color('#fff'));}o.instanceMatrix.setUsage(T.DynamicDrawUsage);w.scene.add(o);}for(let i=0;i<cells;i++)this.free.push(i);}
 private sow(i:number,j:number,slot:number){const r=rnd(i*911+j*373+7),{mesh,bloom,w}=this,m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3(),a=new T.Color(),b=new T.Color(),near=spots().filter(p=>Math.hypot(p.at[0]-i*CELL,p.at[1]-j*CELL)<p.r+CELL*2);let f=0;const region=regionAt(i*CELL+CELL/2,j*CELL+CELL/2),ink=INK[region],dead=!ink||shore(i*CELL,j*CELL)<9;const patch=.55+.6*Math.sin(i*.9+j*.4)*Math.cos(j*.7-i*.3);
  for(let k=0;k<PER;k++){const x=(i+r())*CELL,z=(j+r())*CELL,id=slot*PER+k,no=dead||r()>ink![2]*Math.max(.35,patch+.35)||bare(x,z,near);if(no){mesh.setMatrixAt(id,this.zero);continue;}const y=w.ground(x,z)-.015,h=.62+r()*.75;mesh.setMatrixAt(id,m.compose(v.set(x,y,z),q.setFromEuler(e.set((r()-.5)*.25,r()*6.28,(r()-.5)*.25)),s.set(1.25+r()*.6,h,1.25+r()*.6)));mesh.setColorAt(id,a.set(ink![0]).lerp(b.set(ink![1]),.3+r()*.5).offsetHSL((r()-.5)*.025,0,(r()-.5)*.06));
   if(f<6&&r()<ink![3]*.35){const c=slot*6+f++;bloom.setMatrixAt(c,m.compose(v.set(x,y,z),q,s.setScalar(.8+r()*.6)));bloom.setColorAt(c,a.set(['#ffffff','#ffe36a','#f7b7d2','#c9b6ff'][Math.floor(r()*4)]));}}
  for(;f<6;f++)bloom.setMatrixAt(slot*6+f,this.zero);}
 /** The sward of one cell, in square metres; a square is kept only where all four corners may have grass, and it is sheared to the slope. */
 private turf(i:number,j:number,slot:number){const {sod,w}=this,r=rnd(i*577+j*919+3),region=regionAt(i*CELL+CELL/2,j*CELL+CELL/2),ink=INK[region],near=spots().filter(p=>Math.hypot(p.at[0]-i*CELL,p.at[1]-j*CELL)<p.r+CELL*2),m=new T.Matrix4(),tilt=new T.Matrix4(),q=new T.Quaternion(),a=new T.Color(),b=new T.Color(),UP=new T.Vector3(0,1,0),dead=!ink||ink[2]<.5||shore(i*CELL,j*CELL)<9;
  for(let k=0;k<SOD;k++){const id=slot*SOD+k,x=i*CELL+(k%6)+.5,z=j*CELL+Math.floor(k/6)+.5;if(dead||[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].some(([p,o])=>bare(x+p,z+o,near))){sod.setMatrixAt(id,this.zero);continue;}
   const y=w.ground(x,z),gx=w.ground(x+.5,z)-w.ground(x-.5,z),gz=w.ground(x,z+.5)-w.ground(x,z-.5),h=.8+r()*.5;m.compose(new T.Vector3(),q.setFromAxisAngle(UP,Math.floor(r()*4)*Math.PI/2),new T.Vector3(1,h,1));tilt.set(1,0,0,x,gx,1,gz,y-.01,0,0,1,z,0,0,0,1);sod.setMatrixAt(id,tilt.multiply(m));sod.setColorAt(id,a.set(ink[0]).lerp(b.set(ink[1]),.3+r()*.4).offsetHSL((r()-.5)*.02,0,(r()-.5)*.05));}}
 step(){const {w,n,slots,free,todo}=this,ci=Math.floor(w.eye.position.x/CELL),cj=Math.floor(w.eye.position.z/CELL),key=`${ci},${cj}`,m=Math.min(2,n),side=m*2+1;if(key!==this.key){this.key=key;for(const [k,slot] of slots){const [i,j]=k.split(',').map(Number);if(Math.abs(i-ci)>n||Math.abs(j-cj)>n){slots.delete(k);free.push(slot);}}todo.length=0;for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++)if(!slots.has(`${i},${j}`))todo.push([i,j]);
   // The sward has a fixed place for each cell of the ring round the camera, so a cell keeps its place as long as it stays in the ring.
   for(let i=ci-m;i<=ci+m;i++)for(let j=cj-m;j<=cj+m;j++){const at=((i%side+side)%side)*side+((j%side+side)%side),was=this.sods[at];if(was!==`${i},${j}`){this.sods[at]=`${i},${j}`;todo.push([i,j,at]);}}
   todo.sort((a,b)=>Math.hypot(b[0]-ci,b[1]-cj)-Math.hypot(a[0]-ci,a[1]-cj));}
  if(!todo.length)return;const till=performance.now()+(todo.length>90?5:.9);let did=false,sod=false;while(todo.length&&performance.now()<till){const job=todo.pop()!,[i,j]=job;if(job.length===3){this.turf(i,j,job[2]);this.sod.instanceMatrix.addUpdateRange(job[2]*SOD*16,SOD*16);this.sod.instanceColor!.addUpdateRange(job[2]*SOD*3,SOD*3);sod=true;continue;}
   const slot=free.pop();if(slot===undefined)break;slots.set(`${i},${j}`,slot);this.sow(i,j,slot);did=true;const o=this.mesh.instanceMatrix,c=this.mesh.instanceColor!,q=this.bloom.instanceMatrix,d=this.bloom.instanceColor!;o.addUpdateRange(slot*PER*16,PER*16);c.addUpdateRange(slot*PER*3,PER*3);q.addUpdateRange(slot*96,96);d.addUpdateRange(slot*18,18);}
  if(did)for(const o of [this.mesh,this.bloom]){o.instanceMatrix.needsUpdate=true;o.instanceColor!.needsUpdate=true;}if(sod){this.sod.instanceMatrix.needsUpdate=true;this.sod.instanceColor!.needsUpdate=true;}}
 private sods:string[]=[];
 set visible(on:boolean){this.mesh.visible=this.bloom.visible=this.sod.visible=on;}
}
