import * as T from 'three';
import {pelican} from '../../explore/pelican';
import {hasReal,loadRealCars,realCar} from '../../explore/realcar';
import {supercar} from '../../explore/supercars';
import type {Ride} from './place';
import {baked} from './sculpt';

/**
 * The car and the driver of the lessons: the same red car and the same pelican as in the open world (explore/realcar.ts,
 * explore/pelican.ts). The car's shape is fetched once; without it the drawn car of the open world stands in.
 */
export const fetchCar=()=>hasReal()?Promise.resolve(true):loadRealCars();
/** The paint a car has when nobody chose one: the red of the open world. */
export const RED='#c4141b';
export function pelicanCar(paint=RED):Ride{
 // The car makes room for an animal first. The pelican takes that seat, so the animal is never sculpted.
 const stand=!baked.has('ottertrue');if(stand)baked.set('ottertrue',new T.BufferGeometry());
 const r=hasReal()?realCar('rosso','otter',paint):supercar('rosso','otter',paint),seat=r.heads[0];if(stand)baked.delete('ottertrue');if(!seat)return r;
 // Sat as in explore/vehicles.ts, on a cushion: the camera of the lessons looks from further away, so the head and neck stand clear of the screen.
 const me=pelican(true),k=.92/seat.scale.x;for(const c of [...seat.children])seat.remove(c);
 me.group.scale.setScalar(k);me.group.position.set(0,Math.max(-.3*k,1.72-me.top[1]*k)+.26/seat.scale.y,-.16*k);seat.add(me.group);
 return {...r,heads:[],act:()=>me.act(null)};
}
/** A pelican standing on the quay where a lesson was finished. It looks about; it never hops. */
export function standing(){const f=pelican(false);f.act(null);f.group.traverse(o=>{if((o as T.Mesh).isMesh)o.frustumCulled=true;});return f;}
