import {useEffect,useRef,useState} from 'react';
import {loadFlow} from '../lesson';
import {Stage} from '../stage/Stage';
import type {Film} from '../stage/types';
import {Icon} from '../ui/Icon';

/** A few moments of a real film, moving by themselves and without sound. */
export function FilmPeek({id}:{id:string}){
 const [film,setFilm]=useState<Film|null>(null),[at,setAt]=useState(0),box=useRef<HTMLAnchorElement>(null),[seen,setSeen]=useState(false);
 useEffect(()=>{const el=box.current;if(!el)return;const io=new IntersectionObserver(e=>setSeen(e[0].isIntersecting),{rootMargin:'200px'});io.observe(el);return()=>io.disconnect();},[]);
 useEffect(()=>{if(!seen||film)return;let live=true;loadFlow(id).then(f=>{if(live&&f?.film)setFilm(f.film);}).catch(()=>{/* The link still opens the film. */});return()=>{live=false;};},[seen,film,id]);
 const shots=film?film.scenes.flatMap(s=>s.then?[{pic:s.pic,say:s.say},{pic:s.then,say:s.say}]:[{pic:s.pic,say:s.say}]):[],now=shots[at%Math.max(1,shots.length)];
 useEffect(()=>{if(!seen||shots.length<2||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t=window.setInterval(()=>setAt(n=>(n+1)%shots.length),2600);return()=>clearInterval(t);},[seen,shots.length]);
 return <a className="peek" ref={box} href={`#/watch/${id}`} aria-label="Play this film"><span className="peek-screen">{now&&<Stage pic={now.pic} label="" span={900}/>}<i aria-hidden="true"><Icon name="play" size={38} filled/></i></span><span className="peek-say" aria-hidden="true">{now?.say??' '}</span></a>;
}
