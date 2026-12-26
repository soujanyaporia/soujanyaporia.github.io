import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {PETALS,TAU,aged,greens,lantern,luck,many,put,side,warmed} from './homesc-parts';
import {dyed,planks} from './homes-parts';
import {slates} from './country-kit';
import {turned} from './turned';
import {bar,bistroChair,bistroTable,board,lettered} from './cities-kit';

/**
 * The red windmill on the hill: a round foot of old stone with a door and small windows, a wooden gallery round it, a tall body of
 * red boards that narrows as it rises, an onion cap of shingles, and four great sails of lattice and canvas that turn slowly in
 * the wind. Round it lies a garden café with tables, strings of lamps, flower beds and a white fence. Front +z; metres.
 */
const B=3,G=4.5,BODY=11.8,AX=12.6,SAIL=6.8;
export function windmill():Moving{const g=new T.Group(),stone=new Mason(),red=new Mason(),cap=new Mason(),wood=new Mason(),white=new Mason(),win=new Mason(),iron=new Mason(),bulbs=new Mason(),wire=new Mason(),gravel=new Mason(),soil=new Mason(),sign=new Mason(),marble=new Mason(),china=new Mason(),frame=new Mason(),cloth=new Mason(),chairs:T.Matrix4[]=[],weave:T.Color[]=[],shrubs:T.Matrix4[]=[],hues:T.Color[]=[],rnd=luck(1889);
 // ---- The stone foot, a little wider at the ground, with a door, windows and a sign.
 turned(stone,[[B+.25,.09],[B+.25,.55],[B+.05,.65],[B,G-.3],[B+.12,G-.25],[B+.12,G]],{sides:48});
 const rim=(a:number,r:number)=>side(Math.sin(a)*r,Math.cos(a)*r,a);
 {const f=rim(0,B+.03);f.block(wood,-.55,.55,.1,2.35,-.05,.02);for(let i=0;i<5;i++)f.block(wood,-.5+i*.22,-.32+i*.22,.15,2.3,.02,.04);for(const u of [-.75,.55])f.block(stone,u,u+.2,.1,2.55,-.05,.12);f.block(stone,-.8,.8,2.4,2.7,-.05,.14);iron.rod(f.at(.35,1.15,.04),f.at(.35,1.15,.1),.03,6);sign.quad(f.at(-1.15,2.85,.1),f.at(1.15,2.85,.1),f.at(1.15,3.4,.1),f.at(-1.15,3.4,.1),[0,0,1,1]);f.block(wood,-1.2,1.2,2.8,3.45,0,.09);
  for(const a of [1.3,-1.3,2.6,-2.6,Math.PI])for(const y of a===Math.PI?[1.2]:[1.4,3.2]){const w=rim(a,B+.04);win.quad(w.at(-.32,y,0),w.at(.32,y,0),w.at(.32,y+.75,0),w.at(-.32,y+.75,0),[a*10,y,a*10+.64,y+.75]);w.block(stone,-.42,.42,y-.1,y,-.05,.1);w.block(stone,-.42,.42,y+.75,y+.85,-.05,.06);for(const u of [-.42,.32])w.block(stone,u,u+.1,y,y+.75,-.05,.06);w.block(white,-.015,.015,y,y+.75,0,.03);w.block(white,-.32,.32,y+.36,y+.39,0,.03);}}
 // ---- The gallery: a deck of boards on brackets, and a railing round it.
 {const R0=B-.1,R1=4.2,n=64;wood.sheet(1,n,(i,j)=>{const a=j/n*TAU,r=i?R1:R0;return [Math.sin(a)*r,G+.12,Math.cos(a)*r];},(i,j)=>[j/n*TAU*R1,i*(R1-R0)]);wood.sheet(1,n,(i,j)=>{const a=j/n*TAU,r=i?R1:R0;return [Math.sin(a)*r,G,Math.cos(a)*r];},(i,j)=>[j/n*TAU*R1,i*(R1-R0)],true);for(let j=0;j<n;j++){const a=j/n*TAU,b=(j+1)/n*TAU;wood.quad([Math.sin(a)*R1,G,Math.cos(a)*R1],[Math.sin(b)*R1,G,Math.cos(b)*R1],[Math.sin(b)*R1,G+.12,Math.cos(b)*R1],[Math.sin(a)*R1,G+.12,Math.cos(a)*R1]);}
  for(let j=0;j<24;j++){const a=j/24*TAU,P=(r:number,y:number):V3=>[Math.sin(a)*r,y,Math.cos(a)*r];bar(wood,P(B+.1,G-1.4),P(R1-.3,G-.02),.12,.12);bar(wood,P(B,G-.06),P(R1-.05,G-.06),.12,.12);wood.rod(P(R1-.08,G+.12),P(R1-.08,G+1.05),.045,6);}
  for(const h of [1.05,.55])for(let j=0;j<n;j++){const a=j/n*TAU,b=(j+1)/n*TAU;wood.rod([Math.sin(a)*(R1-.08),G+h,Math.cos(a)*(R1-.08)],[Math.sin(b)*(R1-.08),G+h,Math.cos(b)*(R1-.08)],h>1?.04:.025,5);}for(let j=0;j<96;j++){const a=j/96*TAU;wood.rod([Math.sin(a)*(R1-.08),G+.12,Math.cos(a)*(R1-.08)],[Math.sin(a)*(R1-.08),G+.55,Math.cos(a)*(R1-.08)],.015,4);}}
 // ---- The body: eight faces of red boards that lean inward, white corner posts, small windows; a door onto the gallery.
 {const n=8,ra=(y:number)=>2.65-(y-G)/(BODY-G)*.8,P=(k:number,y:number):V3=>{const a=(k+.5)/n*TAU,r=ra(y)/Math.cos(Math.PI/n);return [Math.sin(a)*r,y,Math.cos(a)*r];};for(let k=0;k<n;k++){const a=P(k,G),b=P(k+1,G),c=P(k+1,BODY),d=P(k,BODY),w0=Math.hypot(b[0]-a[0],b[2]-a[2]);red.quad(a,b,c,d,[k*4,G,k*4+w0,BODY]);white.rod(P(k,G),P(k,BODY),.09,6);}
  for(const [k,y,h,door] of [[0,G+.12,2.2,1],[4,7.6,.9,0],[2,8.6,.9,0],[6,8.6,.9,0],[1,9.8,.8,0],[7,9.8,.8,0]] as const){const a=(k+.5-.5)/n*TAU+TAU/n*.5,ym=y+h/2,r=ra(ym)+.04,f=side(Math.sin(a)*r,Math.cos(a)*r,a),w=door?.48:.32;if(door){f.block(wood,-w,w,y,y+h,-.02,.03);for(let i=0;i<4;i++)f.block(wood,-w+.06+i*.24,-w+.24+i*.24,y+.1,y+h-.1,.03,.05);}else win.quad(f.at(-w,y,0),f.at(w,y,0),f.at(w,y+h,0),f.at(-w,y+h,0),[k*3,y,k*3+2*w,y+h]);for(const [u0,u1,y0,y1] of [[-w-.08,w+.08,y-.08,y],[-w-.08,w+.08,y+h,y+h+.1],[-w-.08,-w,y,y+h],[w,w+.08,y,y+h]])f.block(white,u0,u1,y0,y1,-.02,.06);if(!door)f.block(white,-.015,.015,y,y+h,0,.03);}
  /* The cap: an onion of shingles on a white ring, a finial, the windshaft with its iron hub, and the tail that turns it. */turned(white,[[ra(BODY)/Math.cos(Math.PI/8)+.06,BODY-.06],[ra(BODY)/Math.cos(Math.PI/8)+.14,BODY+.2]],{sides:8,turn:Math.PI/8});turned(cap,[[2.15,BODY+.18],[2.3,BODY+.4],[2.15,BODY+.9],[1.75,BODY+1.6],[1.1,BODY+2.15],[.45,BODY+2.5],[.12,BODY+2.62],[0,BODY+2.64]],{sides:8,turn:Math.PI/8,soft:true});iron.rod([0,BODY+2.6,0],[0,BODY+3.4,0],.03,6);turned(iron,[[0,BODY+2.9],[.12,BODY+3],[0,BODY+3.1]],{sides:10});
  wood.rod([0,AX-.1,.5],[0,AX+.05,2.95],.24,12,.22);iron.rod([0,AX+.05,2.95],[0,AX+.06,3.35],.34,12,.3);bar(wood,[0,BODY+.3,-1.8],[0,1.4,-6.6],.22,.22);bar(wood,[-.5,BODY-1,-2.2],[0,1.4,-6.6],.12,.12);bar(wood,[.5,BODY-1,-2.2],[0,1.4,-6.6],.12,.12);iron.rod([0,.09,-6.7],[0,1.45,-6.7],.06,6);}
 // ---- Four sails: a stock, a lattice of bars, and canvas on the leading side; they turn together about the hub.
 const S=new T.Group();S.position.set(0,AX+.06,3.3);S.rotation.x=-.06;{for(let i=0;i<4;i++){const a=i/4*TAU+.35,d:V3=[Math.sin(a),Math.cos(a),0],s:V3=[Math.cos(a),-Math.sin(a),0],P=(r:number,l:number,z=0):V3=>[d[0]*r+s[0]*l,d[1]*r+s[1]*l,z];bar(frame,P(.2,0),P(SAIL,0),.2,.26);
   for(const l of [-.42,1.5])bar(frame,P(1.3,l,.05),P(SAIL,l,.05),.06,.08);for(let r=1.3;r<=SAIL+.01;r+=.42)bar(frame,P(r,-.42,.05),P(r,1.5,.05),.05,.06);for(const l of [.55,1.02])bar(frame,P(1.3,l,.05),P(SAIL,l,.05),.035,.05);
   cloth.quad(P(1.4,.05,-.02),P(SAIL-.1,.05,-.02),P(SAIL-.1,1.45,-.02),P(1.4,1.45,-.02),[1.4,.05,SAIL,1.45]);}
  frame.rod([0,0,-.1],[0,0,.25],.3,12);}
 // ---- The garden: gravel, tables, strings of lamps on posts, a white fence with a gate, beds of flowers, two lamps.
 gravel.sheet(1,72,(i,j)=>{const a=j/72*TAU,r=i?11.1:.01;return [Math.sin(a)*r,.09,Math.cos(a)*r];},(i,j)=>{const a=j/72*TAU,r=i?11.1:.01;return [Math.sin(a)*r,Math.cos(a)*r];});
 for(const [x,z,t] of [[-6.2,3.4,.2],[-4,6.6,.9],[4.2,6.4,-.6],[6.4,3,1.2],[-6.6,-2.6,.4],[6.4,-3.2,-.3]] as const){bistroTable(iron,marble,china,x,z,2,t);for(let i=0;i<3;i++){const a=t+i*TAU/3;chairs.push(put(x+Math.sin(a)*.62,.09,z+Math.cos(a)*.62,1,a+Math.PI));weave.push(new T.Color(i%2?'#b33a35':'#efe4c8'));}}
 {const posts:[number,number][]=Array.from({length:8},(_,i)=>{const a=i/8*TAU+TAU/16;return [Math.sin(a)*8.6,Math.cos(a)*8.6];});for(const [x,z] of posts){wood.rod([x,.09,z],[x,3.4,z],.06,8,.05);}const string=(a:V3,b:V3,sag:number)=>{const n=12;let p=a;for(let i=1;i<=n;i++){const t=i/n,q:V3=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];wire.rod(p,q,.006,3);p=q;if(i<n&&i%2===0){bulbs.rod([q[0],q[1]-.02,q[2]],[q[0],q[1]-.13,q[2]],.03,8,.04);}}};
  posts.forEach(([x,z],i)=>{const [x2,z2]=posts[(i+1)%8];string([x,3.35,z],[x2,3.35,z2],.45);const a=Math.atan2(x,z);string([x,3.35,z],[Math.sin(a)*4.1,G+1.05,Math.cos(a)*4.1],.3);});}
 for(let i=0;i<80;i++){const a=i/80*TAU;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.12)continue;const r=10.6,x=Math.sin(a)*r,z=Math.cos(a)*r;white.box(x,.55,z,.07,.92,.05,a+Math.PI/2);white.rod([x,1.01,z],[x,1.07,z],.035,4,.001);}
 for(const y of [.35,.82])for(let i=0;i<80;i++){const a=i/80*TAU,b=(i+1)/80*TAU;if(Math.abs(Math.atan2(Math.sin(a+TAU/160),Math.cos(a+TAU/160)))<.12)continue;white.rod([Math.sin(a)*10.57,y,Math.cos(a)*10.57],[Math.sin(b)*10.57,y,Math.cos(b)*10.57],.025,4);}
 for(let i=0;i<34;i++){const a=.35+i/33*(TAU-.7),r=9.95+rnd()*.25;soil.box(Math.sin(a)*9.9,.11,Math.cos(a)*9.9,1.25,.04,.9,a);for(let k=0;k<3;k++){shrubs.push(put(Math.sin(a+(k-1)*.035)*r,.1,Math.cos(a+(k-1)*.035)*r,.38+rnd()*.2,rnd()*6));hues.push(k===1?PETALS[(i+k)%5]:new T.Color().setHSL(.24+rnd()*.06,.45,.75));}}
 for(const [x,z] of [[-1.6,10],[1.6,10]])lantern(iron,bulbs,x,z,3.3);
 // ---- Materials.
 const M=(color:string,roughness:number,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 g.add(stone.mesh(warmed(aged(plates({color:'#d9cdb5',wide:.62,high:.32,rough:.9,metal:0,joint:.012})),'#ffcf90',.12)),red.mesh(warmed(planks({color:'#a52a25',wide:.2,long:6,rough:.7}),'#ffb070',.12)),cap.mesh(slates({color:'#4c4a4a'})),wood.mesh(warmed(laid('wood',1.4,'#9a6a44',.8),'#ffcc88',.25)),white.mesh(M('#f2efe6',.5)),win.mesh(rooms({wide:.64,high:.8,deep:2.5,awake:.9,tint:'#9fb0b4'}),false),iron.mesh(polish(M('#202224',.45,.5))),bulbs.mesh(shining('#ffd38a',7,.6),false),wire.mesh(M('#2a2a2a',.6),false),gravel.mesh(laid('dirt',2,'#d9ccb3',.95),false),soil.mesh(laid('dirt',1,'#5f513f',.95),false),
  sign.mesh(board(lettered(1024,240,'#7a1f22','#f3d98a','LE MOULIN',.62,'600 {}px Didot, "Bodoni 72", Georgia, serif','#e2c068'),.6),false),marble.mesh(polish(plates({color:'#f1efea',wide:.8,high:.8,rough:.18,metal:0,joint:.002}))),china.mesh(M('#fbf9f3',.3)));
 S.add(frame.mesh(laid('wood',1,'#efe8da',.8)),cloth.mesh(new T.MeshStandardMaterial({color:'#efe6d2',roughness:.9,side:T.DoubleSide})));g.add(S);
 many(g,bistroChair(),dyed(new T.MeshStandardMaterial({roughness:.75,side:T.DoubleSide})),chairs,true,i=>weave[i]);greens(g,shrubs,1,i=>hues[i]);
 return {group:g,tick:t=>{S.rotation.z=-t*.32;}};}
