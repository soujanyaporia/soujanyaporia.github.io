import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {lattice,railing,spot,washed} from './turned';
import {planks,slates} from './country-kit';
import {drift,face,firs,frame,gableRoof,heap,rocks,smooth,snowRock,snowy} from './wilds-kit';

/**
 * A small ski jump for young jumpers: the in-run on a steel bridge of lattice girders and towers, with two icy tracks, side boards
 * and stairs; a start hut with its bar at the top; the take-off table; the landing hill with coloured distance lines and number
 * boards, the outrun and its fence; the judges' tower, floodlight masts and a little stand. Jumpers fly towards +z; metres.
 */
const RUN=smooth([[-21,15.5],[-17,12.7],[-13,9.9],[-11,8.5],[-9.6,7.6],[-8,6.95],[-6.6,6.6],[-5,6.4]],4),HILL=smooth([[-4.6,5.2],[-3.2,4.95],[-1,4.1],[2,2.45],[5,1.05],[8,.3],[10.5,.08],[14,.06],[17,.16],[19.6,.75]],4);
const lerp=(l:[number,number][],z:number)=>{for(let i=1;i<l.length;i++)if(z<=l[i][0]){const k=(z-l[i-1][0])/(l[i][0]-l[i-1][0]);return l[i-1][1]+(l[i][1]-l[i-1][1])*k;}return l[l.length-1][1];};
export function ski():Moving{const g=new T.Group(),steel=new Mason(),deck=new Mason(),icy=new Mason(),board=new Mason(),snow=new Mason(),hill=new Mason(),paintB=new Mason(),paintR=new Mason(),paintG=new Mason(),concrete=new Mason(),wood=new Mason(),roof=new Mason(),under=new Mason(),pane=new Mason(),lamp=new Mason(),blue=new Mason(),white=new Mason(),nums=new Mason(),stones=new Mason();
 const run=RUN.map(([z,y]):V3=>[0,y,z]),along=(m:Mason,dx:number,w:number,lift:number,l:V3[]=run)=>m.sheet(l.length-1,1,(i,j)=>[dx-w/2+w*j,l[i][1]+lift,l[i][2]],(i,j)=>[j*w,l[i][2]]);
 /* A wall along the track: dx sideways, h high, t thick. */const wall=(m:Mason,l:V3[],dx:number,y0:number,h:number,t:number)=>{for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],p=(x:number,y:number,q:V3):V3=>[x,q[1]+y,q[2]];for(const e of [-1,1])face(m,p(dx+e*t/2,y0,a),p(dx+e*t/2,y0,b),p(dx+e*t/2,y0+h,b),p(dx+e*t/2,y0+h,a),[e,0,0]);face(m,p(dx-t/2,y0+h,a),p(dx+t/2,y0+h,a),p(dx+t/2,y0+h,b),p(dx-t/2,y0+h,b),[0,1,0]);}};
 // ---- The in-run: a deck with two icy tracks between boards, on lattice girders and towers.
 along(deck,0,2.8,0);along(icy,-.36,.16,.02);along(icy,.36,.16,.02);for(const e of [-1,1]){wall(board,run,e*1.42,-.35,.85,.08);wall(white,run,e*1.42,.5,.04,.1);}deck.sheet(run.length-1,1,(i,j)=>[1.46-2.92*j,run[i][1]-.36,run[i][2]],(i,j)=>[j*3,run[i][2]]);
 for(let i=0;i+4<run.length;i+=4){const a=run[i],b=run[i+4];lattice(steel,[0,a[1]-1.05,a[2]],[0,b[1]-1.05,b[2]],2.4,1.3,3,.07,[1,0,0]);}
 for(const z of [-19.4,-15.6,-11.8]){const y=lerp(RUN,z)-1.7;lattice(steel,[0,0,z],[0,y,z],2.2,1.5,Math.round(y/1.6),.09,[1,0,0]);for(const e of [-1,1])for(const f of [-1,1])concrete.box(e*1.1,.15,z+f*.75,.6,.3,.6);}
 /* The take-off: a block of concrete under the table, its face to the hill. */concrete.box(0,3.05,-6.9,3.2,6.1,4.2,0,'u');
 /* Stairs beside the track, and a handrail. */const steps:V3[]=[];for(let z=-20.6;z<-5.3;z+=.3)steps.push([2.15,lerp(RUN,z),z]);steps.forEach(p=>steel.box(p[0],p[1]-.04,p[2],.9,.06,.3));wall(steel,steps.map(p=>[0,p[1],p[2]] as V3),1.75,-.3,.25,.06);railing(steel,steps.filter((_,i)=>i%6===0||i===steps.length-1).map(p=>[2.62,p[1],p[2]] as V3),1,1.6,.025);for(const z of [-19.4,-15.6,-11.8,-8])steel.rod([2.15,lerp(RUN,z)-.1,z],[1.45,lerp(RUN,z)-1.2,z],.05,6);
 // ---- The start: a platform, a little hut with its roof under snow, the bar across the track, a flag of plain colours.
 concrete.box(0,15.35,-22.6,5,.3,3.4);railing(steel,[[-2.4,15.5,-21],[-2.4,15.5,-24.2],[2.4,15.5,-24.2],[2.4,15.5,-21]],1.05,1.4,.025);{const F=frame(-.6,-23.1);F.box(wood,0,16.75,0,3,2.5,1.9);for(const e of [-1,1])F.box(pane,e*.6,17.05,.96,.8,.9,.02);F.box(wood,1.2,16.5,.96,.04,.1,.02);gableRoof({roof,under,snow},F.sub(0,0,Math.PI/2),1.05,-1.7,1.7,18,.55,.35,.14,false,.22);}
 for(const e of [-1,1])steel.rod([e*1.42,15.5,-20.7],[e*1.42,16.4,-20.7],.05,8);paintR.box(0,16.15,-20.7,2.7,.1,.1);
 // ---- The landing hill: snow on a bank of earth, coloured lines, number boards, a fence along each side.
 const N=HILL.length-1,W=(z:number)=>4.2+(z+4.6)*.075;hill.sheet(N,10,(i,j)=>{const [z,y]=HILL[i];return [W(z)*(j/5-1),y,z];},(i,j)=>[j*W(HILL[i][0])/5,HILL[i][0]]);
 for(const e of [1,-1])hill.sheet(N,6,(i,j)=>{const [z,y]=HILL[i],k=j/6,x=W(z)+(1.4+y*1.25)*k;return [e*x,y*(1-k)**1.15-.05*k,z];},(i,j)=>[j,HILL[i][0]],e<0);
 {const y=HILL[0][1],z=HILL[0][0];for(const e of [1,-1]){face(hill,[e*W(z),y,z],[e*(W(z)+1.4+y*1.25),-.05,z],[e*(W(z)+1.4+y*1.25),-.05,z],[e*1.6,0,z],[0,0,-1]);face(hill,[e*1.6,0,z],[e*W(z),y,z],[e*1.6,y,z],[e*1.6,y,z],[0,0,-1]);}concrete.box(0,y/2,z-.12,3.2,y,.24);}
 const line=(m:Mason,z0:number,w=.14)=>m.sheet(1,10,(i,j)=>{const z=z0+i*w;return [W(z)*(j/5-1)*.97,lerp(HILL,z)+.035,z];},(i,j)=>[i,j]);for(let z=-1;z<10;z+=1.5)line(paintB,z);line(paintR,4.9,.2);line(paintG,7.2,.2);
 for(let k=0;k<7;k++){const z=-1+k*1.5,y=lerp(HILL,z);for(const e of [-1,1]){const x=e*(W(z)+.55),p=(u:number,v:number):V3=>[x-e*.02,y+.55+v*.42,z+u*.36*e];steel.rod([x,y-.1,z],[x,y+.55,z],.03,5);nums.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),[k/7,0,(k+1)/7,1]);white.box(x+e*.02,y+.76,z,.03,.48,.78);}}
 for(const e of [1,-1]){const l:V3[]=HILL.filter((_,i)=>i%2===0).map(([z,y])=>[e*(W(z)+.95),y,z]);for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i];for(const q of [a,b])wood.rod(q,[q[0],q[1]+1.1,q[2]],.05,6);for(const h of [.45,.95])wood.rod([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.035,5);}}
 // ---- The outrun's end: a curved fence of boards in two colours, a little stand of benches on one side.
 for(let i=0;i<14;i++){const a=-.6+i/13*1.2,b=-.6+(i+1)/13*1.2,R=24,p=(q:number,y:number):V3=>[Math.sin(q)*R*.62,y,-4+Math.cos(q)*R];(i%2?blue:white).quad(p(a,.1),p(b,.1),p(b,1.1),p(a,1.1));(i%2?white:blue).quad(p(b,.1),p(a,.1),p(a,1.1),p(b,1.1));steel.rod(p(a,0),p(a,1.15),.04,6);}
 {const F=frame(-10.6,12.4,Math.PI/2);for(let k=0;k<4;k++){F.box(concrete,0,.2*(k+1),-k*.75,7,.4*(k+1),.75,0,'u');F.box(wood,0,.47+k*.4,-k*.75+.1,6.6,.06,.34);}railing(steel,[F.at(-3.5,1.6,-2.6),F.at(3.5,1.6,-2.6)],1,1.75,.025);}
 // ---- The judges' tower beside the hill: a concrete stem, a glazed room looking across, a flat roof under snow, stairs.
 {const x=9.8,z=1.4;concrete.box(x,2.5,z,2.6,5,2.6);concrete.box(x,5.08,z,3.8,.16,3.8);wood.box(x,6.3,z,3.4,2.3,3.4,0,'tu');for(let k=0;k<4;k++){const G=frame(x,z,k*Math.PI/2);G.box(pane,0,6.55,1.72,3.1,1.4,.02);for(let i=0;i<=3;i++)G.box(white,-1.55+i*1.033,6.55,1.74,.06,1.44,.04);G.box(white,0,5.82,1.78,3.5,.08,.16);}concrete.box(x,7.55,z,3.9,.2,3.9);drift(snow,x,z,3.9,3.9,7.65,.28);railing(steel,[[x-1.85,5.16,z+1.85],[x+1.85,5.16,z+1.85],[x+1.85,5.16,z-1.85]],1,1.2,.025);
  const st:V3[]=[];for(let k=0;k<17;k++)st.push([x+2.35,.3*(k+1),z+7-k*.32]);st.forEach(p=>steel.box(p[0],p[1]-.03,p[2],.9,.06,.3));wall(steel,st.map(p=>[0,p[1],p[2]] as V3),x+2.8,-.2,.22,.06);wall(steel,st.map(p=>[0,p[1],p[2]] as V3),x+1.9,-.2,.22,.06);railing(steel,[[x+2.8,st[0][1],st[0][2]],[x+2.8,st[16][1],st[16][2]]],1,1.4,.025);}
 // ---- Floodlights on tall masts, turned to the hill.
 for(const [x,z] of [[-8.4,-2.6],[-8.6,8.4],[7.6,10.6]] as const){const t=Math.atan2(-x,1.5-z);steel.rod([x,0,z],[x,12,z],.14,10,.09);concrete.box(x,.2,z,.9,.4,.9);const F=frame(x,z,t);F.box(steel,0,12.4,.25,2.2,.9,.25);for(let i=0;i<4;i++){F.box(steel,-.75+i*.5,12.4,.42,.42,.36,.14);F.box(lamp,-.75+i*.5,12.4,.5,.34,.28,.02);}}
 // ---- Snow round about, rocks, firs.
 for(const [x,z,w,d,h] of [[-6,-14,3,4,.7],[6.5,-16,3,3.4,.6],[-10,-6,2.4,3,.6],[12.6,-8,2.6,3,.55],[-14,4,2,3.4,.5],[14,12,1.8,2.6,.4]] as const)heap(snow,x,z,w,d,h);
 rocks(stones,[[-12.6,-12,1.8,1.6],[11.6,-14.4,1.6,1.4],[-15.6,-2,1.2,1],[15.4,3.6,1.1,.9]]);
 firs(g,[[-8,-20,.95],[7.4,-21,1],[-13.6,-16.4,.85],[13.4,-18,.8],[-17,-8,.7],[16.6,-6,.72],[-4.6,-23.4,.6],[4.8,-24,.66],[-18,8,.6],[18,6,.6]].map(([x,z,s])=>spot(x,.02,z,s,x+z*.7)));
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};const cv=document.createElement('canvas');cv.width=896;cv.height=128;{const c=cv.getContext('2d')!;c.fillStyle='#f6f6f2';c.fillRect(0,0,896,128);c.fillStyle='#1b3f8a';c.font='bold 92px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';for(let k=0;k<7;k++)c.fillText(String(8+k*2),64+k*128,68);}const nt=new T.CanvasTexture(cv);nt.colorSpace=T.SRGBColorSpace;nt.anisotropy=8;
 add(steel,polish(new T.MeshStandardMaterial({color:'#8d969c',roughness:.38,metalness:.8})));add(deck,snowy());add(icy,polish(new T.MeshStandardMaterial({color:'#d6e8f2',roughness:.05,metalness:.15,envMapIntensity:1.5})),false);add(board,planks({color:'#3b5a8a',wide:.15,worn:.2}));add(white,new T.MeshStandardMaterial({color:'#f2f3f1',roughness:.5}));add(snow,snowy());add(hill,snowy(),false);
 add(paintB,new T.MeshStandardMaterial({color:'#2a5bc4',roughness:.8}),false);add(paintR,new T.MeshStandardMaterial({color:'#d2322a',roughness:.6}),false);add(paintG,new T.MeshStandardMaterial({color:'#2f8a45',roughness:.8}),false);add(concrete,washed(plates({color:'#bfbcb4',wide:1.2,high:.6,rough:.85,metal:0}),0,8,.3));add(wood,laid('wood',1.3,'#a07a55',.8));add(roof,slates({color:'#5b5550'}));add(under,laid('wood',1.4,'#6b4a31',.8));
 add(pane,rooms({wide:1,high:1.4,deep:3,awake:1,office:true,tint:'#9fb7c4'}),false);add(lamp,shining('#fff4dc',7,.35),false);add(blue,new T.MeshStandardMaterial({color:'#2c63b8',roughness:.55,side:T.DoubleSide}),false);add(nums,new T.MeshStandardMaterial({map:nt,roughness:.6}),false);add(stones,snowRock());
 return {group:g};}
