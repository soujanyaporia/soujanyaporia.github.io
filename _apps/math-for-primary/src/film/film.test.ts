import {describe,expect,it} from 'vitest';
import {FLOW_IDS,loadFlow} from '../lesson';
import {sceneAt} from './FilmPlayer';
describe('films',()=>{
 it('have a scene to show before the start, at every step and after the end',async()=>{
  for(const id of FLOW_IDS){const {film}=await loadFlow(id);expect(film,id).toBeTruthy();for(let at=-1;at<=film!.scenes.length;at++)expect(sceneAt(film!,at)?.say,`${id} at ${at}`).toBeTruthy();}
 },60000);
});
