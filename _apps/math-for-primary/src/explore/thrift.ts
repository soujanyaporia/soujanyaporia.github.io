import * as T from 'three';

/**
 * Fewer programs for the graphics chip. A material that writes its measurements into its program ("a window 3.2 metres wide") makes the chip
 * prepare a whole new program for every measurement, up to a second each on a first visit. Here such numbers are taken out of the text and
 * handed over as settings, so that materials which do the same with other numbers share one program. What they draw stays the same.
 */
type Hook=(this:T.Material,s:T.WebGLProgramParametersWithUniforms,r:T.WebGLRenderer)=>void;
interface Own extends T.Material {hook?:Hook;named?:()=>string;told?:string;/** Its points have attributes of their own. */moves?:boolean}
const MOST=240,KEEP=/\/\*[\s\S]*?\*\/|\/\/.*|const\b[^;]*;|\bfor\s*\([^)]*\)|\[[^\]]*\]/g,NUMBER=/(?<![\w.])(?:\d+\.\d*|\.\d+)(?:e[+-]?\d+)?(?![\w.])|(?<![\w.])\d+e[+-]?\d+(?![\w.])/g,PART=new RegExp(`[{}]|${NUMBER.source}`,'g');
/** Takes the numbers out of every line that is not in the plain program. */
export function thrifty(plain:string,text:string,name:string):{text:string;numbers:number[]}{const known=new Set(plain.split('\n').map(l=>l.trim())),numbers:number[]=[];
 let deep=0;/* What stands outside every function must stay as it is written. */const out=text.split('\n').map(line=>{const l=line.trim();if(l.startsWith('#'))return line;if(!l||known.has(l)){for(const c of l)deep+=c==='{'?1:c==='}'?-1:0;return line;}let r='',from=0;const swap=(s:string)=>s.replace(PART,n=>{if(n==='{'||n==='}'){deep+=n==='{'?1:-1;return n;}if(deep<1)return n;const i=numbers.length;numbers.push(Number(n));return `${name}[${i>>2}].${'xyzw'[i&3]}`;});
  for(const m of line.matchAll(KEEP)){r+=swap(line.slice(from,m.index))+(m[0].startsWith('/')?' ':m[0]);from=m.index+m[0].length;}return r+swap(line.slice(from));});
 return numbers.length&&numbers.length<=MOST?{text:`uniform vec4 ${name}[${Math.ceil(numbers.length/4)}];\n${out.join('\n')}`,numbers}:{text,numbers:[]};}
const packed=(n:number[])=>Array.from({length:Math.ceil(n.length/4)},(_,i)=>new T.Vector4(n[i*4]??0,n[i*4+1]??0,n[i*4+2]??0,n[i*4+3]??0));
const hash=(s:string)=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a,33)^c;b=Math.imul(b,31)+c|0;}return `${(a>>>0).toString(36)}${(b>>>0).toString(36)}`;};
const base=(m:T.Material)=>(m as T.MeshStandardMaterial).isMeshStandardMaterial?T.ShaderLib.physical:(m as T.MeshLambertMaterial).isMeshLambertMaterial?T.ShaderLib.lambert:(m as T.MeshBasicMaterial).isMeshBasicMaterial?T.ShaderLib.basic:null;
let inside=false;
/** Runs what the material does to its program, then takes the numbers out. */
function treat(m:Own,s:T.WebGLProgramParametersWithUniforms,r:T.WebGLRenderer){const v=s.vertexShader,f=s.fragmentShader;inside=true;try{m.hook!.call(m,s,r);}finally{inside=false;}
 const a=thrifty(v,s.vertexShader,'nV'),b=thrifty(f,s.fragmentShader,'nF');s.vertexShader=a.text;s.fragmentShader=b.text;if(a.numbers.length)s.uniforms.nV={value:packed(a.numbers)};if(b.numbers.length)s.uniforms.nF={value:packed(b.numbers)};}
/** The name of the program: the same text without its numbers is the same program. */
function name(m:Own):string{if(m.told!==undefined)return m.told;const lib=base(m);if(!m.hook)return m.told=m.named?.call(m)??'';if(lib)try{
  const s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:T.UniformsUtils.clone(lib.uniforms),defines:{...(m as T.ShaderMaterial).defines}} as unknown as T.WebGLProgramParametersWithUniforms;treat(m,s,null as unknown as T.WebGLRenderer);m.moves=/\battribute\b/.test(s.vertexShader);return m.told=`${hash(s.vertexShader+s.fragmentShader)}${JSON.stringify(s.defines??{})}`;}catch{/* A material that needs more than its text keeps its own name. */}
 return m.told=m.named?.call(m)??m.hook.toString();}
/** Does the material change its program? */
export const works=(m:T.Material)=>!!(m as Own).hook;
/** Lets a simple material move its points as `m` does, without the rest of what `m` does. Only needed where every point has numbers of its own for it. */
export function moveLike(to:T.Material,m:T.Material){const o=m as Own;if(!o.hook)return;name(o);if(o.moves)to.onBeforeCompile=(s,r)=>{const f=s.fragmentShader;o.hook!.call(m,s,r);s.fragmentShader=f;};}
const wrap=new WeakMap<Hook,Hook>(),none:Hook=()=>{};
/** From now on every material works this way. */
export function installThrift(){const P=T.Material.prototype as Own&{thrift?:boolean};if(P.thrift)return;P.thrift=true;
 Object.defineProperty(P,'onBeforeCompile',{configurable:true,get(this:Own){const h=this.hook;if(!h)return none;let w=wrap.get(h);if(!w)wrap.set(h,w=function(this:Own,s,r){/* Called from within another material's own changes, or on a kind that is left alone. */if(inside||!base(this)||this.hook!==h){h.call(this,s,r);return;}treat(this,s,r);});return w;},
  set(this:Own,f:Hook){this.hook=f===none?undefined:f;this.told=undefined;}});
 Object.defineProperty(P,'customProgramCacheKey',{configurable:true,get(this:Own){return ()=>name(this);},set(this:Own,f:()=>string){this.named=f;this.told=undefined;}});}
installThrift();
