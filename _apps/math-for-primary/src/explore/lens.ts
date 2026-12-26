/**
 * How the camera stands in the open world. It rides low and close with a wide lens, so that sky, roofs and mountains fill the picture and
 * the ground does not. Near something tall it sinks, steps back and looks up (`gaze`), a little while driving and fully when standing still.
 * All angles in radians, all lengths in metres. No three.js in here, so it can be tested as plain numbers.
 */
export type Rides='foot'|'bike'|'car'|'bus'|'train';
export interface Frame {/** Along the ground, behind the ride. */back:number;/** Above the ground the ride stands on. */up:number;/** Up (+) or down (−) from level. */pitch:number;fov:number}
const D=Math.PI/180;
const LENS:Record<Rides,[back:number,up:number]>={foot:[5.4,2.1],bike:[6,2.4],car:[9,3],bus:[14,5],train:[18,5.6]};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
/** How much further up it can look by itself. */
export const GAZE=12*D;
/** The picture reaches this far above level when it does not look up. */
export const brow=(portrait:boolean)=>((portrait?70:60)/2+(portrait?0:2)-4)*D;
/** `tilt` and `zoom` are the child's; `gaze` runs from 0 to 1. */
export function frame(ride:Rides,portrait:boolean,zoom=1,tilt=0,gaze=0):Frame{
 const [b,u]=LENS[ride],back=b*(portrait?1.22:1)*(1+.16*gaze),up=u*(portrait?1.28:1)*(1-.45*gaze),level=Math.atan2(up,back),far=Math.hypot(back,up)*zoom,
  // Further away also means higher, to see over what stands between.
  want=level+(zoom>1?.12*Math.log2(zoom):0)+tilt,rise=clamp(want,Math.asin(Math.min(1,.75/far)),1.36);
 // Raising the camera looks down on the ride. Lowering it looks up, also when it cannot sink any further.
 return {back:far*Math.cos(rise),up:far*Math.sin(rise),pitch:clamp((portrait?0:2*D)+GAZE*gaze-(want-level)*1.08,-1.34,1.1),fov:(portrait?70:60)+gaze*5};
}
/** How strongly to look up at something whose top stands at this angle. While driving the road must stay in the picture. */
export const gazeFor=(top:number,portrait:boolean,speed:number)=>clamp((top-brow(portrait))/GAZE,0,Math.abs(speed)<1?1:Math.abs(speed)<4?.7:.42);

/** One shot of the film camera: where it stands beside the ride and where it looks, in the ride's own directions. */
export interface Shot {name:string;secs:number;/** Forward, to the right, up; at the start and at the end. */from:[number,number,number];to:[number,number,number];/** What it looks at. */at:[number,number,number];fov:number;/** Stands still by the road while the ride goes past. */fixed?:boolean}
export const SHOTS:Shot[]=[
 {name:'front',secs:7,from:[8,3.4,1.1],to:[6.6,-3.2,1.5],at:[-1.5,0,2.5],fov:56},
 {name:'crane',secs:8,from:[-12,4,3],to:[-20,9,15],at:[10,0,2.5],fov:62},
 {name:'passing',secs:8,from:[27,4.6,1.25],to:[27,4.6,1.25],at:[0,0,2.2],fov:52,fixed:true},
 {name:'beside',secs:7,from:[-3,6.6,1.4],to:[4,6.2,1.2],at:[.6,0,2.4],fov:58},
 {name:'low',secs:7,from:[-6.4,-1.2,.85],to:[-7.6,1.2,1],at:[14,0,7.5],fov:70},
];
/** How much bigger the shot must be for each kind of ride. */
export const SHOT_SIZE:Record<Rides,number>={foot:.55,bike:.68,car:1,bus:1.9,train:2.3};
