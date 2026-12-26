/**
 * How hard the game lets the machine work. It stays at the top step while pictures come quickly. Only when the machine is under
 * pressure (other programs busy, a hot laptop) does it give up, one step at a time, what costs most for what it shows; when
 * pictures come quickly again it climbs back, testing each step before it keeps it.
 */
export interface Look {
 /** Share of the full sharpness. */res:number;/** Soft shadows in corners. */corners:boolean;/** Size of the sun's shadow picture. */shadow:number;
 /** Shadows drawn afresh in every n-th picture. */shadowEvery:number;/** The car's paint mirrors the street. */mirror:boolean;/** Share of the water mirror's sharpness. */water:number;
 /** Up to here the world is drawn in full, then simpler. */near:number;mid:number;/** Pictures a second at most; 0 is as many as the screen shows. */cap:number;
}
const TOP:Look={res:1,corners:true,shadow:2048,shadowEvery:2,mirror:true,water:1,near:105,mid:215,cap:0};
/** Each step gives up one more thing, the costliest first. */
const STEPS:Partial<Look>[]=[{},{res:.85},{corners:false},{shadow:1024,shadowEvery:3},{mirror:false,water:.6},{res:.72},{near:80,mid:170},{cap:30},{res:.6,shadowEvery:5}];
export const LOWEST=STEPS.length-1;
/** The step as it applies on this device: phones and small machines start lower and never climb above where they start. */
export function look(level:number,low:boolean):Look{const l=STEPS.slice(0,Math.max(0,Math.min(LOWEST,level))+1).reduce<Look>((a,s)=>({...a,...s}),TOP);return low?{...l,corners:false,shadow:Math.min(1024,l.shadow),mid:Math.min(150,l.mid)}:l;}

/** Seconds of pictures judged at once, and frame times that count as slow and as quick. */
const WINDOW=1.5,SLOW=1/44,VERY=1/30,QUICK=1/54,FIRST=20,LONGEST=300;
export class Pace{
 level=0;
 private n=0;private sum=0;private work=0;private slow=0;private quick=0;private settle=0;
 /** The step just climbed to, still on trial, and for how many quick windows it has held. */
 private trial=-1;private held=0;
 /** For each step: how long to wait after it failed, and when it may be tried again. */
 private wait=Array.from({length:STEPS.length},()=>FIRST);private after=Array.from({length:STEPS.length},()=>0);
 /** One picture: seconds since the last, the game's own milliseconds of work, the graphics chip's milliseconds where the browser can tell
  * (0 where not), and the time in seconds. Gives the new step when it changes. */
 frame(dt:number,work:number,chip:number,now:number):number|null{
  this.n++;this.sum+=dt;this.work+=work;if(this.sum<WINDOW)return null;
  const mean=this.sum/this.n,mine=this.work/this.n;this.n=this.sum=this.work=0;if(this.settle>0){this.settle--;return null;}
  const cap=look(this.level,false).cap,frame=cap?1/cap:0;
  // Pictures come slowly but the game's own work is quick: the screen or the browser is slow, not the machine. Nothing to gain.
  const ours=!(chip>0&&chip+mine<14);
  const slow=ours&&(cap?mean>frame*1.15:mean>SLOW),very=ours&&mean>(cap?frame*1.5:VERY);
  const quick=cap?mine<9&&(!chip||chip<12):mean<QUICK;
  if(slow){this.quick=0;
   // The step just tried is too much: go back down at once and wait longer before trying it again.
   if(this.trial===this.level){const l=this.level;this.wait[l]=Math.min(LONGEST,this.wait[l]*2);this.after[l]=now+this.wait[l];this.trial=-1;return this.go(l+1);}
   if(++this.slow>=2||very)return this.level<LOWEST?this.go(this.level+1):null;return null;}
  this.slow=0;
  if(!quick){this.quick=0;return null;}
  if(this.trial===this.level){if(++this.held>=3){this.wait[this.level]=FIRST;this.trial=-1;}return null;}
  if(this.level>0&&++this.quick>=4&&now>=this.after[this.level-1]){this.trial=this.level-1;this.held=0;return this.go(this.level-1);}
  return null;
 }
 private go(l:number){this.level=l;this.slow=this.quick=0;this.settle=1;return l;}
}
