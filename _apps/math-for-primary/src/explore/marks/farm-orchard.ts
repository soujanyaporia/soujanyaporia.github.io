import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {laid} from '../stuff';
import {barkOf,bush,foliage} from '../trees';
import {dice,fence,leaded,many,Mason,meadow,planks,put,slates,tufts} from './country-kit';
import {appleTree,bar,blooms,crate,crowns,fieldGate,heap,hut,lampGlass,lantern,postLamp,puddles,scatter,bench,type Tree} from './farlands-kit';

/**
 * An old apple orchard at picking time: thirty trees in rows on mown grass, heavy with red apples, windfalls below. A farm track with
 * two ruts and puddles runs in through a five-bar gate to a black weatherboard packing shed with a tiled roof, where the apples are
 * sold from crates. Ladders stand in the trees and bins wait in the rows. A hedge closes the back. Front to +z; metres.
 */
const ROWS=[12,7.5,3,-1.5,-6,-10.5],COLS=[-15.5,-11,-6.5,6.5,11,15.5],RIM=19.6;
export function orchard():Moving{const g=new T.Group(),r=dice(61),wood=new Mason(true),board=new Mason(),trim=new Mason(true),frame=new Mason(true),roof=new Mason(),pane=new Mason(),iron=new Mason(),glow=new Mason(),floor=new Mason(),t:Tree={bark:new Mason(),leaves:[],fruit:[],ink:[]};
 // ---- The trees, a little out of line as old trees are; none stands on the track or by the shed.
 const spots:[number,number][]=[];for(const x of COLS)for(const z of ROWS){if(Math.hypot(x,z)>18||Math.abs(x)<8&&z<-8)continue;const p:[number,number]=[x+(r()-.5)*.8,z+(r()-.5)*.8];spots.push(p);appleTree(t,p[0],p[1],7+spots.length*3,.92+r()*.16,6);}
 // ---- The track: two ruts with grass between, the yard before the shed; rain lies in the hollows.
 g.add(meadow(20.4,'float lane=smoothstep(-6.,-4.,p.y);float ruts=smoothstep(.62,.3,abs(abs(p.x)-.82))*lane;float yard=smoothstep(1.05,.7,length((p-vec2(0.,-8.6))/vec2(7.2,3.4)));return max(ruts,yard);',undefined,30,84));
 g.add(puddles([[.85,15.6,.3,2.2,Math.PI/2],[-.8,10.8,.26,2.6,Math.PI/2],[.8,5.4,.24,1.8,Math.PI/2],[-.85,.6,.3,2,Math.PI/2],[2.6,-8.2,.55,1.6,.3],[-3.4,-7.4,.36,1.4,-.4]]));
 // ---- The fence across the front, the gate swung open into the orchard, a hedge round the back.
 const arc=(a0:number,a1:number,n:number)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [Math.sin(a)*RIM,Math.cos(a)*RIM] as [number,number];}),gap=Math.asin(1.95/RIM);
 fence(wood,arc(gap,1.8,11),{high:1.15,step:2.3});fence(wood,arc(-gap,-1.8,11),{high:1.15,step:2.3});fieldGate(wood,iron,-1.81,Math.sqrt(RIM*RIM-1.95**2),0,2.75,3.6);
 const hedge:T.Matrix4[]=[];for(let a=1.86;a<Math.PI*2-1.86;a+=.068){const q=RIM-.2+(r()-.5)*.5,k=1.05+r()*.35;hedge.push(put(Math.sin(a)*q,-.05,Math.cos(a)*q,r()*6,k,1.25+r()*.4,k));}
 postLamp(wood,iron,glow,2.75,18.85,-Math.PI/2);
 // ---- The packing shed: open to the yard, black boards, white trims, clay tiles.
 const L=hut({frame,board,roof,pane,trim,iron},{x:0,z:-13.8,w:8.6,d:4.4,eave:2.55,rise:1.7,open:true,gaps:[{side:2,u0:-.55,u1:.55,y0:1.05,y1:1.95},{side:3,u0:-.55,u1:.55,y0:1.05,y1:1.95},{side:1,u0:-2.9,u1:-1.9,y0:1.05,y1:1.95},{side:1,u0:1.9,u1:2.9,y0:1.05,y1:1.95}]});
 floor.quad(L(-4.3,.13,2.5),L(4.3,.13,2.5),L(4.3,.13,-2.2),L(-4.3,.13,-2.2),[-4.3,2.5,4.3,-2.2]);for(const e of [-1,1])floor.box(...L(e*1.6,.06,2.65),5.6,.14,.3);
 // The stall: trestles with crates of apples tipped towards the yard; bins of apples at the back; lanterns from the beam.
 const crates:T.Matrix4[]=[],fruit={l:t.fruit,c:t.ink},red=['#a8231b','#c0331f','#8c1e17','#b52a1c'],green=['#9fae3a','#b6b548','#c2a63c','#8f9e33'];
 for(const e of [-1,1]){const x=e*2.2;for(const k of [-1,1])for(const d of [-.35,.35]){frame.rod(L(x+k*1.1,0,1.25+d),L(x+k*1.1,.82,1.25+d*.4),.03,5);}frame.box(...L(x,.84,1.25),2.6,.04,.82);
  for(let i=0;i<4;i++){const at=new T.Matrix4().compose(new T.Vector3(...L(x-.95+i*.63,.86+(i%2)*.02,1.3)),new T.Quaternion().setFromEuler(new T.Euler(.22,0,0)),new T.Vector3(1,1,1));crates.push(at);heap(at,.46,.28,.02,.038,(i+e)%3?red:green,fruit,40+i*7+e,2);}}
 const bins:T.Matrix4[]=[],bin=(x:number,z:number,y:number,turn:number,full:boolean)=>{const at=put(x,y,z,turn);bins.push(at);if(full)heap(at,1.1,.95,.6,.045,y>.12?red:['#a8231b','#c0331f','#b52a1c','#c9592a'],fruit,Math.round(x*13+z*7+100),1);};
 for(const [x,z,y,f] of [[-3.3,-15.1,.14,0],[-2,-15.1,.14,1],[-3.3,-15.1,.87,1],[3.2,-15.1,.14,1],[1.9,-15.1,.14,0]] as const)bin(x,z,y,0,!!f);
 for(const [x,z,a] of [[4.2,5.6,.3],[-8.8,-3.8,1.2],[8.6,10.2,-.4]] as const)bin(x,z,.1,a,true);
 for(const x of [-1.43,1.43]){frame.box(...L(x,2.46,0),.14,.2,4.4);const p=L(x,0,1.1);iron.rod([p[0],2.2,p[2]],[p[0],2.37,p[2]],.008,4);lantern(iron,glow,p[0],1.74,p[2]);}
 // ---- Orchard ladders of three legs, standing in the trees; picking crates in the grass.
 for(const [x,z,a] of [[-6.2,4.9,2.3],[11.6,-3.4,-.9]] as const){const c=Math.cos(a),s=Math.sin(a),B:V3=[x,.1,z],P:V3=[x+c*.95,3.05,z+s*.95],side=(q:V3,w:number):[V3,V3]=>[[q[0]-s*w,q[1],q[2]+c*w],[q[0]+s*w,q[1],q[2]-c*w]],[b0,b1]=side(B,.38),[p0,p1]=side(P,.07);
  wood.rod(b0,p0,.035,6,.025);wood.rod(b1,p1,.035,6,.025);for(let i=1;i<10;i++){const k=i/10.5;const A:V3=[b0[0]+(p0[0]-b0[0])*k,b0[1]+(p0[1]-b0[1])*k,b0[2]+(p0[2]-b0[2])*k],Bq:V3=[b1[0]+(p1[0]-b1[0])*k,b1[1]+(p1[1]-b1[1])*k,b1[2]+(p1[2]-b1[2])*k];bar(wood,A,Bq,.08,.03);}wood.rod([x+c*1.95,.1,z+s*1.95],[P[0]+c*.05,P[1]+.05,P[2]+s*.05],.03,6,.022);}
 for(const [x,z,a,y,tilt] of [[-5.4,4,.4,.1,0],[-5.1,4.5,1.6,.1,0],[12,-4.6,2.2,.1,0],[-5.3,4.25,.9,.4,.05],[9.4,8.6,.2,.1,0]] as const){const at=put(x,y,z,a,1,1,1,tilt);crates.push(at);if(r()<.8)heap(at,.46,.28,.02,.038,red,fruit,Math.round(x*31+z*3),1);}
 bench(wood,iron,-8.4,15.2,.45);bench(wood,iron,8.6,15,-.45);
 // ---- Grass at the posts and trees, flowers in the sward.
 const grass:[number,number,number][]=[];for(const [x,z] of spots)for(let i=0;i<7;i++){const a=r()*6.283,q=.25+r()*.5;grass.push([x+Math.cos(a)*q,z+Math.sin(a)*q,.25+r()*.25]);}
 for(let a=-1.8;a<1.8;a+=.04)if(Math.abs(a)>gap+.02)grass.push([Math.sin(a)*(RIM+(r()-.5)*.5),Math.cos(a)*(RIM+(r()-.5)*.5),.3+r()*.3]);
 const free=(x:number,z:number)=>!(Math.abs(Math.abs(x)-.82)<.5&&z>-5)&&!(Math.abs(x)<5&&z<-4.6)&&Math.hypot(x,z)<19.5;for(const [x,z] of scatter(420,1,19.4,free,4))grass.push([x,z,.18+r()*.24]);for(let z=-4;z<19;z+=.45)grass.push([(r()-.5)*.5,z,.2+r()*.15]);g.add(tufts(grass,.1));
 g.add(blooms(scatter(520,1,19.4,free,8).map(([x,z],i)=>[x,z,i%5===0?'#f2c41c':i%7===0?'#d8a2c8':'#f6f3ea',i%5===0?1.1:1])));
 // ---- Materials.
 const crateGeo=crate(),binGeo=(()=>{const m=new Mason(true),W=1.2,D=1.0;for(const e of [-1,1]){for(let i=0;i<5;i++){m.box(0,.12+i*.13,e*(D/2-.01),W,.1,.022);m.box(e*(W/2-.01),.12+i*.13,0,.022,.1,D-.04);}for(const k of [-1,1])m.box(e*(W/2-.04),.4,k*(D/2-.04),.08,.62,.08);m.box(e*(W/2-.18),.05,0,.1,.1,D);}m.box(0,.11,0,W-.04,.03,D-.04);return m.mesh(new T.MeshBasicMaterial()).geometry;})();
 const oak=planks({color:'#8c7f6c',wide:.18,worn:.3,bare:'#a39a8a'}),tar=planks({color:'#2f2c2a',wide:.2,across:true,gap:.004,worn:.15,bare:'#55504a'}),paint=planks({color:'#ebe7dc',wide:.2,worn:.25,bare:'#9d958a'});
 g.add(t.bark.mesh(barkOf()),...crowns(t,foliage('bush'),1),many(bush().leaves[0],foliage('bush'),hedge,true),many(crateGeo,planks({color:'#b89a72',wide:.1,worn:.2}),crates,true),many(binGeo,oak,bins,true),
  wood.mesh(oak),frame.mesh(oak),board.mesh(tar),trim.mesh(paint),roof.mesh(slates({color:'#9a5236',wide:.26,high:.24,moss:.45,vary:.55})),pane.mesh(leaded({size:60,night:1.9}),false),iron.mesh(new T.MeshStandardMaterial({color:'#2e2c2b',roughness:.55,metalness:.7})),glow.mesh(lampGlass(),false),floor.mesh(laid('brick',1.4,'#b7a08c',.9),false));
 return {group:g};}
