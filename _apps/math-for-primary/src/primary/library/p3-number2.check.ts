import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>q.context!.join(' ');
const only=<T,>(xs:T[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
const duo=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
const PLACES=['thousands','hundreds','tens','ones'];
const ONE:Record<string,number>={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
/** A number name back to a number: each word adds its own part. */
const fromWords=(t:string)=>{let total=0,cur=0;for(const w of t.toLowerCase().replace(/-/g,' ').split(/\s+/)){if(w==='and'||!w)continue;if(w==='thousand'){total+=cur*1000;cur=0;}else if(w==='hundred'){cur*=100;}else if(w in ONE)cur+=ONE[w];else throw Error('word '+w);}return total+cur;};
const ev=(t:string)=>{const p=t.trim().split(' ');if(p.length===1)return Number(p[0]);const [a,o,b]=p.map((x,i)=>i===1?x:Number(x));return o==='+'?(a as number)+(b as number):o==='−'?(a as number)-(b as number):(a as number)*(b as number);};

const checks:Record<string,Check>={
 'p3-share-remainder-multiple':q=>{
  const [a,k,n]=(()=>{const c=q.context!,base=nums(c[0])[0],f=/twice/.test(c[1])?2:nums(c[1])[0],bags=nums(c[2])[0];return [base,f,bags];})();
  let total=0;for(let i=0;i<k;i++)total+=a;let each=0,left=total;while(left>=n){left-=n;each++;}return duo(each,left);
 },
 'p3-middle-from-pair-totals':q=>{
  const [T,p,r]=nums(ctx(q));const hits:number[]=[];for(let B=0;B<=T;B++){const A=p-B,C=r-B;if(A>=0&&C>=0&&A+B+C===T)hits.push(B);}return only(hits);
 },
 'p3-array-from-position':q=>{
  const [l,r,f,b]=nums(ctx(q));let n=0;for(let row=-f;row<=b;row++)for(let col=-l;col<=r;col++)n++;return n;
 },
 'p3-difference-from-pair-totals':q=>{
  const c=q.context!,[x]=nums(c[0]),[y]=nums(c[1]),who=(t:string)=>t.match(/^(\w+) and (\w+) have/)!.slice(1),[a,p1]=who(c[0]),[a2,p2]=who(c[1]);
  if(a!==a2)throw Error('shared');const mo=q.prompt.match(/How many (more|fewer) \w+ does (\w+) have than (\w+)\?/)!;
  // the shared person's amount is unknown but equal, so each partner's amount is its pair total less that amount.
  const part:Record<string,number>={[p1]:x,[p2]:y},diff=part[mo[2]]-part[mo[3]];
  return mo[1]==='more'?diff:-diff;
 },
 'p3-pair-parity-sum':q=>{
  const want=/an odd answer/.test(q.prompt)?1:0;
  return only(q.choices!.filter(c=>{const [a,b]=nums(c);return (a+b)%2===want;}));
 },
 'p3-groups-from-category-gap':q=>{
  const c=ctx(q),[a,b]=nums(c.split('.')[0]),D=nums(c.split('.').slice(1).join('.'))[0];
  const hits:number[]=[];for(let t=1;t<=1000;t++)if(t*a-t*b===D)hits.push(t);return only(hits);
 },
 'p3-combined-two-starts':q=>{
  return q.context!.reduce((sum,line)=>{const [x,y]=nums(line);return sum+(/more/.test(line)?y-x:y+x);},0);
 },
 'p3-option-unequal-to-reference':q=>{
  const ref=ev(q.prompt.match(/same value as (.*)\?/)![1]);const odd=q.choices!.filter(c=>ev(c)!==ref);return only(odd);
 },
 'p3-number-words-figures':q=>{
  if(q.choices){const n=nums(q.prompt)[0];return only(q.choices.filter(c=>fromWords(c)===n));}
  return fromWords(q.prompt.match(/“(.*)”/)![1]);
 },
 'p3-block-and-box-mass':q=>{
  const [n,A,x,B]=nums(ctx(q));
  let ans:string|null=null;for(let g=1;g<=A;g++){const w=A-n*g;if(w>0&&w+(n-x)*g===B){if(ans)throw Error('two');ans=duo(g,w);}}return ans!;
 },
 'p3-two-numbers-digit-statements':q=>{
  const [X,Y]=nums(q.context![0]).map(String);
  const holds=(t:string)=>{let r:RegExpMatchArray|null;
   if((r=t.match(/^Both numbers have the digit (\d) in the (\w+) place\.$/)))return X[PLACES.indexOf(r[2])]===r[1]&&Y[PLACES.indexOf(r[2])]===r[1];
   if((r=t.match(/^The smallest digit in (\d+) is in the (\w+) place\.$/))){const d=[...r[1]].sort()[0];return r[1][PLACES.indexOf(r[2])]===d;}
   if((r=t.match(/^The digit in the (\w+) place of (\d+) is greater than the digit in the \w+ place of (\d+)\.$/)))return r[2][PLACES.indexOf(r[1])]>r[3][PLACES.indexOf(r[1])];
   if((r=t.match(/^The digit (\d) is in (\d+) but not in (\d+)\.$/)))return r[2].includes(r[1])&&!r[3].includes(r[1]);
   throw Error('statement '+t);};
  return only(q.choices!.filter(holds));
 },
};
export default checks;
