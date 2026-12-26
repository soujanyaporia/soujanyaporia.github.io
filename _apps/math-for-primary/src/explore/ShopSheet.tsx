import {useState} from 'react';
import type {Track} from '../school/curriculum';
import {Icon} from '../ui/Icon';
import {useDialogFocus} from '../ui/useDialogFocus';
import {bill,cash,petrol,priceFor,stock,type Item,type Shop} from './daily';
import {shuffled,type Try} from './jobs';
import {SWAP} from './save';

/** Shopping as in real life: choose, work out the bill, pay, and check the change. */
export function ShopSheet({shop,level,track,money,stars,owned,tank,none=false,onAnswer,onPaid,onSwap,onClose}:{shop:Shop;level:number;track:Track;money:number;stars:number;owned:string[];/** Petrol left in the car in use, 0 to 100. */tank:number;/** A bicycle: nothing to fill. */none?:boolean;onAnswer:(right:boolean)=>void;onPaid:(items:Item[],pay:number,clean:boolean)=>void;onSwap:()=>void;onClose:()=>void}){
 const box=useDialogFocus(true,onClose),[basket,setBasket]=useState<Item[]>([]),[steps,setSteps]=useState<Try[]|null>(null),[at,setAt]=useState(0),[pay,setPay]=useState(0),[slips,setSlips]=useState(0),[done,setDone]=useState(false),[pump]=useState(()=>petrol(100-tank,level)),fill=shop.kind==='petrol';
 const list=stock(shop).filter(i=>!owned.includes(i.id)),price=(i:Item)=>priceFor(i.price,level),total=basket.reduce((n,i)=>n+price(i),0),cost=fill?pump.price:total,short=cost-money,many=shop.kind==='clothes'?2:3;
 const start=()=>{if(fill){setSteps([pump.ask]);setPay(pump.price);}else{const b=bill(basket.map(price),level,track);setSteps(b.steps);setPay(b.pay);}setAt(0);},finish=(clean:boolean)=>{setDone(true);onPaid(basket,pay,clean);};
 return <div className="game-shade"><div className="game-card wide shopping" ref={box} role="dialog" aria-modal="true" aria-labelledby="shopping-title"><button type="button" className="game-x" aria-label="Close" onClick={onClose}><Icon name="close" size={24}/></button><header><span aria-hidden="true">{shop.icon}</span><h2 id="shopping-title">{shop.name}</h2><b className="purse">🪙 {cash(money)}</b></header>
  {fill&&none?<div className="paid"><p className="paid-face" aria-hidden="true">🚲</p><p>Bicycles need no petrol. Pedal power!</p><button type="button" className="game-play" onClick={onClose}>Done</button></div>
   :fill&&tank>=99.5&&!done?<div className="paid"><p className="paid-face" aria-hidden="true">⛽</p><p>This tank is full already.</p><button type="button" className="game-play" onClick={onClose}>Done</button></div>
   :done?<div className="paid"><p className="paid-face" aria-hidden="true">{fill?'⛽':basket.map(i=>i.icon).join(' ')}</p><p>{fill?'The tank is full. Off you go!':slips?'Thank you! Come again.':'Thank you! You worked it all out first time, so here is $1 back.'}</p><button type="button" className="game-play" onClick={onClose}>Done</button></div>
  :steps?<Sum key={at} q={steps[at]} onTry={ok=>{onAnswer(ok);if(!ok)setSlips(n=>n+1);}} onNext={()=>{if(at+1<steps.length)setAt(at+1);else finish(slips===0);}}/>
  :<>{fill?<div className="pump"><p>Your tank</p><i role="img" aria-label={`${Math.round(tank)} percent full`}><u style={{width:`${tank}%`}}/></i><p>{pump.litres} litres will fill it up.</p></div>:list.length?<ul className="shelf">{list.map(i=>{const n=basket.filter(b=>b.id===i.id).length;return <li key={i.id}><button type="button" aria-pressed={n>0} onClick={()=>setBasket(b=>n?b.filter(x=>x.id!==i.id):b.length<many?[...b,i]:b)}><span aria-hidden="true">{i.icon}</span><b>{i.name}</b><em>{cash(price(i))}</em></button></li>;})}</ul>:<p>You have everything from this shop already!</p>}
   {(fill||basket.length>0)&&(short>0?<div className="short"><p>You need {cash(short)} more.</p>{stars>0?<button type="button" className="game-again" onClick={onSwap}>Swap ★ 1 for {cash(SWAP)}</button>:<p>Pick up coins on the road or win a mission.</p>}</div>:<button type="button" className="game-play" onClick={start}>{fill?'Fill up':'Pay'}</button>)}
   {!fill&&!basket.length&&list.length>0&&<p className="hint">Choose up to {many} things.</p>}</>}</div></div>;
}
/** One step of a bill. */
export function Sum({q,onTry,onNext}:{q:Try;onTry:(right:boolean)=>void;onNext:()=>void}){const [options]=useState(()=>shuffled(q)),[wrong,setWrong]=useState<string[]>([]),[right,setRight]=useState(false);
 return <div className="sum"><h3>{q.prompt}</h3><div className={`quick-options n${options.length}`}>{options.map(o=><button type="button" key={o} className={right&&o===q.answer?'is-right':''} disabled={wrong.includes(o)} onClick={()=>{if(right)return;const ok=o===q.answer;onTry(ok);if(ok){setRight(true);setTimeout(onNext,750);}else setWrong(w=>[...w,o]);}}>{o}</button>)}</div><p className="quick-help" role="status">{right?'Yes!':wrong.length?q.hint:''}</p></div>;}
