import {nearestStreet,ROAD,WALK,type P2} from './plan';

/**
 * The driver who takes over when the child asks the car to drive by itself. It keeps to the left lane, looks along many
 * possible paths several times a second, and takes the clearest one. Boxed in, it backs out to the freer side and tries again.
 */
export type Solid=[x:number,z:number,r:number,alive:boolean];
export interface Self {x:number;z:number;dir:number;speed:number;/** Half as wide as the car, and how far its nose is from its middle. */wide:number;reach:number;foot:boolean}
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a)),LANE=2.7,TRY=[0,.14,-.14,.3,-.3,.5,-.5,.78,-.78,1.15,-1.15,1.6,-1.6];
export interface Order {want:number;turn:number;done?:boolean;/** Only when nothing else helped for a long while: a free place further along. */jump?:[number,number,number]}
export class Pilot{
 private look=0;private off=0;private slow=1;private side=0;private back=0;private tries=0;private still=0;private mark:P2;private since=0;
 constructor(private from:P2){this.mark=[...from];}
 /** The point `far` metres further along the way, on the left side of the road. */
 private along(me:Self,way:P2[],far:number,lane:number):[number,number,number]{let a=this.from,left=far,i=0;{const [bx,bz]=way[0],l=Math.hypot(bx-a[0],bz-a[1])||1,u=[(bx-a[0])/l,(bz-a[1])/l],q=Math.max(0,Math.min(l,(me.x-a[0])*u[0]+(me.z-a[1])*u[1]));a=[a[0]+u[0]*q,a[1]+u[1]*q];}
  for(;;){const b=way[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),last=i===way.length-1;if(left<=l||last){const k=l?Math.min(1,left/l):0,ux=l?(b[0]-a[0])/l:Math.sin(me.dir),uz=l?(b[1]-a[1])/l:Math.cos(me.dir),end=last?Math.max(0,1-Math.max(0,14-(l-Math.min(left,l)))/14):1;return [a[0]+(b[0]-a[0])*k+uz*lane*end,a[1]+(b[1]-a[1])*k-ux*lane*end,Math.atan2(ux,uz)];}left-=l;a=b;i++;}}
 /** How far a path is free, up to `far`, when the car bends towards heading `to`. */
 private free(me:Self,to:number,far:number,solid:Solid[],wall:(x:number,z:number)=>boolean):{clear:number;grass:number}{let {x,z,dir}=me,grass=0;const step=1.5,bend=me.foot?1.2:.2;for(let s=step;s<=far;s+=step){dir+=Math.max(-bend*step,Math.min(bend*step,wrap(to-dir)));x+=Math.sin(dir)*step;z+=Math.cos(dir)*step;const nx=x+Math.sin(dir)*me.reach,nz=z+Math.cos(dir)*me.reach;for(const [a,b,r] of solid){const m=r+me.wide+.22;if(Math.hypot(nx-a,nz-b)<m||Math.hypot(x-a,z-b)<m){const was=Math.min(Math.hypot(me.x-a,me.z-b),Math.hypot(me.x+Math.sin(me.dir)*me.reach-a,me.z+Math.cos(me.dir)*me.reach-b));if(was<m&&Math.hypot(nx-a,nz-b)>=was)continue;return {clear:s-step,grass};}}if(wall(nx,nz))return {clear:s-step,grass};const d=nearestStreet(x,z).d;grass+=d>WALK?1:d>ROAD+.6?.45:0;}return {clear:far,grass};}
 steer(dt:number,me:Self,way:P2[],all:()=>Solid[],wall:(x:number,z:number)=>boolean):Order{
  // Corners behind the car are finished with.
  while(way.length>1){const [bx,bz]=way[0],l=Math.hypot(bx-this.from[0],bz-this.from[1])||1,q=((me.x-this.from[0])*(bx-this.from[0])+(me.z-this.from[1])*(bz-this.from[1]))/l;if(Math.hypot(bx-me.x,bz-me.z)<7||q>l-3&&Math.hypot(bx-me.x,bz-me.z)<16){this.from=way.shift()!;}else break;}
  const end=way[way.length-1],rest=Math.hypot(end[0]-me.x,end[1]-me.z);if(way.length===1&&rest<3.4)return {want:0,turn:0,done:true};
  const v=Math.abs(me.speed),lane=me.foot?0:LANE,[tx,tz]=this.along(me,way,me.foot?4:6.5+v*.42,lane),aim=Math.atan2(tx-me.x,tz-me.z);
  // Has it really got anywhere lately?
  this.since+=dt;if(Math.hypot(me.x-this.mark[0],me.z-this.mark[1])>7){this.mark=[me.x,me.z];this.since=0;this.tries=0;}
  if(this.since>13){const l=all();for(let d=14;d<60;d+=4){const [x,z,dir]=this.along(me,way,d,lane);if(!wall(x,z)&&l.every(([a,b,r])=>Math.hypot(a-x,b-z)>r+4)){this.mark=[x,z];this.since=0;this.back=this.tries=0;return {want:0,turn:0,jump:[x,z,dir]};}}}
  if(this.back>0){this.back-=dt;const x=me.x-Math.sin(me.dir)*(me.reach+2.2),z=me.z-Math.cos(me.dir)*(me.reach+2.2);if(wall(x,z)||all().some(([a,b,r])=>Math.hypot(a-x,b-z)<r+me.wide))this.back=0;return {want:-.34,turn:-this.side*.9};}
  this.look-=dt;if(this.look<=0){this.look=.11;const solid=all().filter(([a,b])=>Math.hypot(a-me.x,b-me.z)<26),far=me.foot?6:Math.min(21,8+v*.85);let best=1e9,pick=0,clear=0;for(const o of TRY){const f=this.free(me,aim+o,far,solid,wall),cost=(f.clear<far?30+(far-f.clear)*5:0)+Math.abs(o)*7+f.grass*1.5+(this.side&&Math.sign(o)===-this.side?4:0)+Math.abs(o-this.off)*1.2;if(cost<best){best=cost;pick=o;clear=f.clear;}if(o===0&&f.clear>=far&&f.grass<1)break;}
   this.off=pick;if(Math.abs(pick)>.2)this.side=Math.sign(pick);else if(!pick)this.side=0;this.slow=clear>=far?1:Math.max(.12,Math.min(1,clear/far));this.still=clear<2?this.still+.11:0;}
  if(this.still>1.1+this.tries*.2&&v<1.2){this.still=0;this.tries++;this.back=.9+Math.min(1.6,this.tries*.35);this.side=this.tries%2?this.side||1:-(this.side||1);return {want:-.34,turn:-this.side*.9};}
  const turn=wrap(aim+this.off-me.dir),[nx,nz]=way[0],near=Math.hypot(nx-me.x,nz-me.z),next=way[1],corner=next?Math.abs(wrap(Math.atan2(next[0]-nx,next[1]-nz)-Math.atan2(nx-this.from[0],nz-this.from[1]))):0;
  let want=Math.abs(turn)>.9?.32:Math.abs(turn)>.45?.5:1;if(near<9+v*1.15&&corner>.5)want=Math.min(want,.42);if(way.length===1&&rest<18)want=Math.min(want,Math.max(.22,rest/30));if(this.off)want=Math.min(want,.62);return {want:Math.min(want,this.slow),turn};}
}
