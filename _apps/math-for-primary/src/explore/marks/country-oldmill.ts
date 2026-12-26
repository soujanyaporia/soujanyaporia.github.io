import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {polish} from '../stuff';
import {ripples} from '../../game3d/real/kit';
import {barkOf,bush,foliage,grow} from '../trees';
import {masonry} from './homes-parts';
import {chamfered,dice,joined,leaded,many,Mason,meadow,planks,put,rock,sack,slates,tufts} from './country-kit';
import {bar,bench,blooms,cottage,lampGlass,lantern,postLamp,scatter,type Home} from './farlands-kit';

/**
 * An old water mill of stone, three floors high under slates, with a sack hoist in a timber box at the top of its front. Water
 * comes along a wooden trough on trestles and falls on to a great wheel of oak and iron that turns slowly, then runs away along
 * a stone-lined race. Millstones lean by the door; sacks of flour wait for the cart. Front to +z; metres.
 */
const MX=-2.2,MZ=-3,MW=7,MD=6,WX=MX+MW/2+.75,WY=2.95,WR=2.6;
export function oldmill():Moving{const g=new T.Group(),r=dice(37),wall=new Mason(),trim=new Mason(true),pane=new Mason(),roof=new Mason(),under=new Mason(),iron=new Mason(),brick=new Mason(),door=new Mason(true),wood=new Mason(true),glow=new Mason(),kerb:T.Matrix4[]=[];
 const k:Home={wall,trim,pane,roof,under,iron,brick,door};
 // ---- The mill house.
 const W:[0|1|2|3,number,number,number,number][]=[];for(const [u,y] of [[-2.2,.95],[1.6,.95],[-2.2,3.2],[0,3.2],[2.1,3.2],[-2.2,5.4],[0,5.4]])W.push([0,u,y,.9,1.1]);for(const u of [-1.8,1.8])for(const y of [.95,3.2,5.4])W.push([1,u,y,.9,1.1]);for(const y of [3.2,5.4])W.push([3,0,y,.8,1]);W.push([2,-1.4,3.2,.8,1],[2,1.4,5.4,.8,1]);
 const L=cottage(k,{x:MX,z:MZ,w:MW,d:MD,eave:7.2,rise:2.7,door:-.2,wins:W,stacks:[-1],tile:[.3,.03]});
 // The lucam: a timber box that juts from the top floor, with doors, a beam, a chain and a sack on it.
 {const u=2.15,y0=5.2,P=(x:number,y:number,o:number)=>L(u+x,y,MD/2+o);for(const e of [-1,1])door.box(...P(e*.75,y0+.95,.55),.06,1.9,1.1);door.box(...P(0,y0+1.92,.55),1.6,.06,1.2);door.box(...P(0,y0,.55),1.6,.08,1.1);for(let i=0;i<10;i++)door.box(...P(-.72+i*.16,y0+.95,1.1),.15,1.85,.04);
  roof.quad(P(-.85,y0+1.95,1.25),P(.85,y0+1.95,1.25),P(.85,y0+2.3,0),P(-.85,y0+2.3,0));wood.box(...P(0,y0+1.75,1.6),.16,.16,1.4);iron.rod(P(0,y0+1.66,2.2),P(0,y0-.6,2.2),.012,5);const s=sack(7,.55,.8);s.applyMatrix4(put(...P(0,y0-1.5,2.2),.3));g.add(joined([s],rock({color:'#e6e0d0',grain:9,bump:.02})));}
 // ---- The wheel: two rims of boards, spokes, buckets between, the axle into the wall; it turns in tick.
 const wheel=new T.Group(),wm=new Mason(true),wi=new Mason();wheel.position.set(WX,WY,MZ);g.add(wheel);
 {const N=32,ring=(a:number,R:number,x:number):V3=>[x,Math.cos(a)*R,Math.sin(a)*R];for(const e of [-.52,.52])for(let i=0;i<N;i++){const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2;for(const [R0,R1] of [[WR-.32,WR]]){wm.quad(ring(a,R1,e-.04),ring(b,R1,e-.04),ring(b,R1,e+.04),ring(a,R1,e+.04));wm.quad(ring(b,R0,e-.04),ring(a,R0,e-.04),ring(a,R0,e+.04),ring(b,R0,e+.04));wm.quad(ring(a,R0,e+.04),ring(a,R1,e+.04),ring(b,R1,e+.04),ring(b,R0,e+.04));wm.quad(ring(b,R0,e-.04),ring(b,R1,e-.04),ring(a,R1,e-.04),ring(a,R0,e-.04));}wi.quad(ring(a,WR+.012,e-.05),ring(b,WR+.012,e-.05),ring(b,WR+.012,e+.05),ring(a,WR+.012,e+.05));}
  for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2;bar(wm,ring(a,WR-.3,-.5),ring(a,WR-.3,.5),.04,.3);bar(wm,ring(a-.04,WR-.05,-.5),ring(a-.04,WR-.05,.5),.03,.26);}
  for(const e of [-.5,.5])for(let i=0;i<8;i++){const a=i/8*Math.PI*2;bar(wm,ring(a,.28,e),ring(a,WR-.3,e),.09,.12);}wm.rod([-.75,0,0],[.75,0,0],.3,12,.3,true);wm.rod([.75,0,0],[-.75,0,0],.3,12,.3,true);wi.rod([-1.4,0,0],[.9,0,0],.09,10,.09,true);}
 wheel.add(wm.mesh(planks({color:'#5d4c3a',wide:.18,worn:.3,bare:'#7d725f'})),wi.mesh(new T.MeshStandardMaterial({color:'#2c2a28',roughness:.55,metalness:.7})));
 // ---- The trough on trestles from the back, the race of stone that carries the water away to the front.
 const wave=ripples();wave.repeat.set(.4,.4);const water=new Mason(),fall=new Mason(),TY=WY+WR+.55,z0=-13.8,z1=MZ-.6;
 for(let i=0;i<=5;i++){const z=z0+(z1-z0)*i/5;for(const e of [-.55,.55]){wood.box(WX+e,TY/2-.2,z,.14,TY-.4,.14);}wood.box(WX,TY-.42,z,1.3,.14,.14);bar(wood,[WX-.55,.4,z],[WX+.55,TY-.6,z],.06,.1);}
 wood.box(WX,TY-.3,(z0+z1)/2,1.0,.08,z1-z0);for(const e of [-.47,.47])wood.box(WX+e,TY-.08,(z0+z1)/2,.06,.42,z1-z0);water.quad([WX-.44,TY,z1],[WX+.44,TY,z1],[WX+.44,TY,z0],[WX-.44,TY,z0],[0,0,.9,z1-z0]);
 fall.sheet(1,8,(i,j)=>{const t=j/8,a=0;return [WX+(i-.5)*.86,TY-t*t*1.6-t*.3,z1+.05+t*.9+a];},(i,j)=>[i,j*.4]);
 for(let z=MZ-1.6;z<14;z+=.9){const w=.95;for(const e of [-1,1]){kerb.push(put(WX+e*w,.18,z,0,.32,.36,.88));}water.quad([WX-w+.12,.24,z+.45],[WX+w-.12,.24,z+.45],[WX+w-.12,.24,z-.45],[WX-w+.12,.24,z-.45],[0,z-.45,1.5,z+.45]);}
 // ---- By the door: two old millstones, sacks, a bench, a lamp; a willow by the race; flowers.
 const stones=new Mason();for(const [x,z,t] of [[-4.6,.3,.15],[-3.7,.25,-.1]] as const){const p=(a:number,R:number,o:number):V3=>[x+Math.sin(t)*o+Math.cos(t)*Math.cos(a)*R,.62+Math.sin(a)*R*.98,z+Math.cos(t)*o-Math.sin(t)*Math.cos(a)*R];for(let i=0;i<24;i++){const a=i/24*Math.PI*2,b=(i+1)/24*Math.PI*2;stones.quad(p(b,.6,.15),p(a,.6,.15),p(a,.6,-.15),p(b,.6,-.15));stones.quad(p(a,.6,.15),p(b,.6,.15),p(b,.12,.15),p(a,.12,.15));stones.quad(p(b,.6,-.15),p(a,.6,-.15),p(a,.12,-.15),p(b,.12,-.15));stones.quad(p(a,.12,.15),p(b,.12,.15),p(b,.12,-.15),p(a,.12,-.15));}}
 const sacks=[[-.9,1.2,.3],[-1.45,1.3,1.1],[-1.15,1.75,2],[1.1,1.25,.7]].map(([x,z,t],i)=>sack(51+i).applyMatrix4(put(MX+x+1.9,.06,z,t)));
 bench(wood,iron,-6.6,4.2,.9);postLamp(wood,iron,glow,-.6,1.8,0);{const p=L(-1.4,2.6,MD/2+.35);iron.rod(L(-1.4,2.75,MD/2),[p[0],2.75,p[2]],.012,5);lantern(iron,glow,p[0],2.27,p[2]);}
 const tree=grow('round'),at=[put(7.6,.05,7.4,.4,.95),put(-9.5,.05,-8,1.8,1.05)];g.add(many(tree.bark![0],barkOf(),at,true),many(tree.leaves[0],foliage('leaf'),at,true));
 g.add(meadow(14.4,`float d=abs(p.x-(${(MX-.2).toFixed(2)}))+99.*step(p.y,${(MZ+MD/2).toFixed(2)});return max(smoothstep(1.3,.9,d),smoothstep(3.2,2.4,length(p-vec2(${(MX-.5).toFixed(2)},${(MZ+MD/2+2.2).toFixed(2)}))));`,undefined,22,72));
 const keep=(x:number,z:number)=>Math.abs(x-WX)>1.5&&!(Math.abs(x-MX)<MW/2+.6&&Math.abs(z-MZ)<MD/2+.6)&&Math.abs(x-MX+.2)>1.4&&Math.hypot(x-MX+.5,z-(MZ+MD/2+2.2))>3;const grass:[number,number,number][]=[];for(const [x,z] of scatter(400,0,14,keep,4))grass.push([x,z,.2+r()*.3]);for(let z=MZ;z<13;z+=.35)for(const e of [-1,1])grass.push([WX+e*(1.35+r()*.3),z,.5+r()*.4]);g.add(tufts(grass,.15));
 g.add(blooms(scatter(220,0,14,keep,9).map(([x,z],i)=>[x,z,i%3?'#f6f3ea':i%2?'#f2c41c':'#c8467a',1.1])));
 const bushes:T.Matrix4[]=[];for(const [x,z] of [[-6.2,-6],[-6.4,-.8],[1.6,-7.6],[-8.4,2.6]])bushes.push(put(x,-.05,z,r()*6,1.1,1,1.1));
 // ---- Materials.
 const wet=polish(new T.MeshStandardMaterial({color:'#3c4a48',roughness:.05,metalness:.3,normalMap:wave,normalScale:new T.Vector2(.5,.5),envMapIntensity:1.2})),foam=new T.MeshStandardMaterial({color:'#dfe9ea',roughness:.25,transparent:true,opacity:.55,normalMap:wave,normalScale:new T.Vector2(1.2,1.2),side:T.DoubleSide,depthWrite:false});
 g.add(wall.mesh(masonry({wide:.5,high:.3,paint:'#c2b8a4',stone:'#9e9078',wear:1,foot:1})),trim.mesh(planks({color:'#e6e2d6',wide:.12,worn:.25})),pane.mesh(leaded({size:60,night:1.9}),false),roof.mesh(slates({color:'#4f565b',wide:.3,high:.3,moss:.35,vary:.4})),under.mesh(planks({color:'#5e4b3a',wide:.16}),false),iron.mesh(new T.MeshStandardMaterial({color:'#24282a',roughness:.5,metalness:.7})),brick.mesh(rock({color:'#a59a88',grain:2,lichen:.4})),door.mesh(planks({color:'#6b4a33',wide:.15,worn:.35,bare:'#8c7d68'})),wood.mesh(planks({color:'#6e5a45',wide:.16,worn:.3})),glow.mesh(lampGlass(),false),
  water.mesh(wet,false),fall.mesh(foam,false),stones.mesh(rock({color:'#a8a294',grain:3,bump:.06})),joined(sacks,rock({color:'#e6e0d0',grain:9,bump:.03,streak:.05})),many(chamfered(.06),rock({color:'#9b968b',moss:.6,lichen:.3}),kerb,true),many(bush().leaves[0],foliage('bush'),bushes,true));
 return {group:g,tick:t=>{wheel.rotation.x=t*.35;wave.offset.set(0,-t*.5);}};}
