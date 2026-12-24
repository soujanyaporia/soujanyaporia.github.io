import type {Check,Seen} from './check';
import {nums} from './check';
type P=[number,number];
type Item={k:string;p?:P[];fill?:string};
/** Shaded and unshaded triangles in each of the four drawn rows, read from the polygons themselves. */
function counts(q:Seen){
 const polys=(q.picture as unknown as {items:Item[]}).items.filter(i=>i.k==='poly'),rows=new Map<number,{up:number;down:number}>();
 for(const i of polys){
  const p=i.p!,ys=p.map(a=>a[1]),top=Math.max(...ys),bottom=Math.min(...ys),row=Math.round(-bottom),flat=p.filter(a=>a[1]===top).length===2;
  if(Math.abs(top-bottom-1)>1e-9)throw Error('row height');
  const c=rows.get(row)??{up:0,down:0};
  if(flat)c.down++;else c.up++;
  rows.set(row,c);
 }
 const up=[1,2,3,4].map(r=>rows.get(r)!.up),down=[1,2,3,4].map(r=>rows.get(r)!.down);
 for(let r=1;r<4;r++)if(up[r]-up[r-1]!==1||down[r]-down[r-1]!==1)throw Error('not steady');
 return {up,down};
}
const at=(a:number[],n:number)=>a[0]+(n-1)*(a[1]-a[0]);
const checks:Record<string,Check>={
 'p6-triangle-rows':q=>{
  const {up,down}=counts(q),u=(n:number)=>at(up,n),d=(n:number)=>at(down,n),t=(n:number)=>u(n)+d(n),ask=q.prompt,n=nums(ask);
  if(/\(a\)/.test(ask))return JSON.stringify([String(u(n[0])),String(d(n[0]))]);
  const rowsTo=/Rows 1 to/.test(ask);
  if(rowsTo){let s=0;for(let r=1;r<=n[n.length-1];r++)s+=t(r);return s;}
  if(/altogether in Row/.test(ask))return t(n[0]);
  const given=nums((q.context??[]).join(' ').replace(/Row \d+/g,'').replace(/^.*?(One row)/,'$1'));
  const only=(f:(r:number)=>number)=>{const hit=Array.from({length:400},(_,i)=>i+1).filter(r=>f(r)===given[0]);if(hit.length!==1)throw Error('one answer');return hit[0];};
  return /unshaded/.test((q.context??[]).join(' ').split('One row')[1]??'')?only(d):only(t);
 },
};
export default checks;
