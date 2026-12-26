import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,polish,shining} from '../stuff';
import {many,spot,turned,washed,weathered} from './turned';
import {leaded,planks,slates} from './country-kit';
import {TAU,bench,drift,firs,frame,gableRoof,heap,ice,icicle,lantern,rocks,smooth,snowRock,snowy,wallOf,type Frame} from './wilds-kit';

/**
 * The village church of an Alpine valley: a white nave under a steep roof of slates, a round apse, and a tall tower in front with
 * clocks on four sides, louvred bell openings and a copper onion dome with a lantern and a gilded cross. Snow lies on every roof
 * and ledge; a low white wall closes the churchyard. Front looks to +z; all measures are metres.
 */
const NX=4.6,NZ0=-7.5,NZ1=4.5,NH=8,TZ=6.9,TS=2.3,TH=20,AR=3.6;
export function church():Moving{const g=new T.Group(),white=new Mason(),trim=new Mason(),slate=new Mason(),under=new Mason(),snow=new Mason(),glass=new Mason(),copper=new Mason(),gold=new Mason(),wood=new Mason(),iron=new Mason(),glow=new Mason(),dark=new Mason(),pave=new Mason(),stone=new Mason(),dial=new Mason(),sun=new Mason(),boulders=new Mason(),cold:T.Matrix4[]=[];
 const F=frame(0,0),Ft=frame(0,TZ);
 /* An arched opening in wall G at distance q: a pane (or dark hole) with a frame of stone, its head a half circle. */
 const arched=(G:Frame,q:number,s:number,y0:number,h:number,w:number,m:Mason,band=.2)=>{const r=w/2,n=8,top=(i:number)=>{const x=-r+w*i/n;return y0+h+Math.sqrt(Math.max(0,r*r-x*x));};m.sheet(n,6,(i,j)=>G.at(s-r+w*i/n,y0+(top(i)-y0)*j/6,q+.03),(i,j)=>[s-r+w*i/n,y0+(top(i)-y0)*j/6]);
  for(const e of [-1,1])G.box(trim,s+e*(r+band/2),y0+h/2,q+.05,band,h,.12);G.box(trim,s,y0-.06,q+.1,w+band*2+.14,.12,.22);trim.sheet(12,1,(i,j)=>{const a=Math.PI*(1-i/12),R=r+(j?band:0);return G.at(s+Math.cos(a)*R,y0+h+Math.sin(a)*R,q+.08);},(i,j)=>[i*.2,j*.2]);G.box(trim,s,y0+h+r+band*.5,q+.1,band*.9,band*1.3,.16);
  const c=G.at(s,0,q+.17);drift(snow,c[0],c[2],w+band*2+.1,.18,y0,.07,G.turn,0);};
 /* Corner stones that alternate long and short. */
 const quoins=(P:Frame,u:number,w:number,su:number,sw:number,y0:number,y1:number)=>{for(let y=y0,i=0;y<y1-.1;y+=.5,i++){const a=i%2?.5:.9,b=i%2?.9:.5;P.box(trim,u-su*(a/2-.04),y+.24,w-sw*(b/2-.04),a,.46,b);}};
 // ---- The nave: a plinth of grey stone, white walls, tall windows of coloured glass, a cornice.
 F.box(stone,0,.35,(NZ0+NZ1)/2,NX*2+.16,.7,NZ1-NZ0+.16,0,'u');F.box(white,0,(NH+.7)/2,(NZ0+NZ1)/2,NX*2,NH-.7,NZ1-NZ0,0,'u');for(const e of [-1,1]){F.box(trim,e*(NX+.06),NH-.18,(NZ0+NZ1)/2,.12,.36,NZ1-NZ0+.12);F.box(trim,e*(NX+.12),NH-.04,(NZ0+NZ1)/2,.24,.1,NZ1-NZ0+.24);for(const w of [NZ0,NZ1])quoins(F,e*NX,w,e,w>0?1:-1,.7,NH-.4);}
 for(const k of [1,3]){const G=wallOf(F,k);for(const z of [-5.6,-2.8,0,2.8])arched(G,NX,k===1?-z:z,3,3,1.25,glass);}
 white.quad([-NX,NH,NZ1],[NX,NH,NZ1],[0,NH+NX*.95,NZ1],[0,NH+NX*.95,NZ1]);white.quad([NX,NH,NZ0],[-NX,NH,NZ0],[0,NH+NX*.95,NZ0],[0,NH+NX*.95,NZ0]);
 gableRoof({roof:slate,under,snow,ice:cold},F,NX,NZ0-.5,TZ-TS+.05,NH,.95,.5,.24,false,.34);
 // ---- The apse: a half round with three small windows and a half cone of slates.
 turned(stone,[[AR+.08,0],[AR+.08,.7]],{z:NZ0,sides:24,from:Math.PI,to:TAU});turned(white,[[AR,.7],[AR,6.8]],{z:NZ0,sides:24,from:Math.PI,to:TAU});turned(trim,[[AR,6.55],[AR+.12,6.6],[AR+.16,6.85],[AR,6.86]],{z:NZ0,sides:24,from:Math.PI,to:TAU});
 turned(slate,[[AR+.4,6.78],[0,10.4]],{z:NZ0,sides:24,from:Math.PI,to:TAU});turned(snow,[[AR+.46,6.74],[AR+.3,7.1],[1.6,9.0],[.2,10.55]],{z:NZ0,sides:24,from:Math.PI,to:TAU,soft:true});
 for(let i=0;i<=24;i++){const a=Math.PI+i/24*Math.PI;if(i%2)cold.push(spot(Math.cos(a)*(AR+.4),6.74,NZ0+Math.sin(a)*(AR+.4),[.9,.15+.25*Math.abs(Math.sin(i*2.7)),.9]));}
 for(const a of [1.25,1.5,1.75])arched(frame(0,NZ0,Math.PI/2-a*Math.PI),AR,0,3.1,1.6,.8,glass,.16);
 // ---- The tower: courses of stone at its storeys, a portal, clocks, bell openings and a cornice.
 Ft.box(stone,0,.35,0,TS*2+.2,.7,TS*2+.2,0,'u');Ft.box(white,0,(TH+.7)/2,0,TS*2,TH-.7,TS*2,0,'u');for(const y of [7.6,13.4])Ft.box(trim,0,y,0,TS*2+.18,.24,TS*2+.18);Ft.box(trim,0,TH-.2,0,TS*2+.3,.4,TS*2+.3);Ft.box(trim,0,TH+.08,0,TS*2+.7,.16,TS*2+.7);
 for(const a of [-1,1])for(const b of [-1,1])quoins(Ft,a*TS,b*TS,a,b,.7,TH-.4);
 const hands:{p:V3;turn:number}[]=[];for(let k=0;k<4;k++){const G=wallOf(Ft,k);arched(G,TS,0,16.6,1.7,1.15,dark,.22);for(let i=0;i<6;i++)G.box(wood,0,16.85+i*.3,TS+.07,1.1,.06,.06);
  if(k)arched(G,TS,0,9.6,1.1,.6,glass,.16);else{sun.quad(G.at(-1.25,8.3,TS+.02),G.at(1.25,8.3,TS+.02),G.at(1.25,11.1,TS+.02),G.at(-1.25,11.1,TS+.02),[0,0,1,1]);iron.rod(G.at(0,10.75,TS),G.at(0,10.1,TS+.75),.018,5);iron.rod(G.at(0,10.1,TS+.75),G.at(0,9.6,TS),.012,4);}
  /* The clock: a painted dial in a stone ring. */dial.sheet(1,40,(i,j)=>{const a=j/40*TAU;return G.at(Math.sin(a)*1.05*i,15.1+Math.cos(a)*1.05*i,TS+.05);},(i,j)=>{const a=j/40*TAU;return [.5+Math.sin(a)*.5*i,.5+Math.cos(a)*.5*i];},true);trim.sheet(40,1,(i,j)=>{const a=i/40*TAU,R=j?1.3:1.05;return G.at(Math.sin(a)*R,15.1+Math.cos(a)*R,TS+.07);},(i,j)=>[i*.2,j]);hands.push({p:G.at(0,15.1,TS+.12),turn:G.turn});}
 /* The portal: pilasters, an arch, a cornice, a door of planks with iron bands, lanterns, steps. */{const G=wallOf(Ft,0),q=TS,y0=.45;arched(G,q,0,y0,2.55,1.8,wood,.36);for(const e of [-1,1]){G.box(trim,e*1.36,y0+1.3,q+.16,.42,2.6,.3);G.box(iron,e*.45,y0+1.2,q+.06,.04,.04,.04);iron.rod(G.at(e*.45,y0+1.2,q+.06),G.at(e*.45,y0+1.05,q+.12),.05,8,.02);for(const y of [.5,1.6,2.5])G.box(iron,e*.45,y0+y,q+.05,.8,.06,.02);
  const L=G.at(e*1.95,2.2,q+.42);lantern(iron,glow,L,0,false);iron.rod(G.at(e*1.95,2.62,q),G.at(e*1.95,2.62,q+.42),.03,6);}
  G.box(dark,0,y0+1.4,q+.045,.03,2.8,.02);G.box(trim,0,4.38,q+.2,3.4,.3,.46);G.box(trim,0,4.58,q+.25,3.6,.12,.56);{const c=G.at(0,0,q+.36);drift(snow,c[0],c[2],3.5,.42,4.64,.14,G.turn,0);}
  for(let i=0;i<3;i++){const d=(3-i)*.38;G.box(stone,0,.075*(i+1),q+d/2,3.2-i*.2,.15*(i+1),d,0,'u');}}
 /* The onion: a drum, the copper bulb, an open lantern, a little bulb, a gilded ball and cross. */
 turned(white,[[TS-.2,TH+.16],[TS-.2,TH+.75]],{x:0,z:TZ,sides:40});turned(trim,[[TS-.2,TH+.72],[TS-.06,TH+.8],[TS-.1,TH+.9]],{x:0,z:TZ,sides:40});
 {const on=smooth([[TS-.12,TH+.88],[TS+.12,TH+1.5],[TS+.28,TH+2.4],[TS+.1,TH+3.3],[1.55,TH+4.1],[.82,TH+4.8],[.44,TH+5.4],[.4,TH+5.9]],5);turned(copper,on,{x:0,z:TZ,sides:48,soft:true});for(let i=0;i<16;i++){const a=i/16*TAU;for(let k=1;k<on.length-1;k++){const p=(q:[number,number]):V3=>[Math.cos(a)*(q[0]+.03),q[1],TZ+Math.sin(a)*(q[0]+.03)];copper.rod(p(on[k-1]),p(on[k]),.035,5);}}turned(gold,[[TS-.08,TH+.86],[TS+.01,TH+.92],[TS-.02,TH+1.]],{x:0,z:TZ,sides:48});}
 turned(white,[[.56,TH+5.9],[.56,TH+7.1]],{x:0,z:TZ,sides:16});for(let i=0;i<4;i++){const G=frame(0,TZ,i*Math.PI/2);G.box(dark,0,TH+6.5,.53,.3,.7,.08);}turned(copper,[[.72,TH+7.1],[.84,TH+7.5],[.62,TH+8],[.26,TH+8.5],[.12,TH+9.1],[.07,TH+9.9]],{x:0,z:TZ,sides:24,soft:true});
 turned(gold,Array.from({length:9},(_,i)=>[Math.sin(i/8*Math.PI)*.17,TH+9.95-Math.cos(i/8*Math.PI)*.17] as [number,number]),{x:0,z:TZ,sides:16,soft:true});gold.box(0,TH+10.85,TZ,.08,1.5,.08);gold.box(0,TH+11.2,TZ,.75,.08,.08);
 {const y=TH+.16;for(let k=0;k<4;k++){const G=wallOf(Ft,k),c=G.at(0,0,TS+.12);drift(snow,c[0],c[2],TS*2+.5,.44,y,.18,G.turn,.03);}}
 // ---- The churchyard: a low white wall with a coping, gate piers, a swept path, lanterns, benches, firs and heaps of snow.
 const yard:[number,number][]=[[-1.6,11],[-10,11],[-10,-12],[10,-12],[10,11],[1.6,11]];for(let i=0;i<yard.length-1;i++){const [a,b]=yard[i],[c,d]=yard[i+1],L=Math.hypot(c-a,d-b),t=Math.atan2(-(d-b),c-a),x=(a+c)/2,z=(b+d)/2;white.box(x,.6,z,L+.45,1.1,.45,t,'u');trim.box(x,1.2,z,L+.6,.1,.6,t);drift(snow,x,z,L+.5,.5,1.25,.16,t,.04);}
 for(const e of [-1,1]){white.box(e*1.9,.9,11,.7,1.8,.7);trim.box(e*1.9,1.86,11,.86,.12,.86);trim.box(e*1.9,2.06,11,.5,.3,.5);drift(snow,e*1.9,11,.8,.8,1.92,.14);}
 pave.quad([-1.5,.1,17.4],[1.5,.1,17.4],[1.5,.1,10.4],[-1.5,.1,10.4]);for(const e of [-1,1]){heap(snow,e*2.4,14.5,.7,3.4,.24);heap(snow,e*2.3,6.5,.5,2.4,.2);}
 for(const [x,z] of [[-3.4,13.6],[3.4,13.6],[-6.5,9.2],[6.5,9.2]] as const)lantern(iron,glow,[x,.05,z],3.2);
 bench(wood,iron,F,-6.6,6.8,0);bench(wood,iron,F,6.6,6.8,0);
 heap(snow,-7.6,-3,1.6,3.6,.3);heap(snow,7.8,-6,1.4,4.6,.32);heap(snow,0,-11.3,5.5,.6,.26);heap(snow,-14,4,2.8,5,.4);heap(snow,14.4,-2,2.6,6,.42);heap(snow,-12.8,-12,3,2.2,.36);heap(snow,13,12.6,2.2,1.6,.3);
 rocks(boulders,[[-14.4,-8,1.6,1.5],[13.6,-10.6,1.9,1.9],[-13.8,13,1.1,.8],[15,5.2,1,.9],[-15.6,1,1.2,1.1]]);
 const trees=[[-7.6,-9.4,.72],[7.6,-9.8,.8],[-8,1.8,.5],[8.2,-1.8,.56],[-13.4,-4.6,.9],[13.6,-6.6,.86],[-12.8,8.8,.64],[12.6,9.4,.7],[0,-15.4,.95],[-6,-15,.8],[6.4,-15.2,.74]].map(([x,z,s])=>spot(x,.02,z,s,x*2+z));firs(g,trees);
 // ---- Materials. After dark the windows glow, the lanterns burn and the clocks are lit from within.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 const face=document.createElement('canvas');face.width=face.height=512;{const c=face.getContext('2d')!;c.fillStyle='#f4efe2';c.fillRect(0,0,512,512);c.translate(256,256);c.strokeStyle='#1d1f24';c.fillStyle='#1d1f24';c.lineWidth=5;c.beginPath();c.arc(0,0,236,0,TAU);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,190,0,TAU);c.stroke();for(let i=0;i<60;i++){c.save();c.rotate(i/60*TAU);c.fillRect(-(i%5?2:5),-236,i%5?4:10,i%5?14:24);c.restore();}c.font='bold 44px Georgia, serif';c.textAlign='center';c.textBaseline='middle';['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{const a=i/12*TAU;c.save();c.translate(Math.sin(a)*160,-Math.cos(a)*160);c.rotate(a);c.fillText(n,0,0);c.restore();});}
 const tex=new T.CanvasTexture(face);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;const lit=shining('#fff1d0',.6,0);lit.color.set('#ffffff');lit.map=tex;lit.emissiveMap=tex;
 add(white,washed(laid('plaster',3,'#ffffff',.92),0,12,.42));add(trim,washed(laid('plaster',2.4,'#dccfb4',.85),0,12,.4));add(stone,weathered(laid('stone',2.2,'#a8a49b',.9),.2,{color:'#6c7360'}));
 add(slate,slates({color:'#5f656b',moss:.15}));add(under,laid('wood',1.6,'#6b4a31',.8));add(snow,snowy());add(glass,leaded({size:.16,night:4,tints:['#b8371f','#e0a22c','#2a58a8','#e9dfc0','#3c7a48','#d9c789']}),false);
 add(copper,polish(new T.MeshStandardMaterial({color:'#5d9c86',roughness:.42,metalness:.45,envMapIntensity:1.1})));add(gold,polish(new T.MeshStandardMaterial({color:'#d6a944',roughness:.22,metalness:1})));add(wood,planks({color:'#6b4630',wide:.16,worn:.3}));
 add(iron,new T.MeshStandardMaterial({color:'#23272b',roughness:.5,metalness:.6}));add(glow,shining('#ffc27a',6,.4),false);add(dark,new T.MeshStandardMaterial({color:'#111315',roughness:1}),false);add(pave,laid('paving',1.4,'#c9c6bf',.9),false);add(dial,lit,false);add(boulders,snowRock());
 const art=document.createElement('canvas');art.width=256;art.height=288;{const c=art.getContext('2d')!;c.fillStyle='#efe6cf';c.fillRect(0,0,256,288);c.strokeStyle='#9c6b2e';c.lineWidth=10;c.strokeRect(8,8,240,272);c.lineWidth=2;c.strokeRect(20,20,216,248);c.strokeStyle='#3b3328';c.fillStyle='#3b3328';c.font='bold 17px Georgia, serif';c.textAlign='center';for(let h=6;h<=18;h++){const a=(h-12)/12*Math.PI*.92;c.lineWidth=h%3?1.4:2.6;c.beginPath();c.moveTo(128,46);c.lineTo(128+Math.sin(a)*240,46+Math.cos(a)*240);c.stroke();c.fillText(String(h>12?h-12:h),128+Math.sin(a)*96*(1+Math.abs(Math.sin(a))*.4),46+Math.cos(a)*96*(1+Math.abs(Math.sin(a))*.4)+(Math.cos(a)>.95?110:0));}c.fillStyle='#d9a33a';c.beginPath();c.arc(128,46,20,0,TAU);c.fill();for(let i=0;i<12;i++){const a=i/12*TAU;c.beginPath();c.moveTo(128+Math.cos(a)*22,46+Math.sin(a)*22);c.lineTo(128+Math.cos(a+.13)*34,46+Math.sin(a+.13)*34);c.lineTo(128+Math.cos(a-.13)*34,46+Math.sin(a-.13)*34);c.fill();}}
 const sunTex=new T.CanvasTexture(art);sunTex.colorSpace=T.SRGBColorSpace;sunTex.anisotropy=8;add(sun,washed(new T.MeshStandardMaterial({map:sunTex,roughness:.9}),0,12,.4),false);
 many(g,icicle(),ice(),cold,false);
 const big=many(g,new T.BoxGeometry(.09,.72,.03).translate(0,.3,0),polish(new T.MeshStandardMaterial({color:'#1b1d21',roughness:.4,metalness:.7})),hands.map(()=>new T.Matrix4()),false),small=many(g,new T.BoxGeometry(.12,.5,.035).translate(0,.2,.02),big.material as T.Material,hands.map(()=>new T.Matrix4()),false);
 const show=()=>{const d=new Date(),m=d.getMinutes()+d.getSeconds()/60,h=d.getHours()%12+m/60;hands.forEach((o,i)=>{big.setMatrixAt(i,spot(o.p[0],o.p[1],o.p[2],1,o.turn,0,-m/60*TAU));small.setMatrixAt(i,spot(o.p[0],o.p[1],o.p[2],1,o.turn,0,-h/12*TAU));});big.instanceMatrix.needsUpdate=small.instanceMatrix.needsUpdate=true;};show();
 let last=-1;return {group:g,tick:t=>{if(Math.floor(t)!==last){last=Math.floor(t);show();}}};}
