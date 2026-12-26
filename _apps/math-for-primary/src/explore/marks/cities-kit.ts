import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {DAY} from '../alive';
import {Mason,type V3} from '../mason';
import {side,type Side} from './homesc-parts';
import {turned} from './turned';

/** Shared by the town places of London, Paris, New York and the Singapore neighbourhood: painted boards, nets, sash windows, shop fronts. */
/** A picture drawn on a canvas, `w` by `h` pixels. */
export const paint=(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void,srgb=true)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d')!);const t=new T.CanvasTexture(cv);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;};
/** Lettering on a board: background, ink, the words, and how tall they stand (0 to 1 of the board). */
export const lettered=(w:number,h:number,bg:string,ink:string,words:string,size=.62,font='600 {}px Georgia, "Times New Roman", serif',edge='')=>paint(w,h,c=>{c.fillStyle=bg;c.fillRect(0,0,w,h);if(edge){c.strokeStyle=edge;c.lineWidth=h*.06;c.strokeRect(h*.08,h*.08,w-h*.16,h-h*.16);}c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';let s=h*size;c.font=font.replace('{}',String(s));while(c.measureText(words).width>w*.9&&s>4){s*=.94;c.font=font.replace('{}',String(s));}c.fillText(words,w/2,h/2+s*.04);});
/** A board that shows a picture and glows a little at night, as if lit from above. */
export const board=(map:T.Texture,night=.6,rough=.55)=>{const m=new T.MeshStandardMaterial({map,roughness:rough,emissive:'#ffffff',emissiveMap:map,emissiveIntensity:1});m.onBeforeCompile=s=>{s.uniforms.uDay=DAY;s.fragmentShader='uniform float uDay;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance*=${Math.min(.55,night*.42).toFixed(2)}*(1.-uDay);`);};m.customProgramCacheKey=()=>'board'+night;return m;};
/** Netting of knotted cord: `cell` is the size of one mesh in metres (uv in metres). */
export const netting=(cell=.12,color='#f4f4f0')=>{const t=paint(64,64,c=>{c.clearRect(0,0,64,64);c.strokeStyle=color;c.lineWidth=5;c.beginPath();c.moveTo(0,2);c.lineTo(64,2);c.moveTo(2,0);c.lineTo(2,64);c.stroke();});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/cell,1/cell);return new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.9});};
/** Many shapes of one material as one geometry. */
export const merged=(l:T.BufferGeometry[])=>mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g))!;
/** A box shape for merging, its middle at (x,y,z), tilted about x. */
export const brick=(w:number,h:number,d:number,x=0,y=0,z=0,tilt=0)=>new T.BoxGeometry(w,h,d).rotateX(tilt).translate(x,y,z);
/**
 * A sash window of London: two painted frames that slide past each other, thin glazing bars, a stone sill below and a flat arch of
 * rubbed bricks above. `f` is the wall, the opening runs u0..u1, y0..y1. The glass goes to `glass`, wood to `paint`, stone to `stone`.
 */
export function sash(f:Side,m:{glass:Mason;paint:Mason;stone:Mason},u0:number,u1:number,y0:number,y1:number,o:{panes?:[number,number];deep?:number;arch?:Mason}={}){const d=o.deep??.22,[nx,ny]=o.panes??[2,3],w=u1-u0,mid=y0+(y1-y0)*.52;
 f.pane(m.glass,u0,u1,y0,y1,-d+.06,[u0,y0,u1,y1]);
 // The box frame, the meeting rails, the two sashes with their bars.
 f.block(m.paint,u0,u0+.07,y0,y1,-d+.02,-d+.12);f.block(m.paint,u1-.07,u1,y0,y1,-d+.02,-d+.12);f.block(m.paint,u0,u1,y1-.07,y1,-d+.02,-d+.12);f.block(m.paint,u0,u1,y0,y0+.09,-d+.02,-d+.14);
 for(const [a,b,o1] of [[y0+.09,mid+.03,-d+.15],[mid-.03,y1-.07,-d+.1]] as const){f.block(m.paint,u0+.07,u1-.07,a,a+.05,o1-.05,o1);f.block(m.paint,u0+.07,u1-.07,b-.05,b,o1-.05,o1);f.block(m.paint,u0+.07,u0+.12,a,b,o1-.05,o1);f.block(m.paint,u1-.12,u1-.07,a,b,o1-.05,o1);
  for(let i=1;i<nx;i++){const u=u0+.07+(w-.14)*i/nx;f.block(m.paint,u-.013,u+.013,a+.05,b-.05,o1-.04,o1-.01);}for(let j=1;j<ny;j++){const y=a+(b-a)*j/ny;f.block(m.paint,u0+.12,u1-.12,y-.013,y+.013,o1-.04,o1-.01);}}
 f.block(m.stone,u0-.1,u1+.1,y0-.11,y0,-.03,.07);f.block(m.stone,u0-.06,u1+.06,y0-.03,y0,-d+.02,0);
 if(o.arch)f.block(o.arch,u0-.12,u1+.12,y1,y1+.26,-.01,.015);}
/** A striped canvas awning that slopes out from a wall, with a scalloped valance; `cloth` takes the canvas, `iron` the arms. */
export function awning(f:Side,cloth:Mason,iron:Mason,u0:number,u1:number,y:number,out=1.4,drop=.55){const n=Math.max(2,Math.round((u1-u0)/.3));for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n;cloth.quad(f.at(a,y-drop,out),f.at(b,y-drop,out),f.at(b,y,0),f.at(a,y,0),[i,0,i+1,1]);cloth.quad(f.at(b,y-drop,out),f.at(a,y-drop,out),f.at(a,y,0),f.at(b,y,0),[i+1,0,i,1]);
cloth.quad(f.at(a,y-drop-.24,out),f.at(b,y-drop-.24,out),f.at(b,y-drop,out),f.at(a,y-drop,out),[i,0,i+1,.25]);cloth.quad(f.at(b,y-drop-.24,out),f.at(a,y-drop-.24,out),f.at(a,y-drop,out),f.at(b,y-drop,out),[i+1,0,i,.25]);}
 for(const u of [u0+.05,u1-.05]){iron.rod(f.at(u,y-drop-1,0),f.at(u,y-drop,out),.018,5);}iron.rod(f.at(u0,y-drop,out),f.at(u1,y-drop,out),.02,6);}
/** A straight bar of square section from a to b: `w` across, `h` up. All six faces look outward. */
export function bar(m:Mason,a:V3,b:V3,w:number,h:number){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),s=new T.Vector3().crossVectors(d,Math.abs(d.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),u=new T.Vector3().crossVectors(s,d),P=(q:V3,i:number,j:number):V3=>[q[0]+s.x*i*w/2+u.x*j*h/2,q[1]+s.y*i*w/2+u.y*j*h/2,q[2]+s.z*i*w/2+u.z*j*h/2];
 m.quad(P(a,1,-1),P(b,1,-1),P(b,1,1),P(a,1,1));m.quad(P(b,-1,-1),P(a,-1,-1),P(a,-1,1),P(b,-1,1));m.quad(P(a,1,1),P(b,1,1),P(b,-1,1),P(a,-1,1));m.quad(P(a,-1,-1),P(b,-1,-1),P(b,1,-1),P(a,1,-1));m.quad(P(a,-1,-1),P(a,1,-1),P(a,1,1),P(a,-1,1));m.quad(P(b,1,-1),P(b,-1,-1),P(b,-1,1),P(b,1,1));return m;}
/** Paint each corner of a shape in one colour, for shapes that are merged and copied. Pure white parts take the copy's own colour (see `dyed`). */
export const tint=(g:T.BufferGeometry,c:string)=>{const q=g.index?g.toNonIndexed():g,k=new T.Color(c),n=q.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);q.setAttribute('color',new T.BufferAttribute(a,3));return q;};
const ring=(n:number,r:number,_y:number,f:(i:number,x:number,z:number)=>T.BufferGeometry)=>Array.from({length:n},(_,i)=>f(i,Math.sin(i/n*Math.PI*2)*r,Math.cos(i/n*Math.PI*2)*r));
/** Cakes and pastries, each one shape with its own colours, foot at y=0, measures in metres. The white part of each takes the copy's colour. */
export const sweets={
 /** A round cake: sponge, a coat of icing, raspberries round the top. */
 cake:()=>merged([tint(new T.CylinderGeometry(.12,.12,.1,24).translate(0,.05,0),'#e8c48a'),tint(new T.CylinderGeometry(.125,.125,.045,24).translate(0,.115,0),'#ffffff'),tint(new T.CylinderGeometry(.1,.1,.012,24).translate(0,.142,0),'#f6efe2'),...ring(8,.095,.15,(_,x,z)=>tint(new T.SphereGeometry(.016,6,4).translate(x,.155,z),'#a5102c')),tint(new T.BoxGeometry(.05,.035,.004).rotateX(-.4).translate(0,.165,0),'#3b2316')]),
 /** A fruit tart: a crust of pastry, cream, and a ring of berries in the copy's colour. */
 tart:()=>merged([tint(new T.CylinderGeometry(.1,.09,.035,24).translate(0,.0175,0),'#d39a52'),tint(new T.CylinderGeometry(.088,.088,.006,24).translate(0,.036,0),'#f2dfa8'),...ring(9,.068,.04,(_,x,z)=>tint(new T.SphereGeometry(.015,6,4).scale(1,.8,1).translate(x,.045,z),'#ffffff')),...ring(4,.03,.04,(_,x,z)=>tint(new T.SphereGeometry(.014,6,4).scale(1,.8,1).translate(x,.045,z),'#ffffff')),tint(new T.SphereGeometry(.014,6,4).translate(0,.046,0),'#3f7f2f')]),
 /** An éclair, its glaze in the copy's colour. */
 eclair:()=>merged([tint(new T.CapsuleGeometry(.021,.1,4,10).rotateZ(Math.PI/2).scale(1,.8,1).translate(0,.018,0),'#c98d4f'),tint(new T.CapsuleGeometry(.019,.1,4,10).rotateZ(Math.PI/2).scale(1,.35,1.05).translate(0,.031,0),'#ffffff')]),
 /** A macaron: two shells in the copy's colour, cream between. */
 macaron:()=>merged([tint(new T.SphereGeometry(.022,7,3,0,Math.PI*2,Math.PI/2,Math.PI/2).scale(1,.45,1).translate(0,.014,0),'#ffffff'),tint(new T.CylinderGeometry(.02,.02,.008,7,1,true).translate(0,.018,0),'#f6ecd9'),tint(new T.SphereGeometry(.022,7,3,0,Math.PI*2,0,Math.PI/2).scale(1,.5,1).translate(0,.022,0),'#ffffff')]),
 /** A croissant, golden and curled. */
 croissant:()=>{const parts:T.BufferGeometry[]=[];for(let i=0;i<7;i++){const a=-1.05+i*.35,r=.026*(1-Math.abs(i-3)/5.5);parts.push(tint(new T.SphereGeometry(r,8,5).scale(1.25,.85,1).rotateY(-a).translate(Math.sin(a)*.055,r*.8,Math.cos(a)*.055-.04),i%2?'#c9843a':'#b8722c'));}return merged(parts);},
 /** A tall cake of three tiers in the copy's colour, with roses. */
 tiers:()=>merged([...[[.2,.13],[.15,.12],[.1,.11]].map(([r,h],i)=>tint(new T.CylinderGeometry(r,r,h,32).translate(0,[.065,.19,.305][i],0),'#ffffff')),...[.2,.15,.1].flatMap((r,i)=>ring(Math.round(r*60),r,0,(_,x,z)=>tint(new T.SphereGeometry(.014,6,4).translate(x,[.13,.25,.36][i],z),'#fbf7f0'))),...ring(5,.05,0,(_,x,z)=>tint(new T.SphereGeometry(.03,9,7).translate(x,.39,z),'#e58aa6')),tint(new T.SphereGeometry(.035,9,7).translate(0,.405,0),'#d76488')]),
 /** A long loaf of bread with cuts along its top. */
 baguette:()=>{const parts:T.BufferGeometry[]=[tint(new T.CapsuleGeometry(.03,.56,3,8).rotateZ(Math.PI/2).scale(1,.85,1).translate(0,.026,0),'#c98a45')];for(let i=0;i<4;i++)parts.push(tint(new T.CapsuleGeometry(.012,.08,2,4).rotateZ(Math.PI/2-.35).scale(1,.4,1).translate(-.18+i*.12,.05,.006),'#e8c78e'));return merged(parts);},
 /** A round country loaf with a floured top. */
 boule:()=>merged([tint(new T.SphereGeometry(.11,12,7).scale(1,.62,1).translate(0,.06,0),'#b8773a'),tint(new T.SphereGeometry(.09,10,3,0,Math.PI*2,0,.9).scale(1,.62,1).translate(0,.068,0),'#e7d6b8')]),
};
/** A tall French window of two casements under a fixed light, set back `deep` in its opening; `bar` is the wrought iron guard in front. */
export function french(f:Side,m:{glass:Mason;paint:Mason;stone:Mason},u0:number,u1:number,y0:number,y1:number,o:{deep?:number;rows?:number;bar?:Mason;head?:boolean}={}){const d=o.deep??.25,t=y1-.55,c=(u0+u1)/2,n=o.rows??3;f.pane(m.glass,u0,u1,y0,y1,-d+.06,[u0,y0,u1,y1]);
 f.block(m.paint,u0,u0+.07,y0,y1,-d+.02,-d+.13);f.block(m.paint,u1-.07,u1,y0,y1,-d+.02,-d+.13);f.block(m.paint,u0,u1,y1-.07,y1,-d+.02,-d+.13);f.block(m.paint,u0,u1,t-.04,t+.05,-d+.02,-d+.14);f.block(m.paint,u0,u1,y0,y0+.12,-d+.02,-d+.15);f.block(m.paint,c-.045,c+.045,y0,t,-d+.02,-d+.15);
 for(const [a,b] of [[u0+.07,c-.045],[c+.045,u1-.07]])for(let j=1;j<n;j++){const y=y0+.12+(t-.04-y0-.12)*j/n;f.block(m.paint,a,b,y-.014,y+.014,-d+.08,-d+.12);}f.block(m.paint,c-.014,c+.014,t+.05,y1-.07,-d+.08,-d+.12);
 f.block(m.stone,u0-.18,u1+.18,y0-.12,y0,-.02,.12);for(const u of [u0-.16,u1])f.block(m.stone,u,u+.16,y0,y1,0,.05);f.block(m.stone,u0-.16,u1+.16,y1,y1+.16,0,.05);
 if(o.head){f.block(m.stone,u0-.32,u1+.32,y1+.26,y1+.4,0,.26);for(const u of [u0-.26,u1+.14])f.block(m.stone,u,u+.12,y1+.02,y1+.26,0,.2);}
 if(o.bar)rail(o.bar,f,u0-.05,u1+.05,y0,.14,.95);}
/** A wrought-iron railing along a wall from u0 to u1, standing `o` out: rails, bars, and a band of crossed bars below the top. */
export function rail(m:Mason,f:Side,u0:number,u1:number,y:number,o:number,h=1){const n=Math.max(2,Math.round((u1-u0)/.11));for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;m.rod(f.at(u,y,o),f.at(u,y+h-.18,o),i%n?.008:.016,4);}
 for(const k of [.06,h-.18,h-.02])m.rod(f.at(u0,y+k,o),f.at(u1,y+k,o),k>h-.1?.022:.012,4);for(let i=0;i<n;i+=2){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*Math.min(n,i+2)/n;m.rod(f.at(a,y+h-.18,o),f.at(b,y+h-.02,o),.007,3);m.rod(f.at(b,y+h-.18,o),f.at(a,y+h-.02,o),.007,3);}}
/** A quad that is turned, if need be, so that it looks along `n`. */
export const facing=(m:Mason,a:V3,b:V3,c:V3,d:V3,n:V3,uv?:[number,number,number,number])=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];return (u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2]>=0?m.quad(a,b,c,d,uv):m.quad(b,a,d,c,uv&&[uv[2],uv[1],uv[0],uv[3]]);};
/** Square tiles of two colours, `n` to a side of the picture. */
export const checker=(a:string,b:string,n=8)=>{const t=paint(256,256,c=>{for(let i=0;i<n;i++)for(let j=0;j<n;j++){c.fillStyle=(i+j)%2?a:b;c.fillRect(i*256/n,j*256/n,256/n,256/n);}c.strokeStyle='rgba(120,120,120,.5)';c.lineWidth=1.5;for(let i=0;i<=n;i++){c.beginPath();c.moveTo(i*256/n,0);c.lineTo(i*256/n,256);c.moveTo(0,i*256/n);c.lineTo(256,i*256/n);c.stroke();}});t.wrapS=t.wrapT=T.RepeatWrapping;return t;};
/** What a Paris house is built of: one mason for each material. */
export interface Stone {stone:Mason;plaster:Mason;zinc:Mason;paint:Mason;glass:Mason;iron:Mason;pots:Mason}
/**
 * A house of Paris above a shop: cut stone on four or five floors, tall French windows with iron guards, a balcony along the second
 * floor and one along the top, a cornice, a zinc mansard with dormers and chimney pots. `X` half its width, front at ZF, back at ZB;
 * the shop opening (u0,u1, up to `high`) is left for the caller to fill. Gives back the height of the eaves.
 */
export function haussmann(k:Stone,o:{X:number;ZF:number;ZB:number;bays:number[];shop:[number,number,number];floors?:number[];w?:number}){const {X,ZF,ZB}=o,L=o.floors??[4.2,7.4,10.4,13.2],w=o.w??1.25,top=L[L.length-1],E=top+.5,F=side(0,ZF,0),hs:[number,number,number,number][]=[[o.shop[0],o.shop[1],.09,o.shop[2]]];
 for(let i=0;i<L.length-1;i++)for(const u of o.bays)hs.push([u-w/2,u+w/2,L[i]+(i===1?.38:.4),L[i+1]-(i===1?.45:.4-.05*i)]);
 F.holes(k.stone,-X,X,.09,top,hs,.3);for(const h of hs.slice(1)){const i=L.findIndex(l=>l>h[2])-1;french(F,k,h[0],h[1],h[2],h[3],{deep:.3,bar:i===1?undefined:k.iron,head:i===1,rows:i===0?4:3});}
 // Bands, the balcony of the second floor on its consoles, the cornice with its brackets, and the top balcony.
 F.block(k.stone,-X,X,L[0]-.05,L[0]+.2,0,.12);F.block(k.stone,-X,X,L[0]+.2,L[0]+.26,0,.06);for(let i=2;i<L.length-1;i++)F.block(k.stone,-X,X,L[i]-.08,L[i]+.08,0,.08);
 F.block(k.stone,-X+.05,X-.05,L[1]-.05,L[1]+.13,0,.72);for(const u of o.bays)for(const e of [-.5,.5])F.block(k.stone,u+e*w-.1,u+e*w+.1,L[1]-.5,L[1]-.05,0,.55);rail(k.iron,F,-X+.12,X-.12,L[1]+.13,.66,1);for(const e of [-1,1])rail(k.iron,side(e*(X-.12),ZF+.33,e*Math.PI/2),-.3,.3,L[1]+.13,0,1);
 F.block(k.stone,-X-.04,X+.04,top,top+.18,0,.3);F.block(k.stone,-X-.06,X+.06,top+.18,top+.38,0,.55);F.block(k.stone,-X-.08,X+.08,top+.38,E,0,.68);for(let u=-X+.3;u<X;u+=.6)F.block(k.stone,u-.08,u+.08,top-.06,top+.18,0,.42);rail(k.iron,F,-X+.1,X-.1,E,.6,.9);
 // The mansard: zinc in front and behind, a flat top, dormers over the bays; party walls of plaster that rise to the chimneys.
 const Z=[ZF-.45,ZF-1.5,ZF-3.2,ZB+3.2,ZB+1.5,ZB+.45],Y=[E,E+2.9,E+3.7,E+3.7,E+2.9,E],W=X-.02;for(let i=0;i<5;i++){const n:V3=[0,1,i<2?1:i>2?-1:0];facing(k.zinc,[-W,Y[i],Z[i]],[W,Y[i],Z[i]],[W,Y[i+1],Z[i+1]],[-W,Y[i+1],Z[i+1]],n,[-W,0,W,Math.hypot(Y[i+1]-Y[i],Z[i+1]-Z[i])]);}
 facing(k.zinc,[-W,E,ZF-.45],[W,E,ZF-.45],[W,E,ZF-.05],[-W,E,ZF-.05],[0,1,0]);facing(k.zinc,[-W,E,ZB+.45],[W,E,ZB+.45],[W,E,ZB+.05],[-W,E,ZB+.05],[0,1,0]);
 for(const u of o.bays){const f=side(u,Z[0]+.05,0),zs=(y:number)=>-(y-E)/(Y[1]-E)*(Z[0]-Z[1])-.05,y0=E+.15,y1=E+2.05;f.holes(k.stone,-.62,.62,y0,y1,[[-.42,.42,y0+.25,y1-.12]],.12);french(f,k,-.42,.42,y0+.25,y1-.12,{deep:.12,rows:2});for(const s of [-1,1])facing(k.zinc,f.at(s*.62,y0,0),f.at(s*.62,y0,zs(y0)),f.at(s*.62,y1+.5,zs(y1+.5)),f.at(s*.62,y1+.5,0),[s,0,0]);
  for(const s of [-1,1])facing(k.zinc,f.at(0,y1+.55,.1),f.at(s*.72,y1,.1),f.at(s*.72,y1,zs(y1)-.1),f.at(0,y1+.55,zs(y1+.55)-.1),[0,1,.2]);facing(k.stone,f.at(-.7,y1,.1),f.at(.7,y1,.1),f.at(0,y1+.5,.1),f.at(0,y1+.5,.1),[0,0,1]);f.block(k.stone,-.72,.72,y1-.06,y1,-.05,.14);}
 for(const e of [-1,1]){const n:V3=[e,0,0],x=e*X;facing(k.plaster,[x,.09,ZF],[x,.09,ZB],[x,E,ZB],[x,E,ZF],n,[ZB,.09,ZF,E]);for(let i=0;i<5;i++)facing(k.plaster,[x,E,Z[i]],[x,E,Z[i+1]],[x,Y[i+1]+.12,Z[i+1]],[x,Y[i]+.12,Z[i]],n,[Z[i],E,Z[i+1],Y[i+1]]);
  for(let i=0;i<5;i++)facing(k.stone,[x-e*.22,Y[i]+.12,Z[i]],[x+e*.04,Y[i]+.12,Z[i]],[x+e*.04,Y[i+1]+.12,Z[i+1]],[x-e*.22,Y[i+1]+.12,Z[i+1]],[0,1,0]);
  const cx=x-e*.4,cz=(ZF+ZB)/2;k.plaster.box(cx,Y[2]+.7,cz,.8,1.6,2.6,0,'u');k.stone.box(cx,Y[2]+1.55,cz,.92,.1,2.72);for(let i=0;i<5;i++)turned(k.pots,[[.11,0],[.11,.06],[.09,.08],[.085,.42],[.1,.46],[.1,.5],[.07,.5]].map(([r,h])=>[r,h+Y[2]+1.6] as [number,number]),{x:cx,z:cz-1+i*.5,sides:10});}
 // The back: plain plaster and simple windows.
 {const B=side(0,ZB,Math.PI),bs:[number,number,number,number][]=[];for(let i=0;i<L.length-1;i++)for(const u of o.bays)bs.push([u-.55,u+.55,L[i]+.5,L[i+1]-.5]);bs.push([-.6,.6,.09,2.6]);B.holes(k.plaster,-X,X,.09,E,bs,.2);for(const h of bs)if(h[2]>1)french(B,{...k,stone:k.plaster},h[0],h[1],h[2],h[3],{deep:.2,rows:3});B.pane(k.paint,-.6,.6,.09,2.6,-.15);B.block(k.stone,-X,X,top+.1,E,0,.25);}
 return E;}
/** A woven café chair facing +z: bamboo frame, seat and back in the copy's colour. */
export const bistroChair=()=>merged([...[[-.18,-.17],[.18,-.17],[-.18,.17],[.18,.17]].map(([x,z])=>tint(new T.CylinderGeometry(.014,.014,.45,6).translate(x,.225,z),'#5d4127')),tint(new T.BoxGeometry(.42,.035,.4).translate(0,.46,0),'#ffffff'),tint(new T.CylinderGeometry(.24,.24,.32,16,1,true,-1.1,2.2).rotateY(Math.PI).translate(0,.66,.06),'#ffffff'),...[-.19,.19].map(x=>tint(new T.CylinderGeometry(.014,.014,.42,6).translate(x,.66,-.17),'#5d4127'))]);
/** A round café table with a marble top on a cast-iron foot; cups go to `china`. */
export function bistroTable(iron:Mason,marble:Mason,china:Mason,x:number,z:number,cups=2,t=0){turned(marble,[[0,.72],[.31,.72],[.31,.755],[0,.755]],{x,z,sides:28});iron.rod([x,.09,z],[x,.72,z],.03,8);iron.rod([x,.09,z],[x,.13,z],.24,12,.18);iron.rod([x,.7,z],[x,.72,z],.08,8);
 for(let i=0;i<cups;i++){const a=t+i*2.6,cx=x+Math.sin(a)*.17,cz=z+Math.cos(a)*.17;turned(china,[[0,.755],[.07,.755],[.07,.765],[.035,.765],[.035,.77],[.04,.83],[.035,.83]],{x:cx,z:cz,sides:14});china.rod([cx+.04,.8,cz],[cx+.065,.79,cz],.008,4);}}
/** Sixteen paintings in one picture, four by four: the sea at sunset, hills, flowers, a tower at dusk, fields, roofs, colour blocks, a face. */
export function paintings(){return paint(1024,1024,c=>{const S=256;for(let n=0;n<16;n++){const x=(n%4)*S,y=Math.floor(n/4)*S,k=n%8,v=Math.floor(n/8);c.save();c.beginPath();c.rect(x,y,S,S);c.clip();c.translate(x,y);
 const sky=(a:string,b:string,h=S)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillRect(0,0,S,h);},dot=(px:number,py:number,r:number,col:string)=>{c.fillStyle=col;c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fill();};
 if(k===0){sky(v?'#3b2a6b':'#f5a14a',v?'#f07b5a':'#f6d79a',150);dot(170-v*60,120,28,v?'#ffd36b':'#fff2c2');c.fillStyle=v?'#24345e':'#2c5d8a';c.fillRect(0,150,S,106);for(let i=0;i<9;i++){c.fillStyle='rgba(255,220,150,.5)';c.fillRect(120+Math.sin(i)*30,160+i*10,40-i*3,3);}c.fillStyle='#3a2a20';c.beginPath();c.moveTo(60,190);c.lineTo(110,190);c.lineTo(100,200);c.lineTo(70,200);c.fill();c.fillRect(84,150,3,40);c.fillStyle='#f3efe6';c.beginPath();c.moveTo(87,150);c.lineTo(87,186);c.lineTo(112,186);c.fill();}
 else if(k===1){sky('#7fb4e0','#d9ecf7',170);c.fillStyle='#6d9c4f';c.beginPath();c.moveTo(0,256);c.quadraticCurveTo(128,120,256,256);c.fill();c.fillStyle='#f4f1ea';c.fillRect(90,120,76,50);for(const [px,r] of [[128,30],[98,16],[158,16]])dot(px,122,r,'#f7f4ee');c.fillRect(125,70,6,24);c.fillStyle='#c9d6dc';for(let i=0;i<5;i++)c.fillRect(96+i*14,140,6,24);}
 else if(k===2){c.fillStyle=v?'#2a3a4a':'#5a3a4a';c.fillRect(0,0,S,S);c.fillStyle='#c9a46a';c.fillRect(100,170,56,70);for(let i=0;i<14;i++)dot(128+Math.sin(i*2.3)*55*(i%3/2+.3),110+Math.cos(i*1.7)*45*(i%2+.4),16+i%3*5,['#e8484a','#f2d14a','#f5f0e6','#e88ab0','#7a4ab0'][i%5]);for(let i=0;i<8;i++)dot(128+Math.sin(i*1.4)*70,120+Math.cos(i*2.1)*60,7,'#3f7a3a');}
 else if(k===3){sky(v?'#162447':'#e9805a',v?'#5a4a8a':'#f7d6a0');c.strokeStyle='#2a2328';c.lineWidth=5;c.beginPath();c.moveTo(80,256);c.quadraticCurveTo(120,150,128,30);c.quadraticCurveTo(136,150,176,256);c.stroke();for(const [yy,w] of [[200,70],[140,34],[90,18]]){c.fillStyle='#2a2328';c.fillRect(128-w/2,yy,w,6);}c.fillStyle='#2a2328';c.fillRect(0,236,S,20);if(v)for(let i=0;i<20;i++)dot((i*53)%S,(i*37)%120,2,'#fff6c0');}
 else if(k===4){sky('#9cc8e8','#e8f2f6',110);for(let i=0;i<6;i++){c.fillStyle=['#d9c24a','#7fa848','#a8c45a','#e2b84a','#6c9a40','#c9d06a'][i];c.beginPath();c.moveTo(0,110+i*26);c.quadraticCurveTo(128,96+i*30,256,112+i*24);c.lineTo(256,256);c.lineTo(0,256);c.fill();}for(let i=0;i<5;i++){c.fillStyle='#3d6a32';c.beginPath();c.ellipse(30+i*48,92,9,30,0,0,Math.PI*2);c.fill();}}
 else if(k===5){sky('#c9d9e6','#f0e6d6',140);for(let i=0;i<7;i++){const w=30+(i*17)%26,h=60+(i*29)%70;c.fillStyle=['#8a98a6','#a9b4bf','#7c8a9a','#b8a690'][i%4];c.fillRect(i*38-4,256-h,w+10,h);c.fillStyle='#5a6672';c.fillRect(i*38+8,256-h-14,6,14);c.fillStyle='#f3e6c0';for(let j=0;j<3;j++)c.fillRect(i*38+4+j*10,256-h+16,5,9);}}
 else if(k===6){const col=['#e33b2e','#f2c94a','#2a5bb0','#f3efe6','#1d1d1d'];c.fillStyle='#f3efe6';c.fillRect(0,0,S,S);for(let i=0;i<7;i++){c.fillStyle=col[(i+v)%5];c.fillRect((i*71)%200,(i*43)%180,40+(i*31)%90,30+(i*19)%80);}c.strokeStyle='#1d1d1d';c.lineWidth=7;for(const p of [70,160])c.strokeRect(p,0,1,S);c.strokeRect(0,120,S,1);}
 else{sky(v?'#3a5a4a':'#c9a27a','#2a2a2a');c.fillStyle=v?'#e9c2a0':'#d9a47a';c.beginPath();c.ellipse(128,120,48,62,0,0,Math.PI*2);c.fill();c.fillStyle=v?'#3a2418':'#a8642a';c.beginPath();c.ellipse(128,82,56,40,0,Math.PI,Math.PI*2);c.fill();c.fillRect(74,82,16,70);c.fillRect(166,82,16,70);dot(110,118,5,'#2a2a3a');dot(146,118,5,'#2a2a3a');c.strokeStyle='#a84a4a';c.lineWidth=4;c.beginPath();c.arc(128,140,14,.3,Math.PI-.3);c.stroke();c.fillStyle=v?'#2a4a8a':'#8a2a3a';c.fillRect(70,190,116,66);}
 c.restore();}});}
/** What a block of flats is built of. `cloth` takes the washing, `sign` the block number (uv 0..1). */
export interface Flats {paint:Mason;accent:Mason;slab:Mason;glass:Mason;grille:Mason;tile:Mason;dark:Mason;cloth:Mason;sign:Mason}
/**
 * A Singapore block of flats: an open void deck on square columns, `up` floors above with a common corridor behind a low wall along the
 * front, doors with gates and windows, air-conditioners and washing poles at the back, a painted block number, a flat roof with a
 * water tank. Front corridor edge at ZF, back at ZB. The ground floor between `shop` x0..x1 is left for the caller. Gives the heights.
 */
export function hdb(k:Flats,o:{X0:number;X1:number;ZF:number;ZB:number;up:number;shop:[number,number];seed?:number}){const {X0,X1,ZF,ZB,up}=o,G=3.4,FH=2.8,C=1.7,FZ=ZF-C,top=G+up*FH,W=X1-X0,cx=(X0+X1)/2,units=Math.max(1,Math.round(W/6)),U=W/units;let r=o.seed??7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
 // Void deck: columns, the floor of tiles outside the shop, the underside of the first floor.
 {const nc=Math.round(W/4);for(let c=0;c<=nc;c++){const x=X0+.3+c*(W-.6)/nc;for(const z of [ZF-.3,ZB+.3])k.paint.box(x,G/2,z,.55,G,.55,0,'tu');}}
 for(const [a,b] of [[X0,o.shop[0]],[o.shop[1],X1]] as const)if(b-a>.1)k.tile.quad([a,.12,ZF],[b,.12,ZF],[b,.12,ZB],[a,.12,ZB],[a,ZF,b,ZB]);
 // Each floor: slab with a painted edge, the corridor wall with a coloured top, flats behind with doors, gates and windows.
 for(let i=0;i<=up;i++){const y=G+i*FH;k.slab.box(cx,y-.13,(ZF+ZB)/2,W,.26,ZF-ZB);if(i===up)break;const F=side(cx,FZ,0),hs:[number,number,number,number][]=[],doors:number[]=[];
  k.paint.box(cx,y+.5,ZF-.08,W,1,.16,0,'u');k.accent.box(cx,y+1.06,ZF-.08,W+.02,.14,.22);for(let j=0;j<units;j++){const u0=-W/2+j*U;doors.push(u0+1.1);hs.push([u0+.65,u0+1.55,y,y+2.15],[u0+2.2,u0+3.5,y+.95,y+2.15],[u0+4.1,u0+5.4,y+.95,y+2.15]);}
  F.holes(k.paint,-W/2,W/2,y,y+FH-.26,hs,.15);for(const h of hs){if(h[2]===y){F.pane(k.dark,h[0],h[1],h[2],h[3],-.12);for(let u=h[0]+.06;u<h[1];u+=.09)k.grille.rod(F.at(u,y,.02),F.at(u,y+2.1,.02),.008,3);for(const yy of [y+.05,y+1.05,y+2.1])k.grille.rod(F.at(h[0],yy,.02),F.at(h[1],yy,.02),.012,3);}else{F.pane(k.glass,h[0],h[1],h[2],h[3],-.1,[h[0],h[2],h[1],h[3]]);for(let u=h[0];u<=h[1]+.01;u+=(h[1]-h[0])/3)F.block(k.grille,u-.015,u+.015,h[2],h[3],-.1,-.06);for(let yy=h[2]+.15;yy<h[3];yy+=.15)k.grille.rod(F.at(h[0],yy,.03),F.at(h[1],yy,.03),.006,3);}}
  /* Back: windows with grilles, air-conditioners on ledges, and bamboo poles of washing. */const B=side(cx,ZB,Math.PI),bh:[number,number,number,number][]=[];for(let j=0;j<units;j++){const u0=-W/2+j*U;bh.push([u0+.6,u0+1.8,y+1,y+2.2],[u0+3.4,u0+4.6,y+1,y+2.2]);}B.holes(k.paint,-W/2,W/2,y,y+FH-.26,bh,.15);for(const h of bh){B.pane(k.glass,...h,-.1,[h[0],h[2],h[1],h[3]]);B.block(k.paint,h[0]-.06,h[1]+.06,h[2]-.08,h[2],0,.12);}
  for(let j=0;j<units;j++){const u0=-W/2+j*U;B.block(k.slab,u0+2.1,u0+3.1,y+.3,y+.4,0,.7);B.block(k.dark,u0+2.2,u0+3,y+.4,y+1.05,.08,.62);const c=B.at(u0+2.6,y+.72,.625);k.grille.rod(c,[c[0],c[1],c[2]-.01],.24,14);for(let p=0;p<3;p++){const a=B.at(u0+3.6+p*.35,y+2.05,0),b=B.at(u0+3.6+p*.35,y+2.2,1.3);k.grille.rod(a,b,.02,5);if(rnd()<.6){const n=1+Math.floor(rnd()*3);for(let q=0;q<n;q++){const t=.3+q*.28,top=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.02,a[2]+(b[2]-a[2])*t] as V3,w=.12,col=Math.floor(rnd()*6);k.cloth.quad([top[0]-w,top[1]-.55,top[2]],[top[0]+w,top[1]-.55,top[2]],[top[0]+w,top[1],top[2]],[top[0]-w,top[1],top[2]],[col/6,0,(col+1)/6,1]);k.cloth.quad([top[0]+w,top[1]-.55,top[2]],[top[0]-w,top[1]-.55,top[2]],[top[0]-w,top[1],top[2]],[top[0]+w,top[1],top[2]],[col/6,0,(col+1)/6,1]);}}}}
  /* The tiled floor of the corridor. */k.tile.quad([X0,y+.02,ZF-.16],[X1,y+.02,ZF-.16],[X1,y+.02,FZ],[X0,y+.02,FZ],[X0,ZF,X1,FZ]);}
 // Ends: painted walls with a band of colour and the block number; the roof with its parapet and water tank.
 for(const e of [-1,1]){const x=e<0?X0:X1,f=side(x,(ZF+ZB)/2,e*Math.PI/2),D=(ZF-ZB)/2;f.pane(k.paint,-D,D,G,top+1);f.block(k.accent,-D+.4,-D+1.1,G,top+1.05,0,.04);if(e>0)k.sign.quad(f.at(-D*.3,top-2.4,.03),f.at(D*.7,top-2.4,.03),f.at(D*.7,top-.6,.03),f.at(-D*.3,top-.6,.03),[0,0,1,1]);}
 k.paint.box(cx,top+.5,ZF-.1,W,1,.2,0,'u');k.paint.box(cx,top+.5,ZB+.1,W,1,.2,0,'u');k.accent.box(cx,top+1.05,ZF-.1,W+.04,.1,.26);k.slab.box(X1-3,top+1.6,(ZF+ZB)/2,4,3.2,3.6,0,'u');k.accent.box(X1-3,top+3.25,(ZF+ZB)/2,4.2,.15,3.8);
 return {G,FH,top,FZ};}
export type {V3};
