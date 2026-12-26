import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {barkOf,foliage,grow} from '../trees';
import {dice,many,Mason,meadow,planks,put,tufts} from './country-kit';
import {bar,bench,blooms,clipped,hedgeRun,lampGlass,lantern,postLamp,scatter,spikes} from './farlands-kit';

/**
 * A hedge maze of clipped yew, taller than a grown-up: thirteen by thirteen turns of narrow grass paths, one way in at the front
 * (+z) under a timber arch, and an old tree in the court at its heart that can be seen from everywhere. A painted map on a board
 * shows the way; benches and lanterns wait on the gravel in front. Metres.
 */
const N=13,C=2.05,ZC=-1.2,X0=-N*C/2,Z0=ZC-N*C/2;
export function maze():Moving{const g=new T.Group(),r=dice(17),hedge=new Mason(),wood=new Mason(true),iron=new Mason(),glow=new Mason();
 // ---- The plan: a path dug from the middle by turning at random, the middle opened into a court, a few more gaps so that there are loops.
 const V=Array.from({length:N+1},()=>Array(N).fill(true)),H=Array.from({length:N},()=>Array(N+1).fill(true)),seen=Array.from({length:N},()=>Array(N).fill(false)),todo:[number,number][]=[[6,6]];seen[6][6]=true;
 while(todo.length){const [i,j]=todo[todo.length-1],next=([[1,0],[-1,0],[0,1],[0,-1]] as const).map(([a,b])=>[i+a,j+b,a,b] as const).filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N&&!seen[a][b]);if(!next.length){todo.pop();continue;}const [a,b,da]=next[Math.floor(r()*next.length)];if(da)V[Math.max(i,a)][j]=false;else H[i][Math.max(j,b)]=false;seen[a][b]=true;todo.push([a,b]);}
 for(let i=5;i<8;i++)for(let j=5;j<8;j++){if(i<7)V[i+1][j]=false;if(j<7)H[i][j+1]=false;}for(let k=0;k<9;k++){const i=1+Math.floor(r()*(N-2)),j=1+Math.floor(r()*(N-2));if(r()<.5)V[i][j]=false;else H[i][j]=false;}H[6][N]=false;
 // ---- The hedges: every straight stretch is one clipped run.
 for(let i=0;i<=N;i++){let s=-1;for(let j=0;j<=N;j++){const on=j<N&&V[i][j];if(on&&s<0)s=j;if(!on&&s>=0){hedgeRun(hedge,[X0+i*C,Z0+s*C],[X0+i*C,Z0+j*C]);s=-1;}}}
 for(let j=0;j<=N;j++){let s=-1;for(let i=0;i<=N;i++){const on=i<N&&H[i][j];if(on&&s<0)s=i;if(!on&&s>=0){hedgeRun(hedge,[X0+s*C,Z0+j*C],[X0+i*C,Z0+j*C]);s=-1;}}}
 // ---- The court: an old tree with a round bench about its trunk.
 const tree=grow('round'),at=[put(.3,.05,ZC-.2,.6,1)];g.add(many(tree.bark![0],barkOf(),at,true),many(tree.leaves[0],foliage('leaf'),at,true));
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2,b=a+Math.PI/4,R=1.15,p=(q:number,y:number,f:number):[number,number,number]=>[.3+Math.sin(f)*q,y,ZC-.2+Math.cos(f)*q];for(let k=0;k<4;k++){const q=R-.16+k*.11;bar(wood,p(q,.45,a),p(q,.45,b),.09,.035);}wood.box(...p(R+.05,.22,a+Math.PI/8),.08,.44,.08,a+Math.PI/8);wood.box(...p(R-.25,.22,a+Math.PI/8),.08,.44,.08,a+Math.PI/8);}
 for(const [x,z] of [[-2.2,ZC+2.3],[2.4,ZC-2.6]] as const){wood.box(x,1.2,z,.12,2.4,.12);lantern(iron,glow,x,2.42,z);}
 // ---- The way in: an arch of oak with a lantern, a gravel court with a map, benches and lamps.
 {const z=Z0+N*C+.55;for(const e of [-1,1]){wood.box(e*.72,1.35,z,.14,2.7,.14);wood.box(e*.72,.05,z,.24,.1,.24);}const top=(k:number):[number,number,number]=>[-.86+1.72*k,2.7+.28*Math.sin(k*Math.PI),z];for(let i=0;i<8;i++)bar(wood,top(i/8),top((i+1)/8),.16,.16);iron.rod([0,2.86,z],[0,2.6,z],.01,4);lantern(iron,glow,0,2.13,z);}
 const mapAt=[-4.2,16.2];for(const e of [-1,1])wood.box(mapAt[0]+e*.62,.75,mapAt[1],.1,1.5,.1);wood.box(mapAt[0],1.52,mapAt[1]+.02,1.5,.08,.16);
 {const s=512,cv=document.createElement('canvas');cv.width=cv.height=s;const c=cv.getContext('2d');if(c){c.fillStyle='#ece2c6';c.fillRect(0,0,s,s);const k=(s-60)/(N*C),P=(x:number,z:number)=>[30+(x-X0)*k,30+(z-Z0)*k];c.strokeStyle='#36502a';c.lineCap='round';c.lineWidth=.85*k;
  for(let i=0;i<=N;i++)for(let j=0;j<N;j++)if(V[i][j]){c.beginPath();c.moveTo(...P(X0+i*C,Z0+j*C) as [number,number]);c.lineTo(...P(X0+i*C,Z0+(j+1)*C) as [number,number]);c.stroke();}for(let i=0;i<N;i++)for(let j=0;j<=N;j++)if(H[i][j]){c.beginPath();c.moveTo(...P(X0+i*C,Z0+j*C) as [number,number]);c.lineTo(...P(X0+(i+1)*C,Z0+j*C) as [number,number]);c.stroke();}
  c.fillStyle='#4f7a32';c.beginPath();c.arc(...P(.3,ZC-.2) as [number,number],26,0,7);c.fill();c.fillStyle='#c0392b';c.beginPath();c.arc(...P(0,Z0+N*C+.9) as [number,number],11,0,7);c.fill();c.strokeStyle='#6b5a3c';c.lineWidth=6;c.strokeRect(8,8,s-16,s-16);}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const board=new T.Mesh(new T.PlaneGeometry(1.2,1.2),new T.MeshStandardMaterial({map:t,roughness:.8}));board.position.set(mapAt[0],1.05,mapAt[1]+.06);g.add(board);wood.box(mapAt[0],1.05,mapAt[1]+.005,1.32,1.32,.09);}
 bench(wood,iron,4.4,16.4,Math.PI-.15);bench(wood,iron,7.6,15.4,Math.PI-.5);postLamp(wood,iron,glow,-2.3,14.4,Math.PI/2);postLamp(wood,iron,glow,2.3,14.4,-Math.PI/2);
 // ---- The ground: grass paths worn bare where many feet go, gravel in front; lavender along the outer hedge.
 g.add(meadow(22.1,`vec2 q=p-vec2(0.,${ZC.toFixed(2)});float inside=step(abs(q.x),${(N*C/2).toFixed(2)})*step(abs(q.y),${(N*C/2).toFixed(2)});float court=smoothstep(3.4,2.6,length(q));float yard=smoothstep(1.,.8,length((p-vec2(0.,16.))/vec2(7.,3.6)));float lane=smoothstep(1.4,1.,abs(p.x))*step(12.,p.y);return max(max(inside*.42,court*.6),max(yard,lane));`,undefined,32,96));
 const out=(x:number,z:number)=>Math.abs(x)>N*C/2+.7||Math.abs(z-ZC)>N*C/2+.7,lav:[number,number,string,number][]=[];for(let x=X0+.3;x<-X0-.2;x+=.35)if(Math.abs(x)>1.5)for(const dz of [.75,1.05])for(let k=0;k<3;k++)lav.push([x+(r()-.5)*.25,Z0+N*C+dz+(r()-.5)*.2,r()<.8?'#6a4fae':'#8166c0',.4+r()*.14]);
 g.add(spikes(lav),blooms(scatter(240,16,22,(x,z)=>out(x,z)&&Math.hypot(x,z-16)>5,6).map(([x,z],i)=>[x,z,i%4?'#f6f3ea':'#f2c41c',1] as [number,number,string,number])));
 const grass:[number,number,number][]=[];for(const [x,z] of scatter(520,0,22,(x,z)=>out(x,z)&&Math.hypot(x,z-16)>4.5,3))grass.push([x,z,.2+r()*.3]);g.add(tufts(grass,.15));
 g.add(hedge.mesh(clipped('#3a5a24')),wood.mesh(planks({color:'#8f7a60',wide:.16,worn:.3,bare:'#a39a8a'})),iron.mesh(new T.MeshStandardMaterial({color:'#2e2c2b',roughness:.55,metalness:.7})),glow.mesh(lampGlass(),false));
 return {group:g};}
