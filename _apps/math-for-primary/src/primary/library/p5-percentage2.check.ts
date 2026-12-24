import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem} from './figure';

const cells=(q:Seen)=>(q.picture as {items:FigureItem[]}).items.flatMap(i=>i.k==='poly'?[i.fill]:[]);
const one=<T,>(a:T[])=>{if(a.length!==1)throw Error(`answers: ${a.length}`);return a[0];};

const checks:Record<string,Check>={
 'p5-shade-to-percentage':q=>{const f=cells(q),n=f.length,done=f.filter(x=>x==='shade').length,p=Number(q.prompt.match(/(\d+)%/)![1]),found:number[]=[];
  if(/more squares/.test(q.prompt)){for(let k=0;k<=n-done;k++)if((done+k)*100===p*n)found.push(k);}else for(let k=0;k<=n-done;k++)if(done*100===p*(n-k))found.push(k);
  return one(found);},
 'p5-three-kinds-value':q=>{const notes=/notes/.test(q.context![0]),v=notes?[2,5,10]:nums(q.context![0]).slice(0,3),t=notes?q.context![0]:q.context![1];
  const [count,total]=notes?[nums(t)[0],nums(t)[nums(t).length-1]]:nums(t),found:number[][]=[];
  for(let a=1;a<=count;a++)for(let b=1;b<=count;b++)for(let c=1;c<=count;c++)if(a+b+c===count&&a*v[0]+b*v[1]+c*v[2]===total)found.push([a,b,c]);
  const [a,b,c]=one(found);return notes?JSON.stringify([String(b),String(c*10)]):a;},
 'p5-off-every-full-amount':q=>{const [d,t]=nums(q.context![0]),paid=nums(q.context![1])[0],found:number[]=[];
  for(let price=1;price<=2000;price++){let off=0;for(let spent=t;spent<=price;spent+=t)off+=d;if(price-off===paid)found.push(price);}
  const price=one(found);return /before/.test(q.prompt)?price:price-paid;},
 'p5-equal-spending-packs':q=>{const [n1,c1,n2,c2]=nums(q.context![0]),p1=Math.round(c1*100),p2=Math.round(c2*100);
  for(let a=1;a<=500;a++)for(let b=1;b<=500;b++)if(a*p1===b*p2)return /number/.test(q.prompt)?a*n1+b*n2:(2*a*p1/100).toFixed(2);throw Error('none');},
 'p5-sales-from-commission':q=>{const [price,rate]=nums(q.context![0]),m=nums(q.context![1]),base=/fixed pay/.test(q.context![1])?m[0]:0,paid=m[m.length-1];
  const found:number[]=[];for(let n=1;n<=200;n++){let total=base;for(let i=0;i<n;i++)total+=price*rate/100;if(total===paid)found.push(n);}return one(found);},
 'p5-money-left-claims':q=>{const [a,b,c]=q.context![0].match(/^(\w+), (\w+) and (\w+)/)!.slice(1),[x,y]=nums(q.context![1]),t=q.context![2].replace('Statement: ',''),z=nums(t)[0];
  let yes=false,no=false;
  for(let start=0;start<=400;start+=5)for(let spentA=0;spentA+x+y<=start;spentA+=5){
   const spent:Record<string,number>={[a]:spentA,[b]:spentA+x,[c]:spentA+x+y},left=(n:string)=>start-spent[n],w=t.split(' '),who=w[0],other=w[w.length-1].replace('.','');
   let v:boolean;
   if(/the least money left/.test(t))v=[a,b,c].every(n=>n===who||left(who)<left(n));
   else if(/the most money left/.test(t))v=[a,b,c].every(n=>n===who||left(who)>left(n));
   else if(/more money left than/.test(t))v=left(who)>left(other);
   else if(/more left than/.test(t))v=left(who)-left(other)===z;
   else if(/less left than/.test(t))v=left(other)-left(who)===z;
   else if(/had more than/.test(t))v=left(who)>z;
   else if(/had less than/.test(t))v=left(who)<z;
   else if(/ spent /.test(t))v=spent[who]===z;
   else if(/ left\.$/.test(t))v=left(who)===z;
   else throw Error('unknown claim');
   if(v)yes=true;else no=true;
  }
  return yes&&no?'Not possible to tell':yes?'True':'False';},
};
export default checks;
