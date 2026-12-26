import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {bush,foliage} from '../trees';
import {dice,fence,many,Mason,meadow,planks,put,tufts} from './country-kit';
import {bar,bench,blooms,fieldGate,lampGlass,lantern,petalled,postLamp,puddles,scatter,sunflower} from './farlands-kit';

/**
 * A field of sunflowers in late summer, taller than a child, every head turned to the morning sun (+z). Rows of plants on bare
 * earth; a farm track with puddles comes in through a gate to a yard; a mown path leads to a timber lookout in the middle, from
 * whose deck the whole field can be seen. A scarecrow keeps watch, a hedge closes the back. Metres.
 */
const RIM=21.4;
export function sunflowers():Moving{const g=new T.Group(),r=dice(83),wood=new Mason(true),deck=new Mason(true),iron=new Mason(),glow=new Mason(),cloth=new Mason(),straw=new Mason();
 // ---- The field: rows across, a plant every 60 cm; none on the path, by the lookout or in the yard.
 const field=(x:number,z:number)=>Math.hypot(x,z)<19.2&&!(Math.abs(x)<5.2&&z>11.2)&&Math.abs(x)>1.15&&Math.hypot(x,z-1)>3.4,tall:T.Matrix4[]=[],short:T.Matrix4[]=[];
 for(let z=-19;z<18;z+=1.0)for(let x=-19;x<19;x+=.78){const px=x+(r()-.5)*.22,pz=z+(r()-.5)*.14;if(!field(px,pz))continue;const k=.86+r()*.22,turn=(r()-.5)*.5;(r()<.5?tall:short).push(put(px,.08,pz,turn,k,k*(.92+r()*.12),k,(r()-.5)*.06,(r()-.5)*.06));}
 // ---- The ground: earth between the rows, grass round the field, ruts of the track and the yard.
 g.add(meadow(RIM+.4,'float f=step(length(p),19.6)*(1.-step(11.2,p.y)*step(abs(p.x),5.4))*step(1.,abs(p.x));float row=smoothstep(.12,.3,abs(fract(p.y+.5)-.5));float lane=smoothstep(14.,15.5,p.y);float ruts=smoothstep(.62,.3,abs(abs(p.x)-.82))*lane;float yard=smoothstep(1.05,.75,length((p-vec2(0.,13.8))/vec2(4.6,2.6)));return max(max(f*(.72+.28*row),ruts),yard);',undefined,32,96));
 g.add(puddles([[.82,18.4,.4,2.4,Math.PI/2],[-.85,16.4,.36,2,Math.PI/2],[1.6,13.2,.62,1.7,.2]]));
 // ---- The lookout: four posts with braces, a deck 2.6 m up with a rail, and stairs that come down to the path.
 const X=0,Z=1,Y=2.6,S=1.8;for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){deck.box(X+a*(S-.1),Y/2+.05,Z+b*(S-.1),.2,Y+.1,.2);deck.box(X+a*(S-.1),Y+.55,Z+b*(S-.1),.12,1.1,.12);}
 for(const e of [-1,1]){bar(deck,[X-S+.1,.5,Z+e*(S-.1)],[X+S-.1,Y-.25,Z+e*(S-.1)],.07,.14);bar(deck,[X+e*(S-.1),.5,Z-S+.1],[X+e*(S-.1),Y-.25,Z+S-.1],.07,.14);deck.box(X,Y-.12,Z+e*(S-.1),S*2,.22,.08);deck.box(X+e*(S-.1),Y-.12,Z,.08,.22,S*2);}
 for(let i=0;i<12;i++)deck.box(X-S+.15+i*.3,Y+.03,Z,.28,.06,S*2+.1);
 for(const e of [-1,1]){const at=(k:number):V3=>[X+e*(S-.1),Y+1.06,Z-S+.1+k*(S*2-.2)];bar(deck,at(0),at(1),.1,.06);const sd=(k:number):V3=>[X-S+.1+k*(S*2-.2),Y+1.06,Z-e*(S-.1)];if(e<0)bar(deck,sd(0),sd(1),.1,.06);else{bar(deck,sd(0),sd(.3),.1,.06);bar(deck,sd(.7),sd(1),.1,.06);}for(let i=1;i<14;i++){const k=i/14;deck.box(...at(k).map((v,j)=>j===1?v-.5:v) as V3,.04,.9,.04);if(e>0&&k>.3&&k<.7)continue;deck.box(...sd(k).map((v,j)=>j===1?v-.5:v) as V3,.04,.9,.04);}}
 {const n=13,z0=Z+S-.1,z1=Z+S+3.6;for(let i=0;i<n;i++){const k=(i+.5)/n;deck.box(X,Y*(1-k)+.02,z0+(z1-z0)*k,1.1,.05,.3);}for(const e of [-.58,.58]){bar(deck,[X+e,Y,z0],[X+e,.08,z1],.06,.26);bar(deck,[X+e*1.05,Y+1.02,z0],[X+e*1.05,1.02,z1],.06,.06);for(let i=0;i<=4;i++){const k=i/4;deck.box(X+e*1.05,Y*(1-k)+.55+.04,z0+(z1-z0)*k,.07,1,.07);}}}
 for(const [a,b] of [[1,1],[-1,1]])lantern(iron,glow,X+a*(S-.1),Y+1.12,Z+b*(S-.1));
 // ---- The scarecrow: a stake and a cross-piece, an old coat, a sack for a head under a straw hat.
 {const x=-8.2,z=6.2;wood.rod([x,0,z],[x,2.25,z],.045,6);wood.rod([x-.75,1.72,z],[x+.75,1.72,z],.035,6);cloth.box(x,1.42,z,.52,.66,.24);cloth.box(x,1.73,z,1.3,.17,.2);cloth.box(x,1.08,z,.5,.08,.25,.1);for(const e of [-1,1])straw.rod([x+e*.65,1.73,z],[x+e*.82,1.66,z+.03],.06,6,.02);cloth.rod([x,1.83,z],[x,1.9,z],.07,8);
  const head=new T.Mesh(new T.SphereGeometry(.17,12,9).scale(1,1.12,.95),new T.MeshStandardMaterial({color:'#b59a6c',roughness:1}));head.position.set(x,2.06,z);head.castShadow=true;g.add(head);straw.rod([x,2.17,z],[x,2.22,z],.42,16,.42,true);straw.rod([x,2.22,z],[x,2.4,z],.17,12,.13,true);}
 // ---- The front: a fence along the headland, the gate swung back, a bench and a lamp in the yard; a hedge round the back.
 const arc=(a0:number,a1:number,n:number)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [Math.sin(a)*RIM,Math.cos(a)*RIM] as [number,number];}),gap=Math.asin(1.95/RIM);
 fence(wood,arc(gap,1.75,12),{high:1.15,step:2.3});fence(wood,arc(-gap,-1.75,12),{high:1.15,step:2.3});fieldGate(wood,iron,-1.81,Math.sqrt(RIM*RIM-1.95**2),0,2.75,3.6);
 const hedge:T.Matrix4[]=[];for(let a=1.82;a<Math.PI*2-1.82;a+=.062){const q=RIM-.1+(r()-.5)*.5,k=1.1+r()*.35;hedge.push(put(Math.sin(a)*q,-.05,Math.cos(a)*q,r()*6,k,1.4+r()*.5,k));}
 bench(wood,iron,4,13.4,-.35);postLamp(wood,iron,glow,-3.6,13.2,Math.PI/2);
 // ---- Grass along the headland and the path, poppies and cornflowers at the field's edge.
 const grass:[number,number,number][]=[],edge=(x:number,z:number)=>!field(x,z)&&!(Math.abs(Math.abs(x)-.82)<.55&&z>14)&&Math.hypot(x,z-13.8)>3.2&&Math.hypot(x,z-1)>2.2;for(const [x,z] of scatter(700,0,21,edge,5))grass.push([x,z,.2+r()*.3]);g.add(tufts(grass,.25));
 g.add(blooms(scatter(260,17,21,edge,9).map(([x,z],i)=>[x,z,i%3?'#c8231c':'#4c6fc4',1.3])));
 // ---- Materials.
 const plant=petalled(),tone=(l:T.Matrix4[])=>l.map(()=>new T.Color().setHSL(.0,0,.84+r()*.26));
 const oak=planks({color:'#8c7f6c',wide:.18,worn:.3,bare:'#a39a8a'});
 g.add(many(sunflower(2.25),plant,tall,true,tone(tall)),many(sunflower(1.85),plant,short,true,tone(short)),many(bush().leaves[0],foliage('bush'),hedge,true),wood.mesh(oak),deck.mesh(planks({color:'#a08566',wide:.14,worn:.2})),iron.mesh(new T.MeshStandardMaterial({color:'#2e2c2b',roughness:.55,metalness:.7})),glow.mesh(lampGlass(),false),cloth.mesh(new T.MeshStandardMaterial({color:'#5a4a3c',roughness:1})),straw.mesh(planks({color:'#c9ad6a',wide:.02,gap:.002,rough:1})));
 return {group:g};}
