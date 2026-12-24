import * as T from 'three';
import {fuse,matt,mesh,rng} from './kit';
import type {World} from './world';

/** A row of houses facing the road. Fronts are painted pictures; sides are plain walls. */
export function row(w:World,o:{from:number;to:number;n:number;side:number;W:number;D:number;H:(i:number)=>number;fronts:T.Texture[];walls:string[];/** Roofs, awnings and steps, with the house front at z = D/2. */extra?:(g:T.Group,h:number,k:number,i:number)=>void;turn?:number}){
 const fm=o.fronts.map(f=>matt('#ffffff',.78,{map:f})),sm=o.walls.map(c=>matt(c,.86));
 for(let i=0;i<o.n;i++){const k=(i*3+Math.floor(i/3))%o.fronts.length,h=o.H(i),g=new T.Group(),s=sm[k%sm.length];g.add(mesh(new T.BoxGeometry(o.W,h,o.D),[s,s,s,s,fm[k],s],0,h/2,0));o.extra?.(g,h,k,i);w.stand(g,o.from+(i+.5)*(o.to-o.from)/o.n,o.side,-Math.PI/2+(o.turn??0));}
}
/** Mountains all the way round, far behind the hills. `peaks` are [how far round, height, width]. */
export function mountains(w:World,o:{seed:number;base:number;peaks:[number,number,number][];low:string;rock:string;snow:string;snowline:number;from?:number;to?:number}){
 const A=300,R=52,r0=o.from??205,r1=o.to??640,r=rng(o.seed),off=Array.from({length:8},()=>r()*99),pos:number[]=[],col:number[]=[],ix:number[]=[],cl=new T.Color(),low=new T.Color(o.low),rock=new T.Color(o.rock),snow=new T.Color(o.snow);
 const n2=(x:number,y:number)=>Math.sin(x+off[0])*Math.cos(y*1.1+off[1])+.5*Math.sin(x*2.1+y*1.3+off[2])*Math.cos(y*2.3-x*.7+off[3])+.25*Math.sin(x*4.3-y*3.1+off[4]);
 const ridge=(x:number,y:number)=>{let v=0,a=1,f=.011;for(let i=0;i<5;i++){v+=a*(1-Math.abs(n2(x*f+off[i],y*f-off[i+2]))*.8);a*=.47;f*=2.07;}return v/1.9;};
 const high=(x:number,z:number)=>{const d=Math.hypot(x,z),e=Math.min(1,Math.max(0,(d-r0-8)/120)),q=ridge(x,z);let h=e*e*(3-2*e)*o.base*(.25+q*q*.95);for(const [t,H,W] of o.peaks){const a=(80+t*360)/180*Math.PI,px=Math.cos(a)*330,pz=Math.sin(a)*330,k=Math.max(0,1-Math.hypot(x-px,z-pz)/W);h=Math.max(h,H*k**1.25*(.62+.42*q)*e);}return h-7*(1-e);};
 for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){const a=i/A*Math.PI*2,d=r0+(r1-r0)*(j/R)**1.25,x=Math.cos(a)*d,z=Math.sin(a)*d;pos.push(x,high(x,z),z);if(i<A&&j<R){const p=j*(A+1)+i,q=p+A+1;ix.push(p,p+1,q,p+1,q+1,q);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal as T.BufferAttribute;
 for(let i=0;i<pos.length/3;i++){const y=pos[i*3+1],j=n2(pos[i*3]*.06,pos[i*3+2]*.06),steep=1-n.getY(i),k=Math.min(1,Math.max(0,(y-o.snowline*.42+j*7)/16));cl.copy(low).lerp(rock,Math.max(k,Math.min(1,steep*2.1)*Math.min(1,y/18)));const s=Math.min(1,Math.max(0,(y-o.snowline+j*9)/14))*Math.min(1,Math.max(0,(n.getY(i)-.3+Math.max(0,y-o.snowline)*.0035)*5));cl.lerp(snow,s).multiplyScalar(.93+.07*j);col.push(cl.r,cl.g,cl.b);}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));const m=mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),0,0,0,false);w.scene.add(m);return m;}
export const group=(...m:T.Object3D[])=>{const g=new T.Group();if(m.length)g.add(...m);return g;};
export {fuse};
