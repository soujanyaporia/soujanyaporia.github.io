/**
 * The camera can be moved to look at the world: swing round the car, look from higher or lower, come closer or go further, or stand
 * at eye level in the street. One finger still drives, so the camera takes two fingers on a phone or tablet, and the right mouse
 * button, the wheel and a few keys on a computer. When the car drives off, the camera swings back behind it by itself.
 */
export interface View {name:string;zoom:number;pitch:number;street:boolean;film?:boolean}
/** V goes from one to the next. `Film` cuts between shots while the car drives by itself or the child rides along; otherwise it is `Behind`. */
export const VIEWS:View[]=[{name:'Behind',zoom:1,pitch:0,street:false},{name:'Wide',zoom:1.9,pitch:-.05,street:false},{name:'Sky',zoom:4.4,pitch:.04,street:false},{name:'Street level',zoom:1,pitch:0,street:true},{name:'Film',zoom:1,pitch:0,street:false,film:true}];
/** Seconds of standing still before the camera starts to sway a little, as if someone held it. */
const IDLE=5;
const ZOOM:[number,number]=[.5,5.5],PITCH:[number,number]=[-1,.98],TURN=2.2;
const clamp=(v:number,[a,b]:[number,number])=>Math.max(a,Math.min(b,v));

export class Orbit {
 /** Swing round the car, in radians; higher or lower; nearer or further. */
 yaw=0;pitch=0;zoom=VIEWS[0].zoom;view=0;
 get street(){return VIEWS[this.view].street;}
 get film(){return !!VIEWS[this.view].film;}
 private idle=0;/** The slow sway while nobody drives or turns the camera. */sway=0;
 /** Tells the game that a view was chosen, to say its name. */
 onView:(v:View)=>void=()=>{};
 private held=0;private pts=new Map<number,{x:number;y:number}>();private mode:'none'|'touch'|'mouse'='none';private last:{x:number;y:number;d:number}|null=null;private telling=false;
 /** Picks the next view, or a given one. */
 next(i=(this.view+1)%VIEWS.length){this.view=i;const v=VIEWS[i];this.zoom=v.zoom;this.pitch=v.pitch;this.yaw=0;this.onView(v);}
 /** Straight behind again, without a word. */
 reset(i=0){const f=this.onView;this.onView=()=>{};this.next(i);this.onView=f;}
 /** Some movement of the mouse or fingers, in screen pixels: across swings, up and down tilts. */
 turn(dx:number,dy:number){this.idle=0;this.yaw-=dx*.0075;this.pitch=clamp(this.pitch+dy*.005,PITCH);}
 /** Nearer (below 1) or further (above 1). */
 scale(k:number){this.zoom=clamp(this.zoom*k,ZOOM);}
 /** Once a picture: J and L swing while held; driving off brings the camera back behind. */
 step(dt:number,speed:number){this.idle=Math.abs(speed)>.4||this.held||this.mode!=='none'?0:this.idle+dt;const s=this.idle>IDLE?.24*Math.sin((this.idle-IDLE)*.16):0;this.sway+=(s-this.sway)*Math.min(1,dt*(this.idle?1.2:2.5));if(this.held)this.yaw+=this.held*TURN*dt;else if(this.mode==='none'&&Math.abs(speed)>2.5)this.yaw*=1-Math.min(1,dt*(.6+Math.abs(speed)*.05));while(this.yaw>Math.PI)this.yaw-=2*Math.PI;while(this.yaw<-Math.PI)this.yaw+=2*Math.PI;}
 /** Listens on the game's own area. Gives back what stops it listening. */
 attach(area:HTMLElement):()=>void{
  const stop=(e:Event)=>{e.stopPropagation();if(e.cancelable)e.preventDefault();};
  const two=()=>{const [a,b]=[...this.pts.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1};};
  const down=(e:PointerEvent)=>{if(e.pointerType==='mouse'){if(e.button!==2)return;this.mode='mouse';this.last={x:e.clientX,y:e.clientY,d:1};try{area.setPointerCapture(e.pointerId);}catch{/* Still works inside the area. */}stop(e);return;}
   this.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(this.pts.size<2&&this.mode==='none')return;
   // A second finger: the first one stops driving, and both move the camera until every finger is lifted.
   if(this.mode!=='touch'){this.mode='touch';this.telling=true;try{for(const id of this.pts.keys())if(id!==e.pointerId)area.dispatchEvent(new PointerEvent('pointercancel',{pointerId:id,bubbles:true,pointerType:'touch'}));}finally{this.telling=false;}}
   if(this.pts.size>=2)this.last=two();stop(e);};
  const move=(e:PointerEvent)=>{if(this.mode==='mouse'&&e.pointerType==='mouse'&&this.last){this.turn(e.clientX-this.last.x,e.clientY-this.last.y);this.last={x:e.clientX,y:e.clientY,d:1};stop(e);return;}
   if(this.mode!=='touch'||!this.pts.has(e.pointerId))return;this.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(this.pts.size>=2){const n=two();if(this.last){this.turn(n.x-this.last.x,n.y-this.last.y);this.scale(this.last.d/n.d);}this.last=n;}stop(e);};
  const up=(e:PointerEvent)=>{if(this.telling)return;if(this.mode==='mouse'&&e.pointerType==='mouse'){this.mode='none';this.last=null;stop(e);return;}if(!this.pts.delete(e.pointerId)||this.mode!=='touch')return;this.last=this.pts.size>=2?two():null;if(!this.pts.size)this.mode='none';stop(e);};
  const wheel=(e:WheelEvent)=>{this.scale(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004));e.preventDefault();};
  const menu=(e:Event)=>e.preventDefault();
  const typing=(e:KeyboardEvent)=>e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName)||!!area.closest('.explore')?.querySelector('[role=dialog]');
  const key=(e:KeyboardEvent)=>{if(typing(e))return;const k=e.key.toLowerCase();if(k==='v'&&!e.repeat){this.next();e.preventDefault();}else if(k==='j'||k==='l'){this.held=k==='j'?1:-1;e.preventDefault();}};
  const free=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(k==='j'&&this.held>0||k==='l'&&this.held<0)this.held=0;};
  const rest=()=>{this.held=0;};
  const on:[EventTarget,string,EventListener,AddEventListenerOptions][]=[[area,'pointerdown',down as EventListener,{capture:true}],[area,'pointermove',move as EventListener,{capture:true}],[area,'pointerup',up as EventListener,{capture:true}],[area,'pointercancel',up as EventListener,{capture:true}],[area,'wheel',wheel as EventListener,{passive:false}],[area,'contextmenu',menu,{}],[window,'keydown',key as EventListener,{}],[window,'keyup',free as EventListener,{}],[window,'blur',rest,{}]];
  for(const [t,n,f,o] of on)t.addEventListener(n,f,o);return()=>{for(const [t,n,f,o] of on)t.removeEventListener(n,f,o);};
 }
}
