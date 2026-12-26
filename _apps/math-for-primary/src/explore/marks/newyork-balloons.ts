import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,polish,shining} from '../stuff';
import {PETALS,TAU,greens,lantern,luck,many,put,seat,side,warmed} from './homesc-parts';
import {trees} from './homes-parts';
import {turned} from './turned';
import {board,lettered,paint} from './cities-kit';

/**
 * The balloon park: a wide lawn in a New York park where hot-air balloons are made ready. One stands on the grass, full and upright;
 * one floats on its tethers above the lawn; a small one waits low. Each has a skin of coloured gores with load tapes, a wicker basket
 * with leather rim, burners and gas tanks. Round the lawn: a path, rope barriers, benches, lamps, a ticket booth, a cart of small
 * balloons, picnic rugs and trees. The front looks to +z; all measures are metres.
 */
const SHAPE:[number,number][]=[[.95,0],[1.5,.9],[2.9,3],[4.4,5.6],[5.4,8],[5.75,9.9],[5.55,11.6],[4.75,13.1],[3.4,14.25],[1.7,14.95],[0,15.15]];
/** A smooth line through the outline, `n` points. */
const smooth=(p:[number,number][],n:number)=>{const c=new T.SplineCurve(p.map(([r,y])=>new T.Vector2(r,y)));return c.getSpacedPoints(n-1).map(v=>[Math.max(0,v.x),v.y] as [number,number]);};
export function balloons():Moving{const g=new T.Group(),lawn=new Mason(),path=new Mason(),wicker=new Mason(),leather=new Mason(),steel=new Mason(),tank=new Mason(),rope=new Mason(),wood=new Mason(),iron=new Mason(),bulbs=new Mason(),booth=new Mason(),sign=new Mason(),rug=new Mason(),flame=new Mason(),strings=new Mason(),trunk:T.Matrix4[]=[],shrubs:T.Matrix4[]=[],hues:T.Color[]=[],toys:T.Matrix4[]=[],toyHue:T.Color[]=[],rnd=luck(1783);
 const PALETTES:[string[],string][]=[[['#d9362b','#f2c230','#f6f1e6','#2f6fb5'],'#1b2a44'],[['#2f8f5b','#f6f1e6','#f08a24','#2f8f5b'],'#3a2a1a'],[['#7a3fa0','#3fa0c8','#f2d54a','#e8576a'],'#24203a']];
 // ---- One balloon: the envelope of gores and tapes, the burners on their frame, the basket with tanks inside.
 const balloon=(x:number,z:number,lift:number,scale:number,pal:number,turn:number)=>{const b=new T.Group(),skin=new Mason(),tapes=new Mason(),sc=scale,P=smooth(SHAPE,34),mouth=3.4,n=24,[cols,dark]=PALETTES[pal];
  skin.sheet(P.length-1,n*2,(i,j)=>{const a=j/(n*2)*TAU;return [Math.sin(a)*P[i][0]*sc,mouth+P[i][1]*sc,Math.cos(a)*P[i][0]*sc];},(i,j)=>[j/(n*2)*n/2,i/(P.length-1)],true);
  for(let k=0;k<n;k++){const a=k/n*TAU;for(let i=0;i<P.length-1;i++)tapes.rod([Math.sin(a)*(P[i][0]*sc+.03),mouth+P[i][1]*sc,Math.cos(a)*(P[i][0]*sc+.03)],[Math.sin(a)*(P[i+1][0]*sc+.03),mouth+P[i+1][1]*sc,Math.cos(a)*(P[i+1][0]*sc+.03)],.025,4);}
  for(let k=0;k<8;k++){const a=k/8*TAU+.2;tapes.rod([Math.sin(a)*.6,2.68,Math.cos(a)*.6],[Math.sin(a)*P[0][0]*sc,mouth,Math.cos(a)*P[0][0]*sc],.008,3);}tapes.rod([0,mouth-.02,0],[0,mouth+.04,0],P[0][0]*sc+.04,24);
  const pic=paint(512,1024,c=>{c.fillStyle=cols[0];c.fillRect(0,0,512,1024);for(let i=0;i<2;i++){c.fillStyle=cols[1+i];c.fillRect(i*256+40,0,176,1024);}c.fillStyle=cols[3];c.fillRect(0,330,512,120);c.fillStyle=cols[2];c.fillRect(0,360,512,30);c.fillStyle=dark;c.fillRect(0,930,512,94);c.fillRect(0,0,512,40);c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<512;i+=32)c.fillRect(i,0,2,1024);});
  b.add(skin.mesh(warmed(new T.MeshStandardMaterial({map:pic,roughness:.55,side:T.DoubleSide,envMapIntensity:.7}),'#ffb066',.3)),tapes.mesh(new T.MeshStandardMaterial({color:'#3a3530',roughness:.7}),false));
  /* The basket: woven sides, a rim of leather, rope handles; four poles carry the burner frame; tanks inside. */const W=.68,D=.55,H=1.12;const B=(m:Mason,cx:number,cy:number,cz:number,w:number,h:number,d:number,skip='')=>{const p=new T.Vector3(cx,cy,cz).applyAxisAngle(new T.Vector3(0,1,0),turn).multiplyScalar(1).add(new T.Vector3(x,lift,z));m.box(p.x,p.y,p.z,w,h,d,turn,skip);},R_=(m:Mason,a:V3,c:V3,r:number,s=6)=>{const A=new T.Vector3(...a).applyAxisAngle(new T.Vector3(0,1,0),turn).add(new T.Vector3(x,lift,z)),C=new T.Vector3(...c).applyAxisAngle(new T.Vector3(0,1,0),turn).add(new T.Vector3(x,lift,z));m.rod(A.toArray() as V3,C.toArray() as V3,r,s);};
  B(wicker,0,H/2,0,2*W,H,2*D,'t');B(wicker,0,.06,0,2*W-.08,.04,2*D-.08,'u');for(const [w,d] of [[2*W+.04,.08],[.08,2*D+.04]] as const)for(const e of [-1,1])B(leather,w>1?0:e*W,H+.02,w>1?e*D:0,w,.09,d);
  for(const e of [-1,1])for(const f of [-1,1]){R_(steel,[e*(W-.06),H,f*(D-.06)],[e*.42,H+1.05,f*.42],.028);R_(leather,[e*(W-.06),H+.05,f*(D-.06)],[e*(W-.06),H+.45,f*(D-.06)],.045,8);R_(tank,[e*.36,.1,f*.26],[e*.36,1.0,f*.26],.15,12);R_(steel,[e*.36,1.0,f*.26],[e*.36,1.06,f*.26],.05,8);}
  for(const [a,c] of [[[-.42,H+1.05,-.42],[.42,H+1.05,-.42]],[[.42,H+1.05,-.42],[.42,H+1.05,.42]],[[.42,H+1.05,.42],[-.42,H+1.05,.42]],[[-.42,H+1.05,.42],[-.42,H+1.05,-.42]]] as [V3,V3][])R_(steel,a,c,.03);for(const e of [-1,1]){R_(steel,[e*.17,H+1.0,0],[e*.17,H+1.42,0],.13,14);R_(steel,[e*.17,H+1.42,0],[e*.17,H+1.48,0],.09,10);R_(flame,[e*.17,H+1.48,0],[e*.17,H+1.5,0],.06,8);}
  /* The basket and burner are in world measures; the envelope above them is its own group. */b.position.set(x,lift-.51,z);b.rotation.y=turn;g.add(b);return {x,z,top:lift,crown:lift-.51+mouth+SHAPE[SHAPE.length-1][1]*sc};};
 const A=balloon(-8.5,-5.5,.09,1,0,.4),Bb=balloon(8.2,-3.4,5.2,.92,1,-.3),C=balloon(.6,-13.2,1.3,.72,2,.1);
 // ---- Tethers: from the baskets of the floating balloons down to stakes in the lawn; the standing one has a crown line.
 const line=(a:V3,b:V3,sag:number)=>{let p=a;for(let i=1;i<=14;i++){const t=i/14,q:V3=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];rope.rod(p,q,.014,4);p=q;}iron.rod([b[0],.05,b[2]],[b[0],.35,b[2]],.03,6);};
 for(const [o,s] of [[Bb,1],[C,.7]] as const)for(const a of [.6,2.7,4.8]){const sx=o.x+Math.sin(a)*7*s,sz=o.z+Math.cos(a)*7*s;line([o.x+Math.sin(a)*.6,o.top+.4,o.z+Math.cos(a)*.6],[sx,.35,sz],.25);}
 line([A.x,A.crown,A.z],[A.x+9,.35,A.z-7],.6);
 // ---- The lawn, a path round it, rope barriers about the launch field, benches, lamps, trees and flower beds.
 lawn.sheet(1,80,(i,j)=>{const a=j/80*TAU,r=i?22.3:.01;return [Math.sin(a)*r,.09,Math.cos(a)*r];},(i,j)=>{const a=j/80*TAU,r=i?22.3:.01;return [Math.sin(a)*r,Math.cos(a)*r];});
 path.sheet(1,80,(i,j)=>{const a=j/80*TAU,r=i?18.4:16.2;return [Math.sin(a)*r,.11,Math.cos(a)*r];},(i,j)=>{const a=j/80*TAU,r=i?18.4:16.2;return [Math.sin(a)*r,Math.cos(a)*r];});path.quad([-1.4,.11,22.3],[1.4,.11,22.3],[1.4,.11,18.3],[-1.4,.11,18.3]);
 for(let i=0;i<28;i++){const a=i/28*TAU;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.2)continue;const r=15.6,p:V3=[Math.sin(a)*r,.09,Math.cos(a)*r];iron.rod(p,[p[0],1,p[2]],.035,8);turned(iron,[[0,.98],[.06,1.02],[0,1.08]],{x:p[0],z:p[2],sides:8});const b2=(i+1)/28*TAU;if(Math.abs(Math.atan2(Math.sin(b2),Math.cos(b2)))<.2)continue;const q:V3=[Math.sin(b2)*r,.9,Math.cos(b2)*r];let s:V3=[p[0],.9,p[2]];for(let k=1;k<=6;k++){const t=k/6,w:V3=[p[0]+(q[0]-p[0])*t,.9-.14*4*t*(1-t),p[2]+(q[2]-p[2])*t];rope.rod(s,w,.016,4);s=w;}}
 for(const a of [.55,-.55,1.6,-1.6,2.6,-2.6])seat(wood,iron,Math.sin(a)*19.3,Math.cos(a)*19.3,a+Math.PI,1.9);for(const a of [.12,-.12,1.1,-1.1,2.1,-2.1,3.14])lantern(iron,bulbs,Math.sin(a)*18.9,Math.cos(a)*18.9,4);
 for(let i=0;i<11;i++){const a=.5+i/10*(TAU-1),r=20.8+rnd()*.6;trunk.push(put(Math.sin(a)*r,.09,Math.cos(a)*r,.9+rnd()*.3,rnd()*6));}
 for(let i=0;i<40;i++){const a=.25+i/39*(TAU-.5),r=19.9+rnd()*.5;shrubs.push(put(Math.sin(a)*r,.1,Math.cos(a)*r,.7+rnd()*.4,rnd()*6));hues.push(i%4===1?PETALS[i%5]:new T.Color().setHSL(.24+rnd()*.06,.45,.7));}
 // ---- A ticket booth with a striped roof and a sign; a cart of small balloons beside it; picnic rugs on the grass.
 {const x=-7.4,z=18.6,f=side(x,z,.25);f.block(booth,-1.1,1.1,.09,1.05,-.9,.9);f.block(booth,-1.1,1.1,1.05,2.3,-.9,-.75);for(const u of [-1.1,1.0])f.block(booth,u,u+.1,1.05,2.3,-.9,.9);f.block(wood,-1.15,1.15,1.02,1.08,-.95,1.05);f.block(booth,-1.25,1.25,2.18,2.48,-1.05,1.05);for(let i=0;i<8;i++){const u0=-1.25+i*.3125;(i%2?booth:sign).quad(f.at(u0,2.48,1.05),f.at(u0+.3125,2.48,1.05),f.at(u0+.3125,2.75,.35),f.at(u0,2.75,.35),i%2?undefined:[0,.98,.02,1]);}
  sign.quad(f.at(-1.05,2.18,1.06),f.at(1.05,2.18,1.06),f.at(1.05,2.48,1.06),f.at(-1.05,2.48,1.06),[0,0,1,1]);f.block(booth,-1.25,1.25,2.75,2.85,-1.05,.4);bulbs.box(...f.at(0,2.25,0),.4,.05,.4,.45,'t');}
 {const x=3.8,z=19.4,f=side(x,z,-.2);f.block(booth,-.6,.6,.45,1.05,-.35,.35);for(const u of [-.45,.45])for(const o of [-.35,.35]){const c=f.at(u,.25,o);steel.rod([c[0],.25,c[2]],[c[0],.45,c[2]],.02,5);}for(const o of [-.45,.45]){const c=f.at(-.45,.25,o);turned(tank,[[0,.03],[.22,.03],[.22,.06],[0,.06]].map(([r,h])=>[r,h+.22] as [number,number]),{x:c[0],z:c[2],sides:16});}steel.rod(f.at(.5,1.05,0),f.at(.5,1.5,0),.02,5);
  const top=f.at(0,1.05,0);for(let i=0;i<22;i++){const a=rnd()*TAU,r=.2+rnd()*.5,h=2.1+rnd()*.9,p:V3=[top[0]+Math.sin(a)*r,h,top[2]+Math.cos(a)*r];strings.rod([top[0],1.06,top[2]],p,.003,3);toys.push(put(p[0],p[1]+.18,p[2],1,a,1.12));toyHue.push(new T.Color(['#e8432f','#2f7fe0','#ffd23f','#8a63e8','#3fbf6a','#ff8ab8'][i%6]));}}
 for(const [x,z,t,c] of [[9.5,10.2,.4,0],[13.2,4.8,-.8,1]] as const){const f=side(x,z,t);rug.quad(f.at(-.9,.12,.7),f.at(.9,.12,.7),f.at(.9,.12,-.7),f.at(-.9,.12,-.7),[c,0,c+.5,.5]);f.block(wicker,.3,.75,.12,.38,-.15,.15);leather.rod(f.at(.32,.38,0),f.at(.73,.38,0),.015,4);}
 // ---- Materials.
 const M=(color:string,roughness:number,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness}),plaid=paint(256,256,c=>{c.fillStyle='#f3efe4';c.fillRect(0,0,256,256);c.fillStyle='rgba(190,40,40,.75)';for(let i=0;i<256;i+=64){c.fillRect(i,0,26,256);c.fillRect(0,i,256,26);}c.fillStyle='rgba(30,60,120,.5)';for(let i=32;i<256;i+=64){c.fillRect(i,0,6,256);c.fillRect(0,i,256,6);}});
 g.add(lawn.mesh(laid('grass',3.5,'#86b665',.95),false),path.mesh(laid('asphalt',2.6,'#a49f97',.9),false),wicker.mesh((m=>{m.color.multiplyScalar(2);return m;})(laid('wood',.35,'#e8c080',.85))),leather.mesh(M('#5a3a24',.6)),steel.mesh(polish(M('#c9ced1',.3,.85))),tank.mesh(polish(M('#d8dcde',.35,.7))),rope.mesh(M('#e8e0cc',.8),false),wood.mesh(M('#3e6a46',.5,.1)),iron.mesh(polish(M('#1e2a24',.45,.45))),bulbs.mesh(shining('#ffe0a8',6,.6),false),booth.mesh(warmed(M('#f3efe6',.55),'#ffd9a0',.3)),sign.mesh(board(lettered(640,92,'#c8362b','#ffffff','BALLOON RIDES',.62,'800 {}px Arial, sans-serif'),.8),false),rug.mesh(new T.MeshStandardMaterial({map:plaid,roughness:.95}),false),flame.mesh(shining('#ff9a3a',4,.6),false),strings.mesh(M('#ffffff',.6),false));
 many(g,new T.SphereGeometry(.17,12,10).scale(1,1.15,1),polish(new T.MeshPhysicalMaterial({roughness:.25,clearcoat:.8,envMapIntensity:.8})),toys,false,i=>toyHue[i]);trees(g,'round',trunk);greens(g,shrubs,1,i=>hues[i]);
 return {group:g};}
