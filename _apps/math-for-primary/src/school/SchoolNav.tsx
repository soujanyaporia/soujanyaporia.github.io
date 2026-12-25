import {CloudStatusPill} from '../components/cloudSync/CloudSyncContext';
import {useEffect,useRef,type ReactNode} from 'react';
import {useAccount} from './AccountContext';
import {useProgress} from '../state/ProgressContext';
import {useRoute} from '../app/router';
import {Icon,type IconName} from '../ui/Icon';
import {MotionToggle,SoundToggle} from '../ui/Adventure';
import {Emblem} from '../ui/Emblem';
import {PUBLIC_BASE} from '../seo/paths';
import './school.css';

type Link={label:string;short?:string;to:string;icon:IconName;active:boolean};
/** A disclosure that closes on navigation, outside taps and Escape. */
function More({children}:{children:ReactNode}){
 const box=useRef<HTMLDetailsElement>(null),route=useRoute();
 useEffect(()=>{if(box.current)box.current.open=false;},[route]);
 useEffect(()=>{const outside=(e:PointerEvent)=>{if(box.current?.open&&e.target instanceof Node&&!box.current.contains(e.target))box.current.open=false;};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[]);
 return <details className="shell-more" ref={box} onKeyDown={e=>{if(e.key==='Escape'&&box.current?.open){box.current.open=false;box.current.querySelector('summary')?.focus();e.stopPropagation();}}}><summary><Icon name="user" size={21}/><span>Grown-ups</span></summary><div className="shell-panel" onClick={e=>{if(e.target instanceof Element&&e.target.closest('a')&&box.current)box.current.open=false;}}>{children}</div></details>;
}
export function SchoolNav(){
 const {user,connection}=useAccount(),{syncStatus,status,progress}=useProgress(),route=useRoute(),staff=!!user&&user.role!=='student',name=user?.name||progress.profile.name;
 const main:Link[]=[
  {label:'Lessons',to:'#/',icon:'book',active:['home','welcome','teach'].includes(route.name)&&!(route.name==='teach'&&!route.id)},
  {label:'Play',to:'#/play',icon:'map',active:route.name==='play'},
  {label:'Practise',to:'#/daily',icon:'target',active:['daily','papers','skills','missions'].includes(route.name)},
  {label:'My stars',to:'#/progress',icon:'star',active:route.name==='progress'},
 ];
 const explore:Link[]=[
  {label:'My child’s week',to:'#/parents',icon:'chart',active:route.name==='parents'},
  {label:'List of all lessons',to:'#/teach',icon:'book',active:route.name==='teach'&&!route.id},
  {label:'Maths Lab',to:'#/lab',icon:'bulb',active:route.name==='lab'},
 ];
 const link=(l:Link)=><a key={l.to} href={l.to} aria-current={l.active?'page':undefined}><Icon name={l.icon} size={21}/><span>{l.label}</span></a>;
 const panel=<>{explore.map(link)}<hr/><div className="small-links"><a href="#/curriculum">Syllabus</a><a href={`${PUBLIC_BASE}lessons/`}>Lesson guides</a><a href="#/about">About &amp; help</a><a href={staff?'#/school':'#/school-start'}>{staff?'My school':'For schools'}</a>{!user&&<a href="#/account">School sign in</a>}</div><hr/><div className="shell-prefs"><SoundToggle/><MotionToggle/></div></>;
 return <>
  <header className="shell-bar"><div className="shell-inner">
   <a className="shell-brand" href="#/welcome" aria-label="Singapore Primary Maths, home"><Emblem/><span>Singapore<span>Primary Maths</span></span></a>
   <nav className="shell-nav" aria-label="Main navigation">{main.map(link)}<More>{panel}</More></nav>
   <div className="shell-end">
    {user?.role==='student'&&!user.mustChange&&<span className={`shell-sync sync-${status.state}`} role="status">{status.state==='expired'||status.state==='error'?<a href="#/account">{syncStatus}</a>:syncStatus}</span>}
    {staff&&connection==='offline'&&<span className="shell-sync" role="status">Offline. School pages need a connection.</span>}
    <CloudStatusPill/>
    <a className="shell-user" href={user?'#/account':'#/guest'} title={name||'Your profile'} aria-label={user?`Account for ${user.name}`:name?`Guest profile for ${name}`:'Create a guest profile'}><Icon name="user" size={21}/></a>
   </div>
  </div></header>
  <nav className="shell-tabs" aria-label="Main navigation, small screens">{main.map(link)}<More>{panel}</More></nav>
 </>;
}
