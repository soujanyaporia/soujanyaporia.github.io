import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {DAY} from '../alive';
import {Mason,type V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {bush,foliage} from '../trees';

/**
 * The great art deco tower of New York: a five-floor base, setbacks, a limestone shaft with upright strips of windows and dark
 * metal panels, a stepped crown that is lit at night, and the mast with its antenna. The front looks to +z; measures are metres.
 */
const ST=2.7,SHOP=5.6,BAY=3.3;
/** One wall: `u` runs to the right along it, `o` is how far something stands out. */
const wall=(turn:number,dist:number,cx=0,cz=0)=>{const s=Math.sin(turn),c=Math.cos(turn),at=(u:number,y:number,o=0):V3=>[cx+c*u+s*(dist+o),y,cz-s*u+c*(dist+o)];return {at,
 pane:(m:Mason,u0:number,u1:number,y0:number,y1:number,o:number,uv?:[number,number,number,number])=>void m.quad(at(u0,y0,o),at(u1,y0,o),at(u1,y1,o),at(u0,y1,o),uv),
 block:(m:Mason,u0:number,u1:number,y0:number,y1:number,o0:number,o1:number,skip='b')=>void m.box(...at((u0+u1)/2,(y0+y1)/2,(o0+o1)/2),u1-u0,y1-y0,o1-o0,turn,skip)};};
type Wall=ReturnType<typeof wall>;
/** Weather on stone: a fine photographed grain, soft patches, and dark runs where the rain comes down. Works on `plates`. */
const aged=(m:T.MeshStandardMaterial)=>{const p=laid('plaster',1.7).map;if(p){m.map=p;m.color.multiplyScalar(2.15);}const old=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{old.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nfloat soft(vec2 p);').replace('void main() {','float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hb(i),hb(i+vec2(1.,0.)),f.x),mix(hb(i+vec2(0.,1.)),hb(i+vec2(1.,1.)),f.x),f.y);}\nvoid main() {').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\ndiffuseColor.rgb*=mix(.76,1.08,soft(vAt*vec2(.7,.45))*.55+soft(vAt*vec2(5.,.35)+9.)*.45);');};m.customProgramCacheKey=()=>key.call(m)+'aged';return m;};
/** Stone washed by lamps that stand on the ledge below it. */
const washed=(m:T.MeshStandardMaterial,glow:string,power:number)=>{const old=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{old.call(m,s,r);s.uniforms.uDay=DAY;s.uniforms.uGlow={value:new T.Color(glow)};s.fragmentShader='uniform float uDay;uniform vec3 uGlow;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uGlow*(1.-uDay)*${power.toFixed(2)}*(.3+exp(-max(vAt.y,0.)*.3));`);};m.customProgramCacheKey=()=>key.call(m)+'washed'+glow+power;return m;};
export function empire():Moving{const g=new T.Group(),stone=new Mason(),lit=new Mason(),steel=new Mason(),panel=new Mason(),frame=new Mason(),glass=new Mason(),shop=new Mason(),granite=new Mason(),roof=new Mason(),glow=new Mason(),warm=new Mason(),green:T.Matrix4[]=[];let room=0;
 // One upright strip of windows between u0 and u1: glass in two sashes, a red-brown frame, and a dark ribbed panel below each.
 const strip=(w:Wall,u0:number,u1:number,y0:number,n:number)=>{const k=room++;for(let i=0;i<n;i++){const y=y0+i*ST,a=y+.86,b=y+ST,m=(a+b)/2,U=k*BAY+.4,V=(i+k%7*40)*ST;w.pane(panel,u0,u1,y,a,-.2);for(const e of [.2,.5,.8])w.block(panel,u0+(u1-u0)*e-.045,u0+(u1-u0)*e+.045,y+.1,a-.08,-.2,-.13,'bu');w.block(panel,u0,u1,a-.1,a,-.2,-.08,'bu');
   w.pane(glass,u0,u1,a,m,-.3,[U,V+.86,U+u1-u0,V+.86+m-a]);w.pane(glass,u0,u1,m,b,-.26,[U,V+.86+m-a,U+u1-u0,V+ST]);w.block(frame,u0,u1,m-.035,m+.035,-.3,-.22,'blr');w.block(frame,u0,u1,b-.08,b,-.3,-.2,'btlr');w.block(frame,u0,u0+.06,a,b,-.3,-.21,'btul');w.block(frame,u1-.06,u1,a,b,-.3,-.21,'btur');}};
 // A wall with stone piers and pairs of strips; steel mullions run the whole height without a break and end in a small spray.
 const facade=(w:Wall,u0:number,u1:number,y0:number,n:number,m:Mason,top=1.15)=>{const W=u1-u0,y1=y0+n*ST;
  if(W<1.5){w.pane(m,u0,u1,y0,y1+top,0,[0,0,W,y1+top-y0]);w.block(m,u0-.04,u1+.04,y1+top,y1+top+.2,-.3,.08);return;}
  const bays=W<3?1:Math.max(1,Math.round((W-.7)/BAY)),pair=W<3?1:2,edge=W<3?(W-1.1)/2:.55,pitch=(W-edge*2+(pair>1?.75:0))/bays,win=pair>1?(pitch-.75-.45)/2:1.1-.3;
  const pier=(a:number,b:number,up=.32)=>{w.block(m,a,b,y0,y1+top+up,-.34,0,'bu');w.block(m,a+.12,b-.12,y1+top+up,y1+top+up+.22,-.3,-.05,'bu');};
  pier(u0,u0+edge,0);pier(u1-edge,u1,0);
  for(let i=0;i<bays;i++){const a=u0+edge+i*pitch,b=a+(pair>1?pitch-.75:1.1);if(i<bays-1)pier(b,b+.75);strip(w,a+.15,a+.15+win,y0,n);if(pair>1)strip(w,b-.15-win,b-.15,y0,n);
   for(const x of pair>1?[a,(a+b)/2-.075,b-.15]:[a,b-.15])w.block(steel,x,x+.15,y0,y1+.42,-.3,.05,'bu');
   // Above the last window: a stone panel with cut grooves and a fan of metal.
   w.pane(m,a,b,y1,y1+top,-.12,[0,y1-y0,b-a,y1-y0+top]);w.block(m,a,b,y1+top-.02,y1+top+.12,-.34,-.06);const c=(a+b)/2;for(const e of [-2,-1,0,1,2])w.block(steel,c+e*.17-.045,c+e*.17+.045,y1+.08,y1+.86-Math.abs(e)*.17,-.13,-.03,'bu');}};
 // A tier with stepped corners. Its roof carries lamps and a coping.
 const tier=(hx:number,hz:number,nx:number,nz:number,y0:number,n:number,m:Mason)=>{const y1=y0+n*ST;for(let k=0;k<4;k++){const t=k*Math.PI/2,o=k%2,A=o?hz:hx,D=o?hx:hz,na=o?nz:nx,nd=o?nx:nz;facade(wall(t,D),-(A-na),A-na,y0,n,m);if(na>.1){const b=wall(t,D-nd);facade(b,A-na,A,y0,n,m);facade(b,-A,-(A-na),y0,n,m);}}
  roof.quad([-hx+.3,y1+.25,hz-nz-.3],[hx-.3,y1+.25,hz-nz-.3],[hx-.3,y1+.25,-hz+nz+.3],[-hx+.3,y1+.25,-hz+nz+.3]);if(nz>.1)for(const e of [1,-1]){const z0=e>0?hz-.3:-hz+nz+.3,z1=e>0?hz-nz-.3:-hz+.3;roof.quad([-hx+nx+.3,y1+.25,z0],[hx-nx-.3,y1+.25,z0],[hx-nx-.3,y1+.25,z1],[-hx+nx+.3,y1+.25,z1]);}return y1;};
 // ---- The base: shop windows at the street, then four floors.
 const HX=14.3,HZ=10.8,P=5.1;let y=SHOP;
 const shops=(w:Wall,u0:number,u1:number)=>{const n=Math.round((u1-u0-.6)/3.9),p=(u1-u0-.7)/n;for(let i=0;i<=n;i++){const a=u0+i*p;w.block(stone,a,a+.7,.09,SHOP-.5,-.5,.06,'bu');w.block(granite,a-.05,a+.75,.09,.95,-.5,.14,'bu');if(i===n)break;const L=a+.7,R=a+p,door=(i+Math.round(u0))%3===1,mid=(L+R)/2;w.block(granite,L,R,.09,.55,-.5,-.12,'b');w.pane(shop,L,R,.55,3.9,-.36,[room*5,0,room*5+R-L,3.35]);room++;
   for(const x of [L,mid-.04,R-.08])w.block(steel,x,x+.08,.55,3.9,-.38,-.24,'bu');w.block(steel,L,R,2.95,3.05,-.38,-.2);w.block(steel,L,R,3.9,4.15,-.38,-.05);for(let e=0;e<4;e++)w.block(panel,L,R,4.18+e*.22,4.32+e*.22,-.34,-.1);w.pane(panel,L,R,4.1,SHOP-.5,-.33);w.block(warm,L+.3,R-.3,3.84,3.9,-.2,-.08,'');if(door){w.block(steel,mid-.62,mid+.62,.09,2.6,-.34,-.2,'b');w.pane(shop,mid-.54,mid+.54,.16,2.5,-.18,[room*5,0,room*5+1.08,2.3]);w.block(steel,mid-.02,mid+.02,.16,2.5,-.18,-.12);for(const e of [-.1,.1])w.block(steel,mid+e-.02,mid+e+.02,.9,1.7,-.18,-.06,'');}}
  w.block(stone,u0-.05,u1+.05,SHOP-.5,SHOP-.18,-.5,.16);w.block(stone,u0-.1,u1+.1,SHOP-.18,SHOP,-.5,.26);for(let u=u0+.2;u<u1-.2;u+=.42)w.block(stone,u,u+.2,SHOP-.42,SHOP-.24,.16,.22);};
 for(let k=0;k<4;k++){const A=k%2?HZ:HX,w=wall(k*Math.PI/2,k%2?HX:HZ);if(k){shops(w,-A,A);facade(w,-A,A,SHOP,4,stone);}else for(const e of [1,-1] as const){const a=e>0?P:-A,b=e>0?A:-P;shops(w,a,b);facade(w,a,b,SHOP,4,stone);}}
 y=SHOP+4*ST;roof.quad([-HX+.3,y+.25,HZ-.3],[HX-.3,y+.25,HZ-.3],[HX-.3,y+.25,-HZ+.3],[-HX+.3,y+.25,-HZ+.3]);
 // ---- The way in: two tall pylons, four slim pillars, a window as high as three floors, and doors under a steel canopy.
 {const w=wall(0,HZ),H=y+1.4;for(const e of [1,-1]){const b=(m:Mason,a:number,c:number,y0:number,y1:number,o0:number,o1:number)=>e>0?w.block(m,a,c,y0,y1,o0,o1):w.block(m,-c,-a,y0,y1,o0,o1);
   b(stone,3.5,P,.09,H+.9,-.5,.75);b(granite,3.44,P+.06,.09,1.3,-.5,.85);b(stone,3.62,P-.12,H+.9,H+1.7,-.5,.6);b(stone,3.8,P-.32,H+1.7,H+2.3,-.5,.42);for(let i=0;i<4;i++)b(stone,3.72+i*.32,3.86+i*.32,2,H-.2,.75,.86);for(let i=0;i<5;i++)b(steel,3.66+i*.26,3.78+i*.26,H+.1,H+1.25-Math.abs(i-2)*.2,.72,.9);
   // A tall lamp of glass rods on each pylon.
   b(steel,4,4.6,3.1,3.3,.85,1.2);b(warm,4.08,4.52,3.3,4.9,.9,1.16);for(let i=0;i<3;i++)b(steel,4.06+i*.2,4.11+i*.2,3.3,5.3+(i===1?.35:0),1.14,1.2);b(steel,4.02,4.58,4.9,5.02,.85,1.22);}
  for(let i=0;i<4;i++){const x=-3.5+i*(7/3);if(i===1||i===2){w.block(stone,x-.28,x+.28,.09,H-1.5,-.5,.32);w.block(granite,x-.32,x+.32,.09,1.3,-.5,.4);w.block(stone,x-.2,x+.2,H-1.5,H+.4,-.3,.24);for(const e of [-.12,.12])w.block(stone,x+e-.04,x+e+.04,1.6,H-1.7,.32,.38);}if(i===3)break;const L=x+(i?.28:0),R=x+7/3-(i<2?.28:0);
   w.pane(shop,L,R,4.5,H-1.9,-.4,[room*5,0,room*5+R-L,H-6.4]);room++;for(let e=0;e<=4;e++){const u=L+(R-L-.07)*e/4;w.block(steel,u,u+.07,4.5,H-1.9,-.4,e%2?-.3:-.2,'bu');}for(let v=5.6;v<H-2;v+=1.12)w.block(steel,L,R,v,v+.06,-.4,-.28,'blr');for(let v=7.3;v<H-3;v+=3.36){w.block(panel,L,R,v,v+.7,-.4,-.24);for(let e=0;e<5;e++)w.block(steel,L+.2+e*(R-L-.5)/4,L+.3+e*(R-L-.5)/4,v+.1,v+.6,-.24,-.18);}
   // Doors: a round one in the middle, pairs beside it.
   w.pane(shop,L,R,.12,4.2,-.75,[room*5,0,room*5+R-L,4]);room++;w.block(steel,L,R,2.75,2.95,-.75,-.5);for(const u of [L,R-.09])w.block(steel,u,u+.09,.12,4.2,-.75,-.5);if(i!==1){const c=(L+R)/2;for(const e of [-1,1]){w.block(steel,c+e*.5-.5,c+e*.5-.42,.12,2.75,-.75,-.6);w.block(steel,c+e*.5+.42,c+e*.5+.5,.12,2.75,-.75,-.6);w.block(steel,c+e*.5-.42,c+e*.5+.42,.12,.4,-.75,-.62);w.block(steel,c+e*.14-.02,c+e*.14+.02,.95,1.9,-.6,-.54);}}else{const c=(L+R)/2,q=w.at(c,0,-.4);for(let e=0;e<3;e++){const t=.5+e*Math.PI/3;shop.box(q[0],1.4,q[2],1.5,2.4,.03,t);steel.box(q[0],2.62,q[2],1.56,.08,.06,t);steel.box(q[0],.3,q[2],1.56,.3,.05,t);}steel.rod([q[0],.1,q[2]],[q[0],2.8,q[2]],.05,8);steel.rod([q[0],2.7,q[2]],[q[0],2.95,q[2]],.85,24);}
   // The frieze above the window, with stepped rays.
   w.pane(stone,L-.3,R+.3,H-1.9,H+.4,-.1);w.block(stone,L-.3,R+.3,H-1.9,H-1.72,-.4,.05);const c=(L+R)/2;for(let e=-3;e<=3;e++)w.block(steel,c+e*.24-.07,c+e*.24+.07,H-1.55,H-.1-Math.abs(e)*.24,-.1,.02);}
  w.block(stone,-3.6,3.6,H+.4,H+.65,-.5,.3);
  // The canopy has three rounded steel bands and a lit ceiling.
  for(let i=0;i<3;i++)w.block(steel,-3.75+i*.04,3.75-i*.04,3.2+i*.24,3.38+i*.24,-.5,2.5-i*.12,'b');w.block(panel,-3.6,3.6,3.24,3.85,-.5,2.3,'b');for(let i=0;i<9;i++){const p=w.at(-3.2+i*.8,3.17,1.2);warm.box(p[0],p[1],p[2],.36,.05,1.9);}for(const x of [-3.3,3.3])steel.rod(w.at(x,3.8,2.1),w.at(x,6.4,.2),.035,6);
  // Flag poles, bare today.
  for(const x of [-4.3,4.3]){steel.rod(w.at(x,7.4,.7),w.at(x,11.2,3.1),.06,8,.03);steel.rod(w.at(x,11.2,3.1),w.at(x,11.36,3.2),.1,8);}for(let i=0;i<2;i++)granite.box(0,.13+i*.07,HZ+1.3-i*.35,7-i*.3,.09+i*.05,2.6-i*.7);}
 // ---- Setbacks and the long shaft.
 y=tier(12.1,9.1,1.9,1.7,y,3,stone);y=tier(10.8,8.1,1.9,1.7,y,3,stone);const SHAFT=y;y=tier(9.2,6.9,2,1.8,y,15,stone);y=tier(7.7,5.7,1.8,1.6,y,2,lit);y=tier(6.3,4.7,1.3,1.2,y,1,lit);
 // Machines and tanks on the lower roofs.
 for(const [x,z,w,h,d,Y] of [[-13.1,-4,1.2,1.5,3,SHOP+4*ST],[13.1,2,1.2,1.2,2.2,SHOP+4*ST],[-6,-10,3,1.3,1,SHOP+4*ST],[5,-9.9,2,1.7,1,SHOP+4*ST]] as const){panel.box(x,Y+.25+h/2,z,w,h,d);for(let i=0;i<5;i++)steel.box(x,Y+.4+i*h/6,z,w+.06,.05,d+.06);}
 for(const Y of [SHAFT+.5,y+.5])for(const e of [1,-1])for(let i=-2;i<=2;i++){steel.box(i*(Y>50?1.6:3),Y,e*(Y>50?4.9:7.3),.3,.3,.2);glow.box(i*(Y>50?1.6:3),Y+.17,e*(Y>50?4.9:7.3),.24,.04,.16);}
 // ---- The lookout: a deck with a tall curved fence round a glass room.
 {const Y=y+.25;for(let k=0;k<4;k++){const o=k%2,A=o?4.5:6.1,w=wall(k*Math.PI/2,o?6.1:4.5);w.block(steel,-A,A,Y+1.55,Y+1.62,-.05,.03,'');for(let u=-A;u<=A+.01;u+=A*2/Math.round(A*4)){const a=w.at(u,Y,0),b=w.at(u,Y+1.9,0),c=w.at(u,Y+2.35,-.4);steel.rod(a,b,.022,4);steel.rod(b,c,.022,4);}for(const v of [.5,1,1.9])w.block(steel,-A,A,Y+v,Y+v+.035,-.03,.01,'');
   const a=o?3.1:4.3,q=wall(k*Math.PI/2,o?4.3:3.1),n=Math.round(a*2/1.2);for(let i=0;i<n;i++){const u=-a+i*a*2/n,b=u+a*2/n;q.pane(shop,u,b,Y+.4,Y+2.6,-.1,[room*5+i*1.2,0,room*5+i*1.2+1.2,2.2]);q.block(steel,u-.05,u+.05,Y,Y+2.7,-.12,.05);}room+=2;q.block(lit,-a-.05,a+.05,Y,Y+.4,-.2,.08);q.block(lit,-a-.12,a+.12,Y+2.6,Y+3.3,-.3,.18);q.block(lit,-a+.3,a-.3,Y+3.3,Y+3.9,-.6,-.2);}
  roof.box(0,Y+3.25,0,8.4,.1,6);y=Y+3.3;}
 // ---- The mast: a round tower of glass and metal with four winged corners, stepped like a rocket.
 {for(const [r,h] of [[3.1,1.1],[2.7,1]] as const){lit.box(0,y+h/2,0,r*2,h,r*1.7);steel.box(0,y+h,0,r*2+.12,.1,r*1.7+.12);y+=h;}
  const M=y,H=9.2,R=1.55;for(let i=0;i<32;i++){const t=i/32*Math.PI*2,u=(i+1)/32*Math.PI*2,a:V3=[Math.sin(t)*R,M,Math.cos(t)*R],b:V3=[Math.sin(u)*R,M,Math.cos(u)*R];glow.quad(a,b,[b[0],M+H,b[2]],[a[0],M+H,a[2]]);steel.rod([a[0]*1.03,M,a[2]*1.03],[a[0]*1.03,M+H,a[2]*1.03],i%2?.05:.085,6);}
  for(let i=0;i<12;i++){const v=M+i*H/12;steel.rod([0,v,0],[0,v+.16,0],R+.05,32);}
  for(let k=0;k<4;k++){const t=k*Math.PI/2+Math.PI/4,s=Math.sin(t),c=Math.cos(t);for(const [r0,h,w] of [[2.55,3.2,.5],[2.25,5.6,.62],[1.95,8.2,.74]] as const){const q=(R+r0)/2-.25;lit.box(s*q,M+h/2,c*q,w,h,r0-R+.5,t);for(const e of [-1,1])steel.box(s*r0+c*e*w*.36,M+h/2+.1,c*r0-s*e*w*.36,.08,h+.2,.08,t);steel.box(s*(r0-.12),M+h+.12,c*(r0-.12),w*.6,.26,.4,t);}}
  y=M+H;const ring=(r:number,r2:number,h:number,m:Mason=steel)=>{m.rod([0,y,0],[0,y+h,0],r,40,r2);y+=h;},cap=(r:number,Y=y)=>{for(let i=0;i<24;i++){const a=i/24*Math.PI*2,b=(i+1)/24*Math.PI*2;steel.quad([0,Y,0],[Math.sin(a)*r,Y,Math.cos(a)*r],[Math.sin(b)*r,Y,Math.cos(b)*r],[0,Y,0]);}};
  ring(1.6,2.1,.35);ring(2.1,2.1,.22);cap(2.1);for(let i=0;i<24;i++){const a=i/24*Math.PI*2,b=(i+1)/24*Math.PI*2;steel.rod([Math.sin(a)*2,y,Math.cos(a)*2],[Math.sin(a)*2,y+.8,Math.cos(a)*2],.02,4);steel.rod([Math.sin(a)*2,y+.8,Math.cos(a)*2],[Math.sin(b)*2,y+.8,Math.cos(b)*2],.028,4);}
  const L=y;ring(1.5,1.5,1.5,glow);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;steel.rod([Math.sin(a)*1.54,L,Math.cos(a)*1.54],[Math.sin(a)*1.54,L+1.5,Math.cos(a)*1.54],.05,5);}ring(1.72,1.72,.2);cap(1.72);ring(1.6,1.42,.4);ring(1.42,1.05,.5);ring(1.05,.62,.5);ring(.7,.7,.12);cap(.7);
  // The antenna: thinner in steps, with collars, cross arms and small dishes.
  let r=.42;for(const [h,n] of [[3,5],[2.7,5],[2.4,4],[2,3]] as const){const Y=y;ring(r,r*.8,h);for(let i=0;i<n;i++){const v=Y+(i+.5)*h/n;steel.rod([0,v,0],[0,v+.1,0],r*1.35,12);for(let k=0;k<4;k++){const t=k*Math.PI/2+i*.4,s=Math.sin(t),c=Math.cos(t);steel.rod([s*r*.6,v+.2,c*r*.6],[s*r*2.4,v+.2,c*r*2.4],.03,5);steel.rod([s*r*2.4,v-.12,c*r*2.4],[s*r*2.4,v+.5,c*r*2.4],.028,5);}}r*=.62;}ring(.05,.015,1.8);}
 const lamp=new T.Mesh(new T.SphereGeometry(.16,10,8),new T.MeshStandardMaterial({color:'#5c1414',emissive:'#ff2a1c',emissiveIntensity:1}));lamp.position.y=y;g.add(lamp);
 // ---- The pavement: pale slabs, a granite kerb, trees in tubs, lamps, benches and posts.
 const pave=new Mason();pave.sheet(1,64,(i,j)=>{const a=j/64*Math.PI*2,r=i?19.7:0;return [Math.sin(a)*r,.1,Math.cos(a)*r];},(i,j)=>{const a=j/64*Math.PI*2,r=i?19.7:0;return [Math.sin(a)*r,Math.cos(a)*r];});
 for(let i=0;i<64;i++){const a=(i+.5)/64*Math.PI*2;granite.box(Math.sin(a)*19.75,.1,Math.cos(a)*19.75,1.96,.12,.3,a);}
 for(const e of [1,-1])for(const [x,z] of [[6.4,15.4],[10,14.2]] as const){granite.box(e*x,.4,z,1.9,.62,1.1);steel.box(e*x,.74,z,2,.07,1.2);for(let i=0;i<4;i++)green.push(new T.Matrix4().compose(new T.Vector3(e*x-.6+i*.4,.7,z+(i%2)*.2-.1),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),i*2+x),new T.Vector3(.5,.62+(i%2)*.12,.5)));}
 for(const e of [1,-1])for(const [x,z] of [[5.9,17],[12.4,13]] as const){const X=e*x;steel.rod([X,.1,z],[X,.7,z],.17,10,.11);steel.rod([X,.7,z],[X,4.2,z],.075,10,.055);steel.rod([X-.55,4.05,z],[X+.55,4.05,z],.04,6);for(const k of [-.55,.55]){steel.rod([X+k,3.95,z],[X+k,4.12,z],.13,10);warm.rod([X+k,4.12,z],[X+k,4.5,z],.15,12,.2);steel.rod([X+k,4.5,z],[X+k,4.62,z],.24,12,.06);}}
 for(const e of [1,-1]){const X=e*8.2;for(let i=0;i<5;i++)frame.box(X,.55,14.9+i*.1,1.7,.04,.08);for(let i=0;i<3;i++)frame.box(X,.72+i*.12,14.86-i*.02,1.7,.09,.03);for(const k of [-.75,.75]){steel.box(X+k,.32,15.1,.06,.46,.44);steel.box(X+k,.8,14.83,.06,.5,.05);}}
 for(let i=-3;i<=3;i++)if(i){steel.rod([i*1.15,.1,18.3],[i*1.15,.95,18.3],.09,10);steel.rod([i*1.15,.95,18.3],[i*1.15,1.03,18.3],.12,10,.05);}
const mast=shining('#ffe9c4',2.4,0);mast.color.set('#6f828d');mast.metalness=.7;mast.roughness=.15;
 const lime={color:'#b1ada5',wide:1.15,high:.68,rough:.82,metal:0,joint:.009},metal=polish(new T.MeshStandardMaterial({color:'#b9c0c4',roughness:.26,metalness:.85}));
 g.add(stone.mesh(aged(plates(lime))),lit.mesh(washed(aged(plates({...lime,color:'#b6b2aa'})),'#ffd9a0',1.5)),steel.mesh(metal),panel.mesh(new T.MeshStandardMaterial({color:'#4d5154',roughness:.42,metalness:.6})),frame.mesh(new T.MeshStandardMaterial({color:'#63352c',roughness:.6}),false),glass.mesh(rooms({wide:BAY,high:ST,office:true,awake:.5,tint:'#8fa2ac'}),false),shop.mesh(rooms({wide:5,high:4.4,deep:8,office:true,awake:.95,tint:'#9aabb2'}),false),granite.mesh(polish(plates({color:'#34302f',wide:1.4,high:.9,rough:.24,metal:.1}))),roof.mesh(laid('asphalt',3,'#b5b0a6',.95),false),glow.mesh(mast,false),warm.mesh(shining('#ffd38f',4.5,.3),false),pave.mesh(laid('paving',2.4,'#d5d1c9',.86),false));
 {const b=bush(),o=new T.InstancedMesh(b.leaves[1],foliage('bush'),green.length);green.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();g.add(o);}
 return {group:g,tick:t=>{lamp.material.emissiveIntensity=.4+(1-DAY.value)*5*(.5+.5*Math.sin(t*1.6));}};}
