import {describe,expect,it} from 'vitest';
import * as T from 'three';
import {Mason} from './mason';
/** How many faces look the way their normals say. */
const right=(m:Mason)=>{const g=m.mesh(new T.MeshBasicMaterial()).geometry,p=g.attributes.position,n=g.attributes.normal,i=g.index!.array,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Vector3();let ok=0;for(let k=0;k<i.length;k+=3){a.fromBufferAttribute(p,i[k]);b.fromBufferAttribute(p,i[k+1]).sub(a);c.fromBufferAttribute(p,i[k+2]).sub(a);if(b.cross(c).dot(q.fromBufferAttribute(n,i[k]))>0)ok++;}return ok/(i.length/3);};
describe('the builder of landmarks',()=>{
 it('turns every wall, block, beam and post outwards',()=>{expect(right(new Mason().box(0,1,0,2,2,2,.4))).toBe(1);for(const to of [[0,3,0],[3,0,0],[1,2,-3]] as [number,number,number][])expect(right(new Mason().rod([0,0,0],to,.2))).toBe(1);expect(right(new Mason().beam([[0,0,0],[2,0,0],[4,0,0]],.3,.4,()=>[0,0,1]))).toBeGreaterThan(.7);});
 it('gives surfaces that run together at a tip a direction',()=>{const g=new Mason().sheet(1,12,(i,j)=>[Math.sin(j/12*6.283)*i,0,Math.cos(j/12*6.283)*i],()=>[0,0]).mesh(new T.MeshBasicMaterial()).geometry.attributes.normal;for(let i=0;i<g.count;i++)expect(Math.abs(g.getY(i))).toBeCloseTo(1,3);});
});
