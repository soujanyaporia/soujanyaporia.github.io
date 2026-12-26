import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {polish} from '../stuff';
import {ripples} from '../../game3d/real/kit';
import {barkOf,bush,foliage,grow} from '../trees';
import {crafted,masonry} from './homes-parts';
import {boulder,bricks,chamfered,dice,joined,leaded,many,Mason,Masonry,meadow,planks,put,rock,round,slates,tufts} from './country-kit';
import {bench,blooms,cottage,lampGlass,lantern,pickets,scatter,straw,thatch,type Home} from './farlands-kit';

/**
 * A village green in the English country: a thatched cottage with white walls, a stone house under slates and a brick cottage
 * covered in roses, each behind a picket fence with a flagged path to its door. A lane runs round the green; on the green, a
 * pond with reeds and lily pads, a wishing well, an old tree, benches, lamps and a pillar box. Front to +z; metres.
 */
const GC=-1,LANE=8.6,PX=2.6,PZ=1.2;
export function village():Moving{const g=new T.Group(),r=dice(53),trim=new Mason(true),pane=new Mason(),under=new Mason(),iron=new Mason(),brick=new Mason(),door=new Mason(true),wood=new Mason(true),glow=new Mason(),red=new Mason(),flags:T.Matrix4[]=[],roses:T.Matrix4[]=[],flowers:[number,number,string,number,number?][]=[];
 const kit=(wall:Mason,roof:Mason):Home=>({wall,trim,pane,roof,under,iron,brick,door}),lime=new Mason(),stone=new Mason(),brk=new Mason(),slate=new Mason(),tile=new Mason();
 // ---- The three houses round the back of the green, each turned to face it.
 const homes:{L:(x:number,y:number,z:number)=>V3;W:number;D:number;t:number}[]=[];
 for(const [a,w,d,eave,rise,kind] of [[-2.3,8,5,2.9,3.3,0],[Math.PI,8.6,5.2,4.9,2.5,1],[2.3,7.6,5,4.6,2.4,2]] as const){const x=Math.sin(a)*15.6,z=GC+Math.cos(a)*15.6,t=a+Math.PI,two=kind>0;
  const wins:[0|1|2|3,number,number,number,number][]=[[0,-2.3,.95,1.1,1.15],[0,2.3,.95,1.1,1.15],[1,-1.8,.95,.9,1.1],[1,1.8,.95,.9,1.1],[2,0,two?3.1:1.0,.75,.9],[3,0,two?3.1:1.0,.75,.9]];if(two)wins.push([0,-2.3,3.15,1.0,1.05],[0,2.3,3.15,1.0,1.05],[0,0,3.25,.7,.85]);
  const L=cottage(kit([lime,stone,brk][kind],[slate,slate,tile][kind]),{x,z,turn:t,w,d,eave,rise,thatched:kind===0,wins,stacks:kind===1?[-1,1]:[kind?1:-1],porch:kind!==0,tile:kind===1?[.3,.03]:[.24,.035]});homes.push({L,W:w/2,D:d/2,t});
  if(kind===0){const m=thatch(w/2,d/2,eave,rise,straw());m.position.set(x,0,z);m.rotation.y=t;g.add(m);}}
 // ---- Front gardens: a picket fence with a gate, a path of flags, flowers in the beds; roses climb the brick cottage.
 homes.forEach(({L,W,D,t},k)=>{const F=D+3.2,p=(u:number,o:number):[number,number]=>{const q=L(u,0,o);return [q[0],q[2]];};pickets(trim,[p(.62,F),p(W+.6,F),p(W+.6,D+.2)],.9);pickets(trim,[p(-.62,F),p(-W-.6,F),p(-W-.6,D+.2)],.9);
  {const q=L(.62,0,F),c=Math.cos(t-1.9),s=Math.sin(t-1.9);for(let i=0;i<8;i++){const u=.06+i*.15;trim.box(q[0]-c*u,.47,q[2]+s*u,.07,.82,.02,t-1.9);}for(const y of [.25,.7])trim.box(q[0]-c*.6,y,q[2]+s*.6,1.18,.07,.025,t-1.9);}
  for(let i=0;i<7;i++){const q=L((r()-.5)*.12,.1,D+.55+i*.42);flags.push(put(q[0],q[1],q[2],t+(r()-.5)*.3,.62+r()*.12,.05,.36+r()*.06));}
  for(let i=0;i<70;i++){const e=r()<.5?-1:1,u=e*(1+r()*(W-.6)),o=D+.5+r()*2.4,q=L(u,0,o);flowers.push([q[0],q[2],['#c8467a','#f0c33a','#f6f3ea','#8a6fc0','#e0703a'][Math.floor(r()*5)],1.4+r()*.8]);}
  for(const e of [-1,1]){const q=L(e*(W-.3),0,D+.5);roses.push(put(q[0],-.05,q[2],r()*6,.7,1.1,.7));}
  if(k===2)for(const u of [-3,-1.9,1.9,3])for(let y=0;y<3;y++){const q=L(u+(r()-.5)*.3,0,D+.28);roses.push(put(q[0],y*.85-.1,q[2],t+(r()-.5)*.3,.55+r()*.15,.75,.38));for(let i=0;i<7;i++){const s=L(u+(r()-.5)*.9,0,D+.5+r()*.15);flowers.push([s[0],s[2],r()<.6?'#b3122a':'#e48aa4',2.4,y*.85+.35+r()*.55]);}}});
 // ---- The lane round the green and the way in from the road.
 g.add(meadow(21,`vec2 q=p-vec2(0.,${GC}.);float ring=smoothstep(1.35,1.05,abs(length(q)-${LANE.toFixed(1)}));float way=smoothstep(1.5,1.2,abs(p.x))*step(${(GC+LANE).toFixed(1)},p.y);return max(ring,way);`,(x,z)=>-.34*Math.max(0,1-((x-PX)**2+(z-PZ)**2)/9.6),34,110));
 // ---- The pond: still water that moves a little, a rim of stones, reeds and lily pads.
 const edge=(a:number)=>2.7+.45*Math.sin(a*2+1)+.25*Math.sin(a*5),pond=new Mason(),wave=ripples();wave.repeat.set(.35,.35);pond.sheet(1,48,(i,j)=>{const a=j/48*Math.PI*2,q=i?edge(a):0;return [PX+Math.sin(a)*q,.05,PZ+Math.cos(a)*q];},(i,j)=>{const a=j/48*Math.PI*2,q=i?edge(a):0;return [Math.sin(a)*q,Math.cos(a)*q];});
 const stones:T.BufferGeometry[]=[];for(let i=0;i<34;i++){const a=i/34*Math.PI*2+r()*.1,q=edge(a)+.12,s=.22+r()*.2;stones.push(boulder(s*1.4,s*.7,s,200+i,{cut:[6,4,5],round:4}).applyMatrix4(put(PX+Math.sin(a)*q,-.05,PZ+Math.cos(a)*q,a,1)));}
 const pads:T.Matrix4[]=[];for(let i=0;i<16;i++){const a=r()*6.283,q=.6+r()*1.4;pads.push(put(PX+Math.sin(a)*q,.045,PZ+Math.cos(a)*q,r()*6,.14+r()*.08));}
 const reeds:[number,number,number][]=[];for(let i=0;i<90;i++){const a=r()*6.283;if(Math.sin(a)>.5&&Math.cos(a)>0)continue;const q=edge(a)-.1+r()*.35;reeds.push([PX+Math.sin(a)*q,PZ+Math.cos(a)*q,.9+r()*.6]);}
 // ---- The wishing well: a round wall of stones, posts and a little tiled roof, a windlass with its rope and bucket.
 const WX=-3.4,WZ=-3.6,wall=new Masonry(['#a39d8f','#958f83','#b0a999'],7,.01),dark=new Mason();{const f=round(WX,WZ,.92);wall.lay(f,0,Math.PI*2*.92,0,.8,{high:.2,wide:.42}).body(dark,f,0,Math.PI*2*.92,0,.8);dark.sheet(24,1,(i,j)=>{const a=i/24*Math.PI*2;return [WX+Math.sin(a)*.62,j?.8:.11,WZ+Math.cos(a)*.62];},(i,j)=>[i,j],true);dark.sheet(1,24,(i,j)=>{const a=j/24*Math.PI*2;return [WX+Math.sin(a)*.62*i,.115,WZ+Math.cos(a)*.62*i];},(i,j)=>[i,j]);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;wall.cube([WX+Math.sin(a)*.78,.88,WZ+Math.cos(a)*.78],.44,.16,.38,a);}
  for(const e of [-1,1]){wood.box(WX+e*.82,1.3,WZ,.14,2.5,.14);}const top=2.42;tile.quad([WX-.62,top,WZ+.72],[WX+.62,top,WZ+.72],[WX+.62,top+.5,WZ],[WX-.62,top+.5,WZ]);tile.quad([WX+.62,top,WZ-.72],[WX-.62,top,WZ-.72],[WX-.62,top+.5,WZ],[WX+.62,top+.5,WZ]);under.quad([WX-.6,top-.02,WZ+.7],[WX-.6,top-.02,WZ-.7],[WX+.6,top-.02,WZ-.7],[WX+.6,top-.02,WZ+.7]);for(const e of [-1,1])trim.quad([WX+e*.6,top-.02,WZ-e*.7],[WX+e*.6,top-.02,WZ+e*.7],[WX+e*.6,top+.46,WZ],[WX+e*.6,top+.46,WZ]);
  wood.rod([WX-.85,1.75,WZ],[WX+.85,1.75,WZ],.08,10);iron.rod([WX+.85,1.75,WZ],[WX+1.0,1.75,WZ],.02,6);iron.rod([WX+1.0,1.75,WZ],[WX+1.0,1.45,WZ+.1],.02,6);iron.rod([WX+1.0,1.45,WZ+.1],[WX+1.15,1.45,WZ+.1],.025,6);wood.rod([WX+.1,1.72,WZ],[WX+.1,1.05,WZ],.012,5);wood.rod([WX+.1,1.05,WZ],[WX+.1,.8,WZ],.14,10,.17,true);iron.rod([WX+.1,1.04,WZ],[WX+.1,1.0,WZ],.175,10);}
 // ---- On the green: an old tree, benches by the pond, lamps on the lane, the red pillar box.
 const tree=grow('tall'),at=[put(-6.2,.05,3.6,1.3,1)];g.add(many(tree.bark![0],barkOf(),at,true),many(tree.leaves[0],foliage('leaf'),at,true));
 bench(wood,iron,4.8,4.6,-2.57);bench(wood,iron,-.2,-2.4,.66);
 for(const a of [.5,-.5,1.9,-1.9]){const x=Math.sin(a)*(LANE-1.6),z=GC+Math.cos(a)*(LANE-1.6);iron.rod([x,0,z],[x,.5,z],.12,12,.08);iron.rod([x,.5,z],[x,3.1,z],.06,10,.045);iron.rod([x,3.1,z],[x,3.18,z],.09,10,.09);iron.rod([x-.3,2.75,z],[x+.3,2.75,z],.015,5);lantern(iron,glow,x,3.18,z);}
 {const x=6.9,z=GC+LANE+1.6;red.rod([x,.05,z],[x,.18,z],.3,20,.3);red.rod([x,.18,z],[x,1.32,z],.26,20,.26);red.rod([x,1.32,z],[x,1.42,z],.31,20,.31);red.rod([x,1.42,z],[x,1.62,z],.3,20,.08,true);iron.box(x,1.18,z+.25,.26,.035,.04);red.box(x,.85,z+.25,.18,.24,.02);}
 // ---- Grass and flowers.
 const free=(x:number,z:number)=>Math.abs(Math.hypot(x,z-GC)-LANE)>1.4&&!(Math.abs(x)<1.6&&z>GC+LANE)&&Math.hypot(x-PX,z-PZ)>3.4&&Math.hypot(x-WX,z-WZ)>1.3&&Math.hypot(x,z-GC)<13.4;const grass:[number,number,number][]=[...reeds];for(const [x,z] of scatter(520,0,20.5,free,11))grass.push([x,z,.18+r()*.24]);g.add(tufts(grass,.05));
 g.add(blooms([...flowers,...scatter(260,0,LANE-1.4,free,13).map(([x,z],i)=>[x,z,i%4?'#f6f3ea':'#f2c41c',1] as [number,number,string,number])]));
 // ---- Materials.
 const paint=planks({color:'#ebe8df',wide:.12,worn:.2,bare:'#a8a093'}),wet=polish(new T.MeshStandardMaterial({color:'#24302c',roughness:.04,metalness:.25,normalMap:wave,normalScale:new T.Vector2(.25,.25),envMapIntensity:1.3}));
 g.add(lime.mesh(crafted('limewash','float n=fb3(vOwn*1.4),f=fb3(vOwn*9.);c=vec3(.93,.91,.85)*(.9+.1*n)*(.95+.06*f);c=mix(c,vec3(.6,.58,.52),smoothstep(.65,0.,vAt.y-n*.4)*.4);ro=.92;bump=f*.004;',{rough:.92})),stone.mesh(masonry({wide:.46,high:.26,paint:'#c9c0ae',stone:'#a39680',wear:.95,foot:.8})),brk.mesh(bricks({color:'#9b4a36',moss:.3})),
  trim.mesh(paint),pane.mesh(leaded({size:60,night:1.9}),false),slate.mesh(slates({color:'#555b60',wide:.3,high:.3,moss:.25,vary:.4})),tile.mesh(slates({color:'#9a5236',wide:.24,high:.22,moss:.45,vary:.55})),under.mesh(planks({color:'#5e4b3a',wide:.16}),false),iron.mesh(new T.MeshStandardMaterial({color:'#24282a',roughness:.5,metalness:.7})),brick.mesh(bricks({color:'#8e4a35',moss:.2})),door.mesh(planks({color:'#2f4a3a',wide:.14,worn:.2,bare:'#6b5d4b'})),wood.mesh(planks({color:'#8f7a60',wide:.14,worn:.3})),glow.mesh(lampGlass(),false),red.mesh(polish(new T.MeshStandardMaterial({color:'#b11d18',roughness:.32,metalness:.15}))),
  many(chamfered(.04),rock({color:'#b9b1a2',grain:2,lichen:.3}),flags,true),pond.mesh(wet,false),joined(stones,rock({color:'#9c968a',moss:.6,lichen:.3})),...wall.meshes(rock({color:'#ffffff',lichen:.4,moss:.5})),dark.mesh(new T.MeshStandardMaterial({color:'#1c1a17',roughness:.95}),false),
  many(new T.CircleGeometry(1,14,.25,6).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#3f6a2c',roughness:.45}),pads,false),many(bush().leaves[0],foliage('bush'),roses,true));
 return {group:g,tick:t=>{wave.offset.set(t*.012,t*.008);}};}
