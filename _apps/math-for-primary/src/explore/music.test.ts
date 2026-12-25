import {existsSync,readFileSync,statSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {choose,chosen,nextSong,OFF,PLAYLISTS,songNow,volume} from './music';
import {FIRE,revsAt} from './noise';
describe('the music',()=>{
 it('has a recording and a credit for every song',()=>{const credits=readFileSync('public/models/CREDITS.txt','utf8');for(const s of PLAYLISTS.flatMap(p=>p.songs)){expect(existsSync(`public/sounds/music/${s.file}.m4a`),s.file).toBe(true);expect(statSync(`public/sounds/music/${s.file}.m4a`).size).toBeGreaterThan(3e5);expect(credits,s.by).toContain(s.by.split('played by ').pop()!);}});
 it('goes round, switches and falls silent',()=>{for(const p of PLAYLISTS){choose(p.id);expect(songNow()).toBe(p.songs[0]);for(let i=0;i<p.songs.length;i++)nextSong();expect(songNow()).toBe(p.songs[0]);}choose(OFF);expect(songNow()).toBeNull();nextSong();expect(songNow()).toBeNull();choose('nothing');expect(chosen()).toBe(OFF);});
 it('makes room for questions and voices',()=>{expect(volume(true,false)).toBeLessThan(volume(false,false)/2);expect(volume(false,true)).toBeLessThan(volume(true,false)/2);});
});
describe('the car',()=>{
 it('has all its recordings, each with a loop length',()=>{const l=JSON.parse(readFileSync('public/sounds/world/loops.json','utf8'));for(const n of ['road','grip','jet',...FIRE.map((_,i)=>`engine${i}`)])expect(l[n],n).toBeGreaterThan(1.4);for(const n of ['start','off','door1','door2','brake'])expect(existsSync(`public/sounds/world/${n}.m4a`),n).toBe(true);});
 it('climbs through the gears',()=>{expect([...FIRE].sort((a,b)=>a-b)).toEqual(FIRE);expect(revsAt(0)).toBe(0);expect(revsAt(5.9)).toBeGreaterThan(revsAt(6.1));expect(revsAt(44)).toBeGreaterThan(revsAt(29));});
});
