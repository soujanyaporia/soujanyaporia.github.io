import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {barkOf,bush,foliage,grow} from '../trees';
import {crafted} from './homes-parts';
import {dice,many,Mason,meadow as ground,planks,put,slates,tufts} from './country-kit';
import {along,bar,blooms,lampGlass,lantern,postLamp,scatter,spikes} from './farlands-kit';

/**
 * A wildflower meadow for picnics: a white timber bandstand of eight sides with a bell-shaped roof and a finial, wooden picnic
 * tables, chequered blankets with wicker hampers, long grass full of poppies, cornflowers and daisies, and an old oak for shade.
 * Front to +z; metres.
 */
const R=2.7,EAVE=3.2,FLOOR=.55;
export function meadow():Moving{const g=new T.Group(),r=dice(97),white=new Mason(true),roof=new Mason(),under=new Mason(),wood=new Mason(true),deck=new Mason(true),iron=new Mason(),glow=new Mason(),cloth=new Mason(),wicker=new Mason(),gold=new Mason();
 // ---- The bandstand: a plinth with steps, a boarded floor, eight posts with brackets, a rail between them, a bell roof.
 const oct=(a:number,q:number):[number,number]=>{const m=Math.PI/4,k=Math.cos(Math.PI/8)/Math.cos((((a+Math.PI/8)%m)+m)%m-Math.PI/8);return [Math.sin(a)*q*k,Math.cos(a)*q*k];},S=8,A=(i:number)=>(i+.5)/S*Math.PI*2;
 for(let i=0;i<S;i++){const a=A(i),b=A(i+1),[x0,z0]=oct(a,R+.25),[x1,z1]=oct(b,R+.25);white.quad([x0,0,z0],[x1,0,z1],[x1,FLOOR,z1],[x0,FLOOR,z0]);deck.quad([x0,FLOOR,z0],[x1,FLOOR,z1],[0,FLOOR,0],[0,FLOOR,0],[x0,z0,x1,z1]);for(const y of [.12,.32])white.box((x0+x1)/2,y,(z0+z1)/2,Math.hypot(x1-x0,z1-z0),.04,.02,Math.atan2(-(z1-z0),x1-x0));}
 for(let k=0;k<3;k++){const y=FLOOR*(k+1)/3.4,z=R*Math.cos(Math.PI/8)+.25+(2-k)*.32+.16;deck.box(0,y/2,z,1.7,y,.34);}
 for(let i=0;i<S;i++){const a=A(i),[x,z]=oct(a,R),[xn,zn]=oct(A(i+1),R);white.rod([x,FLOOR,z],[x,EAVE,z],.07,10);white.box(x,FLOOR+.08,z,.2,.16,.2,a);white.box(x,EAVE-.05,z,.2,.12,.2,a);
  const t=Math.atan2(-(zn-z),xn-x),L=Math.hypot(xn-x,zn-z);bar(white,[x,EAVE-.12,z],[xn,EAVE-.12,zn],.1,.18);
  for(const k of [.12,.88]){const p:V3=[x+(xn-x)*k,EAVE-.21,z+(zn-z)*k];bar(white,p,[x+(xn-x)*(k<.5?0:1),EAVE-.62,z+(zn-z)*(k<.5?0:1)],.05,.05);}
  if(i===S-1)continue;
  bar(white,[x,FLOOR+.95,z],[xn,FLOOR+.95,zn],.1,.06);bar(white,[x,FLOOR+.12,z],[xn,FLOOR+.12,zn],.08,.05);const n=Math.round(L/.14);for(let j=1;j<n;j++){const k=j/n;white.box(x+(xn-x)*k,FLOOR+.53,z+(zn-z)*k,.04,.78,.04,t);}}
 const bell=(t:number)=>({q:(R+.55)*(1-t)**1.7+.06*t,y:EAVE+.1+t*2.4});
 roof.sheet(64,14,(i,j)=>{const a=i/64*Math.PI*2,{q,y}=bell(j/14),[x,z]=oct(a,q);return [x,y,z];},(i,j)=>[i/64*Math.PI*2*(R+.5),j/14*2.8]);
 under.sheet(64,1,(i,j)=>{const a=i/64*Math.PI*2,[x,z]=oct(a,j?.2:R+.55);return [x,j?EAVE+.6:EAVE+.08,z];},(i,j)=>[i,j],true);
 for(let i=0;i<S;i++){const [x0,z0]=oct(A(i),R+.58),[x1,z1]=oct(A(i+1),R+.58);bar(white,[x0,EAVE,z0],[x1,EAVE,z1],.04,.22);}
 gold.rod([0,EAVE+2.45,0],[0,EAVE+2.7,0],.06,10,.04);gold.rod([0,EAVE+2.7,0],[0,EAVE+2.95,0],.12,12,.0,true);iron.rod([0,EAVE+2.95,0],[0,EAVE+3.4,0],.015,6);
 {const y=EAVE-.55;iron.rod([0,EAVE+.6,0],[0,y+.5,0],.012,5);lantern(iron,glow,0,y,0);}
 // ---- Picnic tables of thick boards on crossed legs, blankets with hampers on the grass.
 const table=(x:number,z:number,turn:number)=>{const p=along(x,z,turn);for(let i=0;i<5;i++){const c=p(0,.74,-.3+i*.15);wood.box(c[0],c[1],c[2],1.9,.045,.14,turn);}for(const e of [-1,1]){for(let i=0;i<2;i++){const c=p(0,.44,e*(.62+i*.13));wood.box(c[0],c[1],c[2],1.9,.045,.12,turn);}const u=e*.7;bar(wood,p(u,0,-.72),p(u,.72,.12),.06,.11);bar(wood,p(u,0,.72),p(u,.72,-.12),.06,.11);bar(wood,p(u,.4,-.85),p(u,.4,.85),.06,.1);}bar(wood,p(-.7,.4,0),p(.7,.7,0),.05,.08);};
 for(const [x,z,t] of [[-7.4,5.6,.35],[7.6,6.2,-.4],[-8.8,-4,1.2],[9.2,-3.2,-1.4]] as const)table(x,z,t);
 const blanket=(x:number,z:number,turn:number,w=1.8,d=1.5)=>{const p=along(x,z,turn);cloth.sheet(12,10,(i,j)=>{const u=(i/12-.5)*w,o=(j/10-.5)*d,edge=Math.max(Math.abs(u)/w,Math.abs(o)/d)*2,c=p(u,.11+.02*Math.sin(u*7+o*5)*(edge>.9?0:1)-.03*Math.max(0,edge-.92)*10,o);return c;},(i,j)=>[i/12*w,j/10*d]);
  const h=p(w*.3,.11,-d*.2);wicker.box(h[0],h[1]+.16,h[2],.48,.3,.32,turn+.2);wicker.box(h[0],h[1]+.33,h[2],.5,.04,.34,turn+.2);const c0=p(w*.3-.12,.38,-d*.2),c1=p(w*.3+.12,.38,-d*.2);bar(wicker,c0,[ (c0[0]+c1[0])/2,.55,(c0[2]+c1[2])/2],.025,.02);bar(wicker,[(c0[0]+c1[0])/2,.55,(c0[2]+c1[2])/2],c1,.025,.02);};
 blanket(-3.8,8.6,.25);blanket(4.6,9.4,-.5,1.6,1.4);blanket(-1.4,-8.8,2.9);
 // ---- An old oak for shade, hedges at the back, lamps, the meadow itself in flower.
 const oak=grow('round'),at=[put(9.6,.05,-8.6,.4,1.35)];g.add(many(oak.bark![0],barkOf(),at,true),many(oak.leaves[0],foliage('leaf'),at,true));
 const hedge:T.Matrix4[]=[];for(let a=2.1;a<Math.PI*2-2.1;a+=.09){const q=15.4+(r()-.5)*.4,k=1.1+r()*.3;hedge.push(put(Math.sin(a)*q,-.05,Math.cos(a)*q,r()*6,k,1.3+r()*.4,k));}
 postLamp(wood,iron,glow,-1.6,12.8,Math.PI/2);postLamp(wood,iron,glow,2.3,6.8,-Math.PI/2);
 g.add(ground(16,`float d=abs(p.x+.4*sin(p.y*.3));return max(smoothstep(1.1,.7,d)*step(${(R+1.2).toFixed(1)},p.y),smoothstep(${(R+1.4).toFixed(1)},${(R+.9).toFixed(1)},length(p)))*.75;`,undefined,26,84));
 const open=(x:number,z:number)=>Math.hypot(x,z)>R+1.3&&!(Math.abs(x+.4*Math.sin(z*.3))<1.2&&z>0),grass:[number,number,number][]=[];for(const [x,z] of scatter(1300,0,15.4,open,5))grass.push([x,z,.4+r()*.45]);g.add(tufts(grass,.35));
 const pick=['#c7261c','#c7261c','#f6f3ea','#f6f3ea','#f6f3ea','#f2c41c','#4b6fd0','#d9a0c4'];g.add(blooms(scatter(900,0,15.3,open,8).map(([x,z])=>[x,z,pick[Math.floor(r()*pick.length)],1.2+r()*.6,.06+r()*.3] as [number,number,string,number,number])),spikes(scatter(120,4,15,open,11).map(([x,z])=>[x,z,r()<.5?'#8a5cc0':'#d46aa0',.7+r()*.4] as [number,number,string,number])));
 // ---- Materials.
 const check=crafted('gingham','vec2 q=vAt*5.;float a=step(.5,fract(q.x)),b=step(.5,fract(q.y));c=mix(vec3(.93,.92,.88),vec3(.72,.1,.1),(a+b)*.5)*(.9+.12*fb3(vOwn*20.));ro=.9;',{rough:.9,side:T.DoubleSide}),weave=crafted('wicker','float w=sin(vOwn.x*90.+sin(vOwn.y*90.)*1.5)*sin(vOwn.y*90.+vOwn.z*90.);c=vec3(.55,.4,.22)*(.75+.3*w);ro=.8;bump=w*.004;',{rough:.8});
 g.add(white.mesh(planks({color:'#eeebe3',wide:.12,worn:.15,bare:'#b1a99b'})),roof.mesh(slates({color:'#3f5a52',wide:.2,high:.18,moss:.2,vary:.3})),under.mesh(planks({color:'#e4e0d6',wide:.1}),false),deck.mesh(planks({color:'#9c8a70',wide:.12,worn:.25})),wood.mesh(planks({color:'#8f7a60',wide:.14,worn:.3})),iron.mesh(new T.MeshStandardMaterial({color:'#24282a',roughness:.5,metalness:.7})),glow.mesh(lampGlass(),false),cloth.mesh(check,false),wicker.mesh(weave),gold.mesh(new T.MeshStandardMaterial({color:'#c9a24a',roughness:.3,metalness:.9})),many(bush().leaves[0],foliage('bush'),hedge,true));
 return {group:g};}
