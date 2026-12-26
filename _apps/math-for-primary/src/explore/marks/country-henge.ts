import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {shining} from '../stuff';
import {bush,foliage} from '../trees';
import {sheep,woolCoat} from './coast-kit';
import {boulder,dice,joined,many,Mason,meadow,planks,put,rock,tufts} from './country-kit';

/**
 * A stone circle four thousand years old, at its true size: thirty great uprights under a ring of lintels, a ring of small blue stones,
 * and five giant trilithons in a horseshoe that opens to +z. Some stones have fallen, some are stumps, none is straight any more.
 */
const RING=15,STEP=Math.PI*2/30,HIGH=4.2;
export function henge():Moving{const g=new T.Group(),grey:T.BufferGeometry[]=[],blue:T.BufferGeometry[]=[],feet:[number,number,number][]=[],r=dice(41),
 set=(l:T.BufferGeometry[],geo:T.BufferGeometry,m:T.Matrix4)=>void l.push(geo.applyMatrix4(m)),foot=(x:number,z:number,w:number,d:number,turn:number)=>feet.push([x,z,Math.max(w,d)/2,w/2,d/2,turn] as unknown as [number,number,number]);
 /* The outer ring. Stone 0 is straight in front; + stands, - is missing, s is a stump. A lintel lies where L says so. */
 const stand='+++++s++-+++-s+-+++-+s+++-++++',caps='LL.L..L..LL...L.L.L...LL..LLLL';
 for(let i=0;i<30;i++){const a=(i+.5)*STEP,c=stand[i],x=Math.sin(a)*RING,z=Math.cos(a)*RING,w=1.95+r()*.35,d=1+r()*.22;if(c==='-')continue;const high=c==='s'?1+r()*.9:HIGH+.35,capped=caps[i]==='L'||caps[(i+29)%30]==='L',tip=capped?.012:.05;set(grey,boulder(w,high,d,i+1,{wear:.2,taper:c==='s'?.32:.13}),put(x,-.28,z,a,1,1,1,(r()-.5)*tip*2,(r()-.5)*tip*2));foot(x,z,w,d,a);}
 for(let i=0;i<30;i++)if(caps[i]==='L'&&stand[i]==='+'&&stand[(i+1)%30]==='+'){const a=(i+1)*STEP,R=RING*Math.cos(STEP/2);set(grey,boulder(3.2,.95,1.12,60+i,{cut:[13,5,6],wear:.15,taper:.05,round:9}),put(Math.sin(a)*R,HIGH+.02,Math.cos(a)*R,a,1,1,1,(r()-.5)*.02,(r()-.5)*.02));}
 /* The trilithons, taller towards the back. The left one in front has lost its lintel and one leg. */
 [[-.62,5.7],[-.28,6.1],[0,6.9],[.28,6.1],[.62,5.7]].forEach(([k,h],i)=>{const a=Math.PI+k*Math.PI*1.12,R=7.2,cx=Math.sin(a)*R,cz=Math.cos(a)*R-.6,tx=Math.cos(a),tz=-Math.sin(a);for(const e of [-1,1]){if(i===0&&e<0)continue;const w=2.15+r()*.25,d=1.15+r()*.2,x=cx+tx*e*1.42,z=cz+tz*e*1.42;set(grey,boulder(w,h+.35,d,100+i*3+e,{cut:[10,22,8],wear:.25,taper:.17}),put(x,-.28,z,a,1,1,1,(r()-.5)*.02,-e*.012));foot(x,z,w,d,a);}if(i)set(grey,boulder(4.7,1.15,1.35,130+i,{cut:[16,6,7],wear:.17,taper:.04,round:9}),put(cx,h-.02,cz,a,1,1,1,0,(r()-.5)*.02));});
 /* What has fallen lies half sunk in the grass. */
 for(const [x,z,w,h,d,turn,tilt,roll] of [[-8.9,3.4,2.2,6,1.15,.5,1.5,.05],[-5.6,6.4,4.4,1.1,1.3,.9,.1,.12],[10.8,-11.2,2.1,4.4,1.1,-.8,1.47,0],[-13.6,-9.4,2,4.2,1.1,2.4,1.52,.06],[3.2,18.2,1.9,3.8,1,1.9,1.5,-.04],[-16.6,4.6,3,.95,1.1,1.2,.05,.2],[.5,-1.6,1.3,4.6,.75,1.5,1.52,0]] as const){set(grey,boulder(w,h,d,Math.round(200+x*7),{cut:h>w?[9,17,7]:[14,5,6],wear:.24,taper:.12}),tilt>1?put(x,.22,z,turn,1,1,1,tilt,roll):put(x,-.18,z,turn,1,1,1,tilt,roll));foot(tilt>1?x+Math.sin(turn)*h/2:x,tilt>1?z+Math.cos(turn)*h/2:z,w,tilt>1?h:d,turn);}
 /* The small blue stones: a ring between, and a horseshoe inside. */
 for(let i=0;i<26;i++){if([3,7,8,13,17,22].includes(i))continue;const a=i/26*Math.PI*2+.07,R=11.3+(r()-.5)*.5,h=i%5===2?.6+r()*.4:1.5+r()*.75,w=.7+r()*.3,d=.5+r()*.2,x=Math.sin(a)*R,z=Math.cos(a)*R;set(blue,boulder(w,h,d,300+i,{cut:[6,10,5],wear:.13,taper:.3,round:4.5}),put(x,-.15,z,a+(r()-.5)*.6,1,1,1,(r()-.5)*.24,(r()-.5)*.24));foot(x,z,w,d,a);}
 for(let i=0;i<9;i++){const a=Math.PI+(i-4)*.4,R=4.4,x=Math.sin(a)*R,z=Math.cos(a)*R-.4,h=2+.7*Math.cos((i-4)*.4)+r()*.3;if(i===1)continue;set(blue,boulder(.72+r()*.2,h,.56,340+i,{cut:[6,11,5],wear:.12,taper:.26,round:4.5}),put(x,-.15,z,a,1,1,1,(r()-.5)*.12,(r()-.5)*.12));foot(x,z,.8,.6,a);}
 /* The heel stone leans towards the circle, beside the way in. */
 set(grey,boulder(2.2,4,1.7,401,{wear:.34,taper:.42,round:4}),put(-6.4,-.3,20.4,.3,1,1,1,-.12,.09));foot(-6.4,20.4,2.2,1.7,.3);
 g.add(joined(grey,rock({color:'#b3aca0',lichen:1,moss:.75,bump:.07,glow:1.5,streak:.42})),joined(blue,rock({color:'#717a80',lichen:.8,moss:.8,bump:.09,grain:1.3,glow:1.3,streak:.5})));
 /* The ground: a low old bank round it, a trodden ring, and the way in. */
 const bank=(x:number,z:number)=>{const R=Math.hypot(x,z),open=Math.min(1,Math.max(0,(Math.abs(Math.atan2(x,z))-.24)*5));return .42*Math.exp(-(((R-21.1)/1.05)**2))*open;};
 g.add(meadow(23.6,'float r=length(p),q=smoothstep(1.5,.7,abs(p.x-sin(p.y*.35)*.5))*smoothstep(14.5,16.,p.y);float w=smoothstep(1.4,.35,abs(r-17.5-.4*sin(atan(p.x,p.y)*5.)))*.62;return max(q,w)+.22*smoothstep(6.,1.,length(p-vec2(0.,1.)));',bank,40,96));
 const grass:[number,number,number,number?][]=[];for(const f of feet as unknown as number[][]){const [x,z,,w,d,t]=f,n=Math.round((w+d)*11);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r()*.3,k=1.08+r()*.32,X=Math.cos(a)*(w+.05)*k,Z=Math.sin(a)*(d+.05)*k;grass.push([x+X*Math.cos(t)+Z*Math.sin(t),z-X*Math.sin(t)+Z*Math.cos(t),.26+r()*.34]);}}
 for(let i=0;i<1500;i++){const a=r()*6.283,R=23*Math.sqrt(r()),x=Math.sin(a)*R,z=Math.cos(a)*R;if(Math.abs(R-17.5)<1.1||z>14&&Math.abs(x)<1.8)continue;grass.push([x,z,.2+r()*.24+(R>19.5?.14:0),.07+bank(x,z)]);}
 g.add(tufts(grass,.25));
 /* For the visitors: a rope on low posts, a slanted board with a plan of the ring, lamps in the grass, a few bushes and a bench of oak. */
 const post=new Mason(),rope=new Mason(),lamp=new Mason(),brass=new Mason(),board=new Mason();
 for(let i=0;i<46;i++){const a=(i+.5)/46*Math.PI*2,b=(i+1.5)/46*Math.PI*2,P=(q:number):V3=>[Math.sin(q)*19.1,.5,Math.cos(q)*19.1],p=P(a),n=P(b),open=(v:V3)=>v[2]>0&&Math.abs(v[0])<2;if(open(p))continue;post.rod([p[0],.05,p[2]],[p[0],.58,p[2]],.035,7,.03,true);if(open(n))continue;let l=p;for(let e=1;e<=5;e++){const k=e/5,q:V3=[p[0]+(n[0]-p[0])*k,.5-.13*Math.sin(k*Math.PI),p[2]+(n[2]-p[2])*k];rope.rod(l,q,.014,5);l=q;}}
 for(let i=0;i<18;i++){const a=(i+.5)/18*Math.PI*2,x=Math.sin(a)*17,z=Math.cos(a)*17;post.rod([x,.05,z],[x,.2,z],.1,10,.1,true);lamp.rod([x,.2,z],[x,.215,z],.08,10,.07,true);}
 {const x=4.6,z=21;for(const e of [-.6,.6]){post.box(x+e,.5,z,.09,.9,.09);}const u=(a:number,b:number,o=0):V3=>[x+a,1.02-b*.5+o*.86,z+b*.86+o*.5];/* The board rises to the back. */post.quad(u(-.78,.42),u(.78,.42),u(.78,-.42),u(-.78,-.42));post.quad(u(-.78,-.42,-.06),u(.78,-.42,-.06),u(.78,.42,-.06),u(-.78,.42,-.06));post.quad(u(-.78,.42,-.06),u(.78,.42,-.06),u(.78,.42),u(-.78,.42));board.quad(u(-.7,.35,.008),u(.7,.35,.008),u(.7,-.35,.008),u(-.7,-.35,.008));for(let i=0;i<30;i++)if(stand[i]!=='-'){const a=(i+.5)*STEP,p=(s:number,t:number):V3=>u(-.3+Math.sin(a)*.26+s,Math.cos(a)*.26+t,.014);brass.quad(p(-.018,.012),p(.018,.012),p(.018,-.012),p(-.018,-.012));}for(let i=0;i<7;i++){const w=i?.5-(i*7%3)*.06:.36,h=i?.012:.03,b=-.24+i*.075;brass.quad(u(.12,b+h,.014),u(.12+w,b+h,.014),u(.12+w,b-h,.014),u(.12,b-h,.014));}
  const bx=9.4,bz=19.4,bt=.45;post.box(bx,.5,bz,1.9,.09,.42,bt);for(const e of [-.7,.7])post.box(bx+Math.cos(bt)*e,.25,bz-Math.sin(bt)*e,.12,.42,.34,bt);}
 const wood=planks({color:'#8b7355',wide:.3,gap:0});g.add(post.mesh(wood),rope.mesh(new T.MeshStandardMaterial({color:'#b9a27a',roughness:1}),false),lamp.mesh(shining('#ffcf8a',5,.2),false),board.mesh(new T.MeshStandardMaterial({color:'#e8e2d0',roughness:.6}),false),brass.mesh(new T.MeshStandardMaterial({color:'#4d4a42',roughness:.6}),false));
 const b=bush(),green:T.Matrix4[]=[];for(const [x,z,s] of [[-13,-18,1.1],[-14.2,-17,.8],[15.5,-15.6,1.2],[17,-14.6,.7],[20.6,4,.8],[-20.4,-5,.9],[-11,18.8,.7],[-12,18,.5],[12,19.2,.6]])green.push(put(x,.05,z,x,s,s*.9,s));g.add(many(b.leaves[1],foliage('bush'),green));
 // A small flock grazes the old bank outside the rope; one ewe looks up at the visitors.
 {const flock:[number,number,number,boolean][]=[[-2.35,20.6,1.4,true],[-2.2,21.9,1.7,true],[-2.6,21.2,-1.2,false],[2.6,20.4,1.9,true],[2.75,21.6,-1.5,true],[1.75,21.3,1.4,true]],at=(a:number,R:number,t:number)=>{const x=Math.sin(a)*R,z=Math.cos(a)*R;return put(x,.05+bank(x,z),z,a+t,.95+.1*Math.sin(a*7));};for(const graze of [true,false]){const l=flock.filter(q=>q[3]===graze).map(([a,R,t])=>at(a,R,t));if(l.length)g.add(many(sheep(graze),woolCoat(),l,true));}}
 return {group:g};}
