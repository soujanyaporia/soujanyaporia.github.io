import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {petalsOf} from '../blooms';
import {many,meru,noise,spot,type Temple} from './turned';
import {hip} from './islands-kit';
import {running} from './wilds-kit';
import {Bamboo,Ink,blades,TAU,add,calm,dip,flag,grass,palmFibre,glowing,shade,hung,lampStone,curl,painted,plants,soft,stony} from './bali-kit';

/**
 * Rice terraces on a hillside. Nine basins lie one above the other, each held by a curved bank of earth and grass with a small dyke on
 * top. Some basins are still mirrors of water with young rice in rows, some stand deep green, some are golden. A stone path climbs
 * between them to a thatched field hut; bamboo pipes bring the water down from basin to basin. Front looks to +z; metres.
 */
const N=9,CZ=-17,RISE=[.42,.5,.62,.74,.86,.96,1.06,1.16,1.26],TOP=RISE.reduce<number[]>((l,h)=>[...l,(l[l.length-1]??0)+h],[]);
/** From the middle of the hill outward: how far the foot of bank k lies in the direction t (0 is the front). */
const EDGE=new Map<number,number>();
function edge(t:number){const q=Math.round(t*1e4);let v=EDGE.get(q);if(v===undefined){const s=Math.sin(t)/28,c=Math.cos(t)/23.5,o=(CZ+5)/23.5,A=s*s+c*c,B=o*c;v=(-B+Math.sqrt(B*B-A*(o*o-1)))/A;EDGE.set(q,v);}return v;}
const reach=(k:number,t:number)=>edge(t)*(1-k*.093+.02*Math.sin(3*t+k*.42)+.017*Math.sin(5*t-k*.55+1)+.008*Math.sin(9*t+k));
const at=(t:number,r:number,y:number):V3=>[Math.sin(t)*r,y,CZ+Math.cos(t)*r];
/** The path climbs a little to the left. */
const PATH=(k:number)=>-.02-.035*k+.03*Math.sin(k*1.1);
/** Dykes across the basins: where one field ends and the next begins. */
const CUTS=(k:number)=>[-1.62+.1*Math.sin(k*2),-.72+.13*Math.sin(k*1.7+1),PATH(k),.62+.12*Math.sin(k*2.3),1.5+.1*Math.sin(k*1.3)];
type Field='mirror'|'young'|'green'|'gold';
const KIND=(k:number,f:number):Field=>k===0?(['young','mirror','young','mirror'] as const)[f]??'young':(['green','young','mirror','gold','green','young','gold'] as const)[(k*3+f*2)%7];
const HK=4,HP=at(PATH(4)-.02,reach(4,PATH(4)-.02)-3.1,0),HX=HP[0]+.1,HZ=HP[2],HY=TOP[HK],SP=at(.17,reach(3,.17)-2.3,TOP[3]),SX=SP[0],SZ=SP[2];
export function terraces():Moving{const g=new T.Group(),bank=new Ink(),mud=bank,water=new Ink(),stones=new Ink(),thatch=new Ink(),cloth=new Ink(),glow=new Ink(),flow=new Ink(),cane=new Bamboo(),curls:T.Matrix4[]=[],M=112;
 // ---- The banks: a ragged foot, a leaning face of earth with grass, a dyke on top; then the mud under the water.
 const GRASS=new T.Color('#86a656'),EARTH=new T.Color('#7d6f60'),LUSH=new T.Color('#5f8a48'),c1=new T.Color();
 for(let k=0;k<N;k++){const y0=k?TOP[k-1]:0,y1=TOP[k],h=y1-y0,P:[number,number][]=[[.05,-.3],[.0,.05],[-.05,h*.35],[-.12,h*.72],[-.16,h+.05],[-.24,h+.15],[-.46,h+.16],[-.58,h+.03],[-.72,h-.2]];
  bank.sheet(P.length-1,M,(i,j)=>{const t=j/M*TAU,n=noise(Math.sin(t)*14+k*7,i*.7,Math.cos(t)*14)-.5,lump=i&&i<5?n*.28:n*.07;return at(t,reach(k,t)+P[i][0]*(1+k*.05)+lump,y0+P[i][1]+(i>3&&i<7?n*.05:0));},(i,j)=>[j/M*edge(0)*5,y0+i*.2],true);
  bank.tint((x,y,z,c)=>{const q=noise(x*1.1,y*3,z*1.1),up=(y-y0)/h;c.copy(EARTH).lerp(LUSH,soft(.3,.6,q)*.85);c.lerp(GRASS,soft(.75,1.05,up));c.multiplyScalar(.62+.5*soft(-.1,.7,up)+.2*(q-.5));});
  mud.sheet(k===N-1?5:1,M,(i,j)=>{const t=j/M*TAU,r1=k===N-1?reach(k,t)*(1-i/5)-.5*(i<5?1:0):i?reach(k+1,t)-.02:reach(k,t)-.5;return at(t,Math.max(0,r1),k===N-1?y1+.09+.5*(i/5)*noise(i,1,2):y1-.14);},(i,j)=>{const t=j/M*TAU,r=reach(k,t)-i*3;return [Math.sin(t)*r,Math.cos(t)*r];},true);
  mud.tint((x,_y,z,c)=>c.copy(k===N-1?GRASS:EARTH).multiplyScalar(k===N-1?.75:.5+.3*noise(x,1,z)));
  if(k<N-1)water.sheet(1,M,(i,j)=>{const t=j/M*TAU;return at(t,i?reach(k+1,t)-.02:reach(k,t)-.5,y1);},(i,j)=>{const t=j/M*TAU,r=reach(i?k+1:k,t);return [Math.sin(t)*r,Math.cos(t)*r];},true);
  /* Small dykes between the fields. */if(k<N-1)CUTS(k).forEach((t,f)=>{if(f===2)return;const r0=reach(k,t)-.35,r1=reach(k+1,t)-.05,n=8;bank.sheet(n,4,(i,j)=>{const r=r0+(r1-r0)*i/n,u=(j/4*2-1)*.34,b=[-.2,.1,.15,.1,-.2][j],p=at(t,r,y1+b+.03*noise(r*2,k,f));return [p[0]+Math.cos(t)*(u+.12*Math.sin(r*1.3+k)),p[1],p[2]-Math.sin(t)*(u+.12*Math.sin(r*1.3+k))];},(i,j)=>[i*.4,j*.2],true);bank.tint((x,y,z,c)=>c.copy(EARTH).lerp(GRASS,.55+.4*noise(x*2,y,z*2)).multiplyScalar(y>y1?.95:.6));});}
 // ---- The rice, tuft by tuft in rows that follow the banks.
 const rice:T.Matrix4[]=[],ink:T.Color[]=[],INK={mirror:'#8fc04a',young:'#86bb45',green:'#5f9a30',gold:'#c9ae45'},near=(t:number,l:number[],r:number,w:number)=>l.some(u=>Math.abs(t-u)*r<w);
 for(let k=0;k<N-1;k++){const cuts=CUTS(k);let row=0;for(let u=.62;u<9;u+=k<3?.45:.55,row++){const n=Math.round(edge(0)*(1-k*.09)*3.9/(k<3?.43:.55));for(let i=0;i<n;i++){const t=-1.95+3.9*(i+.5*(row%2))/n,r=reach(k,t)-u;if(r<reach(k+1,t)+.34)continue;const f=cuts.filter(v=>v<t).length,kind=KIND(k,f>2?f-1:f);
   if(near(t,[PATH(k)],r,1.35)||k===4&&Math.hypot(Math.sin(t)*r-HX,CZ+Math.cos(t)*r-HZ)<3.1||k===3&&Math.hypot(Math.sin(t)*r-SX,CZ+Math.cos(t)*r-SZ)<1.7||near(t,cuts.filter((_,e)=>e!==2),r,.5))continue;if(kind==='mirror'&&(row%2||i%2))continue;if(kind==='mirror'&&noise(Math.sin(t)*r*.2,k,Math.cos(t)*r*.2)<.42)continue;
   const p=at(t,r,TOP[k]-.03),q=noise(p[0]*3,k,p[2]*3),s={mirror:.85,young:1.15,green:1.75,gold:1.9}[kind];if(Math.hypot(p[0],p[2])>31)continue;rice.push(spot(p[0]+(q-.5)*.12,p[1],p[2]+(noise(p[2]*3,k,p[0]*3)-.5)*.12,[s*1.25,s*(.85+.35*q),s*1.25],i*2.4));ink.push(c1.set(INK[kind]).multiplyScalar(.85+.35*noise(p[0]*.5,k,p[2]*.5)).clone());}}}
 /* Wild grass on every dyke and down the banks. */for(let i=0;i<760;i++){const k=i%8,t=-1.9+3.8*((i*.618034)%1),low=i%3===0;if(Math.abs(t-PATH(k))*reach(k,t)<1.2)continue;const p=at(t,reach(k,t)-(low?.12:.28+.14*noise(i,3,3)),(k?TOP[k-1]:0)+RISE[k]*(low?.3+.5*noise(i,1,7):1)+(low?0:.12)),q=.8+.7*noise(i,2,2);rice.push(spot(p[0],p[1],p[2],[q*1.5,q*.8,q*1.5],i*1.7,low?.7*Math.cos(t):0,low?-.7*Math.sin(t):0));ink.push(c1.set('#6f9a35').multiplyScalar(.7+.5*noise(i,4,4)).clone());}
 {const o=many(g,blades(),petalsOf(),rice,false);ink.forEach((c,i)=>o.setColorAt(i,c));}
 // ---- The path: flat stones up to the hill, raised ways through the basins, stone steps over every bank.
 for(let z=30.6,i=0;z>reach(0,PATH(0))+CZ+.7;z-=.86,i++)for(const e of [-1,1])flag(stones.ink('#e6dfd0',1.15+.25*noise(i,e,1)),e*.62+.1*Math.sin(i*2.1)+Math.sin(PATH(0))*(31-z)*.6,.1+.012*noise(i,e,7),z,.56,.38,i*3+e,.16);
 const wayAt=(k:number,r:number,u:number,y:number):V3=>{const t=PATH(k),p=at(t,r,y);return [p[0]+Math.cos(t)*u,p[1],p[2]-Math.sin(t)*u];};
 for(let k=0;k<5;k++){const t=PATH(k),R=reach(k,t),y0=k?TOP[k-1]+.17:.06,y1=TOP[k]+.17,n=Math.max(3,Math.round((y1-y0)/.17)),d=.33,r0=R-.5+n*d;for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+1)/n,p=wayAt(k,r0-d*(i+.5),0,0);stones.ink('#e6dfd0',1.15+.24*noise(i,k,3));stones.box(p[0]+.03*Math.sin(i*4),y-.45,p[2],1.62+.1*noise(i,k,9),.9,d+.05,t);}
  for(const e of [-1,1])for(let i=0;i<=n;i+=2){const p=wayAt(k,r0-d*i,e*1.02,0);flag(stones.ink('#d2cbba',1.05+.3*noise(i,k,e)),p[0],y0+(y1-y0)*Math.min(1,i/n+.12)+.12,p[2],.24,.34,i+k*7,.6);}
  /* The way to the next bank. */if(k<4){const r1=reach(k+1,PATH(k+1))-.5+Math.max(3,Math.round(RISE[k+1]/.17))*.33,a=wayAt(k,R-.42,0,0),b=wayAt(k+1,r1-.2,0,0),L=Math.hypot(b[0]-a[0],b[2]-a[2]),dx=(b[0]-a[0])/L,dz=(b[2]-a[2])/L,m=Math.max(3,Math.ceil(L/.8));bank.sheet(m,6,(i,j)=>{const u=(j/6*2-1),q=i/m,w=[1.42,1.2,1.02][Math.min(j,6-j)]??0,h=[-.24,.02,.12,.13][Math.min(j,6-j)],x=a[0]+(b[0]-a[0])*q-dz*w*Math.sign(u),z=a[2]+(b[2]-a[2])*q+dx*w*Math.sign(u);return [x+.06*Math.sin(i*2+j),TOP[k]+h+.02,z];},(i,j)=>[i*.8,j*.4],true);bank.tint((x,y,z,c)=>c.copy(EARTH).lerp(GRASS,.3+.6*noise(x*2,1,z*2)).multiplyScalar(y>TOP[k]?1:.6));
   for(let i=0;i<Math.floor(L/.72);i++){const q=(i+.5)*.72;flag(stones.ink('#e6dfd0',1.15+.25*noise(i,k,5)),a[0]+dx*q+.1*Math.sin(i*2.7),TOP[k]+.18,a[2]+dz*q,.6,.32,i+k*11,.12);}}}
 // ---- The field hut on posts of bamboo, on the broad terrace where the path ends.
 bank.sheet(5,40,(i,j)=>{const a=-j/40*TAU,r=[2.95,2.75,2.5,1.7,.9,0][i],k=1/(Math.abs(Math.cos(a))**4+Math.abs(Math.sin(a))**4)**.25;return [HX+Math.cos(a)*r*k*1.08,HY+[-.22,.08,.16,.17,.17,.17][i],HZ+Math.sin(a)*r*k];},(i,j)=>[i*.5,j*.4],true);bank.tint((x,_y,z,c)=>c.copy(EARTH).lerp(GRASS,.25+.5*noise(x,2,z)).multiplyScalar(1.05));
 {const F=HY+.95,E=HY+2.95,W=1.55,D=1.25;for(const x of [-W,W])for(const z of [-D,D]){cane.pole([HX+x,HY,HZ+z],[HX+x*.97,E+.1,HZ+z*.97],.062,1);flag(stones.ink('#b8b2a2'),HX+x,HY+.24,HZ+z,.24,.24,x+z*3,.24);for(const [y,d] of [[F-.1,[1,0,0]],[E-.02,[1,0,0]],[E-.02,[0,0,1]]] as [number,V3][])cane.lash([HX+x*.985,y,HZ+z*.985],d,.075,.13);}
  for(const z of [-D,0,D])cane.pole([HX-W-.3,F-.1,HZ+z],[HX+W+.3,F-.1,HZ+z],.05,1);for(const x of [-W,W])cane.pole([HX+x,E,HZ-D-.45],[HX+x,E,HZ+D+.45],.05,1);for(const z of [-D,D])cane.pole([HX-W-.45,E+.08,HZ+z],[HX+W+.45,E+.08,HZ+z],.05,1);
  for(let i=0;i<26;i++)cane.pole([HX-W-.1+i*(2*W+.2)/25,F-.02,HZ-D-.15],[HX-W-.1+i*(2*W+.2)/25,F-.02,HZ+D+.15],.032,i%5===0?2:1);
  /* Low rail, a mat, two cushions, a water jar. */for(const [a,b] of [[[-W,-D],[W,-D]],[[-W,-D],[-W,D]],[[W,-D],[W,D]]] as [number,number][][])for(const y of [.32,.6])cane.pole([HX+a[0],F+y,HZ+a[1]],[HX+b[0],F+y,HZ+b[1]],.03,1);cloth.ink('#c9b27a').box(HX,F+.03,HZ,2.1,.025,1.6);for(const [x,c] of [[-.55,'#9c3f2c'],[.5,'#d9a13a']] as const){cloth.ink(c);cloth.sheet(6,16,(i,j)=>{const a=j/16*TAU,b=-Math.PI/2+i/6*Math.PI,k=1/(Math.abs(Math.cos(a))**5+Math.abs(Math.sin(a))**5)**.2;return [HX+x+Math.cos(a)*Math.cos(b)**.6*.25*k,F+.12+Math.sin(b)*.08,HZ-.3+Math.sin(a)*Math.cos(b)**.6*.25*k];},(i,j)=>[i*.05,j*.05]);}
  hip(thatch,HX,HZ,E+.12,2.3,2.0,1.5,{thick:.2,top:.1});for(let i=0;i<9;i++){const x=-2+i*.5;for(const e of [-1,1])cloth.ink('#a8884e').rod([HX+x,E+.12,HZ+e*1.9],[HX+x*.35,E+1.2,HZ],.022,5);}
  /* Ladder to the floor. */for(const e of [-.3,.3])cane.pole([HX+e,HY+.12,HZ+D+.85],[HX+e,F+.5,HZ+D+.1],.04,1);for(let i=0;i<4;i++)cane.pole([HX-.38,HY+.36+i*.2,HZ+D+.74-i*.17],[HX+.38,HY+.36+i*.2,HZ+D+.74-i*.17],.028,1);
  glow.box(HX+W-.05,E-.42,HZ+D+.02,.16,.24,.16);cloth.ink('#3a2c20').rod([HX+W-.05,E-.3,HZ+D+.02],[HX+W-.05,E,HZ+D+.02],.008,4);for(const y of [-.56,-.28])cloth.box(HX+W-.05,E+y,HZ+D+.02,.21,.03,.21);}
 // ---- Bamboo pipes: the water runs from basin to basin through split canes on forked rests.
 const spout=(k:number,t:number,L:number)=>{const r=reach(k,t),y=TOP[k]+.12,a=at(t,r+.15-L*.5,y+.12),b=at(t,r+L*.5,y-.1),n=10,s:V3=[Math.cos(t),0,-Math.sin(t)];cloth.ink('#a08a4c');for(const [q,f] of [[.085,false],[.07,true]] as const)cloth.sheet(n,8,(i,j)=>{const u=i/n,h=Math.PI+j/8*Math.PI;return [a[0]+(b[0]-a[0])*u+s[0]*Math.cos(h)*q,a[1]+(b[1]-a[1])*u+Math.sin(h)*q,a[2]+(b[2]-a[2])*u+s[2]*Math.cos(h)*q];},(i,j)=>[j*.03,i*L/n],f);
  flow.sheet(1,2,(i,j)=>{const u=i,o=(j-1)*.06;return [a[0]+(b[0]-a[0])*u+s[0]*o,a[1]+(b[1]-a[1])*u-.015,a[2]+(b[2]-a[2])*u+s[2]*o];},(i,j)=>[j/2*.3,1-i*.4]);const drop=b[1]-(k?TOP[k-1]:0),dir=[Math.sin(t),Math.cos(t)];flow.sheet(8,3,(i,j)=>{const q=i/8,o=(j/3-.5)*.11*(1+q*.5),f=.34*q;return [b[0]+dir[0]*f+s[0]*o,b[1]-.015-drop*q*q,b[2]+dir[1]*f+s[2]*o];},(i,j)=>[j/3*.4,.6-q8(i)*.6]);
  for(const u of [.42,.85]){const p:V3=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u],lo=u>.6?(k?TOP[k-1]-.1:0):TOP[k]-.1;for(const e of [-1,1])cane.pole([p[0]+s[0]*e*.2,lo,p[2]+s[2]*e*.2],[p[0]-s[0]*e*.13,p[1]+.12,p[2]-s[2]*e*.13],.026,2);cane.lash([p[0],p[1]-.1,p[2]],[0,1,0],.05,.08);}};
 const q8=(i:number)=>i/8;for(const [k,t,L] of [[1,.34,2.2],[2,-.42,2.2],[3,.4,2.3],[4,.3,2.4],[5,-.36,2.4],[1,-.95,2.2],[3,-1.05,2.2]] as const)spout(k,t,L);
 // ---- A small shrine of the rice goddess with a parasol, poles with cloth, lanterns by the path.
 const st=dip(stones,'#d6cfbe'),fib=new Ink(),wood=dip(cloth,'#7a4a2c'),gold=dip(cloth,'#d9a53a'),brick=dip(stones,'#b5664a'),temple:Temple={thatch:fib,wood,stone:st,gold,brick};{const p=SP;bank.sheet(4,28,(i,j)=>{const a=-j/28*TAU,r=[1.5,1.3,1.1,.6,0][i];return [p[0]+Math.cos(a)*r,p[1]+[-.2,.1,.16,.17,.17][i],p[2]+Math.sin(a)*r];},(i,j)=>[i*.4,j*.3],true);bank.tint((x,_y,z,c)=>c.copy(EARTH).lerp(GRASS,.4+.5*noise(x,2,z)));meru(temple,p[0],p[2],p[1]+.12,1,.82,.95);
  shade(cloth,p[0]+1.0,p[1]+.1,p[2]+.55,'#f0d27a',.92);shade(cloth,p[0]-1.0,p[1]+.1,p[2]+.55,'#f4efe0',.92);}
 for(const e of [-1,1]){lampStone(st,glow,curls,e*2.9,.04,reach(0,0)+CZ+.9,.5);const t=PATH(2)+e*.075,p=at(t,reach(2,t)-.42,TOP[2]+.12);lampStone(st,glow,curls,p[0],p[1],p[2],.5);}
 many(g,curl(),stony(),curls,false);
 for(const [k,t,c] of [[1,.55,'#f1ede0'],[2,-.6,'#e2b23a'],[4,.62,'#f1ede0'],[5,-.55,'#e2b23a'],[3,-.98,'#f1ede0']] as const){const p=at(t,reach(k,t)-.35,TOP[k]);cane.pole([p[0],p[1]-.1,p[2]],[p[0]+.12,p[1]+3.2,p[2]],.032,1);cloth.ink(c);hung(cloth,[p[0]+.14,p[1]+3.1,p[2]],[p[0]+.62,p[1]+3.12,p[2]+.05],1.9,1,.16);cane.pole([p[0]-.05,p[1]+3.1,p[2]],[p[0]+.7,p[1]+3.13,p[2]+.05],.016,1);}
 // ---- Palms on the dykes and the hill, wild green at the back and at the foot.
 const palm:T.Matrix4[]=[],shrub:T.Matrix4[]=[],fern:T.Matrix4[]=[],leaf:T.Matrix4[]=[],tree:T.Matrix4[]=[];for(const [k,u,t,s] of [[1,.35,1.02,.86],[2,.35,-1.15,.94],[4,.35,.74,.9],[5,.3,-.82,.98],[7,.4,.5,1.05],[8,.9,-.35,1.12],[8,1.4,.9,.95],[8,1.6,2.6,1.05],[5,.3,1.75,.9]] as const){const p=at(t,reach(k,t)-u,TOP[k]);palm.push(spot(p[0],p[1]-.05,p[2],s,t*5,.03,.05*Math.sin(t*7)));}
 for(let i=0;i<96;i++){const k=i%9,t=2.05+2.2*((i*.618)%1),p=at(t,reach(k,t)-.3,TOP[k]);shrub.push(spot(p[0],p[1]-.35,p[2],[.8+.4*noise(i,1,1),.7+.35*noise(i,2,2),.8],i*2.1));if(i%4===0)leaf.push(spot(p[0]*.96,p[1]-.1,p[2]+.3,.8+.3*noise(i,3,3),i));if(i%7===0)tree.push(spot(p[0],p[1]-.2,p[2],.62+.2*noise(i,5,5),i));}
 for(let i=0;i<22;i++){const k=i%8,t=-1.95+3.9*((i*.618)%1);if(Math.abs(t-PATH(k))<.09)continue;const p=at(t,reach(k,t)+.02,k?TOP[k-1]:0);fern.push(spot(p[0],p[1]-.02,p[2],.42+.32*noise(i,4,1),i*1.7));}
 for(let i=0;i<9;i++){const a=i*2.4,q=reach(8,a)*.55;shrub.push(...[spot(Math.sin(a)*q,TOP[8]+.1,CZ+Math.cos(a)*q,.8,a)]);if(i%3===0)tree.push(spot(Math.sin(a)*q,TOP[8],CZ+Math.cos(a)*q,.75,a));}
 for(const [x,z,s] of [[-6.4,20.6,.9],[7.2,20.2,.95],[-12.4,18.4,1.05],[13.8,17.8,1],[20.8,13.6,1.05],[-20.4,14,.95]] as const){leaf.push(spot(x,.02,z,s,x));shrub.push(spot(x+.9,.02,z+.3,.75,z),spot(x-1,.02,z+.1,.65,z*2));fern.push(spot(x+.2,.04,z+1,.8,x));}
 plants(g,{palm,bush:shrub,fern,leaf,tree,fine:1});
 // ---- Materials.
 const still=calm(),run=running();add(g,bank,stony('dirt',2.4,'#ffffff',.97));add(g,water,still.mat,false);add(g,stones,stony());add(g,thatch,grass());add(g,fib,palmFibre());add(g,cloth,painted());add(g,glow,glowing(),false);{const m=add(g,flow,run.mat,false)!;m.renderOrder=4;}cane.put(g);
 return {group:g,tick:t=>{still.tex.offset.set(t*.003,t*.004);run.time.value=t;}};}
