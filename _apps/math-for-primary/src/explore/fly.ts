import {PEAKS,spotById,type P2} from './plan';

/**
 * Riding the eagle. It is always on the move, as a bird is: gliding by itself, faster downhill, working its wings uphill, leaning into every
 * turn. While nobody steers it takes the child on a tour without end: it flies to a famous place, circles it from low to high, and goes on to
 * the next one. The car waits where it was. Plain numbers only, so that it can be tested.
 */
export interface Sight {id:string;name:string;icon:string;at:P2;/** Half its width on the ground, in metres. */r:number;/** Its height in the game, where it is known before it is built. */tip?:number;/** Something true about the real one. */fact:string}
/** The real heights and sizes; each is a well-known published figure. */
const FACTS:[id:string,fact:string][]=[
 ['hotel','The real towers have 55 floors, with a pool on top'],['merlion','The real Merlion is 8.6 m tall'],['wheel','The real wheel is 165 m tall'],['trees','The tallest real Supertrees are 50 m'],['museum','The real one is shaped like a lotus flower'],['domes','The real domes are giant glasshouses for plants'],
 ['khalifa','The real one is 828 m tall, the tallest building in the world'],['sail','The real one is 321 m tall and stands on its own island'],['frame','The real frame is 150 m tall'],['ring','The real one has a hole in the middle, like a ring'],
 ['eiffel','The real tower is 330 m tall'],['arch','12 avenues meet at the real arch'],['louvre','The real glass pyramid is about 21 m tall'],
 ['bigben','The real clock tower is 96 m tall'],['shard','The real one is about 310 m tall'],['palace','The real palace has 775 rooms'],
 ['empire','The real one has 102 floors'],['liberty','The real statue holds her torch 93 m above the ground'],['chrysler','The real one is 319 m tall'],['oneworld','The real one is 541 m tall'],
 ['volcano','Real lava can be hotter than 1000 °C'],['castle',''],['seatemple',''],['heaven',''],
];
const BAY:Sight={id:'bay',name:'Marina Bay',icon:'🌃',at:[60,120],r:118,tip:40,fact:'Look for the Merlion, the big wheel and the three towers'};
const PEAK=PEAKS.find(p=>p.id==='fire')!;
const FIRE:Sight={id:'peak',name:'Fire Mountain',icon:'🌋',at:[PEAK.x,PEAK.z],r:PEAK.R*.62,tip:PEAK.H,fact:'Look into the crater from above'};
/** Any place of the game, seen as something to fly to. */
export function sightOf(id:string):Sight|null{if(id==='bay')return BAY;if(id==='peak')return FIRE;const s=spotById(id);return s?{id,name:s.name,icon:s.icon,at:s.at,r:s.r,fact:FACTS.find(f=>f[0]===id)?.[1]??''}:null;}
/** What the list offers first. */
export const SIGHTS:Sight[]=['bay',...FACTS.map(f=>f[0]),'peak'].map(sightOf).filter((s):s is Sight=>!!s);
/** The tour goes to whatever is nearest and has not been visited for longest. */
export function nextSight(x:number,z:number,seen:string[]):Sight{const left=SIGHTS.filter(s=>!seen.includes(s.id)),l=left.length?left:SIGHTS.filter(s=>s.id!==seen.at(-1));return l.reduce((a,b)=>Math.hypot(b.at[0]-x,b.at[1]-z)<Math.hypot(a.at[0]-x,a.at[1]-z)?b:a);}

const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v)),ease=(n:number)=>{const e=clamp(n,0,1);return e*e*(3-2*e);},wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
export interface Reins {/** Left (+) or right (−), −1 to 1. */turn:number;/** Up (+) or down (−). */climb:number;/** Work the wings harder. */fast:boolean;/** What the child turned the camera by. */yaw:number;tilt:number;zoom:number}
export interface Eye {x:number;y:number;z:number;dir:number;pitch:number;roll:number;fov:number}
export const CEILING=270,CRUISE=21;
/** Seconds without steering before the eagle finds its own way again. */
const REST=9;

export class Flight {
 x=0;y=30;z=0;/** Heading. */dir=0;/** Leaning: left wing down (+). */bank=0;/** Up or down along the path. */climb=0;speed=CRUISE;/** How hard the wings work, and how far they are folded for a dive. */effort=.2;dive=0;
 /** The eagle finds its own way. */auto=true;/** Circling a place, rather than on the way to it. */round=false;/** Waits until the place is there to be seen. */waiting=true;
 seen:string[]=[];eye:Eye={x:0,y:0,z:0,dir:0,pitch:0,roll:0,fov:62};
 private turn=0;private lift=0;private t=0;private rest=0;private went=0;private side=1;private puff=0;private near=0;/** How high the camera hangs above the eagle. */private over=2.5;
 constructor(public sight:Sight,/** From which side it comes. */angle:number,/** How high the place is, once it stands. */public tip:number,readonly still=false){this.arrive(sight,angle,tip);}
 /** Comes in low over the roofs towards a place, a little to one side of it. */
 arrive(s:Sight,angle:number,tip:number){this.sight=s;this.tip=tip;const R=this.far*1.75,[cx,cz]=s.at;this.x=cx+Math.sin(angle)*R;this.z=cz+Math.cos(angle)*R;this.y=clamp(tip*.3,16,46);this.side=1;this.dir=angle+Math.PI+Math.asin(clamp(this.far/R,-1,1));this.bank=this.turn=this.lift=this.climb=0;this.speed=CRUISE;this.auto=true;this.round=false;this.t=this.went=0;this.note();this.eye.dir=this.dir;this.near=0;this.look({turn:0,climb:0,fast:false,yaw:0,tilt:0,zoom:1},10);}
 private note(){this.seen=[...this.seen.filter(i=>i!==this.sight.id),this.sight.id];}
 /** How far from the middle it circles: far enough to see the whole place, near enough to see its windows. */
 get far(){return clamp(Math.max(this.sight.r*1.4,this.tip*.95)+22,48,205);}
 step(dt:number,a:Reins,land:(x:number,z:number)=>number,/** The height it must stay above: roofs and landmarks. */roof:(x:number,z:number)=>number,/** Names the next place of the tour once this one has been seen. */onward:(s:Sight)=>number=()=>40){
  if(this.waiting||!dt)return;this.t+=dt;const hand=a.turn!==0||a.climb!==0||a.fast;if(hand){this.auto=false;this.rest=0;}else if(!this.auto&&(this.rest+=dt)>REST)this.resume(onward);
  const g=land(this.x,this.z);let turn=a.turn,lift=a.climb;
  if(this.auto){const [cx,cz]=this.sight.at,dx=cx-this.x,dz=cz-this.z,d=Math.hypot(dx,dz),to=Math.atan2(dx,dz),R=this.far;
   if(!this.round&&d<R*1.25){this.round=true;this.went=0;this.side=wrap(to-this.dir)>=0?1:-1;}
   // Round the place: along the circle, a little inwards when too far out. On the way: straight there, high enough to look down on the roofs.
   const way=this.round?to-this.side*(Math.PI/2-clamp((d-R)/R*1.9,-.9,1.1)):to,e=this.round?ease(this.went/6.2):0,low=clamp(this.tip*.38+12,18,90),high=this.tip*1.12+30,want=land(cx,cz)+(this.round?low+(high-low)*e:clamp(38+d*.075,44,120));
   turn=clamp(wrap(way-this.dir)*1.5,-1,1)*(this.round?.62:.5);lift=clamp((want-this.y)/26,-.62,.62);
   if(this.round){this.went+=this.speed*dt/Math.max(d,20);if(this.went>8.4){const n=nextSight(this.x,this.z,this.seen);this.tip=onward(n);this.sight=n;this.round=false;this.note();}}}
  // Roofs ahead: it is carried up and over in good time, and never through.
  let top=0;for(const s of [0,.5,1.1,1.8,2.6])top=Math.max(top,roof(this.x+Math.sin(this.dir)*this.speed*s,this.z+Math.cos(this.dir)*this.speed*s)-s*1.5);const floor=Math.max(g+4,top+7);if(this.y<floor+3)lift=Math.max(lift,clamp((floor+4-this.y)/9,.1,1));if(this.y>CEILING-14)lift=Math.min(lift,(CEILING-this.y)/14);
  this.turn+=(turn-this.turn)*Math.min(1,dt*2.6);this.lift+=(lift-this.lift)*Math.min(1,dt*2.4);
  this.climb+=((this.lift>0?this.lift*.62:this.lift*.86)-this.climb)*Math.min(1,dt*2);
  // Downhill it gathers speed, uphill it loses some and works its wings.
  const aim=CRUISE+(a.fast?15:0)+(this.auto&&!this.round?7:0);this.speed=clamp(this.speed+(-Math.sin(this.climb)*(this.climb<0?21:7)-(this.speed-aim)*.42)*dt,12,58);
  this.puff+=dt*.23;const beats=Math.max(0,Math.sin(this.puff*2.1)+Math.sin(this.puff*3.7+1)*.7-.55)*.55,work=clamp(Math.max(this.climb*1.9,(aim-this.speed)*.11,a.fast?.85:0,this.climb>-.12?beats:0),0,1);this.effort+=(work-this.effort)*Math.min(1,dt*2.4);this.dive+=(ease((-this.climb-.3)/.42)-this.dive)*Math.min(1,dt*2.2);
  // A slow bird turns tighter than a fast one, and leans as far as its turn asks for.
  const rate=this.turn*.98*clamp(CRUISE/this.speed,.5,1.25);this.dir=wrap(this.dir+rate*dt);this.bank+=(clamp(Math.atan(rate*this.speed/11),-1.05,1.05)-this.bank)*Math.min(1,dt*3.2);
  const flat=Math.cos(this.climb)*this.speed;this.x+=Math.sin(this.dir)*flat*dt;this.z+=Math.cos(this.dir)*flat*dt;this.y+=Math.sin(this.climb)*this.speed*dt;if(this.y<floor)this.y+=Math.min(floor-this.y,Math.max(16,(floor-this.y)*2.6)*dt);this.y=Math.min(this.y,CEILING);
  this.look(a,dt);if(this.eye.y<land(this.eye.x,this.eye.z)+2)this.eye.y=land(this.eye.x,this.eye.z)+2;}
 /** The camera hangs behind the eagle like a second bird: a little late in every turn. Round a place it moves out and looks in. */
 private look(a:Reins,dt:number){const e=this.eye,k=(r:number)=>Math.min(1,dt*r),[cx,cz]=this.sight.at,to=Math.atan2(cx-this.x,cz-this.z);this.near+=((this.auto&&this.round?1:0)-this.near)*k(.55);
  // Between the way ahead and the place itself, so that both are in the picture.
  const inward=clamp(wrap(to-this.dir),-1.45,1.45)*.52*this.near,want=this.dir+inward+a.yaw;e.dir=wrap(e.dir+wrap(want-e.dir)*k(a.yaw?6:1.9));
  /* In a dive the camera closes in, or the folded bird would be a dot. */const back=(11.5+(this.speed-CRUISE)*.05-this.dive*4.2)*a.zoom,d=Math.hypot(cx-this.x,cz-this.z),middle=Math.atan2(this.tip*.5-this.y,Math.max(d,30)),lead=this.climb*.62*(1-this.near)+clamp(middle,-.75,.4)*.72*this.near-.1,p=clamp(lead-a.tilt,-1.3,1.05);e.pitch+=(p-e.pitch)*k(a.tilt?6:2);
  const up=(2.5-this.dive*.9)*a.zoom-Math.sin(e.pitch)*back*(.86-this.dive*.08),x=this.x-Math.sin(e.dir)*back*Math.cos(e.pitch),z=this.z-Math.cos(e.dir)*back*Math.cos(e.pitch),y=this.y+(this.over+=(up-this.over)*(dt>=1?1:k(9)));e.x=x;e.z=z;e.y=y;
  const roll=this.still?0:-this.bank*.2;e.roll+=(roll-e.roll)*k(2.4);const fov=this.still?62:62+clamp((this.speed-CRUISE)*.34,-2,11);e.fov+=(fov-e.fov)*k(1.8);}
 /** Lets the eagle find its own way again: round this place if it is near, or on to the closest one. */
 resume(onward:(s:Sight)=>number=()=>40){this.auto=true;this.rest=0;const d=Math.hypot(this.sight.at[0]-this.x,this.sight.at[1]-this.z);if(d>this.far*3.2){const n=nextSight(this.x,this.z,this.seen);this.tip=onward(n);this.sight=n;this.note();}this.round=false;}
}
