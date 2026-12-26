import {describe,expect,it} from 'vitest';
import * as T from 'three';
import {thrifty} from './thrift';

const one=(wide:number,extra='')=>{const m=new T.MeshStandardMaterial();m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nfloat w=${wide.toFixed(3)};diffuseColor.rgb*=w*.5;${extra}`);};m.customProgramCacheKey=()=>`one${wide}`;return m;};
const run=(m:T.Material)=>{const s={vertexShader:T.ShaderLib.physical.vertexShader,fragmentShader:T.ShaderLib.physical.fragmentShader,uniforms:{} as Record<string,{value:T.Vector4[]}>,defines:{}};m.onBeforeCompile(s as never,null as never);return s;};
describe('materials that share a program',()=>{
 it('takes numbers out of new lines only and keeps their values and order',()=>{const plain='float a=1.5;\nvoid main(){\n}',r=thrifty(plain,`float a=1.5;\nvoid main(){\nfloat b=2.5+.25*x1.y-1e-3;int n=4;v[2]=c.xy;\n}`,'n');expect(r.numbers).toEqual([2.5,.25,.001]);expect(r.text).toContain('float a=1.5;');expect(r.text).toContain('float b=n[0].x+n[0].y*x1.y-n[0].z;int n=4;v[2]=c.xy;');});
 it('leaves constants, loops, comments and settings alone',()=>{const r=thrifty('',"vec2 out_=vec2(7.5);void main(){const float k=3.5;for(float i=0.;i<4.;i++){s+=1.5;}}\n#define Q 2.5",'n');expect(r.numbers).toEqual([1.5]);expect(r.text).toContain('vec2 out_=vec2(7.5);');expect(r.text).toContain('const float k=3.5;for(float i=0.;i<4.;i++)');expect(r.text).toContain('#define Q 2.5');});
 it('gives one name to materials that differ in numbers only, and each its own numbers',()=>{const a=one(3.2),b=one(3.4),c=one(3.2,'diffuseColor.r=0.;');expect(a.customProgramCacheKey()).toBe(b.customProgramCacheKey());expect(a.customProgramCacheKey()).not.toBe(c.customProgramCacheKey());const A=run(a),B=run(b);expect(A.fragmentShader).toBe(B.fragmentShader);expect(A.uniforms.nF.value[0].x).toBe(3.2);expect(B.uniforms.nF.value[0].x).toBe(3.4);expect(A.uniforms.nF.value[0].y).toBe(.5);});
 it('works when one change is built upon another',()=>{const m=one(2),before=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('w*.5;','w*.5+.125;');};const s=run(m);expect(s.fragmentShader.match(/uniform vec4 nF\[/g)).toHaveLength(1);expect(s.uniforms.nF.value[0].toArray()).toEqual([2,.5,.125,0]);});
 it('does not touch a plain material',()=>{expect(new T.MeshStandardMaterial().customProgramCacheKey()).toBe(new T.MeshStandardMaterial().customProgramCacheKey());});
});
