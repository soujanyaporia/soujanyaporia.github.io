/**
 * The plan of the open world: coast, regions, streets, places and hidden finds. Plain numbers only, so the paper map,
 * the 3D world and the car all read the same plan. x goes east, z goes south. A car drives about 26 units a second.
 */
export type P2=[x:number,z:number];
export type Region='bay'|'homes'|'newyork'|'london'|'paris'|'dubai'|'alps'|'dino'|'beach'|'jungle'|'farm'|'harbour'|Isle;
/** The five lands across the sea, reached over long bridges. */
export type Isle='country'|'volcano'|'bali'|'nusa'|'hawaii';
interface Land {name:string;ink:string;at:P2;/** Bigger reaches further. */pull:number;/** How much the streets wander, and how many are left out. */bend:number;skip:number}
export const REGIONS:Record<Region,Land>={
 bay:{name:'Singapore',ink:'#f2e6c9',at:[60,180],pull:0,bend:9,skip:.1},homes:{name:'The Neighbourhood',ink:'#fbe7b8',at:[520,760],pull:0,bend:12,skip:.14},newyork:{name:'New York',ink:'#dfe3ea',at:[300,-520],pull:40,bend:0,skip:.05},
 london:{name:'London',ink:'#e6dcd2',at:[-760,-640],pull:0,bend:30,skip:.24},paris:{name:'Paris',ink:'#f4dfe0',at:[-840,330],pull:0,bend:24,skip:.17},dubai:{name:'Dubai',ink:'#f6dfae',at:[1290,120],pull:0,bend:18,skip:.36},
 alps:{name:'The Alps',ink:'#f4f8fc',at:[1080,-940],pull:0,bend:34,skip:.44},dino:{name:'Dino Island',ink:'#cfe3a4',at:[1660,960],pull:0,bend:34,skip:.4},beach:{name:'Sunny Beach',ink:'#fbeeb8',at:[-320,1150],pull:-60,bend:22,skip:.3},
 jungle:{name:'The Jungle',ink:'#a9d59a',at:[-1690,-260],pull:0,bend:34,skip:.48},farm:{name:'Green Farms',ink:'#dcedb0',at:[-1500,820],pull:0,bend:30,skip:.44},harbour:{name:'The Harbour',ink:'#d3dbe0',at:[760,1230],pull:-80,bend:6,skip:.2},
 country:{name:'The Countryside',ink:'#c9e29a',at:[-1470,2660],pull:0,bend:32,skip:.34},volcano:{name:'Fire Island',ink:'#c9a08f',at:[850,2290],pull:0,bend:30,skip:.22},bali:{name:'Bali',ink:'#b7dca0',at:[-300,2780],pull:0,bend:30,skip:.27},nusa:{name:'Nusa Penida',ink:'#dfe8b2',at:[560,3090],pull:0,bend:30,skip:.24},hawaii:{name:'Hawaii',ink:'#bfe3b0',at:[1690,2760],pull:0,bend:28,skip:.27},
};
const ISLES:Isle[]=['country','volcano','bali','nusa','hawaii'];
const KEYS=(Object.keys(REGIONS) as Region[]).filter(k=>!ISLES.includes(k as Isle));
export const PITCH=96,COLS=45,ROWS=33,HALF_X=(COLS-1)*PITCH/2+110,HALF_Z=(ROWS-1)*PITCH/2+110,/** Where the islands in the south end. The old land keeps its place and its numbers. */SOUTH=3640,TALL=HALF_Z+SOUTH,SEAM=1770;
const wave=(x:number,z:number,k:number)=>Math.sin(x*.0031+k)*Math.cos(z*.0037-k*1.7)+.5*Math.sin(x*.0083-z*.0061+k*3.1);
export function regionAt(x:number,z:number):Region{const a=x+wave(x,z,1)*90,b=z+wave(x,z,4)*90;let best:Region=z>SEAM?'bali':'bay',low=1e9;for(const k of z>SEAM?ISLES:KEYS){const r=REGIONS[k],d=Math.hypot(a-r.at[0],b-r.at[1])-r.pull;if(d<low){low=d;best=k;}}return best;}
const bump=(a:number)=>1+.045*Math.sin(a*3+.6)+.04*Math.sin(a*5+2)+.025*Math.sin(a*9+1)+.015*Math.sin(a*17);
const LAKES:[x:number,z:number,a:number,b:number][]=[[60,120,150,100],[1130,-760,110,64],[-1560,700,120,70],[-1640,-420,86,58],[-900,-300,70,50],[330,-700,74,40]];
/** The rivers, as the lines they follow. */
const river=(x:number)=>-150+Math.sin(x*.0042)*62+Math.sin(x*.0011+1)*70;
/** How far inside the land a point is. Below zero is water. Large values are only roughly right. */
const COAST:Record<Isle,[a:number,b:number,k:number]>={country:[650,520,.4],volcano:[370,345,2.2],bali:[490,500,1.3],nusa:[340,310,3.4],hawaii:[480,520,5.1]};
/** Ponds and lagoons of the islands. */
const POOLS:[x:number,z:number,a:number,b:number][]=[[-1700,2560,84,50],[-1190,2830,60,42],[-150,2560,74,52],[1560,3010,80,54]];
function isles(x:number,z:number){let s=-900;for(const k of ISLES){const [cx,cz]=REGIONS[k].at,[a,b,q]=COAST[k],u=(x-cx)/a,v=(z-cz)/b,t=Math.atan2(v,u),w=1+.075*Math.sin(t*3+q)+.055*Math.sin(t*5+q*2.3)+.034*Math.sin(t*9+q*3.1)+.018*Math.sin(t*19+q);s=Math.max(s,(w-Math.hypot(u,v))*Math.min(a,b));}for(const [lx,lz,p,q] of POOLS)s=Math.min(s,(Math.hypot((x-lx)/p,(z-lz)/q)-1)*Math.min(p,q));return s;}
/** Mountains: a cone with a crater, a green cone, a ring with grass inside, or a cliff with a flat top. No street goes over them. */
export interface Peak {id:string;x:number;z:number;R:number;H:number;kind:'fire'|'green'|'ring'|'cliff'}
export const PEAKS:Peak[]=[{id:'fire',x:835,z:2275,R:178,H:128,kind:'fire'},{id:'agung',x:-430,z:2640,R:150,H:92,kind:'green'},{id:'diamond',x:1840,z:2610,R:142,H:52,kind:'ring'},{id:'koko',x:1560,z:2700,R:88,H:44,kind:'green'},{id:'rex',x:470,z:3262,R:78,H:36,kind:'cliff'},{id:'broken',x:742,z:3180,R:64,H:27,kind:'cliff'},{id:'tor',x:-1640,z:2850,R:104,H:32,kind:'green'}];
export const peakNear=(x:number,z:number,room=0)=>z>SEAM?PEAKS.find(p=>Math.hypot(p.x-x,p.z-z)<p.R+room):undefined;
/** How much a mountain lifts the ground here. */
export function lift(x:number,z:number){const p=peakNear(x,z);if(!p)return 0;const d=Math.hypot(p.x-x,p.z-z)/p.R,a=Math.atan2(z-p.z,x-p.x),rough=1+.06*Math.sin(a*7+p.R)+.045*Math.sin(a*13+d*5)+.03*Math.sin(a*23);if(p.kind==='cliff'){const t=Math.max(0,Math.min(1,(1-d*(2-rough))/.24));return p.H*t*t*(3-2*t)*(1+.05*Math.sin(x*.12)*Math.cos(z*.1));}if(p.kind==='ring'){const t=Math.max(0,1-Math.abs(d-.6)/.4);return p.H*t*t*(3-2*t)*(d<.6?1:1)*rough+(d<.6?p.H*.12:0);}const up=Math.max(0,1-d)**1.32*(d>.16?rough:1);if(p.kind==='fire'&&d<.15){const rim=(1-.15)**1.32;return p.H*(rim-.17*Math.cos(Math.min(1,d/.15)*Math.PI/2));}return p.H*up;}
export function shore(x:number,z:number):number{
 if(z>SEAM)return isles(x,z);
 const a=Math.atan2(z/HALF_Z,x/HALF_X),r=(Math.abs(x/(HALF_X-90))**2.6+Math.abs(z/(HALF_Z-90))**2.6)**.3846;let s=(bump(a)-r)*1500;
 s=Math.min(s,Math.abs(z-river(x))-17-3*Math.sin(x*.013),Math.max(Math.abs(x-(-1180+Math.sin(z*.0045)*70))-14,river(x)-z-10>0?1e3:-1e3));
 // Dino Island has water all round it.
 const d=Math.hypot(x-1700,(z-980)*1.12);if(d<900)s=Math.min(s,Math.abs(d-(560+30*Math.sin(a*14)))-26);
 for(const [lx,lz,p,q] of LAKES)s=Math.min(s,(Math.hypot((x-lx)/p,(z-lz)/q)-1)*Math.min(p,q));
 return s;}
export const onLand=(x:number,z:number,room=0)=>shore(x,z)>room;
export const rnd=(seed:number)=>{let a=seed*2654435761>>>0;return()=>{a=a+0x6d2b79f5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};

export interface Street {a:number;b:number;bridge:boolean;long:number;region:Region}
export interface City {nodes:P2[];streets:Street[];from:number[][];/** How many streets the old land has. Those of the islands come after them. */old:number}
/** Road, pavement, and where the pavement ends. */
export const ROAD=4.4,WALK=8;
const HASH=96,near=new Map<number,number[]>(),hk=(x:number,z:number)=>Math.floor((x+4000)/HASH)*1000+Math.floor((z+4000)/HASH);
let made:City|null=null;
export function city():City{if(made)return made;const r=rnd(31),nodes:P2[]=[],id=new Map<number,number>();
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const x=(i-(COLS-1)/2)*PITCH,z=(j-(ROWS-1)/2)*PITCH,k=REGIONS[regionAt(x,z)].bend,px=x+wave(x*4,z*4,2)*k+(r()-.5)*k*.5,pz=z+wave(x*4,z*4,7)*k+(r()-.5)*k*.5;if(onLand(px,pz,12)){id.set(j*100+i,nodes.length);nodes.push([px,pz]);}}
 const all:(Street&{order:number;keep:boolean})[]=[],join=(p:number|undefined,q:number|undefined,extra=false)=>{if(p===undefined||q===undefined)return;const [x0,z0]=nodes[p],[x1,z1]=nodes[q],long=Math.hypot(x1-x0,z1-z0);let wet=0;for(let k=1;k<20;k++)if(!onLand(x0+(x1-x0)*k/20,z0+(z1-z0)*k/20,1.5))wet++;if(wet>13)return;const region=regionAt((x0+x1)/2,(z0+z1)/2);all.push({a:p,b:q,bridge:wet>0,long,region,order:r()+(wet?4:0)+(extra?9:0),keep:!extra&&r()>=(wet?.72:REGIONS[region].skip)});};
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const k=j*100+i,n=id.get(k);join(n,id.get(k+1));join(n,id.get(k+100));if(n!==undefined&&['paris','london'].includes(regionAt(...nodes[n]))&&r()<.13)join(n,id.get(k+101),true);}
 // First a tree that joins everything, so every place can be reached. Then the rest, more or fewer by region.
 const root=nodes.map((_,i)=>i),find=(i:number):number=>{while(root[i]!==i)i=root[i]=root[root[i]];return i;};for(const s of [...all].sort((p,q)=>p.order-q.order)){const p=find(s.a),q=find(s.b);if(p!==q){root[p]=q;s.keep=true;}else if(s.order>=9)s.keep=true;}
 const size=new Map<number,number>();nodes.forEach((_,i)=>size.set(find(i),(size.get(find(i))??0)+1));const main=[...size].sort((p,q)=>q[1]-p[1])[0][0];
 const streets:Street[]=all.filter(s=>s.keep&&find(s.a)===main).map(({a,b,bridge,long,region})=>({a,b,bridge,long,region})),old=streets.length;overseas(nodes,streets);const from:number[][]=nodes.map(()=>[]);streets.forEach((s,i)=>{from[s.a].push(i);from[s.b].push(i);const [ax,az]=nodes[s.a],[bx,bz]=nodes[s.b],seen=new Set<number>();for(let k=0;k<=6;k++)for(const o of [-1,0,1])for(const e of [-1,0,1])seen.add(hk(ax+(bx-ax)*k/6+o*HASH*.6,az+(bz-az)*k/6+e*HASH*.6));for(const h of seen)near.set(h,[...(near.get(h)??[]),i]);});
 return made={nodes,streets,from,old};}
/** Where the street sign of a crossing stands: on the pavement corner with the most room, never on a road or in the water. */
export function signSpot(n:number):P2|null{const C=city(),[x,z]=C.nodes[n],a=C.from[n].map(i=>{const s=C.streets[i],[u,v]=C.nodes[s.a===n?s.b:s.a];return Math.atan2(u-x,v-z);}).sort((p,q)=>p-q);if(a.length<2)return null;let best:P2|null=null,wide=.7;for(let i=0;i<a.length;i++){const to=i+1<a.length?a[i+1]:a[0]+Math.PI*2,gap=to-a[i],half=Math.min(gap,Math.PI)/2,d=(WALK+.45)/Math.sin(half);if(gap<=wide||d>17)continue;const m=(a[i]+to)/2,p:P2=[x+Math.sin(m)*d,z+Math.cos(m)*d];if(shore(...p)<4||nearestStreet(...p).d<WALK+.2)continue;wide=gap>2.6?wide:gap;best=p;}return best;}
/** The streets that pass close to a point. */
export const streetsNear=(x:number,z:number)=>{city();return near.get(hk(x,z))??[];};
export interface Near {street:number;x:number;z:number;d:number;f:number}
/** The nearest street to a point: which one, where on it, and how far away. */
export function nearestStreet(x:number,z:number):Near{const c=city();let best:Near={street:-1,x,z,d:1e9,f:0};const look=(list:Iterable<number>)=>{for(const i of list){const s=c.streets[i],[ax,az]=c.nodes[s.a],[bx,bz]=c.nodes[s.b],f=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/(s.long*s.long))),px=ax+(bx-ax)*f,pz=az+(bz-az)*f,d=Math.hypot(x-px,z-pz);if(d<best.d)best={street:i,x:px,z:pz,d,f};}};look(streetsNear(x,z));if(best.street<0)look(c.streets.keys());return best;}
/** The streets of the islands and the long bridges, made after the old land so that nothing there moves. */
function overseas(nodes:P2[],streets:Street[]){const r=rnd(913),first=nodes.length,at=new Map<string,number>(),all:(Street&{order:number;keep:boolean})[]=[];
 for(const k of ISLES){const [cx,cz]=REGIONS[k].at,[a,b]=COAST[k],ci=Math.ceil(a*1.2/PITCH),cj=Math.ceil(b*1.2/PITCH),bend=REGIONS[k].bend;for(let j=-cj;j<=cj;j++)for(let i=-ci;i<=ci;i++){const x=cx+i*PITCH,z=cz+j*PITCH,px=x+wave(x*4,z*4,2)*bend+(r()-.5)*bend*.5,pz=z+wave(x*4,z*4,7)*bend+(r()-.5)*bend*.5;if(shore(px,pz)<16||peakNear(px,pz,20))continue;at.set(`${k}${i},${j}`,nodes.length);nodes.push([px,pz]);}
  const join=(p?:number,q?:number)=>{if(p===undefined||q===undefined)return;const [x0,z0]=nodes[p],[x1,z1]=nodes[q],long=Math.hypot(x1-x0,z1-z0);if(long>PITCH*1.9)return;let wet=0;for(let n=1;n<20;n++){const x=x0+(x1-x0)*n/20,z=z0+(z1-z0)*n/20;if(peakNear(x,z,11))return;if(!onLand(x,z,3))wet++;}if(wet>13)return;all.push({a:p,b:q,bridge:wet>0,long,region:k,order:r()+(wet?4:0),keep:r()>=(wet?.72:REGIONS[k].skip)});};
  for(let j=-cj;j<=cj;j++)for(let i=-ci;i<=ci;i++){const n=at.get(`${k}${i},${j}`);join(n,at.get(`${k}${i+1},${j}`));join(n,at.get(`${k}${i},${j+1}`));}}
 const root=nodes.map((_,i)=>i),find=(i:number):number=>{while(root[i]!==i)i=root[i]=root[root[i]];return i;};for(const s of [...all].sort((p,q)=>p.order-q.order)){const p=find(s.a),q=find(s.b);if(p!==q){root[p]=q;s.keep=true;}}
 const size=new Map<number,number>();for(let i=first;i<nodes.length;i++)size.set(find(i),(size.get(find(i))??0)+1);const main=new Set(ISLES.map(k=>{const own=all.filter(s=>s.region===k).map(s=>find(s.a));return own.sort((p,q)=>(size.get(q)??0)-(size.get(p)??0))[0];}));
 for(const {a,b,bridge,long,region,keep} of all)if(keep&&main.has(find(a)))streets.push({a,b,bridge,long,region});
 // Bridges start and end at the crossing nearest to each shore.
 const used=(from:number,to:number)=>{const s=new Set<number>();for(let i=from;i<to;i++){s.add(streets[i].a);s.add(streets[i].b);}return s;},old=streets.findIndex(s=>s.a>=first),lands=[used(0,old),used(old,streets.length)],close=(l:Set<number>,x:number,z:number)=>{let best=-1,low=1e9;for(const i of l){const d=Math.hypot(nodes[i][0]-x,nodes[i][1]-z);if(d<low){low=d;best=i;}}return best;};
 for(const [from,x0,z0,to,x1,z1] of [[0,-1330,1560,1,-1400,2150],[0,-300,1560,1,-280,2290],[0,800,1560,1,850,1950],[1,-850,2700,1,-770,2760],[1,170,2920,1,240,3020],[1,690,2800,1,760,2620],[1,1190,2360,1,1260,2560]] as [0|1,number,number,0|1,number,number][]){let p=close(lands[from],x0,z0);const q=close(lands[to],x1,z1);if(p<0||q<0||p===q)continue;const [ax,az]=nodes[p],[bx,bz]=nodes[q],n=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/92)),bow=Math.hypot(bx-ax,bz-az)*.07;for(let i=1;i<=n;i++){let m=q;if(i<n){const t=i/n,e=Math.sin(t*Math.PI)*bow,l=Math.hypot(bx-ax,bz-az);m=nodes.length;nodes.push([ax+(bx-ax)*t+(bz-az)/l*e,az+(bz-az)*t-(bx-ax)/l*e]);}const [px,pz]=nodes[p],[qx,qz]=nodes[m];let wet=0;for(let k=0;k<=10;k++)if(!onLand(px+(qx-px)*k/10,pz+(qz-pz)*k/10,3))wet++;streets.push({a:p,b:m,bridge:wet>0,long:Math.hypot(qx-px,qz-pz),region:regionAt((px+qx)/2,(pz+qz)/2)});p=m;}}}
/** The shortest way along the streets, as corners to drive through. */
export function route(from:P2,to:P2):P2[]{const c=city(),a=nearestStreet(...from),b=nearestStreet(...to);if(a.street===b.street)return [[a.x,a.z],[b.x,b.z]];
 const N=c.nodes.length,far=new Float64Array(N).fill(1e9),back=new Int32Array(N).fill(-1),shut=new Uint8Array(N),sa=c.streets[a.street],sb=c.streets[b.street],guess=(n:number)=>far[n]+Math.hypot(c.nodes[n][0]-b.x,c.nodes[n][1]-b.z),open=new Set<number>([sa.a,sa.b]);far[sa.a]=a.f*sa.long;far[sa.b]=(1-a.f)*sa.long;
 while(open.size){let n=-1,g=1e18;for(const k of open){const q=guess(k);if(q<g){g=q;n=k;}}open.delete(n);shut[n]=1;if(shut[sb.a]&&shut[sb.b])break;for(const e of c.from[n]){const s=c.streets[e],m=s.a===n?s.b:s.a;if(far[n]+s.long<far[m]-1e-6){far[m]=far[n]+s.long;back[m]=n;open.add(m);}}}
 let n=far[sb.a]+b.f*sb.long<far[sb.b]+(1-b.f)*sb.long?sb.a:sb.b;const way:P2[]=[[b.x,b.z]];for(let k=0;n>=0&&k<400;k++){way.push(c.nodes[n]);n=back[n];}way.push([a.x,a.z]);return way.reverse();}

/** How far it really is, along the streets. */
export const roadLength=(a:P2,b:P2)=>{const w=route(a,b);let d=0;for(let i=1;i<w.length;i++)d+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);return d;};

/** Places: region | id | name | picture | room it needs | what is built there. */
const LIST=`bay|merlion|Merlion Park|🦁|14
bay|hotel|Marina Bay Sands|🏨|32
bay|museum|ArtScience Museum|🪷|17
bay|wheel|Singapore Flyer|🎡|25
bay|trees|Supertree Grove|🌳|32
bay|domes|Cloud Dome|🌿|28
bay|market|Hawker Market|🍜|18
bay|pagoda|Lantern Gate|🏮|15
bay|concert|The Concert Hall|🎵|20
homes|school|Palm Tree School|🏫|24
homes|dragon|Dragon Playground|🐉|14
homes|stadium|The Stadium|🏟️|34
homes|clinic|The Clinic|🏥|15
homes|pool|Swimming Pool|🏊|20
homes|library|The Library|📚|18
homes|bakery|Kaya Toast Shop|🍞|12
homes|fire|Fire Station|🚒|16
homes|bus|Bus Park|🚌|20
newyork|empire|Empire State Building|🏙️|20
newyork|chrysler|Silver Spire|✨|18
newyork|oneworld|Mirror Tower|🪞|18
newyork|liberty|Statue of Liberty|🗽|16
newyork|station|Grand Station|🚉|24
newyork|balloons|Balloon Park|🎈|26
newyork|theatre|Theatre Lights|🎭|16
newyork|pizza|Pizza Corner|🍕|11
newyork|diner|Roundabout Diner|🥞|12
london|bigben|Big Ben|🕰️|16
london|paul|St Paul’s|⛪|26
london|gherkin|The Glass Cone|🥒|16
london|shard|The Shard|🔺|16
london|football|Football Ground|⚽|32
london|palace|The Palace|👑|28
london|tea|Tea House|🫖|12
london|detective|Detective’s House|🔍|11
london|bookshop|Old Bookshop|📖|12
paris|eiffel|Eiffel Tower|🗼|27
paris|arch|Arc de Triomphe|🏛️|22
paris|louvre|The Louvre|🖼️|32
paris|hill|White Church|🕍|22
paris|patisserie|Pâtisserie|🥐|11
paris|artist|Artists’ Square|🎨|16
paris|windmill|Red Windmill|🌀|13
paris|carousel|Garden Carousel|🎠|14
paris|bakers|Bread Oven|🥖|11
dubai|khalifa|Burj Khalifa|🌆|26
dubai|frame|Dubai Frame|🟨|22
dubai|sail|Sail Hotel|⛵|26
dubai|camels|Camel Camp|🐪|24
dubai|ring|Museum of Tomorrow|💫|20
dubai|souk|Spice Market|🧂|18
dubai|oasis|The Oasis|🌴|22
dubai|fort|Old Fort|🏰|20
dubai|racing|Race Track|🏁|32
alps|church|Village Church|⛪|18
alps|cows|Cow Meadow|🐄|26
alps|igloo|Igloo Camp|❄️|18
alps|observatory|The Observatory|🔭|18
alps|ski|Ski Jump|⛷️|24
alps|cheese|Cheese Hut|🧀|12
alps|cable|Cable Car|🚡|16
alps|snowman|Snowman Square|⛄|16
alps|clockmaker|Clock Maker|⏰|12
dino|trex|T. rex Ridge|🦖|22
dino|longneck|Long-neck Lake|🦕|26
dino|volcano|The Volcano|🌋|44
dino|horns|Three-horn Meadow|🦏|22
dino|plates|Plate-back Valley|🍃|22
dino|eggs|Egg Nursery|🥚|14
dino|bones|Bone Dig|🦴|18
dino|gate|Dino Gate|🚪|14
beach|lighthouse|The Lighthouse|💡|13
beach|sands|Palm Beach|🏖️|24
beach|castle|Sand Castle|🏰|18
beach|fair|The Funfair|🎪|22
beach|icecream|Ice Cream Hut|🍦|10
beach|surf|Surf School|🏄|14
beach|shells|Giant Shell|🐚|14
beach|pirate|Pirate Ship|🏴‍☠️|22
jungle|temple|Lost Temple|🗿|22
jungle|treehouse|Tree House|🌲|16
jungle|waterfall|Waterfall|💦|22
jungle|parrots|Parrot Park|🦜|18
jungle|camp|Explorer Camp|⛺|18
jungle|mushrooms|Mushroom Ring|🍄|14
jungle|bridge|Rope Bridge|🪢|14
jungle|frogs|Frog Pond|🐸|16
farm|barn|Red Barn|🐖|20
farm|mill|Old Windmill|🌾|14
farm|orchard|Apple Orchard|🍎|24
farm|sunflowers|Sunflower Field|🌻|26
farm|maze|Hedge Maze|🌽|26
farm|sheep|Sheep Hill|🐑|22
farm|honey|Honey Hives|🐝|12
farm|pumpkins|Pumpkin Patch|🎃|18
harbour|port|Container Port|🚢|32
harbour|airport|The Airport|✈️|36
harbour|rocket|Rocket Base|🚀|22
harbour|fish|Fish Market|🐟|18
harbour|trains|Train Yard|🚂|24
harbour|toys|Toy Factory|🧸|20
harbour|robots|Robot Lab|🤖|18
harbour|submarine|Submarine Dock|🛟|18
country|village|Rose Village|🏡|24
country|henge|Stone Circle|🪨|24
country|keep|Hill Castle|🏰|32
country|oldmill|Flour Mill|🌾|16
country|bridge2|Old Stone Bridge|🌉|16
country|meadow|Picnic Meadow|🧺|18
country|glass|Glass Garden|🌱|16
country|halt|Village Station|🚉|18
country|ballooning|Balloon Field|🎈|24
country|chapel|Little Church|⛪|18
country|haybarn|Hay Barn|🐎|20
volcano|lava|Lava Lookout|🌋|38
volcano|geyser|Big Geyser|💨|18
volcano|crystals|Crystal Cave|💎|18
volcano|springs|Hot Springs|♨️|16
volcano|dome|Star House|🌠|16
volcano|helipad|Rescue Helicopter|🚁|16
volcano|fossils|Fossil Field|🦴|18
volcano|dragon2|Dragon’s Rock|🐲|18
bali|seatemple|Sea Temple|🛕|28
bali|heaven|Heaven’s Gate|☁️|20
bali|terraces|Rice Terraces|🌾|32
bali|thousand|Temple of a Thousand Steps|🗿|32
bali|kampung|Bamboo Village|🎋|24
bali|monkeys|Monkey Forest|🐒|18
bali|elephants|Elephant Garden|🐘|22
bali|villa|Flower Villa|🌺|18
bali|sunset|Sunset Beach|🌅|18
nusa|rexcliff|Dinosaur Cliff|🦖|36
nusa|mantas|Manta Bay|🌊|18
nusa|canoes|Canoe Beach|🛶|16
nusa|light2|White Lighthouse|💡|16
nusa|dragons|Dragon Lizards|🦎|16
nusa|flying|Seaplane Dock|🛩️|16
nusa|coral|Coral Garden|🐠|16
hawaii|resort|Aloha Hotel|🏨|34
hawaii|waves|Big Wave Beach|🏄|20
hawaii|luau|Luau Garden|🔥|18
hawaii|pineapples|Pineapple Fields|🍍|22
hawaii|turtles|Turtle Cove|🐢|16
hawaii|whales|Whale Watch|🐋|20
hawaii|falls|Rainbow Falls|🌈|22
hawaii|ukulele|Ukulele Stage|🎶|14
hawaii|sail2|Sailing Club|⛵|16`;
export interface Spot {id:string;name:string;icon:string;r:number;region:Region;at:P2;/** Where the car stops. */door:P2;/** The way the front looks. */turn:number}
let places:Spot[]|null=null;
/** Every place finds its own plot: beside a street of its region, clear of other streets and spread well apart. */
export function spots():Spot[]{if(places)return places;const c=city(),r=rnd(5),out:Spot[]=[];
 for(const line of LIST.split('\n')){const [region,id,name,icon,room]=line.split('|') as [Region,string,string,string,string],R=Number(room);let best:Spot|null=null,score=-1e9;
  for(let i=0;i<c.streets.length;i++){const s=c.streets[i];if(s.region!==region||s.bridge)continue;const [ax,az]=c.nodes[s.a],[bx,bz]=c.nodes[s.b],dx=(bx-ax)/s.long,dz=(bz-az)/s.long;for(const side of [-1,1]){const f=.5,dx0=ax+(bx-ax)*f,dz0=az+(bz-az)*f,o=R+WALK+1.5,x=dx0+dz*side*o,z=dz0-dx*side*o;if(shore(x,z)<R*.8+5||regionAt(x,z)!==region||peakNear(x,z,R*.9))continue;const gap=nearestStreet(x,z).d-R-ROAD;if(gap<-R*.42)continue;const apart=out.reduce((m,q)=>Math.min(m,Math.hypot(q.at[0]-x,q.at[1]-z)-q.r-R),420);if(apart<12)continue;
    const home=id==='merlion'||id==='hotel'||id==='museum'||id==='wheel'?-Math.hypot(x-60,z-120)*1.1:0,v=apart*.55+Math.min(0,gap)*7+home+r()*46;if(v>score){score=v;best={id,name,icon,r:R,region,at:[x,z],door:[dx0,dz0],turn:Math.atan2(dx0-x,dz0-z)};}}}
  if(best)out.push(best);}
 return places=out;}
export const spotById=(id:string)=>spots().find(s=>s.id===id);
/** Gems lie along the streets in short rows. Chests hide off the road. Lost friends wait in far corners. */
export interface Finds {gems:P2[];chests:P2[];friends:{at:P2;who:string}[]}
let finds:Finds|null=null;
export function hidden():Finds{if(finds)return finds;const c=city(),r=rnd(21),gems:P2[]=[],chests:P2[]=[],friends:Finds['friends']=[],S=spots(),free=(x:number,z:number,k:number)=>S.every(s=>Math.hypot(s.at[0]-x,s.at[1]-z)>s.r+k);
 const gem=(s:Street,r:()=>number)=>{if(r()>.3)return;const [ax,az]=c.nodes[s.a],[bx,bz]=c.nodes[s.b],dx=(bx-ax)/s.long,dz=(bz-az)/s.long,side=(r()<.5?-1:1)*2.1,q0=s.long*(.2+r()*.4);for(let k=0;k<5;k++)gems.push([ax+dx*(q0+k*4.6)+dz*side,az+dz*(q0+k*4.6)-dx*side]);};for(let i=0;i<c.old;i++)gem(c.streets[i],r);
 for(let tries=0;tries<9000&&chests.length<240;tries++){const x=(r()*2-1)*HALF_X,z=(r()*2-1)*HALF_Z;if(shore(x,z)<9)continue;const n=nearestStreet(x,z);if(n.d<15||n.d>62||!free(x,z,6)||chests.some(o=>Math.hypot(o[0]-x,o[1]-z)<105))continue;chests.push([x,z]);}
 const WHO=['cat','corgi','fox','raccoon','fennec','otter','dino'];for(let tries=0;tries<9000&&friends.length<48;tries++){const x=(r()*2-1)*HALF_X,z=(r()*2-1)*HALF_Z;if(shore(x,z)<9)continue;const n=nearestStreet(x,z);if(n.d<11||n.d>40||!free(x,z,5)||friends.some(o=>Math.hypot(o.at[0]-x,o.at[1]-z)<250))continue;friends.push({at:[x,z],who:WHO[friends.length%7]});}
 // The islands hide more, counted after everything on the old land.
 {const r=rnd(47);for(let i=c.old;i<c.streets.length;i++)gem(c.streets[i],r);const had=chests.length,know=friends.length;for(let n=0;n<9000&&chests.length<had+110;n++){const x=(r()*2-1)*HALF_X,z=SEAM+r()*(SOUTH-SEAM);if(shore(x,z)<9||peakNear(x,z,4))continue;const q=nearestStreet(x,z);if(q.d<15||q.d>62||!free(x,z,6)||chests.some(o=>Math.hypot(o[0]-x,o[1]-z)<95))continue;chests.push([x,z]);}
  // One waits at the top of every mountain that can be climbed.
  for(const p of PEAKS)chests.push(p.kind==='fire'?[p.x+p.R*.19,p.z]:p.kind==='ring'?[p.x,p.z]:[p.x+1,p.z+1]);
  for(let n=0;n<9000&&friends.length<know+21;n++){const x=(r()*2-1)*HALF_X,z=SEAM+r()*(SOUTH-SEAM);if(shore(x,z)<9||peakNear(x,z,4))continue;const q=nearestStreet(x,z);if(q.d<11||q.d>40||!free(x,z,5)||friends.some(o=>Math.hypot(o.at[0]-x,o.at[1]-z)<230))continue;friends.push({at:[x,z],who:WHO[friends.length%7]});}}
 return finds={gems,chests,friends};}
/** The map is uncovered in squares as the child drives. */
export const CELL=128,MAP_COLS=Math.ceil(HALF_X*2/CELL),MAP_ROWS=Math.ceil(TALL/CELL);
export const cellAt=(x:number,z:number)=>Math.max(0,Math.min(MAP_ROWS-1,Math.floor((z+HALF_Z)/CELL)))*MAP_COLS+Math.max(0,Math.min(MAP_COLS-1,Math.floor((x+HALF_X)/CELL)));
export const landCells=()=>{let n=0;for(let j=0;j<MAP_ROWS;j++)for(let i=0;i<MAP_COLS;i++)if(onLand(-HALF_X+(i+.5)*CELL,-HALF_Z+(j+.5)*CELL))n++;return n;};
