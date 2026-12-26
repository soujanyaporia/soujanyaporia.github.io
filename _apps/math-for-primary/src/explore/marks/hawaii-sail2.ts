import * as T from 'three';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,polish,rooms,shining} from '../stuff';
import {bush,foliage} from '../trees';
import {many,noise,spot} from './turned';
import {crafted,planks,sailcloth} from './homes-parts';
import {bar,deck,flight,guard,lavaWall,mound,postLamp,sea,seat,timber} from './islands-kit';

/**
 * The Sailing Club: a sea wall of lava stone with a railing, a concrete slipway into the harbour, a timber jetty with railings and
 * small sailing dinghies moored along it, one more on its trolley at the top of the slip with its sail up. Behind, the clubhouse
 * of white boards with a green tin roof and a veranda, and a flagpole with a string of signal flags. Front looks to +z; metres.
 */
const SEA=.3,LAND=.95,WZ=-1;
/** A sailing dinghy 4.2 m long, bow to -z: hull, deck, spars; `up` raises the sail, otherwise it lies rolled on the boom. */
function dinghy(){const hull=new Mason(),top=new Mason(),spar=new Mason(),sail=new Mason(),rolled=new Mason(),L=4.2,B=1.4,w=(t:number)=>B/2*(1-Math.max(0,(t-.38)/.62)**1.7)*(t<.06?.86+t*2.3:1),d=(t:number)=>.42*(1-.25*t),z=(t:number)=>L/2-L*t;
 hull.sheet(30,14,(i,j)=>{const t=i/30,f=j/14*Math.PI;return [w(t)*Math.cos(f),.42-d(t)*Math.pow(Math.sin(f),.6)+.12*t*t,z(t)];},(i,j)=>[i/30*L,j/14*1.6],true);
 top.sheet(30,6,(i,j)=>{const t=i/30;return [w(t)*(1-2*j/6),.42+.12*t*t,z(t)];},(i,j)=>[i/30*L,j/6*B]);
 hull.sheet(1,14,(i,j)=>{const f=j/14*Math.PI;return [w(0)*Math.cos(f)*i,.42-d(0)*Math.pow(Math.sin(f),.6)*i,L/2];},(i,j)=>[i,j],true);
 spar.rod([0,.42,-.4],[0,6.6,-.4],.045,10,.03);spar.rod([0,1.25,-.38],[0,1.25,2.2],.035,8);top.box(0,.5,.9,.9,.12,1.1);spar.rod([0,.42,L/2],[0,-.35,L/2+.15],.02,6);spar.box(0,-.15,L/2+.12,.04,.6,.3);spar.box(0,-.25,-.3,.04,.8,.5);
 sail.quad([0,1.3,-.33],[0,1.3,2.15],[0,6.5,-.33],[0,6.5,-.33],[0,0,2.5,5.2]);rolled.rod([0,1.4,-.36],[0,1.36,2.1],.11,10,.08);
 const o=(m:Mason)=>m.mesh(new T.MeshBasicMaterial()).geometry;return {hull:o(hull),top:o(top),spar:o(spar),sail:o(sail),rolled:o(rolled)};}
export function sail2():Moving{const g=new T.Group(),land=new Mason(),wall=new Mason(),cope=new Mason(),slip=new Mason(),boards=new Mason(),frame=timber(.2),rail=timber(.1),walls=timber(.2),trim=new Mason(),tin=new Mason(),pane=new Mason(),pole=new Mason(),flags=new Mason(),metal=new Mason(),glow=new Mason(),red=new Mason(),green=new Mason(),pave=new Mason(),rock=new Mason(),boats:{m:T.Matrix4;c:string;up:boolean}[]=[],palms:T.Matrix4[]=[],shrubs:T.Matrix4[]=[];
 const fc:string[]=[];
 // ---- The land, the sea wall with its coping and railing, the harbour water.
 land.sheet(16,64,(i,j)=>{const x=-15.9+31.8*j/64,z1=Math.sqrt(Math.max(0,16.2**2-x*x)),z=WZ+(Math.max(WZ,z1)-WZ)*i/16;return [x,LAND-(LAND-.05)*Math.max(0,Math.min(1,(z-9.5)/6.5))**1.5+.03*noise(x*.4,z*.4,1)*(i?1:0),z];},(i,j)=>{const x=-15.9+31.8*j/64,z1=Math.sqrt(Math.max(0,16.2**2-x*x));return [x,WZ+(Math.max(WZ,z1)-WZ)*i/16];});
 wall.quad([16,-1.2,WZ],[-16,-1.2,WZ],[-16,LAND,WZ],[16,LAND,WZ],[0,0,32,LAND+1.2]);cope.box(0,LAND+.06,WZ+.25,32,.12,.6);
 const water=sea(16,SEA,(_x,z)=>Math.min(1,Math.max(0,(-z-2)/10)),{a0:-.03,a1:-Math.PI+.03,shallow:'#3b9aa0',far:'#11586f'});g.add(water.mesh);
 guard(rail,[[-15.2,LAND,WZ+.35],[-3.4,LAND,WZ+.35]],{high:1.1,gap:1.7});guard(rail,[[-.2,LAND,WZ+.35],[2.7,LAND,WZ+.35]],{high:1.1,gap:1.5});guard(rail,[[5.3,LAND,WZ+.35],[15.2,LAND,WZ+.35]],{high:1.1,gap:1.7});
 for(const e of [-1,1])mound(rock,e*15.6,WZ-.4,1.4,1.2,1.4,e*3,{y:-.4,nu:8,nv:14});
 // ---- The slipway: a ramp of grooved concrete into the water, with low kerbs.
 slip.quad([-3.2,LAND+.01,WZ+.6],[-.4,LAND+.01,WZ+.6],[-.4,-.6,-9.5],[-3.2,-.6,-9.5],[0,0,2.8,11]);slip.quad([-3.2,LAND+.01,WZ+2.6],[-.4,LAND+.01,WZ+2.6],[-.4,LAND+.01,WZ+.6],[-3.2,LAND+.01,WZ+.6],[0,0,2.8,2]);for(const x of [-3.35,-.25])bar(cope,[x,LAND+.1,WZ+.6],[x,-.5,-9.5],.3,.2);
 // ---- The jetty: piles, boards, railings both sides, lights at its end.
 const JX=4,JY=LAND-.05;deck(boards,frame,[JX,JY,WZ+.4],[JX,JY,-13.6],2.2,{foot:-1.2,pile:2.4});for(const e of [-1,1])guard(rail,[[JX+e*1.1,JY,WZ+.2],[JX+e*1.1,JY,-13.6]],{high:1.1,gap:1.6});guard(rail,[[JX-1.1,JY,-13.6],[JX+1.1,JY,-13.6]],{high:1.1,gap:1.1});
 for(const e of [-1,1]){const x=JX+e*1.1;metal.rod([x,JY+1.1,-13.6],[x,JY+1.6,-13.6],.04,8);(e<0?red:green).rod([x,JY+1.6,-13.6],[x,JY+1.82,-13.6],.07,10);}
 for(let z=-3.8;z>-13;z-=3.1)for(const e of [-1,1])metal.rod([JX+e*1.16,JY-.06,z],[JX+e*1.16,JY+.14,z],.05,8,.04);
 // ---- Boats: three moored along the jetty, sails rolled; one on its trolley at the top of the slip, sail up.
 for(const [x,z,c] of [[JX+2.1,-5.4,'#f3f1ea'],[JX-2.1,-7.6,'#2f6fb0'],[JX+2.1,-10.8,'#c8372a']] as const)boats.push({m:spot(x,SEA-.32,z,1,Math.PI+(x>JX?.05:-.05)),c,up:false});
 boats.push({m:new T.Matrix4().compose(new T.Vector3(-1.8,LAND+.42,WZ+3.2),new T.Quaternion().setFromEuler(new T.Euler(0,Math.PI*.04,0)),new T.Vector3(1,1,1)),c:'#f2c23a',up:true});
 {const x=-1.8,z=WZ+3.2;for(const e of [-1,1]){metal.rod([x+e*.6,LAND+.3,z-1.2],[x+e*.6,LAND+.3,z+1.4],.03,6);turnedWheel(metal,x+e*.82,LAND+.22,z+.6);}metal.rod([x-.6,LAND+.3,z+1.4],[x+.6,LAND+.3,z+1.4],.03,6);metal.rod([x,LAND+.3,z+1.4],[x,LAND+.3,z+2.4],.03,6);}
 // ---- The clubhouse: white boards, windows, a door to the road, a veranda that looks over the water, a green tin roof.
 const CX=-8.4,CZ=6.6,HW=3.8,HD=2.6,HH=3.1;for(const [a,b,c,d] of [[[CX-HW,CZ+HD],[CX+HW,CZ+HD],0,1],[[CX+HW,CZ+HD],[CX+HW,CZ-HD],1,0],[[CX+HW,CZ-HD],[CX-HW,CZ-HD],0,-1],[[CX-HW,CZ-HD],[CX-HW,CZ+HD],-1,0]] as [[number,number],[number,number],number,number][]){void c;void d;walls.quad([a[0],LAND,a[1]],[b[0],LAND,b[1]],[b[0],LAND+HH,b[1]],[a[0],LAND+HH,a[1]]);}
 const win=(x:number,z:number,turn:number,w:number,h:number,y:number)=>{const c=Math.cos(turn),s=Math.sin(turn);pane.box(x,y,z,w,h,.04,turn);for(const e of [-1,1]){trim.box(x+e*(w/2+.04)*c,y,z-e*(w/2+.04)*s,.08,h+.16,.1,turn);}trim.box(x,y+h/2+.06,z,w+.24,.1,.12,turn);trim.box(x+s*.04,y-h/2-.05,z+c*.04,w+.2,.07,.18,turn);trim.box(x,y,z,.04,h,.06,turn);};
 for(const x of [-2.6,2.6])win(CX+x,CZ+HD+.02,0,1.2,1.3,LAND+1.6);for(const x of [-3,-1,1,3])win(CX+x,CZ-HD-.02,0,1.3,1.5,LAND+1.55);for(const e of [-1,1])win(CX+e*(HW+.02),CZ,Math.PI/2,1.2,1.3,LAND+1.6);
 trim.box(CX,LAND+1.1,CZ+HD+.03,1.2,2.2,.06);pane.box(CX,LAND+1.15,CZ+HD+.06,.9,1.9,.03);trim.box(CX,LAND+2.3,CZ+HD+.05,1.4,.12,.12);for(let i=0;i<3;i++)pave.box(CX,LAND-.08-i*.15+.0,CZ+HD+.35+i*.3,1.8,.16,.3);
 // Gable roof of ribbed tin with deep eaves over the veranda, fascia boards.
 {const E=.5,RY=LAND+HH,Rz0=CZ-HD-2.6,Rz1=CZ+HD+E,ridge=RY+1.9,mz=(Rz0+Rz1)/2,X0=CX-HW-E,X1=CX+HW+E;tin.quad([X0,RY-.05,Rz1],[X1,RY-.05,Rz1],[X1,ridge,mz],[X0,ridge,mz],[0,0,X1-X0,3.3]);tin.quad([X1,RY-.05,Rz0],[X0,RY-.05,Rz0],[X0,ridge,mz],[X1,ridge,mz],[0,0,X1-X0,3.3]);for(const [x,s] of [[X0,-1],[X1,1]] as const){const q:V3[]=[[x,RY-.05,Rz0],[x,RY-.05,Rz1],[x,ridge,mz]];s>0?walls.quad(q[1],q[0],q[2],q[2]):walls.quad(q[0],q[1],q[2],q[2]);}
  trim.box(CX,ridge+.04,mz,X1-X0+.1,.08,.25);for(const z of [Rz0,Rz1])trim.box(CX,RY-.12,z,X1-X0,.22,.05);
  // The veranda: deck, posts and railing on the water side.
  deck(boards,frame,[CX-HW,LAND+.35,CZ-HD-1.25],[CX+HW,LAND+.35,CZ-HD-1.25],2.5,{foot:LAND-.1,pile:2});for(const x of [-HW,-HW/2,0,HW/2,HW])trim.box(CX+x,LAND+.35+(HH-.35)/2,Rz0+.2,.14,HH-.35,.14);guard(rail,[[CX-HW,LAND+.35,CZ-HD],[CX-HW,LAND+.35,Rz0+.2],[CX+HW,LAND+.35,Rz0+.2],[CX+HW,LAND+.35,CZ-HD]],{high:1,gap:2.1});
  flight(boards,[CX+HW+1,LAND,CZ-HD-1.3],[CX+HW+.05,LAND+.35,CZ-HD-1.3],1.2,2);}
 // ---- The flagpole with a yard and a string of signal flags; benches, lamps, palms.
 {const x=1.6,z=7.6;pole.rod([x,LAND,z],[x,LAND+9,z],.08,12,.05);pole.rod([x-1.2,LAND+6.6,z],[x+1.2,LAND+6.6,z],.035,8);pole.rod([x,LAND+9,z],[x,LAND+9.1,z],.1,10);metal.box(x,LAND+.15,z,.7,.3,.7);const cols=['#d63a2a','#f2c23a','#2f6fb0','#f4f1ea','#2f9d62','#d63a2a','#1d1d20','#f2c23a'];
  for(const e of [-1,1]){const A:V3=[x+e*1.2,LAND+6.6,z],B:V3=[x+e*5.4,LAND+.4,z-e*.2];metal.rod(A,B,.005,3);for(let i=0;i<8;i++){const k=(i+.5)/9,p:V3=[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k],dx=(B[0]-A[0])/Math.hypot(B[0]-A[0],B[1]-A[1]),dy=(B[1]-A[1])/Math.hypot(B[0]-A[0],B[1]-A[1]),q=(u:number,v:number):V3=>[p[0]+dx*u*.5,p[1]+dy*u*.5-v*.42,p[2]];const n=flags.size;flags.quad(q(0,0),q(1,0),q(1,1),q(0,1));fc.push(...Array(flags.size-n).fill(cols[(i+(e>0?3:0))%8]));}}}
 for(const [x,z,t] of [[2.6,1.4,Math.PI],[9,1.4,Math.PI],[12.4,1.4,Math.PI]] as const)seat(boards,cope,x,z,t,LAND,1.6);for(const x of [-12.6,-5.2,8,13.6])postLamp(metal,glow,x,WZ+1.1,LAND,3);postLamp(metal,glow,JX+1.05,-7,JY,2.4);
 pave.quad([-5,LAND+.02,WZ+.4],[16,LAND+.02,WZ+.4],[16,LAND+.02,WZ+2.6],[-5,LAND+.02,WZ+2.6],[0,0,21,2.2]);
 for(const [x,z,k] of [[-14,8,.85],[13.6,6.4,.9],[6.6,11,.8],[-4.6,12.4,.75]] as const)palms.push(spot(x,LAND-.1,z,k,x,.04,.03));for(let i=0;i<26;i++){const a=.15+i/25*(Math.PI-.3),x=Math.cos(a)*15,z=Math.sin(a)*14;if(Math.abs(x)<2.6)continue;shrubs.push(spot(x,.05,z,.8+.3*noise(i,2,2),i));}
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 add(land,laid('grass',3,'#9cc479',.96),false);add(wall,lavaWall(.45));add(cope,laid('paving',1.2,'#cfc8b8',.85));add(slip,crafted('slipway','float gro=smoothstep(.04,.0,abs(fract(vAt.y/.3)-.5)-.44);c=vec3(.66,.64,.6)*(.82+.2*fb3(vOwn*1.5))*(1.-.35*gro);c=mix(c,vec3(.25,.33,.22),.55*smoothstep(1.2,.2,vOwn.y)*fb3(vOwn*2.));ro=.85;bump=-gro*.01;'),false);add(rock,lavaWall(.5));
 add(boards,planks({color:'#9c7a58',wide:.15,long:3,rough:.7,worn:.4}));add(frame,planks({color:'#6e5440',wide:.2,long:3,rough:.8,worn:.3}));add(rail,planks({color:'#f1eee6',wide:.1,long:2,rough:.55,worn:.08}));add(walls,planks({color:'#f2efe7',wide:.2,long:6,rough:.6,worn:.06,gap:.012}));add(trim,new T.MeshStandardMaterial({color:'#f7f6f2',roughness:.5}));
 add(tin,crafted('tin','float r=sin(vAt.x*82.7);c=vec3(.22,.42,.33)*(.85+.15*r)*(.9+.15*fb3(vOwn*.8));c=mix(c,vec3(.45,.33,.22),.25*smoothstep(.65,.85,fb3(vOwn*2.)));ro=.45;bump=r*.008;',{metal:.5,side:T.DoubleSide}));add(pane,rooms({wide:1.3,high:1.5,awake:.9,deep:4,office:true,tint:'#a9bcc4'}));
 add(pole,polish(new T.MeshStandardMaterial({color:'#f4f4f2',roughness:.3,metalness:.4})));add(metal,new T.MeshStandardMaterial({color:'#4a4d50',roughness:.4,metalness:.7}));add(glow,shining('#ffd49a',5,.3),false);add(red,shining('#ff3b30',5,1.2),false);add(green,shining('#30d158',5,1.2),false);add(pave,laid('paving',1.6,'#d8d0c0',.85),false);
 {const o=flags.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}),false);o.geometry.setAttribute('color',new T.Float32BufferAttribute(fc.flatMap(c=>new T.Color(c).toArray()),3));g.add(o);}
 const b=dinghy();{const o=many(g,b.hull,new T.MeshStandardMaterial({color:'#ffffff',roughness:.3,envMapIntensity:1.1}),boats.map(q=>q.m));boats.forEach((q,i)=>o.setColorAt(i,new T.Color(q.c)));}many(g,b.top,new T.MeshStandardMaterial({color:'#efece4',roughness:.55}),boats.map(q=>q.m));many(g,b.spar,polish(new T.MeshStandardMaterial({color:'#c4c8cc',roughness:.3,metalness:.85})),boats.map(q=>q.m));
 many(g,b.sail,sailcloth('#f3efe6'),boats.filter(q=>q.up).map(q=>q.m),false);many(g,b.rolled,sailcloth('#ece6d8'),boats.filter(q=>!q.up).map(q=>q.m));
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms);many(g,bush().leaves[1],foliage('bush'),shrubs);
 return {group:g,tick:t=>water.tick(t)};}
function turnedWheel(m:Mason,x:number,y:number,z:number){m.rod([x-.05,y,z],[x+.05,y,z],.2,14);m.rod([x-.06,y,z],[x+.06,y,z],.06,8);}
