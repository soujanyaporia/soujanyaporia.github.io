import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {coat,crafted,Mason,TAU} from './homes-parts';
import {side} from './homesc-parts';
import {turned} from './turned';
import {many,sheetToward,spot} from './shores-kit';

/**
 * The airport: a terminal of glass under a curved steel roof, a jet bridge reaching out to a regional airliner parked at its stand,
 * a control tower with a glass cab, the apron with its painted lines, and in front the end of the runway with its white bars,
 * chevrons, edge lights and approach lights, a windsock on the grass. The plane is built like the real thing: a round fuselage
 * with windows and doors, swept wings with winglets, two engines under them, a tail, wheels. The front looks to +z.
 */
const R=31,AY=.06,PX=-3,ZN=-11.5,L=26,FR=1.45,HC=3.45;
/** The line of the fuselage: radius and the height of its middle at s metres from the nose. */
const rad=(s:number)=>s<4.6?FR*Math.sqrt(Math.max(0,1-(1-s/4.6)**2.3)):s>L-8.2?Math.max(.16,FR*(1-((s-(L-8.2))/8.2)**1.5*.88)):FR,mid=(s:number)=>HC-(s<4.6?.32*(1-s/4.6)**2:0)+(s>L-8.2?1.05*((s-(L-8.2))/8.2)**1.7:0);
export function airport():Moving{const g=new T.Group(),grass=new Mason(),apron=new Mason(),runway=new Mason(),yellow=new Mason(),white=new Mason(),body=new Mason(),wing=new Mason(),fin=new Mason(),grey=new Mason(),black=new Mason(),glassy=new Mason(),steel=new Mason(),conc=new Mason(),facade=new Mason(),roof=new Mason(),bulbs=new Mason(),green=new Mason(),redL=new Mason(),cloth=new Mason(),tube=new Mason();
 grass.sheet(40,180,(i,j)=>{const a=j/180*TAU,q=R*i/40;return [Math.sin(a)*q,.03,Math.cos(a)*q];},(i,j)=>[i,j]);
 // ---- The apron of concrete slabs, the runway across the front, the taxiway between them.
 const cut=(x:number,z:number)=>{const q=Math.hypot(x,z);return q>R-.3?[x*(R-.3)/q,z*(R-.3)/q]:[x,z];};
 {const n=24;sheetToward(apron,n,n,(i,j)=>{const [x,z]=cut(-R+2*R*i/n,-R+(R+12.5)*j/n);return [x,AY,z];},(i,j)=>{const [x,z]=cut(-R+2*R*i/n,-R+(R+12.5)*j/n);return [x,z];},[0,1,0]);}
 const RZ=24,RW=5.2,RX=12;{const n=30;sheetToward(runway,n,2,(i,j)=>{const z=RZ-RW+2*RW*j/2,xm=-Math.sqrt(Math.max(0,(R-.3)**2-z*z)),x=xm+(RX+3.6-xm)*i/n;return [x,AY+.005,z];},(i,j)=>{const z=RZ-RW+2*RW*j/2,xm=-Math.sqrt(Math.max(0,(R-.3)**2-z*z));return [xm+(RX+3.6-xm)*i/n,z];},[0,1,0]);}
 for(let k=0;k<8;k++){const z=RZ-RW+.9+k*(2*RW-1.8)/7.0;white.box(RX-2.2,AY+.012,z,4.2,.004,.55);}white.box(RX+.15,AY+.012,RZ,.3,.004,2*RW-.6);for(let x=-14;x<RX-5;x+=4.5)white.box(x,AY+.012,RZ,2.6,.004,.18);for(const e of [-1,1])white.box((RX-18)/2,AY+.012,RZ+e*(RW-.35),RX+16,.004,.12);
 for(let k=0;k<3;k++){const x=RX+1.1+k*.9;for(const e of [-1,1])yellow.box(x,AY+.012,RZ+e*1.3,1.5,.004,.25,e*.75);}
 // Edge lights, green lights across the end, white bars of the approach lights beyond.
 for(let x=-16;x<=RX;x+=3.6)for(const e of [-1,1]){const z=RZ+e*(RW+.25);if(Math.hypot(x,z)>R-.6)continue;steel.rod([x,AY,z],[x,AY+.28,z],.025,6);bulbs.rod([x,AY+.28,z],[x,AY+.36,z],.045,8,.045,true);}
 for(let k=0;k<9;k++){const z=RZ-RW+.6+k*(2*RW-1.2)/8;steel.rod([RX+.3,AY,z],[RX+.3,AY+.2,z],.02,6);green.rod([RX+.3,AY+.2,z],[RX+.3,AY+.27,z],.04,8,.04,true);redL.rod([RX+3.75,AY+.2,z],[RX+3.75,AY+.27,z],.04,8,.04,true);steel.rod([RX+3.75,AY,z],[RX+3.75,AY+.2,z],.02,6);}
 for(const x of [RX+5.2,RX+6.6]){steel.box(x,.6,RZ,.12,1.2,.12);steel.box(x,1.22,RZ,.12,.06,4.4);for(let k=0;k<5;k++)bulbs.box(x,1.32,RZ-1.8+k*.9,.2,.14,.2);}
 // Taxiway line from the runway round to the stand, the stop bar, the safety lines of the stand.
 {let l:[number,number]=[PX+9,RZ-RW];for(let k=1;k<=12;k++){const t=k/12*Math.PI/2,p:[number,number]=[PX+9-9*Math.sin(t),12.5+(RZ-RW-12.5)*Math.cos(t)];yellow.box((l[0]+p[0])/2,AY+.012,(l[1]+p[1])/2,.16,.004,Math.hypot(p[0]-l[0],p[1]-l[1])+.02,Math.atan2(p[0]-l[0],p[1]-l[1]));l=p;}yellow.box(PX,AY+.012,(12.5+ZN-1)/2,.16,.004,12.5-ZN+1);yellow.box(PX,AY+.012,ZN-1.4,3,.004,.3);}
 for(const e of [-1,1]){for(let z=ZN-3;z<ZN+L+1;z+=1.2)(Math.round(z)%2?white:yellow).box(PX+e*13.6,AY+.012,z,.12,.004,.7);}
 // ---- The airliner.
 const nI=64,nJ=36,ZS=(s:number)=>ZN+s;sheetToward(body,nI,nJ,(i,j)=>{const s=L*(1-Math.cos(i/nI*Math.PI))/2,a=j/nJ*TAU,q=rad(s);return [PX+Math.sin(a)*q,mid(s)+Math.cos(a)*q,ZS(s)];},(i,j)=>{const s=L*(1-Math.cos(i/nI*Math.PI))/2;return [s,j/nJ*TAU*FR];},[0,-1,0]);
 // Wings: an airfoil swept back, thinner and narrower to the tip, a winglet; the fairing where they meet the body.
 const naca=(c:number,t:number)=>5*t*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c**3-.1036*c**4);
 const wingPt=(e:number,k:number,c:number,up:number):V3=>{const span=1.1+k*10.6,root=10.4,chord=4.9-3.5*k,le=root+.52*(span-1.1),th=(.135-.035*k)*chord,y=mid(12)-.95+.085*(span-1.1)+up*naca(c,th/chord)*chord;return [PX+e*span,y,ZS(le+c*chord)];};
 for(const e of [-1,1])for(const up of [1,-1])sheetToward(wing,14,16,(i,j)=>wingPt(e,i/14,(1-Math.cos(j/16*Math.PI))/2,up),(i,j)=>[i,j],[0,up,0]);
 for(const e of [-1,1]){const tip=(c:number,h:number,side:number):V3=>{const b=wingPt(e,1,c,0),ch=1.4;return [b[0]+e*h*.25+side*naca(c,.09)*ch*.6,b[1]+h,b[2]+h*.9+0*ch];};for(const sd of [1,-1])sheetToward(wing,6,10,(i,j)=>tip((1-Math.cos(j/10*Math.PI))/2*(1-i/6*.5),i/6*1.6,sd*e),(i,j)=>[i,j],[e*sd,0,0]);}
 // The fin and the tailplanes.
 const finPt=(k:number,c:number,sd:number):V3=>{const h=k*5.2,chord=5.2-2.9*k,le=L-7.6+.9*h;return [PX+sd*naca(c,.11)*chord,mid(L-5)+FR*.55+h,ZS(le+c*chord)];};for(const sd of [1,-1])sheetToward(fin,10,16,(i,j)=>finPt(i/10,(1-Math.cos(j/16*Math.PI))/2,sd),(i,j)=>[i/10*5.2,(1-Math.cos(j/16*Math.PI))/2*5],[sd,0,0]);
 const tailPt=(e:number,k:number,c:number,up:number):V3=>{const span=.5+k*4.4,chord=3.1-1.7*k,le=L-4.9+.72*span;return [PX+e*span,mid(L-3.4)+.12+.06*span+up*naca(c,.1)*chord,ZS(le+c*chord)];};for(const e of [-1,1])for(const up of [1,-1])sheetToward(fin,10,12,(i,j)=>tailPt(e,i/10,(1-Math.cos(j/12*Math.PI))/2,up),(i,j)=>[i,j],[0,up,0]);
 // Engines under the wings: nacelle, intake lip, fan with spinner, exhaust cone, pylon.
 const nac=new Mason(),fan=new Mason();{const NR=.74,NL=3.3;for(const e of [-1,1]){const x=e*4.1;turned(nac,[[NR*.86,0],[NR*.98,-.05],[NR,.25],[NR*.97,1.6],[NR*.8,NL],[NR*.55,NL+.05],[NR*.5,NL]],{x,sides:32,soft:true});turned(nac,[[NR*.8,.2],[NR*.86,0]],{x,sides:32});turned(fan,[[0,.26],[.08,.25],[NR*.8,.22]],{x,sides:32});turned(fan,[[0,-.02],[.1,.05],[.2,.16],[.24,.24]],{x,sides:20,soft:true});turned(fan,[[NR*.5,NL],[.26,NL+.7],[0,NL+.86]],{x,sides:20,soft:true});}}
 const ny=mid(12)-.95-.3-.74-.25,nz=ZS(9.4);for(const m of [nac,fan]){const geo=m.mesh(new T.Material()).geometry;geo.rotateX(Math.PI/2);geo.translate(PX,ny,nz);const o=new T.Mesh(geo,m===nac?coat('#eef0f1',.3,.2):coat('#2a2d30',.4,.7));o.castShadow=true;o.receiveShadow=true;g.add(o);}
 for(const e of [-1,1]){const x=PX+e*4.1;grey.box(x,ny+.85,nz+2.2,.22,.7,2.6);}
 // Wheels: the nose gear and two main gears, struts and doors.
 const wheelAt:T.Matrix4[]=[];{const s=3.2,y0=mid(s)-rad(s);steel.rod([PX,y0+.1,ZS(s)],[PX,.42,ZS(s)],.07,10);steel.rod([PX-.25,.36,ZS(s)],[PX+.25,.36,ZS(s)],.05,8);for(const e of [-1,1])wheelAt.push(spot(PX+e*.2,.36,ZS(s),[.36,.36,.36]));}
 for(const e of [-1,1]){const x=PX+e*2.4,z=ZS(14.2);steel.rod([x,mid(12)-1.0,z],[x,.62,z],.11,10);steel.rod([x,.58,z-.5],[x,.58,z+.5],.08,8);for(const dz of [-.42,.42])wheelAt.push(spot(x,.58,z+dz,[.58,.58,.58]));steel.rod([x,1.6,z],[x-e*.9,mid(12)-1.2,z-.4],.04,6);grey.box(x+e*.15,1.4,z,.03,1.2,1.0);}
 grey.rod([PX,mid(L-.06),ZS(L-.06)],[PX,mid(L),ZS(L+.18)],.17,12,.11,true);
 // Lights on the plane: beacons above and below, red and green at the wing tips.
 {const b=mid(12);redL.rod([PX,b+FR,ZS(12)],[PX,b+FR+.12,ZS(12)],.08,10,.05,true);redL.rod([PX,b-FR,ZS(15)],[PX,b-FR-.1,ZS(15)],.07,10,.05,true);const lt=wingPt(-1,1,0,0),rt=wingPt(1,1,0,0);redL.rod(lt,[lt[0]-.1,lt[1],lt[2]],.06,8,.04,true);green.rod(rt,[rt[0]+.1,rt[1],rt[2]],.06,8,.04,true);}
 // Baggage carts in a row with cases on them, chocks at the wheels, cones at the wing tips and the nose.
 const cases:T.Matrix4[]=[],caseInk:string[]=[],cones:T.Matrix4[]=[];for(let k=0;k<3;k++){const x=PX+6.2,z=ZN+3+k*3;grey.box(x,.52,z,1.5,.08,2.4);for(const e of [-1,1]){steel.box(x+e*.72,.75,z,.04,.4,2.4);for(const f of [-1,1])wheelAt.push(spot(x+e*.6,.2,z+f*.85,[.2,.2,.2]));}steel.rod([x,.45,z-1.2],[x,.3,z-2],.03,6);
  for(let i=0;i<6;i++){const q=spot(x-.35+(i%2)*.7,.56,z-.8+Math.floor(i/2)*.8,1,(i%3-1)*.15);cases.push(q);caseInk.push(['#2b3b5c','#7a2a22','#1f1f22','#5d6b3a','#3f6f8a','#8a6a3a'][(i+k*2)%6]);}}
 for(const [x,z] of [[PX-11.8,ZN+14],[PX+11.8,ZN+14],[PX,ZN-1],[PX-2.1,ZN+15.2],[PX+2.1,ZN+15.2]] as const)cones.push(spot(x,AY,z,1,0));for(const e of [-1,1])black.box(PX+e*2.4,.15,ZS(14.2)+1.15,.3,.3,.25);
 // ---- The terminal: a long hall of glass on a stone foot, a roof that curves, the gate's round room and the jet bridge.
 const TZ=-21,TW=13.5,TD=3.4,TH=7.2;{const f=side(-4,TZ+TD,0);f.pane(facade,-TW,TW,1.1,TH-.6,0,[-TW,1.1,TW,TH-.6]);f.block(conc,-TW-.2,TW+.2,0,1.1,-.2,.15);for(let k=0;k<=18;k++)f.block(steel,-TW+k*2*TW/18-.06,-TW+k*2*TW/18+.06,1.1,TH-.6,0,.12);f.block(steel,-TW,TW,3.95,4.1,0,.5);
  for(const e of [-1,1]){const s=side(-4+e*TW,TZ,e*Math.PI/2);s.pane(facade,-TD,TD,1.1,TH-.6,0,[-TD,1.1,TD,TH-.6]);s.block(conc,-TD,TD,0,1.1,-.1,.15);}side(-4,TZ-TD,Math.PI).pane(conc,-TW,TW,0,TH);
  roof.sheet(40,8,(i,j)=>{const x=-4-TW-1.2+(2*TW+2.4)*i/40,k=j/8,z=TZ-TD-1+(2*TD+3.6)*k;return [x,TH-.6+.9*Math.sin(k*Math.PI)+.3*Math.sin(i/40*Math.PI),z];},(i,j)=>[i,j],true);roof.sheet(40,1,(i,j)=>{const x=-4-TW-1.2+(2*TW+2.4)*i/40;return [x,TH-.6-(j?0:.35)+.3*Math.sin(i/40*Math.PI),TZ+TD+2.6];},(i,j)=>[i,j]);}
 {const cx=PX-6.4,cz=TZ+TD+2.2;turned(facade,[[2.2,1.1],[2.2,5]],{x:cx,z:cz,sides:28});turned(conc,[[2.3,0],[2.3,1.1],[0,1.1]],{x:cx,z:cz,sides:28});turned(roof,[[2.5,5],[2.5,5.25],[0,5.5]],{x:cx,z:cz,sides:28});
  const a:V3=[cx+1.7,4.1,cz+1.2],b:V3=[PX-FR-.9,4.1,ZS(4.6)];const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz),t=Math.atan2(dx,dz),c=Math.cos(t),s=Math.sin(t),P=(u:number,y:number,v:number):V3=>[a[0]+u*c+v*s,y,a[2]-u*s+v*c];
  for(const [u0,u1,,y1] of [[-1.3,1.3,2.6,2.75],[-1.3,1.3,5.25,5.4]])tube.quad(P(u0,y1,0),P(u1,y1,0),P(u1,y1,l),P(u0,y1,l));for(const e of [-1,1]){const u=e*1.3;e>0?tube.quad(P(u,2.6,0),P(u,2.6,l),P(u,5.4,l),P(u,5.4,0)):tube.quad(P(u,2.6,l),P(u,2.6,0),P(u,5.4,0),P(u,5.4,l));for(let k=0;k<=Math.floor(l/1.2);k++)steel.box(...P(u,4,k*1.2),.08,2.8,.1,t);}
  glassy.box(...P(0,4,l+.9),2.9,2.6,1.9,t);steel.box(...P(0,5.45,l+.9),3.1,.15,2.1,t);steel.box(...P(0,2.55,l*.62),2.6,.2,.6,t);for(const e of [-1,1]){steel.rod(P(e*.6,2.5,l*.62),P(e*.6,.5,l*.62),.09,8);black.rod(P(e*.6-.2,.32,l*.62),P(e*.6+.2,.32,l*.62),.32,14,.32,true);}}
 // ---- The control tower: a tall shaft, a cab of slanting glass, its roof with masts and a red light.
 {const x=20.5,z=-13.5,h=17;turned(conc,[[1.9,0],[1.9,.8],[1.45,1.2],[1.25,h],[2.2,h+.3],[2.2,h+.6]],{x,z,sides:32});turned(glassy,[[2.2,h+.6],[2.6,h+2.8]],{x,z,sides:8});turned(steel,[[2.6,h+2.8],[2.75,h+3.1],[0,h+3.2]],{x,z,sides:8});for(let k=0;k<8;k++){const a=(k+.5)/8*TAU+Math.PI/8;steel.rod([x+Math.sin(a)*2.2,h+.6,z+Math.cos(a)*2.2],[x+Math.sin(a)*2.62,h+2.8,z+Math.cos(a)*2.62],.05,6);}
  steel.rod([x+.6,h+3.2,z],[x+.6,h+6,z],.04,6);steel.rod([x-.6,h+3.2,z+.3],[x-.6,h+5,z+.3],.03,6);redL.rod([x+.6,h+6,z],[x+.6,h+6.15,z],.08,10,.05,true);for(let k=0;k<6;k++){const y=2.5+k*2.4;glassy.box(x+1.3,y,z,.06,.9,.5);}}
 // ---- A windsock on the grass, floodlights on the apron.
 {const x=-14,z=15.6;steel.rod([x,0,z],[x,5.2,z],.06,8,.04);steel.rod([x,5.2,z],[x+.4,5.2,z],.04,6);let p:V3=[x+.4,5.2,z];const n=5;for(let k=0;k<n;k++){const q:V3=[p[0]+.62,p[1]-.08,p[2]+.12];cloth.rod(p,q,.42*(1-k*.1),16,.42*(1-(k+1)*.1));p=q;}}
 for(const [x,z] of [[-20,2],[14,4]] as const){conc.box(x,.4,z,1,.8,1);steel.rod([x,.8,z],[x,14,z],.16,10,.1);steel.box(x,14.1,z,2.6,.12,.3);for(let k=0;k<3;k++){black.box(x-.85+k*.85,14.5,z+.1,.65,.5,.3);bulbs.box(x-.85+k*.85,14.5,z+.26,.55,.4,.02);}}
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size){const o=m.mesh(k,s);g.add(o);return o;}return null;};
 add(grass,crafted('airfield grass',`vec2 q=vOwn.xz;float n=n3(vec3(q*.7,1.)),f=n3(vec3(q*6.,2.));c=mix(vec3(.24,.36,.12),vec3(.4,.48,.2),n)*(.8+.3*f)*(.9+.2*h1(floor(q*80.)));ro=.95;bump=f*.004;`),false);add(apron,plates({color:'#c9c8c2',wide:5,high:5,rough:.85,metal:0,joint:.025}),false);add(runway,laid('asphalt',5,'#6f7276',.92),false);
 add(yellow,coat('#e0b53a',.7),false);add(white,coat('#efeee8',.7),false);add(body,skinM(),true);add(wing,crafted('wing',`c=vec3(.86,.87,.88)*(.92+.08*n3(vOwn*2.));float pan=step(.985,fract(vAt.x*3.))+step(.98,fract(vAt.y*1.2));c*=1.-.08*min(1.,pan);ro=.35;`,{metal:.25,env:1.1}));
 add(fin,crafted('fin',`float t=(vOwn.y-${(HC+.5).toFixed(2)})/5.,w=sin((vOwn.z+t*3.)*1.1)*.5+.5;c=mix(vec3(.04,.36,.44),vec3(.96,.96,.95),step(.62+.2*t,w)*step(.2,t))*(.95+.05*n3(vOwn*3.));c=mix(c,vec3(.93,.93,.92),step(t,.02));ro=.3;`,{env:1.1}));
 add(grey,coat('#9aa0a4',.4,.6));add(black,coat('#202224',.85));add(steel,coat('#9ba3a8',.35,.8));add(conc,plates({color:'#c6c2b8',wide:1.2,high:.6,rough:.8,metal:0}));add(facade,rooms({wide:1.5,high:3.1,deep:6,awake:.9,office:true,tint:'#93a9b4'}),false);
 add(roof,polish(new T.MeshStandardMaterial({color:'#d9dde0',roughness:.32,metalness:.7,side:T.DoubleSide})));add(glassy,polish(new T.MeshStandardMaterial({color:'#4f6b78',roughness:.06,metalness:.85})));{const m=plates({color:'#b9c0c4',wide:1.2,high:2.8,rough:.4,metal:.6});m.side=T.DoubleSide;add(tube,m);}
 add(bulbs,shining('#fff3dc',8,.5),false);add(green,shining('#38ff7a',5,1.2),false);add(redL,shining('#ff2a1a',5,1.2),false);add(cloth,crafted('windsock',`float s=step(.5,fract(vOwn.x*1.6+.1));c=mix(vec3(.95,.38,.08),vec3(.95,.94,.9),s);ro=.8;`,{side:T.DoubleSide}));
 {const w=new Mason();turned(w,[[0,-.15],[.5,-.17],[.58,-.22],[.95,-.22],[1,-.12],[1,.12],[.95,.22],[.58,.22],[.5,.17],[0,.15]],{sides:24});const geo=w.mesh(new T.Material()).geometry.rotateZ(Math.PI/2);many(g,geo,coat('#1d1f20',.9),wheelAt,true);}
 {const c=new Mason();c.box(0,.24,0,.42,.48,.62);c.box(0,.5,0,.18,.04,.04);const o=many(g,c.mesh(new T.Material()).geometry,coat('#ffffff',.6),cases,true);caseInk.forEach((k,i)=>o.setColorAt(i,new T.Color(k)));}
 {const c=new Mason();turned(c,[[.2,0],[.2,.03],[.14,.04],[.03,.72],[0,.72]],{sides:14});many(g,c.mesh(new T.Material()).geometry,crafted('cone',`c=mix(vec3(.95,.35,.05),vec3(.95),step(.3,vOwn.y)*step(vOwn.y,.44));ro=.6;`),cones,true);}
 return {group:g};}
/** The skin of the plane: white paint in panels, a row of windows, doors, the cockpit glass, a teal line along the side and a grey belly. */
const skinM=()=>{const k=(FR).toFixed(3),q=(v:number)=>v.toFixed(3);return crafted('airliner skin',`float s=vAt.x,a=vAt.y/${k},side=abs(a-3.1416),up=min(a,6.2832-a);vec3 w=vec3(.94,.95,.95);c=w;
 c=mix(c,vec3(.62,.65,.68),smoothstep(.75,.65,side/3.1416)*0.+step(side,.9)*.6);float line=step(abs(up-2.05),.07)*step(3.,s)*step(s,${q(L-4)});c=mix(c,vec3(.04,.36,.44),line);
 float row=step(abs(up-1.32),.13)*step(5.6,s)*step(s,${q(L-8.8)});vec2 cell=vec2(fract(s/.54)-.5,(up-1.32)/.13);float win=row*(1.-smoothstep(.32,.4,length(cell*vec2(1.,.75))));c=mix(c,vec3(.03,.04,.05),win);
 float door=max(step(abs(s-4.7),.48)*step(abs(up-1.15),.75),step(abs(s-${q(L-9.6)}),.42)*step(abs(up-1.15),.7)),edge=door*(1.-step(abs(s-4.7),.45)*step(abs(up-1.15),.72))*(1.-step(abs(s-${q(L-9.6)}),.39)*step(abs(up-1.15),.67));c=mix(c,vec3(.5,.52,.55),edge*step(.0,door));
 float cock=step(1.6,s)*step(s,3.3)*step(abs(up-.62+(s-1.6)*.1),.2);c=mix(c,vec3(.06,.08,.1),cock);float pan=step(.99,fract(s/1.6))+step(.985,fract(up*1.1));c*=1.-.05*min(1.,pan);ro=mix(.32,.25,win+cock);`,{env:1.15});};
