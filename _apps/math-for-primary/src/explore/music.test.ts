import {existsSync,readFileSync,statSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {choose,chosen,LOUD,nextSong,OFF,PLAYLISTS,songNow,trim,volume} from './music';
import {ceiling,FIRE,mend,revsAt} from './noise';
describe('the music',()=>{
 it('has a recording and a credit for every song',()=>{const credits=readFileSync('public/models/CREDITS.txt','utf8');for(const s of PLAYLISTS.flatMap(p=>p.songs)){expect(existsSync(`public/sounds/music/${s.file}.m4a`),s.file).toBe(true);expect(statSync(`public/sounds/music/${s.file}.m4a`).size).toBeGreaterThan(3e5);expect(credits,s.by).toContain(s.by.split('played by ').pop()!);}});
 it('goes round, switches and falls silent',()=>{for(const p of PLAYLISTS){choose(p.id);expect(songNow()).toBe(p.songs[0]);for(let i=0;i<p.songs.length;i++)nextSong();expect(songNow()).toBe(p.songs[0]);}choose(OFF);expect(songNow()).toBeNull();nextSong();expect(songNow()).toBeNull();choose('nothing');expect(chosen()).toBe(OFF);});
 it('makes room for questions and voices',()=>{expect(volume(true,false)).toBeLessThan(volume(false,false)/2);expect(volume(false,true)).toBeLessThan(volume(true,false)/2);});
 it('stays well below the car, and every song as loud as the others',()=>{expect(20*Math.log10(volume(false,false))).toBeLessThan(-12);for(const s of PLAYLISTS.flatMap(p=>p.songs)){expect(LOUD[s.file],s.file).toBeLessThan(-16);expect(Math.abs(20*Math.log10(trim(s.file))),s.file).toBeLessThan(3);}});
});
describe('the car',()=>{
 it('loops without a jump where the end meets the beginning',()=>{const r=8000,pad=r/10,f=101.3,a=new Float32Array(pad*2+r);for(let i=0;i<a.length;i++)a[i]=Math.sin(2*Math.PI*f*(((i-pad)%r+r)%r)/r);const step=2*Math.PI*f/r,seam=(l:number)=>Math.abs(a[pad]-a[pad+Math.round(l*r)-1]);expect(seam(1)).toBeGreaterThan(step*5);const l=mend([a],r,1);expect(l).toBeLessThan(1);expect(l).toBeGreaterThan(.8);expect(seam(l)).toBeLessThan(step*1.2);});
 it('never lets anything pass -3 dBFS and leaves soft sound alone',()=>{for(const x of [0,.1,-.3,.5])expect(ceiling(x)).toBe(x);for(let x=-20;x<=20;x+=.01)expect(Math.abs(ceiling(x))).toBeLessThan(10**(-3/20));});
 it('has all its recordings, each with a loop length',()=>{const l=JSON.parse(readFileSync('public/sounds/world/loops.json','utf8'));for(const n of ['road','grip','jet',...FIRE.map((_,i)=>`engine${i}`)])expect(l[n],n).toBeGreaterThan(1.4);for(const n of ['start','off','door1','door2','brake'])expect(existsSync(`public/sounds/world/${n}.m4a`),n).toBe(true);});
 it('climbs through the gears',()=>{expect([...FIRE].sort((a,b)=>a-b)).toEqual(FIRE);expect(revsAt(0)).toBe(0);expect(revsAt(5.9)).toBeGreaterThan(revsAt(6.1));expect(revsAt(44)).toBeGreaterThan(revsAt(29));});
});
