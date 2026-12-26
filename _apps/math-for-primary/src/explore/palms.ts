import * as T from 'three';
import {paint} from '../game3d/real/kit';
import {leafy} from './alive';
import {rnd} from './plan';
import type {Grown} from './trees';

/**
 * A coconut palm grown in code. A slim trunk that leans and bends, ringed with the scars of old leaves, flared and rooted at the foot;
 * a crown of about two dozen fronds, each a curved stalk with two rows of hanging leaflets (painted, with light between them),
 * young fronds upright, old ones drooping, two dead ones hanging brown; bunches of coconuts under the crown.
 * Three versions share one shape, so nothing jumps when they swap: close by, further off, far away.
 */
type V=T.Vector3;const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=v(0,1,0);
const H=9.2,COL=4;
class Mesh{p:number[]=[];n:number[]=[];u:number[]=[];c:number[]=[];i:number[]=[];
 at(p:V,n:V,u:number,w:number,c:number[]){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.u.push(u,w);this.c.push(...c);return this.p.length/3-1;}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g;}}
/** The line of the trunk: a lean that grows towards the top, with a gentle S. */
const spine=(h:number)=>{const t=h/H;return v(1.05*t*t+.18*Math.sin(t*3.4),h,.32*t*t-.12*Math.sin(t*2.6));};
const girth=(h:number)=>.155+.05*Math.exp(-h*.45)+.16*Math.exp(-h*2.6)+(h>H-.9?.05*(h-H+.9):0);
function trunk(sides:number,rows:number,roots:number){const m=new Mesh(),dir=v(),n=v();
 for(let i=0;i<=rows;i++){const t=(i/rows)**.85,h=t*H,p=spine(h),r=girth(h),d=spine(Math.min(H,h+.05)).sub(spine(Math.max(0,h-.05))).normalize(),s=v().crossVectors(d,v(0,0,1)).normalize(),b=v().crossVectors(s,d);
  // Grey and weathered low down, fresher in the middle, brown fibre under the crown.
  const k=h<.6?.72+.4*h:h>H-1?Math.max(.55,1-(h-H+1)*.45):1,c=[k*(h>H-1?1.05:1),k,k*(h>H-1?.82:1)];
  for(let j=0;j<=sides;j++){const a=j/sides*6.283;n.copy(s).multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));dir.copy(p).addScaledVector(n,r*(1+.04*Math.sin(a*3+h)));m.at(dir,n,j/sides*2,h,c);if(i&&j){const q=i*(sides+1)+j;m.i.push(q-sides-2,q-sides-1,q-1,q-1,q-sides-1,q);}}}
 // A mat of short roots where the foot meets the sand.
 for(let k=0;k<roots;k++){const a=k/roots*6.283+.3*Math.sin(k*7),c=Math.cos(a),s=Math.sin(a),L=.34+.12*Math.sin(k*5.1),o=m.p.length/3;for(const [d,y,r] of [[.24,.32,.05],[.3+L*.5,.06,.035],[.3+L,-.06,.015]] as const)for(let j=0;j<4;j++){const q=j/4*6.283,x=Math.cos(q),z=Math.sin(q),N=v(c*x*.7,z,s*x*.7).normalize();m.at(v(c*d+c*x*r,y+z*r,s*d+s*x*r),N.lengthSq()>.01?N:Y,j/4,y*3,[.78,.62,.5]);}
  for(let e=0;e<2;e++)for(let j=0;j<4;j++){const A=o+e*4+j,B=o+e*4+(j+1)%4;m.i.push(A,A+4,B,B,A+4,B+4);}}
 return m.geo();}
/** Where the fronds and coconuts sit: the top of the trunk. */
const TOP=()=>spine(H);
/** One frond. `age` 0 is the youngest, straight up; 1 the oldest, bent low. `steps` along it, `across` 2 or 3 points over each row of leaflets. */
function frond(m:Mesh,a:number,age:number,col:number,len:number,steps:number,across:number,seed:number,dead=false){const r=rnd(seed),top=TOP(),c0=col/COL,cw=1/COL;
 const pitch0=dead?-1.25:1.22-1.5*age,bend=dead?.25:.5+1.35*age**1.2,twist=(r()-.5)*.4,dir=v(Math.cos(a)*Math.cos(pitch0),Math.sin(pitch0),Math.sin(a)*Math.cos(pitch0)),at=top.clone().add(v(Math.cos(a)*.14,-.12-.3*age,Math.sin(a)*.14)),step=len/steps;
 const fall=dead?1.15:.18+.55*age,lift=dead?0:.22-.2*age,P:V[]=[],D:V[]=[];let pitch=pitch0;for(let s=0;s<=steps;s++){P.push(at.clone());D.push(dir.clone());const t=s/steps;at.addScaledVector(dir,step);
  // Bent by its own weight, more towards the tip, but never past hanging straight down.
  pitch=Math.max(-1.42,pitch-bend/steps*(.4+1.2*t));dir.set(Math.cos(a)*Math.cos(pitch),Math.sin(pitch),Math.sin(a)*Math.cos(pitch));}
 // The stalk: a thin three-sided rod, broad where it clasps the trunk, painted pale and tinted here.
 const rod=dead?[.45,.34,.24]:[.5,.52,.27],u0=c0+cw*.015;for(let s=0;s<=steps;s++){const t=s/steps,w=.07*(1-t)**1.5+.008+(t<.08?.06*(1-t/.08):0),d=D[s],sd=v().crossVectors(d,Y).normalize(),up=v().crossVectors(sd,d);for(let j=0;j<3;j++){const q=j/3*6.283+.5,n=sd.clone().multiplyScalar(Math.cos(q)).addScaledVector(up,Math.sin(q));m.at(P[s].clone().addScaledVector(n,w),n,u0,t,rod.map(x=>x*(.8+.25*Math.sin(q))));}if(s){const b=m.p.length/3-6;for(let j=0;j<3;j++){const A=b+j,B=b+(j+1)%3;m.i.push(A,B,A+3,B,B+3,A+3);}}}
 // Two rows of leaflets from a fifth of the way along to the tip, hanging from the stalk in a V.
 const start=Math.max(1,Math.round(steps*.18)),hang=dead?1.2:.28+.5*age+(r()-.5)*.1,lean=.18;for(const e of [-1,1]){let first=-1;for(let s=start;s<=steps;s++){const t=(s-start)/(steps-start),L=(dead?.55:.95)*(.3+.7*Math.sin(Math.PI*Math.min(1,.12+t*.95))**.55)*(t>.85?1-(t-.85)*2.6:1),d=D[s],sd=v().crossVectors(d,Y).normalize(),up=v().crossVectors(sd,d).normalize(),roll=twist*t,out=sd.clone().multiplyScalar(e*Math.cos(hang+roll*e)).addScaledVector(up,-Math.sin(hang+roll*e)).addScaledVector(d,lean).normalize();
   const N=up.clone().multiplyScalar(.7).add(v(0,.55,0)).addScaledVector(v(Math.cos(a),0,Math.sin(a)),.45).normalize(),k=dead?1:.72+.28*(1-age*.5),tip=dead?1:.9+.25*t,pts=across===3?[0,.5,1]:[0,1],first0=m.p.length/3;
   for(const f of pts){const p=P[s].clone().addScaledVector(out,L*f).addScaledVector(Y,-L*fall*f*f*.55).addScaledVector(up,across===3&&f===.5?L*lift*.5:0),g=k*(f?tip:.82);m.at(p,N,c0+cw*(.035+.95*f),.02+t*.96,[g,g,g*.95]);}
   if(first>=0){const n=pts.length;for(let j=0;j<n-1;j++){const A=first+j,B=first0+j;m.i.push(A,A+1,B,B,A+1,B+1);}}first=first0;}}}
/** Bunches of coconuts under the crown: green, golden or ripe brown. Painted with the pale patch of the frond picture. */
function nuts(m:Mesh,detail:number,seed:number){const r=rnd(seed),top=TOP(),ball=new T.IcosahedronGeometry(1,detail),P=ball.attributes.position,I=ball.index?ball.index.array:Array.from({length:P.count},(_,i)=>i);
 for(let b=0;b<3;b++){const a=b*2.1+.4,tone=[[.55,.68,.22],[.85,.62,.16],[.45,.32,.2]][b%3];for(let k=0;k<5;k++){const q=a+(k-2)*.38+(r()-.5)*.2,R=.19+(k%2)*.07,c=top.clone().add(v(Math.cos(q)*R,-.55-(k%3)*.13-r()*.06,Math.sin(q)*R)),o=m.p.length/3,s=.11+r()*.02,shade=tone.map(x=>x*(.8+r()*.3));
  for(let i=0;i<P.count;i++){const n=v(P.getX(i),P.getY(i),P.getZ(i)).normalize();m.at(c.clone().add(v(n.x*s,n.y*s*1.18,n.z*s)),n,1/COL*.015,.5,shade.map(x=>x*(.7+.3*Math.max(0,n.y+.3))));}for(let i=0;i<I.length;i++)m.i.push(o+I[i]);}}}
function crown(steps:number,across:number,detail:number,every=1){const m=new Mesh(),N=27;for(let i=0;i<N;i+=every){const age=i/(N-1),a=i*2.39996+.3,len=3.4+1.8*Math.sqrt(age)+((i*7)%5)*.08,col=age<.25?0:age<.8?1:2;frond(m,a,age,col,len,steps,across,40+i);}
 for(let k=0;k<2;k++)frond(m,k*3.1+1.1,1,3,3.6,Math.max(3,steps>>1),2,90+k,true);if(detail>=0)nuts(m,detail,5);return m.geo();}
/** The palm: trunk geometries and crown geometries, close, further and far. */
export function palm():Grown{return {bark:[trunk(14,30,12),trunk(8,10,0),trunk(5,3,0)],leaves:[crown(14,3,1),crown(6,2,0),crown(3,2,-1,2)]};}
let pictures:{frond:T.Texture;rings:T.Texture;bump:T.Texture}|null=null;
/** Four kinds of frond side by side (young, grown, older and dry), and a ringed, weathered trunk that repeats each metre. */
function look(){if(pictures)return pictures;const W=128,S=2048,frond=paint(W*COL,S,c=>{c.clearRect(0,0,W*COL,S);for(let k=0;k<COL;k++){const r=rnd(70+k),X=k*W,dry=k===3,old=k===2;c.save();c.beginPath();c.rect(X+1,0,W-2,S);c.clip();
  // The pale patch along the edge: stalk and coconuts take their colour from it.
  c.fillStyle='#e8e4c0';c.fillRect(X,0,5,S);
  for(let y=S-8;y>12;){const gap=21+r()*8,torn=r()<(dry?.3:old?.14:.06),len=(W-8)*(torn?.45+r()*.3:.86+r()*.14),slant=len*(1.35+r()*.3),w=16+r()*5,base=r(),g=dry?[150+base*40,110+base*30,62+base*20]:old?[118+base*50,132+base*40,52+base*16]:k===0?[104+base*38,150+base*36,50+base*18]:[66+base*34,112+base*40,36+base*16];
   const lit=`rgb(${g[0]*1.12|0},${g[1]*1.1|0},${g[2]*1.05|0})`,dark=`rgb(${g[0]*.78|0},${g[1]*.8|0},${g[2]*.78|0})`;c.save();c.translate(X+4,y);const half=(e:number)=>{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.45,-slant*.42-e*w,len,-slant);c.quadraticCurveTo(len*.5,-slant*.5+e*w*.15,0,0);c.fill();};
   c.fillStyle=lit;half(1);c.fillStyle=dark;half(-1);c.strokeStyle=dry?'rgba(90,60,30,.6)':'rgba(220,226,140,.55)';c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.45,-slant*.4,len*.98,-slant);c.stroke();
   // Dry brown ends on the older leaflets.
   if(!dry&&r()<(old?.5:.15)){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(140,104,52,.85)';c.fillRect(len*(.82-r()*.15),-slant-w*2,len,w*4);c.globalCompositeOperation='source-over';}c.restore();y-=gap;}c.restore();}}),
 grain=(bump:boolean)=>paint(256,512,c=>{const r=rnd(bump?5:5);c.fillStyle=bump?'#8a8a8a':'#857a6b';c.fillRect(0,0,256,512);
  // Vertical fibres and cracks.
  for(let i=0;i<700;i++){const x=r()*256,y=r()*512,l=6+r()*30,d=r();c.strokeStyle=bump?`rgba(${d<.6?30:220},${d<.6?30:220},${d<.6?30:220},.3)`:d<.6?`rgba(60,50,40,${.15+r()*.25})`:`rgba(170,160,145,${.1+r()*.2})`;c.lineWidth=.8+r()*1.6;for(const o of [-256,0,256]){c.beginPath();c.moveTo(x+o,y);c.lineTo(x+o+(r()-.5)*3,y+l);c.stroke();}}
  // The leaf scars: a dark groove under a raised pale lip, about every eight centimetres, never quite level.
  let y=8;while(y<504){const p=r()*6.283,amp=1.5+r()*3,lip=4+r()*4;for(let x=0;x<=256;x+=4){const yy=y+Math.sin(x/256*6.283*2+p)*amp+Math.sin(x/256*6.283*5+p*2)*amp*.3;c.fillStyle=bump?'#1c1c1c':'rgba(48,38,30,.75)';c.fillRect(x,yy,4,2+r()*1.5);c.fillStyle=bump?'rgba(240,240,240,.7)':'rgba(176,164,146,.55)';c.fillRect(x,yy-lip,4,lip-.5);}y+=36+r()*12;}
  if(!bump)for(let i=0;i<46;i++){c.fillStyle=r()<.5?`rgba(196,196,176,${.12+r()*.18})`:`rgba(70,74,52,${.08+r()*.12})`;const x=r()*256,yy=r()*512,s=4+r()*16;for(const o of [-256,0,256]){c.beginPath();c.ellipse(x+o,yy,s,s*(.5+r()*.6),0,0,7);c.fill();}}}),rings=grain(false),bump=grain(true);
 bump.colorSpace=T.NoColorSpace;for(const t of [rings,bump])t.wrapS=t.wrapT=T.RepeatWrapping;frond.wrapS=frond.wrapT=T.ClampToEdgeWrapping;frond.anisotropy=8;return pictures={frond,rings,bump};}
/** Both sway alike, so that the crown stays on its trunk. */
export const palmBark=()=>{const p=look();return leafy(new T.MeshStandardMaterial({map:p.rings,bumpMap:p.bump,bumpScale:2.4,vertexColors:true,roughness:.92,envMapIntensity:.6}),{soft:.7,glow:0});};
/** Leaflets seen from below are in their own shade. */
export function palmLeaf(){const m=new T.MeshStandardMaterial({map:look().frond,vertexColors:true,roughness:.5,alphaTest:.4,side:T.DoubleSide,envMapIntensity:.7});m.alphaToCoverage=true;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(1.,.62,step(dot(normalize(vNormal),normalize(vViewPosition)),0.));');};m.customProgramCacheKey=()=>'palmleaf';return leafy(m,{soft:.7,glow:.5});}
/** Ready for the world's plant table: `this.leaves.palm=palms()`. */
export function palms(){const g=palm(),bark=palmBark(),leaf=palmLeaf();return [{full:g.bark![0],light:g.bark![1],far:g.bark![2],mat:bark as T.Material,k:1},{full:g.leaves[0],light:g.leaves[1],far:g.leaves[2],mat:leaf as T.Material,k:1}];}
/** The same palm as two meshes, in place of `palmTree()` from the kit, for landmarks. */
export function palmMeshes():T.Mesh[]{const g=palm();return [new T.Mesh(g.bark![0],palmBark()),new T.Mesh(g.leaves[0],palmLeaf())];}
/** The palm for landmarks, where many stand together and nobody is closer than a few metres: the same picture with fewer leaflets. */
export function palmTree():T.Mesh[]{const g=palm(),all=[new T.Mesh(g.bark![1],palmBark()),new T.Mesh(g.leaves[1],palmLeaf())];/* Its own simple shapes for far away. */all[0].userData.far=g.bark![2];all[1].userData.far=g.leaves[2];return all;}
