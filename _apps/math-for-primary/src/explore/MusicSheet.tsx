import {Icon} from '../ui/Icon';
import {useDialogFocus} from '../ui/useDialogFocus';
import {choose,nextSong,OFF,PLAYLISTS,useSong} from './music';

/** Pick the music for the road. */
export function MusicSheet({sound,onSound,onClose}:{sound:boolean;onSound:()=>void;onClose:()=>void}){const box=useDialogFocus(true,onClose),{list,song}=useSong(),pick=(id:string)=>{choose(id);if(id!==OFF&&!sound)onSound();};
 return <div className="game-shade" onClick={onClose}><div className="game-card wide music-card" ref={box} role="dialog" aria-modal="true" aria-labelledby="music-title" onClick={e=>e.stopPropagation()}><button type="button" className="game-x" aria-label="Close" onClick={onClose}><Icon name="close" size={24}/></button><h2 id="music-title">Music</h2>
  <div className="playlists" role="group" aria-label="Playlists">{PLAYLISTS.map(p=><button key={p.id} type="button" aria-pressed={sound&&list===p.id} onClick={()=>pick(p.id)}><span aria-hidden="true">{p.icon}</span><b>{p.name}</b><small>{p.says}</small></button>)}<button type="button" aria-pressed={!sound||list===OFF} onClick={()=>pick(OFF)}><span aria-hidden="true">🔇</span><b>No music</b><small>Only the sounds of the world</small></button></div>
  {sound&&song&&<div className="now-playing"><p role="status"><span className="bars" aria-hidden="true"><i/><i/><i/></span><b>{song.title}</b><small>{song.by}</small></p><button type="button" className="game-play" onClick={nextSong}>Next song</button></div>}</div></div>;}
