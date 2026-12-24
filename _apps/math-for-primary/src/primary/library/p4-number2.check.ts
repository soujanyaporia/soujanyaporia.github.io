import type {Check} from './check';
import {nums} from './check';

/** Each question is solved again from what the pupil sees, mostly by trying every value. */
const text=(q:{context?:string[]})=>(q.context??[]).join(' ');
const factorsOf=(n:number)=>{const f:number[]=[];for(let i=1;i<=n;i++)if(n%i===0)f.push(i);return f;};
const checks:Record<string,Check>={
 'p4-n2-greatest-product':q=>{const ch=q.choices??[],vals=ch.map(c=>{const [a,b]=nums(c);return a*b;}),top=Math.max(...vals);if(vals.filter(v=>v===top).length!==1)throw Error('tie');return ch[vals.indexOf(top)];},
 'p4-n2-stock-cartons-packets':q=>{const t=text(q),n=nums(t),[C,P]=n;
  if(/How many cartons/.test(q.prompt)){const y=n[2],left=n[3];let f=-1;for(let x=0;x<=C;x++)if((C-x)*P-y===left){if(f>=0)throw Error('two');f=x;}return f;}
  let stock=0;for(let i=0;i<C;i++)stock+=P;for(let i=0;i<n[2];i++)stock-=P;stock-=n[3];return stock;},
 'p4-n2-two-gaps-chain':q=>{const t=text(q),n=nums(t),[more,fewer,Y]=n;let red=-1,blue=-1;for(let r=1;r<=Y;r++){const b=r+more;if(b===Y-fewer){red=r;blue=b;}}
  return /altogether/.test(q.prompt)?red+blue+Y:red;},
 'p4-n2-shares-with-offsets':q=>{const t=text(q),n=nums(t),T=n[0],k=/twice/.test(t)?2:n[1],d=n[n.length-1],less=/fewer/.test(t);let found=-1;
  for(let R=1;R<=T;R++){const o=less?R-d:R+d;if(k*R+R+o===T){if(found>=0)throw Error('two');found=less?o:k*R;}}return found;},
 'p4-n2-count-pairs':q=>{const n=nums(text(q))[0];let c=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)c++;return c;},
 'p4-n2-two-table-sizes':q=>{const [a,b,total,lo,hi]=nums(text(q));const sols:string[]=[];for(let x=lo+1;x<hi;x++)for(let y=lo+1;y<hi;y++)if(a*x+b*y===total)sols.push(JSON.stringify([String(x),String(y)]));if(sols.length!==1)throw Error('not one');return sols[0];},
 'p4-n2-equal-pairs-wheels':q=>{const [a,b,total]=nums(text(q));let f=-1;for(let n=1;n<=total;n++)if(n*a+n*b===total){if(f>=0)throw Error('two');f=n;}return JSON.stringify([String(f),String(f*b)]);},
 'p4-n2-packs-two-distributions':q=>{const [s,a,g,b,h,r]=nums(text(q)),cls=g*a+h*b;let f=-1;for(let p=1;p<=1000;p++)if(p*s-cls-cls===r)f=p;if(f<0)throw Error('none');return JSON.stringify([String(cls),String(f)]);},
 'p4-n2-daily-amount-needed':q=>{const [N,p,d1,x,d2]=nums(text(q));let read=0;for(let i=0;i<d1;i++)read+=p;read+=x;let f=-1;for(let k=1;k<=N;k++)if(read+k*d2===N){if(f>=0)throw Error('two');f=k;}return f;},
 'p4-n2-difference-before-transfer':q=>{const t=text(q),after=t.split('After')[1],[g,d]=nums(after),giver=/^ (\w+) gave/.exec(after)![1],holder=/, (\w+) had \d+ more/.exec(after)?.[1];
  let f=-1;for(let D=-3000;D<=3000;D++){const fin=D-2*g,ok=holder===undefined?fin===0:holder===giver?fin===d:fin===-d;if(ok){if(f>=0)throw Error('two');f=D;}}return f;},
 'p4-n2-factor-count-number':q=>{const [k,mult,B]=nums(text(q));const hits:number[]=[];for(let n=1;n<B;n++)if(n%mult===0&&factorsOf(n).length===k)hits.push(n);if(hits.length!==1)throw Error('not one');return hits[0];},
 'p4-n2-unit-cost-more-items':q=>{const [n1,tot]=nums(text(q)),T=Math.round(tot*100),one=T/n1;if(!Number.isInteger(one))throw Error('uneven');
  if(/How many/.test(q.prompt)){const money=Math.round(nums(q.prompt)[0]*100);let c=0;while((c+1)*one<=money)c++;return c;}
  return (nums(q.prompt)[0]*one)/100;},
};
export default checks;
