#!/usr/bin/env node
/**
 * Makes the downloaded CC0 models small enough for phones: node scripts/prepare-models.mjs
 * In:  .generated/models (kept on this Mac only).  Out: public/models (sent to children).
 * Nature: Quaternius Stylized Nature MegaKit, CC0. Sky: Poly Haven qwantani_puresky, CC0.
 */
import {execFileSync} from 'node:child_process';import {existsSync,mkdirSync,readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';import {gzipSync} from 'node:zlib';import {rmSync} from 'node:fs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),from=`${root}/.generated/models`,to=`${root}/public/models`,tmp=`${root}/.generated/models/tmp`;
for(const d of [`${to}/nature`,`${to}/sky`,tmp])mkdirSync(d,{recursive:true});
const NATURE=['CommonTree_1','CommonTree_2','CommonTree_3','CommonTree_5','TwistedTree_1','TwistedTree_3','Pine_2','Pine_4','Pine_5','Mushroom_Common','Bush_Common','Bush_Common_Flowers','Fern_1','Plant_1_Big','Plant_7_Big','Flower_3_Group','Flower_4_Group','Grass_Common_Tall','Grass_Common_Short','Rock_Medium_1','Rock_Medium_2','Rock_Medium_3'];
const src=`${from}/stylized-nature-megakit/x/glTF`,done=new Set(),size=n=>/Normal\.png$/.test(n)?512:/^Leaves\.png|Flowers/.test(n)?1024:512;
for(const m of NATURE){const g=JSON.parse(readFileSync(`${src}/${m}.gltf`,'utf8'));
 for(const im of g.images??[]){const png=im.uri,webp=png.replace('.png','.webp');im.uri=webp;im.mimeType='image/webp';if(done.has(png))continue;done.add(png);const n=size(png);execFileSync('sips',['-Z',String(n),`${src}/${png}`,'--out',`${tmp}/${png}`],{stdio:'ignore'});execFileSync('cwebp',['-quiet','-q','82','-alpha_q','90','-exact',`${tmp}/${png}`,'-o',`${to}/nature/${webp}`]);}
 for(const t of g.textures??[])t.extensions={EXT_texture_webp:{source:t.source}};g.extensionsUsed=[...(g.extensionsUsed??[]),'EXT_texture_webp'];
 // Keep only what is drawn (corners, directions, picture places and faces), in one small zipped file.
 const bin=readFileSync(`${src}/${g.buffers[0].uri}`),acc=[],views=[],parts=[];let at=0;const wide={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},bytes={5121:1,5123:2,5125:4,5126:4};
 const keep=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],w=wide[a.type]*bytes[a.componentType],step=v.byteStride??w,from=(v.byteOffset??0)+(a.byteOffset??0),o=Buffer.alloc(w*a.count);for(let k=0;k<a.count;k++)bin.copy(o,k*w,from+k*step,from+k*step+w);const pad=(4-at%4)%4;parts.push(Buffer.alloc(pad));at+=pad;views.push({buffer:0,byteOffset:at,byteLength:o.length});parts.push(o);at+=o.length;acc.push({bufferView:views.length-1,componentType:a.componentType,count:a.count,type:a.type,...(a.min?{min:a.min,max:a.max}:{})});return acc.length-1;};
 for(const me of g.meshes)for(const p of me.primitives){p.attributes=Object.fromEntries(['POSITION','NORMAL','TEXCOORD_0'].filter(k=>k in p.attributes).map(k=>[k,keep(p.attributes[k])]));p.indices=keep(p.indices);}
 g.accessors=acc;g.bufferViews=views;const body=Buffer.concat([...parts,Buffer.alloc((4-at%4)%4)]);g.buffers=[{byteLength:body.length}];let js=Buffer.from(JSON.stringify(g));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);const h=(...n)=>{const b=Buffer.alloc(n.length*4);n.forEach((v,i)=>b.writeUInt32LE(v,i*4));return b;};
 writeFileSync(`${to}/nature/${m}.glb.gz`,gzipSync(Buffer.concat([h(0x46546c67,2,28+js.length+body.length,js.length,0x4e4f534a),js,h(body.length,0x004e4942),body]),{level:9}));for(const e of ['gltf','bin'])rmSync(`${to}/nature/${m}.${e}`,{force:true});}

// The sky: a picture to look at, and a small light map that lights everything.
const raw=readFileSync(`${from}/sky/qwantani_puresky_2k.hdr`);let p=raw.indexOf('\n\n')+2;const line=raw.subarray(p,raw.indexOf('\n',p)).toString();p=raw.indexOf('\n',p)+1;const [,H,W]=/-Y (\d+) \+X (\d+)/.exec(line).map(Number),px=new Float32Array(W*H*3),row=new Uint8Array(W*4);
for(let y=0;y<H;y++){p+=4;for(let c=0;c<4;c++)for(let x=0;x<W;){let n=raw[p++];if(n>128){n-=128;const v=raw[p++];while(n--)row[c*W+x++]=v;}else while(n--)row[c*W+x++]=raw[p++];}
 for(let x=0;x<W;x++){const e=row[3*W+x],k=e?2**(e-136):0;for(let c=0;c<3;c++)px[(y*W+x)*3+c]=row[c*W+x]*k;}}
let best=[0,0,0];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const l=px[(y*W+x)*3]+px[(y*W+x)*3+1]+px[(y*W+x)*3+2];if(l>best[0])best=[l,x,y];}
const u=best[1]/W,v=best[2]/H,phi=(u-.5)*2*Math.PI,th=v*Math.PI;console.log('sun direction',[Math.cos(phi)*Math.sin(th),Math.cos(th),Math.sin(phi)*Math.sin(th)].map(n=>n.toFixed(3)).join(', '),'brightness',best[0].toFixed(0));
const shrink=(w,h)=>{const o=new Float32Array(w*h*3),sx=W/w,sy=H/h;for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++){let s=0,n=0;for(let j=Math.floor(y*sy);j<(y+1)*sy;j++)for(let i=Math.floor(x*sx);i<(x+1)*sx;i++){s+=Math.min(px[(j*W+i)*3+c],60);n++;}o[(y*w+x)*3+c]=s/n;}return o;};
{const w=256,h=128,s=shrink(w,h);/* Softer blue, so shade is not purple. */for(let i=0;i<w*h;i++){const l=.3*s[i*3]+.55*s[i*3+1]+.15*s[i*3+2];for(let c=0;c<3;c++)s[i*3+c]=s[i*3+c]*.45+l*.55*[1.03,1,.97][c];}const b=Buffer.alloc(w*h*4);for(let i=0;i<w*h;i++){const m=Math.max(s[i*3],s[i*3+1],s[i*3+2]);if(m<1e-9)continue;const e=Math.ceil(Math.log2(m)),k=256/2**e;for(let c=0;c<3;c++)b[i*4+c]=Math.min(255,Math.floor(s[i*3+c]*k));b[i*4+3]=e+128;}writeFileSync(`${to}/sky/light.hdr`,Buffer.concat([Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`),b]));}
{const b=Buffer.alloc(W*H*3);for(let i=0;i<W*H*3;i++){const x=px[i]*1.05,t=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);b[i]=Math.round(255*Math.min(1,Math.max(0,t))**(1/2.2));}writeFileSync(`${tmp}/sky.ppm`,Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`),b]));execFileSync('cwebp',['-quiet','-q','86',`${tmp}/sky.ppm`,'-o',`${to}/sky/sky.webp`]);}
writeFileSync(`${to}/CREDITS.txt`,'Trees, plants and rocks: Stylized Nature MegaKit by Quaternius (quaternius.com), CC0 1.0.\nSky: qwantani_puresky from Poly Haven (polyhaven.com), CC0 1.0.\n');
for(const d of ['nature','sky']){const f=readdirSync(`${to}/${d}`);console.log(d,f.length,'files',(f.reduce((n,x)=>n+statSync(`${to}/${d}/${x}`).size,0)/1e6).toFixed(2),'MB');}
if(!existsSync(`${to}/nature/Leaves.webp`))throw Error('A texture is missing');
