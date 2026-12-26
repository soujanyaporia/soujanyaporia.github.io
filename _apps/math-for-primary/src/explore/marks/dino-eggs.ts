import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,shining} from '../stuff';
import {barkOf,bush,foliage,grow} from '../trees';
import {fernClump,petalsOf} from '../blooms';
import {Rock,TAU,blend,firerock,ink,lash,log,mix,noise,rope,rough,ss,stones,wood,type Tint} from './fire-kit';
import {bar,guard,hip,straw,timber} from './islands-kit';
import {many,spot} from './turned';

/**
 * The Egg Nursery: under a wide thatched roof on eight tree trunks lies a bed of warm sand with five nests of mud, twigs and fern. The
 * eggs are as long as a child's arm and longer, each kind with its own speckles. Copper lamps keep them warm. One egg stirs now and
 * then: something inside is nearly ready. Front looks to +z; metres.
 */
const HX=6.6,HZ=5,CZ=-2.6;
/** The nests: middle, width of the hollow, number of eggs, their length, their kind. */
const NESTS:[x:number,z:number,r:number,eggs:number,long:number,kind:number][]=[[0,-.5,1.02,5,.72,0],[-3.7,-1.4,.9,5,.56,1],[3.7,-1.1,.94,4,.68,2],[-2,-5,.92,6,.5,2],[2.3,-4.9,1.02,4,.8,1]];
const sandy=(x:number,z:number)=>ss(1.08,.94,Math.hypot((x/HX)**4,((z-CZ)/HZ)**4)**.25);
const bed=(x:number,z:number)=>{const s=sandy(x,z);let y=.08+.13*noise(x*.35,2,z*.35)*ss(2,4,Math.abs(x)+Math.max(0,3-z));y=mix(y,.3+.09*rough(x*.7,3,z*.7,3)+.012*Math.sin((x*.8+z*2.2+rough(x*.8,1,z*.8,2)*2.4)*5),s);for(const [a,b,r] of NESTS){const d=Math.hypot(x-a,z-b)/r;if(d<2)y+=.3*Math.exp(-(((d-1.08)/.24)**2))*(1+.35*rough(x*4,2,z*4,2))-.1*ss(1,.4,d);}return y;};
/** An egg one metre long, lying on its side along x: blunt at one end. */
function shell(){const m=new Mason();m.sheet(28,36,(i,j)=>{const a=i/28*Math.PI,b=j/36*TAU,x=-Math.cos(a)*.5,r=.355*Math.sin(a)**.94*(1-.14*Math.cos(a)*-1);return [x,Math.cos(b)*r,Math.sin(b)*r];},(i,j)=>[j/36,i/28],true);return m.mesh(new T.MeshBasicMaterial()).geometry;}
/** Speckles, blotches and fine pores, painted for a ball; closer together at the blunt end. */
function speckled(base:string,spots:string[],seed:number,big:number){const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d')!,h=(i:number,k:number)=>noise(i*1.37+seed,k*3.1,seed*2.3);let seq=seed*7919;const R=()=>(seq=(seq*16807)%2147483647)/2147483647;c.fillStyle=base;c.fillRect(0,0,W,H);for(let i=0;i<500;i++){c.globalAlpha=.05;c.fillStyle=i%2?'#ffffff':'#6a4a30';const x=R()*W,y=R()*H,r=10+50*h(i,2);for(const o of [-W,0,W]){c.beginPath();c.ellipse(x+o,y,r*1.4,r,h(i,3)*6,0,7);c.fill();}}
 for(let i=0;i<2600;i++){const y=Math.acos(1-2*R()**.85)/Math.PI*H,wide=1/Math.max(.12,Math.sin(y/H*Math.PI)),q=R(),s=(i%17===0?big*(5+9*q):i%4===0?2.2+3*q:.8+1.4*q),x=R()*W;c.globalAlpha=i%17===0?.55:.75;c.fillStyle=spots[i%spots.length];for(const o of [-W,0,W]){if(x+o<-60||x+o>W+60)continue;c.beginPath();for(let k=0;k<9;k++){const a=k/9*TAU,r=s*(.65+.6*h(i*3+k%9,k));const X=x+o+Math.cos(a)*r*wide,Y=y+Math.sin(a)*r;k?c.lineTo(X,Y):c.moveTo(X,Y);}c.fill();}}
 c.globalAlpha=1;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.46,envMapIntensity:.8});}
export function eggs():Moving{const g=new T.Group(),rock=new Rock(),sand=new Rock(),R=13.5;
 // ---- The clearing: grass with a trodden path; the sand bed is a finer net of its own.
 rock.sheet(44,120,(i,j)=>{const a=j/120*TAU,r=R*(i/44)**.8,x=Math.sin(a)*r,z=Math.cos(a)*r;return [x,Math.min(bed(x,z),.3)-.22*ss(.4,.9,sandy(x,z)),z];},(_i,_j,p)=>{const a=noise(p[0]*.5,4,p[2]*.5),b=noise(p[0]*1.9,4,p[2]*1.9),way=ss(2.6,1.5,Math.abs(p[0])+(a-.5)*1.4)*ss(1,2.4,p[2]);return blend(blend(ink('#3f4d20'),ink('#69723a'),b),blend(ink('#86705a'),ink('#a8927a'),b),way*.9);});
 sand.sheet(150,190,(i,j)=>{const x=(j/190*2-1)*(HX+.35),z=CZ+(i/150*2-1)*(HZ+.35);return [x,bed(x,z)-.4*ss(.35,0,sandy(x,z)),z];},(_i,_j,p):Tint=>{let k=.78+.4*noise(p[0]*2.3,1,p[2]*2.3)+.16*noise(p[0]*9,2,p[2]*9),mud=0;for(const [a,b,r] of NESTS){const d=Math.hypot(p[0]-a,p[2]-b)/r;mud=Math.max(mud,ss(1.5,1.2,d)*(.75+.5*(noise(p[0]*5,3,p[2]*5)-.5)));}const c=blend(ink('#c4a270',k),ink('#8f6b48',k),mud*.85);for(const [a,b] of NESTS)c[3]=Math.max(c[3],.34*Math.exp(-(((p[0]-a)**2+(p[2]-b)**2)/2.6)));return c;});
 // ---- Logs round the sand, trunks that carry the roof, stones at the corners.
 const edge:[V3,V3][]=[[[-HX,.24,CZ+HZ],[-1.6,.24,CZ+HZ+.12]],[[1.6,.24,CZ+HZ+.12],[HX,.24,CZ+HZ]],[[-HX-.1,.24,CZ-HZ],[-HX,.24,CZ+HZ]],[[HX+.1,.24,CZ+HZ],[HX,.24,CZ-HZ]],[[HX,.24,CZ-HZ-.1],[-HX,.24,CZ-HZ]]];edge.forEach(([a,b],i)=>log(rock,a,b,.21,.17,i*3+2,{sides:16}));
 const H=3.5,posts:[number,number][]=[];for(const x of [-6.1,-2.3,2.3,6.1])for(const z of [CZ-HZ+.45,CZ+HZ-.35])posts.push([x,z]);posts.forEach(([x,z],i)=>log(rock,[x,.05,z],[x+.05*Math.sin(i*3),H,z],.21,.17,i*2.1+30,{sides:16}));for(const z of [CZ-HZ+.45,CZ+HZ-.35])log(rock,[-6.9,H-.12,z],[6.9,H-.06,z],.17,.14,z+51,{sides:14});for(const x of [-6.1,6.1])log(rock,[x,H+.1,CZ-HZ-.2],[x,H+.12,CZ+HZ+.25],.15,.13,x+61,{sides:14});
 const S=stones(5,6,31);for(const [x,z,k] of [[-7.6,2.6,.8],[7.5,2.9,.7],[-8.3,1.6,.5],[-7.8,-7.6,.9],[7.9,-7.4,1],[8.4,1.9,.45],[-3.3,4.4,.36],[3.4,4.9,.4]] as const)rock.put(S[Math.abs(Math.round(x*3))%5],spot(x,.06+k*.2,z,[k,k*.8,k*1.1],x,.2,.1),(_p,up)=>blend(ink('#6e6458'),ink('#55632f'),.7*ss(.6,.95,up[1])));
 const plain=firerock();g.add(rock.mesh(plain.mat));g.add(sand.mesh(firerock({soft:true,glow:'#ffa860'}).mat,false));
 // ---- The roof: thatch on rafters, ropes at every joint.
 const thatch=new Mason(),poles=timber(.1),cord=new Mason();hip(thatch,0,CZ,H-.12,HX+1.35,HZ+1.3,3.5,{thick:.3,top:.12});
 const HW=HX+1.35,HD=HZ+1.3,under=(k:number,a:number,o=0):V3=>{const c=Math.cos(a),q=Math.sin(a),e=1/(Math.abs(c)**7+Math.abs(q)**7)**(1/7),rz=(HD-.16)*(1-k)**1.18+.05,rx=rz+(HW-HD);return [c*e*rx,H-.1+3.5*k**1.12-o,CZ+q*e*rz];},ceiling=new Mason();ceiling.sheet(12,56,(i,j)=>under(i/12*.98,j/56*TAU),(i,j)=>[j*.62,i*.42],true);
 for(let i=0;i<32;i++){const a=i/32*TAU;for(let s=0;s<5;s++)bar(poles,under(s*.18,a,.06),under((s+1)*.18+.01,a,.06),.075,.09);}for(const k of [.22,.46,.68])for(let i=0;i<40;i++)bar(poles,under(k,i/40*TAU,.13),under(k,(i+1)/40*TAU,.13),.055,.055);
 for(const [x,z] of posts){lash(cord,[x,H-.42,z],[0,1,0],.2,4,.025);lash(cord,[x+.28,H-.1,z],[1,0,0],.19,3,.025);bar(poles,[x,H-.95,z],[x+(x>0?-.75:.75),H-.2,z],.1,.1);}
 // ---- Copper lamps on chains over the nests; a low rail, a basket of fern, a thermometer in the sand.
 const metal=new Mason(),glow=new Mason(),slim=timber(.05);for(const [x,z] of NESTS){const y=2.25;metal.rod([x,y+.3,z],[x,H+1.5,z],.012,5);metal.sheet(8,24,(i,j)=>{const k=i/8,a=j/24*TAU,r=.05+.3*Math.sin(k*1.45)**1.3;return [x+Math.sin(a)*r,y+.32-.34*k,z+Math.cos(a)*r];},(i,j)=>[j*.1,i*.05],false);metal.sheet(8,24,(i,j)=>{const k=i/8,a=j/24*TAU,r=.04+.295*Math.sin(k*1.45)**1.3;return [x+Math.sin(a)*r,y+.31-.33*k,z+Math.cos(a)*r];},(i,j)=>[j*.1,i*.05],true);glow.rod([x,y-.02,z],[x,y+.14,z],.075,12,.05);glow.sheet(4,12,(i,j)=>{const b=i/4*Math.PI/2,a=j/12*TAU;return [x+Math.sin(a)*Math.sin(b)*.075,y-.02-Math.cos(b)*.075,z+Math.cos(a)*Math.sin(b)*.075];},(i,j)=>[j,i],true);}
 guard(slim,[[-HX+.3,.1,CZ+HZ+.75],[-2,.1,CZ+HZ+.85]],{high:.75,gap:1.5,w:.08});guard(slim,[[2,.1,CZ+HZ+.85],[HX-.3,.1,CZ+HZ+.75]],{high:.75,gap:1.5,w:.08});
 for(const [x,z] of [[1.35,-1.9],[-4.9,-2.5]] as const){slim.rod([x,.2,z],[x,.95,z],.018,6);slim.box(x,1.05,z,.12,.34,.03);metal.box(x,1.05,z+.018,.03,.26,.01);}
 {const x=-5.4,z=4,y=bed(x,z);for(let k=0;k<7;k++)lash(cord,[x,y+.05+k*.055,z],[0,1,0],.24+.012*k,1.1,.03);slim.rod([x,y,z],[x,y+.04,z],.24,16);}
 // ---- Twigs and dry fern woven round the hollows.
 const twig=timber(.03);for(const [a,b,r] of NESTS)for(let i=0;i<120;i++){const n=(k:number)=>noise(i*1.7+a,k*2.3,b+k),t=i/120*TAU*4+n(1),d=r*(1.02+.34*(n(2)-.35)),x=a+Math.sin(t)*d,z=b+Math.cos(t)*d,l=.12+.24*n(3),q=t+Math.PI/2+(n(4)-.5)*1.1,y=bed(x,z)+.015+.07*n(5),dy=(n(6)-.4)*.14;twig.rod([x-Math.sin(q)*l,y-dy,z-Math.cos(q)*l],[x+Math.sin(q)*l,y+dy,z+Math.cos(q)*l],.005+.007*n(7),4,.004);}
 const add=(m:Mason,k:T.Material,s=true)=>g.add(m.mesh(k,s));add(thatch,straw('#a68f66'));add(poles,wood());add(slim,wood());add(twig,laid('plaster',.5,'#8d6d4a',.95));add(ceiling,straw('#8a744f'));add(cord,rope());add(metal,new T.MeshStandardMaterial({color:'#a5643c',roughness:.42,metalness:.75}));add(glow,shining('#ffae5e',1.8,.5),false);
 // ---- The eggs, half sunk in the sand and leaning on each other.
 const geo=shell(),kinds=[speckled('#e6dcc2',['#5b4632','#7d6345','#3f3226'],3,1),speckled('#b9c4b0',['#4a5140','#6b5a40','#39402f'],7,.7),speckled('#d9b793',['#7a3f26','#98583a','#54301f'],11,1.3)],sets:[T.Matrix4,number][][]=[[],[],[]],stir=new T.Group();
 for(const [a,b,r,n,L,kind] of NESTS)for(let i=0;i<n;i++){const t=i/n*TAU+a,mid=n>4&&i===n-1&&a!==0?0:1,d=mid*(r*.5),x=a+Math.sin(t)*d,z=b+Math.cos(t)*d,size=L*(.93+.14*noise(i,a,b)),y=bed(x,z)+size*.25,up=.35+.75*noise(i*2.1,a+1,b);if(a===0&&i===1){const e=new T.Mesh(geo,kinds[kind]);e.castShadow=e.receiveShadow=true;e.scale.setScalar(size);e.rotation.set(.3,t+1.2,1.15,'YXZ');e.position.y=size*.36;stir.position.set(x,y-size*.36,z);stir.add(e);continue;}sets[kind].push([spot(x,y,z,size,t+1.2,.3*i,up),i]);}
 sets.forEach((l,k)=>{const o=many(g,geo,kinds[k],l.map(q=>q[0]));l.forEach((q,i)=>o.setColorAt(i,new T.Color().setHSL(.09,.12,.86+.12*noise(q[1]*2.2,k,1))));});g.add(stir);
 // ---- Ferns and trees round the clearing.
 const ferns:T.Matrix4[]=[],shrubs:T.Matrix4[]=[],tall:T.Matrix4[]=[];for(let i=0;i<70;i++){const a=noise(i*1.37,3,3)*TAU*1.7,r=8.8+4*noise(i*2.71,5,1),x=Math.sin(a)*r,z=Math.cos(a)*r;if((Math.abs(x)<3.4&&z>0)||(Math.abs(x)<8&&z>-8.6&&z<3.4))continue;(i%3?shrubs:ferns).push(spot(x,.06,z,(i%3?.5:.95)+.5*noise(i,9,4),i*1.9));}for(const [x,z,k] of [[-2.9,6.2,.8],[3,6.6,.85],[-7.3,3.8,1.1],[7.2,4,1.1]] as const)ferns.push(spot(x,.08,z,k,x));for(const [x,z,k] of [[-10.6,-5.4,.75],[10.7,-5,.78],[-4,-11.4,.72],[4.6,-11.2,.7],[11.6,3.4,.6],[-11.7,3.8,.6]] as const)tall.push(spot(x,0,z,k,x*2));
 many(g,bush().leaves[1],foliage('bush'),shrubs);many(g,fernClump()[2],petalsOf(),ferns,false);const tr=grow('twist');many(g,tr.leaves[1],foliage('leaf'),tall);many(g,tr.bark![1],barkOf(),tall);
 /* It rocks a little, rests, and rocks again. */return {group:g,tick:t=>{const k=((t%9)+9)%9,q=ss(0,.8,k)*ss(4.2,3,k)+.35*ss(5.6,6,k)*ss(7.4,6.6,k);stir.rotation.set(.05*Math.sin(t*5.3+1)*q,.06*Math.sin(t*2.1)*q,.11*Math.sin(t*6.1)*q);}};}
