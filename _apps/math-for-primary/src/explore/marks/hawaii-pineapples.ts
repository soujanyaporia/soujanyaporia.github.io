import * as T from 'three';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {bush,foliage} from '../trees';
import {many,noise,spot,turned} from './turned';
import {crafted,planks} from './homes-parts';
import {shining} from '../stuff';
import {TAU,timber,board,flight,guard,lavaWall,seat} from './islands-kit';

/**
 * Pineapple Fields: beds of red volcanic earth, row after row of pineapple plants, many with a ripe fruit standing in the middle
 * of their spiky leaves. A dirt road runs from the gate between the fields to a lookout of timber at the back; by the gate a farm
 * stand sells fruit from crates, with a hand cart and a sign. A wall of lava stone runs along the front. Front looks to +z; metres.
 */
const BED=1.8,R=21.4;
const soil=(x:number,z:number)=>{const a=Math.abs(x);if(a<2.4)return .06+.02*noise(x,z,1);const q=((a-2.6)%BED)/BED,ridge=Math.cos(Math.min(1,Math.abs(q-.5)/.32)*Math.PI/2)**1.5;return .05+.17*ridge*(a<2.9?0:1)+.03*noise(x*.7,z*.7,2);};
export function pineapples():Moving{const g=new T.Group(),earth=new Mason(),road=new Mason(),wood=timber(),stone=new Mason(),face=new Mason(),crate=timber(),glow=new Mason(),metal=new Mason(),plants:T.Matrix4[]=[],fruit:T.Matrix4[]=[],loose:T.Matrix4[]=[],palms:T.Matrix4[]=[],bushes:T.Matrix4[]=[];
 // ---- The ground: ridged beds of red earth on both sides of the road.
 const disc=(m:Mason,x0:number,x1:number,h:(x:number,z:number)=>number)=>{const nx=Math.round(Math.abs(x1-x0)/.22);m.sheet(46,nx,(i,j)=>{const x=x0+(x1-x0)*j/nx,L=Math.sqrt(Math.max(0,R*R-x*x)),z=-L+2*L*i/46;return [x,h(x,z),z];},(i,j)=>{const x=x0+(x1-x0)*j/nx,L=Math.sqrt(Math.max(0,R*R-x*x));return [x,-L+2*L*i/46];});};
 disc(earth,-R+.05,-2.3,soil);disc(earth,2.3,R-.05,soil);disc(road,-2.45,2.45,(x,z)=>.07+.03*noise(x*1.3,z*1.3,4)-.02*Math.cos(x*1.4));
 // ---- The plants: two lines on every bed, every 65 cm; about half carry a fruit.
 for(let b=0;b<11;b++)for(const e of [-1,1])for(const s of [-.3,.3]){const x=e*(2.6+BED*(b+.5))+s,L=Math.sqrt(Math.max(0,19.6**2-x*x));for(let z=-L+.4;z<L-.3;z+=.65){if(z>12.6&&Math.abs(x)>4.5&&Math.abs(x)<13)continue;const n=noise(x*3.1,z*2.7,5),k=.8+.4*n,zz=z+(n-.5)*.18;if(Math.hypot(x,zz)>19.6)continue;plants.push(spot(x,soil(x,zz)-.03,zz,k,x*7+z*3,(n-.5)*.15,(noise(z,x,2)-.5)*.15));if(n>.56)fruit.push(spot(x,soil(x,zz)-.03,zz,k,z*5));}}
 // ---- The lookout at the back: a deck on posts, stairs with railings, benches, a view over the rows.
 const LZ=-15.6,LH=2.8;for(const x of [-2.4,0,2.4])for(const z of [LZ-1.6,LZ+1.6]){wood.box(x,LH/2,z,.2,LH,.2);stone.box(x,.15,z,.45,.3,.45);}for(const x of [-2.4,2.4]){wood.rod([x,.4,LZ-1.6],[x,LH-.3,LZ+1.6],.05,6);wood.rod([x,.4,LZ+1.6],[x,LH-.3,LZ-1.6],.05,6);}
 for(let i=0;i<34;i++)wood.box(-2.6+i*.16,LH+.03,LZ,.14,.05,3.6);for(const z of [LZ-1.6,LZ+1.6])wood.box(0,LH-.12,z,5.4,.22,.12);
 guard(wood,[[-.66,LH+.05,LZ+1.75],[-2.65,LH+.05,LZ+1.75],[-2.65,LH+.05,LZ-1.75],[2.65,LH+.05,LZ-1.75],[2.65,LH+.05,LZ+1.75],[.66,LH+.05,LZ+1.75]],{high:1.1,gap:1.4,w:.1});
 flight(wood,[0,.08,LZ+5.9],[0,LH+.05,LZ+1.85],1.2,16);for(const e of [-.66,.66])guard(wood,[[e,LH+.05,LZ+1.8],[e,.12,LZ+5.95]],{high:1,gap:1.4,w:.09});
 seat(wood,stone,-1.2,LZ-1.1,0,LH+.05,1.6);seat(wood,stone,1.2,LZ-1.1,0,LH+.05,1.6);
 // ---- The farm stand by the gate: a counter under a roof of shingles, crates of fruit, a hand cart and a sign.
 {const x=8.6,z=15.4,c=Math.cos(-.35),s=Math.sin(-.35),F=(u:number,y:number,w:number):V3=>[x+u*c+w*s,y,z-u*s+w*c],T0=-.35;for(const u of [-1.9,1.9])for(const w of [-1.2,1.1])wood.box(...F(u,(w>0?2.4:2.9)/2,w),.14,w>0?2.4:2.9,.14,T0);
  wood.box(...F(0,.9,.95),3.9,.08,.7,T0);wood.box(...F(0,.45,1.2),3.8,.9,.06,T0);for(const u of [-1.9,1.9])wood.box(...F(u,.45,.95),.06,.9,.6,T0);wood.box(...F(0,2.95,-1.2),4.2,.12,.14,T0);wood.box(...F(0,2.45,1.1),4.2,.12,.14,T0);
  {const a=F(-2.25,2.5,1.55),b=F(2.25,2.5,1.55),cc=F(2.25,3.08,-1.55),d=F(-2.25,3.08,-1.55),n=14;for(let i=0;i<n;i++){const k0=i/n,k1=(i+1)/n+.02,L=(p:V3,q:V3,k:number):V3=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k+.02*(i%2),p[2]+(q[2]-p[2])*k];wood.quad(L(a,d,k0),L(b,cc,k0),L(b,cc,k1),L(a,d,k1));}}
  for(const [u,w,y] of [[-1.2,.85,.94],[0,.85,.94],[1.2,.85,.94],[-1.4,-.4,0],[-.6,-.5,0],[-1,-.45,.32]] as const){const p=F(u,y,w);for(const [dx,dz,W,D] of [[0,.24,.6,.03],[0,-.24,.6,.03],[.28,0,.03,.48],[-.28,0,.03,.48]] as const){const q=F(u+dx,y,w+dz);crate.box(q[0],y+.16,q[2],W,.3,D,T0);}crate.box(p[0],y+.02,p[2],.6,.03,.5,T0);for(let i=0;i<6;i++)loose.push(spot(p[0]+((i%3)-1)*.17,y+.06,p[2]+(i<3?-.1:.1),.82,i*2.1,1.2*(i%2?1:-1),.3));}
  {const p=F(0,2.2,.3);metal.rod([p[0],2.75,p[2]],[p[0],2.35,p[2]],.008,4);glow.rod([p[0],2.35,p[2]],[p[0],2.2,p[2]],.05,10,.04);}
  board(wood,face,...(()=>{const p=F(-3.2,0,2.4);return [p[0],p[2]] as [number,number];})(),-.35,1.2,.8);
  // A hand cart of timber with two spoked wheels, loaded with fruit.
  const C=F(3.6,0,1.8),ct=T0+.5,ux=Math.cos(ct),uz=-Math.sin(ct);wood.box(C[0],.72,C[2],1.3,.06,.8,ct);wood.rod([C[0]+Math.sin(ct)*-.5,.42,C[2]+Math.cos(ct)*-.5],[C[0]+Math.sin(ct)*.5,.42,C[2]+Math.cos(ct)*.5],.025,6);for(const e of [-1,1]){const q:V3=[C[0]+Math.sin(ct)*e*.47,.42,C[2]+Math.cos(ct)*e*.47],at=(f:number,r:number):V3=>[q[0]+ux*Math.cos(f)*r,q[1]+Math.sin(f)*r,q[2]+uz*Math.cos(f)*r];for(let i=0;i<16;i++)wood.rod(at(i/16*TAU,.4),at((i+1)/16*TAU,.4),.03,5);for(let i=0;i<8;i++)wood.rod(at(i/8*TAU,.05),at(i/8*TAU,.39),.015,4);wood.rod([q[0]-Math.sin(ct)*.05,.42,q[2]-Math.cos(ct)*.05],[q[0]+Math.sin(ct)*.05,.42,q[2]+Math.cos(ct)*.05],.06,8);}for(const e of [-1,1])wood.rod([C[0]+ux*.6+Math.sin(ct)*e*.3,.72,C[2]+uz*.6+Math.cos(ct)*e*.3],[C[0]+ux*1.4+Math.sin(ct)*e*.25,.9,C[2]+uz*1.4+Math.cos(ct)*e*.25],.025,6);
  for(const e of [-1,1])wood.box(C[0]+Math.sin(T0+.5)*e*.4,.9,C[2]+Math.cos(T0+.5)*e*.4,1.3,.3,.04,T0+.5);for(let i=0;i<9;i++)loose.push(spot(C[0]+((i%3)-1)*.32,.82,C[2]+(Math.floor(i/3)-1)*.2,.85,i,1.4,i));}
 // ---- The wall of lava stone along the front, with the gate open on the road; palms and hedges round the edge.
 for(const e of [-1,1]){const P:V3[]=Array.from({length:12},(_,i)=>{const a=Math.PI/2+e*(.12+i/11*.95);return [Math.cos(a)*20.6,0,Math.sin(a)*20.6];});for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[2]-a[2]);stone.box((a[0]+b[0])/2,.42,(a[2]+b[2])/2,L+.5,.84,.6,Math.atan2(-(b[2]-a[2]),b[0]-a[0]));}stone.box(e*2.9,.7,20.4,.8,1.4,.8);stone.box(e*2.9,1.45,20.4,.95,.1,.95);glow.box(e*2.9,1.68,20.4,.3,.36,.3);for(const a of [-1,1])for(const b of [-1,1])metal.box(e*2.9+a*.16,1.68,20.4+b*.16,.03,.4,.03);metal.box(e*2.9,1.89,20.4,.4,.04,.4);}
 // An old water tank of redwood staves on a stand, by the empty corner of the field.
 {const x=-8.6,z=15.6;for(const a of [-1,1])for(const b of [-1,1])wood.box(x+a*1,1.2,z+b*1,.2,2.4,.2);wood.box(x,2.45,z,2.4,.14,2.4);turned(crate,[[1.15,2.52],[1.15,4.5]],{x,z,sides:28});turned(wood,[[1.25,4.5],[0,5.3]],{x,z,sides:28});for(const y of [2.8,3.5,4.2])turned(stone,[[1.17,y],[1.17,y+.06]],{x,z,sides:28});wood.rod([x+1.1,.05,z+1.1],[x+1.1,2.5,z+1.1],.04,6);}
 for(const [x,z,k] of [[-4.2,19.2,.85],[14.6,14.4,.8],[-14,-14.4,1],[14.6,-13.6,.9],[-20,4,.85],[20.2,-3,.95],[-8,-19.6,.8],[8,-19.6,.9]] as const)palms.push(spot(x,.04,z,k,x,.04,.04));for(let i=0;i<46;i++){const a=i/46*TAU,x=Math.cos(a)*21.2,z=Math.sin(a)*21.2;if(z>17)continue;bushes.push(spot(x,.04,z,.8+.35*noise(i,3,1),i));}
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 add(earth,crafted('redsoil',`vec2 q=vOwn.xz;float w=max(length(fwidth(q)),1e-5),near=1.-smoothstep(.004,.03,w),dry=smoothstep(.1,.2,vOwn.y);c=mix(vec3(.3,.12,.07),vec3(.5,.22,.12),dry*.7+.3*n3(vec3(q*.5,1.)))*(.8+.25*n3(vec3(q*3.,2.))+(h1(floor(q*160.))-.5)*.3*near);ro=.97;bump=(n3(vec3(q*8.,3.))*.02+h1(floor(q*90.))*.006*near)*(1.-smoothstep(.02,.1,w));`),false);
 add(road,crafted('track',`vec2 q=vOwn.xz;float w=max(length(fwidth(q)),1e-5),near=1.-smoothstep(.004,.03,w),rut=smoothstep(.25,0.,abs(abs(q.x)-.85));c=vec3(.55,.33,.22)*(.82+.25*n3(vec3(q*.9,4.))+(h1(floor(q*140.))-.5)*.25*near)*(1.-.15*rut);c=mix(c,vec3(.45,.55,.3),.4*smoothstep(.62,.8,n3(vec3(q*2.,6.)))*(1.-rut)*smoothstep(1.9,1.2,abs(q.x)));ro=.95;bump=n3(vec3(q*7.,3.))*.015*(1.-smoothstep(.02,.1,w));`),false);
 add(wood,planks({color:'#8c6a48',wide:.14,long:2.4,rough:.7,worn:.3}));add(stone,lavaWall(.4));add(crate,planks({color:'#b39066',wide:.1,long:.6,rough:.8,worn:.2}));add(glow,shining('#ffd49a',5,.3),false);add(metal,new T.MeshStandardMaterial({color:'#2d2a27',roughness:.45,metalness:.6}));
 {const cv=document.createElement('canvas');cv.width=256;cv.height=170;const x=cv.getContext('2d')!;x.fillStyle='#f4ead2';x.fillRect(0,0,256,170);x.fillStyle='#2f6b3a';x.fillRect(6,6,244,158);x.fillStyle='#f4ead2';x.fillRect(14,14,228,142);for(let i=0;i<7;i++){x.fillStyle='#4f8a3a';x.beginPath();x.moveTo(128,62);x.lineTo(128+(i-3)*16,14+Math.abs(i-3)*6);x.lineTo(128+(i-3)*8,62);x.fill();}x.fillStyle='#e0a32e';x.beginPath();x.ellipse(128,104,34,46,0,0,TAU);x.fill();x.strokeStyle='#a8661c';x.lineWidth=3;for(let i=-4;i<=4;i++){x.beginPath();x.moveTo(94,104+i*14-34);x.lineTo(162,104+i*14+34);x.stroke();x.beginPath();x.moveTo(162,104+i*14-34);x.lineTo(94,104+i*14+34);x.stroke();}const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;add(face,new T.MeshStandardMaterial({map:t,roughness:.6}),false);}
 // A pineapple plant: fourteen long channelled leaves that arch out from the middle; a fruit with its crown stands on a short stalk.
 const leafM=new Mason();for(let i=0;i<12;i++){const a=i*2.4+.3*Math.sin(i),up=.45+((i*5)%7)/7*.7,len=.55+((i*3)%5)*.07,c=Math.cos(a),s=Math.sin(a);leafM.sheet(3,1,(u,v)=>{const k=u/3,w=.045*(1-k*.85)*(v*2-1),d=len*k*Math.cos(up*.75),y=.04+len*k*Math.sin(up)*1.05-len*k*k*.45;return [c*d-s*w,y,s*d+c*w];},(u,v)=>[u/3,v]);}
 const fr=new Mason(),crown=new Mason();turned(fr,[[0,.3],[.06,.315],[.078,.38],[.07,.47],[.035,.515],[0,.525]],{sides:6,soft:true});crown.rod([0,.08,0],[0,.31,0],.012,3);for(let i=0;i<7;i++){const a=i*2.4,c=Math.cos(a),s=Math.sin(a);crown.quad([c*.01-s*.014,.51,s*.01+c*.014],[c*.01+s*.014,.51,s*.01-c*.014],[c*.075,.67+.02*(i%3),s*.075],[c*.075,.67+.02*(i%3),s*.075]);}
 const leafMat=crafted('pinleaf','float k=vAt.x;c=mix(vec3(.13,.22,.12),vec3(.3,.37,.22),k)*(.85+.2*n3(vOwn*20.));c=mix(c,vec3(.55,.26,.22),.35*smoothstep(.6,1.,k)*n3(vOwn*3.));ro=.5;',{side:T.DoubleSide});
 const fruitMat=crafted('pinfruit','vec2 p=vec2(vAt.x/.49*8.,vAt.y/.31*11.);p.x+=p.y*.5;vec2 f=fract(p)-.5;float e=max(abs(f.x),abs(f.y)),r=h1(floor(p)),w=max(px.x/.49*8.,px.y/.31*11.),near=1.-smoothstep(.15,.5,w);c=mix(vec3(.8,.52,.14),vec3(.6,.42,.12),r*.5)*(1.-.55*smoothstep(.28,.5,e)*near);c=mix(c,vec3(.35,.4,.16),smoothstep(.06,.0,vAt.y)+smoothstep(.27,.31,vAt.y));ro=.6;bump=(.5-e)*.005*near;');
 const loose_=new Mason();turned(loose_,[[0,0],[.06,.015],[.078,.08],[.07,.17],[.035,.215],[0,.225]],{sides:7,soft:true});
 many(g,leafM.mesh(leafMat).geometry,leafMat,plants);many(g,fr.mesh(fruitMat).geometry,fruitMat,fruit);many(g,crown.mesh(leafMat).geometry,leafMat,fruit,false);many(g,loose_.mesh(fruitMat).geometry,fruitMat,loose);
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms);many(g,bush().leaves[1],foliage("bush"),bushes);
 return {group:g};}
