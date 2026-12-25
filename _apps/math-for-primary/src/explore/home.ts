import {buildingsNear,inside} from './fill';
import {plazas} from './daily';
import {nearestStreet,shore,spotById,spots,type P2} from './plan';

/** The child's own garden: a house that can grow, ten spots for things, and room for monsters and chicks. */
export interface Decor {id:string;name:string;stars:number;icon:string;model:string;k:number;house?:boolean}
export const DECOR:Decor[]=[{id:'cabin',name:'Log cabin',stars:0,icon:'🛖',model:'cabin',k:.8,house:true},{id:'cottage',name:'Rose cottage',stars:60,icon:'🏡',model:'cottage',k:.86,house:true},{id:'villa',name:'Big white house',stars:220,icon:'🏛️',model:'villa',k:.72,house:true},
 {id:'bench',name:'Bench',stars:6,icon:'🪑',model:'bench',k:1.2},{id:'pot',name:'Plant pot',stars:4,icon:'🪴',model:'plantpot',k:1.3},{id:'sunflower',name:'Sunflower',stars:5,icon:'🌻',model:'sunflower',k:1.2},{id:'appletree',name:'Blossom tree',stars:15,icon:'🌸',model:'appletree',k:.8},{id:'pumpkin',name:'Giant pumpkin',stars:8,icon:'🎃',model:'pumpkin',k:2.2},{id:'mushroom',name:'Red mushroom',stars:8,icon:'🍄',model:'mushroom',k:1.4},{id:'picnic',name:'Picnic table',stars:12,icon:'🧺',model:'picnic',k:1.1},{id:'campfire',name:'Campfire',stars:15,icon:'🔥',model:'campfire',k:1.3},{id:'swing',name:'Swing set',stars:25,icon:'🎠',model:'swing',k:1},{id:'slide',name:'Slide',stars:25,icon:'🛝',model:'slide',k:1.1},{id:'tent',name:'Tent',stars:20,icon:'⛺',model:'tent',k:1},{id:'lamp',name:'Old street lamp',stars:14,icon:'🏮',model:'lamp',k:1},{id:'snowman',name:'Snowman',stars:18,icon:'⛄',model:'snowman',k:1.1},{id:'fountain',name:'Stone fountain',stars:45,icon:'⛲',model:'fountain',k:1.3},{id:'totem',name:'Totem pole',stars:40,icon:'🪶',model:'totem',k:1},{id:'gazebo',name:'Garden house',stars:55,icon:'🏕️',model:'gazebo',k:.9},{id:'boat',name:'Rowing boat',stars:30,icon:'🛶',model:'rowboat',k:1.1},{id:'carousel',name:'Carousel',stars:180,icon:'🎡',model:'carousel',k:.42},{id:'rocket',name:'Real rocket',stars:260,icon:'🚀',model:'rocket',k:.24},{id:'ferris',name:'Ferris wheel',stars:320,icon:'🎡',model:'ferris',k:.24}];
export const decorById=(id:string|undefined)=>DECOR.find(d=>d.id===id);
/** Ten spots round the lawn, in front of the house. */
export const SPOTS:P2[]=[[-9,-1],[9,-1],[-9.5,4.5],[9.5,4.5],[-7,9],[7,9],[-3.4,6],[3.4,6],[-11,-7],[11,-7]];
export const slotName=(i:number)=>`s${i}`;
export const ROOM=14;
export interface Plot {at:P2;door:P2;turn:number}
let plot:Plot|null=null;
/** The first free piece of land near the start that lies beside a road. */
export function homePlot():Plot{if(plot)return plot;const s=spotById('school')!,[sx,sz]=s.at;for(let R=70;R<520;R+=9)for(let i=0;i<Math.round(R/4);i++){const a=i/Math.round(R/4)*6.2832,x=sx+Math.sin(a)*R,z=sz+Math.cos(a)*R,n=nearestStreet(x,z);if(n.d<ROOM+9||n.d>ROOM+15||shore(x,z)<ROOM+8)continue;if(spots().some(q=>Math.hypot(q.at[0]-x,q.at[1]-z)<q.r+ROOM+7)||plazas().some(q=>Math.hypot(q.at[0]-x,q.at[1]-z)<ROOM+24))continue;let free=true;for(let u=-ROOM;u<=ROOM&&free;u+=3.5)for(let v=-ROOM;v<=ROOM;v+=3.5)if(buildingsNear(x+u,z+v).some(b=>inside(b,x+u,z+v,1.5))||nearestStreet(x+u,z+v).d<9){free=false;break;}if(!free)continue;const turn=Math.atan2(n.x-x,n.z-z);return plot={at:[x,z],door:[n.x,n.z],turn};}
 return plot={at:[sx+60,sz+60],door:[sx,sz],turn:0};}
