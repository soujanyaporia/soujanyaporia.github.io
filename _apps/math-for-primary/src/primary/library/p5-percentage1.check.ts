import type {Check,Seen} from './check';

/** Each check reads what the pupil sees and counts, simulates or tries values until the facts fit. */
const text=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const find=(q:Seen,re:RegExp)=>{const hit=text(q).match(re);if(!hit)throw Error('cannot read '+re);return hit.slice(1).map(x=>Number(x.replace(/,/g,'')));};
const only=(from:number,to:number,ok:(x:number)=>boolean,step=1)=>{const all:number[]=[];for(let i=0;from+i*step<=to+1e-9;i++){const x=Math.round((from+i*step)*1000)/1000;if(ok(x))all.push(x);}if(all.length!==1)throw Error(`${all.length} answers`);return all[0];};
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
type Poly={p:[number,number][];fill?:string};
const area=(p:[number,number][])=>Math.abs(p.reduce((s,[x,y],i)=>{const [a,b]=p[(i+1)%p.length];return s+x*b-a*y;},0))/2;
const cents=(s:string)=>Math.round(Number(s.replace(/[$,]/g,''))*100);
const checks:Record<string,Check>={
 'p5-group-bonus-earnings':q=>{const t=text(q);
  if(/complete packs/.test(t)){const [N,g,P]=find(q,/sold (\d+) \w+\. They were put into as many complete packs of (\d+) as possible, and each pack was sold for \$(\d+)/),[s]=find(q,/singly at \$(\d+) each/);let left=N,money=0;while(left>=g){left-=g;money+=P;}return money+left*s;}
  const [N]=find(q,/In March, \w+ sold (\d+)/),[a,b]=find(q,/sold (\d+)\/(\d+) as many/),[pay]=find(q,/earns \$(\d+) for each/),[bonus,g]=find(q,/also earns \$(\d+) for every complete group of (\d+)/);
  let sold=0,money=0;for(let i=0;i<N/b*a;i++){sold++;money+=pay;if(sold%g===0)money+=bonus;}return JSON.stringify([String(N+sold),String(money)]);},
 'p5-bundle-price-residual':q=>{const t=text(q);
  if(/not sold/.test(t)){const [N,L]=find(q,/had (\d+) \w+\. (\d+) of them/),[p]=find(q,/sold all the .*? at \$(\d+) each and/),[qq,R]=find(q,/at \$(\d+) each\. \w+ collected \$([\d,]+)/);const s=only(0,N-L,x=>L*p+x*qq===R);return N-L-s;}
  const [n1,b,P]=find(q,/bought (\d+) .+? at (\d+) for \$(\d+)\./),[c,Q]=find(q,/Then \w+ bought some .+? at (\d+) for \$(\d+)\./),[T]=find(q,/spent \$([\d,]+) on/);
  const k=only(0,2000,x=>n1/b*P+x*Q===T);return k*c;},
 'p5-fraction-sold-stock':q=>{const t=text(q);
  if(/cups/.test(t)){const [N]=find(q,/had (\d+) cups/),[a,b,p,qq,R]=find(q,/sold (\d+)\/(\d+) of the cups that were left at \$(\d+) each and the rest at \$(\d+) each\. \w+ collected \$([\d,]+)/);
   return only(0,N,d=>{const left=N-d;return left%b===0&&left/b*a*p+(left-left/b*a)*qq===R;});}
  const [a,b,p,R]=find(q,/sold (\d+)\/(\d+) of the .+? at \$(\d+) each\. \w+ collected \$([\d,]+)/),sold=R/p;return only(1,5000,N=>N*a/b===sold);},
 'p5-percent-used-in-two-groups':q=>{const [a,b]=find(q,/(\d+)\/(\d+) of (?:them|the people) are/),N=100*b;let used=0;
  if(/beads/.test(text(q))){const [r]=find(q,/blue beads and (\d+)% of the red/),blue=N*a/b;used=blue+(N-blue)*r/100;return used*100/N;}
  const [r1,r2]=find(q,/(\d+)% of the \w+ and (\d+)% of the \w+ wear/),g1=N*a/b;used=g1*r1/100+(N-g1)*r2/100;return used*100/N;},
 'p5-discount-rate-from-prices':q=>{const t=text(q);
  if(/another \$/.test(t)){const [S,d]=find(q,/was \$([\d,]+) after a (\d+)% discount/),[X]=find(q,/lowered by another \$([\d,]+)/),O=only(1,20000,o=>o*(100-d)/100===S);return only(1,100,k=>O*k/100===X);}
  const [px,d]=find(q,/paid \$([\d,]+) for the \w+ after a (\d+)% discount/),O=only(1,20000,o=>o*(100-d)/100===px),y=Number(q.context!.join(' ').match(/paid \$([\d,]+)\./g)!.slice(-1)[0].replace(/[^\d]/g,''));
  return only(1,100,k=>O*(100-k)/100===y);},
 'p5-stamps-and-coins-feasible':q=>{const t=text(q);
  if(q.choices){const c=[10,20,50],names=['ten','twenty','fifty'],have=names.map(n=>Number((t.match(new RegExp(`(\\d+) ${n}-cent`))??[0,0])[1])),set=new Set<number>();
   for(let i=0;i<=have[0];i++)for(let j=0;j<=have[1];j++)for(let l=0;l<=have[2];l++)if(i+j+l===3)set.add(i*10+j*20+l*50);void c;
   const val=(s:string)=>s.includes('$')?Math.round(Number(s.slice(1))*100):Number(s.replace('¢',''));const bad=q.choices.filter(s=>!set.has(val(s)));if(bad.length!==1)throw Error('choices');return bad[0];}
  const [T0,a,b]=find(q,/has \$([\d,.]+)\. \w+ spends all of it on (\d+)-cent stamps and (\d+)-cent/),T=Math.round(T0*100);let best=-1;
  for(let y=1;y*b<T;y++)for(let x=1;x*a+y*b<=T;x++)if(x*a+y*b===T)best=Math.max(best,y);if(best<0)throw Error('none');return best;},
 'p5-equal-share-of-money':q=>{const t=text(q);
  if(/notes/.test(t)){const [n,d,s]=find(q,/had (\d+) notes of \$(\d+) each\. .+? used \$(\d+)/),[k]=find(q,/among her (\d+) children/),left=(n*d-s)*100;if(left%(k+1))throw Error('uneven');return left/(k+1)/100;}
  const [q1,p]=find(q,/cost of (\d+) .+? equally\. Each .+? cost \$([\d.]+)\./),[k]=find(q,/and (\d+) friends/),total=Math.round(q1*p*100);if(total%(k+1))throw Error('uneven');return total/(k+1)/100;},
 'p5-price-table-bands':q=>{const t=rows(q).map(r=>({lim:Number(r[0].replace(/\D/g,'')),c:cents(r[1])})),cost=(w:number)=>t.find(x=>w<=x.lim)!.c,w=[...text(q).matchAll(/mass of (\d+) g/g)].map(x=>Number(x[1]));
  if(/altogether/.test(q.prompt))return (cost(w[0])+cost(w[1]))/100;if(/How much more/.test(q.prompt))return Math.abs(cost(w[0])-cost(w[1]))/100;return cost(w[0])/100;},
 'p5-revenue-sum-and-difference':q=>{const [T]=find(q,/collected \$([\d,]+)/),[k]=find(q,/sold (\d+) times as many/),[D]=find(q,/brought in \$([\d,]+) more/),[E]=find(q,/cost \$([\d,]+) more than each/),R1=(T+D)/2,R2=(T-D)/2;
  const hits:number[]=[];for(let n=1;n<=3000;n++){const c=R1/(k*n),tp=R2/n;if(Number.isInteger(c)&&Number.isInteger(tp)&&tp-c===E)hits.push(tp);}if(hits.length!==1)throw Error(hits.length+' answers');return hits[0];},
 'p5-ordinary-and-night-parking':q=>{const times=[...q.context!.join(' ').matchAll(/at (\d+):(\d+) ([ap])\.m\./g)].map(x=>((Number(x[1])%12)+(x[3]==='p'?12:0))*60+Number(x[2])),from=times[0],to=times[1]+1440;
  const rate=Number(rows(q)[0][1].match(/\$([\d.]+)/)![1]),night=Number(rows(q)[1][1].match(/\$([\d.]+)/)![1]);let fee=0,seg=0,kind='';
  const flush=()=>{if(kind==='day')fee+=Math.ceil(seg/60)*rate;if(kind==='night')fee+=night;seg=0;};
  for(let t=from;t<to;t++){const h=(t%1440),k=h>=420&&h<1020?'day':'night';if(k!==kind){flush();kind=k;}seg++;}flush();return fee;},
 'p5-same-budget-new-price':q=>{const [n,e,mm]=find(q,/buy (\d+) .+?\. If the price of each one were \$([\d.]+) more, \w+ could buy only (\d+)/);
  const hits:number[]=[];for(let c=1;c<=50000;c++)if(n*c===mm*(c+Math.round(e*100)))hits.push(n*c);if(hits.length!==1)throw Error(hits.length+' answers');return hits[0]/100;},
 'p5-more-after-discount':q=>{const [p,n]=find(q,/sold at \$([\d.]+) each\. \w+ has just enough money to buy (\d+)/),t=text(q),pc=Math.round(p*100),budget=n*pc;
  const up=/up by/.test(t),r=find(q,up?/up by (\d+)%/:/gives a (\d+)% discount/)[0],np=pc*(up?100+r:100-r)/100;if(!Number.isInteger(np))throw Error('fraction of a cent');let c=0;while((c+1)*np<=budget)c++;return Math.abs(c-n);},
 'p5-withdraw-then-interest':q=>{const t=text(q),[X,Y]=find(q,/had \$([\d,]+)[^$]*?(?:gave|took) \$([\d,]+)/),[r]=find(q,/(\d+)% interest/);void t;return (X-Y)*(100+r)/100;},
 'p5-coins-with-extra-count':q=>{const [a,b,e]=find(q,/only (\d+)-cent coins and (\d+)-cent coins\. There are (\d+) more/),[T]=find(q,/all the coins is \$(\d+(?:\.\d+)?)/),cent=Math.round(T*100);
  return only(1,3000,n=>(n+e)*a+n*b===cent)*2+e;},
 'p5-fixed-or-percent-discount':q=>{const [U]=find(q,/usual price of an? .+? is \$([\d,]+)/),[F,p]=find(q,/takes \$(\d+) off\. Shop B gives a (\d+)%/),pa=U-F,pb=U-U*p/100;
  if(q.choices)return pa===pb?'The two shops have the same price.':pa<pb?'Shop A has the lower price.':'Shop B has the lower price.';return Math.abs(pa-pb);},
 'p5-price-sum-and-mixed-cost':q=>{const [T,n1,n2]=find(q,/paid \$([\d,.]+) for (\d+) [a-z ]+ and (\d+) [a-z]+\./),[S]=find(q,/together cost \$(\d+(?:\.\d+)?)/),Tc=Math.round(T*100),Sc=Math.round(S*100);
  return only(1,Sc,s=>n1*s+n2*(Sc-s)===Tc)/100;},
 'p5-overlap-rectangles-percent':q=>{const it=(q.picture as unknown as {items:Poly[]}).items,A=area(it[0].p),ov=area(it[2].p),[a,b]=find(q,/ratio (\d+) : (\d+)/);if(Math.abs(ov/A-a/b)>1e-9)throw Error('picture and ratio disagree');
  const union=2*A-ov;return /not shaded/.test(q.prompt)?(union-ov)*100/union:ov*100/union;},
 'p5-half-squares-shaded':q=>{const polys=(q.picture as unknown as {items:Poly[]}).items,cells=polys.filter(i=>area(i.p)===1).length,shaded=polys.filter(i=>i.fill==='shade').reduce((s,i)=>s+area(i.p),0);return shaded*100/cells;},
};
export default checks;
