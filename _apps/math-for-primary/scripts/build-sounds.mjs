/**
 * Makes the sounds of the open world from public-domain (CC0) recordings on OpenGameArt; sources are listed in public/models/CREDITS.txt.
 * Loops are cut so that their end runs into their beginning, and carry a tenth of a second of overlap on both sides, so that no player
 * leaves a gap. Run on a Mac: node scripts/build-sounds.mjs <folder with the recordings as 16-bit .wav>
 */
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFileSync} from 'node:child_process';
const dir=process.argv[2],OUT='public/sounds/world',RATE=44100,LAP=.1;fs.mkdirSync(OUT,{recursive:true});const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sounds-'));
function read(name){const b=fs.readFileSync(path.join(dir,name+'.wav'));let i=12,ch=2,rate=RATE;for(;i<b.length-8;){const id=b.toString('latin1',i,i+4),n=b.readUInt32LE(i+4);if(id==='fmt '){ch=b.readUInt16LE(i+10);rate=b.readUInt32LE(i+12);}if(id==='data'){const k=Math.min(n,b.length-i-8)/2/ch|0,c=Array.from({length:ch},()=>new Float32Array(k));for(let q=0;q<k;q++)for(let e=0;e<ch;e++)c[e][q]=b.readInt16LE(i+8+(q*ch+e)*2)/32768;if(rate===RATE)return c;const m=Math.floor(k*RATE/rate);return c.map(a=>{const o=new Float32Array(m);for(let q=0;q<m;q++){const p=q*rate/RATE,u=p|0;o[q]=a[u]+((a[u+1]??a[u])-a[u])*(p-u);}return o;});}i+=8+n+(n&1);}throw Error(name);}
const stereo=c=>c.length>1?c.slice(0,2):[c[0],c[0].slice()],cut=(c,from,secs)=>c.map(a=>a.slice(Math.round(from*RATE),Math.round((from+secs)*RATE)));
/** Takes away rumble below, or hiss above, a pitch. */
const pass=(c,f,high)=>c.map(a=>{const w=2*Math.PI*f/RATE,al=Math.sin(w)/1.414,k=Math.cos(w),b0=(high?1+k:1-k)/2,b1=high?-(1+k):1-k,a0=1+al,o=new Float32Array(a.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<a.length;i++){const x=a[i],y=(b0*x+b1*x1+b0*x2+2*k*y1-(1-al)*y2)/a0;x2=x1;x1=x;y2=y1;y1=y;o[i]=y;}return o;});
const loud=(c,db,cap=.85)=>{let s=0,p=0,n=0;for(const a of c)for(const x of a){s+=x*x;n++;p=Math.max(p,Math.abs(x));}const g=Math.min(10**(db/20)/Math.sqrt(s/n+1e-12),cap/(p||1));return c.map(a=>a.map(x=>x*g));};
/** Sudden knocks are pressed down, so that nothing startles in a quiet background. */
const calm=(c,k=3.2)=>{const n=c[0].length,win=Math.round(RATE*.03),env=[];for(let i=0;i<n;i+=win){let s=0,m=0;for(const a of c)for(let q=i;q<Math.min(n,i+win);q++){s+=a[q]*a[q];m++;}env.push(Math.sqrt(s/m));}const mid=[...env].sort((a,b)=>a-b)[env.length>>1]*k,g=env.map(e=>e>mid?mid/e:1);return c.map(a=>a.map((x,i)=>{const p=i/win-.5,u=Math.max(0,Math.floor(p)),f=Math.max(0,Math.min(1,p-u));return x*(g[u]*(1-f)+(g[Math.min(g.length-1,u+1)])*f);}));};
/** The end melts into the beginning over `fade` seconds. */
const loop=(c,fade)=>{const f=Math.round(fade*RATE),n=c[0].length-f;return c.map(a=>{const o=a.slice(0,n);for(let i=0;i<f;i++){const k=i/f;o[i]=a[i]*Math.sin(k*Math.PI/2)+a[n+i]*Math.cos(k*Math.PI/2);}return o;});};
const loops={};const lap=(c,name)=>{if(name)loops[name]=+(c[0].length/RATE).toFixed(6);const l=Math.round(LAP*RATE);return c.map(a=>{const o=new Float32Array(a.length+2*l);for(let i=0;i<o.length;i++)o[i]=a[((i-l)%a.length+a.length)%a.length];return o;});};
const edges=(c,s=.004,e=.03)=>c.map(a=>{const o=a.slice(),i0=s*RATE,i1=e*RATE;for(let i=0;i<i0;i++)o[i]*=i/i0;for(let i=0;i<i1;i++)o[o.length-1-i]*=i/i1;return o;});
const save=(name,c,kbps)=>{const n=c[0].length,ch=c.length,b=Buffer.alloc(44+n*ch*2);b.write('RIFF',0);b.writeUInt32LE(36+n*ch*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(ch,22);b.writeUInt32LE(RATE,24);b.writeUInt32LE(RATE*ch*2,28);b.writeUInt16LE(ch*2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*ch*2,40);for(let i=0;i<n;i++)for(let e=0;e<ch;e++)b.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(c[e][i]*32767))),44+(i*ch+e)*2);const w=path.join(tmp,name+'.wav'),o=`${OUT}/${name}.m4a`;fs.writeFileSync(w,b);execFileSync('afconvert',['-f','m4af','-d','aac','-b',String(kbps*1000),'-q','127',w,o]);console.log(name.padEnd(9),(n/RATE).toFixed(1)+'s',Math.round(fs.statSync(o).size/1024)+' KB');};
const mix=(secs,l)=>{const n=Math.round(secs*RATE),o=[new Float32Array(n),new Float32Array(n)];for(const [c,at,gain,pan=0] of l){const s=stereo(c),L=Math.cos((pan+1)*Math.PI/4)*1.414*gain,R=Math.sin((pan+1)*Math.PI/4)*1.414*gain,a=Math.round(at*RATE);for(let i=0;i<s[0].length;i++){const q=(a+i)%n;o[0][q]+=s[0][i]*L;o[1][q]+=s[1][i]*R;}}return o;};
/** Both ears get the same. */
const even=c=>{const e=c.map(a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length)),m=Math.sqrt(e[0]*e[1]);return c.map((a,i)=>a.map(x=>x*m/e[i]));};
const amb=(name,c,fade,db,kbps=88)=>save(name,lap(loud(even(loop(c,fade)),db),name),kbps);
amb('rain',calm(pass(cut(read('amb_rain_loop_1'),20,17),160,true),2),3,-26);
amb('birds',pass(cut(read('birds-isaiah658_0'),1,28),700,true),2.5,-30);
amb('crickets',pass(cut(read('crickets_1'),.2,11),900,true),1.2,-32);
amb('wind',calm(pass(cut(read('park_ambience_wind'),40,17),110,true),2),3,-28);
{const t=calm(pass(read('gatve_Varniu_2'),120,true),2.4)[0];/* One microphone: two different minutes, left and right, make a street that is wide. */amb('city',pass([t.slice(RATE*2,RATE*28),t.slice(RATE*31,RATE*57)],5200,false),2.5,-29);}
{const w=[1,2,3].map(i=>edges(pass(read(`wave_0${i}_cc0-18363__jasinski__alkaibeach`),90,true),.35,1));save('sea',lap(loud(even(mix(17,[[w[0],0,1,-.35],[w[1],3.1,.85,.4],[w[0],5.4,.8,.25],[w[2],8.2,1,-.2],[w[1],10,.75,-.5],[w[0],11.6,1,.45],[w[2],14.4,.85,.1],[w[1],15.6,.6,-.3]])),-27),'sea'),88);}
// The engine, the tyres and the doors of the car: scripts/build-car-sounds.py, afterwards.
save('bell',edges(loud(read('rotating_bicycle_bell-1'),-20)),72);save('horn',edges(loud(read('bicycle_horn-1'),-22)),64);
for(const [i,n] of [[1,'Seagull_Ambient_1'],[2,'Seagull_Ambient_3'],[3,'Seagull_Ambient_5']])save('gull'+i,edges(loud(pass(read(n),400,true),-26),.02,.12),72);
for(let i=1;i<5;i++)save('step'+i,edges(loud(pass(read(i===1?'01-footstep_0':`0${i}-footstep`),70,true),-24,.6)),56);
{const c=pass(read('bicycle_spokes-1'),900,true)[0];let at=0,top=0;for(let i=0;i<c.length-2000;i++)if(Math.abs(c[i])>top){top=Math.abs(c[i]);at=i;}save('tick',edges(loud([c.slice(Math.max(0,at-60),at+1500)],-26,.5),.001,.02),56);}
fs.writeFileSync(`${OUT}/loops.json`,JSON.stringify(loops));fs.rmSync(tmp,{recursive:true});
