import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {DAY} from '../alive';
import {laid,polish,rooms,shining} from '../stuff';
import {coat,crafted,Mason,TAU} from './homes-parts';
import {side} from './homesc-parts';
import {lattice,railing,stairs,turned} from './turned';
import {beachSand,corrugated,dice,many,netting,plaster,room,sheetToward,spot} from './shores-kit';

/**
 * The race track: a winding loop of asphalt seven metres wide for karts, with red and white kerbs on every corner, white lines,
 * a chequered start, a gantry with its row of start lights, walls of tyres where cars could run wide, a fence of mesh, a building of
 * pit garages behind the pit wall, a covered grandstand, a timing tower, marshal posts and tall floodlights. The front looks to +z.
 */
const R=27.4,W=3.5,TY=.07;
const PTS:[number,number][]=[[-12,16.4],[4,16.8],[14.5,14.6],[19.6,7.4],[18.6,-1.6],[12.6,-5.4],[9.2,-11.6],[2.4,-17.6],[-7.4,-17.2],[-12.6,-10.6],[-18.8,-5.2],[-20.2,5.2],[-18,13.6]];
export function racing():Moving{const g=new T.Group(),r=dice(17),sand=new Mason(),road=new Mason(),grass=new Mason(),kerb=new Mason(),paint=new Mason(),check=new Mason(),fence=new Mason(),steel=new Mason(),white=new Mason(),dark=new Mason(),door=new Mason(),pane=new Mason(),bulbs=new Mason(),red=new Mason(),roof=new Mason(),conc=new Mason(),lights=new Mason(),screen=new Mason(),bars=new Mason();
 sand.sheet(40,160,(i,j)=>{const a=j/160*TAU,q=R*i/40;return [Math.sin(a)*q,.03,Math.cos(a)*q];},(i,j)=>[i,j]);
 // ---- The line of the track, its side directions, how sharply it bends at each point.
 const curve=new T.CatmullRomCurve3(PTS.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal'),N=320,C=curve.getSpacedPoints(N).slice(0,N),len=curve.getLength(),cx=C.reduce((s,p)=>s+p.x,0)/N,cz=C.reduce((s,p)=>s+p.z,0)/N;
 const tan=C.map((_,i)=>C[(i+1)%N].clone().sub(C[(i-1+N)%N]).normalize()),nor0=tan.map(t=>new T.Vector3(-t.z,0,t.x)),sign=Math.sign(nor0.reduce((s,n,i)=>s+n.x*(C[i].x-cx)+n.z*(C[i].z-cz),0)),out=nor0.map(n=>n.multiplyScalar(sign));
 const bend=C.map((_,i)=>{const a=tan[(i-3+N)%N],b=tan[(i+3)%N];return (a.x*b.z-a.z*b.x)*sign;});
 const at=(i:number,o:number,y:number):V3=>{const k=(i%N+N)%N,p=C[k],n=out[k];return [p.x+n.x*o,y,p.z+n.z*o];};
 const ribbon=(m:Mason,i0:number,i1:number,a:number,b:number,y:number|((i:number,o:number)=>number))=>{const Y=(i:number,o:number)=>typeof y==='number'?y:y(i,o);sheetToward(m,i1-i0,1,(i,j)=>{const o=a+(b-a)*j;return at(i0+i,o,Y(i0+i,o));},(i,j)=>[(i0+i)*len/N,a+(b-a)*j],[0,1,0]);};
 ribbon(road,0,N,-W,W,TY);for(const e of [-1,1])ribbon(paint,0,N,e*(W-.2)-.06,e*(W-.2)+.06,TY+.004);
 // Kerbs on the corners: on the inside and outside of every bend, a little raised, with a sloping edge.
 const runs:[number,number,number][]=[];{let s=-1;for(let i=0;i<=N;i++){const k=Math.abs(bend[i%N])>.035;if(k&&s<0)s=i;if((!k||i===N)&&s>=0){if(i-s>4)runs.push([s-3,i+3,Math.sign(bend[(s+i>>1)%N])]);s=-1;}}}
 for(const [a,b,sg] of runs)for(const e of [-1,1]){const inner=e===-sg;ribbon(kerb,a,b,e*W,e*(W+(inner?.9:.7)),(_,o)=>TY+.06*Math.min(1,Math.max(0,(Math.abs(o)-W)/.25)));}
 // The start: a chequered band across, grid boxes, the gantry with its lights.
 const S0=Math.round(N*.06);ribbon(check,S0,S0+3,-W,W,TY+.005);for(let k=0;k<6;k++){const i=S0-8-k*7;for(const e of [-1,1]){const o=e*1.6;ribbon(paint,i,i+1,o-1.1,o+1.1,TY+.004);}}
 {const p=C[S0+1],n=out[S0+1],t=tan[S0+1],P=(o:number,y:number,f=0):V3=>[p.x+n.x*o+t.x*f,y,p.z+n.z*o+t.z*f];for(const e of [-1,1]){steel.rod(P(e*(W+1.1),0,0),P(e*(W+1.1),6.2,0),.16,12);conc.box(...P(e*(W+1.1),.2,0),.8,.4,.8);}
  lattice(steel,P(-W-1.1,6.4,0),P(W+1.1,6.4,0),.6,.9,10,.05,[t.x,0,t.z],.5);const turn=Math.atan2(n.x,n.z);dark.box(...P(0,5.55,.35),3.4,.55,.3,turn);for(let k=0;k<5;k++)for(const y of [5.68,5.42]){const q=P(-1.3+k*.65,y,.52);lights.rod(q,[q[0]+t.x*.05,q[1],q[2]+t.z*.05],.1,14,.1,true);}
  check.quad(P(-2.2,7.3,.02),P(2.2,7.3,.02),P(2.2,7.9,.02),P(-2.2,7.9,.02),[0,0,4.4,.6]);}
 // ---- Walls of tyres outside the corners; a fence of mesh round the outside where there is room.
 const tyres:T.Matrix4[]=[],tint:string[]=[];for(const [a,b,sg] of runs){for(let i=a;i<b;i+=2){const p=at(i,(sg>0?1:-1)*(W+2.6),0);if(Math.hypot(p[0],p[2])>R-1)continue;for(let h=0;h<2;h++){tyres.push(spot(p[0],.14+h*.25,p[2],1,r()));tint.push(Math.floor(i/2)%4===0?'#e8e6e0':Math.floor(i/2)%4===2?'#c22a20':'#1c1d1f');}}}
 for(let i=0;i<N;i+=1){const a=at(i,W+4.6,0),b=at(i+1,W+4.6,0);if(Math.hypot(a[0],a[2])>R-.6||Math.hypot(b[0],b[2])>R-.6)continue;if(i>=S0-30&&i<=S0+20)continue;fence.quad([a[0],.05,a[2]],[b[0],.05,b[2]],[b[0],2.3,b[2]],[a[0],2.3,a[2]],[i*len/N,0,(i+1)*len/N,2.25]);if(i%6===0){steel.rod([a[0],0,a[2]],[a[0],2.4,a[2]],.04,6);}steel.rod([a[0],2.32,a[2]],[b[0],2.32,b[2]],.02,4);}
 // ---- Grass inside the loop, the pit lane and its wall, the building of garages.
 {const inner=(i:number)=>at(i,-W-.9,.05);sheetToward(grass,N,1,(i,j)=>{const p=inner(i);return j?[cx,.05,cz]:p;},(i,j)=>{const p=inner(i);return j?[cx,cz]:[p[0],p[2]];},[0,1,0]);}
 const PZ=10.4;{conc.box(-.4,.08,PZ,22,.04,3.4);for(const x of [-11,-6,-1,4,9])paint.box(x,.105,PZ,1.6,.004,.1);conc.box(-.4,.55,PZ+2.1,22,1.0,.35);for(let k=0;k<22;k++)(k%2?red:white).box(-11.2+k,1.08,PZ+2.1,1,.06,.38);
  const bx=-.4,bz=PZ-4.3,bw=20,bd=5,bh=3.4,f=side(bx,bz+bd/2,0),back=side(bx,bz-bd/2,Math.PI);const bays=[-7.5,-2.5,2.5,7.5].map(u=>[u-2,u+2,0,2.8] as [number,number,number,number]);
  f.holes(white,-bw/2,bw/2,0,bh,bays,.3);back.pane(white,-bw/2,bw/2,0,bh);for(const e of [-1,1]){const s=side(bx+e*bw/2,bz,e*Math.PI/2);s.pane(white,-bd/2,bd/2,0,bh);}
  bays.forEach(([a,b],k)=>{const open=k===1;f.pane(door,a,b,open?2.2:0,2.8,-.25,[a,0,b,2.8]);if(open){room(dark,f.at,a,b,.02,2.8,-.3,-4.6,'u');room(conc,f.at,a,b,.02,2.8,-.3,-4.6,'lrbt');for(let t=0;t<5;t++){const q=f.at(a+.6,.3+t*.22,-3.8);tyres.push(spot(q[0],q[1],q[2],1,0));tint.push('#1c1d1f');}const q=f.at(b-.7,.5,-3.9);red.box(q[0],q[1],q[2],.9,1,.5);}});
  white.box(bx,bh+.1,bz,bw+.3,.2,bd+.3);railing(steel,[[bx-bw/2,bh+.2,bz+bd/2],[bx+bw/2,bh+.2,bz+bd/2]],1.05,1.6,.025);pane.quad(...([[-bw/2+.3,bh-.55,.02],[bw/2-.3,bh-.55,.02],[bw/2-.3,bh-.15,.02],[-bw/2+.3,bh-.15,.02]] as V3[]).map(([u,y,o])=>f.at(u,y,o)) as [V3,V3,V3,V3]);
  stairs(conc,bx+bw/2+.8,bz+bd/2,0,bz-bd/2+.3,bh+.2,1.1,16);}
 // ---- The grandstand outside the main straight: steps of concrete, rows of seats, a roof on steel arms.
 const seats:T.Matrix4[]=[],seatInk:string[]=[];{const z0=21.6,x0=-9,x1=5,rows=5;for(let k=0;k<rows;k++){const y=.3+k*.42,z=z0+k*.8;conc.box((x0+x1)/2,y/2,z+.4,x1-x0,y,.8);for(let s=0;s<Math.round((x1-x0)/.55);s++){const x=x0+.3+s*.55;if(Math.hypot(x,z+.3)>R-.8)continue;seats.push(spot(x,y,z+.3,1,0));seatInk.push(['#c22a20','#e8e6e0','#1d4f8a'][(s+k)%3]);}}
  const zb=z0+rows*.8;for(let k=0;k<4;k++){const x=x0+.3+k*(x1-x0-.6)/3;steel.rod([x,0,zb],[x,5.2,zb],.12,10);steel.rod([x,5.2,zb],[x,4.8,z0-.6],.08,8);}roof.quad([x0-.3,4.85,z0-.8],[x1+.3,4.85,z0-.8],[x1+.3,5.25,zb+.2],[x0-.3,5.25,zb+.2],[x0,0,x1,4]);roof.quad([x0-.3,5.24,zb+.2],[x1+.3,5.24,zb+.2],[x1+.3,4.84,z0-.8],[x0-.3,4.84,z0-.8],[x0,0,x1,4]);
  railing(steel,[[x0,.3,z0],[x1,.3,z0]],1,1.4,.025);stairs(conc,x1+.6,z0,0,zb,.3+rows*.42-.42,.9,rows*2);}
 // ---- The timing tower, marshal posts with their flags, floodlights, cones in the pit lane.
 {const x=-12.6,z=PZ-.4;steel.box(x,4,z,1.1,8,.8);screen.box(x,5.2,z+.41,.9,5.2,.02);for(let k=0;k<8;k++){bars.box(x-.12,7.4-k*.62,z+.43,.5,.3,.012);bars.box(x+.28,7.4-k*.62,z+.43,.16,.3,.012);}steel.box(x,8.15,z,1.3,.3,1);}
 for(const i of [Math.round(N*.3),Math.round(N*.62),Math.round(N*.86)]){const p=at(i,-(W+2.2),0);const x=p[0],z=p[2];white.box(x,1.0,z,1.3,2,1.3);dark.box(x,1.4,z+.66,.9,.5,.02);white.box(x,2.06,z,1.6,.12,1.6);steel.rod([x+.5,2.1,z+.5],[x+.5,3.1,z+.5],.02,5);red.quad([x+.5,2.6,z+.5],[x+1.2,2.6,z+.5],[x+1.2,3.05,z+.5],[x+.5,3.05,z+.5]);red.quad([x+1.2,2.6,z+.5],[x+.5,2.6,z+.5],[x+.5,3.05,z+.5],[x+1.2,3.05,z+.5]);}
 for(const [x,z] of [[-17,-14],[16,-13],[-22,15],[22,13]] as const){conc.box(x,.3,z,1.2,.6,1.2);steel.rod([x,.6,z],[x,15,z],.2,12,.12);const t=Math.atan2(-x,-z);steel.box(x,15.2,z,3,.15,.15,t+Math.PI/2);for(let k=0;k<4;k++)for(const h of [15.5,16.1]){const q:V3=[x+Math.cos(t)*(k-1.5)*.7,h,z-Math.sin(t)*(k-1.5)*.7];dark.box(q[0],q[1],q[2],.55,.45,.25,t);bulbs.box(q[0]+Math.sin(t)*.13,q[1],q[2]+Math.cos(t)*.13,.45,.36,.02,t);}}
 const cones:T.Matrix4[]=[];for(let k=0;k<7;k++)cones.push(spot(-10+k*3.2,.1,PZ-1.3+(k%2)*.4,1,r()));
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size){const o=m.mesh(k,s);g.add(o);return o;}return null;};
 add(sand,beachSand('#d6ad75'),false);add(road,laid('asphalt',4,'#7f8286',.9),false);add(paint,coat('#eceae2',.7),false);
 add(kerb,crafted('kerb',`float s=step(.5,fract(vAt.x/1.));c=mix(vec3(.72,.06,.04),vec3(.9,.89,.85),s)*(.86+.2*n3(vOwn*6.));ro=.55;`),false);
 add(check,crafted('chequer',`vec2 p=floor(vAt/.5);float s=mod(p.x+p.y,2.);c=mix(vec3(.06),vec3(.92),s)*(.9+.12*n3(vOwn*9.));ro=.6;`,{side:T.DoubleSide}),false);
 add(grass,crafted('turf',`vec2 q=vOwn.xz;float stripe=step(.5,fract((q.x*.7+q.y*.7)/4.)),n=n3(vec3(q*3.,1.));c=mix(vec3(.18,.36,.1),vec3(.24,.44,.13),stripe)*(.8+.35*n)*(.9+.2*h1(floor(q*120.)));ro=.9;bump=n*.004;`),false);
 add(fence,netting(.06,'#9aa2a6',.14),false);add(steel,coat('#a6adb1',.32,.8));add(white,plaster('#eeeeea',0));add(dark,coat('#1c1f22',.5),false);add(door,corrugated('#9aa3a8',.12,.1));add(pane,rooms({wide:2.4,high:.6,deep:3,awake:.9,office:true}),false);
 add(bulbs,shining('#fff4e0',9,.4),false);add(red,coat('#c22a20',.5),false);{const o=add(roof,polish(new T.MeshStandardMaterial({color:'#d8dde0',roughness:.35,metalness:.6,side:T.DoubleSide})));if(o)o.castShadow=true;}add(conc,laid('paving',3,'#bdb9b2',.9));
 add(lights,crafted('lamps',`c=vec3(.25,.02,.02);ro=.2;`,{more:'uniform float uDay;',uniforms:{uDay:DAY},glow:'vec3(1.,.08,.05)*mix(2.4,.35,uDay)'}),false);add(bars,crafted('bars',`float k=h1(floor(vOwn.yy*1.6));c=mix(vec3(.9,.85,.6),vec3(.6,.85,.95),step(.5,k))*.3;ro=.2;`,{more:'uniform float uDay;',uniforms:{uDay:DAY},glow:'mix(vec3(1.,.9,.6),vec3(.6,.85,1.),step(.5,h1(floor(vOwn.yy*1.6))))*mix(1.6,.3,uDay)'}),false);add(screen,crafted('screen',`c=vec3(.03,.04,.05);ro=.1;`),false);
 {const t=new T.TorusGeometry(.27,.1,8,14).rotateX(Math.PI/2);const o=many(g,t,coat('#ffffff',.85),tyres,true);tint.forEach((c,i)=>o.setColorAt(i,new T.Color(c)));}
 {const s=new Mason();s.box(0,.42,0,.44,.06,.42);s.box(0,.68,.2,.44,.5,.05);s.box(0,.2,0,.06,.42,.06);const o=many(g,s.mesh(new T.Material()).geometry,coat('#ffffff',.45,.1),seats,false);seatInk.forEach((c,i)=>o.setColorAt(i,new T.Color(c)));}
 {const c=new Mason();turned(c,[[.18,0],[.18,.03],[.13,.04],[.03,.7],[0,.7]],{sides:14});many(g,c.mesh(new T.Material()).geometry,crafted('cone',`c=mix(vec3(.95,.35,.05),vec3(.95),step(.32,vOwn.y)*step(vOwn.y,.44));ro=.6;`),cones,true);}
 return {group:g};}
