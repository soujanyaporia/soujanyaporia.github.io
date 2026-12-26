import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {DAY} from '../alive';
import {bush,foliage} from '../trees';
import {tinted} from './homes-parts';
import {dice,leaded,many,Mason,meadow,planks,put,slates,tufts} from './country-kit';
import {along,bar,bench,blooms,hut,lampGlass,lantern,pickets,postLamp,scatter,spikes} from './farlands-kit';

/**
 * A bee garden: a row of white hives of the old English kind, each a stack of sloping lifts under a little gabled roof, standing
 * on legs among lavender. The beekeeper's hut has a window and a stack of spare boxes; a stall by the gate sells jars of honey.
 * A picket fence in front, a hedge behind, and bees going to and fro. Front to +z; metres.
 */
const RIM=9.7;
export function honey():Moving{const g=new T.Group(),r=dice(47),white=new Mason(true),roofs=new Mason(),dark=new Mason(),wood=new Mason(true),frame=new Mason(true),board=new Mason(),tiles=new Mason(),pane=new Mason(),trim=new Mason(true),iron=new Mason(),glow=new Mason(),fence=new Mason(true);
 // ---- The hives: legs, a floor with a landing board, three or four lifts that overlap, a roof with a vent in each gable.
 const homes:[number,number,number][]=[];const hive=(x:number,z:number,turn:number,n:number)=>{const p=along(x,z,turn),B=(m:Mason,u:number,y:number,o:number,w:number,h:number,d:number)=>{const c=p(u,y,o);m.box(c[0],c[1],c[2],w,h,d,turn);};
  for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]])B(white,a*.25,.2,b*.25,.06,.4,.06);B(white,0,.43,0,.6,.06,.6);bar(white,p(0,.4,.48),p(0,.47,.3),.42,.022);B(dark,0,.495,.3,.34,.03,.02);
  let y=.47;for(let i=0;i<n;i++){const h=i===n-1?.16:.25;B(white,0,y+h/2,0,.56,h,.56);B(white,0,y+.025,0,.62,.05,.62);y+=h-.01;}
  const top=y+.04,P=(u:number,yy:number,o:number)=>p(u,yy,o);roofs.quad(P(-.38,top,.36),P(.38,top,.36),P(.38,top+.2,0),P(-.38,top+.2,0));roofs.quad(P(.38,top,-.36),P(-.38,top,-.36),P(-.38,top+.2,0),P(.38,top+.2,0));
  for(const e of [1,-1]){white.quad(P(e*.3,top-.02,e*.3),P(e*.3,top-.02,-e*.3),P(e*.3,top+.16,0),P(e*.3,top+.16,0));B(dark,e*.305,top+.06,0,.012,.03,.12);}B(white,0,top-.04,0,.64,.06,.64);roofs.quad(P(-.38,top-.005,.36),P(-.38,top-.005,-.36),P(.38,top-.005,-.36),P(.38,top-.005,.36));
  homes.push([...p(0,.5,.34)]as [number,number,number]);};
 [[-3.4,-5.6,.25,4],[-1.2,-6.2,.08,3],[1.1,-6.3,-.05,4],[3.4,-5.8,-.2,3],[5.3,-4.95,-.4,4]].forEach(([x,z,t,n])=>hive(x,z,t,n));
 // ---- The hut, with its door to the hives; spare boxes by its wall.
 hut({frame,board,roof:tiles,pane,trim,iron},{x:-6,z:-1.5,turn:.95,w:2.8,d:2.2,eave:2.15,rise:.75,gaps:[{side:0,u0:-.42,u1:.42,y0:.14,y1:1.95,door:true},{side:2,u0:-.4,u1:.4,y0:1.05,y1:1.7},{side:3,u0:-.4,u1:.4,y0:1.05,y1:1.7}]});
 {const p=along(-6,-1.5,.95);for(let i=0;i<3;i++){const c=p(1.15,.14+i*.25,1.4);white.box(c[0],c[1],c[2],.56,.24,.56,.95+i*.07);}const l=p(.75,1.9,1.18);iron.rod(p(.75,2.05,1.1),[l[0],2.05,l[2]],.01,4);lantern(iron,glow,l[0],1.6,l[2]);}
 // ---- The stall: a table under a little roof, jars of honey, an honesty box.
 const jars:T.Matrix4[]=[];{const x=4.4,z=4.6,t=-.5,p=along(x,z,t);for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const c=p(a*.68,.45,b*.28);wood.box(c[0],c[1],c[2],.06,.9,.06,t);const q=p(a*.68,1.25,b*.28);wood.box(q[0],q[1],q[2],.05,.7,.05,t);}const c=p(0,.92,0);wood.box(c[0],c[1],c[2],1.5,.04,.7,t);const s=p(0,1.2,-.22);wood.box(s[0],s[1],s[2],1.4,.03,.22,t);
  const top=1.62;tiles.quad(p(-.85,top,.5),p(.85,top,.5),p(.85,top+.32,0),p(-.85,top+.32,0));tiles.quad(p(.85,top,-.5),p(-.85,top,-.5),p(-.85,top+.32,0),p(.85,top+.32,0));for(const e of [-1,1])for(const f of [-1,1])bar(wood,p(e*.7,top-.02,f*.42),p(e*.7,top+.3,0),.05,.08);
  for(let i=0;i<9;i++)for(let k=0;k<2;k++){const q=p(-.56+i*.14,.94,.05+k*.14);jars.push(put(q[0],q[1],q[2],r()*6));}for(let i=0;i<9;i++){const q=p(-.56+i*.14,1.215,-.22);jars.push(put(q[0],q[1],q[2],r()*6));}const b=p(.58,.99,-.2);dark.box(b[0],b[1],b[2],.18,.14,.14,t);}
 // ---- Fence, gate posts, hedge, lamp, bench.
 const arc=(a0:number,a1:number,n:number)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [Math.sin(a)*RIM,Math.cos(a)*RIM] as [number,number];});pickets(fence,arc(.1,1.75,9));pickets(fence,arc(-.1,-1.75,9));
 {const x0=Math.sin(-.1)*RIM,z0=Math.cos(.1)*RIM,w=Math.abs(x0)*2-.1,c=Math.cos(1.9),s=Math.sin(1.9),P=(u:number,y:number)=>[x0+.05+c*u,y,z0-s*u] as [number,number,number];for(let i=0;i<9;i++)fence.box(...P(.08+i*w/9,.48),.07,.86,.02,1.9);for(const y of [.25,.73])fence.box(...P(w/2,y),w,.07,.025,1.9);bar(fence,P(.06,.22),P(w-.06,.74),.02,.06);}
 const hedge:T.Matrix4[]=[];for(let a=1.8;a<Math.PI*2-1.8;a+=.12){const q=RIM+(r()-.5)*.3,k=1+r()*.3;hedge.push(put(Math.sin(a)*q,-.05,Math.cos(a)*q,r()*6,k,1.5+r()*.4,k));}
 postLamp(wood,iron,glow,1.45,9.25,-Math.PI/2);bench(white,iron,-5.8,3.4,.5,1.4);
 // ---- The ground: a gravel way from the gate to the hut and the hives; lavender in beds, clover in the grass.
 g.add(meadow(RIM+.6,'float w=abs(p.x-.456*p.y+4.42);float a=smoothstep(.95,.6,w)*step(-1.5,p.y);float b=smoothstep(1.1,.8,abs(p.y+3.3));float c=smoothstep(1.4,1.,length(p-vec2(-4.7,-.6)));return max(max(a,b*step(abs(p.x),6.4)),c);',undefined,20,64));
 const lav:[number,number,string,number][]=[];for(const [cx,cz,R] of [[-3.8,6.2,1.3],[2.6,6.8,1.2],[-1.4,-1.0,1.1],[2.8,-.9,1.3],[6.6,1.2,1.2]] as const)for(let i=0;i<110;i++){const a=r()*6.283,q=R*Math.sqrt(r());lav.push([cx+Math.cos(a)*q,cz+Math.sin(a)*q,r()<.8?'#6a4fae':'#8166c0',.42+r()*.16]);}
 g.add(spikes(lav),blooms([...scatter(160,0,RIM-.3,(x,z)=>Math.abs(x-.456*z+4.42)>1.2&&Math.abs(z+3.3)>1.2,5).map(([x,z],i)=>[x,z,i%3?'#f6f3ea':'#d9a0c4',.9] as [number,number,string,number])]));
 const lavBush:T.Matrix4[]=[];for(const [x,z] of lav.filter((_,i)=>i%9===0))lavBush.push(put(x,-.05,z,r()*6,.42,.5,.42));
 const grass:[number,number,number][]=[];for(const [x,z] of scatter(260,0,RIM,(x,z)=>Math.abs(x-.456*z+4.42)>1.1&&Math.abs(z+3.3)>1.2,8))grass.push([x,z,.2+r()*.25]);g.add(tufts(grass,.1));
 // ---- Bees: each keeps to its own hive or flower bed and wanders about it.
 const beeGeo=tinted([[new T.SphereGeometry(1,6,4).scale(.0045,.0045,.0075),'#c98d1b'],[new T.SphereGeometry(1,6,4).scale(.004,.004,.005).translate(0,0,-.007),'#2a2116'],[new T.PlaneGeometry(.01,.006).rotateX(-Math.PI/2).translate(.006,.004,0),'#dfe7ea'],[new T.PlaneGeometry(.01,.006).rotateX(-Math.PI/2).translate(-.006,.004,0),'#dfe7ea']]),bees=new T.InstancedMesh(beeGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.5,side:T.DoubleSide}),72),fly=Array.from({length:72},(_,i)=>{const h=i<50?homes[i%homes.length]:[[-3.8,.5,6.2],[2.6,.5,6.8],[2.8,.5,-.9]][i%3];return {h,a:r()*6.3,b:r()*6.3,f:.6+r()*.8,w:i<50?.9:1.3};});
 g.add(bees);
 const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),one=new T.Vector3(2.2,2.2,2.2),tick=(t:number)=>{/* Bees stay in their hives after dark. */bees.visible=DAY.value>.3;if(!bees.visible)return;fly.forEach((b,i)=>{const s=t*b.f,x=b.h[0]+b.w*(Math.sin(s*.9+b.a)*.7+Math.sin(s*2.3+b.b)*.3),z=b.h[2]+b.w*(Math.cos(s*.7+b.b)*.6+Math.sin(s*1.9+b.a)*.25)+b.w*.4,y=b.h[1]+.25+b.w*(.35+.3*Math.sin(s*1.3+b.a+b.b));v.set(x,y,z);q.setFromEuler(e.set(0,Math.atan2(Math.cos(s*.9+b.a)*.63,-Math.sin(s*.7+b.b)*.42),0));bees.setMatrixAt(i,m4.compose(v,q,one));});bees.instanceMatrix.needsUpdate=true;};tick(0);bees.computeBoundingSphere();bees.frustumCulled=false;
 // ---- Materials.
 const paint=planks({color:'#eeebe2',wide:.11,worn:.2,bare:'#a8a093'});
 g.add(white.mesh(paint),roofs.mesh(new T.MeshStandardMaterial({color:'#7d8285',roughness:.45,metalness:.6})),dark.mesh(new T.MeshStandardMaterial({color:'#1d1b19',roughness:.9})),fence.mesh(paint),wood.mesh(planks({color:'#8f7a60',wide:.14,worn:.3})),frame.mesh(planks({color:'#7a6650',wide:.14,worn:.3})),board.mesh(planks({color:'#5f6f58',wide:.18,across:true,gap:.004,worn:.25,bare:'#8c8271'})),trim.mesh(paint),tiles.mesh(slates({color:'#9a5236',wide:.22,high:.2,moss:.5,vary:.5})),pane.mesh(leaded({size:60,night:1.9}),false),iron.mesh(new T.MeshStandardMaterial({color:'#2b2a29',roughness:.5,metalness:.7})),glow.mesh(lampGlass(),false),
  many(bush().leaves[0],foliage('bush'),hedge,true),many(bush().leaves[1],foliage('bush'),lavBush,false),many(tinted([[new T.CylinderGeometry(.034,.032,.085,12).translate(0,.0425,0),'#c27a16'],[new T.CylinderGeometry(.036,.036,.02,12).translate(0,.093,0),'#b9993d']]),new T.MeshStandardMaterial({vertexColors:true,roughness:.15,metalness:.1,envMapIntensity:1.3}),jars,true));
 return {group:g,tick};}
