import {DRIVERS,PAINTS,type DriverId} from '../home/garage';
import {Icon} from '../ui/Icon';
import {useDialogFocus} from '../ui/useDialogFocus';
import {VEHICLES} from './cars';
import {WEAR} from './daily';
import {MONSTERS} from './monsters';
import type {WorldSave} from './save';

/** The garage: what a child owns can be used at once, everything else is bought with stars and kept for ever. */
export function Shop({save,stars,vehicles=true,onPick,onBuy,onClose,onDrive,onMe,photos={}}:{/** Straight back to the road. */onDrive?:()=>void;/** Change the character. */onMe?:()=>void;/** Real pictures of the rides, when the world is open. */photos?:Record<string,string>;save:WorldSave;stars:number;vehicles?:boolean;onPick:(what:Partial<Pick<WorldSave,'vehicle'|'who'|'color'|'wear'|'me'>>)=>void;onBuy:(id:string,price:number,name:string)=>void;onClose:()=>void}){
 const box=useDialogFocus(true,onClose),has=(id:string)=>save.owned.includes(id),cell=(id:string,name:string,price:number,on:boolean,pick:()=>void,face:React.ReactNode,style?:React.CSSProperties)=>{const mine=has(id),can=stars>=price;return <li key={id}><button type="button" className={mine?'':can?'can-buy':'too-dear'} aria-pressed={on} style={style} aria-label={mine?name:can?`Buy ${name} for ${price} stars`:`${name}, ${price} stars. You need ${price-stars} more`} onClick={()=>mine?pick():can?onBuy(id,price,name):undefined} aria-disabled={!mine&&!can}>{face}<span>{mine?name:`★ ${price}`}</span></button></li>;};
 return <div className="garage shop" ref={box} role="dialog" aria-modal="true" aria-labelledby="shop-title"><button type="button" className="game-x" aria-label="Close" onClick={onClose}><Icon name="close" size={26}/></button><h2 id="shop-title">Garage</h2><p>You have <b>★ {stars}</b> to spend.</p>
  {vehicles&&<><h3>Ride</h3><ul className="garage-pets shop-rides">{VEHICLES.map(v=>cell(v.id,v.name,v.stars,save.vehicle===v.id,()=>onPick({vehicle:v.id}),photos[v.id]?<img className="ride-photo" src={photos[v.id]} alt="" width="160" height="100"/>:<b aria-hidden="true">{v.icon}</b>))}</ul></>}
  {onMe&&<button type="button" className="game-again" onClick={onMe}>Change my character</button>}
  {!vehicles&&<><h3>Driver</h3><ul className="garage-pets">{DRIVERS.map(d=>cell(d.id,d.name,d.stars,save.who===d.id,()=>onPick({who:d.id as DriverId}),<img src={`${import.meta.env.BASE_URL}friends/${d.id}.webp`} alt="" width="86" height="86" loading="lazy"/>))}</ul></>}
  {vehicles&&save.clothes.length>0&&<><h3>Clothes</h3><ul className="garage-pets">{WEAR.filter(w=>save.clothes.includes(w.id)).map(w=>{const on=save.wear[w.slot]===w.id;return <li key={w.id}><button type="button" aria-pressed={on} onClick={()=>onPick({wear:{...save.wear,[w.slot]:on?undefined:w.id}})}><b className="wear-icon" aria-hidden="true">{w.icon}</b><span>{w.name}</span></button></li>;})}</ul></>}
  <h3>Paint</h3><ul className="garage-paints">{PAINTS.map(c=>cell(c.id,c.name,c.stars,save.color===c.id,()=>onPick({color:c.id}),null,{background:c.id}))}</ul>
  {vehicles&&<><h3>Monster friends</h3><ul className="garage-pets monster-pals">{MONSTERS.map(m=><li key={m.id} className={save.monsters[m.id]?'':'is-secret'}><b aria-hidden="true">{save.monsters[m.id]?m.icon:'?'}</b><span>{save.monsters[m.id]?m.name:'Not met yet'}</span></li>)}</ul></>}
  <button type="button" className="garage-go" onClick={onDrive??onClose}>Let’s drive!</button></div>;
}
