import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;p?:number[][];t?:string;at?:number[];c?:number[];r?:number};
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error('not exactly one: '+list.join(' | '));return list[0];};
const ONES:Record<string,number>=Object.fromEntries('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').map((w,i)=>[w,i+1]));
const TENS:Record<string,number>=Object.fromEntries('twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').map((w,i)=>[w,(i+2)*10]));
const unwords=(s:string)=>s.split('-').reduce((a,w)=>a+(TENS[w]??ONES[w]??NaN),0);
const stripLens=(q:Seen)=>{const rows=new Map<number,number>(),names=new Map<number,string>();
 for(const i of items(q)){if(i.k==='poly')rows.set(i.p![0][1],(rows.get(i.p![0][1])??0)+1);if(i.k==='text')names.set(i.at![1]-.5,i.t!);}
 return Object.fromEntries([...rows].map(([y,n])=>[names.get(y)!,n]));};
const time=(q:Seen)=>{const lines=items(q).filter(i=>i.k==='line'),len=(l:Item)=>Math.hypot(l.p![1][0]-l.p![0][0],l.p![1][1]-l.p![0][1]),
 deg=(l:Item)=>(Math.atan2(l.p![1][0]-l.p![0][0],l.p![1][1]-l.p![0][1])*180/Math.PI+360)%360,[a,b]=lines,[hour,minute]=len(a)<len(b)?[a,b]:[b,a];
 const mm=Math.round(deg(minute)/6)%60,h=Math.round(deg(hour)/30-mm/60+12)%12||12;
 return mm===0?`${h} o’clock`:mm===30?`half past ${h}`:`${h}:${String(mm).padStart(2,'0')}`;};

const checks:Record<string,Check>={
 'p1-equal-strips':q=>{const L=stripLens(q),p=q.prompt;
  if(/as long as strip A/.test(p)){return only(Object.keys(L).filter(k=>k!=='A'&&L[k]===L.A));}
  if(/How many units long/.test(p)){return L[p.match(/strip ([A-D])\?/)![1]];}
  const [hi,lo]=p.match(/strip ([A-D])/g)!.map(s=>s.slice(-1));return L[hi]-L[lo];},
 'p1-height-names':q=>{
  const polys=items(q).filter(i=>i.k==='poly').map(i=>({x:Math.min(...i.p!.map(r=>r[0])),h:Math.max(...i.p!.map(r=>r[1]))-Math.min(...i.p!.map(r=>r[1]))})).sort((a,b)=>a.x-b.x);
  const c=ctx(q),shortest=c.match(/(\w+) is the shortest/)![1],tall=c.match(/(\w+) is taller than (\w+)/),short=c.match(/(\w+) is shorter than (\w+)/);
  const taller=tall?tall[1]:short![2],mid=tall?tall[2]:short![1];
  const byHeight=[...polys.keys()].sort((a,b)=>polys[a].h-polys[b].h),nameAt:string[]=[];[shortest,mid,taller].forEach((n,r)=>{nameAt[byHeight[r]]=n;});
  const who=q.prompt.match(/Who is standing at number (\d)/);if(who)return nameAt[Number(who[1])-1];
  const t=q.prompt.match(/At which number is (\w+) standing/)![1];return String(nameAt.indexOf(t)+1);},
 'p1-two-make-ten':q=>{const set=nums(ctx(q)),target=nums(q.prompt)[0];
  return only(q.choices!.filter(ch=>{const [a,b]=nums(ch);return a+b===target&&set.includes(a)&&set.includes(b);}));},
 'p1-read-clock':q=>time(q),
 'p1-share-equally':q=>{const [total,x]=nums(ctx(q));
  if(/in each/.test(q.prompt)){for(let e=1;e<=total;e++)if(e*x===total)return e;throw Error('no share');}
  let left=total,groups=0;while(left>0){left-=x;groups++;}if(left!==0)throw Error('not equal');return groups;},
 'p1-two-groups-leave':q=>{const [t,a,b]=nums(ctx(q));let left=t,gone=0;for(let i=0;i<a+b;i++){left--;gone++;}return JSON.stringify([String(gone),String(left)]);},
 'p1-tens-ones-name':q=>{const p=q.prompt;
  if(/tens \d+ ones?/.test(p)){const [t,o]=nums(p);return t*10+o;}
  if(q.choices){const n=nums(p)[0];return only(q.choices.filter(c=>unwords(c)===n));}
  return unwords(p.match(/Write ([a-z-]+) as a number/)![1]);},
 'p1-story-left':q=>{const [t,k]=nums(ctx(q));let left=t;for(let i=0;i<k;i++)left--;return left;},
 'p1-find-other-part':q=>{const [t,k]=nums(ctx(q));for(let x=0;x<=t;x++)if(x+k===t)return x;throw Error('none');},
 'p1-more-than-then-total':q=>{const c=q.context!,[k]=nums(c[0]),d=nums(c[1])[0],owner=c[0].match(/^(\w+)/)![1],holder=c[1].match(/^(\w+)/)![1],other=holder===owner?k-d:k+d;return JSON.stringify([String(other),String(k+other)]);},
 'p1-add-three-story':q=>nums(ctx(q)).reduce((a,b)=>a+b,0),
 'p1-groups-sentence':q=>{const boxes=items(q).filter(i=>i.k==='poly'),dots=items(q).filter(i=>i.k==='circle');
  const per=boxes.map(b=>dots.filter(d=>d.c![0]>Math.min(...b.p!.map(r=>r[0]))&&d.c![0]<Math.max(...b.p!.map(r=>r[0]))).length);
  if(new Set(per).size!==1)throw Error('unequal groups');const g=boxes.length,s=per[0];
  return only(q.choices!.filter(c=>{const n=nums(c);return /groups of/.test(c)?n[0]===g&&n[1]===s:n.length===g&&n.every(x=>x===s);}));},
};
export default checks;
