import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {polish} from '../stuff';
import {palmTree} from '../palms';
import {bush,foliage} from '../trees';
import {crafted} from './homes-parts';
import {bricks,dice,leaded,many,Mason,meadow,planks,put,slates,tufts} from './country-kit';
import {bar,blooms,clipped,hedgeRun,hut,lampGlass,lantern,postLamp,scatter,spikes} from './farlands-kit';

/**
 * A Victorian glasshouse in a walled kitchen garden: white glazing bars on a low brick wall, a ridge with iron cresting, a gabled
 * porch in the middle. Inside, staging on both sides crowded with potted plants and a palm at the far end. Outside, beds edged
 * with clipped box, raised beds of vegetables, bean poles, cold frames, a potting shed and a water butt. Front to +z; metres.
 */
const GW=6.2,GD=3.1,WALL=.7,EAVE=2.7,RIDGE=4.5,GZ=-3.2;
export function glass():Moving{const g=new T.Group(),r=dice(13),frame=new Mason(true),pane=new Mason(),brick=new Mason(),iron=new Mason(),glow=new Mason(),wood=new Mason(true),soil=new Mason(),box=new Mason(),board=new Mason(),tiles=new Mason(),dark=new Mason(),trim=new Mason(true),win=new Mason(),pots:T.Matrix4[]=[],leaves:T.Matrix4[]=[],cane=new Mason();
 // ---- The glasshouse: brick wall, uprights every 60 cm, panes between, roof slopes, ridge cresting, two gable ends.
 const P=(x:number,y:number,z:number):V3=>[x,y,GZ+z],slope=(t:number)=>EAVE+(RIDGE-EAVE)*t;
 for(const e of [1,-1]){brick.box(0,WALL/2,GZ+e*GD,GW*2+.24,WALL,.24);brick.box(0,WALL+.03,GZ+e*GD,GW*2+.3,.06,.3);}for(const e of [1,-1]){brick.box(e*GW,WALL/2,GZ,.24,WALL,GD*2);brick.box(e*GW,WALL+.03,GZ,.3,.06,GD*2+.3);}
 const n=Math.round(GW*2/.6);for(let i=0;i<=n;i++){const x=-GW+GW*2*i/n;for(const e of [1,-1]){if(e>0&&Math.abs(x)<.9&&i!==0&&i!==n)continue;frame.box(x,(WALL+EAVE)/2+.03,GZ+e*GD,.06,EAVE-WALL,.08);bar(frame,P(x,EAVE,e*GD),P(x,RIDGE,0),.06,.07);}}
 for(const e of [1,-1]){bar(frame,P(-GW,EAVE,e*GD),P(GW,EAVE,e*GD),.1,.12);bar(frame,P(-GW,WALL+.08,e*GD),P(GW,WALL+.08,e*GD),.08,.06);bar(frame,P(-GW,(WALL+EAVE)/2+.3,e*GD),P(GW,(WALL+EAVE)/2+.3,e*GD),.05,.04);
  pane.quad(P(e*-GW,WALL+.06,e*(GD-.01)),P(e*GW,WALL+.06,e*(GD-.01)),P(e*GW,EAVE,e*(GD-.01)),P(e*-GW,EAVE,e*(GD-.01)),[0,0,GW*2,EAVE]);pane.quad(P(e*-GW,EAVE+.01,e*GD),P(e*GW,EAVE+.01,e*GD),P(e*GW,RIDGE+.01,0),P(e*-GW,RIDGE+.01,0),[0,0,GW*2,3]);}
 bar(frame,P(-GW-.1,RIDGE+.04,0),P(GW+.1,RIDGE+.04,0),.12,.12);for(let i=0;i<=40;i++){const x=-GW+GW*2*i/40;iron.rod(P(x,RIDGE+.1,0),P(x,RIDGE+.32+.06*Math.sin(i*1.57),0),.008,4);}bar(iron,P(-GW,RIDGE+.27,0),P(GW,RIDGE+.27,0),.012,.012);
 for(const e of [1,-1]){const x=e*GW;for(let k=-4;k<=4;k++){const z=k/4*GD,top=slope(1-Math.abs(k)/4);frame.box(x,(WALL+top)/2,GZ+z,.08,top-WALL,.06);}
  pane.quad(P(x,WALL+.06,-GD),P(x,WALL+.06,GD),P(x,EAVE,GD),P(x,EAVE,-GD),[0,0,GD*2,EAVE]);pane.quad(P(x,EAVE,-GD),P(x,EAVE,GD),P(x,RIDGE,0),P(x,RIDGE,0),[0,0,GD*2,2]);}
 /* The porch: a little gable on posts, double doors half glazed. */{const z=GD+1.1,h=2.5;for(const e of [-1,1]){frame.box(e*.9,(WALL+h)/2-.3,GZ+z-.2,.08,h-WALL+.6,.08);frame.box(e*.9,h/2,GZ+GD,.08,h,.08);bar(frame,P(e*.9,h,z-.2),P(e*.9,h,GD),.08,.1);bar(frame,P(e*.95,h,z),P(0,h+.75,z),.08,.12);bar(frame,P(e*.95,h,z),P(e*.95,h,GD-.2),.06,.06);
   pane.quad(...(e>0?[P(.9,.05,z-.21),P(.9,.05,GD),P(.9,h,GD),P(.9,h,z-.21)]:[P(-.9,.05,GD),P(-.9,.05,z-.21),P(-.9,h,z-.21),P(-.9,h,GD)]) as [V3,V3,V3,V3]);brick.box(e*.9,.2,GZ+(GD+z)/2,.14,.4,z-GD);}
  pane.quad(P(-.95,h,z),P(.95,h,z),P(0,h+.75,z),P(0,h+.75,z),[0,0,1.9,.75]);for(const e of [-1,1]){pane.quad(...(e>0?[P(0,h+.75,z),P(.95,h,z),P(.95,h,GD-.1),P(0,h+.75,GD-.1)]:[P(-.95,h,z),P(0,h+.75,z),P(0,h+.75,GD-.1),P(-.95,h,GD-.1)]) as [V3,V3,V3,V3]);}
  for(const e of [-1,1]){const x=e*.43;for(const y of [.06,1.05,2.04])frame.box(x,y,GZ+z,.86,.08,.05);frame.box(x,.5,GZ+z,.86,.8,.04);for(const u of [-.39,.39])frame.box(x+u,1.05,GZ+z,.06,2.0,.05);pane.quad([x-.4,1.09,GZ+z],[x+.4,1.09,GZ+z],[x+.4,2.0,GZ+z],[x-.4,2.0,GZ+z]);}}
 // ---- Inside: staging along both sides crowded with pots, a central path, a palm at the end, lanterns.
 for(const e of [1,-1]){const z=e*(GD-.55);for(let i=0;i<8;i++){const x=-GW+.6+i*1.55;wood.box(x,.4,GZ+z,.05,.8,.05);wood.box(x,.4,GZ+z-e*.4,.05,.8,.05);}for(let k=0;k<5;k++)wood.box(0,.82,GZ+z-e*.4+e*k*.1+e*.03,GW*2-.6,.03,.085);
  for(let i=0;i<34;i++){const x=-GW+.7+i*.34+(r()-.5)*.06,zz=GZ+z-e*(.12+r()*.3),k=.7+r()*.6;pots.push(put(x,.84,zz,r()*6,k));leaves.push(put(x,.84+.16*k,zz,r()*6,.24*k+.1,.3*k+.12,.24*k+.1));}}
 for(const x of [-3,1.5]){const y=EAVE-.35;iron.rod(P(x,RIDGE-.2,0),P(x,y+.45,0),.01,4);lantern(iron,glow,x,y,GZ);}
 // ---- The garden: gravel walks, beds edged with clipped box, raised beds of vegetables, bean poles, cold frames, the potting shed.
 for(const [a,b] of [[[-12,4.2],[-1.6,4.2]],[[1.6,4.2],[12,4.2]],[[-12,9.4],[-1.6,9.4]],[[1.6,9.4],[11,9.4]],[[-1.6,4.2],[-1.6,11.5]],[[1.6,4.2],[1.6,11.5]]] as [[number,number],[number,number]][])hedgeRun(box,a,b,.38,.48,.3);
 const beds:[number,number][]=[[-7.6,6.8],[-4,6.8],[4.2,6.8],[8,6.8]];for(const [x,z] of beds){for(const e of [-1,1]){wood.box(x,.2,z+e*.8,2.8,.3,.06);wood.box(x+e*1.4,.2,z,.06,.3,1.6);}soil.quad([x-1.38,.32,z+.78],[x+1.38,.32,z+.78],[x+1.38,.32,z-.78],[x-1.38,.32,z-.78]);for(let i=0;i<6;i++)for(let k=0;k<3;k++){const s=.22+r()*.12;leaves.push(put(x-1.1+i*.44,.3,z-.5+k*.5,r()*6,s*1.1,s,s*1.1));}}
 for(const [x,z] of [[-10.6,-.8],[10.4,-1.2]] as const){for(let i=0;i<6;i++){const a=i/6*Math.PI*2;cane.rod([x+Math.sin(a)*.55,0,z+Math.cos(a)*.55],[x,2.3,z],.012,4);}for(let i=0;i<20;i++){const a=r()*6.283,h=.3+r()*1.8,q=.55*(1-h/2.3)+.05;leaves.push(put(x+Math.sin(a)*q,h,z+Math.cos(a)*q,r()*6,.16,.22,.16));}}
 for(const [x,z] of [[-9.4,1.6],[9.2,1.8]] as const){for(const e of [-1,1]){wood.box(x,.2,z+e*.55,2,.4-.0,.05);}wood.box(x-1,.2,z,.05,.4,1.1);wood.box(x+1,.2,z,.05,.4,1.1);pane.quad([x-1,.42,z+.55],[x+1,.42,z+.55],[x+1,.56,z-.55],[x-1,.56,z-.55]);soil.quad([x-.97,.12,z+.52],[x+.97,.12,z+.52],[x+.97,.12,z-.52],[x-.97,.12,z-.52]);for(let i=0;i<8;i++)leaves.push(put(x-.8+i*.23,.1,z+(r()-.5)*.6,r()*6,.18,.15,.18));}
 hut({frame:trim,board,roof:tiles,pane:win,trim,iron},{x:-9.6,z:-8.6,turn:.55,w:3.2,d:2.4,eave:2.2,rise:.8,gaps:[{side:0,u0:-.45,u1:.45,y0:.14,y1:1.95,door:true},{side:0,u0:.75,u1:1.35,y0:1.0,y1:1.6}]});
 {const x=-7.2,z=-5.6;wood.rod([x,0,z],[x,.95,z],.34,16,.38,true);for(const y of [.15,.5,.85])iron.rod([x,y,z],[x,y+.04,z],.39,16,.39);dark.quad([x-.3,.955,z+.2],[x+.3,.955,z+.2],[x+.3,.955,z-.2],[x-.3,.955,z-.2]);}
 postLamp(wood,iron,glow,2.4,12,-Math.PI/2);
 // ---- Ground, grass, flowers.
 g.add(meadow(14.4,`float walk=max(step(abs(p.x),1.3)*step(${(GZ+GD).toFixed(1)},p.y),max(smoothstep(.8,.5,abs(p.y-4.2+.0)-.0)*step(abs(p.x),12.),smoothstep(1.,.6,abs(p.y-9.4))*step(abs(p.x),11.)));float house=step(abs(p.x),${(GW+.6).toFixed(1)})*step(abs(p.y-(${GZ.toFixed(1)})),${(GD+.6).toFixed(1)});return max(walk,house)*.95;`,undefined,24,80));
 const free=(x:number,z:number)=>!(Math.abs(x)<GW+.8&&Math.abs(z-GZ)<GD+1.6)&&Math.abs(z-4.2)>.9&&Math.abs(z-9.4)>.9&&Math.abs(x)>1.5&&!beds.some(([a,b])=>Math.abs(x-a)<1.6&&Math.abs(z-b)<1);const grass:[number,number,number][]=[];for(const [x,z] of scatter(380,0,14,free,4))grass.push([x,z,.2+r()*.25]);g.add(tufts(grass,.1));
 g.add(blooms(scatter(260,0,13.8,free,8).map(([x,z],i)=>[x,z,['#f6f3ea','#f2c41c','#c8467a','#e0703a'][i%4],1.1] as [number,number,string,number])),spikes(Array.from({length:120},(_,i)=>{const e=i%2?1:-1;return [e*(3+r()*8),5.4+r()*.6,r()<.5?'#d46aa0':'#8a5cc0',.6+r()*.5] as [number,number,string,number];})));
 // ---- Materials.
 const glassy=polish(new T.MeshPhysicalMaterial({color:'#dfeeee',roughness:.04,metalness:0,transparent:true,opacity:.2,envMapIntensity:1.5,side:T.DoubleSide,depthWrite:false})),terracotta=new Mason();terracotta.rod([0,0,0],[0,.16,0],.07,10,.09);terracotta.rod([0,.16,0],[0,.19,0],.1,10,.1);terracotta.rod([0,.19,0],[0,.17,0],.1,10,.08,true);
 for(const p of palmTree()){const o=p.clone();o.scale.setScalar(.36);o.position.set(GW-1.1,.05,GZ);g.add(o);}
 g.add(frame.mesh(planks({color:'#f1efe8',wide:.06,worn:.12})),pane.mesh(glassy,false),brick.mesh(bricks({color:'#9b4a36',moss:.35})),iron.mesh(new T.MeshStandardMaterial({color:'#2a2d2f',roughness:.5,metalness:.7})),glow.mesh(lampGlass(),false),wood.mesh(planks({color:'#8f7a60',wide:.14,worn:.3})),soil.mesh(crafted('tilth','float n=fb3(vOwn*4.),m=fb3(vOwn*25.);c=mix(vec3(.16,.11,.07),vec3(.28,.2,.13),n)*(.8+.35*m);ro=.95;bump=m*.006;',{rough:.95}),false),box.mesh(clipped('#36552a')),board.mesh(planks({color:'#55624d',wide:.18,across:true,gap:.004,worn:.25})),tiles.mesh(slates({color:'#9a5236',wide:.22,high:.2,moss:.5,vary:.5})),dark.mesh(new T.MeshStandardMaterial({color:'#20262a',roughness:.1,metalness:.3}),false),trim.mesh(planks({color:'#e6e2d6',wide:.12,worn:.25})),win.mesh(leaded({size:60,night:1.9}),false),cane.mesh(planks({color:'#b49a6a',wide:.02})),
  many(terracotta.mesh(new T.MeshBasicMaterial()).geometry,new T.MeshStandardMaterial({color:'#b5643f',roughness:.85}),pots,true),many(bush().leaves[1],foliage('bush'),leaves,true));
 return {group:g};}
