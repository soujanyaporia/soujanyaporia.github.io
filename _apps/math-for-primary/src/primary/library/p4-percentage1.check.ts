import type {Check,Seen} from './check';
import {nums} from './check';

const words=(q:Seen)=>(q.context??[]).join(' ');
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
const cents=(x:number)=>Math.round(x*100);
/** The only value in 0…max that passes. */
const only=(max:number,ok:(n:number)=>boolean)=>{const f:number[]=[];for(let i=0;i<=max;i++)if(ok(i))f.push(i);if(f.length!==1)throw Error(`${f.length} answers`);return f[0];};

const checks:Record<string,Check>={
 'p4-money-shortfall-known':q=>{
  const n=nums(words(q));
  if(/saves/.test(words(q))){const [d,weeks,s]=n;let saved=0;for(let i=0;i<weeks;i++)saved+=cents(d);return (saved+cents(s))/100;}
  const [pa,pb,s]=n;return only(cents(pa+pb)+1,c=>c+cents(s)===cents(pa)+cents(pb))/100;
 },
 'p4-money-two-share-spending':q=>{
  const n=nums(words(q)),T=n[0];
  if(/same amount/.test(words(q))){const [,s,e]=n;return only(T,x=>x-s===T-x+e);}
  const s=n[1],k=/twice/.test(words(q))?2:n[2];const b=only(T,B=>T-B-s===k*B);
  return /at first/.test(q.prompt)?T-b:b;
 },
 'p4-money-most-coins':q=>{
  const target=cents(nums(words(q))[0]);
  if(q.picture){const r=rows(q).map(x=>[parseInt(x[0]),Number(x[1])]);let best=-1;
   const go=(i:number,left:number,used:number)=>{if(i===r.length){if(left===0&&used>best)best=used;return;}for(let k=0;k<=r[i][1]&&k*r[i][0]<=left;k++)go(i+1,left-k*r[i][0],used+k);};
   go(0,target/1,0);return best;}
  const [total,pa,pb]=nums(words(q));let best=-1;
  for(let n=1;n*pb<total;n++){const left=total-n*pb;for(let x=1;x*pa<=left;x++)if(x*pa===left)best=Math.max(best,n);}
  return best;
 },
 'p4-money-missing-part-cost':q=>{
  if(q.picture){const t=rows(q),total=cents(nums(words(q)).slice(-1)[0]),price=(r:number,c:number)=>cents(Number(t[r][c].replace('$','')));
   const need=total-price(1,1)-price(2,2),sizes=['Small','Medium','Large'],hit=[1,2,3].filter(c=>price(0,c)===need);if(hit.length!==1)throw Error('drink');return sizes[hit[0]-1];}
  const [c,,total,po]=nums(words(q));void c;return (cents(total)-cents(po))/100;
 },
 'p4-money-full-groups-singles':q=>{
  const [N,g,p,s]=nums(words(q));let left=N,out=0;while(left>=g){left-=g;out+=cents(p);}out+=left*cents(s);
  return /How much more/.test(q.prompt)?(N*cents(s)-out)/100:out/100;
 },
 'p4-money-give-to-equalise':q=>{
  const n=nums(words(q));
  if(/times as much/.test(words(q))){const [A,k]=n,B=A/k;return only(A,g=>A-g===B+g);}
  const [A,B,d]=n;return only(A,g=>B+g-(A-g)===d);
 },
 'p4-money-times-as-much':q=>{
  const n=nums(words(q));
  if(/altogether/.test(q.prompt)){const [c,k]=n;return (cents(c)+k*cents(c))/100;}
  const [k,cnt,p,r]=n;return only(100000,M=>k*M-cnt*cents(p)===cents(r))/100;
 },
 'p4-money-bundle-prices':q=>{
  const n=nums(words(q));
  if(/share the cost/.test(words(q))){const [b,price,w,N]=n;let total=0;for(let i=0;i<N;i+=b)total+=cents(price);return total/w/100;}
  const [ba,pa,bb,pb,na,nb]=n;let t=0;for(let i=0;i<na;i+=ba)t+=cents(pa);for(let i=0;i<nb;i+=bb)t+=cents(pb);return t/100;
 },
 'p4-money-rate-amount':q=>{
  if(q.picture){const t=rows(q),days=t.map(r=>r[0]),named=days.filter(d=>q.prompt.includes(d)),a=days.indexOf(named[0]),b=days.indexOf(named[1]),p=nums(words(q)).slice(-1)[0];let s=0;for(let i=a;i<=b;i++)s+=Number(t[i][1]);return s*p;}
  const [spent,packets,per]=nums(words(q));return cents(spent)/(packets*per)/100;
 },
 'p4-money-cheapest-pack-mix':q=>{
  const [ba,pa,bb,pb,N]=nums(words(q));let best=Infinity;
  for(let x=0;x<=N;x++)for(let y=0;y<=N;y++)if(x*ba+y*bb===N)best=Math.min(best,x*cents(pa)+y*cents(pb));
  return best/100;
 },
 'p4-money-discount-saving':q=>{
  if(/Stall/.test(words(q))){const [p,,,d]=nums(words(q)),g=nums(q.prompt)[0];return (cents(p)-cents(d))*g/100/100;}
  const [p,fn,fd]=nums(words(q)),n=nums(q.prompt)[0];let sale=0;for(let c=0;c<=p*100;c++)if(c*fd===p*100*fn){sale=c;break;}return (p*100-sale)*n/100;
 },
 'p4-money-round-lowest':q=>{
  if(/nearest \$10/.test(words(q))){const [A,s]=nums(words(q)).filter((_,i)=>i<3&&i!==1).slice(0,2);let lo=-1;for(let x=0;x<=A+20;x++)if(Math.round(x/10)*10===A){lo=x;break;}return lo-s;}
  const [B]=nums(words(q));for(let c=0;c<=(B+1)*100;c++)if(Math.round(c/100)===B)return c/100;throw Error('none');
 },
 'p4-number-from-factor-clues':q=>{
  const t=words(q),n=nums(t);
  if(/between/.test(t)){const [lo,hi,a,b]=n,odd=/odd number/.test(t),f:number[]=[];for(let x=lo+1;x<hi;x++)if(x%a===0&&x%b===0&&(x%2===1)===odd)f.push(x);if(f.length!==1)throw Error('many');return f[0];}
  const [a,b,lim]=n;for(let x=lim-1;x>0;x--)if(x%a===0&&x%b===0)return x;throw Error('none');
 },
};
export default checks;
