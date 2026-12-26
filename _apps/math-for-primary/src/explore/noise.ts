import type {Region} from './plan';

/**
 * The sound of the world, from real recordings (public domain, see scripts/build-sounds.mjs): streets, birds, waves, rain, wind and
 * crickets in stereo, the engine of the car, the bell and the freewheel of the bicycle. Other cars are heard from where they are:
 * left, right, coming and going. Everything is soft, and it stops with the sound button or a hidden page.
 */
export type Motor='bike'|'scooter'|'car'|'sport'|'big'|'none';
export const motorOf=(id:string):Motor=>id==='bicycle'||id==='roadbike'?'bike':id==='scooter'||id==='motorbike'?'scooter':id==='superbike'?'sport':['rosso','viper','comet','bolt','phantom','royal','star','racer'].includes(id)?'sport':['bus','van','tractor','dinocar'].includes(id)?'big':'car';
/** Somebody else on the road: where, how fast, and how big. */
export interface Other {id:number;x:number;z:number;v:number;big:boolean}
export interface Scene {motor:Motor;/** Metres a second, and whether it is speeding up. */speed:number;push:boolean;foot:boolean;riding:boolean;region:Region;/** Metres to the water. */sea:number;night:boolean;rain:boolean;/** A mission or a card is open: the world goes quieter. */quiet:boolean;/** Where the child is and which way they look. */x:number;z:number;look:number;others:Other[];/** Which way the wheels point; without it, turns are quiet. */dir?:number;/** The nitro is burning. */boost?:boolean;/** High above the ground on the eagle, in metres: only the wind, and the land from far away. */high?:number}
/** How loud the own horn is: measured with .generated/soundcheck.js near -22 LUFS, a little above the engine at full throttle (-25),
 * peaks near -6.5 dBFS. Other cars honk softer and farther. */
const HORN=.3;
const CITY:Partial<Record<Region,number>>={newyork:1,bay:.7,london:.8,paris:.65,homes:.45,dubai:.45,harbour:.5},BIRDS:Partial<Record<Region,number>>={farm:1,jungle:1,homes:.75,paris:.45,london:.5,alps:.5,dino:.8,bay:.45,beach:.15,dubai:.12,country:1,bali:.95,nusa:.45,hawaii:.6},WIND:Partial<Record<Region,number>>={alps:.8,dubai:.45,beach:.35,dino:.35,farm:.3,volcano:.7,nusa:.5,country:.25,hawaii:.3};
const LOOPS=['engine0','engine1','engine2','engine3','engine4','engine5','birds','wind','city','sea','rain','crickets','road','grip','jet'] as const,SHOTS=['bell','horn','tick','step1','step2','step3','step4','gull1','gull2','gull3','start','off','door1','door2','brake'] as const;
type Loop=typeof LOOPS[number];const AIR=new Set<string>(['birds','wind','city','sea','rain','crickets']);type Shot=typeof SHOTS[number];
/** How often the engine fires in each of its six recordings, in beats a second (see scripts/build-car-sounds.py). */
export const FIRE=[26,40,58,82,112,150];
/** Speeds where the gears change, in metres a second. */
const GEARS=[0,6,12,19,28,44];
export const revsAt=(v:number)=>{let i=1;while(i<GEARS.length-1&&v>GEARS[i])i++;const k=(v-GEARS[i-1])/(GEARS[i]-GEARS[i-1]);return v<.3?0:Math.min(1,(i===1?.08:.34)+k*(i===1?.62:.5));};
interface Voice {id:number;src:AudioBufferSourceNode;pan:PannerNode;gain:GainNode;filter:BiquadFilterNode;last:number}
/** Seconds of sound before and after each loop in its file (scripts/build-sounds.mjs, build-car-sounds.py). */
const LAP=.1;
/** Some loops jumped where their end runs into their beginning and ticked once a lap (the road every 4.7 s). The last eighth of a
 * second is melted into the first at the place where both swing together, so the lap gets a little shorter and has no seam.
 * `ch` are the channels with LAP seconds before the loop; gives the new length of the lap in seconds. */
export function mend(ch:Float32Array[],rate:number,lap:number):number{const s=Math.round(LAP*rate),P=Math.min(Math.round(lap*rate),ch[0].length-s),F=Math.min(Math.round(.12*rate),P>>3),reach=Math.min(Math.round(.05*rate),P>>3),m=new Float32Array(P);for(const a of ch)for(let i=0;i<P;i++)m[i]+=a[s+i];
 let hh=0,best=-2,cut=0;for(let i=0;i<F;i++)hh+=m[i]*m[i];for(let c=0;c<reach;c+=4){const o=P-F-c;let xy=0,tt=0;for(let i=0;i<F;i++){const v=m[o+i];xy+=v*m[i];tt+=v*v;}const q=xy/Math.sqrt(tt*hh+1e-12);if(q>best){best=q;cut=c;}}
 const M=P-F-cut,k=Math.max(0,best);for(const a of ch)for(let i=0;i<F;i++){const u=i/F,x=Math.sqrt(u),y=Math.sqrt(1-u);a[s+i]=(a[s+i]*x+a[s+M+i]*y)/Math.sqrt(1+2*k*x*y);}return M/rate;}
/** The last thing before the speakers: untouched up to -6 dBFS, then rounded off so that nothing passes -3 dBFS, however much plays at once. */
export const ceiling=(x:number)=>{const a=Math.abs(x);return a<=.5?x:Math.sign(x)*(.5+.2*Math.tanh((a-.5)/.2));};
export class Noise{
 private out:GainNode;private wet:GainNode;private buf=new Map<string,AudioBuffer>();private len:Record<string,number>={};private on=new Map<Loop,{g:GainNode;src:AudioBufferSourceNode}>();private engine:GainNode;private muffle:BiquadFilterNode;private voices:Voice[]=[];private revs=0;private was:{motor:Motor;v:number;dir:number;own:boolean}|null=null;private slip=0;private wake=0;private next={step:0,tick:0,gull:4,foot:0};private asked=false;private dead=false;private lap:Record<string,number>={};private air:BiquadFilterNode;private honked=0;private beeped=0;private nap:ReturnType<typeof setTimeout>|undefined;
 /** The page is hidden: everything fades at once (the music does the same in music.ts). */
 private hide=()=>{if(!document.hidden)return;const g=this.out.gain,t=this.c.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.08);};
 constructor(private c:BaseAudioContext,private base=`${import.meta.env.BASE_URL}sounds/world/`){const out=this.out=c.createGain(),safe=c.createWaveShaper(),curve=new Float32Array(1025);for(let i=0;i<1025;i++)curve[i]=ceiling(i/512-1);safe.curve=curve;safe.oversample='4x';out.gain.value=0;out.connect(safe).connect(c.destination);
  // Birds, crickets, rain and sea hiss a little less on headphones.
  const air=this.air=c.createBiquadFilter();air.type='highshelf';air.frequency.value=5000;air.gain.value=-6;air.connect(out);if(typeof document!=='undefined')document.addEventListener('visibilitychange',this.hide);
  // A little room for single sounds, different on the left and on the right.
  const room=c.createConvolver(),n=Math.floor(c.sampleRate*.7),ir=c.createBuffer(2,n,c.sampleRate);for(let e=0;e<2;e++){const d=ir.getChannelData(e);let l=0;for(let i=0;i<n;i++){l+=(Math.random()*2-1-l)*.35;d[i]=l*Math.exp(-i/n*6.5);}}room.buffer=ir;this.wet=c.createGain();this.wet.gain.value=.16;this.wet.connect(room).connect(out);
  this.engine=c.createGain();this.engine.gain.value=0;this.muffle=c.createBiquadFilter();this.muffle.type='lowpass';this.muffle.frequency.value=700;this.muffle.Q.value=-3;this.engine.connect(this.muffle).connect(out);}
 /** Fetches the recordings once, the most needed first. */
 async load(){if(this.asked)return;this.asked=true;try{this.len=await (await fetch(`${this.base}loops.json`)).json() as Record<string,number>;}catch{this.asked=false;return;}for(const n of [...SHOTS,...LOOPS]){if(this.dead)return;try{const r=await fetch(`${this.base}${n}.m4a`);if(!r.ok)continue;const b=await this.c.decodeAudioData(await r.arrayBuffer());if(this.len[n]&&(LOOPS as readonly string[]).includes(n))this.lap[n]=mend([...Array(b.numberOfChannels)].map((_,i)=>b.getChannelData(i)),b.sampleRate,this.len[n]);this.buf.set(n,b);}catch{/* That one stays silent. */}}}
 get ready(){return this.buf.size>=SHOTS.length+LOOPS.length;}
 private source(n:Loop,at=Math.random()):AudioBufferSourceNode|null{const b=this.buf.get(n),l=this.lap[n]??this.len[n];if(!b||!l)return null;const s=this.c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=LAP;s.loopEnd=Math.min(b.duration-.01,LAP+l);s.start(this.c.currentTime,LAP+at*l);return s;}
 private level(n:Loop,v:number,slow=.8,rate=1){let q=this.on.get(n);if(!q){if(v<.003)return;const src=this.source(n);if(!src)return;const g=this.c.createGain();g.gain.value=0;src.connect(g).connect(n.startsWith('engine')?this.engine:AIR.has(n)?this.air:this.out);this.on.set(n,q={g,src});}const t=this.c.currentTime;q.g.gain.setTargetAtTime(v,t,slow);if(rate!==1||n.startsWith('engine')||n==='road')q.src.playbackRate.setTargetAtTime(rate,t,.09);}
 /** One recording, once. `pan` goes from -1 on the left to 1 on the right. */
 private play(n:Shot,vol:number,pan=0,rate=1,at=0,room=true){const b=this.buf.get(n);if(!b)return;const {c}=this,s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;p.pan.value=Math.max(-1,Math.min(1,pan));s.connect(g).connect(p).connect(this.out);if(room)p.connect(this.wet);s.start(c.currentTime+at);}
 /** The bell of the bicycle rings near 6 kHz: kept soft. */
 bell(){this.play('bell',.45,.12);}
 /** The own horn. Pressed again while it still sounds, it does not pile up. */
 horn(big=false){const t=this.c.currentTime;if(t<this.honked)return;this.honked=t+.45;this.hoot(HORN,0,big,0,.36);}
 /** Somebody else honks: heard from their side of the road, twice and short, never loud, and not again for a while. */
 beep(x:number,z:number,me:{x:number;z:number;look:number},big:boolean,bike:boolean){const t=this.c.currentTime;if(t<this.beeped)return;this.beeped=t+8;const dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz)||1,pan=-(dx*Math.cos(me.look)-dz*Math.sin(me.look))/d,v=HORN*.8/(1+d/14);if(bike){this.play('bell',v*1.5,pan*.8);return;}for(const at of [0,.2])this.hoot(v,pan*.8,big,at,at?.15:.09);}
 /** A car horn is two steel plates that sound a third apart, through a small funnel. Warm rather than shrill: the funnel rings near
  * 1.3 kHz (a bus near 700 Hz) and little above 2.6 kHz gets through, so it never pierces on headphones. */
 private hoot(vol:number,pan:number,big:boolean,at:number,long:number){const {c}=this,t=c.currentTime+at,g=c.createGain(),p=c.createStereoPanner(),f=c.createBiquadFilter(),f2=c.createBiquadFilter(),ring=big?700:1300;f.type='bandpass';f.frequency.value=big?650:1200;f.Q.value=.6;f2.type='lowpass';f2.frequency.value=big?1500:2600;f2.Q.value=-3;p.pan.value=Math.max(-1,Math.min(1,pan));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.setValueAtTime(vol,t+long);g.gain.exponentialRampToValueAtTime(vol*1e-4,t+long+.09);for(const [k,h] of (big?[[185,.6],[233,.5]]:[[349,.6],[440,.5]]) as [number,number][]){const n=24,re=new Float32Array(n),im=new Float32Array(n);for(let i=1;i<n;i++)im[i]=h*(1/i)*(1+.9*Math.exp(-(((i*k-ring)/600)**2))*i*.35);const o=c.createOscillator();o.setPeriodicWave(c.createPeriodicWave(re,im));o.frequency.setValueAtTime(k*.985,t);o.frequency.linearRampToValueAtTime(k,t+.02);o.connect(f);o.start(t);o.stop(t+long+.12);}f.connect(f2).connect(g).connect(p).connect(this.out);p.connect(this.wet);}
 /** The bell of the tram and the doors of a bus. */
 ding(){this.play('bell',.32,-.2,.72);this.play('bell',.27,.2,.6,.34);}
 /** One of the ten bells: a note of a scale. With `all`, the ten play a little tune together. */
 toll(i:number,all=false){const step=[0,2,4,5,7,9,11,12,14,16],one=(n:number,at:number,v=.5)=>this.play('bell',v,(n-4.5)/7,.5*2**(step[n]/12),at);if(!all){one(i,0);return;}[0,2,4,7,6,4,5,7,9,8,7,4,2,1,0].forEach((n,k)=>one(n,k*.34,.4));}
 cheep(){for(let i=0;i<3;i++)this.play('gull2',.3,-.3+i*.3,1.9+i*.12,i*.16);}
 /** A shutter: two short, dry clicks. */
 camera(){for(const [d,r,v] of [[0,1.5,1],[.045,1.1,.6],[.13,.85,.9]] as const)this.play('tick',v*1.4,0,r,d,false);}
 /** Called about ten times a second with what is going on. */
 private breath:AudioBuffer|null=null;
 /** One beat of great wings: a soft, deep rush of air. */
 flap(hard=1){const {c}=this;if(this.dead||c.state!=='running')return;this.breath??=(()=>{const n=Math.floor(c.sampleRate*.8),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l+=(Math.random()*2-1-l)*.22;d[i]=l*2.2;}return b;})();const t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.breath;f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(190,t);f.frequency.linearRampToValueAtTime(420,t+.16);f.frequency.exponentialRampToValueAtTime(120,t+.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34*hard,t+.14);g.gain.exponentialRampToValueAtTime(.001,t+.68);s.connect(f).connect(g).connect(this.out);s.start(t);s.stop(t+.75);}
 step(s:Scene,on:boolean,dt=.1){const {c}=this,t=c.currentTime,R=Math.random,g=this.out.gain;if(on)void this.load();
  // When the calls stop coming (a paused game, a hidden page, a stuck picture), the world fades by itself a second later, and soon after
  // its loops are let go, so that a paused game costs nothing. They come back with the next call.
  if(typeof document!=='undefined'&&document.hidden)on=false;g.cancelScheduledValues(t);g.setTargetAtTime(on?s.quiet?.3:1:0,t,on?.5:.08);if(on)g.setTargetAtTime(0,t+1,.2);clearTimeout(this.nap);this.nap=setTimeout(()=>this.rest(),on?3000:1500);if(!on)return;const v=Math.abs(s.speed);
  // The own engine: two neighbouring recordings melt into each other, both on the same pitch, as the revs climb and fall with the gears.
  const motor=s.foot?'none':s.riding?'big':s.motor,run=motor!=='none'&&motor!=='bike',want=run?revsAt(v)*(s.push?1:.86):0;this.revs+=(want-this.revs)*Math.min(1,dt*(want>this.revs?3.2:4.5));const k=this.revs*4.999,i=Math.floor(k),f=k-i,rate=({sport:1.06,car:.88,big:.62,scooter:1.3,bike:1,none:1})[motor],beat=FIRE[i]*(FIRE[i+1]/FIRE[i])**f;for(let e=0;e<6;e++)this.level(`engine${e}` as Loop,run?e===i?Math.cos(f*Math.PI/2):e===i+1?Math.sin(f*Math.PI/2):0:0,.12,rate*beat/FIRE[e]*(1+Math.sin(t*2.3)*.004));
  // Getting in and out: the door, the starter, and the engine falls silent again.
  const own=!s.foot&&!s.riding&&run,last=this.was,wheels=own&&(motor==='car'||motor==='sport'||motor==='big');if(this.buf.has('off')){if(last&&own&&!last.own){if(wheels)this.play('door2',.6,-.25,1,.02);this.play('start',.55,0,motor==='big'?.8:motor==='scooter'?1.25:1,wheels?.38:0);this.wake=t+(wheels?1.25:.8);}else if(last?.own&&!own){if(last.motor!=='scooter'){this.play('brake',.4,.1,1,0);this.play('door1',.5,-.25,1,.4);this.play('door2',.5,-.25,1,.95);}this.play('off',.4);}}
  this.engine.gain.setTargetAtTime(run&&t>this.wake?(.2+.2*this.revs+(s.push?.16:0))*(motor==='scooter'?.6:motor==='big'?1.1:motor==='sport'?1:.8)*(s.riding?.6:1):0,t,.18);this.muffle.frequency.setTargetAtTime(480+this.revs*(s.push?1900:1000)+(motor==='sport'?300:0),t,.15);
  // The tyres: a hush that grows with the speed, wetter in the rain, and a grip that is heard in hard turns and while braking.
  const roll=!s.foot&&motor!=='none',turn=last&&s.dir!==undefined?Math.abs(Math.atan2(Math.sin(s.dir-last.dir),Math.cos(s.dir-last.dir)))/dt*v:0,slow=last&&last.motor===s.motor?Math.max(0,(last.v-v)/dt):0,hard=roll&&v>4&&motor!=='bike'?Math.max(0,Math.min(1,Math.max((slow-7)/9,(turn-11)/14))):0;this.slip+=(hard-this.slip)*Math.min(1,dt*(hard>this.slip?7:4));
  this.level('road',roll?Math.min(1,(v/26)**1.3)*(motor==='bike'?.22:motor==='scooter'?.24:.34)*(s.rain?1.35:1):0,.2,(.72+Math.min(.6,v/60))*(s.rain?1.25:1));/* The boost: a deep rush of air from behind. */this.level('jet',s.boost?.24:0,s.boost?.08:.25,1.5);this.level('grip',this.slip*.34,.07,.85+Math.min(.3,v/90));this.was={motor:s.motor,v,dir:s.dir??0,own};
  // The places.
  const land=(m:Partial<Record<Region,number>>,o:number)=>m[s.region]??o,day=s.night?0:1,dry=s.rain?.25:1;this.level('city',land(CITY,.04)*(s.night?.42:.72),1.4);this.level('birds',land(BIRDS,.2)*day*dry*.42,1.4);this.level('crickets',s.night&&!s.rain?.3*Math.min(1,land(BIRDS,.2)*1.4):0,1.4);this.level('rain',s.rain?.5:0,1);this.level('sea',Math.max(0,1-Math.max(0,s.sea-4)/70)*.6,.9);this.level('wind',Math.min(.5,land(WIND,.06)*.5+(v/34)**2*.45),.6,.9+Math.min(.5,v/60));
  if(s.high!==undefined){const far=Math.max(.12,1-s.high/90);for(const n of ['city','birds','crickets'] as const){const q=this.on.get(n);q?.g.gain.setTargetAtTime(q.g.gain.value*far,t,.5);}this.level('wind',Math.min(.62,.13+(v/44)**2*.5),.35,.8+Math.min(.75,v/52));return;}
  this.traffic(s,t);if(s.riding||s.quiet)return;
  if(motor==='bike'&&v>1&&!s.push){this.next.tick-=dt;while(this.next.tick<=0){this.play('tick',.16+R()*.05,(R()-.5)*.1,.95+R()*.1,Math.max(0,this.next.tick+dt),false);this.next.tick+=Math.max(.04,.36/v);}}else this.next.tick=0;
  if(s.foot&&v>.5){this.next.step-=dt*v;if(this.next.step<=0){this.next.step=.78;const e=this.next.foot^=1;this.play(`step${1+Math.floor(R()*4)}` as Shot,.34+R()*.1,e?.16:-.16,.92+R()*.16);}}else this.next.step=0;
  if(s.sea<60&&!s.night){this.next.gull-=dt;if(this.next.gull<=0){this.next.gull=7+R()*14;this.play((['gull1','gull2','gull3'] as const)[Math.floor(R()*3)],.16+R()*.12,R()*1.7-.85,.94+R()*.12);}}}
 /** The three nearest cars are heard from their own place on the road, higher when they come and lower when they go. */
 private traffic(s:Scene,t:number){const {c}=this,L=c.listener,near=s.others.map(o=>({o,d:Math.hypot(o.x-s.x,o.z-s.z)})).filter(q=>q.d<46).sort((a,b)=>a.d-b.d).slice(0,3),fx=Math.sin(s.look),fz=Math.cos(s.look);if(L.positionX){L.positionX.setTargetAtTime(s.x,t,.05);L.positionY.setTargetAtTime(1.4,t,.05);L.positionZ.setTargetAtTime(s.z,t,.05);L.forwardX.setTargetAtTime(fx,t,.05);L.forwardY.setTargetAtTime(0,t,.05);L.forwardZ.setTargetAtTime(fz,t,.05);}else{L.setPosition(s.x,1.4,s.z);L.setOrientation(fx,0,fz,0,1,0);}
  for(const q of [...this.voices])if(!near.some(n=>n.o.id===q.id)){q.gain.gain.setTargetAtTime(0,t,.18);q.src.stop(t+1);this.voices.splice(this.voices.indexOf(q),1);}
  for(const {o,d} of near){let q=this.voices.find(e=>e.id===o.id);if(!q){const src=this.source(o.big?'engine0':'engine1');if(!src)return;const pan=c.createPanner(),gain=c.createGain(),filter=c.createBiquadFilter();pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=5;pan.rolloffFactor=1.5;filter.type='lowpass';filter.frequency.value=900;gain.gain.value=0;src.connect(filter).connect(gain).connect(pan).connect(this.out);this.voices.push(q={id:o.id,src,pan,gain,filter,last:d});}
   q.pan.positionX.setTargetAtTime(o.x,t,.05);q.pan.positionY.setTargetAtTime(.6,t,.05);q.pan.positionZ.setTargetAtTime(o.z,t,.05);const towards=Math.max(-24,Math.min(24,(q.last-d)/.1));q.last=d;q.src.playbackRate.setTargetAtTime((o.big?.66:.86)*(1+revsAt(o.v)*.5)*343/(343-towards),t,.12);q.filter.frequency.setTargetAtTime(Math.max(420,1900-d*30),t,.12);q.gain.gain.setTargetAtTime((.1+Math.min(.26,o.v*.022))*(o.big?1.25:1),t,.2);}}
 /** Lets go of every loop while the world is silent. */
 private rest(){if(this.out.gain.value>.001)return;for(const q of [...this.on.values(),...this.voices])try{q.src.stop();}catch{/* Already quiet. */}this.on.clear();this.voices=[];}
 /** The world closes: a quick fade instead of a cut, which would click. */
 stop(){this.dead=true;clearTimeout(this.nap);if(typeof document!=='undefined')document.removeEventListener('visibilitychange',this.hide);const t=this.c.currentTime,g=this.out.gain;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.03);for(const q of [...this.on.values(),...this.voices])try{q.src.stop(t+.3);}catch{/* Already quiet. */}this.on.clear();this.voices=[];setTimeout(()=>this.out.disconnect(),400);}
}
