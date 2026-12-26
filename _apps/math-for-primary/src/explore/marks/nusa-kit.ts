import * as T from 'three';
import {DAY} from '../alive';
import {Mason,type V3} from '../mason';
import {barkOf,bush,foliage,grow} from '../trees';
import {fernClump,petalsOf} from '../blooms';
import {palmMeshes} from '../palms';
import {many} from './turned';
import {broadLeaves} from './wilds-kit';
import {TAU,blend,ink,mix,noise,ss,type Rock,type Tint} from './fire-kit';

/** Parts shared by the last places of Nusa Penida and Hawaii: a mason that paints as it builds, ground pressed into a circle, sand,
 *  grass and turf as colours for the one kind of rock (`firerock`), plants. Few kinds of material. Metres; the front looks to +z. */
export class Ink extends Mason{
 private C:number[]=[];private now=new T.Color('#ffffff');
 private fill(){while(this.C.length<this.size*3)this.C.push(this.now.r,this.now.g,this.now.b);}
 /** The colour of everything built after this. */
 ink(c:string,k=1){this.fill();this.now=new T.Color(c).multiplyScalar(k);return this;}
 /** Colours the points built since the last call one by one. */
 tint(f:(x:number,y:number,z:number,c:T.Color)=>void){const p=(this as unknown as {p:number[]}).p,c=new T.Color();for(let i=this.C.length/3;i<this.size;i++){c.copy(this.now);f(p[i*3],p[i*3+1],p[i*3+2],c);this.C.push(c.r,c.g,c.b);}return this;}
 /** Any finished shape, set in place by `m`; it keeps its own colours if it has any. */
 put(g:T.BufferGeometry,m:T.Matrix4){this.fill();const K=g.attributes.color;if(K)for(let i=0;i<K.count;i++)this.C.push(K.getX(i),K.getY(i),K.getZ(i));const me=this as unknown as {p:number[];n:number[];u:number[];i:number[]},k=this.size,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.index,v=new T.Vector3(),q=new T.Matrix3().getNormalMatrix(m);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);me.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(q).normalize();me.n.push(v.x,v.y,v.z);me.u.push(U?U.getX(i):0,U?U.getY(i):0);}if(I)for(let i=0;i<I.count;i++)me.i.push(k+I.getX(i));else for(let i=0;i<P.count;i++)me.i.push(k+i);return this;}
 mesh(m:T.Material,shade=true){this.fill();const o=super.mesh(m,shade);o.geometry.setAttribute('color',new T.Float32BufferAttribute(this.C,3));return o;}
}
/** Paint and metal in any colour: the colours lie in the points. */
export const painted=(rough=.55,metal=0,side:T.Side=T.FrontSide)=>new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:rough,metalness:metal,side,envMapIntensity:.95});
/** Ground: a square net pressed into a circle, so that its cells stay even. */
export const net=(rock:Rock,R:number,n:number,h:(x:number,z:number)=>number,tint:(x:number,y:number,z:number,up:number)=>Tint)=>rock.sheet(n,n,(i,j)=>{const u=i/n*2-1,v=j/n*2-1,x=R*v*Math.sqrt(1-u*u/2),z=R*u*Math.sqrt(1-v*v/2);return [x,h(x,z),z];},(_i,_j,p,up)=>tint(p[0],p[1],p[2],up[1]));
/** Turf, sand (dry above `sea`, dark and wet at it, blue-green below) and trodden earth. */
export const turf=(x:number,z:number):Tint=>{const a=noise(x*.45,4,z*.45),b=noise(x*1.9,4,z*1.9);return blend(blend(ink('#3f5a22'),ink('#66803a'),b),ink('#7f8a45'),.55*ss(.5,.85,a));};
export const sandy=(x:number,y:number,z:number,sea:number,deep='#5fae9e'):Tint=>{const b=noise(x*1.7,2,z*1.7),c=blend(ink('#dcc79c'),ink('#f0e2c2'),b);return blend(blend(c,ink('#a88f66'),.75*ss(sea+.16,sea+.02,y)),ink(deep),.8*ss(sea,sea-.8,y));};
export const earth=(x:number,z:number):Tint=>blend(ink('#6f5b45'),ink('#a08b6c'),noise(x*1.5,7,z*1.5));
/** Clear water would shine at night: it darkens with the day. Call it in `tick`. */
export const dusk=(m:T.Mesh)=>(m.material as T.MeshStandardMaterial).color.setScalar(.22+.78*DAY.value);
/** All plants of a place, each kind in one instanced mesh. */
export function plants(g:T.Group,o:{palms?:T.Matrix4[];trees?:T.Matrix4[];tree?:'round'|'tall'|'twist';shrubs?:T.Matrix4[];ferns?:T.Matrix4[];broad?:T.Matrix4[]}){if(o.palms?.length)for(const p of palmMeshes())many(g,p.geometry,p.material as T.Material,o.palms);if(o.trees?.length){const r=grow(o.tree??'round');many(g,r.leaves[1],foliage('leaf'),o.trees);if(r.bark)many(g,r.bark[1],barkOf(),o.trees);}if(o.shrubs?.length)many(g,bush().leaves[1],foliage('bush'),o.shrubs);const p=o.ferns?.length||o.broad?.length?petalsOf():null;if(o.ferns?.length)many(g,fernClump()[2],p!,o.ferns,false);if(o.broad?.length)many(g,broadLeaves(),p!,o.broad,false);}
/** Spots strewn evenly over a circle, always the same ones. */
export const strewn=(n:number,R:number,keep:(x:number,z:number,i:number)=>boolean,seed=1)=>{const l:[number,number,number][]=[];for(let i=0;i<n;i++){const a=i*2.39996+seed,r=R*Math.sqrt((i+.5)/n)*(1-.06*noise(i,seed,3)),x=Math.sin(a)*r,z=Math.cos(a)*r;if(keep(x,z,i))l.push([x,z,i]);}return l;};
/** The inside of a hipped roof of thatch (`hip` leaves its middle open below): four slopes that look down. Same measures as `hip`. */
export function ceiling(m:Mason,x:number,z:number,y:number,hw:number,hd:number,h:number){const a=hd*.56+hw-hd,b=hd*.56,r=hw-hd,Y=y+.09,T1=y+h*.8,P=(u:number,v:number,o:number):V3=>[x+u,o,z+v];m.quad(P(-a,b,Y),P(-r,0,T1),P(r,0,T1),P(a,b,Y));m.quad(P(a,-b,Y),P(r,0,T1),P(-r,0,T1),P(-a,-b,Y));m.quad(P(a,b,Y),P(r,0,T1),P(r,0,T1),P(a,-b,Y));m.quad(P(-a,-b,Y),P(-r,0,T1),P(-r,0,T1),P(-a,b,Y));}
/** A coloured board to read, drawn on a canvas of `w` by `h` points. */
export function picture(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d')!);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.6});}
export {TAU,blend,ink,mix,noise,ss,type V3,type Tint};
