import type * as T from 'three';

/** Who the child is and what they ride on two wheels: kept apart from the people in the street, so that the pelican and the lessons screen need nothing more. */
/** Half the width at the rim of a hat, how far the rim is below the top and in front of it, its lean; the eyes; the size of a lens, the arms, and how far the lenses look sideways. */
export interface Face {wide:number;rim:number;fore:number;lean:number;eyes:[number,number,number];lens:number;arm:number;turn:number}
/** One person who is the child: they can sit, stand, walk and run. */
export interface Figure {group:T.Group;act:(phase:number|null,wave?:number)=>void;top:[number,number,number];/** What is worn on the head, and on the back, goes along with it. */hat?:T.Group;pack?:T.Group;/** Where a rucksack or a cape sits: height, how far back, size and lean. Without it, on the shoulders below the head. */back?:[number,number,number,number];/** Where hats and glasses sit, measured from the top of the head, in metres. */face?:Face;/** The same person on two wheels. */on?:(kind:Two)=>Rider|null}
export const TWO=['bicycle','roadbike','scooter','motorbike','superbike'] as const;
export type Two=typeof TWO[number];
export const isTwo=(id:string):id is Two=>(TWO as readonly string[]).includes(id);/** Those with pedals: middle of the crank above the road and behind the middle, and how long it is. */
export const CRANKS:Partial<Record<Two,[y:number,z:number,arm:number]>>={bicycle:[.365,-.068,.185],roadbike:[.33,-.103,.17]};
/** `fit` is how large the bike has to be for these legs. */
export interface Rider extends Figure {fit:number;pose:(pedal:number,stop:number)=>void}
