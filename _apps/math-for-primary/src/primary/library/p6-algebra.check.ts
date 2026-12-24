import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
/** Works out a written expression such as $(4d − 60) or 36 ÷ (4 + 2). */
function value(e:string,vars:Record<string,number>={}):number{
 let s=e.replace(/\$|cm|years old|years/g,'').replace(/(\d),(?=\d{3})/g,'$1').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').trim();
 s=s.replace(/(\d)\s*([a-z(])/g,'$1*$2');
 return Function(...Object.keys(vars),`return ${s}`)(...Object.values(vars)) as number;
}
/** The one choice passing a test. */
function only(q:Seen,test:(c:string)=>boolean):string{const ok=q.choices!.filter(test);if(ok.length!==1)throw Error(`${ok.length} choices fit`);return ok[0];}
/** The one expression agreeing with the story, tried at several values of the letter. */
const same=(q:Seen,letter:string,story:(x:number)=>number)=>only(q,c=>{try{return [41,57,83].every(x=>Math.abs(value(c,{[letter]:x})-story(x))<1e-9);}catch{return false;}});
/** The one whole number in a range passing a test. */
function search(lo:number,hi:number,test:(x:number)=>boolean):number{const out:number[]=[];for(let x=lo;x<=hi;x++)if(test(x))out.push(x);if(out.length!==1)throw Error(`${out.length} answers`);return out[0];}
const SMALL='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TEN:Record<string,number>={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
function fromWords(t:string):number{let total=0,group=0;for(const w of t.toLowerCase().split(/[^a-z]+/).filter(Boolean)){if(w==='and')continue;if(w==='hundred')group*=100;else if(w==='thousand'){total+=group*1000;group=0;}else if(w==='million'){total+=group*1e6;group=0;}else{const n=TEN[w]??SMALL.indexOf(w);if(n<0)throw Error('word '+w);group+=n;}}return total+group;}
const PLACE=['ones','tens','hundreds','thousands','ten thousands','hundred thousands','millions'];
const placeDigit=(n:number,name:string)=>Math.floor(n/10**PLACE.indexOf(name))%10;
const multiple=(x:number,d:number)=>x%d===0;
const commons=(a:number,b:number)=>{const out:number[]=[];for(let d=1;d<=Math.min(a,b);d++)if(multiple(a,d)&&multiple(b,d))out.push(d);return out;};

const checks:Record<string,Check>={
 'p6-alg-place-value':q=>{
  if(q.prompt.startsWith('Write'))return fromWords(text(q));
  if(q.prompt.startsWith('How many')){const [n]=nums(q.prompt),unit={tens:10,hundreds:100,thousands:1000}[q.prompt.split(' ')[2] as 'tens'];let c=0;for(let s=unit;s<=n;s+=unit)c++;return c;}
  if(q.prompt.startsWith('What number'))return nums(q.display!).reduce((a,b)=>a+b,0);
  const [left,right]=q.display!.split('=');return nums(right).reduce((a,b)=>a-b,nums(left)[0]);
 },
 'p6-alg-digit-arrange':q=>{
  const given=nums(text(q).split(' once')[0]).sort().join('');
  const ok:number[]=[];for(let n=1000;n<10000;n++)if([...String(n)].sort().join('')===given)ok.push(n);
  const p=q.prompt,t=nums(p);
  if(p.includes('smallest multiple'))return Math.min(...ok.filter(n=>multiple(n,t[0])));
  if(p.includes('closest')){const even=ok.filter(n=>n%2===0),d=Math.min(...even.map(n=>Math.abs(n-t[0])));return search(1000,9999,n=>even.includes(n)&&Math.abs(n-t[0])===d);}
  if(p.includes('odd'))return Math.max(...ok.filter(n=>n%2===1));
  return Math.max(...ok.filter(n=>n>t[0]&&n<t[1]));
 },
 'p6-alg-common-factors':q=>{
  const [a,b]=nums(q.prompt),c=commons(a,b);
  if(q.prompt.startsWith('Which list'))return only(q,x=>x===c.join(', '));
  if(q.prompt.startsWith('Which of'))return only(q,x=>c.includes(Number(x)));
  return c.reduce((x,y)=>x+y,0);
 },
 'p6-alg-balance-left':q=>{
  const t=text(q),n=nums(t);
  if(t.includes('oven')){const l=t.match(/\$\d+([a-z])/)![1],[total,a,extra]=n;return same(q,l,x=>total*x-a*x-(a*x+extra));}
  if(t.includes('ribbon')){const [total,k]=n,l=t.match(/is ([a-z]) cm/)![1];return same(q,l,x=>{let left=total;for(let i=0;i<k;i++)left-=x;return left;});}
  if(t.includes('bought a book')){const [total,k,left]=n;return search(1,500,x=>total-x-k*x===left);}
  const [p,extra,spent]=n,[x]=nums(q.prompt);return p*x+extra-spent*x;
 },
 'p6-alg-common-multiples':q=>{
  if(q.prompt.startsWith('Which list')){const [a,b,bound]=nums(q.prompt),out:number[]=[];for(let i=1;i<bound;i++)if(multiple(i,a)&&multiple(i,b))out.push(i);return only(q,x=>x===out.join(', '));}
  const [a,b,c,r]=nums(text(q)),short=text(q).includes('short of');
  for(let n=1;n<2000;n++)if(multiple(n,a)&&multiple(n,b)&&(short?multiple(n+r,c):n%c===r))return n;throw Error('none');
 },
 'p6-alg-sum-difference':q=>{
  const t=text(q),n=nums(t.replace(/\d-digit/g,''));
  if(t.includes('average')){const [avg,known]=n;let best=-1;for(let x=100;x<1000;x++){const y=avg*3-known-x;if(y>=100&&y<1000)best=Math.max(best,Math.abs(x-y));}return best;}
  if(t.includes('2-digit')){const [s]=n;let best=1e9;for(let x=10;x<100;x++){const y=s-x;if(y>=100&&y<1000)best=Math.min(best,y-x);}return best;}
  if(t.includes('$')){const [more,give,after]=n.map(x=>Math.round(x*100));for(let b=0;b<20000;b+=50)if(b+more+give===after)return (b+b+more)/100;throw Error('none');}
  if(t.includes('still had')){const [total,give,gap]=n;return search(0,total,b=>(total-b-give)-(b+give)===gap);}
  const [total,k,gap]=n,a=search(0,total,x=>x+k-(total-x)===gap);
  return q.prompt.startsWith('How many')?JSON.stringify([String(a),String(total-a)]):a;
 },
 'p6-alg-linked-ages':q=>{
  const t=text(q),n=nums(t);
  if(t.includes('Mr Tan')){const [k]=n,[ago]=nums(q.prompt),future=q.prompt.includes('time?');return same(q,'n',x=>future?k*x+ago:k*x-ago);}
  if(t.includes('Mr Lim')){const [k]=nums(q.prompt),expr=t.match(/\(([^)]*)\)/)![1],dad=value(expr,{k}),mei=search(1,99,x=>2*x===dad);let lim=dad,brother=mei-2*k;while(brother<18){brother++;lim++;}return lim;}
  if(t.includes('father')){const [son,years,f]=n;return search(son,120,d=>d+years===f*(son+years));}
  const [extra,f]=n,[age,ago]=nums(q.prompt);return f*age+extra-ago;
 },
 'p6-alg-mixed-purchase':q=>{
  const t=text(q),n=nums(t);
  if(t.includes('book')){const [pens,total]=n;return same(q,'b',b=>{const pen=(total-b)/(pens+1);if(Math.abs(pen+b+pens*pen-total)>1e-9)throw Error('x');return pen;});}
  const [adults,kids,more,total]=n;
  if(total===undefined)return same(q,'y',y=>{let s=0;for(let i=0;i<kids;i++)s+=y;for(let i=0;i<adults;i++)s+=y+more;return s;});
  return search(1,500,y=>kids*y+adults*(y+more)===total);
 },
 'p6-alg-inverse-rounding':q=>{
  const [R,unit]=nums(q.prompt),round=(x:number)=>Math.floor(x/unit+.5)*unit;
  if(q.choices)return only(q,c=>round(nums(c)[0])===R);
  const fit:number[]=[];for(let x=R-unit;x<=R+unit;x++)if(round(x)===R)fit.push(x);return q.prompt.includes('greatest')?fit[fit.length-1]:fit[0];
 },
 'p6-alg-repair-expression':q=>{
  const [left,right]=q.display!.split('='),target=nums(right)[0];
  if(q.prompt.includes('brackets'))return only(q,c=>c.replace(/[()]/g,'')===left.trim()&&value(c)===target);
  const n=nums(left);return only(q,c=>{const o=c.split(', ');return value(`${n[0]} ${o[0]} ${n[1]} ${o[1]} ${n[2]} ${o[2]} ${n[3]}`)===target;});
 },
 'p6-alg-rectangle-perimeter':q=>{
  const t=text(q);
  if(t.includes('breadth is (')){const [length,breadth]=[...t.matchAll(/\(([^)]*)\)/g)].map(x=>x[1]),[y]=nums(q.prompt);let p=0;for(const side of [length,breadth,length,breadth])p+=value(side,{y});return p;}
  if(t.includes('wide')){const [len,wide]=t.match(/is (\w+) cm long and (\d+) cm/)!.slice(1);return same(q,'x',x=>2*value(len,{x})+2*Number(wide));}
  const [d,P]=nums(t);return search(1,1000,w=>w+(w+d)+w+(w+d)===P);
 },
 'p6-alg-combined-ages':q=>{
  const n=nums(text(q));
  if(q.choices){const [age]=n,[t]=nums(q.prompt);return same(q,'r',r=>(age+t)+(age-r+t));}
  const [age,f]=n,[k]=nums(q.prompt);return (age-k)+(f*age-k);
 },
 'p6-alg-two-rates':q=>{
  const t=text(q);
  if(t.includes('quiz')){const [total,win,lose,score]=nums(t);return search(0,total,w=>(total-w)*win-w*lose===score);}
  const [small,big,total,n]=nums(t),s=search(0,n,x=>x*small+(n-x)*big===total);return q.prompt.includes('sweets are')?s*small:s;
 },
 'p6-alg-unit-cost':q=>{
  const t=text(q),n=nums(t);
  if(q.prompt.startsWith('If d')){const [count,total]=n,[d]=nums(q.prompt);return total*d/count;}
  if(t.includes('short')){const [count,total,g,short]=n;return same(q,'d',d=>g*(total*d/count)-short);}
  const [pen,rulers,price]=n;return same(q,'x',x=>(x*pen+rulers*price)/100);
 },
 'p6-alg-weighted-totals':q=>{
  const t=text(q),n=nums(t);
  if(t.includes('quiz')){const [total,win,lose,a,gain]=n,score=(r:number)=>r*win-(total-r)*lose;return search(0,total,b=>score(b)-score(a)===gain);}
  const [heads,legs]=n,cows=search(0,heads,c=>4*c+2*(heads-c)===legs),ducks=heads-cows;
  if(q.prompt.includes('legs'))return q.prompt.includes('do the cows')?cows*4-ducks*2:ducks*2-cows*4;
  return ducks-cows;
 },
 'p6-alg-grouped-quantity':q=>{
  const t=text(q),n=nums(t);
  if(t.includes('tarts')){const [boxes,sold]=n,[y]=nums(q.prompt);let c=0;for(let i=sold;i<boxes;i++)c+=y;return c;}
  if(t.includes('Cans')){const [rows,k,left]=n;return same(q,'y',y=>rows*(k*y)+left);}
  const [rows,k,kept,friends]=n;return same(q,'p',p=>(rows*k*p-kept)/friends);
 },
 'p6-alg-shares-transfer':q=>{
  const t=text(q);
  if(t.includes('same number')){const rows=(q.picture as {rows:string[][]}).rows,given=Number(rows[0][1])-Number(rows[0][2]);if(Number(rows[1][1])-Number(rows[1][2])!==given)throw Error('unequal');return Number(rows[2][2])-given-given;}
  const [total,eats,gave,ate]=nums(t),run=(n:number)=>{let a=total*n/3,b=a,c=a;a-=eats;c+=a;b-=gave;c+=gave;return {got:c-total*n/3,left:c-(ate??0)*n,b};};
  if(q.choices)return same(q,'n',n=>run(n).got);
  return run(nums(q.prompt)[0]).left;
 },
 'p6-alg-overlapping-totals':q=>{
  if(q.picture){const rows=(q.picture as {rows:string[][]}).rows,names=[...new Set(rows.flatMap(r=>r[0].split(', ')))],want=q.prompt.match(/of (\w+) and (\w+)\?/)!.slice(1),total=rows.reduce((s,r)=>s+Number(r[1]),0)/3;
   return names.filter(x=>want.includes(x)).reduce((s,x)=>{const without=rows.find(r=>!r[0].split(', ').includes(x))!;return s+total-Number(without[1]);},0);}
  const t=text(q),[ab,ac,more]=nums(t),m=t.match(/^(\w+) and (\w+) spent .*?\. \w+ and (\w+) spent/)!,[,a,b,c]=m;
  let found:number[]|undefined;for(let x=0;x<=ab;x++){const y=ab-x,z=ac-x;if(z>=0&&y+z===ab+more){if(found)throw Error('two');found=[x,y,z];}}
  if(!q.choices)return found![0];
  const top=Math.max(...found!),who=[a,b,c].filter((_,i)=>found![i]===top);return only(q,x=>who.length===1&&x===who[0]);
 },
 'p6-alg-sequence':q=>{
  const t=text(q),n=nums(t);
  if(t.includes('read')){const march=n[0],last=q.prompt.includes('April')?4:6;return same(q,'k',k=>{let s=0;for(let month=1;month<=last;month++)s+=march*k+(month-3)*k;return s;});}
  if(t.includes('pears')){const [first,more]=n,[day]=nums(q.prompt);return same(q,'k',k=>{let sold=first;for(let d=2;d<=day;d++)sold+=k+more;return sold;});}
  const first=n[0],step=n[2],[target]=nums(q.prompt);let week=1,saved=first;while(saved<target){saved+=step;week++;}if(saved!==target)throw Error('never');return week;
 },
 'p6-alg-digit-position':q=>{
  if(q.prompt.startsWith('In which')){const [d,n]=nums(q.prompt);return only(q,c=>placeDigit(n,c)===d);}
  if(q.prompt.startsWith('Which number')){const [d]=nums(q.prompt),place=q.prompt.match(/in the (.*) place/)![1];return only(q,c=>placeDigit(nums(c)[0],place)===d);}
  const [n]=nums(text(q)),[d]=nums(q.prompt),s=String(n),i=s.indexOf(String(d));if(s.lastIndexOf(String(d))!==i)throw Error('repeat');return Number(d+'0'.repeat(s.length-1-i))/d;
 },
 'p6-alg-multiples-division':q=>{
  if(q.prompt.startsWith('Find')){const [d,bound]=nums(q.prompt);let x=0;while(x+d<bound)x+=d;return x;}
  const [have,size]=nums(text(q));return search(1,size-1,g=>(have+g)%size===0);
 },
};
export default checks;
