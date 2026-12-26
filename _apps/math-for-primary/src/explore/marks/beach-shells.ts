import * as T from 'three';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {plates,polish,shining} from '../stuff';
import {at,bench,coat,crafted,lamp,Mason,planks,TAU} from './homes-parts';
import {gull,gullCoat} from './coast-kit';
import {tufts} from './country-kit';
import {turned,washed} from './turned';
import {beachSand,dice,many,sheetToward,spot,walk} from './shores-kit';

/**
 * The giant shell: a scallop four and a half metres long, cast and painted like the real thing, lies open on a round stage of
 * pale stone. The lower half is a ribbed bowl, the upper half stands raised on its hinge with its two ears, and both are lined with
 * mother-of-pearl. A pearl as big as a child rests inside. Around it: a walk of boards, a garden of crushed shell with real-sized
 * shells, benches, low lamps, dune grass and palms. The front looks to +z; all measures are metres.
 */
const R=12.2,PY=.6,HY=.8,HZ=-3.6,RV=5.1,TM=1.2,N=17,TH=.15;
export function shells():Moving{const g=new T.Group(),r=dice(9),sand=new Mason(),stone=new Mason(),outer=new Mason(),inner=new Mason(),deck=new Mason(),beam=new Mason(),steel=new Mason(),bulbs=new Mason(),gravel=new Mason(),small=new Mason(),art=new Mason();
 const ground=(x:number,z:number)=>.03+.03*(.5+.5*Math.sin(x*.6+z*.8));
 sand.sheet(36,120,(i,j)=>{const a=j/120*TAU,q=R*i/36,x=Math.sin(a)*q,z=Math.cos(a)*q;return [x,ground(x,z),z];},(i,j)=>[i,j]);
 // ---- The stage: three round steps of pale stone.
 turned(stone,[[5.95,.0],[5.95,.2],[5.62,.2],[5.62,.4],[5.3,.4],[5.3,PY],[0,PY]],{sides:96});
 // ---- One half of the scallop, from its hinge: radial ribs, lines of growth, a cupped bowl, a rim with thickness.
 const rim=(t:number)=>RV*(1-.05*(t/TM)**4)*(1-.18*Math.max(0,Math.abs(t)/TM-.8)**1.2*0),
  rib=(q:number,t:number)=>{const k=q/RV;return (.11*k**.7)*(.5+.5*Math.cos(N*t*Math.PI/TM))**1.4+.012*Math.sin(q*9)*k;},
  cup=(q:number)=>.9*(q/RV-.45)**2;
 const valve=(up:boolean,open:number)=>{const c=Math.cos(open),s=Math.sin(open),place=(x:number,y:number,z:number):V3=>{/* y and z from the hinge, turned up about the hinge line. */return [x,HY+y*c+z*s,HZ-y*s+z*c];},nr=40,nt=96,
   P=(i:number,j:number,o:number):V3=>{const t=(j/nt*2-1)*TM,q=Math.max(.02,rim(t)*i/nr),y=(cup(q)+rib(q,t)-o)*(up?-1:1);return place(Math.sin(t)*q,y,Math.cos(t)*q);},
   n:V3=up?[0,-c,s]:[0,1,0];
  sheetToward(inner,nr,nt,(i,j)=>P(i,j,0),(i,j)=>[i/nr*RV,j/nt*TM*2*RV*.6],n);sheetToward(outer,nr,nt,(i,j)=>P(i,j,TH+.08*(i/nr)),(i,j)=>[i/nr*RV,j/nt],[-n[0],-n[1],-n[2]]);
  // The lip: a band from the lining round to the outside.
  for(let j=0;j<nt;j++){const a=P(nr,j,0),b=P(nr,j+1,0),d=P(nr,j,TH+.08),e=P(nr,j+1,TH+.08);const mid=(j+.5)/nt*2-1,out:V3=place(Math.sin(mid*TM),0,Math.cos(mid*TM));const f=(p:V3,q:V3,w:V3,v:V3)=>{const u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],k=[v[0]-p[0],v[1]-p[1],v[2]-p[2]],x=[u[1]*k[2]-u[2]*k[1],u[2]*k[0]-u[0]*k[2],u[0]*k[1]-u[1]*k[0]],o=[out[0],out[1]-HY,out[2]-HZ];x[0]*o[0]+x[1]*o[1]+x[2]*o[2]>0?outer.quad(p,q,w,v):outer.quad(v,w,q,p);};f(a,b,e,d);}
  // The two ears at the hinge, flat and finely ribbed, and the hinge itself.
  for(const e of [-1,1]){const E=(u:number,v:number,o:number):V3=>place(e*u,(up?-1:1)*(.04-o),v);for(const [o,m] of [[0,inner],[TH,outer]] as const)sheetToward(m,6,6,(i,j)=>{const k=i/6,w=1.25*(j/6);return E(w*(1-.25*k),k*.95+w*.12*k,o);},(i,j)=>[i*.2,j*.2],(up?[0,-c*(o?-1:1),s*(o?-1:1)]:[0,o?-1:1,0]) as V3);}
  return place;};
 valve(false,0);const lid=valve(true,1.08);
 {const p=[0,HY-.05,HZ] as V3;outer.rod([-1.3,p[1],p[2]-.02],[1.3,p[1],p[2]-.02],.12,12,.12);}
 // ---- The pearl, resting in the bowl.
 const pearl=new T.Mesh(new T.SphereGeometry(.68,48,32),polish(new T.MeshPhysicalMaterial({color:'#f3eee8',roughness:.14,metalness:0,clearcoat:1,clearcoatRoughness:.08,iridescence:.75,iridescenceIOR:1.6,iridescenceThicknessMinimum:200,iridescenceThicknessMaximum:520,sheen:.5,sheenColor:new T.Color('#f6e6ff'),envMapIntensity:1.4})));pearl.position.set(.25,HY+cup(2.2)+.66,HZ+2.2);pearl.castShadow=true;g.add(pearl);
 // ---- The walk of boards from the front to the steps, the garden of crushed shell, benches, low lamps, a board with pictures.
 walk(deck,beam,0,R-.3,0,5.9,1.6,.2,ground,1.8);
 const beds:[number,number,number][]=[[-7.4,4.2,2.3],[7.6,3.6,2.1],[-6.4,-6.6,2.6],[6.8,-6.2,2.4]];for(const [x,z,q] of beds){turned(stone,[[q+.18,.02],[q+.18,.24],[q,.24],[q,.18],[0,.18]],{x,z,sides:40});gravel.sheet(1,40,(i,j)=>{const a=j/40*TAU,k=i?q-.01:0;return [x+Math.sin(a)*k,.2+(1-i)*.06,z+Math.cos(a)*k];},(i,j)=>[i,j]);}
 const shellsAt:T.Matrix4[]=[],cones:T.Matrix4[]=[],grass:[number,number,number,number][]=[];for(const [x,z,q] of beds){for(let i=0;i<9;i++){const a=r()*TAU,k=Math.sqrt(r())*(q-.35);shellsAt.push(spot(x+Math.sin(a)*k,.22,z+Math.cos(a)*k,.6+r()*.7,r()*TAU,-.15+r()*.3));}for(let i=0;i<4;i++){const a=r()*TAU,k=Math.sqrt(r())*(q-.4);cones.push(spot(x+Math.sin(a)*k,.24,z+Math.cos(a)*k,.7+r()*.6,r()*TAU,1.35,r()));}for(let i=0;i<7;i++){const a=r()*TAU,k=Math.sqrt(r())*(q-.3);grass.push([x+Math.sin(a)*k,z+Math.cos(a)*k,.5+r()*.4,.2]);}}
 for(let i=0;i<90;i++){const a=r()*TAU,q=9.6+r()*2.4,x=Math.sin(a)*q,z=Math.cos(a)*q;if(Math.abs(x)<1.6&&z>0)continue;grass.push([x,z,.6+r()*.8,ground(x,z)-.03]);}
 for(const a of [.95,-.95,2.3,-2.3]){const x=Math.sin(a)*8.6,z=Math.cos(a)*8.6;bench(beam,steel,x,z,a+Math.PI,ground(x,z),1.8);}
 for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,x=Math.sin(a)*6.4,z=Math.cos(a)*6.4;turned(steel,[[.09,ground(x,z)],[.08,ground(x,z)+.55],[.11,ground(x,z)+.58],[.11,ground(x,z)+.64],[0,ground(x,z)+.66]],{x,z,sides:14});bulbs.rod([x,ground(x,z)+.46,z],[x,ground(x,z)+.56,z],.083,14);}
 lamp(steel,bulbs,-1.5,10.6,3.1,ground(-1.5,10.6));lamp(steel,bulbs,1.5,10.6,3.1,ground(1.5,10.6));
 {const x=3.2,z=8.8,y=ground(x,z),t=-.35,P=(u:number,h:number):V3=>[x+u*Math.cos(t),y+h,z-u*Math.sin(t)];{const o=(q:V3):V3=>[q[0]+Math.sin(t)*.035,q[1],q[2]+Math.cos(t)*.035];art.quad(o(P(-.8,.7)),o(P(.8,.7)),o(P(.8,1.6)),o(P(-.8,1.6)),[0,0,1,1]);}for(const u of [-.86,.86])steel.rod(P(u,-.3),P(u,1.65),.035,8);steel.box(...P(0,1.15),1.76,1.0,.05,t);}
 // ---- Small shells for the garden: a scallop and a turret shell.
 {const nr=8,nt=18;small.sheet(nr,nt,(i,j)=>{const t=(j/nt*2-1)*1.1,q=.06*i/nr,y=.025*(q/.06)**2*0+.012*(.5+.5*Math.cos(9*t*2.86))*(q/.06)+.02*(1-(q/.06)**2);return [Math.sin(t)*q,y,Math.cos(t)*q-.03];},(i,j)=>[i,j]);}
 const cone=new Mason();turned(cone,Array.from({length:14},(_,i):[number,number]=>[Math.max(.001,.035*(1-i/13)**1.1*(1+.12*Math.sin(i*2.6))),i/13*.12]),{sides:12,soft:true});
 // ---- Palms at the back and gulls on the raised shell and the stage.
 const palms=[spot(-8.8,0,-7.8,.6,1,.08,-.06),spot(9.2,0,-7.2,.66,2,-.07,.05),spot(-10.6,0,-1.2,.55,3,.05,.1)];
 const top=lid(0,-(cup(RV*.98)+.02),RV*.98);const birds=[at(top[0]-.4,top[1]+.02,top[2],1,.4),at(4.4,PY,1.6,1,-1),at(-3.2,.4,-4.3,1,2.2)];
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size){const o=m.mesh(k,s);g.add(o);return o;}return null;};
 add(sand,beachSand('#e6d1a2','(1.-smoothstep(5.9,6.8,length(q)))*.8+(1.-smoothstep(.6,2.,abs(q.x)))*step(5.9,q.y)'),false);add(stone,washed(plates({color:'#d8ccb6',wide:1.1,high:.6,rough:.82,metal:0,joint:.007}),.2,2.5,.5));
 add(outer,washed(crafted('scallop',`float k=vAt.x/${RV.toFixed(2)},t=vAt.y;float band=.5+.5*sin(t*${(N*2).toFixed(1)}*3.1416),gf=vAt.x*22.+fb3(vOwn*2.)*3.,grow=(.5+.5*sin(gf))*(1.-smoothstep(.25,.9,fwidth(gf)));c=mix(vec3(.93,.78,.62),vec3(.83,.42,.3),smoothstep(.3,.9,band)*(.35+.65*k));c=mix(c,c*vec3(.86,.8,.76),grow*.35);c*=.88+.16*fb3(vOwn*5.);c=mix(c,vec3(.95,.92,.86),smoothstep(.7,.95,n3(vOwn*1.3))*.4);ro=.72;bump=grow*.006+fb3(vOwn*14.)*.004;`),.6,5.5,.7));
 add(inner,polish(new T.MeshPhysicalMaterial({color:'#f0dcd4',roughness:.2,metalness:0,clearcoat:.8,clearcoatRoughness:.15,iridescence:.85,iridescenceIOR:1.5,iridescenceThicknessMinimum:180,iridescenceThicknessMaximum:600,sheen:.4,sheenColor:new T.Color('#e8d8ff'),envMapIntensity:1.3})));
 add(deck,planks({color:'#ac8a66',wide:.14,long:3,gap:.01,worn:.45}));add(beam,planks({color:'#8d7760',wide:.16,long:3,gap:.004,worn:.6}));add(steel,coat('#8e969a',.35,.75));add(bulbs,shining('#ffdcaa',6,.3),false);add(gravel,crafted('crushed shell',`vec2 q=vOwn.xz*34.;float h=h1(floor(q)),k=h1(floor(q)+7.);c=mix(vec3(.93,.9,.84),vec3(.82,.66,.58),step(.7,h))*(.8+.3*k);c*=1.-.25*step(.85,fract(q.x))*step(.15,fract(q.y));ro=.85;bump=k*.004;`),false);
 add(art,crafted('shell pictures',`vec2 p=vAt*vec2(4.,2.);vec2 f=fract(p)-.5;float id=h1(floor(p)),a=atan(f.x,-f.y),rr=length(f);float fan=step(rr,.34)*step(abs(a),1.1)*(.6+.4*step(.5,fract(a*4.)));c=mix(vec3(.13,.33,.42),mix(vec3(.95,.8,.6),vec3(.92,.5,.4),id),fan);ro=.6;`),false);
 many(g,small.mesh(new T.Material()).geometry,coat('#efd9c8',.5),shellsAt,false);many(g,cone.mesh(new T.Material()).geometry,coat('#d6b08c',.45),cones,false);g.add(tufts(grass,.5));for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms,true);many(g,gull(),gullCoat(),birds,true);
 return {group:g};}
