/** Slim solid things that stand still: tree trunks, lamps, benches, signs, pillars. Nobody can pass through them. */
export type Post=[x:number,z:number,r:number];
const CELL=16,lots=new Map<string,Post[]>(),grid=new Map<number,Post[]>(),key=(x:number,z:number)=>Math.floor((x+4000)/CELL)*2000+Math.floor((z+4000)/CELL);
const put=(p:Post)=>{const k=key(p[0],p[1]),l=grid.get(k);if(l)l.push(p);else grid.set(k,[p]);};
export function dropPosts(lot:string){for(const p of lots.get(lot)??[]){const k=key(p[0],p[1]),l=grid.get(k);if(!l)continue;const i=l.indexOf(p);if(i>=0)l.splice(i,1);if(!l.length)grid.delete(k);}lots.delete(lot);}
export function setPosts(lot:string,l:Post[]){dropPosts(lot);lots.set(lot,l);for(const p of l)put(p);}
/** All posts within `far` metres, in both directions. */
export function postsNear(x:number,z:number,far:number):Post[]{const out:Post[]=[],n=Math.ceil(far/CELL),a=Math.floor((x+4000)/CELL),b=Math.floor((z+4000)/CELL);for(let i=a-n;i<=a+n;i++)for(let j=b-n;j<=b+n;j++){const l=grid.get(i*2000+j);if(l)for(const p of l)if(Math.abs(p[0]-x)<far&&Math.abs(p[1]-z)<far)out.push(p);}return out;}
/** How thick each kind of thing is, as a circle on the ground, in metres. What is not here can be ridden over or stands in the grass. */
export const THICKNESS:Record<string,number>={lamp:.17,lampModern:.2,bench:.7,bin:.3,busstop:1.5,pot:.4,hydrant:.25,umbrella:.3,postbox:.35,slide:1.1,swing:1.2,seesaw:.8,bikes:.8,scooters:.8,hotdog:1.1,newsstand:1.3,kiosk:1.3,phonebox:.55,cafe:.9,fountain:1.6,easel:.4,snowman:.55,rock:.9,surfboard:.3,deckchair:.7,parasol:.3,hay:.9,scarecrow:.3,wheelbarrow:.6,crates:.7,barrel:.45,cone:.25,igloo:1.8,picnic:1,picnictable:1,totem:.5,campfire:.6,forklift:1.2,anchor:.7,bollard:.25,tent:1.4,rugs:1.6,beehive:.4,sunflowers:.2,pumpkin:.35,mushroom:.4,boat:1.1,egg:.7,icecream:1.1,cactus:.4,tikitorch:.12,lavarock:1,geyser:2.2,bananaplant:.3,hammock:1,cocopalm:.28,billboard:.5,trafficlight:.15,signs:.15,laundry:.3,statue:.6};
export const TRUNK:Partial<Record<string,number>>={round:.3,tall:.28,palm:.24,pine:.32,twist:.55};
