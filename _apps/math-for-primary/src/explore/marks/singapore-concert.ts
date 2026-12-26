import * as T from 'three';
import {ripples} from '../../game3d/real/kit';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {PETALS,aged,ball,disc,greens,hoop,lantern,luck,many,put,seat,side,warmed} from './homesc-parts';

/**
 * The concert hall on the bay: two round shells of glass, each covered with folded sun shades of aluminium like the skin of a durian.
 * Between them lies a glass foyer under a thin white roof; broad steps go down to the water. The front looks to +z; metres.
 */
interface Shell{x:number;z:number;a:number;b:number;h:number;turn:number;n:number}
const HALL:Shell={x:-8.3,z:-3.6,a:8.1,b:11.6,h:13.4,turn:.2,n:58},STAGE:Shell={x:8.7,z:-3.9,a:7.7,b:10.8,h:11.8,turn:-.2,n:54},Y=.99;
/** A point on a shell. The square net (s,t from -1 to 1) is pulled round so that no line of shades ever bunches up. */
const skin=(S:Shell,s:number,t:number,out=0):T.Vector3=>{const X=s*Math.sqrt(1-t*t/2),Z=t*Math.sqrt(1-s*s/2),r=Math.min(1,Math.hypot(X,Z)),f=r*Math.PI/2,k=r>1e-6?Math.sin(f)**.86/r:1.4,x=X*k*(S.a+out),z=Z*k*(S.b+out),y=Math.cos(f)**.8*(S.h+out)*(1+.07*Z),c=Math.cos(S.turn),q=Math.sin(S.turn);return new T.Vector3(S.x+x*c+z*q,Y+Math.max(0,y),S.z-x*q+z*c);};
export function concert():Moving{const g=new T.Group(),glass=new Mason(),net=new Mason(),shade=new Mason(),white=new Mason(),foyer=new Mason(),steel=new Mason(),stone=new Mason(),step=new Mason(),pave=new Mason(),wood=new Mason(),strip=new Mason(),iron=new Mason(),bulbs=new Mason(),water=new Mason(),back=new Mason(),soil=new Mason(),clearG=new Mason(),shrubs:T.Matrix4[]=[],hues:T.Color[]=[],rnd=luck(41);
 const A=(v:T.Vector3):V3=>[v.x,v.y,v.z];
 // ---- The shells: dark glass, a net of steel, and on every diamond a folded shade that opens downwards.
 for(const S of [HALL,STAGE]){const N=S.n,at=(i:number,j:number,o=0)=>skin(S,i/N*2-1,j/N*2-1,o),mid=new T.Vector3(S.x,Y+S.h*.25,S.z);glass.sheet(N,N,(i,j)=>A(at(i,j)),(i,j)=>[i,j],true);
  for(let i=1;i<N;i++)for(let j=1;j<N;j++){if((i+j)%2===0)continue;const P=[at(i-1,j),at(i+1,j),at(i,j-1),at(i,j+1)],c=at(i,j),n=c.clone().sub(mid);n.y*=.8;n.normalize();if(c.y<Y+.35)continue;
   /* Sort the four corners round the middle: the highest is the top, then the two sides, then the foot. */const up=new T.Vector3(0,1,0).addScaledVector(n,-n.y);if(up.lengthSq()<.02)up.set(Math.sin(S.turn),0,Math.cos(S.turn)).multiplyScalar(-1);up.normalize();const right=new T.Vector3().crossVectors(up,n).normalize();
   const ring=P.map(p=>({p:p.clone().addScaledVector(n,.1),a:Math.atan2(p.clone().sub(c).dot(right),p.clone().sub(c).dot(up))})).sort((a,b)=>a.a-b.a);let k=0;for(let e=1;e<4;e++)if(Math.abs(ring[e].a)<Math.abs(ring[k].a))k=e;const top=ring[k].p,R=ring[(k+1)%4].p,foot=ring[(k+2)%4].p,L=ring[(k+3)%4].p;
   const size=Math.min(L.distanceTo(R),top.distanceTo(foot)),sun=.34+.32*Math.max(0,n.y)+.16*Math.abs(Math.sin(i*.31)*Math.cos(j*.27)),tip=L.clone().add(R).multiplyScalar(.5).lerp(foot,.3).addScaledVector(n,size*sun+.1);
   shade.quad(A(L),A(tip),A(top),A(top),[0,0,.6,.6]);shade.quad(A(tip),A(R),A(top),A(top),[0,0,.6,.6]);
   for(const [a,b] of [[L,foot],[foot,R]])net.rod(A(a),A(b),.032,4);net.rod(A(top),A(tip),.018,3);}
  // The foot: a stone ring with a line of light, and short steel legs under the glass.
  const M=72,foot=(i:number,o:number,y:number):V3=>{const a=i/M*Math.PI*2,c=Math.cos(S.turn),q=Math.sin(S.turn),x=Math.sin(a)*(S.a+o),z=Math.cos(a)*(S.b+o);return [S.x+x*c+z*q,y,S.z-x*q+z*c];};
  for(let i=0;i<M;i++){const Q=(m:Mason,o0:number,y0:number,o1:number,y1:number)=>m.quad(foot(i,o0,y0),foot(i+1,o0,y0),foot(i+1,o1,y1),foot(i,o1,y1),[i*.8,y0+o0,i*.8+.8,y1+o1+(y0===y1?.4:0)]);Q(stone,.42,Y,.42,Y+.42);Q(stone,.42,Y+.42,-.1,Y+.42);Q(strip,.425,Y+.3,.425,Y+.345);steel.rod(foot(i,.3,Y+.42),foot(i+1,.3,Y+.42),.045,5);}}
 // ---- The foyer between the shells: a bent glass front, two floors high.
 const F=17,front=(i:number,o=0):V3=>{const u=i/F*2-1;return [u*8.6,0,9.2+o-2.2*u*u];},fy=(p:V3,y:number):V3=>[p[0],y,p[2]],H=5.6;
 for(let i=0;i<F;i++){const a=front(i),b=front(i+1),w=Math.hypot(b[0]-a[0],b[2]-a[2]),t=-Math.atan2(b[2]-a[2],b[0]-a[0]),f=side((a[0]+b[0])/2,(a[2]+b[2])/2,t),door=i%4===2&&i>1&&i<F-1||i===8;foyer.quad(fy(a,Y),fy(b,Y),fy(b,Y+H),fy(a,Y+H),[i*w,0,i*w+w,H]);
  steel.rod(fy(a,Y),fy(a,Y+H),.075,8);for(const y of [.02,3.2,3.5,H-.06])f.block(steel,-w/2,w/2,Y+y,Y+y+.07,-.02,.07);f.block(white,-w/2,w/2,Y+3.27,Y+3.5,-.05,.1);steel.rod(f.at(0,Y+(door?2.5:0),.03),f.at(0,Y+H,.03),.022,5);
  // Slim fins that carry the glass, and pairs of doors with long handles.
  f.block(clearG,-w/2-.012,-w/2+.012,Y+3.5,Y+H,.05,.34);
  if(door){f.block(steel,-w/2+.06,w/2-.06,Y+2.42,Y+2.54,.02,.2);for(const e of [-1,1]){f.block(steel,e*w/4-w/4+.05,e*w/4-w/4+.1,Y,Y+2.42,.03,.11);f.block(steel,e*w/4+w/4-.1,e*w/4+w/4-.05,Y,Y+2.42,.03,.11);f.block(steel,e*w/4-w/4+.05,e*w/4+w/4-.05,Y,Y+.22,.03,.1);steel.rod(f.at(e*.09,Y+.75,.16),f.at(e*.09,Y+1.75,.16),.018,6);for(const y of [.85,1.65])steel.rod(f.at(e*.09,Y+y,.05),f.at(e*.09,Y+y,.16),.01,4);}f.block(white,-w/2-.1,w/2+.1,Y+2.62,Y+2.7,.05,1.1);f.block(strip,-w/2+.1,w/2-.1,Y+2.595,Y+2.62,.4,.5);}}
 steel.rod(fy(front(F),Y),fy(front(F),Y+H),.075,8);
 // A thin white roof floats over it, held by slanting columns; lamps sit in its ceiling.
 const lid=(i:number,j:number,d:number):V3=>{const u=i/28*2-1,v=j/8,z=-1+v*(12.8-2.4*u*u);return [u*(9.6+.6*v),Y+H+.32+.9*Math.sin(v*2.2)+.35*Math.cos(u*2.4)-d*(1-.75*v**3),z];};white.sheet(28,8,(i,j)=>lid(i,j,0),(i,j)=>[i*.7,j*1.4],true);white.sheet(28,8,(i,j)=>lid(i,j,.42),(i,j)=>[i*.7,j*1.4]);for(let i=0;i<28;i++)white.quad(lid(i,8,.42),lid(i+1,8,.42),lid(i+1,8,0),lid(i,8,0));for(const i of [0,28])for(let j=0;j<8;j++)i?white.quad(lid(i,j+1,.42),lid(i,j,.42),lid(i,j,0),lid(i,j+1,0)):white.quad(lid(i,j,.42),lid(i,j+1,.42),lid(i,j+1,0),lid(i,j,0));
 for(let i=2;i<27;i+=2){const p=lid(i,7.3,.43);bulbs.rod([p[0],p[1]-.02,p[2]],[p[0],p[1]+.03,p[2]],.09,8);bulbs.rod([p[0],p[1]-.021,p[2]],[p[0],p[1]-.02,p[2]],.001,8,.09);}
 for(const u of [-7.4,-3.7,3.7,7.4]){const z=10.9-.03*u*u,p=lid(14+u/10*14,7,.4);for(const e of [-1,1])white.rod([u,Y,z],[u+e*.75,p[1]-.02,p[2]+.1],.11,12,.07);white.rod([u,Y,z],[u,Y+.1,z],.3,16);}
 // ---- Behind the foyer: the long back house with stage doors, a green roof and vents.
 {const b=side(0,-13.4,Math.PI),W=9.5;const doors:[number,number,number,number][]=[[-6.2,-3.4,Y,Y+3],[2.6,3.7,Y,Y+2.4],[5.2,6.3,Y,Y+2.4]],win:[number,number,number,number][]=Array.from({length:8},(_,i)=>[-8.4+i*2.2,-7+i*2.2,Y+4,Y+5.2]);b.holes(back,-W,W,Y,Y+6,[...doors,...win],.3);for(const h of win){b.pane(foyer,...h,-.28);b.block(steel,(h[0]+h[1])/2-.03,(h[0]+h[1])/2+.03,h[2],h[3],-.28,-.2);}
  for(let i=0;i<15;i++)b.block(steel,-6.2,-3.4,Y+i*.2,Y+i*.2+.17,-.28,-.2);for(const h of doors.slice(1)){b.pane(steel,...h,-.2);b.block(iron,h[1]-.2,h[1]-.16,Y+1,Y+1.3,-.2,-.12);}b.block(back,-W-.1,W+.1,Y+6,Y+6.4,-.4,.12);for(const e of [-1,1]){const f=side(e*W,-7.6,e*Math.PI/2);f.pane(back,-5.8,5.8,Y,Y+6,0);f.block(back,-5.9,5.9,Y+6,Y+6.4,-.4,.12);}soil.quad([-W,Y+6.2,-1.2],[W,Y+6.2,-1.2],[W,Y+6.2,-13.4],[-W,Y+6.2,-13.4]);
  for(let i=0;i<46;i++){const x=-9+rnd()*18,z=-13-0+rnd()*1.6;shrubs.push(put(x,Y+6.15,z,.5+rnd()*.35,rnd()*6));hues.push(new T.Color().setHSL(.22+rnd()*.08,.4,.85));}for(const x of [-2,0,2]){steel.box(x,Y+6.9,-11.2,1.2,1.3,1.4);for(let i=0;i<6;i++)iron.box(x,Y+6.45+i*.18,-11.92,1.05,.05,.06,0,'f');}}
 // ---- The raised square with round steps down to the water side.
 const STEPS=6,R=15.6;disc(pave,0,0,0,R,Y,96);for(let i=0;i<STEPS;i++){const y=Y-i*.15,r=R+i*.46;hoop(step,0,0,r,y-.15,y,96);if(i)disc(step,0,0,r-.46,r,y,96);if(i%2)hoop(strip,0,0,r+.004,y-.055,y-.03,96,-1.05,1.05);}disc(pave,0,0,R+2.3,19.9,.1,96);
 // Wooden seats on some steps, rails that lead down, planters where the steps end.
 for(const a of [-.86,-.5,.5,.86])for(let k=0;k<7;k++){const t=a-.13+k*.0435;wood.box(Math.sin(t)*(R+.72),Y-.12,Math.cos(t)*(R+.72),.66,.09,.42,t);wood.box(Math.sin(t)*(R+1.64),Y-.42,Math.cos(t)*(R+1.64),.68,.09,.42,t);}
 for(const a of [-.27,.27,-1.12,1.12]){const p=(r:number,y:number):V3=>[Math.sin(a)*r,y,Math.cos(a)*r];for(const h of [.62,.95])steel.rod(p(R-.2,Y+h),p(R+2.5,.09+h),.024,8);for(const r of [R-.2,R+1.1,R+2.5]){const y=Y-(Y-.09)*Math.max(0,(r-R+.2)/2.7);steel.rod(p(r,y-.1),p(r,y+.95),.026,8);}}
 for(let i=0;i<14;i++){const a=1.35+i/13*(Math.PI*2-2.7),x=Math.sin(a)*(R+1.1),z=Math.cos(a)*(R+1.1);stone.box(x,.55,z,3.2,1.1,1.5,a);soil.box(x,1.08,z,3,.06,1.3,a);for(let k=0;k<5;k++){const s=side(x,z,a).at(-1.3+k*.65,1.05,(rnd()-.5)*.5);shrubs.push(put(...s,.55+rnd()*.3,rnd()*6));hues.push(k%2&&i%2?PETALS[(i+k)%5]:new T.Color().setHSL(.24+rnd()*.07,.4,.8+rnd()*.2));}}
 // Two still pools beside the steps with a stone rim, fed by a thin sheet of water.
 for(const e of [-1,1]){const f=side(e*13.1,5.6,e*.95);f.block(stone,-3.4,3.4,Y,Y+.45,-.9,.9);water.quad(f.at(-3.2,Y+.46,.7),f.at(3.2,Y+.46,.7),f.at(3.2,Y+.46,-.7),f.at(-3.2,Y+.46,-.7));for(const [a,b,c,d] of [[-3.4,3.4,.7,.95],[-3.4,3.4,-.95,-.7],[-3.45,-3.2,-.95,.95],[3.2,3.45,-.95,.95]])f.block(stone,a,b,Y+.4,Y+.52,c,d);f.block(strip,-3.2,3.2,Y+.08,Y+.12,.9,.905);}
 for(const [x,z,t] of [[-4.6,13.1,-.1],[4.6,13.1,.1],[-9.6,10.9,-.55],[9.6,10.9,.55]])seat(wood,iron,x,z,t,1.9,Y);
 for(const a of [-1.0,-.68,-.36,.36,.68,1.0])lantern(iron,bulbs,Math.sin(a)*(R-.5),Math.cos(a)*(R-.5),3.4,Y);for(let i=0;i<10;i++){const a=.35+i/9*(Math.PI*2-.7);lantern(iron,bulbs,Math.sin(a)*19.3,Math.cos(a)*19.3,3.4);}
 // A shining sculpture: three rising notes on curved stems.
 for(let i=0;i<3;i++){const x=-1.1+i*1.1,h=1.7+i*.5,z=12.2;steel.rod([x,Y+.3,z],[x+.12,Y+.3+h,z],.035,8);const p=(k:number):V3=>[x+.12+.38*Math.sin(k*1.9),Y+.3+h-.55*k*k+.03,z];for(let k=0;k<6;k++)steel.rod(p(k/6),p((k+1)/6),.05-.006*k,7);ball(steel,x-.14,Y+.38,z,.2,9,.72);}stone.box(0,Y+.12,12.2,3.6,.24,1);
 // Palms in square beds of the outer ring.
 const palms:T.Matrix4[]=[];for(const a of [-.98,-.6,.6,.98,2.2,-2.2]){const x=Math.sin(a)*(Math.abs(a)>1?18.9:18.7),z=Math.cos(a)*(Math.abs(a)>1?18.9:18.7);stone.box(x,.24,z,1.5,.3,1.5,a);soil.box(x,.4,z,1.3,.04,1.3,a);palms.push(put(x,.38,z,.78+.1*rnd(),rnd()*6));for(let k=0;k<4;k++){shrubs.push(put(x+(k%2-.5)*.8,.36,z+((k>>1)-.5)*.8,.34,k));hues.push(PETALS[(k+Math.round(a*10+30))%5]);}}
 // ---- Materials.
 const metal=polish(new T.MeshStandardMaterial({color:'#dcdfe0',roughness:.3,metalness:.7})),alu=warmed(new T.MeshStandardMaterial({color:'#cfc8b4',roughness:.42,metalness:.45,side:T.DoubleSide,envMapIntensity:1.1}),'#ffc877',.42),dark=warmed(polish(new T.MeshStandardMaterial({color:'#3f5a63',roughness:.07,metalness:.75,envMapIntensity:1.2})),'#ff9348',6),wave=ripples();wave.repeat.set(.4,.4);const wet=polish(new T.MeshStandardMaterial({color:'#2b6b75',roughness:.05,normalMap:wave,normalScale:new T.Vector2(.25,.25)}));
 g.add(glass.mesh(dark),net.mesh(new T.MeshStandardMaterial({color:'#d9d8d0',roughness:.45,metalness:.4}),false),shade.mesh(alu),white.mesh(plates({color:'#f0f1ef',wide:1.6,high:1.4,rough:.4,metal:.1,joint:.007})),foyer.mesh(rooms({wide:2.1,high:3.3,deep:8,office:true,awake:.95,tint:'#a5bac2'}),false),steel.mesh(metal),stone.mesh(aged(plates({color:'#a9a59b',wide:1.2,high:.6,rough:.7,metal:0,joint:.008}))),step.mesh(aged(plates({color:'#b7b2a6',wide:1.5,high:.46,rough:.75,metal:0,joint:.006})),false),pave.mesh(laid('paving',2.4,'#ddd8cd',.8),false),wood.mesh(laid('wood',1.5,'#eccfa6',.65)),strip.mesh(shining('#ffd592',5,.2),false),iron.mesh(new T.MeshStandardMaterial({color:'#2d3234',roughness:.45,metalness:.6})),bulbs.mesh(shining('#ffdf9e',6,.3),false),water.mesh(wet,false),back.mesh(aged(plates({color:'#b9b4a8',wide:2.4,high:1.2,rough:.7,metal:0}))),soil.mesh(laid('dirt',1.2,'#8a7a66',.98),false),clearG.mesh(new T.MeshStandardMaterial({color:'#bcd6da',transparent:true,opacity:.4,roughness:.1}),false));
 greens(g,shrubs,1,i=>hues[i]);for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms);
 return {group:g,tick:t=>{wave.offset.set(t*.02,t*.013);}};}
