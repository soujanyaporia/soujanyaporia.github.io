import type * as T from 'three';
import type {World} from './world';

/** What makes one world different from another. The engine in ./world does the rest. */
export const KIT=['CommonTree_1','CommonTree_3','CommonTree_5','TwistedTree_1','TwistedTree_3','Pine_2','Pine_4','Pine_5','Bush_Common','Bush_Common_Flowers','Fern_1','Plant_1_Big','Flower_3_Group','Flower_4_Group','Grass_Common_Short','Grass_Common_Tall','Mushroom_Common','Rock_Medium_1','Rock_Medium_2','Rock_Medium_3'] as const;
export type KitName=typeof KIT[number];
/** A kit model, `palm` (our own), or a name from `tints`. */
export type Plant=KitName|'palm'|(string&{});
export type RGB=[number,number,number];
export interface Tint {from:KitName;dark:RGB;light:RGB}
export interface Ride {group:T.Group;wheels:T.Object3D[];heads:T.Object3D[];/** Somebody on foot takes a step: how far through it, or null when standing. */act?:(phase:number|null)=>void;/** Two wheels: leans into bends. Pedals and feet go round, one foot comes down when it waits. */bike?:(o:{pedal:number;stop:number;steer:number})=>void;/** Size of the wheels, so that they turn as fast as the road goes by. */r?:number;/** Front wheels, which turn with the steering. */steer?:{o:T.Object3D;base:number}[];/** Where parcels go: height, how far back, and how large. */rack?:[number,number,number];/** Lamps that work, and where the exhaust comes out. */fork?:T.Object3D;lamps?:import('../../explore/finish').Lamps}
export interface Place {
 /** Its file of ready-made sculptures in public/models/clay. */
 clay:string;
 lawn:[base:string,spots:string[]];
 /** Heights of the near, middle and far hills. */
 hills:[number,number,number];
 road:'asphalt'|'cobble'|'dirt';
 /** A stone promenade with a railing, or a natural shore of this colour. */
 shore:'quay'|string;
 stone?:string;lamp?:'globe'|'lantern'|null;lampColour?:string;
 water:number;fog:string;/** Where the haze starts and ends. */haze?:[number,number];
 /** Leaves in other colours: name them here, then plant them by name. */
 tints?:Record<string,Tint>;
 plants:{water?:[Plant,number,number];shade:[Plant[],number];groves:Plant[];groveCount?:number;belt:Plant[];beltCount?:number;beds:[Plant,number,number][];grass?:number};
 /** May something be planted here? t is how far round (0 to 1), o is the distance from the road. */
 free(t:number,o:number,r:()=>number):boolean;
 /** Little round islands to plant: place, side, size. */
 isles?:[number,number,number][];
 /** Where the car stops to say hello: how far round (0 to 1), and which side the camera stands. */
 hello:[t:number,side:number];
 build(w:World):void;ride():Ride;pal(star:boolean):T.Group;
}
