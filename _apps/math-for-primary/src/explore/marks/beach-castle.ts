import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {DAY} from '../alive';
import {polish,shining} from '../stuff';
import {ripples} from '../../game3d/real/kit';
import {at,canvas,coat,crafted,fused,lamp,Mason,planks,TAU,windy} from './homes-parts';
import {side} from './homesc-parts';
import {gull,gullCoat} from './coast-kit';
import {stairs,turned} from './turned';
import {bar,beachSand,dice,drip,many,packed,parasol,sculpt,smooth,spot,towel} from './shores-kit';

/**
 * The great sand castle: a sculpture of packed wet sand on a mound inside its own moat. Four towers cast from stacked buckets with
 * drip spires, walls carved into courses with arrow slits and a walk behind the battlements, a gate under a round arch, and a tall
 * keep with arched windows and a turret. Outside the rope that keeps it safe lie the sculptors' things and the children's castles.
 * The front looks to +z; all measures are metres.
 */
const R=15.6,TOP=1.0,WALL=3.0,Q=3.6,TH=.7;
const se=(x:number,z:number)=>(Math.abs(x)**4+Math.abs(z)**4)**.25,
 lift=(d:number)=>d<5.6?.03+(TOP-.03)*(1-smooth(5,5.6,d)):d<7.6?.03+.35*smooth(6.7,7.6,d):.03+.35*(1-smooth(7.6,9.2,d)),
 ground=(x:number,z:number)=>lift(se(x,z))+.03*(.5+.5*Math.sin(x*.8+z*.55))*smooth(9.5,11,Math.hypot(x,z))*(1-smooth(14,15.4,Math.hypot(x,z)));
export function castle():Moving{const g=new T.Group(),r=dice(5),sand=new Mason(),body=new Mason(),mould=new Mason(),dark=new Mason(),water=new Mason(),wood=new Mason(),rope=new Mason(),blue=new Mason(),orange=new Mason(),green=new Mason(),red=new Mason(),steel=new Mason(),glow=new Mason(),bulbs=new Mason();
 // ---- The ground: rings that follow the rounded square of the moat near the middle and become a circle at the edge.
 const ring=(a:number,s:number):V3=>{const c=Math.cos(a),n=Math.sin(a),k=(Math.abs(c)**4+Math.abs(n)**4)**.25,q=s/(k+(1-k)*smooth(9.2,R,s)),x=c*q,z=n*q;return [x,ground(x,z),z];};
 sand.sheet(78,160,(i,j)=>ring(-j/160*TAU,R*(i/78)),(i,j)=>[i,j]);
 // The moat: still sea water between the mound and the heaped-up bank.
 {const wv=(a:number,d:number):V3=>{const c=Math.cos(a),n=Math.sin(a),k=(Math.abs(c)**4+Math.abs(n)**4)**.25;return [c*d/k,.16,n*d/k];};water.sheet(2,160,(i,j)=>wv(-j/160*TAU,5.42+i/2*1.75),(i,j)=>{const p=wv(-j/160*TAU,5.42+i/2*1.75);return [p[0],p[2]];});}
 // ---- Four towers, each cast from two buckets one on the other, a crown of battlements and a drip spire.
 const towerTop=4.55;for(const [x,z] of [[-Q,-Q],[Q,-Q],[-Q,Q],[Q,Q]] as const){turned(body,[[1.2,TOP-.05],[1.12,2.85],[1.2,2.9],[1.2,3.02],[.98,3.06],[.9,towerTop]],{x,z,sides:40});turned(body,[[.9,towerTop],[.6,towerTop]],{x,z,sides:40});
  for(let i=0;i<8;i++){const a=i/8*TAU+.2;body.box(x+Math.sin(a)*.78,towerTop+.24,z+Math.cos(a)*.78,.38,.5,.26,a);}turned(body,drip(.42,towerTop,1.4+r()*.3,8),{x,z,sides:20,soft:true});
  for(const a of [Math.atan2(x,z)+.5,Math.atan2(x,z)-.5]){dark.box(x+Math.sin(a)*1.1,2.2,z+Math.cos(a)*1.1,.11,.62,.06,a);dark.box(x+Math.sin(a)*.93,3.85,z+Math.cos(a)*.93,.1,.45,.06,a);}}
 // ---- The walls: carved courses, arrow slits right through, battlements, a walk on top; the gate in the front wall.
 const gate:[number,number,number,number]=[-.66,.66,TOP,2.78];for(const t of [0,Math.PI/2,Math.PI,-Math.PI/2]){const out=side(Math.sin(t)*(Q+TH/2),Math.cos(t)*(Q+TH/2),t),inn=side(Math.sin(t)*(Q-TH/2),Math.cos(t)*(Q-TH/2),t+Math.PI),front=t===0,U=2.75;
  const slits:[number,number,number,number][]=(front?[-1.75,1.75]:[-1.5,0,1.5]).map(u=>[u-.07,u+.07,1.75,2.45]);
  out.holes(body,-U,U,TOP,WALL,front?[...slits,gate]:slits,TH);inn.holes(body,-U,U,TOP,WALL,(front?[...slits,gate]:slits).map(([a,b,c,d])=>[-b,-a,c,d] as [number,number,number,number]),0);
  if(front){out.arch(body,-.66,.66,2.12,.66,2.78,TH);inn.arch(body,-.66,.66,2.12,.66,2.78,0);out.band(body,-.66,.66,2.12,.66,.16,0,.07);}
  body.quad(out.at(-U,WALL),out.at(U,WALL),inn.at(-U,WALL),inn.at(U,WALL));
  for(let i=0;i<7;i++){const u=-2.7+i*.9;out.block(body,u-.21,u+.21,WALL,WALL+.48,-.24,.02);}out.block(body,-U,U,WALL-.04,WALL+.06,0,.08);inn.block(body,-U,U,WALL,WALL+.14,-.02,.12);}
 // ---- The keep: a square tower that narrows a little, arched windows and a door, battlements, a round turret with a pointed cap.
 const K=1.55,KT=6.5;for(const t of [0,Math.PI/2,Math.PI,-Math.PI/2]){const f=side(Math.sin(t)*K,Math.cos(t)*K,t),win:[number,number,number,number][]=[[-.26,.26,3.55,4.45],[-.26,.26,5.15,5.9]],door:[number,number,number,number][]=t===0?[[-.48,.48,TOP,2.5]]:[];
  f.holes(body,-K,K,TOP,KT,[...win,...door],.3);for(const [a,b,c,d] of [...win,...door]){const rise=(b-a)/2;f.arch(body,a,b,d-rise,rise,d,.3);f.pane(t===Math.PI?dark:glow,a,b,c,d,-.3);f.band(body,a,b,d-rise,rise,.1,0,.05);f.block(body,a-.08,b+.08,c-.07,c,0,.09);}
  f.block(body,-K-.12,K+.12,KT-.06,KT+.08,-.02,.12);for(let i=0;i<4;i++){const u=-1.2+i*.8;f.block(body,u-.2,u+.2,KT+.08,KT+.55,-.24,.1);}
  {const a=f.at(-K,KT+.08,.1),b=f.at(K,KT+.08,.1);body.quad(a,b,f.at(K,KT+.08,-.3),f.at(-K,KT+.08,-.3));}}
 {const y=KT+.08;body.quad([-K+.3,y,K-.3],[K-.3,y,K-.3],[K-.3,y,-K+.3],[-K+.3,y,-K+.3]);turned(body,[[.95,y],[.9,y+1.3],[1.04,y+1.36],[1.04,y+1.48],[.2,y+1.5]],{sides:36});for(let i=0;i<10;i++){const a=i/10*TAU;body.box(Math.sin(a)*.9,y+1.62,Math.cos(a)*.9,.3,.3,.18,a);}
  turned(body,drip(.62,y+1.48,2.1,10),{sides:28,soft:true});for(let i=0;i<4;i++){const a=i/4*TAU+.4;dark.box(Math.sin(a)*.92,y+.75,Math.cos(a)*.92,.12,.5,.05,a);}}
 // ---- Stairs up to the wall walk inside the left wall, and the court of smoothed sand.
 stairs(body,-Q+TH/2+.42,1.9,TOP,-1.4,WALL,.8,11);
 // The way in: a ramp of packed sand to the gate, a bridge of driftwood over the moat with rope rails.
 {const z0=Q+TH/2,z1=Q+1.6;for(let i=0;i<6;i++){const a=z0+(z1-z0)*i/6,b=z0+(z1-z0)*(i+1)/6,ya=TOP-(i/6)**2*.2,yb=TOP-((i+1)/6)**2*.2;body.quad([-.7,yb,b],[.7,yb,b],[.7,ya,a],[-.7,ya,a]);}
  const b0:V3=[0,TOP-.2,z1],b1:V3=[0,.4,7.7];for(const e of [-1,1])bar(wood,[e*.5,b0[1]-.12,b0[2]-.2],[e*.5,b1[1]-.12,b1[2]+.2],.12,.14);const L=Math.hypot(b1[2]-b0[2],b1[1]-b0[1]),n=Math.round(L/.17);for(let i=0;i<n;i++){const k=(i+.5)/n,y=b0[1]+(b1[1]-b0[1])*k,z=b0[2]+(b1[2]-b0[2])*k;wood.box((r()-.5)*.06,y-.01,z,1.15+(r()-.5)*.12,.05,.15,(r()-.5)*.06);}
  for(const e of [-1,1]){const p:V3[]=[];for(const k of [0,.5,1]){const y=b0[1]+(b1[1]-b0[1])*k,z=b0[2]+(b1[2]-b0[2])*k;wood.rod([e*.62,y-.35,z],[e*.62,y+.85,z],.045,7);p.push([e*.62,y+.8,z]);}for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];let l=a;for(let s=1;s<=6;s++){const k=s/6,q:V3=[e*.62,a[1]+(b[1]-a[1])*k-Math.sin(k*Math.PI)*.08,a[2]+(b[2]-a[2])*k];rope.rod(l,q,.016,5);l=q;}}}}
 // Two low lamps where the bridge meets the bank.
 for(const e of [-1,1])lamp(steel,bulbs,e*1.05,8.05,1.05,ground(e*1.05,8.05));
 // ---- The rope round the sculpture: stakes and a sagging rope; the place to stand and look is outside it.
 {const n=30,Rf=10.4,post=(i:number):V3=>{const a=i/n*TAU;return [Math.sin(a)*Rf,ground(Math.sin(a)*Rf,Math.cos(a)*Rf),Math.cos(a)*Rf];};for(let i=0;i<n;i++){const p=post(i),q=post(i+1);wood.rod([p[0],p[1]-.3,p[2]],[p[0],p[1]+.85,p[2]],.04,7,.035,true);let l:V3=[p[0],p[1]+.78,p[2]];for(let s=1;s<=5;s++){const k=s/5,m:V3=[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k+.78-Math.sin(k*Math.PI)*.12,p[2]+(q[2]-p[2])*k];rope.rod(l,m,.012,4);l=m;}}}
 // ---- The sculptors' corner: forms of planks still full of sand, a barrow, a trestle table with tools, buckets, a watering can.
 {const x=-11.2,z=-4.6,y=ground(x,z);for(const [h,w] of [[0,1.3],[.55,1.0]] as const){for(const e of [-1,1]){wood.box(x+e*w/2,y+h+.27,z,.04,.54,w+.08);wood.box(x,y+h+.27,z+e*w/2,w+.08,.54,.04);}for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])wood.box(x+a*(w/2+.05),y+h+.27,z+b*(w/2+.05),.06,.56,.06);mould.box(x,y+h+.25,z,w-.04,.5,w-.04,0,'');}
  turned(mould,[[.55,y+1.08],[.35,y+1.4],[.1,y+1.48],[0,y+1.5]],{x,z,sides:20,soft:true});}
 {const x=-9.2,z=-8.2,y=ground(x,z),t=.6,c=Math.cos(t),s=Math.sin(t),P=(u:number,h:number,v:number):V3=>[x+u*c+v*s,y+h,z-u*s+v*c];
  {const m=P(0,.5,0);green.box(m[0],m[1],m[2],.78,.3,1.0,t);green.box(m[0],m[1]+.17,m[2],.84,.04,1.06,t);const q=P(0,.69,0);mould.box(q[0],q[1],q[2],.72,.06,.94,t);}
  steel.rod(P(0,.28,-.85),P(0,.28,-.72),.18,16,.18,true);for(const e of [-1,1]){steel.rod(P(e*.24,.45,-.7),P(e*.32,.56,.75),.016,6);steel.rod(P(e*.32,.56,.75),P(e*.3,.66,1.3),.018,6);steel.rod(P(e*.26,.4,.25),P(e*.26,0,.3),.016,6);}}
 {const x=11.4,z=-2.6,y=ground(x,z);for(let i=0;i<5;i++)wood.box(x,y+.86,z-.48+i*.24,1.9,.04,.22);for(const e of [-1,1])for(const f of [-1,1])wood.rod([x+e*.75,y-.05,z+f*.45],[x+e*.7,y+.84,z+f*.2],.03,6);
  for(let i=0;i<6;i++){steel.box(x-.7+i*.24,y+.893,z-.1+(i%2)*.18,.04,.006,.26,(i%3-1)*.3);wood.box(x-.7+i*.24,y+.9,z+.13+(i%2)*.18,.025,.02,.12,(i%3-1)*.3);}steel.rod([x+.6,y+.88,z+.1],[x+.6,y+1.12,z+.1],.04,10,.04,true);red.rod([x+.6,y+1.12,z+.1],[x+.6,y+1.2,z+.1],.025,8,.01,true);}
 {const x=10.2,z=-5.6,y=ground(x,z);turned(green,[[.13,y],[.15,y+.28],[.1,y+.34],[.05,y+.34]],{x,z,sides:18});green.rod([x+.12,y+.25,z],[x+.42,y+.4,z],.018,6,.012);green.rod([x,y+.34,z],[x,y+.4,z],.04,8);}
 // ---- Children's castles in front: buckets turned over, a ditch round them, spades and buckets in bright plastic.
 const kids:[number,number][]=[[6.6,11.4],[8.4,10.4],[7.9,12.3],[-7.4,11.2],[-6.2,12.4]];kids.forEach(([x,z],i)=>{const y=ground(x,z);turned(mould,[[.19,y-.02],[.14,y+.26],[.15,y+.27],[0,y+.27]],{x,z,sides:20});if(i%2===0)turned(mould,drip(.1,y+.27,.28,5),{x,z,sides:12,soft:true});else for(let k=0;k<5;k++){const a=k/5*TAU;mould.box(x+Math.sin(a)*.12,y+.31,z+Math.cos(a)*.12,.06,.08,.05,a);}});
 for(const [x,z,k] of [[7.4,10.9,0],[-6.8,11.8,1],[5.6,12.8,2],[-8.6,10.6,1]] as const){const y=ground(x,z),m=[blue,orange,green][k];turned(m,[[.1,y],[.105,y+.005],[.135,y+.21],[.13,y+.215],[.122,y+.215],[.098,y+.012],[0,y+.012]],{x,z,sides:20});m.rod([x-.13,y+.2,z],[x+.13,y+.2,z],.005,4);m.box(x+.32,y+.012,z+.16,.12,.014,.17,k);m.rod([x+.32,y+.02,z+.25],[x+.32,y+.035,z+.55],.013,6);}
 // ---- Two parasols for the people who watch, towels, gulls on the towers and the rope.
 const shades=[spot(-11.6,ground(-11.6,6.4),6.4,1,.4),spot(12.2,ground(12.2,5.2),5.2,1,1.1)],cloths=[spot(-10.6,ground(-10.6,8.2),8.2,1,.3),spot(11.3,ground(11.3,6.9),6.9,1,-.4)];
 const birds=[at(-Q+.78,towerTop+.49,-Q,1,.6),at(Q,towerTop+.49,Q-.78,1,-1.8),at(.9,KT+.55,-.4,1,2.6),at(Math.sin(.9)*10.4,ground(Math.sin(.9)*10.4,Math.cos(.9)*10.4)+.85,Math.cos(.9)*10.4,.95,-.4)];
 const flags=[...[[-Q,-Q],[Q,-Q],[-Q,Q],[Q,Q]].map(([x,z])=>[x-.55*Math.sign(x),towerTop+1.35,z] as V3),[0,KT+4.35,0] as V3];for(const [x,y,z] of flags){wood.rod([x,y-1.4,z],[x,y+.02,z],.012,5);}
 // ---- Materials. The sculpture is shaken a little so that no edge is quite straight.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size){const o=m.mesh(k,s);g.add(o);return o;}return null;};
 add(sand,beachSand('#e7d2a3','smoothstep(5.2,4.6,pow(pow(abs(q.x),4.)+pow(abs(q.y),4.),.25))+(1.-smoothstep(1.,2.2,abs(q.x)))*step(7.6,q.y)*step(q.y,14.)*.6','smoothstep(1.,.2,abs(pow(pow(abs(q.x),4.)+pow(abs(q.y),4.),.25)-6.25))'),false);
 {const o=add(body,packed(true,'#d4b886'));if(o)sculpt(o.geometry,.035,.55);}{const o=add(mould,packed(false,'#d7bc8a'));if(o)sculpt(o.geometry,.025,.4);}add(dark,coat('#3a2f24',.95),false);add(glow,crafted('candles',`float k=n3(vOwn*9.);c=vec3(.16,.12,.09)*(.8+.4*k);ro=.9;`,{more:'uniform float uDay;',uniforms:{uDay:DAY},glow:'vec3(1.,.6,.28)*(1.2+.6*n3(vOwn*9.))*(1.-uDay)'}),false);add(bulbs,shining('#ffd08a',6,.3),false);
 const wave=ripples();wave.repeat.set(.3,.3);add(water,polish(new T.MeshStandardMaterial({color:'#5e7f78',roughness:.06,metalness:.05,normalMap:wave,normalScale:new T.Vector2(.25,.25),envMapIntensity:1.1,transparent:true,opacity:.86})),false);
 add(wood,planks({color:'#9a8a74',wide:.15,long:2,gap:.004,worn:.85,rough:.95}));add(rope,coat('#c9b78f',.95));add(steel,coat('#8d9396',.4,.8));g.add(fused([[blue,'#2d6fc2'],[orange,'#ec8a23'],[green,'#3c9a5a'],[red,'#c8352a']],coat('#ffffff',.45)));
 const cloth=parasol();{const o=many(g,cloth.cloth,canvas('','#f3efe5',.05),shades,true);o.setColorAt(0,new T.Color('#2f8a6a'));o.setColorAt(1,new T.Color('#d0533b'));}many(g,cloth.frame,coat('#e9e6df',.4,.3),shades,false);
 {const o=many(g,towel(),canvas('','#f4f1ea',0),cloths,false);o.setColorAt(0,new T.Color('#3a5ba8'));o.setColorAt(1,new T.Color('#e3b23c'));}many(g,gull(),gullCoat(),birds,true);
 // Pennants on sticks above the towers and the keep, each in its own colour, moving in the wind.
 const clock={value:0},pen=new T.PlaneGeometry(.7,.36,10,2).translate(.35,-.18,0),pp=pen.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i);pp.setY(i,-.18+(y+.18)*(1-x/.75));}pen.computeVertexNormals();
 {const o=new T.InstancedMesh(pen,windy(new T.MeshStandardMaterial({color:'#ffffff',side:T.DoubleSide,roughness:.8}),.7,.05,clock),flags.length);flags.forEach(([x,y,z],i)=>{o.setMatrixAt(i,spot(x,y,z,i===4?1.5:1,.4+i));o.setColorAt(i,new T.Color(['#c8352a','#2d6fc2','#e3b23c','#3c9a5a','#c8352a'][i]));});o.castShadow=true;g.add(o);}
 return {group:g,tick:t=>{clock.value=t;wave.offset.set(t*.01,t*.007);}};}
