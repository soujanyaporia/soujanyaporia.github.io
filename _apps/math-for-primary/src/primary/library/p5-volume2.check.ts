import type {Check} from './check';
import {nums} from './check';
const text=(q:{context?:string[];prompt:string})=>[...(q.context??[]),q.prompt].join(' ');
const checks:Record<string,Check>={
 'p5-cuboid-bordered-cavity':q=>{
  const t=q.context!.join(' '),n=nums(t),through=/right through/.test(t),[l,w,h]=n,b=through?n[3]:n[4],d=through?h:n[3];
  let wood=0;for(let x=0;x<l;x++)for(let y=0;y<w;y++){const inHole=x>=b&&x<l-b&&y>=b&&y<w-b;wood+=inHole?h-d:h;}
  return wood;},
 'p5-recast-blocks-count':q=>{
  const t=q.context!.join(' '),n=nums(t);
  if(/melted some blocks/.test(t)){const [a,b,c,e,k]=n,B=a*b*c,E=e**3;let found=-1,cnt=0;for(let j=1;j<=2000;j++)if(Math.floor(j*B/E)===k){found=j;cnt++;}if(cnt!==1)throw Error('not unique');return found;}
  const [a,b,c,j,e]=n;let cubes=0,metal=j*a*b*c;while(metal>=e**3){metal-=e**3;cubes++;}return cubes;},
 'p5-cuboid-height-cubes-base':q=>{
  const [N,e,g,P]=nums(q.context!.join(' '));const out:number[]=[];
  for(let wd=1;wd<P;wd++){const ln=wd+g;if(2*(ln+wd)!==P)continue;const vol=N*e**3,area=ln*wd;if(vol%area===0)out.push(vol/area);}
  if(out.length!==1)throw Error('not one');return out[0];},
 'p5-recast-cube-cuboid':q=>{
  const t=q.context!.join(' '),n=nums(t);
  if(/cube has an edge/.test(t)){const [s,tt]=n;return Number((s*s*s/(tt*tt)).toFixed(4));}
  const [t2,h]=n,V=t2*t2*h;for(let e=1;e<200;e++)if(e*e*e===V)return e;throw Error('no edge');},
 'p5-rods-mass-difference':q=>{
  const t=q.context!.join(' '),n=nums(t),sameTotal=/has \d+ /.test(t)&&!/more short/.test(t);
  if(sameTotal){const [T,a,b,D]=n,sols:number[]=[];for(let l=0;l<=T;l++){const s=T-l;if(Math.round(l*a*100)-Math.round(s*b*100)===Math.round(D*100))sols.push(l);}if(sols.length!==1)throw Error('not one');return sols[0];}
  const [c,a,b,D]=n,sols:number[]=[];for(let l=1;l<=200;l++){const s=l+c;if(Math.round(l*a*100)-Math.round(s*b*100)===Math.round(D*100))sols.push(l);}
  if(sols.length!==1)throw Error('not one');return sols[0];},
 'p5-overlap-strips':q=>{
  const t=q.context!.join(' ');
  if(/How long is the whole/.test(q.prompt)){const [n,x,o]=nums(t);let end=x;for(let i=1;i<n;i++)end+=x-o;return end;}
  if(/each original/.test(q.prompt)){const [n,tot,o]=nums(t);for(let x=1;x<500;x++){let end=x;for(let i=1;i<n;i++)end+=x-o;if(end===tot)return x;}throw Error('none');}
  const [n,x,tot]=nums(t);for(let o=0;o<x;o++){let end=x;for(let i=1;i<n;i++)end+=x-o;if(end===tot)return o;}throw Error('none');},
 'p5-wall-more-bricks':q=>{
  const t=q.context!.join(' ')+' '+q.prompt,n=nums(t),now=/now \d+ cm high/.test(t);
  const [L,h,Wm]=n,cur=n[3],H=n[4];const per=Math.round(Wm*100/L);let rows=now?Math.round(cur/h):cur;let bricks=0;while(rows*h<H*100-1e-6){rows++;bricks+=per;}return bricks;},
 'p5-empty-space-around-cubes':q=>{
  const t=q.context!.join(' '),n=nums(t);
  const dims=/cube\. Its edge/.test(t)||/shaped like a cube/.test(t)?[n[0],n[0],n[0]]:[n[0],n[1],n[2]];
  const k=dims[0]===dims[1]&&/shaped like a cube/.test(t)?1:3,cnt=n[k],e=n[k+1];
  let boxCells=0;for(let x=0;x<dims[0];x++)for(let y=0;y<dims[1];y++)for(let z=0;z<dims[2];z++)boxCells++;
  return boxCells-cnt*e*e*e;},
 'p5-transfer-displacement-capacity':q=>{
  const [hB,k,n,d,V,H]=nums(q.context!.join(' '));
  const water=hB/k,rise=H-water,base=V/rise,full=water/n*d;return Number((base*full/1000).toFixed(4));},
 'p5-tank-ratios-fill-time':q=>{
  const t=text(q).replace(/(\d+)\/(\d+)/g,' $1 $2 '),[p,qq,a,b]=nums(q.context![0]),fr=/half/.test(q.context![1])?[1,2]:nums(q.context![1]).slice(0,2);
  const d=nums(q.context![1]).slice(-1)[0],rate=nums(q.prompt.split('(b)')[1])[0];void t;
  const H=d*fr[1]/fr[0],B=H/b*a,L=B/qq*p,cap=L*B*H/1000,time=cap*(1-fr[0]/fr[1])/rate;
  return JSON.stringify([String(Number(cap.toFixed(3))),String(Number(time.toFixed(3)))]);},
 'p5-cube-edge-from-shared-water':q=>{
  const c1=q.context![0],[l,w,h]=nums(c1),fr=/half/.test(c1)?[1,2]:nums(c1.split('high.')[1]).slice(0,2),c=nums(q.context![1])[0];
  const each=l*w*h*fr[0]/fr[1]/c;for(let e=1;e<100;e++)if(e*e*e===each)return e;throw Error('no cube root');},
};
export default checks;
