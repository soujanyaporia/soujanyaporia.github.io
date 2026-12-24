import type {Check} from './check';
import {nums} from './check';
const checks:Record<string,Check>={
 'p6-quarter-circle-corners':q=>{const [side]=nums(q.context![0]),r=side/2,n=/Four/.test(q.context![0])?4:2;let inside=0;const N=400;for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(((i+.5)/N)**2+((j+.5)/N)**2<1)inside++;const area=side*side-n*r*r*3.14/4;if(Math.abs(inside/N/N-.7854)>.001)throw Error('grid');return area;},
 'p6-ratio-table-missing':q=>{const t=q.picture as {rows:string[][]},[,a,,aj]=t.rows[0],[,b,bk]=t.rows[1];let oats=0,milk=0;while(milk<Number(bk)){milk+=Number(b);oats+=Number(a);}let o=0,mk=0;while(o<Number(aj)){o+=Number(a);mk+=Number(b);}return JSON.stringify([String(oats),String(mk)]);},
};
export default checks;
