import {useEffect,useRef} from 'react';
import {useAccount} from '../school/AccountContext';
import {cleanSave,mergeWorld,type WorldSave} from './save';

/**
 * Carries the big world of a signed-in school pupil between devices. Families use the Cloud Pass instead. Both copies are joined,
 * so nothing found, won or bought is lost. If the school service does not know worlds yet, everything simply stays on this device.
 */
type Api=(path:string,method?:string,body?:unknown)=>Promise<unknown>;
export class WorldCloud{
 private rev=0;private off=false;private busy=false;private last='';
 constructor(private api:Api,private here:()=>WorldSave,private apply:(w:WorldSave)=>void){}
 private strip=(w:WorldSave)=>({...w,at:null});
 private join(raw:unknown){const far=cleanSave(raw);if(far)this.apply({...mergeWorld(this.here(),far),at:this.here().at});}
 async open(){try{const r=await this.api('/world') as {rev:number;world:unknown};this.rev=r.rev;if(r.world){this.last=JSON.stringify(this.strip(cleanSave(r.world)??this.here()));this.join(r.world);}await this.save();}catch(e){this.stop(e);}}
 async save(){if(this.off||this.busy)return;const world=this.strip(this.here()),text=JSON.stringify(world);if(text===this.last)return;this.busy=true;try{const r=await this.api('/world','POST',{rev:this.rev,world}) as {rev:number};this.rev=r.rev;this.last=text;}catch(e){const d=e as {status?:number;data?:{rev?:number;world?:unknown}};if(d.status===409&&d.data&&typeof d.data.rev==='number'){this.rev=d.data.rev;this.join(d.data.world);}else this.stop(e);}finally{this.busy=false;}}
 /** 404: an older service. 413 or 400: too large or not understood. A lost connection is tried again later. */
 private stop(e:unknown){const s=(e as {status?:number}).status;if(s===404||s===400||s===413||s===403)this.off=true;}
}
export function useWorldCloud(here:()=>WorldSave,apply:(w:WorldSave)=>void){const {user,api}=useAccount(),fn=useRef({here,apply,api});fn.current={here,apply,api};const id=user?.role==='student'&&!user.mustChange?user.id:null;
 useEffect(()=>{if(!id)return;const c=new WorldCloud((p,m,b)=>fn.current.api(p,m,b),()=>fn.current.here(),w=>fn.current.apply(w));void c.open();const t=window.setInterval(()=>void c.save(),25000),away=()=>{if(document.visibilityState==='hidden')void c.save();};document.addEventListener('visibilitychange',away);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',away);void c.save();};},[id]);}
