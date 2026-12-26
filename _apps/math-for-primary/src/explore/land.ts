import type {Region} from './plan';

/** The colour of the ground in every region: the usual one, and one that is mixed in here and there. */
export const SOIL:Record<Region,[string,string]>={bay:['#8cbb58','#7dae4e'],homes:['#93c05c','#84b352'],newyork:['#a9b6a0','#8fb06a'],london:['#7fae55','#74a34c'],paris:['#94bb62','#c9c39c'],dubai:['#e2bf83','#d9b272'],alps:['#eef4f9','#dfe9f2'],dino:['#8fae4e','#a89a5a'],beach:['#efd9a0','#e8ce90'],jungle:['#5f9a44','#4f893a'],farm:['#a6c760','#c4c565'],harbour:['#a8b0ab','#97a19c'],country:['#86ba4c','#79ab42'],volcano:['#5a5350','#463f3d'],bali:['#79b04a','#66a03e'],nusa:['#9fb765','#c9c48d'],hawaii:['#7dbb52','#8cc05c']};
