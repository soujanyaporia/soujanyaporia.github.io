import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {DAY} from '../alive';
import {shining} from '../stuff';
import {at,bench,coat,crafted,Mason,planks,TAU,windy} from './homes-parts';
import {side} from './homesc-parts';
import {gull,gullCoat} from './coast-kit';
import {stairs,turned} from './turned';
import {bar,beachSand,corrugated,dice,gelcoat,many,spot,surfboard,upright} from './shores-kit';

/**
 * The surf school: a timber shack with a roof of corrugated sheet, a counter for hiring, boards on racks inside and out, wetsuits
 * drying on a rail, soft boards laid out on the sand for the first lesson, a shade sail, a shower and tall flags shaped like drops.
 * The front looks to +z (the sea); all measures are metres.
 */
const R=12.2,FY=.32,X0=-3.4,X1=3.4,Z0=-9.2,Z1=-5,YF=3.15,YB=2.65;
const ground=(x:number,z:number)=>.03+.03*(.5+.5*Math.sin(x*.7-z*.45));
export function surf():Moving{const g=new T.Group(),r=dice(7),sand=new Mason(),deck=new Mason(),post=new Mason(),wall=new Mason(),roof=new Mason(),trim=new Mason(),steel=new Mason(),dark=new Mason(),cloth=new Mason(),bulbs=new Mason(),art=new Mason(),rope=new Mason();
 sand.sheet(36,120,(i,j)=>{const a=j/120*TAU,q=R*i/36,x=Math.sin(a)*q,z=Math.cos(a)*q;return [x,ground(x,z),z];},(i,j)=>[i,j]);
 // ---- The shack: a raised floor, posts, walls of upright boards at the back and sides, the front open above a counter.
 deck.box(0,FY-.03,(Z0+Z1)/2+.4,X1-X0+.2,.06,Z1-Z0+.8,0,'u');post.box(0,FY/2-.03,Z1+.82,X1-X0+.2,FY-.06,.04);
 stairs(deck,0,Z1+1.6,ground(0,Z1+1.6),Z1+.82,FY,1.6,2,post);
 const H=(z:number)=>YB+(YF-YB)*(z-Z0)/(Z1-Z0);for(const x of [X0,X1,-1.15,1.15])for(const z of [Z0,Z1]){if(z===Z0&&Math.abs(x)<2)continue;post.box(x,(FY+H(z))/2-.02,z,.15,H(z)-FY+.04,.15);}for(const x of [X0,X1])post.box(x,(FY+H((Z0+Z1)/2))/2,(Z0+Z1)/2,.13,H((Z0+Z1)/2)-FY,.13);
 for(const z of [Z0,Z1])post.box(0,H(z)-.1,z,X1-X0+.15,.2,.16);for(const x of [X0,X1])bar(post,[x,YB-.1,Z0],[x,YF-.1,Z1],.16,.2);
 {const b=side(0,Z0,Math.PI),bi=side(0,Z0+.06,0);upright(wall,b.at,X0,X1,FY,YB-.2);upright(wall,bi.at,X0+.08,X1-.08,FY,YB-.2);
  for(const [x,t] of [[X1,Math.PI/2],[X0,-Math.PI/2]] as const){const s=side(x,(Z0+Z1)/2,t),si=side(x-Math.sign(x)*.06,(Z0+Z1)/2,t+Math.PI),L=(Z1-Z0)/2;for(let i=0;i<8;i++){const u0=-L+i*L/4,u1=u0+L/4,y1=Math.min(H((Z0+Z1)/2-(t>0?1:-1)*u0),H((Z0+Z1)/2-(t>0?1:-1)*u1))-.2;upright(wall,s.at,u0,u1,FY,y1);upright(wall,si.at,-u1,-u0,FY,y1);}}}
 // The counter across the right half of the front, a till drawer, a bell, a board with pictures of the tides.
 {const f=side(1.65,Z1+.05,0);upright(wall,f.at,-1.55,1.55,FY,FY+1.05);f.block(trim,-1.7,1.7,FY+1.05,FY+1.12,-.45,.12);dark.box(2.3,FY+1.16,Z1-.15,.4,.08,.3);steel.rod([1.2,FY+1.12,Z1-.1],[1.2,FY+1.17,Z1-.1],.05,12,.01,true);
  art.quad([X0+.5,1.2,Z0+.08],[X0+2.6,1.2,Z0+.08],[X0+2.6,2.2,Z0+.08],[X0+.5,2.2,Z0+.08],[0,0,1,1]);trim.box(X0+1.55,1.7,Z0+.07,2.2,1.1,.02);}
 // The roof: sheets of corrugated metal falling to the back, a fascia board, a gutter and its pipe.
 {const o=.45,ys=(z:number)=>H(z)+.08,za=Z0-o,zb=Z1+o+.3,xa=X0-o,xb=X1+o;roof.quad([xa,ys(zb),zb],[xb,ys(zb),zb],[xb,ys(za),za],[xa,ys(za),za],[xa,0,xb,Math.hypot(zb-za,ys(zb)-ys(za))]);roof.quad([xa,ys(za)-.02,za],[xb,ys(za)-.02,za],[xb,ys(zb)-.02,zb],[xa,ys(zb)-.02,zb],[xa,0,xb,Math.hypot(zb-za,ys(zb)-ys(za))]);
  trim.box(0,ys(zb)-.1,zb,xb-xa,.2,.04);for(const x of [xa,xb])bar(trim,[x,ys(za)-.08,za],[x,ys(zb)-.08,zb],.04,.16);steel.rod([xa,ys(za)-.12,za-.06],[xb,ys(za)-.12,za-.06],.06,10);steel.rod([xb-.2,ys(za)-.12,za-.06],[xb-.2,.1,za-.06],.04,8);
  for(let i=0;i<4;i++){const x=-2.4+i*1.6;bar(post,[x,ys(Z0)-.18,Z0],[x,ys(Z1)-.18,Z1],.08,.15);}
  for(const x of [-1.6,1.6]){steel.rod([x,ys(Z1+.25)-.1,Z1+.25],[x,ys(Z1+.25)-.45,Z1+.25],.008,4);turned(steel,[[.02,ys(Z1+.25)-.45],[.16,ys(Z1+.25)-.58],[.17,ys(Z1+.25)-.6],[.0,ys(Z1+.25)-.6]],{x,z:Z1+.25,sides:16});bulbs.rod([x,ys(Z1+.25)-.6,Z1+.25],[x,ys(Z1+.25)-.68,Z1+.25],.05,10,.05,true);}}
 // ---- Boards: on brackets along the back wall inside, upright in two racks outside, laid out on the sand for the lesson.
 const short:{m:T.Matrix4;c:string}[]=[],long:{m:T.Matrix4;c:string}[]=[],soft:{m:T.Matrix4;c:string}[]=[],INK=['#f2f0ea','#e8b04a','#3e86c4','#d9573f','#2f9c8f','#f2f0ea','#8bc3d9','#ef8f6e'];
 for(let i=0;i<4;i++)for(const s of [0,1]){const y=1.0+i*.36,x=-1.6+s*2.8;(s?short:long).push({m:spot(x,y,Z0+.35,1,Math.PI/2),c:INK[(i*3+s)%8]});steel.box(x-1,y-.05,Z0+.25,.05,.04,.3);steel.box(x+1,y-.05,Z0+.25,.05,.04,.3);}
 const rack=(x:number,z:number,t:number,n:number,list:typeof short,L:number,lean=.48)=>{const c=Math.cos(t),s=Math.sin(t),P=(u:number,h:number,v:number):V3=>[x+u*c+v*s,ground(x,z)+h,z-u*s+v*c],W=n*.36/2+.2;for(const e of [-1,1]){bar(post,P(-W,0,e*.9),P(-W,1.5,e*.12),.08,.08);bar(post,P(W,0,e*.9),P(W,1.5,e*.12),.08,.08);for(const h of [.35,1.2])bar(post,P(-W,h,e*(.9-h*.52)),P(W,h,e*(.9-h*.52)),.06,.1);}bar(post,P(-W,1.52,0),P(W,1.52,0),.08,.08);
  for(let i=0;i<n;i++)for(const e of [-1,1]){if((i+e)%3===0)continue;const u=-W+.3+i*.36,h=L/2*Math.cos(lean)+.05,p=P(u,h,e*(.97-.52*h));list.push({m:spot(p[0],p[1],p[2],1,t,-(Math.PI/2+e*lean),0),c:INK[(i*5+(e>0?2:0))%8]});}};
 rack(-8.1,-3.4,.45,7,short,1.95);rack(8.2,-3.8,-.4,6,long,2.75);
 for(const [x,z] of [[-4,2.6],[0,2.2],[4,2.6],[-4.4,6.2],[0,5.8],[4.4,6.2]] as const)soft.push({m:spot(x,ground(x,z)+.045,z,1,(r()-.5)*.12),c:['#2f6fb8','#f0c33c','#d9573f'][Math.round(Math.abs(x))%3]});
 // ---- Wetsuits drying on a rail at the side, each on its hanger: dark neoprene with coloured panels.
 const suit=new Mason();{suit.rod([0,-.02,0],[0,-.68,0],.16,12,.14,true);suit.rod([0,-.02,0],[0,.03,0],.16,12,.06,true);for(const e of [-1,1]){suit.rod([e*.08,-.66,0],[e*.1,-1.45,0],.075,10,.055,true);suit.rod([e*.15,-.05,0],[e*.24,-.68,0],.05,8,.04,true);}suit.rod([0,.03,0],[0,.1,0],.055,8,.045,true);}const suitG=suit.mesh(new T.Material()).geometry.scale(1,1,.42),suits:T.Matrix4[]=[];
 {const x=X1+1.5;for(const z of [Z0+.4,Z1-.4]){post.box(x,(ground(x,z)+2.25)/2,z,.1,2.25-ground(x,z),.1);}steel.rod([x,2.2,Z0+.3],[x,2.2,Z1-.3],.022,8);for(let i=0;i<6;i++){const z=Z0+.9+i*.58;suits.push(spot(x,2.05,z,[.92+r()*.12,.95+r()*.1,1],Math.PI/2+(r()-.5)*.3));steel.rod([x,2.2,z],[x,2.08,z],.006,4);steel.rod([x,2.08,z-.18],[x,2.08,z+.18],.008,4);}}
 // ---- A shade sail on three posts over a bench, a shower, a cool box, the flags shaped like drops.
 {const P:V3[]=[[5.4,3.1,.2],[10.4,2.55,2.6],[6.2,2.4,5.8]];for(const p of P){steel.rod([p[0],ground(p[0],p[2])-.3,p[2]],[p[0],p[1]+.15,p[2]],.055,10);steel.rod([p[0],p[1]+.15,p[2]],[p[0],p[1]+.2,p[2]],.06,10,.01,true);const o:V3=[p[0]+(p[0]-7.3)*.25,ground(p[0],p[2])+.05,p[2]+(p[2]-2.9)*.25];rope.rod([p[0],p[1]+.12,p[2]],o,.006,4);}
  const c:V3=[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3-.25,(P[0][2]+P[1][2]+P[2][2])/3],n=10;for(let i=0;i<3;i++){const a=P[i],b=P[(i+1)%3];for(let k=0;k<n;k++){const p=(t:number):V3=>{const m:V3=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],s=Math.sin(t*Math.PI)*.18;return [m[0]+(c[0]-m[0])*s,m[1]+(c[1]-m[1])*s+.02,m[2]+(c[2]-m[2])*s];};const A=p(k/n),B=p((k+1)/n);cloth.quad(c,B,A,A,[0,0,1,1]);}}
  bench(post,steel,7.3,2.8,.3,ground(7.3,2.8),1.8);}
 {const x=-1.8,z=-2.6,y=ground(x,z);for(let i=0;i<8;i++)post.box(x+(i-3.5)*.12,y+.08,z,.08,.04,1.0);steel.rod([x,y+.08,z-.4],[x,2.3,z-.4],.045,12);steel.rod([x,2.3,z-.4],[x,2.25,z-.1],.02,8);steel.rod([x,2.25,z-.1],[x,2.15,z-.05],.07,14,.05,true);steel.rod([x,1.0,z-.4],[x,1.0,z-.32],.035,10,.035,true);}
 {const x=-6.2,z=1.4,y=ground(x,z);trim.box(x,y+.22,z,.66,.42,.42,.5);dark.box(x,y+.45,z,.68,.06,.44,.5);}
 const drops:[number,number][]=[[-5.6,9.4],[5.8,9.0],[-9.6,-.6]],clock={value:0};for(const [x,z] of drops){const y=ground(x,z);steel.rod([x,y-.4,z],[x,y+3.3,z],.028,8,.022);let l:V3=[x,y+3.3,z];for(let i=1;i<=6;i++){const k=i/6,p:V3=[x+Math.sin(k*1.4)*.42,y+3.3+Math.sin(k*1.4)*.2+k*.25,z];steel.rod(l,p,.02,6,.018);l=p;}}
 // ---- The picture board for the lesson on an easel, and gulls.
 {const x=-7.6,z=4.6,y=ground(x,z),t=.6,c=Math.cos(t),s=Math.sin(t),P=(u:number,h:number,v:number):V3=>[x+u*c+v*s,y+h,z-u*s+v*c];art.quad(P(-.6,.9,.08),P(.6,.9,.08),P(.6,1.7,-.06),P(-.6,1.7,-.06),[0,0,1,1]);trim.box(...P(0,1.3,0.005),1.26,.86,.04,t);for(const u of [-.5,.5])bar(post,P(u,0,.3),P(u,1.8,-.1),.05,.05);bar(post,P(0,0,-.6),P(0,1.75,-.12),.05,.05);}
 const birds=[at(1.2,YF+.18,Z1+.6,1,.2),at(-2.6,YB+.36,Z0-.3,1,2.6),at(-8.1,ground(-8.1,-3.4)+1.56,-3.4,1,1.4)];
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size){const o=m.mesh(k,s);g.add(o);return o;}return null;};
 add(sand,beachSand('#e6d1a2','(1.-smoothstep(1.5,3.,abs(q.x)))*step(-5.,q.y)*step(q.y,11.)*.7+(1.-smoothstep(.5,2.5,length(q-vec2(-1.8,-2.6))))'),false);
 add(deck,planks({color:'#a98763',wide:.14,long:3,gap:.01,worn:.45}));add(post,planks({color:'#8a7158',wide:.17,long:3,gap:.003,worn:.6}));add(wall,planks({color:'#6f8f96',wide:.16,long:3.2,gap:.01,worn:.55,rough:.85}));
 {const o=add(roof,corrugated('#a8aeb0',.076,.4));if(o)o.material.side=T.FrontSide;}add(trim,coat('#ede8dc',.55));add(steel,coat('#a9b0b3',.32,.8));add(dark,coat('#2a2d30',.6));add(rope,coat('#d8d2c2',.9),false);add(bulbs,shining('#ffd99a',7,.3),false);
 add(cloth,crafted('sail',`float d=fb3(vOwn*1.4);c=vec3(.93,.9,.82)*(.86+.18*d);ro=.9;`,{side:T.DoubleSide}),true);
 add(art,crafted('tides',`vec2 p=vAt;float wv=.5+.18*sin(p.x*12.56+1.)*exp(-p.x*.6);c=mix(vec3(.12,.36,.58),vec3(.2,.55,.75),step(p.y,wv));c=mix(c,vec3(.95,.93,.86),step(abs(p.y-wv),.012));float col=floor(p.x*6.);vec2 f=fract(vec2(p.x*6.,p.y*5.));c=mix(c,mix(vec3(.95,.8,.3),vec3(.9,.4,.3),h1(vec2(col,2.))),step(p.y,.2)*step(.15,f.x)*step(f.x,.85)*step(p.y,.06+.12*h1(vec2(col,5.))));ro=.5;`,{more:'uniform float uDay;',uniforms:{uDay:DAY},glow:'c*.2*(1.-uDay)'}),false);
 const coat_=gelcoat(),put=(geo:T.BufferGeometry,l:{m:T.Matrix4;c:string}[])=>{const o=many(g,geo,coat_,l.map(q=>q.m),true);l.forEach((q,i)=>o.setColorAt(i,new T.Color(q.c)));};put(surfboard(1.95,.5,.065),short);put(surfboard(2.75,.56,.075,1),long);put(surfboard(2.45,.6,.09,1),soft);
 many(g,suitG,crafted('neoprene',`float panel=step(1.93,vOwn.y);c=mix(vec3(.05,.055,.06),vec3(.1,.42,.62),panel);c*=.9+.15*n3(vOwn*40.);ro=.7;`),suits,true);
 // The drop flags: cloth held along the bent pole, two colours, moving in the wind.
 const dropG=(()=>{const P:number[]=[],U:number[]=[],I:number[]=[],n=12,m=6;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const k=i/n,h=2.2*k,w=.62*Math.sin(Math.min(1,k*1.15)*Math.PI*.92)**.8*(1-.25*k)+.02,x=w*j/m;P.push(x,h-2.2,0);U.push(j/m,k);if(i<n&&j<m){const a=i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1);}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();return q;})();
 {const mat=windy(new T.MeshStandardMaterial({color:'#ffffff',side:T.DoubleSide,roughness:.8,map:(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d')!;c.fillStyle='#ffffff';c.fillRect(0,0,64,64);c.fillStyle='#e8eef0';c.fillRect(0,0,22,64);c.fillStyle='#b8c4c9';c.beginPath();c.arc(40,40,10,0,TAU);c.fill();const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t;})()}),.62,.05,clock);
  const o=new T.InstancedMesh(dropG,mat,drops.length);drops.forEach(([x,z],i)=>{o.setMatrixAt(i,spot(x+.03,ground(x,z)+3.4,z,1,.3-i*.7));o.setColorAt(i,new T.Color(['#e0573a','#2f8fc4','#f0b53a'][i]));});o.castShadow=true;g.add(o);}
 many(g,gull(),gullCoat(),birds,true);
 return {group:g,tick:t=>{clock.value=t;}};}
