import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,rooms,shining} from '../stuff';
import {barkOf,foliage,grow} from '../trees';
import {palmTree} from '../palms';
import {petalsOf} from '../blooms';
import {fibre,many,noise,spot,thatchRoof,turned,vapour} from './turned';
import {planks,rock} from './country-kit';
import {TAU,broadLeaves,ferns,frame,jungleTrees,lantern,liana,rocks} from './wilds-kit';

/**
 * A tree house in a giant of the forest: a deck of planks on beams and braces round the trunk, a hut of boards under a roof of palm
 * thatch, a stair of planks that winds round the trunk, a rope ladder, a rope bridge to a lookout on a second tree, and a bucket on
 * a pulley. Lanterns hang on the deck. Front looks to +z; metres.
 */
const DY=5.2;
export function treehouse():Moving{const g=new T.Group(),bark=new Mason(),deck=new Mason(),beam=new Mason(),board=new Mason(),rope=new Mason(),thatch=new Mason(),pane=new Mason(),iron=new Mason(),glow=new Mason(),green=new Mason(),boulders=new Mason(),dark=new Mason();
 // ---- The great tree: a trunk on buttresses that leans a little and parts into limbs; a crown above them.
 const trunk=(x:number,z:number,r0:number,h:number,seed:number)=>bark.sheet(16,40,(i,j)=>{const t=i/16,y=t*h,a=j/40*TAU,f=Math.max(0,Math.cos(a*5+seed))**5*(1-Math.min(1,y/3))**2*1.8+Math.max(0,Math.cos(a*3+seed*2))**7*(1-Math.min(1,y/2.4))**3*1.1,r=r0*(1-.32*t)+f+.04*noise(a*2,y,seed),lx=Math.sin(t*1.6+seed)*.35*t;return [x+lx+Math.cos(a)*r,y-.2,z+Math.sin(a)*r];},(i,j)=>[j/40*r0*6.3,i/16*h]);
 trunk(0,-1,1.05,9.4,1);const tree=grow('twist'),top=[spot(.3,7.6,-1,1.45,.8),spot(-8.2,2.4,-5.4,.95,2)];many(g,tree.bark![1],barkOf(),top);many(g,tree.leaves[1],foliage('leaf'),top);trunk(-8.2,-5.4,.55,3.2,4);
 // ---- The deck: beams on braces from the trunk, planks across them, a railing of posts and rope.
 const DX0=-3.4,DX1=3.6,DZ0=-4.4,DZ1=3.4;for(const x of [-3,-1,1,3])beam.box(x,DY-.2,(DZ0+DZ1)/2,.18,.26,DZ1-DZ0);for(const z of [DZ0+.2,DZ1-.2])beam.box((DX0+DX1)/2,DY-.42,z,DX1-DX0,.22,.2);
 for(let i=0;i<Math.round((DZ1-DZ0)/.21);i++){const z=DZ0+.105+i*.21,cut:[number,number][]=[];if(Math.abs(z+1)<1.1)cut.push([-1.15,1.15]);if(z>-2.6&&z<-.4)cut.push([.2,2.2]);cut.sort((p,q)=>p[0]-q[0]);let x0=DX0;for(const [a,b] of [...cut,[DX1,DX1]] as [number,number][]){if(a>x0+.05)deck.box((x0+a)/2,DY-.03,z,a-x0,.06,.19);x0=Math.max(x0,b);}}
 for(const [x,z] of [[-3,DZ1-.2],[3,DZ1-.2],[-3,DZ0+.2],[3,DZ0+.2]] as const){const t=Math.atan2(x,z+1);beam.rod([x,DY-.3,z],[Math.sin(t)*1.05,DY-2.8,-1+Math.cos(t)*1.05],.09,7);}
 const rail:[number,number][]=[[DX0+.1,-2.3],[DX0+.1,DZ0+.1],[DX1-1,DZ0+.1]],rail2:[number,number][]=[[DX1-.2,DZ0+.1],[DX1-.1,DZ0+.1],[DX1-.1,DZ1-.1],[DX0+.1,DZ1-.1],[DX0+.1,-.9]];for(const l of [rail,rail2])for(let i=1;i<l.length;i++){const [ax,az]=l[i-1],[bx,bz]=l[i],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/1.3));for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;beam.box(x,DY+.5,z,.1,1,.1);}for(const y of [.55,1])rope.rod([ax,DY+y,az],[bx,DY+y,bz],.022,5);}
 // ---- The hut: boards on a frame, two windows with shutters propped open, a door, a thatch roof; a lantern at the door.
 {const x=1.6,z=1.9,w=1.7,d=1.2,H=2.3;for(const [u,v,L,t] of [[0,d,w*2,0],[0,-d,w*2,Math.PI],[w,0,d*2,Math.PI/2],[-w,0,d*2,-Math.PI/2]] as const){const F=frame(x+u,z+v,t);F.box(board,0,DY+H/2,0,L,H,.08);for(const e of [-1,1])F.box(beam,e*(L/2-.06),DY+H/2,.06,.12,H,.12);F.box(beam,0,DY+H-.06,.06,L,.12,.12);}
  const G=frame(x,z+d);G.box(dark,-.6,DY+1,.05,.8,1.9,.02);G.box(beam,-.6,DY+1.98,.08,1,.1,.08);G.box(pane,.75,DY+1.4,.05,.7,.6,.02);{const W=frame(x+w,z,Math.PI/2);W.box(pane,0,DY+1.4,.05,.8,.6,.02);W.box(board,0,DY+1.85,.3,.9,.06,.55);}G.box(board,.75,DY+1.85,.3,.8,.06,.55);rope.rod(G.at(.75,DY+1.82,.56),G.at(.75,DY+1.15,.05),.012,4);
  thatchRoof(thatch,x,z,DY+H-.05,2.35,1.7,.12,.24);lantern(iron,glow,G.at(-1.35,DY+1.55,.28),0,false);iron.rod(G.at(-1.35,DY+2.05,.05),G.at(-1.35,DY+2.05,.28),.02,5);}
 // ---- The stair that winds round the trunk, plank by plank, with a rope to hold.
 const steps=24,A0=.3-TAU;for(let i=0;i<steps;i++){const a=A0+(i+1)/steps*TAU,y=(i+1)*DY/(steps+.5),r=1.05*(1-.32*y/9.4)+.02,c=Math.cos(a),s=Math.sin(a);const F=frame(c*(r+.55),-1+s*(r+.55),Math.PI/2-a);F.box(deck,0,y-.03,0,.34,.06,1.1);beam.rod(F.at(0,y-.06,-.5),F.at(0,y-.55,-.5),.04,5);if(i%2===0){beam.rod(F.at(0,y,.5),F.at(0,y+1,.5),.035,5);}}
 {let q:V3|null=null;for(let i=0;i<=steps;i+=2){const a=A0+(i+1)/steps*TAU,y=(i+1)*DY/(steps+.5)+1,r=1.05*(1-.32*y/9.4)+.02+1.05;const p:V3=[Math.cos(a)*r,y,-1+Math.sin(a)*r];if(q)rope.rod(q,p,.022,5);q=p;}}
 // ---- A rope ladder at the back; a rope bridge to the lookout on the second tree; a bucket on its pulley.
 for(const e of [-1,1])rope.rod([DX1-.6+e*.25,DY,DZ0+.05],[DX1-.6+e*.25,.1,DZ0+.35],.025,5);for(let i=1;i<17;i++){const y=DY-i*.31,z=DZ0+.05+.3*i/17;beam.box(DX1-.6,y,z,.55,.05,.06);}
 {const L=[[-8.2,4,-5.4]] as const,[lx,ly,lz]=L[0];turned(deck,[[.6,ly-.05],[1.6,ly-.05],[1.6,ly+.05],[.6,ly+.05]],{x:lx,z:lz,sides:20});for(let i=0;i<8;i++){const a=i/8*TAU;beam.rod([lx+Math.cos(a)*1.5,ly,lz+Math.sin(a)*1.5],[lx+Math.cos(a)*1.5,ly+1,lz+Math.sin(a)*1.5],.05,5);beam.rod([lx+Math.cos(a)*1.4,ly-.05,lz+Math.sin(a)*1.4],[lx+Math.cos(a)*.6,ly-1.6,lz+Math.sin(a)*.6],.06,5);}for(let i=0;i<24;i++){const a=i/24*TAU,b=(i+1)/24*TAU;if(i>=1&&i<=3)continue;rope.rod([lx+Math.cos(a)*1.5,ly+1,lz+Math.sin(a)*1.5],[lx+Math.cos(b)*1.5,ly+1,lz+Math.sin(b)*1.5],.02,4);}
  const A:V3=[DX0,DY,-1.6],B:V3=[lx+1.45,ly,lz+.55],n=22,at=(t:number,dy=0,o=0):V3=>{const dx=B[0]-A[0],dz=B[2]-A[2],l=Math.hypot(dx,dz);return [A[0]+dx*t-dz/l*o,A[1]+(B[1]-A[1])*t-.55*4*t*(1-t)+dy,A[2]+dz*t+dx/l*o];};for(let i=0;i<n;i++){const t=(i+.5)/n,p=at(t),q=at(t+.01);board.box(p[0],p[1],p[2],.18,.04,.95,Math.atan2(-(q[2]-p[2]),q[0]-p[0])+Math.PI/2);}
  for(const o of [-.5,.5]){for(let i=0;i<n;i++){rope.rod(at(i/n,-.03,o),at((i+1)/n,-.03,o),.02,4);rope.rod(at(i/n,1,o*1.1),at((i+1)/n,1,o*1.1),.022,4);if(i%2===0)rope.rod(at(i/n,-.03,o),at(i/n,1,o*1.1),.01,3);}}}
 {const p:V3=[DX0-.9,DY+1.2,2.2];beam.rod([DX0+.1,DY+1.4,2.2],[p[0]-.1,DY+1.4,2.2],.07,6);turned(iron,[[.09,DY+1.25],[.09,DY+1.35]],{x:p[0],z:p[2],sides:10});rope.rod([p[0],DY+1.25,p[2]],[p[0],1.1,p[2]],.012,4);turned(board,[[0,.62],[.17,.62],[.2,1.02],[.21,1.04],[0,1.04]],{x:p[0],z:p[2],sides:14});iron.rod([p[0]-.2,1.04,p[2]],[p[0],1.1,p[2]],.008,3);iron.rod([p[0]+.2,1.04,p[2]],[p[0],1.1,p[2]],.008,3);}
 // ---- The forest round it: palms, rain trees, ferns, broad leaves, lianas, rocks and a drift of mist.
 jungleTrees(g,[[13.6,-10,1.1],[-15.4,-2,1],[15,1.6,.9]]);for(const p of palmTree())many(g,p.geometry,p.material as T.Material,[spot(9,0,2,.9,1),spot(-11,0,-12,1,2),spot(5,0,-12.6,.85,3)]);
 ferns(g,[[-4.6,4.4,1.8],[4.8,5.4,1.6],[-6,-1,2.1],[6.4,-3.4,2],[-2,-7,2.2],[3,-7.6,1.8],[-10.6,0,1.7],[10.6,-4,1.9],[-12.6,-6,2],[2,9,1.4],[-3,10.4,1.5]]);
 many(g,broadLeaves(),petalsOf(),[[-5.6,6.6,1.4],[6.6,7,1.5],[-8.4,2.6,1.6],[8.6,-8,1.5],[-4.4,-9.6,1.4],[12,4.6,1.3],[-12,-2,1.4]].map(([x,z,k])=>spot(x,.02,z,k,x+z)),false);
 for(let k=0;k<7;k++){const a=k*.9+.4,s:V3=[Math.cos(a)*3.4,13,-1+Math.sin(a)*3.4];liana(green,s,[s[0]*1.3,DY+1.6+k%3,s[2]*1.3-1],1,.03);}rocks(boulders,[[-6,9.6,1.2,.9],[9.4,7,1,.8],[-13,12.6,1.4,1.1]]);
 const mist=vapour(Array.from({length:16},(_,i)=>{const a=i*2.4,r=7+(i%4)*2.6;return {from:[Math.cos(a)*r,1.1,Math.sin(a)*r] as V3,drift:[.15,.03,.1] as V3,size:2,grow:2.2,life:16+i%5};}),{color:'#e8efe9',thick:.18});g.add(mist.mesh);
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 add(bark,barkOf());add(deck,planks({color:'#8e6a46',wide:.19,worn:.35,bare:'#7d7466'}));add(beam,laid('wood',1.2,'#7a5a3e',.85));add(board,planks({color:'#9a7550',wide:.16,worn:.3}));add(rope,new T.MeshStandardMaterial({color:'#a68a5c',roughness:.95}));add(thatch,fibre());add(pane,rooms({wide:.7,high:.6,deep:2,awake:1}),false);
 add(iron,new T.MeshStandardMaterial({color:'#2a2d30',roughness:.5,metalness:.6}));add(glow,shining('#ffc27a',6,.4),false);add(green,new T.MeshStandardMaterial({color:'#3f5a2a',roughness:.85}));add(boulders,rock({color:'#8d8b7c',moss:.9,lichen:.4,bump:.06,grain:1.2}));add(dark,new T.MeshStandardMaterial({color:'#1c1410',roughness:1}),false);
 return {group:g,tick:t=>{mist.time.value=t;}};}
