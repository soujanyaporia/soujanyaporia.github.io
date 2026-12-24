import type {Check,Seen} from './check';

type Bars={labels:string[];values:number[]};
type Table={head:string[];rows:string[][]};
type It={k:string;p?:[number,number][];t?:string;at?:[number,number];thin?:boolean};
const text=(q:Seen)=>(q.context??[]).join(' ');
const chart=(q:Seen)=>q.picture as unknown as Bars;
const tab=(q:Seen)=>q.picture as unknown as Table;
const items=(q:Seen)=>(q.picture as unknown as {items:It[]}).items;
const total=(a:number[])=>{let s=0;for(const x of a)s+=x;return s;};
const need=(x:RegExpMatchArray|null)=>{if(!x)throw Error('words not found');return x;};

/** Line-graph panels: values read back from the drawn points. */
function linePanels(q:Seen){
 const out:{name:string;vals:number[]}[]=[];let title='',axis:[number,number][]|null=null,ys:{v:number;y:number}[]=[];
 for(const it of items(q)){
  if(it.k==='text'&&/^Graph \d$/.test(it.t!)){title=it.t!;ys=[];}
  else if(it.k==='line'&&!it.thin&&it.p!.length===3)axis=it.p!;
  else if(it.k==='text'&&axis&&/^\d+$/.test(it.t!)&&Math.abs(it.at![0]-(axis[0][0]-19))<1e-9)ys.push({v:Number(it.t),y:it.at![1]});
  else if(it.k==='line'&&!it.thin&&it.p!.length===5){
   const o=axis![1][1],top=ys.reduce((a,b)=>b.v>a.v?b:a);
   out.push({name:title,vals:it.p!.map(p=>Math.round((p[1]-o)/(top.y-o)*top.v))});
  }
 }
 return out;
}

const checks:Record<string,Check>={
 'p4-d2-frequency-total':q=>{
  const p=q.picture as unknown as {type:string};
  if(p.type==='bars'){const c=chart(q);let s=0;c.labels.forEach((l,i)=>{s+=Number(l)*c.values[i];});return s;}
  const t=tab(q),labels=t.head.slice(1).map(Number),row=t.rows[0].slice(1),T=Number(need(text(q).match(/Altogether, [a-z ]+? (\d+) [a-z]+\./))[1]);
  const asked=need(q.prompt.match(/(\d+) [a-z]+\?$/)),k=Number(asked[1]),blank=row.indexOf('?');
  if(labels[blank]!==k)throw Error('asked column');
  let known=0;row.forEach((x,i)=>{if(i!==blank)known+=labels[i]*Number(x);});
  const left=T-known;if(left%k!==0)throw Error('not whole');return left/k;},
 'p4-d2-which-line-graph':q=>{
  const panels=linePanels(q);if(panels.length!==4)throw Error('panels');const c=text(q).split(' In the graphs')[0];let want:number[];
  const first=c.match(/had (\d+) ℓ of water/);
  if(first){const steps=[...c.matchAll(/(?:up by (\d+)|down by (\d+)|no change)/g)];let v=Number(first[1]);want=[v];for(const s of steps){v+=s[1]?Number(s[1]):s[2]?-Number(s[2]):0;want.push(v);}}
  else want=[...c.matchAll(/: (\d+)/g)].map(x=>Number(x[1]));
  if(want.length!==5)throw Error('want');
  const hits=panels.filter(p=>p.vals.every((v,i)=>v===want[i]));if(hits.length!==1)throw Error('matches '+hits.length);
  if(!(q.choices??[]).includes(hits[0].name))throw Error('choice');return hits[0].name;},
 'p4-d2-two-series-table':q=>{
  const t=tab(q),cats=t.head.slice(1),A=t.rows[0].slice(1).map(Number),B=t.rows[1].slice(1).map(Number),p=q.prompt,lc=p.toLowerCase(),la=t.rows[0][0].toLowerCase(),lb=t.rows[1][0].toLowerCase();
  const only=(f:(i:number)=>boolean)=>{const h=cats.filter((_,i)=>f(i));if(h.length!==1)throw Error('hits '+h.length);return h[0];};
  const firstIsA=lc.indexOf(la)>=0&&(lc.indexOf(lb)<0||lc.indexOf(la)<lc.indexOf(lb));
  const big=firstIsA?A:B,small=firstIsA?B:A;
  if(/same number/.test(p))return only(i=>A[i]===B[i]);
  if(/twice as many/.test(p))return only(i=>big[i]===2*small[i]);
  if(/more .* than/.test(p))return only(i=>big[i]>small[i]);
  if(/most/.test(p)){const s=A.map((v,i)=>v+B[i]),mx=Math.max(...s);return only(i=>s[i]===mx);}
  if(/greatest/.test(p)){const g=A.map((v,i)=>Math.abs(v-B[i])),mx=Math.max(...g);return only(i=>g[i]===mx);}
  throw Error('kind');},
 'p4-d2-flat-line':q=>{
  const {labels,values}=chart(q),flat:number[]=[];values.forEach((v,i)=>{if(i>0&&v===values[i-1])flat.push(i-1);});
  const p=q.prompt;
  if(/^How (much|far)/.test(p)){const m=need(p.match(/from (\d{4}) to (\d{4})/)),i=labels.indexOf(m[1]),j=labels.indexOf(m[2]);return Math.abs(values[i]-values[j]);}
  if(/minutes/.test(p))return flat.length*60;
  if(flat.length!==1)throw Error('flat count');const hit=(q.choices??[]).filter(c=>c===`${labels[flat[0]]} to ${labels[flat[0]+1]}`);if(hit.length!==1)throw Error('choice');return hit[0];},
 'p4-d2-seesaw-order-graph':q=>{
  // see-saws: the lower end is heavier
  const heavier:[string,string][]=[];const its=items(q);
  for(let i=0;i<its.length;i++){const it=its[i];if(it.k==='line'&&!it.thin&&it.p!.length===2){const L=its[i+1].t!,R=its[i+2].t!;heavier.push(it.p![0][1]<it.p![1][1]?[L,R]:[R,L]);}}
  const names=[...new Set(heavier.flat())];
  // order by number of children each one is heavier than, resolved by simple chaining
  const lighterThan=(a:string):number=>{let n=0;for(const [h,l] of heavier)if(h===a){n=Math.max(n,1+lighterThan(l));}return n;};
  const rank=new Map(names.map(n=>[n,lighterThan(n)]));
  if(new Set(rank.values()).size!==names.length)throw Error('not a single chain');
  const want=[...names].sort((a,b)=>rank.get(a)!-rank.get(b)!).join();
  const out:{title:string;bars:{h:number;name:string}[]}[]=[];
  for(const it of its){
   if(it.k==='text'&&/^Graph \d$/.test(it.t!))out.push({title:it.t!,bars:[]});
   else if(it.k==='poly'&&out.length&&it.p!.length===4){const ys=it.p!.map(p=>p[1]);out[out.length-1].bars.push({h:Math.max(...ys)-Math.min(...ys),name:''});}
   else if(it.k==='text'&&out.length&&out[out.length-1].bars.length&&!out[out.length-1].bars[out[out.length-1].bars.length-1].name)out[out.length-1].bars[out[out.length-1].bars.length-1].name=it.t!;
  }
  if(/^Who is the (heaviest|lightest)/.test(q.prompt)){const order=want.split(',');const w=/heaviest/.test(q.prompt)?order[order.length-1]:order[0];if(!(q.choices??[]).includes(w))throw Error('choice');return w;}
  const hits=out.filter(g=>[...g.bars].sort((a,b)=>a.h-b.h).map(b=>b.name).join()===want);
  if(hits.length!==1)throw Error('graphs '+hits.length);return hits[0].title;},
 'p4-d2-running-height':q=>{
  const inc=chart(q).values,c=text(q),p=q.prompt,w=Number(need(p.match(/Week (\d)\?/))[1]);
  const end4=c.match(/end of Week 4 .*? was (\d+) cm/),start=c.match(/start of Week 1 .*? was (\d+) cm/);
  if(/start of Week 1\?/.test(p)){return Number(need(end4)[1])-total(inc);}
  if(end4)return Number(end4[1])-total(inc.slice(w));
  return Number(need(start)[1])+total(inc.slice(0,w));},
 'p4-d2-in-both-groups':q=>{
  const t=tab(q),c=text(q),N=Number(need(c.match(/There are (\d+) pupils/))[1]),given=c.match(/(\d+) pupils joined both/);let a=Number(t.rows[0][1]),b=Number(t.rows[1][1]);
  const sol:{a:number;b:number;both:number}[]=[];
  for(let both=1;both<=N;both++)for(let x=both;x<=N;x++)for(let y=both;y<=N;y++){
   if(x+y-both!==N)continue;if(!Number.isNaN(a)&&x!==a)continue;if(!Number.isNaN(b)&&y!==b)continue;if(given&&both!==Number(given[1]))continue;sol.push({a:x,b:y,both});}
  if(sol.length!==1)throw Error('solutions '+sol.length);const s=sol[0],p=q.prompt;
  if(/both clubs\?/.test(p))return s.both;
  if(/only/.test(p))return s.a-s.both;
  return s.a;},
 'p4-d2-smudged-table-total':q=>{
  const t=tab(q),known=total(t.rows.filter(r=>/^\d+$/.test(r[1])).map(r=>Number(r[1]))),c=text(q);let hits:number[]=[];
  for(let T=1;T<=400;T++){
   let ok=false;
   const e=c.match(/(even|odd) number (greater|less) than (\d+)/),mu=c.match(/multiple of (\d+) that is greater than (\d+)/),bt=c.match(/multiple of (\d+) between (\d+) and (\d+)/);
   if(e){const L=Number(e[3]);ok=(T%2===(e[1]==='even'?0:1))&&(e[2]==='greater'?T>L:T<L);}
   else if(mu)ok=T%Number(mu[1])===0&&T>Number(mu[2]);
   else if(bt)ok=T%Number(bt[1])===0&&T>Number(bt[2])&&T<Number(bt[3]);
   else throw Error('condition');
   if(ok&&T>known)hits.push(T);}
  const T=/smallest/.test(c)?hits[0]:/greatest/.test(c)?hits[hits.length-1]:(hits.length===1?hits[0]:NaN);
  if(Number.isNaN(T)||T===undefined)throw Error('no total');if(/between/.test(c)&&hits.length!==1)throw Error('many');return T-known;},
 'p4-d2-equal-money-three':q=>{
  const {labels,values}=chart(q),S=total(values);if(S%3!==0)throw Error('not equal share');const share=S/3,p=q.prompt,val=(n:string)=>{const i=labels.indexOf(n);if(i<0)throw Error('name');return values[i];};
  if(/give away altogether/.test(p)){const n=need(p.match(/does (\w+) give away/))[1];return val(n)-share;}
  if(/give to/.test(p)){const m=need(p.match(/does (\w+) give to (\w+)\?/));if(val(m[1])<=share)throw Error('giver');return share-val(m[2]);}
  return share;},
};
export default checks;
