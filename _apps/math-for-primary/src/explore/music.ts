import {useEffect,useSyncExternalStore} from 'react';
import {audioContext} from '../lib/sound';
import {narrating} from '../media/narration';
import {browserStorage} from '../primary/sessionStore';

/** The music of the open world: free recordings (CC0, see scripts/build-music.py and public/models/CREDITS.txt) in five playlists that go round and round. */
export interface Song {file:string;title:string;by:string}
export interface Playlist {id:string;name:string;icon:string;says:string;songs:Song[]}
const by=(who:string,...l:[file:string,title:string][]):Song[]=>l.map(([file,title])=>({file,title,by:who})),JJ='Juhani Junkala',KI='J. S. Bach, played by Kimiko Ishizaka',MM='Memoraphile';
export const PLAYLISTS:Playlist[]=[
 {id:'sunny',name:'Sunny drive',icon:'☀️',says:'Happy tunes for the road',songs:[...by(JJ,['grasslands','Grasslands'],['tropical-island','Tropical Island']),...by(MM,['gone-fishin','Gone Fishin’']),...by(JJ,['childhood-friends','Childhood Friends']),...by(MM,['beary-fishy','Beary Fishy'])]},
 {id:'calm',name:'Calm',icon:'🌿',says:'Slow and soft',songs:[...by(JJ,['peaceful-days','Peaceful Days'],['summer-memories','Summer Memories'],['sand-castles','Sand Castles'],['a-place-i-call-home','A Place I Call Home']),...by('Kistol',['snowfall','Snowfall'])]},
 {id:'night',name:'Night drive',icon:'🌙',says:'For city lights',songs:[...by('omfgdude',['chill-lofi','Chill Lofi']),...by(JJ,['prairie-nights','Prairie Nights']),...by('Joth',['next-to-you','Next to You']),...by(JJ,['innocence','Innocence'])]},
 {id:'adventure',name:'Adventure',icon:'🏰',says:'Castles and faraway places',songs:[...by('RandomMind',['minstrel-dance','Minstrel Dance']),...by('pauliuw',['field-of-dreams','The Field of Dreams']),...by('cynicmusic',['town-theme','Town Theme'])]},
 {id:'piano',name:'Piano',icon:'🎹',says:'Real piano music by Bach',songs:by(KI,['bach-1','Variation 1'],['bach-7','Variation 7'],['bach-18','Variation 18'],['bach-19','Variation 19'],['bach-aria','Aria'])},
];
export const OFF='off';const KEY='math-for-primary.music.v1',kv=browserStorage(),ears=new Set<()=>void>(),tell=()=>{for(const f of ears)f();};
const known=(id:unknown)=>id===OFF||PLAYLISTS.some(p=>p.id===id);
let list=(()=>{try{const v=kv?.getItem(KEY);return known(v)?v!:PLAYLISTS[0].id;}catch{return PLAYLISTS[0].id;}})(),at=0,from=0;
export const chosen=()=>list;
export const songNow=():Song|null=>{const p=PLAYLISTS.find(q=>q.id===list);return p?p.songs[at%p.songs.length]:null;};
/** Another playlist, or none. It starts with its first song. */
export function choose(id:string){if(!known(id)||id===list)return;list=id;at=0;from=0;try{kv?.setItem(KEY,id);}catch{/* Only a preference. */}tell();}
/** The next song. After the last one comes the first one again. */
export function nextSong(){const p=PLAYLISTS.find(q=>q.id===list);if(!p)return;at=(at+1)%p.songs.length;from=0;tell();}
/** How loud: soft under the world, softer while a question or a card is open, and hardly there while somebody speaks. */
export const volume=(quiet:boolean,speaking:boolean)=>speaking?.05:quiet?.14:.32;
class Player{
 private el=new Audio();private g:GainNode;private file='';private fails=0;
 constructor(private c:AudioContext){this.g=c.createGain();this.g.gain.value=0;c.createMediaElementSource(this.el).connect(this.g).connect(c.destination);this.el.preload='auto';this.el.onended=()=>{this.fails=0;nextSong();};this.el.onplaying=()=>{this.fails=0;};this.el.onerror=()=>{if(this.file&&++this.fails<4)nextSong();};}
 step(on:boolean,quiet:boolean){const s=on?songNow():null,t=this.c.currentTime;if(!s){this.g.gain.setTargetAtTime(0,t,.12);if(!this.el.paused&&this.g.gain.value<.01)this.el.pause();return;}
  if(s.file!==this.file){this.file=s.file;this.el.src=`${import.meta.env.BASE_URL}sounds/music/${s.file}.m4a`;if(from)this.el.currentTime=from;}
  if(this.el.paused&&!this.el.ended&&this.fails<4)void this.el.play().catch(()=>{/* The page has not been touched yet. */});from=this.el.currentTime;this.g.gain.setTargetAtTime(volume(quiet,narrating()),t,quiet?.25:.6);}
 stop(){from=this.el.currentTime;this.file='';this.el.onended=this.el.onerror=null;this.el.pause();this.el.removeAttribute('src');this.g.disconnect();}
}
/** Plays while the open world is there. */
export function useMusic(on:boolean,quiet:boolean){useEffect(()=>{let p:Player|null=null;const step=()=>{const want=on&&!document.hidden;if(!p){if(!want||list===OFF)return;const c=audioContext();if(!c)return;p=new Player(c);}p.step(want,quietNow.q);},t=window.setInterval(step,200);ears.add(step);document.addEventListener('visibilitychange',step);return()=>{clearInterval(t);ears.delete(step);document.removeEventListener('visibilitychange',step);p?.stop();};},[on]);useEffect(()=>{quietNow.q=quiet;},[quiet]);}
const quietNow={q:false};
export function useSong(){useSyncExternalStore(f=>{ears.add(f);return()=>{ears.delete(f);};},()=>`${list}:${at}`);return {list,song:songNow()};}
