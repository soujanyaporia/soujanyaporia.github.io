import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;t?:string;from?:number;to?:number;p?:number[][];fill?:string;at?:number[]};
type Fig={label:string;items:Item[]};
const fig=(q:Seen)=>q.picture as unknown as Fig;
const ctx=(q:Seen)=>q.context??[];
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error('answers: '+a.length);return a[0];};
const need=(x:RegExpMatchArray|null)=>{if(!x)throw Error('words not found');return x;};
const total=(a:number[])=>{let s=0;for(const x of a)s+=x;return s;};
const MON:Record<string,string>={January:'Jan',February:'Feb',March:'Mar',April:'Apr'};
/** Heights, in squares, of the drawn bars, with their names. */
const squares=(q:Seen)=>{const it=fig(q).items,hs=it.filter(i=>i.k==='poly').map(i=>Math.max(...i.p!.map(p=>p[1]))),names=it.filter(i=>i.k==='text').map(i=>i.t!);return {hs,names};};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

const checks:Record<string,Check>={
 'p6-equal-turns-time':q=>{
  const [n,d]=nums(ctx(q)[0]),D=/hour/.test(ctx(q)[0])?d*60:d,k=nums(ctx(q)[1])[0],played=Array(n).fill(0);
  for(let t=0;t<D;t++){const order=played.map((p,i)=>[p,i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);for(let j=0;j<k;j++)played[order[j][1]]++;}
  if(new Set(played).size!==1)throw Error('not equal');return played[0];},
 'p6-consecutive-average-end':q=>{
  const [n,M]=nums(ctx(q)[0]),kind=need(ctx(q)[0].match(/consecutive (odd |even )?numbers/))[1]??'',found:number[][]=[];
  for(let f=1;f<400;f++){if(kind==='odd '&&f%2===0)continue;if(kind==='even '&&f%2)continue;const step=kind?2:1,seq=Array.from({length:n},(_,i)=>f+i*step);if(total(seq)===n*M)found.push(seq);}
  const seq=only(found);return /largest/.test(q.prompt)?seq[seq.length-1]:seq[0];},
 'p6-average-enough-information':q=>{
  if(/Which fact/.test(q.prompt))return q.choices!.filter(c=>/^The (total|average) mark of the \d+ new pupils$/.test(c)).length===1?q.choices!.find(c=>/^The (total|average) mark/.test(c))!:(()=>{throw Error('choices');})();
  const fact=ctx(q)[2];return /^The (average|total) /.test(fact)?'Yes':'No';},
 'p6-average-linked-numbers':q=>{
  const M=nums(ctx(q)[0])[0],rows=(q.picture as unknown as {rows:string[][]}).rows,want=need(q.prompt.match(/does (\w) stand/))[1],sols:number[]=[];
  for(let a=1;a<300;a++){const v:Record<string,number>={A:a};let ok=true;for(const [l,c] of rows){const t=need(c.match(/^(\d+) (more|less) than (\w)$|^(\d+) times (\w)$/));
    if(t[2])v[l]=v[t[3]]+(t[2]==='more'?1:-1)*Number(t[1]);else v[l]=Number(t[4])*v[t[5]];if(v[l]<=0)ok=false;}
   if(ok&&total(Object.values(v))===5*M)sols.push(v[want]);}
  return only(sols);},
 'p6-net-opposite-pair-averages':q=>{
  const it=fig(q).items,cells=it.filter(i=>i.k==='poly').map(i=>({x:Math.min(...i.p!.map(p=>p[0])),y:Math.min(...i.p!.map(p=>p[1]))})),texts=it.filter(i=>i.k==='text').map(i=>i.t!);
  const row=cells.filter(c=>cells.filter(d=>d.y===c.y).length===4).map(c=>c.y)[0],opp=(i:number)=>{const c=cells[i];if(c.y===row)return cells.findIndex(d=>d.y===row&&Math.abs(d.x-c.x)===2);return cells.findIndex((d,j)=>j!==i&&d.y!==row);};
  const yi=texts.indexOf('y'),sums=new Set<number>();
  cells.forEach((_,i)=>{const o=opp(i);if(texts[i]!=='y'&&texts[o]!=='y')sums.add(Number(texts[i])+Number(texts[o]));});
  if(sums.size!==1)throw Error('pair sums');return [...sums][0]-Number(texts[opp(yi)]);},
 'p6-total-in-average-units':q=>{
  const [k,n]=nums(ctx(q)[0]),T=nums(ctx(q)[1])[1],sols:number[]=[];
  for(let u=1;u<=T;u++)if(n*u+k*u===T)sols.push(u);
  const u=only(sols);return /altogether\?/.test(q.prompt)?n*u:/average/.test(q.prompt)?u:k*u;},
 'p6-subgroup-sizes-from-averages':q=>{
  const t=ctx(q),N=nums(t[0])[0],A=nums(t[0])[1],m1=nums(t[1])[0],m2=nums(t[2])[0],g1=need(t[1].match(/of the (\w+) is/))[1],g2=need(t[2].match(/of the (\w+) is/))[1],asked=need(q.prompt.match(/many (\w+) are/))[1];
  const sols:number[]=[];for(let c=0;c<=N;c++){const mean=asked===g1?m1:m2,other=asked===g1?m2:m1;if(c*mean+(N-c)*other===N*A)sols.push(c);}
  if(g1===g2)throw Error('names');return only(sols);},
 'p6-cumulative-graph-to-pie':q=>{
  const vals=(q.picture as unknown as {values:number[]}).values,labels=(q.picture as unknown as {labels:string[]}).labels,inc=vals.map((v,i)=>v-(i?vals[i-1]:0)),T=vals[3];
  const names=Object.keys(MON).filter(k=>q.prompt.includes(k));
  if(/largest/.test(q.prompt))return 360*Math.max(...inc)/T;
  return 360*total(names.map(n=>inc[labels.indexOf(MON[n])]))/T;},
 'p6-unscaled-bars-gifts':q=>{
  const {hs}=squares(q),c=ctx(q),diff=nums(c[1])[0],g=nums(c[2])[0],per=diff/(hs[3]-hs[2]);
  return total(hs.map(h=>Math.floor(h*per/g)));},
 'p6-compare-two-pies':q=>{
  const it=fig(q).items,A:Record<string,number>={},B:Record<string,number>={};
  it.forEach((i,k)=>{if(i.k==='text'&&/%/.test(i.t!)){const name=it[k-1].t!.toLowerCase();(i.at![0]<0?A:B)[name]=Number(i.t!.replace('%',''));}});
  const mult=/twice/.test(ctx(q)[1])?2:Number(need(ctx(q)[1].match(/(\d+) times/))[1]),cA=(x:string)=>A[x]*mult,cB=(x:string)=>B[x];
  const P=(s:string)=>s==='A'?A:B,truth=(s:string):boolean=>{let r:RegExpMatchArray|null;
   if((r=s.match(/^Basket (A|B) has more (\w+) than Basket (A|B)\.$/)))return (r[1]==='A'?cA(r[2]):cB(r[2]))>(r[3]==='A'?cA(r[2]):cB(r[2]));
   if((r=s.match(/^Basket A and Basket B have the same number of (\w+)\.$/)))return cA(r[1])===cB(r[1]);
   if((r=s.match(/^Basket A has (twice|\d+ times) as many (\w+) as Basket B\.$/)))return cA(r[2])===(r[1]==='twice'?2:parseInt(r[1]))*cB(r[2]);
   if((r=s.match(/^(\d+)\/(\d+) of the fruits in Basket (A|B) are (\w+)\.$/)))return P(r[3])[r[4]]*Number(r[2])===Number(r[1])*100;
   if((r=s.match(/^The ratio of the number of (\w+) to the number of (\w+) in Basket (A|B) is (\d+) : (\d+)\.$/)))return P(r[3])[r[1]]*Number(r[5])===P(r[3])[r[2]]*Number(r[4]);
   throw Error('statement '+s);};
  return only(q.choices!.filter(truth));},
 'p6-stock-graph-free-bags':q=>{
  const v=(q.picture as unknown as {values:number[]}).values,c=ctx(q),P=Number(need(c[0].match(/\$(\d+)/))[1]),[a1,b1]=nums(c[1]),[a2,b2]=nums(c[2]);
  const sat=(v[4]-v[5])/(a1+b1)*a1*P,sun=(v[5]-v[6])/(a2+b2)*a2*P;
  if(/which day/.test(q.prompt))return sat>sun?'Saturday':'Sunday';return /Saturday\?/.test(q.prompt)?sat:sun;},
 'p6-pie-count-remaining':q=>{
  const it=fig(q).items,T=nums(ctx(q)[0])[0],c=nums(ctx(q)[1])[0],shown:number[]=[];
  it.forEach((i,k)=>{if(i.k==='text'&&/[%°]/.test(i.t!)){const x=Number(i.t!.replace(/[%°]/,''));shown.push(/°/.test(i.t!)?x/360:x/100);}void k;});
  if(shown.length!==2)throw Error('labels');return T-T*(shown[0]+shown[1])-c;},
 'p6-unscaled-bars-must-be-true':q=>{
  const {hs,names}=squares(q),t=ctx(q),[a,b]=need(t[1].match(/(\d+)\/(\d+)/)).slice(1).map(Number),H=need(t[0].match(/bar for (\w+) has not/))[1];
  const [X,Y,Z]=names,sq:Record<string,number>={[X]:hs[0],[Y]:hs[1],[Z]:hs[2]},all=(hs[1]+hs[2])*b/a;sq[H]=all-total(hs);
  const truth=(s:string):boolean=>{let r:RegExpMatchArray|null;
   if((r=s.match(/^(\w+) has more pupils than (\w+)\.$/)))return sq[r[1]]>sq[r[2]];
   if((r=s.match(/^(\w+) has fewer pupils than (\w+)\.$/)))return sq[r[1]]<sq[r[2]];
   if((r=s.match(/^(\w+) has the same number of pupils as (\w+)\.$/)))return sq[r[1]]===sq[r[2]];
   if((r=s.match(/^(\w+) has twice as many pupils as (\w+)\.$/)))return sq[r[1]]===2*sq[r[2]];
   if(/^There are \d+ pupils in|^\w+ has \d+ more pupils/.test(s))return false;
   throw Error('statement '+s);};
  void gcd;return only(q.choices!.filter(truth));},
};
export default checks;
