import type {ReactNode} from 'react';
import {ACTIVITIES} from '../primary/catalog';
import {lessonsForLevel} from '../teach/index';
import type {Track} from '../school/curriculum';
import {PAPERS_PATH,PUBLIC_BASE,gradePath,papersPath,syllabusPath} from '../seo/paths';
import {TOPIC_LINKS} from '../seo/topics';
import {CircleToy} from './CircleToy';
import './home.css';

/** The page a new visitor can scroll: every screen is another place on the drive, with the pelican in the red car. */
export const photo=(id:string,kind:''|'-tall'|'-left'='')=>`${import.meta.env.BASE_URL}worlds/big/${id}${kind}.webp`;
export function Photo({id,left=false,eager=false,hero=false}:{id:string;left?:boolean;eager?:boolean;/** On a phone, the car stands higher in the first picture. */hero?:boolean}){
 return <picture className="photo"><source media="(max-width:820px)" srcSet={hero?photo('hello','-tall'):photo(id,'-tall')}/><img src={photo(id,left?'-left':'')} alt={ALT[id]??''} loading={eager?'eager':'lazy'} fetchPriority={hero?'high':undefined} decoding="async" width="1800" height="1125"/></picture>;
}
/** What each photo shows. */
const ALT:Record<string,string>={singapore:'A pelican driving a red sports car by Marina Bay in Singapore',dino:'A pelican driving a red sports car past a smoking volcano',alps:'A pelican driving a red sports car by a lake under snowy mountains',paris:'A pelican driving a red sports car near the Eiffel Tower',london:'A pelican driving a red sports car near Big Ben',newyork:'A pelican driving a red sports car beside a tall bridge in New York',dubai:'A pelican driving a red sports car past the towers of Dubai'};
const YEARS:[level:number,line:string][]=[[1,'Count to 100, add, take away'],[2,'Times tables, money, halves'],[3,'Bigger sums, area, fractions'],[4,'Decimals, angles, factors'],[5,'Percentages, rate, volume'],[6,'Ratio, algebra, circles']];
const count=(l:number,t:Track='standard')=>lessonsForLevel(l,t).length;
const TOTAL=[1,2,3,4,5,6].reduce((n,l)=>n+count(l),0)+count(5,'foundation')+count(6,'foundation');
function Place({id,left,children,name}:{id:string;left?:boolean;name:string;children:ReactNode}){
 return <section className={`place ${left?'is-left':''}`} aria-labelledby={`place-${name}`}><Photo id={id} left={left}/><div className="bubble">{children}</div></section>;
}
/** Six big buttons, one for each year. Without JavaScript they are links to the reading pages. */
export function Years({pick,lines=false}:{pick?:(level:number)=>void;lines?:boolean}){
 return <ul className={`years ${lines?'has-lines':''}`}>{YEARS.map(([n,line])=>{const inside=<><b>P{n}</b>{lines&&<span>{line}<small>Primary {n} maths, {count(n)} lessons</small></span>}</>;return <li key={n} data-level={n}>{pick?<button type="button" aria-label={`Primary ${n}`} onClick={()=>pick(n)}>{inside}</button>:<a href={gradePath(n)} aria-label={`Primary ${n} maths`}>{inside}</a>}</li>;})}</ul>;
}
export function Story({pick,film}:{pick?:(level:number)=>void;/** The moving film, in the app only. */film?:ReactNode}){
 return <div className="story" id="how-it-works">
  <Place id="paris" name="toy"><h2 id="place-toy">Slide it. Now you see why.</h2><p>Every lesson is something you move with your own hands.</p><CircleToy/></Place>
  <Place id="dino" left name="film"><h2 id="place-film">Want to see it first?</h2><p>Every lesson has a short film. It stops and asks what you think.</p>{film}</Place>
  <Place id="alps" name="years"><h2 id="place-years">Your whole year is one road</h2><p>{TOTAL} free Singapore primary maths lessons, from Primary 1 to Primary 6. Start anywhere.</p><Years pick={pick} lines/><p className="small"><a href={gradePath(5,'foundation')}>Primary 5 Foundation maths</a>, {count(5,'foundation')} lessons. <a href={gradePath(6,'foundation')}>Primary 6 Foundation maths</a>, {count(6,'foundation')} lessons.</p></Place>
  <Place id="london" name="papers"><h2 id="place-papers">Ready for the big test?</h2><p>{(Math.floor(ACTIVITIES.length/100)*100).toLocaleString('en-SG')} kinds of maths practice question, all the way up to PSLE. The numbers change every time.</p>
   <ul className="ways"><li><a href={`${PUBLIC_BASE}#/daily`}><b>Six a day</b><span>A short set for every school day</span></a></li><li><a href={`${PUBLIC_BASE}#/skills`}><b>One skill</b><span>Fix the one thing that is hard</span></a></li><li><a href={`${PUBLIC_BASE}#/papers`}><b>Practice papers</b><span>Do them here, or print them</span></a></li></ul>
   <p className="links">{YEARS.map(([n])=><a key={n} href={papersPath(n)}>P{n} maths practice papers</a>)}</p></Place>
  <Place id="newyork" name="grown"><h2 id="place-grown">For grown-ups</h2><p>Singapore Primary Maths is a free site of maths lessons, short films, worked examples and practice papers for Primary 1 to 6 (P1 to P6).</p>
   <ul className="ticks"><li><b>Free.</b> No adverts and no sign-up.</li><li><b>Follows the Singapore syllabus,</b> Standard and Foundation. We are independent, not part of MOE.</li><li><b>Shows the working</b> for every question, not only the answer.</li></ul><p className="small">Made with the help of AI. Mistakes can slip in, so check anything that looks wrong.</p>
   <p className="links"><a href={`${PUBLIC_BASE}#/parents`}>See my child’s week</a><a href={`${PUBLIC_BASE}lessons/`}>All primary maths lesson guides</a><a href={`${PUBLIC_BASE}#/school-start`}>For schools</a><a href={`${PUBLIC_BASE}#/account`}>Sign in</a><a href={`${PUBLIC_BASE}#/about`}>About and privacy</a></p>
   <details><summary>Maths practice for each year</summary><p className="links">{YEARS.map(([n])=><a key={n} href={gradePath(n)}>P{n} maths practice</a>)}<a href={PAPERS_PATH}>All maths practice papers</a>{YEARS.map(([n])=><a key={n} href={syllabusPath(n)}>P{n} maths syllabus</a>)}</p></details>
   <details><summary>Primary maths by topic</summary><p className="links">{TOPIC_LINKS.map(([name,path])=><a key={path} href={path}>{name}</a>)}</p></details></Place>
  <Place id="dubai" name="go"><h2 id="place-go">Hop in!</h2><p>Which year are you in?</p><Years pick={pick}/></Place>
 </div>;
}
