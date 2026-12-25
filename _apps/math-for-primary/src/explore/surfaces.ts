import * as T from 'three';

/** Real photo surfaces from Poly Haven (CC0), loaded once: as pictures to paint building fronts with, and as repeating textures for the ground. */
export const NAMES=['brick','redbrick','stone','plaster','asphalt','paving','cobble','slate','clay','dirt','rubble','wood','grass'] as const;export type Surface=typeof NAMES[number];
const pics=new Map<Surface,HTMLImageElement>(),RELIEF=['grass','paving','asphalt','cobble'] as const,bumps=new Map<string,HTMLImageElement>();
const pic=(file:string)=>new Promise<HTMLImageElement>((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=`${import.meta.env.BASE_URL}models/surfaces/${file}.webp`;});
export const loadSurfaces=()=>Promise.all([...NAMES.map(n=>pic(n).then(i=>void pics.set(n,i))),...RELIEF.map(n=>pic(`${n}-relief`).then(i=>void bumps.set(n,i)))]).then(()=>true,()=>false);
export const hasSurfaces=()=>pics.size===NAMES.length;
export const picture=(n:Surface)=>pics.get(n);
const wrap=(i:HTMLImageElement,colour:boolean)=>{const t=new T.Texture(i);t.wrapS=t.wrapT=T.RepeatWrapping;if(colour)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t;};
export const surface=(n:Surface)=>{const i=pics.get(n);return i?wrap(i,true):null;};
export const relief=(n:typeof RELIEF[number])=>{const i=bumps.get(n);return i?wrap(i,false):null;};
/** Fills part of a painting with a real surface, in any colour. `size` is how wide one picture is drawn. */
export function lay(c:CanvasRenderingContext2D,n:Surface,x:number,y:number,w:number,h:number,size:number,tint?:string,strength=1){const i=pics.get(n);if(!i){if(tint){c.fillStyle=tint;c.fillRect(x,y,w,h);}return;}c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let a=x;a<x+w;a+=size)for(let b=y;b<y+h;b+=size)c.drawImage(i,a,b,size+.5,size+.5);if(tint){c.globalCompositeOperation='multiply';c.globalAlpha=strength;c.fillStyle=tint;c.fillRect(x,y,w,h);}c.restore();}
/** The same picture in grey, for depth. */
export function layGrey(c:CanvasRenderingContext2D,n:Surface,x:number,y:number,w:number,h:number,size:number){const i=pics.get(n);if(!i)return;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.filter='grayscale(1) contrast(1.3)';for(let a=x;a<x+w;a+=size)for(let b=y;b<y+h;b+=size)c.drawImage(i,a,b,size+.5,size+.5);c.restore();}
