import * as T from 'three';
import {ripples} from '../../game3d/real/kit';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {plates,polish,shining} from '../stuff';
import {coat,crafted,Mason,planks,TAU} from './homes-parts';
import {gull,gullCoat} from './coast-kit';
import {turned} from './turned';
import {bar,corrugated,dice,many,netting,sheetToward,spot} from './shores-kit';

/**
 * The fish market on the quay: a hall of steel columns under a roof of corrugated sheet, open on every side. Under it, two rows of
 * stainless counters heaped with crushed ice and the morning's catch, scales hung over them, crates and white boxes stacked, an ice
 * machine; the floor is wet. Behind, a fishing boat lies at the quay with its nets, bollards and tyres along the edge.
 * The front looks to +z; the water is behind z = QZ. All measures are metres.
 */
const R=15.6,Y=.3,QZ=-8.6;
export function fish():Moving{const g=new T.Group(),r=dice(23),floor=new Mason(),rim=new Mason(),water=new Mason(),steel=new Mason(),roof=new Mason(),ice=new Mason(),dark=new Mason(),yellow=new Mason(),blue=new Mason(),red=new Mason(),whiteBox=new Mason(),bulbs=new Mason(),hull=new Mason(),cabin=new Mason(),glass=new Mason(),wood=new Mason(),rope=new Mason(),net=new Mason(),black=new Mason(),pale=new Mason();
 // ---- The quay: a raised floor of wet concrete with a round edge, the basin behind with its walls, bollards, tyres and a yellow line.
 const a0=Math.asin(QZ/R),N=60,arc=(i:number,q=R):V3=>{const a=a0+(Math.PI-2*a0)*i/N;return [Math.cos(a)*q,Y,Math.sin(a)*q];};
 sheetToward(floor,N,8,(i,j)=>{const p=arc(i);return [p[0],Y,QZ+(p[2]-QZ)*j/8];},(i,j)=>{const p=arc(i);return [p[0],QZ+(p[2]-QZ)*j/8];},[0,1,0]);
 for(let i=0;i<N;i++){const a=arc(i),b=arc(i+1),c=arc(i,R+.3),d=arc(i+1,R+.3);rim.quad([d[0],.04,d[2]],[c[0],.04,c[2]],[a[0],Y,a[2]],[b[0],Y,b[2]]);}
 const wx=Math.sqrt(R*R-QZ*QZ);rim.box(0,Y-.05,QZ+.4,wx*2,.2,.8);rim.quad([wx,-.3,QZ-.01],[-wx,-.3,QZ-.01],[-wx,Y,QZ-.01],[wx,Y,QZ-.01]);
 const b0=Math.PI-a0,b1=TAU+a0,ring=(i:number,q:number,y:number):V3=>{const a=b0+(b1-b0)*i/40;return [Math.cos(a)*q,y,Math.sin(a)*q];};for(let i=0;i<40;i++){const p=(q:number,y:number,k:number)=>ring(i+k,q,y);rim.quad(p(R,.02,1),p(R,.02,0),p(R,.55,0),p(R,.55,1));rim.quad(p(R-.6,-.2,0),p(R-.6,-.2,1),p(R-.6,.55,1),p(R-.6,.55,0));rim.quad(p(R,.55,1),p(R,.55,0),p(R-.6,.55,0),p(R-.6,.55,1));}
 sheetToward(water,40,6,(i,j)=>{const p=ring(i,R-.5,.18);return [p[0],.18,QZ-.05+(p[2]-QZ)*j/6];},(i,j)=>{const p=ring(i,R-.5,.18);return [p[0],QZ+(p[2]-QZ)*j/6];},[0,1,0]);
 yellow.box(0,Y+.006,QZ+.95,wx*2-1,.012,.12);const moor:T.Matrix4[]=[],tyre:T.Matrix4[]=[];for(let i=0;i<5;i++){const x=-10+i*5;moor.push(spot(x,Y,QZ+.45));tyre.push(spot(x+2.3,.1,QZ-.3,1,0,Math.PI/2));}
 // ---- The hall: eight columns, trusses, purlins, the roof of corrugated sheet with a vent along the ridge, gutters.
 const HX=9.2,HZ0=-6.6,HZ1=5.6,EH=4.4,RH=6.3,cz=(HZ0+HZ1)/2;for(const x of [-HX,-HX/3,HX/3,HX])for(const z of [HZ0,HZ1]){steel.box(x,Y+EH/2,z,.22,EH,.22);steel.box(x,Y+.15,z,.4,.3,.4);}
 for(const x of [-HX,-HX/3,HX/3,HX]){for(const [za,zb] of [[HZ0,cz],[HZ1,cz]] as const){bar(steel,[x,Y+EH,za],[x,Y+RH,zb],.16,.24);bar(steel,[x,Y+EH-.3,za],[x,Y+EH+.3,zb],.08,.08);}steel.box(x,Y+EH-.3,cz,.1,.1,HZ1-HZ0);for(let k=1;k<4;k++){const z=HZ0+(cz-HZ0)*k/4;steel.rod([x,Y+EH-.3,z],[x,Y+EH+(RH-EH)*k/4,z],.025,5);const z2=HZ1-(HZ1-cz)*k/4;steel.rod([x,Y+EH-.3,z2],[x,Y+EH+(RH-EH)*k/4,z2],.025,5);}}
 for(let k=0;k<=6;k++){const t=k/6;for(const [za] of [[HZ0],[HZ1]] as const){const z=za+(cz-za)*t,y=Y+EH+(RH-EH)*t+.15;steel.box(0,y,z,2*HX+.6,.12,.08);}}
 {const o=.7,ya=Y+EH+.18-o*(RH-EH)/(cz-HZ0),zs=[HZ0-o,cz,HZ1+o];for(const [za,zb] of [[zs[0],zs[1]],[zs[2],zs[1]]] as const){const yA=za===zs[0]||za===zs[2]?ya:Y+RH+.22,yB=Y+RH+.22;const A:V3=[-HX-.5,yA,za],B:V3=[HX+.5,yA,za],C:V3=[HX+.5,yB,zb],D:V3=[-HX-.5,yB,zb];const L=Math.hypot(zb-za,yB-yA);if(za<zb){roof.quad(A,B,C,D,[-HX,0,HX,L]);roof.quad(B,A,D,C,[-HX,0,HX,L]);}else{roof.quad(B,A,D,C,[-HX,0,HX,L]);roof.quad(A,B,C,D,[-HX,0,HX,L]);}steel.rod([-HX-.5,yA-.1,za+(za<cz?-.05:.05)],[HX+.5,yA-.1,za+(za<cz?-.05:.05)],.08,10);}
  steel.box(0,Y+RH+.5,cz,2*HX+.8,.12,1.6);for(let k=0;k<12;k++)steel.box(-HX+k*2*HX/11,Y+RH+.36,cz,.06,.28,1.1);}
 // ---- Two rows of counters: stainless frames, a bed of ice that slopes to the buyer, the fish laid out in rows, a scale above each.
 const fishAt:T.Matrix4[]=[],ink:T.Color[]=[],KINDS=[['#aab7c0','#4f6372'],['#c9563f','#e9b5a0'],['#6e7b6a','#d8d8cc'],['#b9c6cc','#2f4152'],['#8b8f94','#e9e9e6']];
 for(const [z,face] of [[-2.6,1],[2.0,-1]] as const)for(let k=0;k<4;k++){const x=-6.9+k*4.6,w=3.6,d=1.1,h=.88;steel.box(x,Y+h/2-.06,z,w,h-.12,d,0,'');steel.box(x,Y+h-.05,z,w+.08,.06,d+.08);
  for(const e of [-1,1])steel.box(x+e*(w/2+.02),Y+h+.12,z,.04,.3,d+.08);steel.box(x,Y+h+.12,z-face*(d/2+.02),w+.08,.3,.04);dark.box(x,Y+.2,z+face*(d/2+.01),w-.2,.3,.02);
  const P=(u:number,v:number):V3=>[x+u,Y+h+.02+.22*(face>0?(1-v):v),z-d/2+v*d];sheetToward(ice,16,6,(i,j)=>{const u=-w/2+.05+(w-.1)*i/16,v=.05+.9*j/6;const p=P(u,v);return [p[0],p[1]+.025*Math.sin(i*1.7+j*2.3)*Math.sin(j/6*Math.PI),p[2]];},(i,j)=>[i,j],[0,1,0]);
  const kind=KINDS[(k+(face>0?0:2))%5];for(let row=0;row<3;row++)for(let c=0;c<7;c++){if((row*7+c+k)%9===4)continue;const u=-w/2+.32+c*(w-.6)/6,v=.22+row*.28,p=P(u,v),s=.85+r()*.3;fishAt.push(spot(p[0]+(r()-.5)*.06,p[1]+.045,p[2],s,Math.PI/2+(r()-.5)*.3+(c%2?Math.PI:0),Math.PI/2,0));ink.push(new T.Color(kind[0]).lerp(new T.Color(kind[1]),r()*.25));}
  {const sx=x+w/2-.5,sz=z;steel.rod([sx,Y+EH-.3,sz],[sx,Y+2.2,sz],.008,4);turned(steel,[[.0,Y+1.85],[.14,Y+1.9],[.15,Y+2.18],[.0,Y+2.22]],{x:sx,z:sz,sides:16});dark.box(sx,Y+2.04,sz+.15,.16,.12,.01);for(let i=0;i<3;i++){const a=i/3*TAU;steel.rod([sx,Y+1.85,sz],[sx+Math.sin(a)*.22,Y+1.6,sz+Math.cos(a)*.22],.004,3);}turned(steel,[[.0,Y+1.58],[.24,Y+1.6],[.26,Y+1.66],[.24,Y+1.64],[.0,Y+1.62]],{x:sx,z:sz,sides:20});}
  {const lx=x-.6;steel.rod([lx,Y+EH-.3,z],[lx,Y+2.8,z],.006,4);turned(dark,[[.0,Y+2.8],[.05,Y+2.8],[.32,Y+2.55],[.3,Y+2.53],[0,Y+2.53]],{x:lx,z,sides:20});bulbs.rod([lx,Y+2.56,z],[lx,Y+2.6,z],.12,12,.12,true);}}
 // ---- Crates and white boxes stacked, an ice machine with its chute, pallets, a hose on a reel, a hand cart.
 const crate=(m:Mason,x:number,y:number,z:number,t=0)=>{m.box(x,y+.16,z,.6,.32,.4,t,'t');m.box(x,y+.3,z,.62,.04,.42,t,'u');};for(let i=0;i<4;i++)for(let h=0;h<1+(i%3);h++)crate(i%2?blue:red,-11.6+i*.66,Y+h*.33,-.4+(i>1?.5:0),0);
 for(let i=0;i<3;i++)for(let h=0;h<3-(i%2);h++){whiteBox.box(10.9,Y+.15+h*.31,-3.6+i*.62,.82,.3,.56);whiteBox.box(10.9,Y+.31+h*.31,-3.6+i*.62,.86,.03,.6);}
 {const x=-11.2,z=-4.4;steel.box(x,Y+1.2,z,1.6,2.4,1.4);dark.box(x,Y+1.7,z+.71,.5,.6,.02);steel.box(x,Y+.85,z+.85,.5,.12,.5);bar(steel,[x,Y+1.2,z+.7],[x,Y+.85,z+1.1],.4,.08);ice.box(x,Y+.4,z+1.2,1.0,.3,.7);for(let i=0;i<9;i++)wood.box(x,Y+.07,z+.8+i*.12-.4,1.2,.06,.09);}
 {const x=8.6,z=4.6;for(let k=0;k<3;k++)wood.box(x,Y+.05+k*.14,z,1.2,.1,1.0);for(let i=0;i<2;i++)for(let k=0;k<2;k++)crate(blue,x-.32+i*.64,Y+.46+k*.33,z,0);}
 {const x=-8.2,z=5.8;turned(yellow,[[.32,Y+.3],[.32,Y+.32],[.08,Y+.32],[.08,Y+1.0],[.32,Y+1.0],[.32,Y+1.02]],{x,z,sides:20});for(let k=0;k<5;k++)turned(black,[[.12,Y+.38+k*.12],[.31,Y+.38+k*.12],[.31,Y+.48+k*.12],[.12,Y+.48+k*.12]],{x,z,sides:20});steel.box(x,Y+.15,z,.7,.3,.2);}
 // ---- The fishing boat at the quay: a hull with a raised bow, a wheelhouse with windows, a mast and boom, nets heaped on the deck.
 {const sz=QZ-2.9,x0=-6.5,x1=5.5,L=x1-x0,half=(k:number)=>1.85*Math.min(1,Math.sqrt(Math.max(0,k<.18?k/.18:1))*(k>.62?Math.sqrt(Math.max(.02,1-((k-.62)/.38)**2)):1)),top=(k:number)=>1.55+(k>.7?((k-.7)/.3)**2*.8:0);
  for(const e of [1,-1])sheetToward(hull,40,6,(i,j)=>{const k=i/40,v=j/6,y=-.4+(top(k)+.4)*v,w=half(k)*(.72+.28*Math.sin(v*Math.PI/2));return [x0+L*k,y,sz+e*w];},(i,j)=>[i/40*L,j],[0,0,e]);
  {const d=new Mason();sheetToward(d,40,2,(i,j)=>{const k=i/40;return [x0+L*k,top(k)-.05,sz+half(k)*(j-1)*.97];},(i,j)=>[i,j],[0,1,0]);g.add(d.mesh(planks({color:'#9b8a70',wide:.12,long:3,gap:.006,worn:.6})));}
  hull.quad([x0,-.4,sz-half(0)],[x0,-.4,sz+half(0)],[x0,top(0),sz+half(0)],[x0,top(0),sz-half(0)]);for(const e of [1,-1])for(let i=0;i<40;i++){const k=i/40,k2=(i+1)/40;pale.rod([x0+L*k,top(k)+.05,sz+e*half(k)],[x0+L*k2,top(k2)+.05,sz+e*half(k2)],.05,6);}
  {const cx=x0+2.6;cabin.box(cx,top(.2)+1.0,sz,2.4,2.0,2.4);cabin.box(cx,top(.2)+2.06,sz,2.7,.12,2.7);for(const e of [-1,1])glass.box(cx+1.21,top(.2)+1.45,sz+e*.55,.04,.6,.8);for(const e of [-1,1])glass.box(cx,top(.2)+1.45,sz+e*1.21,1.8,.6,.04);steel.rod([cx-.5,top(.2)+2.12,sz],[cx-.5,top(.2)+3.2,sz],.05,8);bulbs.rod([cx-.5,top(.2)+3.2,sz],[cx-.5,top(.2)+3.32,sz],.06,10,.06,true);}
  {const mx=x0+6.6,my=top(.55);steel.rod([mx,my,sz],[mx,my+6,sz],.09,10,.06);steel.rod([mx,my+1.6,sz],[mx+3.6,my+2.6,sz],.06,8);for(const e of [-1,1])rope.rod([mx,my+5.8,sz],[x0+L*.98,top(.98)+.1,sz+e*.2],.012,4);rope.rod([mx+3.6,my+2.6,sz],[mx+3.6,my+.6,sz],.01,4);
   for(let i=0;i<5;i++)net.sheet(6,6,(a,b)=>{const u=a/6,v=b/6,R0=1.1-i*.18;return [mx+2.3+Math.cos(v*TAU)*R0*(.6+.4*u),my+.05+i*.16+.35*Math.sin(u*Math.PI)*(1-i/6),sz+Math.sin(v*TAU)*R0*(.6+.4*u)*.8];},(a,b)=>[a/6*2,b/6*5]);
   for(const k of [.3,.5,.75])for(const e of [-1,1])black.rod([x0+L*k-.35,top(k)-.4,sz+e*(half(k)+.12)],[x0+L*k+.35,top(k)-.4,sz+e*(half(k)+.12)],.28,12,.28,true);}
  for(const [x,k] of [[-5,.1],[5,.85]] as const)rope.rod([x0+L*k,top(k)+.1,sz+half(k)],[x,Y+.55,QZ+.45],.025,5);}
 // ---- Gulls waiting on the roof and the boat.
 const birds=[spot(-3,Y+RH+.56,cz-.3,1,.4),spot(4.2,Y+RH+.56,cz+.2,1,-2),spot(1.5,3.2,QZ-2.9,1,1.2),spot(-11.6,Y+.66,-.4,1,2.2)];
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size){const o=m.mesh(k,s);g.add(o);return o;}return null;};
 add(floor,crafted('wet concrete',`vec2 q=vOwn.xz;vec2 s=floor(q/3.);vec2 e=min(fract(q/3.),1.-fract(q/3.))*3.;float j=1.-smoothstep(.01,.03,min(e.x,e.y));float n=fb3(vec3(q*.5,1.)),wet=smoothstep(.52,.62,fb3(vec3(q*.35,4.))+.06*n3(vec3(q*4.,2.)));c=vec3(.34,.34,.33)*(.85+.2*n+.06*h1(s))*(1.-.3*j);c*=mix(1.,.62,wet);ro=mix(.88,.08,wet);bump=n3(vec3(q*9.,3.))*.003*(1.-wet)-j*.004;`),false);
 add(rim,plates({color:'#9e9f9b',wide:2.2,high:.6,rough:.9,metal:0}));const wave=ripples();wave.repeat.set(.16,.16);add(water,polish(new T.MeshStandardMaterial({color:'#17505a',roughness:.09,metalness:.1,normalMap:wave,normalScale:new T.Vector2(.55,.55),envMapIntensity:1.2})),false);
 add(steel,polish(new T.MeshStandardMaterial({color:'#bfc5c8',roughness:.32,metalness:.85})));add(roof,corrugated('#a7aeb1',.076,.15));
 add(ice,crafted('crushed ice',`float a=n3(vOwn*38.),b=n3(vOwn*90.);c=mix(vec3(.82,.88,.9),vec3(.98,.99,1.),a)*(.9+.12*b);ro=.18+.3*a;bump=a*.006+b*.002;`,{env:1.3}));add(dark,coat('#202426',.6));add(yellow,coat('#e0b53a',.6));add(blue,coat('#2a5e9e',.55));add(red,coat('#b53a2a',.55));add(whiteBox,coat('#eef0ef',.8));
 add(bulbs,shining('#fff0d0',6,.4),false);add(hull,crafted('fishing hull',`float y=vOwn.y;c=mix(vec3(.55,.12,.08),vec3(.1,.3,.5),step(.05,y));c=mix(c,vec3(.92,.92,.88),step(1.25,y));c*=.88+.18*fb3(vOwn*2.);c=mix(c,vec3(.35,.22,.14),smoothstep(.6,.85,fb3(vec3(vOwn.x*3.,y*.6,vOwn.z)))*.5);ro=.55;`,{side:T.DoubleSide}));
 add(cabin,coat('#ecece6',.5));add(glass,polish(new T.MeshStandardMaterial({color:'#3c5662',roughness:.06,metalness:.85})));add(wood,planks({color:'#8a7154',wide:.1,long:1.2,gap:.004,worn:.5}));add(rope,coat('#c9b78f',.95));add(net,netting(.12,'#d0703a',.12),false);add(black,coat('#1c1d1f',.9));add(pale,coat('#ecece6',.5));
 // The fish: a slim body that narrows to the tail, a forked tail, a fin on the back; each copy has its colour.
 {const m=new Mason();sheetToward(m,14,10,(i,j)=>{const k=i/14,a=j/10*TAU,l=.4,x=-l/2+l*k,f=Math.sin(Math.min(1,.12+k*.98)*Math.PI),w=.034*f**.9+.004,h=.058*f**.75*(1-.25*(1-k))+.006;return [x,Math.cos(a)*h*.9,Math.sin(a)*w];},(i,j)=>[i,j],[0,-1,0]);
  m.quad([-.19,.0,0],[-.3,.08,0],[-.33,.075,0],[-.25,-.005,0]);m.quad([-.25,.005,0],[-.33,-.075,0],[-.3,-.08,0],[-.19,0,0]);m.quad([-.08,.045,0],[.07,.05,0],[.02,.09,0],[-.06,.085,0]);m.quad([-.06,-.045,0],[.0,-.048,0],[-.03,-.07,0],[-.07,-.065,0]);
  const geo=m.mesh(new T.Material()).geometry,o=many(g,geo,crafted('fish',`float sc=n3(vOwn*180.);c*=.85+.25*sc;ro=.22;bump=sc*.0008;`,{side:T.DoubleSide,env:1.3}),fishAt,false);ink.forEach((c,i)=>o.setColorAt(i,c));}
 {const t=new T.TorusGeometry(.32,.12,10,20);many(g,t,coat('#191b1c',.95),tyre,false);const b=new Mason();turned(b,[[.3,0],[.3,.08],[.18,.12],[.15,.36],[.28,.42],[.3,.52],[.15,.58],[0,.59]],{sides:18});many(g,b.mesh(new T.Material()).geometry,coat('#2b2e30',.6,.5),moor,true);}
 many(g,gull(),gullCoat(),birds,true);
 return {group:g,tick:t=>{wave.offset.set(t*.012,t*.009);}};}
