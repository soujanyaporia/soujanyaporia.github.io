import * as T from 'three';

/** Digital clay: soft shapes melted together, then skinned as one smooth surface. */
type V=[number,number,number];
type Field=(x:number,y:number,z:number)=>number;
interface Part {f:Field;k:number;c:T.Color;op:'add'|'cut'|'dye'}
/** Shapes sculpted beforehand by scripts/bake-clay.mjs, so nobody waits for them. */
export const baked=new Map<string,T.BufferGeometry>();
/** The script listens here while it sculpts. */
export const studio:{keep:((name:string,g:T.BufferGeometry)=>void)|null}={keep:null};
/** Fetch a zipped file and open it. */
export async function unzip(url:string):Promise<ArrayBuffer>{const r=await fetch(url);if(!r.ok)throw new Error(`${url}: ${r.status}`);const raw=new Uint8Array(await r.arrayBuffer());
 // Some servers open the file on the way.
 if(raw[0]!==0x1f||raw[1]!==0x8b)return raw.buffer as ArrayBuffer;
 if(typeof DecompressionStream!=='undefined')return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const {gunzipSync}=await import('three/examples/jsm/libs/fflate.module.js'),o=gunzipSync(raw);return o.buffer.slice(o.byteOffset,o.byteOffset+o.byteLength) as ArrayBuffer;}
/** One file: a list of shapes, then their corners, directions, colours and faces, in small whole numbers. */
export async function fetchClay(url:string){const buf=await unzip(url),n=new DataView(buf).getUint32(0,true),list=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))) as {name:string;v:number;i:number;lo:number[];size:number[]}[];let at=4+n;const take=<A,>(make:new(b:ArrayBuffer,o:number,l:number)=>A,l:number,bytes:number)=>{at=Math.ceil(at/4)*4;const a=new make(buf,at,l);at+=l*bytes;return a;};
 for(const s of list){const p=take(Uint16Array,s.v*3,2),no=take(Int8Array,s.v*3,1),c=take(Uint8Array,s.v*3,1),ix=s.v>65535?take(Uint32Array,s.i,4):take(Uint16Array,s.i,2),pos=new Float32Array(s.v*3),col=new Float32Array(s.v*3);for(let i=0;i<pos.length;i++){pos[i]=s.lo[i%3]+p[i]/65535*s.size[i%3];col[i]=(c[i]/255)**2;}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(no,3,true));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(ix,1));baked.set(s.name,g);}}
export class Clay{
 private parts:Part[]=[];
 private push(f:Field,color:string,k:number,op:Part['op']='add'){this.parts.push({f,k,c:new T.Color(color),op});return this;}
 /** An egg. `pair` makes a left and a right one. `lean` tips it forward. */
 egg(c:V,r:V,color:string,k=.12,o:{pair?:boolean;lean?:number;op?:Part['op']}={}){const s=Math.sin(o.lean??0),q=Math.cos(o.lean??0);return this.push((x,y,z)=>{const a=(o.pair?Math.abs(x):x)-c[0],b=y-c[1],d=z-c[2],e=b*q+d*s,f=d*q-b*s,l=Math.hypot(a/r[0],e/r[1],f/r[2]),m=Math.hypot(a/r[0]**2,e/r[1]**2,f/r[2]**2);return m<1e-6?-Math.min(...r):l*(l-1)/m;},color,k,o.op);}
 /** A limb that can get thinner. */
 limb(a:V,b:V,r1:number,r2:number,color:string,k=.1,o:{pair?:boolean;op?:Part['op']}={}){const d:V=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=d[0]**2+d[1]**2+d[2]**2;return this.push((x,y,z)=>{const p=(o.pair?Math.abs(x):x)-a[0],q=y-a[1],s=z-a[2],t=Math.min(1,Math.max(0,(p*d[0]+q*d[1]+s*d[2])/n));return Math.hypot(p-d[0]*t,q-d[1]*t,s-d[2]*t)-(r1+(r2-r1)*t);},color,k,o.op);}
 box(c:V,h:V,round:number,color:string,k=.1,o:{pair?:boolean;op?:Part['op']}={}){return this.push((x,y,z)=>{const a=Math.abs((o.pair?Math.abs(x):x)-c[0])-h[0]+round,b=Math.abs(y-c[1])-h[1]+round,d=Math.abs(z-c[2])-h[2]+round;return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(0,Math.max(a,b,d))-round;},color,k,o.op);}
 own(f:Field,color:string,k=.1,op:Part['op']='add'){return this.push(f,color,k,op);}
 private at(x:number,y:number,z:number,out?:T.Color){let d=1e3;for(const p of this.parts){if(!out&&p.op==='dye')continue;const e=p.f(x,y,z);if(p.op==='dye'){if(out)out.lerp(p.c,Math.min(1,Math.max(0,.5-e/p.k)));continue;}if(p.op==='cut'){const h=Math.max(p.k-Math.abs(d+e),0)/p.k;d=Math.max(d,-e)+h*h*p.k*.25;if(out&&-e>d-.01)out.lerp(p.c,Math.min(1,Math.max(0,.5-(d+e)/p.k)));continue;}
  const m=Math.min(1,Math.max(0,.5+.5*(d-e)/p.k));if(out)out.lerp(p.c,m);const h=Math.max(p.k-Math.abs(d-e),0)/p.k;d=Math.min(d,e)-h*h*p.k*.25;}return d;}
 /** Turn the clay into a surface inside the given space. */
 bake(name:string,lo:V,hi:V,cell:number){const ready=baked.get(name);if(ready)return ready;const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/cell)+1),[X,Y]=n,Z=n[2],D=new Float32Array(X*Y*Z);
  // Most of the space is empty or deep inside: look once at the middle of each block, and only work through blocks near the surface.
  const B=5,soft=Math.max(...this.parts.map(p=>p.k)),reach=(B*.5*Math.sqrt(3)+1)*cell*1.7+soft*.3;
  for(let k0=0;k0<Z;k0+=B)for(let j0=0;j0<Y;j0+=B)for(let a0=0;a0<X;a0+=B){const mid=this.at(lo[0]+(a0+B/2)*cell,lo[1]+(j0+B/2)*cell,lo[2]+(k0+B/2)*cell),far=Math.abs(mid)>reach;for(let k=k0;k<Math.min(Z,k0+B);k++)for(let j=j0;j<Math.min(Y,j0+B);j++)for(let a=a0;a<Math.min(X,a0+B);a++)D[a+X*(j+Y*k)]=far?mid:this.at(lo[0]+a*cell,lo[1]+j*cell,lo[2]+k*cell);}
  const id=new Int32Array(X*Y*Z).fill(-1),pos:number[]=[],idx:number[]=[],off=[0,1,X,X+1,X*Y,X*Y+1,X*Y+X,X*Y+X+1];
  const edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let a=0;a<X-1;a++){const i=a+X*(j+Y*k);let s=0,sx=0,sy=0,sz=0;for(const [p,q] of edges){const u=D[i+off[p]],v=D[i+off[q]];if((u<0)===(v<0))continue;const t=u/(u-v),c=(m:number)=>[m&1,m>>1&1,m>>2&1],A=c(p),B=c(q);sx+=A[0]+(B[0]-A[0])*t;sy+=A[1]+(B[1]-A[1])*t;sz+=A[2]+(B[2]-A[2])*t;s++;}
   if(!s)continue;id[i]=pos.length/3;pos.push(lo[0]+(a+sx/s)*cell,lo[1]+(j+sy/s)*cell,lo[2]+(k+sz/s)*cell);}
  const quad=(a:number,b:number,c:number,d:number,flip:boolean)=>{if(a<0||b<0||c<0||d<0)return;if(flip)idx.push(a,c,b,a,d,c);else idx.push(a,b,c,a,c,d);};
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let a=1;a<X-1;a++){const i=a+X*(j+Y*k),s=D[i]<0;if(s!==D[i+1]<0)quad(id[i-X-X*Y],id[i-X*Y],id[i],id[i-X],!s);if(s!==D[i+X]<0)quad(id[i-1-X*Y],id[i-1],id[i],id[i-X*Y],!s);if(s!==D[i+X*Y]<0)quad(id[i-1-X],id[i-X],id[i],id[i-1],!s);}
  const N=new Float32Array(pos.length),C=new Float32Array(pos.length),col=new T.Color(),e=cell*.6;for(let i=0;i<pos.length;i+=3){const [x,y,z]=[pos[i],pos[i+1],pos[i+2]],a=this.at(x+e,y,z)-this.at(x-e,y,z),b=this.at(x,y+e,z)-this.at(x,y-e,z),c=this.at(x,y,z+e)-this.at(x,y,z-e),l=Math.hypot(a,b,c)||1;N[i]=a/l;N[i+1]=b/l;N[i+2]=c/l;col.set(0,0,0);this.at(x,y,z,col);C[i]=col.r;C[i+1]=col.g;C[i+2]=col.b;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(idx);studio.keep?.(name,g);return g;}
}
