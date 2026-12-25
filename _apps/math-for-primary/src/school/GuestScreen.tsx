import { CloudStatusPill } from '../components/cloudSync/CloudSyncContext';
import {useEffect,useState,type FormEvent} from 'react';
import {useAccount} from './AccountContext';
import {useProgress} from '../state/ProgressContext';
import type {Track} from './curriculum';
import {localStorageRepository} from '../state/progress';
import {guestSetup} from './guestSetup';
import {Band} from '../primary/PrimaryHome';
import './school.css';
export function GuestScreen(){
 const {user}=useAccount(),{progress,restoreLocal}=useProgress();
 const [name,setName]=useState(progress.profile.name||''),[level,setLevel]=useState(progress.primary?.selection?.level??1),[track,setTrack]=useState<Track>(progress.primary?.selection?.track??'standard'),[saved,setSaved]=useState(false),[temporary,setTemporary]=useState(false);
 useEffect(()=>{setName(progress.profile.name||'');setLevel(progress.primary.selection?.level??1);setTrack(progress.primary.selection?.track??'standard');},[progress.profile.name,progress.primary.selection?.level,progress.primary.selection?.track]);
 const exists=!!progress.profile.name;
 function submit(e:FormEvent){e.preventDefault();if(user)return;const next=guestSetup(progress,name,level,track);if(restoreLocal(next)){setName(next.profile.name);const stored=localStorageRepository.load();setTemporary(stored?.profile.name!==next.profile.name||stored?.primary.selection?.level!==level||stored?.primary.selection?.track!==next.primary.selection?.track);setSaved(true);}}
 if(user)return <main className="school-page"><h1>You’re using your school account.</h1><p>Sign out first to use the guest profile on this browser.</p><a className="btn" href="#/account">Open my account</a></main>;
 return <main className="learn-page guest-page"><Band/><p className="guest-note">No email. No password.</p><h1>{saved?`You’re ready, ${name}!`:exists?'Your name and year':'What shall we call you?'}</h1><p className="school-lead">Pick a made-up name and your year.</p>
 {saved?<section className="school-panel" role="status"><h2>P{level}{level>=5?` ${track==='foundation'?'Foundation':'Standard'}`:''} is ready</h2><p>{temporary?'This browser could not save your profile. You can play now, but your changes may be lost when you close the page.':'Your profile is saved on this browser.'}</p><p>Your existing progress is still here. Lessons and games now use your chosen level.</p><div className="loading-actions"><a className="btn" href="#/teach">Start learning →</a><a className="btn btn-soft" href="#/">Play the games</a><button className="btn btn-soft" onClick={()=>setSaved(false)}>Edit profile</button></div></section>:<form className="school-panel school-form" onSubmit={submit}><label>Nickname <small>Use a made-up name, not your real one.</small><input value={name} onChange={e=>setName(e.target.value)} maxLength={30} placeholder="Explorer" autoComplete="off"/></label><fieldset className="learn-top"><legend>Your year</legend><div className="level-pick">{[1,2,3,4,5,6].map(n=><button key={n} type="button" aria-pressed={n===level} aria-label={`Primary ${n}`} onClick={()=>setLevel(n)}>P{n}</button>)}</div></fieldset>{level>=5&&<label>Maths course<select value={track} onChange={e=>setTrack(e.target.value as Track)}><option value="standard">Standard Mathematics</option><option value="foundation">Foundation Mathematics</option></select></label>}<button className="btn">{exists?'Save changes':'That’s me!'}</button></form>}
 <div className="school-note"><strong>Keep your learning safe</strong><p>Your progress saves on this device as you learn. A free Cloud Pass can back it up and merge it with another device. Keep your secret recovery code safe, and use shared-computer mode at school.</p><div className="cloud-guest-save"><CloudStatusPill/></div><a href="#/about/passport">Save or move my progress →</a></div><p><a href="#/account">Have school sign-in details?</a></p></main>;
}
