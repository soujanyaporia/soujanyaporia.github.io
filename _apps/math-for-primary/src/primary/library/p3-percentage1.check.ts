import type {Check} from './check';
import {nums} from './check';
const cents=(x:number)=>Math.round(x*100);
const checks:Record<string,Check>={
 'p3-budget-from-unbought':q=>{const [n,k,left]=nums(q.context![0]);let price=0;for(let c=1;c<=100000;c++)if(c*(n-k)===cents(left)){price=c;break;}if(!price)throw Error('price');return /spend/.test(q.prompt)?k*price/100:n*price/100;},
 'p3-most-with-packs-and-singles':q=>{const t=nums(q.context!.join(' ')),s=cents(t[0]),b=t[1],B=cents(t[2]),W=cents(t[3]);let top=0;for(let x=0;x*B<=W;x++)for(let y=0;x*B+y*s<=W;y++)top=Math.max(top,x*b+y);return top;},
 'p3-saving-on-pairs':q=>{const t=q.context!.join(' '),[ad]=nums(t.split('.')[0].replace(/^At[^$]*/,'').replace('$','')),a=cents(ad);const rel=/half/.test(t)?a/2:a-cents(nums(t.match(/costs \$([\d.]+) less/)![1])[0]);const promo=cents(nums(t.match(/cost \$([\d.]+) together/)![1])[0]),n=Number(t.match(/buy (\d+) adult/)![1]);return n*(a+rel-promo)/100;},
 'p3-weeks-to-save-target':q=>{const t=q.context!.join(' '),d=[...t.matchAll(/\$([\d.]+)/g)].map(x=>cents(Number(x[1])));const [al,sp]=d,cost=d[d.length-1],had=d.length===4?d[2]:0;for(let w=0;w<500;w++)if(had+w*(al-sp)>=cost)return w;throw Error('weeks');},
 'p3-promotion-limit':q=>{const t=q.context!.join(' '),d=[...t.matchAll(/\$([\d.]+)/g)].map(x=>cents(Number(x[1])));if(/theme park/.test(t)){const [A,C,D]=d,x=Number(t.match(/of (\d+) adult/)![1]),y=Number(t.match(/and (\d+) children/)![1]);let tot=0;for(let i=0;i<x;i++)tot+=A;for(let i=0;i<y;i++)tot+=i<x?Math.min(D,C):C;return tot/100;}const [R,D]=d,L=Number(t.match(/first (\d+)/)![1]),n=Number(t.match(/buys (\d+)/)![1]);let tot=0;for(let i=0;i<n;i++)tot+=i<L?D:R;return tot/100;},
 'p3-earnings-times-as-many':q=>{const t=q.context!.join(' '),[N,k,p]=nums(t);const first=N,other=/That was/.test(t)?N/k:N*k;return (first+other)*p;},
 'p3-equal-gaps-distance':q=>{const [,d]=nums(q.context![0]),[i,j]=nums(q.prompt);let t=0;for(let x=i;x<j;x++)t+=d;return JSON.stringify([String(Math.floor(t/1000)),String(t%1000)]);},
 'p3-equivalent-fraction-box':q=>{const mt=q.display!.match(/(\d+|☐)\/(\d+|☐) = (\d+|☐)\/(\d+|☐)/)!,[a,b,c,d]=mt.slice(1).map(x=>x==='☐'?0:Number(x));for(let x=1;x<=200;x++){const w=[a,b,c,d].map(v=>v||x);if(w[0]*w[3]===w[1]*w[2]&&(!c&&!d||true)){if((a&&b&&(!c||!d))||(!a&&!b))return x;}}throw Error('box');},
 'p3-undo-add-then-subtract':q=>{const t=q.context!.join(' '),[A,B,C]=nums(t),addFirst=/added [\d,]+ to it/.test(t);for(let x=1;x<20000;x++)if((addFirst?x+A-B:x-A+B)===C)return x;throw Error('none');},
};
export default checks;
