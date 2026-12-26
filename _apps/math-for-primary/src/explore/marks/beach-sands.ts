import * as T from 'three';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {rooms,shining} from '../stuff';
import {at,bench,canvas,coat,crafted,fused,lamp,Mason,planks,TAU,windy} from './homes-parts';
import {gull,gullCoat} from './coast-kit';
import {tufts} from './country-kit';
import {railing,stairs,turned} from './turned';
import {bar,beachSand,cuboid,dice,lounger,many,netting,parasol,smooth,spot,timberRail,towel,walk} from './shores-kit';

/**
 * Palm Beach: a wide sweep of sand with dunes and palms at the back, a raised boardwalk along them with lamps and benches,
 * a ramp and a walk of boards down to the water, a lifeguard tower on legs, rows of parasols with loungers, showers, a volleyball
 * court and the small things people bring. The front looks to +z (the sea); all measures are metres.
 */
const R=21,BZ=-12,BY=.62,BW=2.4,TX=5.2,TZ=11.2,P=2.25;
const ground=(x:number,z:number)=>{const r=Math.hypot(x,z);return .03+.95*smooth(-12.4,-16.6,z)*(1-smooth(18.2,20.9,r))*(.78+.16*Math.sin(x*.45)+.1*Math.sin(x*1.3+1))+.035*(.5+.5*Math.sin(x*.7+z*.5))*(1-smooth(17,20.5,r));};
export function sands():Moving{const g=new T.Group(),r=dice(11),sand=new Mason(),deck=new Mason(),beam=new Mason(),paint=new Mason(),trim=new Mason(),teal=new Mason(),steel=new Mason(),pane=new Mason(),bulbs=new Mason(),red=new Mason(),rope=new Mason(),net=new Mason(),wood=new Mason(),yellow=new Mason();
 // ---- The sand: rings out to the edge, the dunes rising behind the boardwalk.
 sand.sheet(46,144,(i,j)=>{const a=j/144*TAU,q=R*(i/46)**.85,x=Math.sin(a)*q,z=Math.cos(a)*q;return [x,ground(x,z),z];},(i,j)=>[i,j]);
 // ---- The boardwalk along the dunes, its rails, steps down to the sand at both ends, a ramp to the walk in the middle.
 const half=16.2;walk(deck,beam,-half,BZ,half,BZ,BW,BY,ground);
 timberRail(beam,[[-half,BZ-BW/2+.06],[half,BZ-BW/2+.06]],BY,1);
 for(const [a,b] of [[-half,-10.4],[-7.6,-1.5],[1.5,half]] as const)timberRail(beam,[[a,BZ+BW/2-.06],[b,BZ+BW/2-.06]],BY,1);
 {/* Steps at x=-9 down to the sand. */const x=-9,w=2.1,z0=BZ+BW/2,z1=z0+2.6,n=4;stairs(deck,x,z1,ground(x,z1),z0,BY,w,n,beam);for(const e of [-1,1]){bar(beam,[x+e*(w/2+.03),ground(x,z1)-.05,z1+.1],[x+e*(w/2+.03),BY-.1,z0],.05,.28);timberRail(beam,[[x+e*(w/2+.05),z0],[x+e*(w/2+.05),z1]],(_,zz)=>BY+(ground(x,z1)-BY)*(zz-z0)/(z1-z0),.95,2.6);}}
 // The ramp: 1 in 9, with rails, then the walk of boards that runs over the sand to the water.
 const RZ0=BZ+BW/2,RZ1=-6.6,WY=.2;{const w=1.8,L=RZ1-RZ0,n=8;for(let i=0;i<n;i++){const z0=RZ0+L*i/n,z1=RZ0+L*(i+1)/n,y0=BY+(WY-BY)*i/n,y1=BY+(WY-BY)*(i+1)/n;cuboid(deck,[0,(y0+y1)/2-.025,(z0+z1)/2],[w/2,0,0],[0,.025,0],[0,(y1-y0)/2,(z1-z0)/2]);}
  for(const e of [-1,1]){bar(beam,[e*(w/2+.02),BY-.12,RZ0],[e*(w/2+.02),WY-.12,RZ1],.04,.22);for(let i=0;i<=3;i++){const z=RZ0+L*i/3,y=BY+(WY-BY)*i/3;beam.box(e*(w/2-.1),(y-.2+ground(e,z)-.2)/2,z,.1,y-ground(e,z),.1);}timberRail(beam,[[e*(w/2+.05),RZ0],[e*(w/2+.05),RZ1]],(_,z)=>BY+(WY-BY)*(z-RZ0)/L,.95,1.6);}}
 walk(deck,beam,0,RZ1,0,8.6,1.8,WY,ground,1.6);
 // ---- Things on the boardwalk: lamps, benches facing the sea, bins of slats.
 for(const x of [-13.5,-4.5,4.5,13.5])lamp(steel,bulbs,x,BZ-BW/2+.3,3.1,BY);
 for(const x of [-12,-5.5,6,12.5])bench(wood,steel,x,BZ-.55,0,BY,1.6);
 for(const [x,z] of [[-2.2,BZ-.75],[9.2,BZ-.75]] as const){for(let i=0;i<10;i++){const a=i/10*TAU;wood.box(x+Math.sin(a)*.27,BY+.42,z+Math.cos(a)*.27,.15,.8,.03,a);}steel.rod([x,BY+.82,z],[x,BY+.86,z],.3,14,.3,true);steel.rod([x,BY,z],[x,BY+.05,z],.28,14);}
 // ---- Showers by the walk: a steel pillar, a head that leans out, a push tap, a grate of slats over stones.
 for(const [x,z] of [[1.75,-4.3],[-1.75,3.8]] as const){for(let i=0;i<8;i++)wood.box(x+(i-3.5)*.115,ground(x,z)+.09,z,.08,.04,1.05);for(const e of [-1,1])beam.box(x+e*.5,ground(x,z)+.04,z,.08,.08,1.1);
  steel.rod([x,ground(x,z)+.08,z-.35],[x,2.35,z-.35],.048,12);steel.rod([x,2.35,z-.35],[x,2.4,z-.35],.06,12,.02,true);steel.rod([x,2.25,z-.35],[x,2.3,z-.05],.022,8);steel.rod([x,2.3,z-.05],[x,2.2,z+.02],.075,14,.06,true);steel.rod([x,1.05,z-.35],[x,1.05,z-.27],.04,10,.04,true);steel.rod([x,.6,z-.35],[x,.55,z-.18],.016,6);}
 // ---- The lifeguard tower: legs with braces, a deck, a cabin of painted boards with windows on three sides, a hipped roof, stairs behind.
 {const x=TX,z=TZ,y0=ground(x,z),hw=1.38,z0=z-1.5,z1=z+.8,H=2.2;
  for(const e of [-1,1])for(const f of [-1,1]){const a:V3=[x+e*1.62,y0-.3,z+f*1.62-.25],b:V3=[x+e*1.32,P-.12,z+f*1.32-.25];cuboid(beam,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[.1,0,0],[(b[0]-a[0])/2,(b[1]-a[1])/2,(b[2]-a[2])/2],[0,0,.1]);}
  for(const e of [-1,1]){const X=(y:number)=>x+e*(1.62-.3*(y-y0+.3)/(P-y0+.18));bar(beam,[X(.35)-e*.05,.35,z-1.87],[X(1.9)-e*.05,1.9,z+1.07],.07,.12);bar(beam,[X(1.9)-e*.05,1.9,z-1.57],[X(.35)-e*.05,.35,z+1.37],.07,.12);}
  for(const f of [-1,1]){const Z=(y:number)=>z-.25+f*(1.62-.3*(y-y0+.3)/(P-y0+.18));bar(beam,[x-1.5,.4,Z(.4)-f*.05],[x+1.3,1.85,Z(1.85)-f*.05],.07,.12);}
  beam.box(x,P-.17,z-.25,3.0,.2,3.0,0,'');for(let i=0;i<5;i++)beam.box(x-1.2+i*.6,P-.08,z+.05,.08,.1,3.7,0,'u');
  deck.box(x,P-.02,z+.05,3.2,.05,3.8,0,'u');
  // Walls: boards painted pale, white corners, a band of teal under the windows.
  const wall=(u0:number,u1:number,y0_:number,y1_:number,face:'f'|'b'|'l'|'r')=>{const t=.07,hh=(y1_-y0_)/2,yy=P+(y0_+y1_)/2;if(face==='f'||face==='b'){const zz=face==='f'?z1:z0;paint.box(x+(u0+u1)/2,yy,zz,u1-u0,hh*2,t);}else{const xx=x+(face==='r'?hw:-hw);paint.box(xx,yy,(z0+z1)/2+(u0+u1)/2,t,hh*2,u1-u0);}};
  wall(-hw,hw,0,.95,'f');wall(-hw,hw,1.95,H,'f');wall(-hw,-1.05,.95,1.95,'f');wall(1.05,hw,.95,1.95,'f');
  for(const s of ['l','r'] as const){wall(-1.15,1.15,0,.95,s);wall(-1.15,1.15,1.95,H,s);wall(-1.15,-.75,.95,1.95,s);wall(.75,1.15,.95,1.95,s);}
  wall(-hw,-.95,0,H,'b');wall(-.15,hw,0,H,'b');wall(-.95,-.15,1.95,H,'b');
  const win=(c:V3,w:number,h:number,n:V3)=>{const s:V3=[n[2],0,-n[0]];pane.quad([c[0]-s[0]*w/2,c[1],c[2]-s[2]*w/2],[c[0]+s[0]*w/2,c[1],c[2]+s[2]*w/2],[c[0]+s[0]*w/2,c[1]+h,c[2]+s[2]*w/2],[c[0]-s[0]*w/2,c[1]+h,c[2]-s[2]*w/2],[c[0]*.7+c[2]*.7,0,c[0]*.7+c[2]*.7+w,h]);
   const fr=(du:number,v0:number,v1:number,ww:number,dd=.06)=>{const p:V3=[c[0]+s[0]*du+n[0]*.02,c[1]+(v0+v1)/2,c[2]+s[2]*du+n[2]*.02];cuboid(trim,p,[s[0]*ww/2,0,s[2]*ww/2],[0,(v1-v0)/2,0],[n[0]*dd,0,n[2]*dd]);};
   for(const e of [-1,1])fr(e*(w/2+.04),-.04,h+.04,.08);for(const v of [-.04,h+.04]){const p:V3=[c[0]+n[0]*.02,c[1]+v,c[2]+n[2]*.02];cuboid(trim,p,[s[0]*(w/2+.08),0,s[2]*(w/2+.08)],[0,.04,0],[n[0]*.06,0,n[2]*.06]);}
   for(let k=1;k<3;k++)fr(-w/2+w*k/3,0,h,.04,.04);const sill:V3=[c[0]+n[0]*.08,c[1]-.06,c[2]+n[2]*.08];cuboid(teal,sill,[s[0]*(w/2+.12),0,s[2]*(w/2+.12)],[0,.03,0],[n[0]*.09,0,n[2]*.09]);};
  win([x,P+.95,z1+.04],2.1,1,[0,0,1]);win([x+hw+.04,P+.95,(z0+z1)/2],1.5,1,[1,0,0]);win([x-hw-.04,P+.95,(z0+z1)/2],1.5,1,[-1,0,0]);
  {/* The door at the back. */const dx=x-.55;paint.box(dx,P+.95,z0-.02,.76,1.9,.05);for(const [a,b] of [[-.2,.5],[.2,.5],[-.2,1.35],[.2,1.35]])teal.box(dx+a,P+b,z0-.05,.28,.6,.015);trim.box(dx-.42,P+1,z0-.04,.06,2,.08);trim.box(dx+.42,P+1,z0-.04,.06,2,.08);trim.box(dx,P+1.98,z0-.04,.9,.06,.08);steel.rod([dx+.28,P+1,z0-.06],[dx+.28,P+1,z0-.12],.025,8,.025,true);}
  for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])trim.box(x+a*(hw+.02),P+H/2,(b>0?z1:z0)+b*.02,.1,H,.1);
  teal.box(x,P+.04,z1+.05,2.9,.08,.05);teal.box(x,P+.04,z0-.05,2.9,.08,.05);teal.box(x+hw+.05,P+.04,(z0+z1)/2,.05,.08,2.4);teal.box(x-hw-.05,P+.04,(z0+z1)/2,.05,.08,2.4);
  // The roof: low and hipped, wide eaves, a fascia, and a white ceiling under the eaves.
  {const o=.5,ey=P+H+.04,py=P+H+.62,X0=x-hw-o,X1=x+hw+o,Z0=z0-o,Z1=z1+o+.25,cx=x,cz=(z0+z1)/2,rx=.5,rz=.35,A:V3=[X0,ey,Z1],B:V3=[X1,ey,Z1],C:V3=[X1,ey,Z0],D:V3=[X0,ey,Z0],E:V3=[cx-rx,py,cz+rz*.6],F:V3=[cx+rx,py,cz+rz*.6],G:V3=[cx+rx,py,cz-rz],Hh:V3=[cx-rx,py,cz-rz];
   teal.quad(A,B,F,E);teal.quad(B,C,G,F);teal.quad(C,D,Hh,G);teal.quad(D,A,E,Hh);teal.quad(E,F,G,Hh);trim.quad([X0,ey-.01,Z0],[X1,ey-.01,Z0],[X1,ey-.01,Z1],[X0,ey-.01,Z1]);
   for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]] as [V3,V3][])bar(trim,[a[0],ey-.08,a[2]],[b[0],ey-.08,b[2]],.04,.16);
   for(const e of [-1,1])for(const f of [-1,1])trim.box(x+e*(hw-.05),P+H+.02,(f>0?z1:z0),.12,.06,.12);
   // A flagpole at the front corner with the red and yellow flag.
   steel.rod([X1-.25,ey-1.2,Z1-.25],[X1-.25,ey+2.6,Z1-.25],.028,8,.02);steel.rod([X1-.25,ey+2.6,Z1-.25],[X1-.25,ey+2.66,Z1-.25],.045,10,.01,true);}
  railing(trim,[[x-1.55,P,z1+.1],[x-1.55,P,z+1.9],[x+1.55,P,z+1.9],[x+1.55,P,z1+.1]],1,1.05,.026);
  // Stairs up the back, with a hand rail on both sides.
  {const sx=x+.62,za=z-1.95,zb=z-4.9,w=.9,n=11,yb=ground(sx,zb);stairs(deck,sx,zb,yb,za,P-.02,w,n,beam);for(const e of [-1,1]){bar(beam,[sx+e*(w/2+.03),yb-.1,zb-.15],[sx+e*(w/2+.03),P-.12,za],.05,.26);steel.rod([sx+e*(w/2+.07),yb+.95,zb],[sx+e*(w/2+.07),P+.95,za-.1],.025,8);steel.rod([sx+e*(w/2+.07),yb,zb],[sx+e*(w/2+.07),yb+.95,zb],.025,8);steel.rod([sx+e*(w/2+.07),P-.05,za-.1],[sx+e*(w/2+.07),P+.95,za-.1],.025,8);}}
  // A rescue can hung on the rail, a ring buoy beside the door, binoculars on the sill.
  red.rod([x-.9,P+.7,z+1.95],[x-.1,P+.7,z+1.95],.09,14,.09,true);red.rod([x-.9,P+.7,z+1.95],[x-1.05,P+.7,z+1.95],.09,14,.03,true);steel.rod([x-.5,P+.79,z+1.95],[x-.5,P+.98,z+1.95],.008,4);
  {const tor=new T.TorusGeometry(.3,.07,10,28).translate(x+.4,P+1.3,z0-.1),o=new T.Mesh(tor,crafted('ring buoy',`float s=step(.5,fract(atan(vOwn.y-${(P+1.3).toFixed(2)},vOwn.x-${(x+.4).toFixed(2)})/6.2832*4.+.125));c=mix(vec3(.9,.88,.83),vec3(.82,.12,.07),s);ro=.45;`));o.castShadow=true;g.add(o);}
  steel.rod([x-.3,P+1.02,z1+.12],[x-.18,P+1.02,z1+.12],.032,10,.032,true);steel.rod([x-.05,P+1.02,z1+.12],[x+.07,P+1.02,z1+.12],.032,10,.032,true);steel.box(x-.115,P+1.02,z1+.12,.12,.04,.05);}
 // A rescue board leaning on a leg of the tower.
 {const b=new T.SphereGeometry(1,24,12).scale(.29,.045,1.45);const tilt=-1.18;b.rotateX(tilt).translate(TX-1.85,1.33,TZ+1.95-.25);const o=new T.Mesh(b,crafted('rescue board',`float s=step(abs(vOwn.x-${(TX-1.85).toFixed(2)}),.05);c=mix(vec3(.84,.13,.08),vec3(.95,.84,.3),s);ro=.35;`));o.castShadow=true;g.add(o);}
 // ---- The volleyball court: two posts, a net with white tape, red and white rods, lines of blue strap held by pegs, a ball.
 {const nx=9.5,za=-9.25,zb=-3.35,lo=1.24,hi=2.24;for(const z of [za,zb]){steel.rod([nx,ground(nx,z)-.4,z],[nx,2.55,z],.05,12);steel.rod([nx,2.55,z],[nx,2.6,z],.06,12,.02,true);for(const e of [-1,1])rope.rod([nx,2.45,z],[nx+e*1.6,ground(nx+e*1.6,z)+.02,z+(z<-6?-.9:.9)],.008,4);}
  net.quad([nx,lo,za+.1],[nx,lo,zb-.1],[nx,hi-.05,zb-.1],[nx,hi-.05,za+.1],[0,0,zb-za-.2,hi-lo-.05]);trim.box(nx,hi-.03,(za+zb)/2,.012,.07,zb-za-.15);trim.box(nx,lo,(za+zb)/2,.01,.05,zb-za-.15);rope.rod([nx,hi-.03,za+.05],[nx,hi-.03,zb-.05],.004,4);
  for(const z of [za+.95,zb-.95])red.rod([nx,lo-.05,z],[nx,hi+.8,z],.008,5);
  const x0=nx-4.5,x1=nx+4.5,z0=-8.25,z1=-4.35,line=(a:[number,number],b:[number,number])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let i=0;i<Math.ceil(L/.8);i++){const k0=i/Math.ceil(L/.8),k1=(i+1)/Math.ceil(L/.8),p:V3=[a[0]+(b[0]-a[0])*k0,0,a[1]+(b[1]-a[1])*k0],q:V3=[a[0]+(b[0]-a[0])*k1,0,a[1]+(b[1]-a[1])*k1];p[1]=ground(p[0],p[2])+.008;q[1]=ground(q[0],q[2])+.008;bar(yellow,p,q,.05,.008,'u');}};
  line([x0,z0],[x1,z0]);line([x1,z0],[x1,z1]);line([x1,z1],[x0,z1]);line([x0,z1],[x0,z0]);for(const [a,b] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]])steel.rod([a,ground(a,b)-.05,b],[a,ground(a,b)+.03,b],.04,8,.04,true);
  const o=new T.Mesh(new T.SphereGeometry(.105,24,16),crafted('ball',`vec3 d=normalize(vOwn-vec3(${(nx+2.1).toFixed(2)},${(ground(nx+2.1,-5.2)+.105).toFixed(3)},-5.2));float k=step(.0,sin(atan(d.z,d.x)*3.))*step(abs(d.y),.62);c=mix(vec3(.94,.92,.86),mix(vec3(.12,.3,.68),vec3(.95,.78,.2),step(0.,d.y)),k);ro=.5;`));o.position.set(nx+2.1,ground(nx+2.1,-5.2)+.105,-5.2);o.castShadow=true;g.add(o);}
 // ---- Parasols in rows, two loungers under each, towels on the sand, a bucket and spade, a cool box.
 const shades:T.Matrix4[]=[],beds:T.Matrix4[]=[],cloths:T.Matrix4[]=[],INK=['#1f6f8b','#d0533b','#e3b23c','#2f8a6a','#3a5ba8','#c8466f'],inks:T.Color[]=[],clothInk:T.Color[]=[];
 const SPOTS:[number,number][]=[[-15.2,-6.4],[-11,-6.8],[-6.6,-6.2],[-15.6,-.8],[-11.2,-.3],[-6.8,-.9],[-13.6,5.3],[-9.2,5.8],[-4.8,5.2],[6.8,.4],[11,.9],[15,.2],[9.6,5.6],[13.8,6]];
 SPOTS.forEach(([x,z],i)=>{if(Math.hypot(x,z)>19.2)return;const y=ground(x,z);shades.push(spot(x,y,z,1,r()*TAU,(r()-.5)*.05,(r()-.5)*.05));inks.push(new T.Color(INK[i%INK.length]));for(const e of [-1,1]){if(i%5===2&&e>0)continue;const bx=x+e*.78,bz=z+.35+(r()-.5)*.2;beds.push(spot(bx,ground(bx,bz)-.01,bz,1,(r()-.5)*.14));}});
 for(const [x,z,t] of [[-12.5,11.5,.3],[-10.8,12.6,-.2],[-7,10.2,.1],[-3.8,13.6,.5],[9.8,10.4,-.3],[-15.4,9,.6]] as const){cloths.push(spot(x,ground(x,z),z,1,t));clothInk.push(new T.Color(INK[(Math.round(x*3)%6+6)%6]));}
 const toys=new Mason();for(const [x,z,k] of [[-9.8,11.3,0],[-3,12.3,1]] as const){const y=ground(x,z);turned(toys,[[.07,y],[.09,y+.17],[.095,y+.18],[0,y+.18]],{x,z,sides:16});toys.rod([x+.12,y+.16,z],[x+.12,y+.2,z],.005,4);toys.box(x+.28,y+.012,z+.1,.11,.012,.16,k);toys.rod([x+.28,y+.02,z+.18],[x+.28,y+.03,z+.48],.012,5);}
 {const x=-7.6,z=11.1,y=ground(x,z);red.box(x,y+.2,z,.62,.38,.4,.4);trim.box(x,y+.42,z,.64,.07,.42,.4);trim.rod([x-.2,y+.47,z-.1],[x+.2,y+.47,z+.08],.015,5);}
 // ---- Palms on the dunes and two on the open sand; marram grass on the dunes.
 const palms:T.Matrix4[]=[];for(const [x,z,k] of [[-14.2,-15.3,.66],[-8.4,-16.4,.6],[-2.6,-15.2,.7],[3.4,-16.6,.62],[9.6,-15.6,.68],[14.3,-13.9,.58],[-18.2,2.8,.6],[18.1,-3.2,.64]] as const)palms.push(spot(x,ground(x,z)-.1,z,k,x*3.3,(r()-.5)*.18,(r()-.5)*.18));
 const grass:[number,number,number,number][]=[];for(let i=0;i<260;i++){const a=r()*TAU,q=12+r()*8.6,x=Math.sin(a)*q,z=Math.cos(a)*q;if(z>-13.4||Math.hypot(x,z)>20.4||Math.abs(x)<1.3)continue;grass.push([x,z,.8+r()*.9,ground(x,z)-.03]);}
 // ---- Gulls resting on the rails and the roof.
 const birds=[at(-6.8,BY+1.035,BZ-BW/2+.06,1,.3),at(3.1,BY+1.035,BZ-BW/2+.06,1,-2.6),at(TX+.6,P+2.5,TZ-.4,1,1.2),at(-.8,BY+1.035,BZ+BW/2-.06,.95,2.2),at(12.6,ground(12.6,10.5),10.5,1,-.6)];
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 add(sand,beachSand('#e7d2a3','max(max((1.-smoothstep(.7,1.8,abs(q.x+9.+sin(q.y*.4)*.7)))*step(q.y,6.)*step(-11.,q.y),step(abs(q.x-9.5),5.)*step(abs(q.y+6.3),2.4)),(1.-smoothstep(1.,2.4,abs(q.x-5.2)))*step(abs(q.y-6.),5.))'),false);
 add(deck,planks({color:'#a88a68',wide:.14,long:3.6,gap:.012,worn:.55}));add(beam,planks({color:'#8c7660',wide:.2,long:4,gap:.004,worn:.7,rough:.9}));add(wood,planks({color:'#9c7a58',wide:.15,long:2.2,gap:.004,worn:.4}));
 add(paint,planks({color:'#e3ecec',wide:.13,long:2.6,gap:.006,worn:.15,rough:.62}));g.add(fused([[trim,'#f3f2ec'],[teal,'#2b8a92'],[red,'#c42f20'],[yellow,'#2b66b8'],[rope,'#d9d2c0'],[toys,'#e8a23a']],coat('#ffffff',.5)));add(steel,coat('#b9c0c4',.3,.85));
 add(pane,rooms({wide:1.2,high:1.1,deep:2,awake:.95}),false);add(bulbs,shining('#ffdc9a',7,.3),false);add(net,netting(.1,'#2c2f33',.1),false);
 const cloth=parasol(),bed=lounger(),sun=canvas('','#f3efe5',.05);{const o=many(g,cloth.cloth,sun,shades,true);inks.forEach((c,i)=>o.setColorAt(i,c));}many(g,cloth.frame,coat('#e9e6df',.4,.3),shades,false);
 many(g,bed.tube,coat('#e8eaea',.25,.6),beds,true);many(g,bed.slat,planks({color:'#c79d6e',wide:.07,long:.6,gap:.002,worn:.2}),beds,true);
 {const o=many(g,towel(),canvas('','#f4f1ea',0),cloths,false);clothInk.forEach((c,i)=>o.setColorAt(i,c));}
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms,true);g.add(tufts(grass,.55));many(g,gull(),gullCoat(),birds,true);
 // The flag on the tower, red over yellow, held by its left edge and moving in the wind.
 const clock={value:0},flagT=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=8;const c=cv.getContext('2d')!;c.fillStyle='#d8301f';c.fillRect(0,0,8,4);c.fillStyle='#f2c230';c.fillRect(0,4,8,4);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;return t;})();
 {const f=new T.Mesh(new T.PlaneGeometry(.9,.6,14,4).translate(.45,-.3,0),windy(new T.MeshStandardMaterial({map:flagT,side:T.DoubleSide,roughness:.8}),.9,.06,clock));f.position.set(TX+1.38+.5-.25+.028,P+2.2+.04+2.6-.04,TZ+.8+.5+.25-.25);f.rotation.y=.5;f.castShadow=true;g.add(f);}
 return {group:g,tick:t=>{clock.value=t;}};}
