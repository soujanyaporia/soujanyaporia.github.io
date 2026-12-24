import type {Check,Seen} from './check';
import {nums} from './check';

type Tab={rows:string[][];head:string[]};
type Item={k:string;p?:number[][];t?:string;at?:number[];r?:number};
const tab=(q:Seen)=>q.picture as unknown as Tab;
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const tiles=(q:Seen)=>(q.picture as unknown as {items:string[]}).items;
const marks=(s:string)=>s.split(' ').filter(Boolean).length;
const byName=(q:Seen)=>Object.fromEntries(tab(q).rows.map(r=>[r[0],marks(r[1])]));
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error('not exactly one: '+list.join(' | '));return list[0];};
const words=(q:Seen)=>(q.context??[]).join(' ');
const readTime=(s:string)=>{const h=nums(s)[0]%12;return h*60+(/half/.test(s)?30:0);};
const sayTime=(min:number)=>{const t=((min%720)+720)%720,h=Math.floor(t/60)||12;return t%60?`half past ${h}`:`${h} o’clock`;};

const checks:Record<string,Check>={
 'p1-shape-pattern':q=>{const t=tiles(q),gap=t.indexOf('?');
  for(let n=2;n<=4;n++){const block:(string|undefined)[]=Array(n);let ok=true;t.forEach((x,i)=>{if(i===gap)return;if(block[i%n]&&block[i%n]!==x)ok=false;block[i%n]=x;});if(ok&&block[gap%n])return block[gap%n]!;}
  throw Error('no rule');},
 'p1-compare-sets':q=>{const s=byName(q),names=Object.keys(s);
  if(/most|fewest/.test(q.prompt)){const want=(/most/.test(q.prompt)?Math.max:Math.min)(...Object.values(s));return only(names.filter(n=>s[n]===want));}
  const a=s['Set A'],b=s['Set B'];
  if(/more or fewer/.test(q.prompt))return only(q.choices!.filter(c=>c==='more'?a>b:a<b));
  return only(q.choices!.filter(c=>{const [x,y]=nums(c);return [a,b].includes(x)&&[a,b].includes(y)&&(/greater/.test(c)?x>y:x<y);}));},
 'p1-picture-graph-row':q=>{if(q.picture!.type==='table'){const want=/like (\w+)\?/.exec(q.prompt)![1];return marks(only(tab(q).rows.filter(r=>r[0].toLowerCase()===want))[1]);}
  const icon=/(\S+) is an? /.exec(words(q))![1];return tiles(q).filter(x=>x===icon).length;},
 'p1-money-exchange':q=>{const w=words(q);
  if(/Which coins/.test(q.prompt)){const amount=/\$1 coin/.test(q.prompt)?100:nums(q.prompt)[0];return only(q.choices!.filter(c=>{const [n,v]=nums(c);let sum=0;for(let i=0;i<n;i++)sum+=v;return sum===amount;}));}
  if(q.picture!.type==='table'){const coins=nums(w)[0],note=nums(q.prompt)[0];let k=0;for(let left=coins;left>0;left-=note)k++;return k;}
  let cents=0;for(const i of items(q))if(i.k==='text')cents+=nums(i.t!)[0];const v=nums(q.prompt)[0];let k=0;while(k*v<cents)k++;if(k*v!==cents)throw Error('no exact change');return k;},
 'p1-graph-between':q=>{const s=byName(q);
  if(/^Who/.test(q.prompt)){const [,a,b]=/than (\w+) but fewer than (\w+)\?/.exec(q.prompt)!;return only(Object.keys(s).filter(n=>s[n]>s[a]&&s[n]<s[b]));}
  const [,a,b]=/than (\w+) but fewer than (\w+)\./.exec(words(q))!;return only(q.choices!.filter(c=>marks(c)>s[a]&&marks(c)<s[b]));},
 'p1-graph-two-rows':q=>{const t=tab(q).rows,total=nums(words(q))[1],found:number[][]=[],known=t.map(r=>r[1]==='?'?null:marks(r[1]));
  const more=/ate (\d+) more/.exec(words(q));
  for(let x=0;x<=total;x++)for(let y=0;y<=total;y++){let i=0;const all=known.map(n=>n??[x,y][i++]);if(all.reduce((a,b)=>a+b,0)!==total)continue;if(more?x===all[0]+Number(more[1]):x===y)found.push([x,y]);}
  return JSON.stringify(only(found).map(String));},
 'p1-graph-same-count':q=>{const s=byName(q),who=/as (\w+)\?/.exec(q.prompt)![1];return only(Object.keys(s).filter(n=>n!==who&&s[n]===s[who]));},
 'p1-shorter-longer':q=>{const all=items(q),len:Record<string,number>={};for(let i=0;i<all.length;i+=2)len[all[i+1].t!]=all[i].p![1][0]-all[i].p![0][0];
  return only(['A','B','C'].filter(n=>/key/.test(q.prompt)?len[n]>len.Key&&len[n]<len.Pencil:/shorter/.test(q.prompt)?len[n]<len.Stick:len[n]>len.Stick));},
 'p1-clock-later':q=>{let t=(q.picture as unknown as {minutes:number}).minutes;
  if(/hour hand/.test(q.prompt)){for(let i=0;i<nums(q.prompt)[0];i++)t+=60;return Math.floor(t/60)%12||12;}
  t+=/30 minutes/.test(words(q))?30:60;return only(q.choices!.filter(c=>readTime(c)===t%720));},
 'p1-number-pattern-ends':q=>{const t=tiles(q);
  if(t[0]==='(a)'){const [x,y,z]=t.slice(1,4).map(Number);if(y-x!==z-y)throw Error('uneven');return JSON.stringify([String(x-(y-x)),String(z+(z-y))]);}
  const n=t.map(Number);return only(q.choices!.filter(c=>{const d=(c.startsWith('+')?1:-1)*nums(c)[0];return n.every((x,i)=>!i||x-n[i-1]===d);}));},
 'p1-growing-groups':q=>{const n=tab(q).rows.map(r=>marks(r[1])),far=nums(q.prompt).at(-1)!,d=n[1]-n[0];if(n[2]-n[1]!==d)throw Error('uneven');let x=n[2];for(let i=3;i<far;i++)x+=d;return x;},
 'p1-graph-mistake':q=>{const s=byName(q),said=nums((q.context??[])[0]),wrong=['Monday','Tuesday','Wednesday'].map((d,i)=>({d,off:Math.abs(s[d]-said[i])})).filter(x=>x.off),w=only(wrong);return /Which row/.test(q.prompt)?w.d:w.off;},
 'p1-clock-pattern':q=>{
  // Read each clock from where its two hands point.
  const all=items(q),lines=all.filter(i=>i.k==='line'),centres=all.filter(i=>i.k==='dot'),turn=(l:Item)=>{const [a,b]=l.p!;return (Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI+360)%360;};
  const times=centres.map((_,i)=>{const hour=turn(lines[2*i]),long=turn(lines[2*i+1]),half=Math.abs(long-180)<1;return (Math.round((hour-(half?15:0))/30)%12)*60+(half?30:0);});
  const step=(times[1]-times[0]+720)%720;if((times[2]-times[1]+720)%720!==step)throw Error('uneven');return sayTime(times[2]+step);},
};
export default checks;
