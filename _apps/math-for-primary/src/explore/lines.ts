import * as T from 'three';
import {paint} from '../game3d/real/kit';
import type {Life} from './life';
import {route,spots,type P2,type Region} from './plan';
import {D,draw,type Paintwork} from './props';
import {ROUTES} from './bigs';
import {rolled} from './motion';
import {Fleet,forgetStock,layout,type Placed,type Stock} from './rolling';
import {HIGH,lay} from './railway';
import {forgetStations,stationPosts,trainStation,tramStop,TRAM_POSTS} from './stations';
import type {Open} from './world';

/** Trams, buses and trains. Each line is a loop along the streets with stops; trains run on a bridge above the road. */
export type Means='tram'|'bus'|'train';
export interface Stop {at:P2;/** How far along the line. */s:number;name:string;dir:number}
export interface Line {id:number;kind:Means;ink:string;path:P2[];sum:number[];long:number;stops:Stop[];/** Which Singapore bus this is, or -1. */route:number}
const LANE:Record<Means,number>={tram:0,bus:2.8,train:0},TOP:Record<Means,number>={tram:11,bus:13,train:30};
/** Rails cannot turn on the spot: every corner of a tram or train line is rounded, as far as the streets on either side allow. */
function rounded(path:P2[],R:number):P2[]{const n=path.length,out:P2[]=[];for(let i=0;i<n;i++){const p=path[i],a=path[(i-1+n)%n],b=path[(i+1)%n],ax=p[0]-a[0],az=p[1]-a[1],bx=b[0]-p[0],bz=b[1]-p[1],la=Math.hypot(ax,az),lb=Math.hypot(bx,bz);if(la<.01||lb<.01){out.push(p);continue;}
  const turn=Math.acos(Math.max(-1,Math.min(1,(ax*bx+az*bz)/(la*lb))));/* A line that turns right back keeps its corner. */if(turn<.03||turn>2.6){out.push(p);continue;}
  const t=Math.min(R*Math.tan(turn/2),la*.45,lb*.45),S:P2=[p[0]-ax/la*t,p[1]-az/la*t],E:P2=[p[0]+bx/lb*t,p[1]+bz/lb*t],k=Math.max(3,Math.ceil(turn*t/Math.tan(turn/2)/1.2));for(let j=0;j<=k;j++){const f=j/k,g=1-f;out.push([g*g*S[0]+2*f*g*p[0]+f*f*E[0],g*g*S[1]+2*f*g*p[1]+f*f*E[1]]);}}return out;}
let all:Line[]|null=null;
/** A closed way through some places, without going back on itself where it can be helped. */
function loop(ids:string[]):{path:P2[];stops:Omit<Stop,'s'|'dir'>[]}{const S=ids.map(id=>spots().find(s=>s.id===id)!),path:P2[]=[];for(let i=0;i<S.length;i++){const w=route(S[i].door,S[(i+1)%S.length].door);for(const p of w){const l=path[path.length-1];if(!l||Math.hypot(l[0]-p[0],l[1]-p[1])>1.5)path.push([p[0],p[1]]);}}
 // Little detours in and out of the same street are cut off.
 for(let i=1;i<path.length-1;){const a=path[i-1],b=path[i+1];if(Math.hypot(a[0]-b[0],a[1]-b[1])<2){path.splice(i,2);i=Math.max(1,i-1);}else i++;}return {path,stops:S.map(s=>({at:[s.door[0],s.door[1]] as P2,name:s.name}))};}
const near=(l:Pick<Line,'path'|'sum'>,p:P2)=>{let best=0,low=1e9;for(let i=1;i<l.path.length;i++){const [ax,az]=l.path[i-1],[bx,bz]=l.path[i],d=Math.hypot(bx-ax,bz-az)||1,f=Math.max(0,Math.min(1,((p[0]-ax)*(bx-ax)+(p[1]-az)*(bz-az))/(d*d))),e=Math.hypot(ax+(bx-ax)*f-p[0],az+(bz-az)*f-p[1]);if(e<low){low=e;best=l.sum[i-1]+d*f;}}return best;};
/** The place on a line, `s` along it, on the left side of the road by `lane`. */
export function along(l:Line,s:number,lane=0):{x:number;z:number;dir:number}{let t=((s%l.long)+l.long)%l.long,a=0,b=l.sum.length-1;while(a<b-1){const m=(a+b)>>1;if(l.sum[m]<=t)a=m;else b=m;}const [ax,az]=l.path[a],[bx,bz]=l.path[b],d=l.sum[b]-l.sum[a]||1,ux=(bx-ax)/d,uz=(bz-az)/d;t-=l.sum[a];return {x:ax+ux*t+uz*lane,z:az+uz*t-ux*lane,dir:Math.atan2(ux,uz)};}
export function lines():Line[]{if(all)return all;const out:Line[]=[],make=(kind:Means,ink:string,ids:string[],route=-1)=>{const raw=loop(ids),stops=raw.stops,path=kind==='bus'?raw.path:rounded(raw.path,kind==='tram'?11:16);path.push(path[0]);const sum=[0];for(let i=1;i<path.length;i++)sum.push(sum[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const l:Line={id:out.length,kind,ink,path,sum,long:sum[sum.length-1],stops:[],route};l.stops=stops.map(q=>{let s=near(l,q.at);/* Trams and trains stop where the rails run straight: before the bend, never in the middle of a crossing. */if(kind!=='bus')for(let k=0;k<45&&!straight(l,s);k++)s-=1;const p=along(l,s);return {...q,at:[p.x,p.z] as P2,s,dir:p.dir};}).sort((a,b)=>a.s-b.s);out.push(l);};
 const by=(r:Region)=>spots().filter(s=>s.region===r),ring=(r:Region,n:number,from=0)=>{const l=by(r),cx=l.reduce((a,s)=>a+s.at[0],0)/l.length,cz=l.reduce((a,s)=>a+s.at[1],0)/l.length;return [...l].sort((a,b)=>Math.atan2(a.at[1]-cz,a.at[0]-cx)-Math.atan2(b.at[1]-cz,b.at[0]-cx)).filter((_,i)=>i%Math.max(1,Math.floor(l.length/n))===from%Math.max(1,Math.floor(l.length/n))).slice(0,n).map(s=>s.id);};
 for(const [r,ink] of [['bay','#d8141c'],['london','#1f5bff'],['paris','#2f9d62'],['newyork','#f7b91c'],['dubai','#c79a3a'],['harbour','#e07f3c']] as [Region,string][])make('tram',ink,ring(r,4));
 for(const [r,ink] of [['homes','#2f9d62'],['newyork','#2f7fe0'],['london','#d8141c'],['bay','#8a63e8'],['beach','#ff7eb0'],['alps','#d9402f'],['farm','#58a868'],['paris','#3cb8b0']] as [Region,string][])make('bus',ink,ring(r,4,1),r==='homes'?0:r==='bay'?6:-1);
 // One long train line joins every part of the world.
 const hubs:Partial<Record<Region,string>>={bay:'concert',homes:'stadium',newyork:'station',london:'bookshop',paris:'artist',dubai:'souk',alps:'cable',dino:'gate',beach:'sands',jungle:'camp',farm:'barn',harbour:'trains'},l=Object.values(hubs).map(id=>spots().find(s=>s.id===id)!),cx=l.reduce((a,s)=>a+s.at[0],0)/l.length,cz=l.reduce((a,s)=>a+s.at[1],0)/l.length;make('train','#d8141c',l.sort((a,b)=>Math.atan2(a.at[1]-cz,a.at[0]-cx)-Math.atan2(b.at[1]-cz,b.at[0]-cx)).map(s=>s.id));
 return all=out;}
const bend=(a:number,b:number)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const straight=(l:Line,s:number)=>{const c=along(l,s).dir;return bend(along(l,s-8).dir,c)<.015&&bend(along(l,s+3).dir,c)<.015;};
/** Rails, bridges and stops that fall inside one piece of the world. */
export function tracks(q:Paintwork,mine:(x:number,z:number)=>boolean):[number,number,number][]{const posts:[number,number,number][]=[];for(const l of lines()){if(l.kind==='bus'){for(const s of l.stops)if(mine(...s.at))shelter(q,l,s);}else lay(q,l,mine,posts);}
 // Stops and stations are drawn near the child (`signs`); what is solid of them belongs to the piece of the world they stand in.
 for(const l of lines())for(const s of l.stops)if(mine(...s.at)){if(l.kind==='train'){posts.push(...stationPosts(s,(q,v)=>along(l,q,v)));continue;}const [x,z]=waiting(s),t=s.dir-Math.PI/2,c=Math.cos(t),k=Math.sin(t);for(const [a,b,r] of l.kind==='tram'?TRAM_POSTS:[[-1.5,-.6,.45],[-.5,-.6,.45],[.5,-.6,.45],[1.5,-.6,.45],[-2,.6,.1],[2,.6,.1],[3,.7,.1]])posts.push([x+a*c+b*k,z-a*k+b*c,r]);}return posts;}
/** Where passengers wait, on the left pavement. */
export const waiting=(s:Stop):P2=>[s.at[0]+Math.cos(s.dir)*6.4,s.at[1]-Math.sin(s.dir)*6.4];
/** A bus shelter. */
function shelter(q:Paintwork,l:Line,s:Stop){const [x,z]=waiting(s);q.add(draw(`B 0 2.5 0 4.4 .16 1.8 ${l.ink};B 0 0 -.75 4.2 2.5 .08 #bfe0ea;C -2 0 .6 .07 .07 2.5 ${D};C 2 0 .6 .07 .07 2.5 ${D};B 0 .5 -.35 2.8 .1 .5 #a8743f;C 3 0 .7 .07 .07 3.3 ${D};C 3 3.1 .7 .5 .5 .1 ${l.ink}`),x,.1,z,s.dir-Math.PI/2);}
/** Which way the vehicle of a line is drawn. */
const STOCK:Partial<Record<Means,Stock>>={tram:'tram',train:'metro'};
/** Where the headlamps of a tram sit, for the pools of light on the road; the lamps themselves are part of the tram. */
const EYES:Partial<Record<Means,{eyes:[number,number,number,number][];tail:[number,number,number,number][];amber:[number,number,number,number][]}>>={tram:{eyes:[[.8,.8,.001,.001]],tail:[],amber:[]}};
/** The destination on the signs of a line: its number and its first stop. */
const signOf=(l:Line,i:number)=>`${i+1}  ${l.stops[0]?.name??''}`;
export interface Carriage {line:Line;s:number;v:number;wait:number;next:number;roll:number;/** Where its modules stood in the last picture. */at?:Placed;/** Drawn in full detail. */near?:boolean;/** The child is driving this one. */taken?:boolean}
export class Lines{
 all:Carriage[]=[];private pins=new Map<string,T.Sprite>();private halts=new Map<string,T.Group>();private fleets:Partial<Record<Stock,Fleet>>={};private rows=new Map<Line,number>();
 constructor(private w:Open){const L=lines(),trams=L.filter(l=>l.kind==='tram');trams.forEach((l,i)=>this.rows.set(l,i));this.fleets.tram=new Fleet(w.scene,'tram',trams.map(signOf),w.mirrors,{A:24,S:24,C:12,bogie:40,joint:48});this.fleets.metro=new Fleet(w.scene,'metro',L.filter(l=>l.kind==='train').map((l,i)=>`${i+1}  ${l.stops[0]?.name??'Circle Line'}`),w.mirrors,{K:8,M:8,bogie:24,joint:12});
  for(const line of L){const n=line.kind==='train'?6:Math.max(2,Math.round(line.long/650));for(let i=0;i<n;i++)this.all.push({line,s:line.long*i/n,v:TOP[line.kind],wait:0,next:-1,roll:0});}}
 /** Where the modules of a tram or train are now. */
 private placed(c:Carriage):Placed{const k=c.line.kind;return layout(STOCK[k]!,c.s,s=>along(c.line,s,LANE[k]));}
 /** Vehicles at street level near a point, as circles nobody can drive through. */
 solids(x:number,z:number,far=34):[number,number,number,boolean][]{const out:[number,number,number,boolean][]=[];for(const c of this.all){if(c.line.kind==='train'||c.taken)continue;const h=along(c.line,c.s,LANE[c.line.kind]);if(Math.abs(h.x-x)>far+40||Math.abs(h.z-z)>far+40)continue;
  if(c.line.kind==='bus'){for(const e of [-3,-1,1,3]){const p=along(c.line,c.s+e,LANE.bus);out.push([p.x,p.z,1.25,false]);}continue;}
  // A tram is solid from end to end: circles along every module.
  for(const m of (c.at??=this.placed(c)).mods){const n=Math.ceil(m.len/2.2),sx=Math.sin(m.dir),sz=Math.cos(m.dir);for(let i=0;i<n;i++){const o=-m.len/2+m.len*(i+.5)/n;out.push([m.x+sx*o,m.z+sz*o,1.3,false]);}}}return out;}
 /** Buses and trams close enough to be heard. */
 heard(x:number,z:number,mine:Carriage|null){const out:{id:number;x:number;z:number;v:number;big:boolean}[]=[];this.all.forEach((c,i)=>{if(c===mine||c.taken||c.line.kind==='train')return;const p=along(c.line,c.s,LANE[c.line.kind]);if(Math.abs(p.x-x)<48&&Math.abs(p.z-z)<48)out.push({id:1000+i,x:p.x,z:p.z,v:c.v,big:true});});return out;}
 /** The stop closest to somebody on foot. */
 stopNear(x:number,z:number,far=8):{line:Line;stop:Stop}|null{let best:{line:Line;stop:Stop}|null=null,low=far;for(const line of lines())for(const stop of line.stops){const [a,b]=waiting(stop),d=Math.hypot(a-x,b-z);if(d<low){low=d;best={line,stop};}}return best;}
 /** Brings the next one along soon, from round the corner. */
 fetch(line:Line,stop:Stop):Carriage{const gap=(c:Carriage)=>((stop.s-c.s)%line.long+line.long)%line.long,mine=this.all.filter(c=>c.line===line&&!c.taken).sort((a,b)=>gap(a)-gap(b))[0];
  // It comes from round the last bend before the stop, where nobody at the stop can see it arrive out of nowhere.
  let back=line.kind==='train'?95:70;if(line.kind!=='bus'){const d=along(line,stop.s).dir;for(let q=60;q<300;q+=5)if(bend(along(line,stop.s-q).dir,d)>.9){back=q+20;break;}}if(gap(mine)>back+5)mine.s=stop.s-back;mine.wait=0;return mine;}
 /** Which kind of bus it is, the same all day. */
 kindOf(c:Carriage){return c.line.route>=0?this.all.indexOf(c)%2?'sgdeck' as const:'sgbus' as const:c.line.ink==='#d8141c'?'decker' as const:'bus' as const;}
 /** The bus that stands at a stop, or that is just coming in. */
 standing(line:Line,stop:Stop):Carriage|null{return this.all.find(c=>{const g=((c.s-stop.s)%line.long+line.long)%line.long;return c.line===line&&!c.taken&&(g<9||g>line.long-9);})??null;}
 /** After a turn at the wheel the bus goes on along its line, from where the child left it. False when that is too far off the line. */
 giveBack(c:Carriage,x:number,z:number,dir:number):boolean{let best=c.s,low=1e9;for(let s=0;s<c.line.long;s+=1.5){const p=along(c.line,s,LANE.bus),d=Math.hypot(p.x-x,p.z-z)+(Math.cos(p.dir-dir)<.3?30:0);if(d<low){low=d;best=s;}}c.taken=false;c.s=best;c.v=0;c.wait=7;c.next=this.nextStop(c).s;if(low<5)return true;
  // Left somewhere else: this one goes on where nobody is looking.
  for(let k=0;k<c.line.long;k+=20){const p=along(c.line,best+k,LANE.bus);if(Math.hypot(p.x-this.w.x,p.z-this.w.z)>200){c.s=(best+k)%c.line.long;break;}}return false;}
 place(c:Carriage){const p=along(c.line,c.s,LANE[c.line.kind]);return {...p,y:c.line.kind==='train'?HIGH+.2:.16};}
 nextStop(c:Carriage):Stop{const L=c.line;return L.stops.reduce((b,s)=>{const g=(q:Stop)=>((q.s-c.s-1)%L.long+L.long)%L.long;return g(s)<g(b)?s:b;});}
 step(dt:number,life:Life|null){const {w}=this;for(const f of Object.values(this.fleets))f.begin();
  for(const c of this.all){if(c.taken)continue;const k=c.line.kind,h=along(c.line,c.s,LANE[k]),far=Math.hypot(h.x-w.x,h.z-w.z),riding=w.riding===c;let top=TOP[k];if(c.wait>0){c.wait-=dt;top=0;}
   const stop=this.nextStop(c),gap=((stop.s-c.s)%c.line.long+c.line.long)%c.line.long;if(c.wait<=0&&gap<1.4&&c.next!==stop.s){c.next=stop.s;c.wait=riding||w.expects===c?5:3.4;c.v=0;top=0;}else if(gap<34&&c.next!==stop.s)top=Math.min(top,1.2+gap*.55);if(gap>60)c.next=-1;
   const ahead=along(c.line,c.s+14,0),turn=Math.abs(Math.atan2(Math.sin(ahead.dir-h.dir),Math.cos(ahead.dir-h.dir)));if(turn>.3)top=Math.min(top,k==='train'?13:6);
   if(k!=='train'&&far<120){const sx=Math.sin(h.dir),sz=Math.cos(h.dir),block=(x:number,z:number,wide:number)=>{const a=(x-h.x)*sx+(z-h.z)*sz,u=Math.abs((x-h.x)*sz-(z-h.z)*sx);return a>2&&a<13&&u<wide;};/* A bus or tram is solid. It waits for as long as somebody stands in its way. */if(!riding&&!w.riding&&block(w.x,w.z,2.6)||life?.inWay(block))top=0;}
   c.v+=(top-c.v)*Math.min(1,dt*(top<c.v?3.4:.9));c.s=(c.s+c.v*dt)%c.line.long;c.at=undefined;if(far>390)continue;
   if(k==='bus'){if(far>330)continue;const kind=this.kindOf(c),a=along(c.line,c.s-2.7,LANE.bus),b=along(c.line,c.s+2.9,LANE.bus),dir=Math.atan2(b.x-a.x,b.z-a.z);c.roll+=rolled(c.v,.5,dt);w.buses?.put(kind,Math.max(0,c.line.route),(a.x+b.x)/2,(a.z+b.z)/2,dir,c.line.ink,{mine:riding,roll:c.roll,v:c.v});continue;}
   // Full detail close by, the simple shape further off; the change waits for a few metres either way so that it never flickers.
   const p=c.at=this.placed(c),fleet=this.fleets[STOCK[k]!]!,y=k==='train'?HIGH+.2:.16,near=c.near=far<(c.near?124:110),row=this.rows.get(c.line)??0;
   for(const m of p.mods)fleet.put(near?m.name:m.name+'~',m.x,y,m.z,m.dir,c.line.ink,m.lead,row);{/* At night the headlamps light the road ahead. */const m=p.mods[0];w.lights?.car(`${k}cab`,EYES[k],fleet.shape(m.name),`r${this.all.indexOf(c)}`,m.x,y,m.z,m.dir,c.v);}if(far<210)for(const b of p.bogies)fleet.put('bogie',b.x,y,b.z,b.dir);for(const j of p.joints)fleet.put(near?'joint':'joint~',j.x,y,j.z,j.dir);}
  for(const f of Object.values(this.fleets))f.end();}
/** Round pictures over the stops close by, and the stops and stations themselves while they can be seen. */
 signs(){const {w}=this;for(const line of lines())line.stops.forEach((s,i)=>{const id=`${line.id}.${i}`,on=this.pins.get(id),d=Math.hypot(s.at[0]-w.x,s.at[1]-w.z);if(on)on.visible=d>17;if(d<170&&!on){const o=new T.Sprite(new T.SpriteMaterial({map:face(line.kind),transparent:true,depthWrite:false})),[x,z]=waiting(s);o.scale.setScalar(2);o.position.set(x,line.kind==='train'?HIGH+6.4:4.4,z);w.scene.add(o);this.pins.set(id,o);}else if(on&&d>230){w.scene.remove(on);this.pins.delete(id);}
  if(line.kind==='bus')return;const h=this.halts.get(id);if(!h&&d<430){const g=line.kind==='tram'?tramStop(s.name,line.ink):trainStation(s,(q,v)=>along(line,q,v),line.ink);if(line.kind==='tram'){const [x,z]=waiting(s);g.position.set(x,.1,z);g.rotation.y=s.dir-Math.PI/2;}g.traverse(o=>{o.castShadow=o.castShadow&&line.kind==='train';});w.scene.add(g);this.halts.set(id,g);}
  else if(h&&d>490){w.scene.remove(h);h.traverse(o=>{const m=o as T.Mesh;if(!m.isMesh)return;m.geometry.dispose();const q=m.material as T.MeshStandardMaterial;if(q.userData.own){q.map?.dispose();q.dispose();}});this.halts.delete(id);}});}
}
export const MEANS:Record<Means,{name:string;icon:string;/** Cents. */fare:number}>={tram:{name:'tram',icon:'🚊',fare:120},bus:{name:'bus',icon:'🚌',fare:100},train:{name:'train',icon:'🚆',fare:240}};
const faces:Partial<Record<Means,T.Texture>>={};
/** What to call a line: “Bus 969” or “tram”. */
export const nameOf=(l:Line)=>l.route>=0?`Bus ${ROUTES[l.route][0]}`:l.kind;
export const forgetLines=()=>{for(const k of Object.keys(faces) as Means[])delete faces[k];forgetStock();forgetStations();};
const face=(k:Means)=>faces[k]??=paint(200,200,c=>{c.fillStyle='#1b2f45';c.beginPath();c.arc(100,100,96,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(100,100,82,0,7);c.fill();c.font='104px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#14233a';c.fillText(MEANS[k].icon,100,108);});
