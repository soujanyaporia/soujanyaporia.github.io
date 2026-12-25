import {jobKind,SLOTS,type Slot} from './jobs';
import {rnd,spots,type Region,type Spot} from './plan';
import {dayNumber} from './story';

/** What is new today: one place whose mission pays extra, one rare animal to find, and on Saturday and Sunday a big event. */
const RARE:[id:string,kind:string,place:string][]=[['highland','cow','cows'],['flamingo','flamingo','sands'],['macaw','parrot','treehouse'],['tortoise','turtle','oasis'],['horse','horse','barn'],['otter','otter','merlion'],['swan','duck','palace'],['camel','camel','souk'],['penguin','penguin','igloo'],['macaque','monkey','temple'],['collie','dog','sheep'],['siamese','cat','artist'],['rooster','hen','mill'],['goat','goat','church'],['crab','crabby','castle'],['squirrel','squirrel','bigben']];
/** What fills the sky or the street during an event. */
export type Show='lanterns'|'fireworks'|'kites'|'balloons'|'parade'|'elephants'|'race';
export interface Weekend {id:string;name:string;icon:string;place:string;says:string;/** What the badge says. */badge:string;show:Show;/** The time of day that suits it. */time?:'day'|'sunset'|'night'}
/** Twelve weekends, one after the other from Saturday 26 December 2026. After the twelfth the round begins again. */
export const FIRST_SATURDAY='2026-12-26';
export const WEEKENDS:Weekend[]=[
 {id:'lights',name:'Festival of Lights',icon:'✨',place:'merlion',says:'A thousand lanterns shine over Merlion Park. Come and help!',badge:'Light Keeper',show:'lanterns',time:'night'},
 {id:'newyear',name:'New Year Fireworks',icon:'🎆',place:'wheel',says:'Happy 2027! Watch the fireworks at the Singapore Flyer.',badge:'Star Counter',show:'fireworks',time:'night'},
 {id:'bikes',name:'Big Bike Race',icon:'🚴',place:'merlion',says:'Everybody is racing. Ride the Lion Loop, or beat a rider!',badge:'Fast Wheels',show:'race',time:'day'},
 {id:'kites',name:'Kite Day',icon:'🪁',place:'sands',says:'The sky over Palm Beach is full of kites.',badge:'Wind Friend',show:'kites',time:'day'},
 {id:'dinos',name:'Dinosaur Parade',icon:'🦕',place:'school',says:'Dinosaurs are walking through the neighbourhood. Come and help!',badge:'Dino Guide',show:'parade',time:'day'},
 {id:'balloons',name:'Balloon Festival',icon:'🎈',place:'ballooning',says:'Balloons rise over the Countryside, all weekend long.',badge:'Cloud Rider',show:'balloons',time:'sunset'},
 {id:'lunar',name:'Lunar New Year',icon:'🧧',place:'concert',says:'Gong xi fa cai! Drums, fireworks and a year of the goat.',badge:'Lucky Goat',show:'fireworks',time:'night'},
 {id:'friends',name:'Friendship Weekend',icon:'💛',place:'carousel',says:'Bring a friend to the Garden Carousel in Paris.',badge:'Good Friend',show:'balloons',time:'day'},
 {id:'lanternfest',name:'Lantern Festival',icon:'🏮',place:'pagoda',says:'The first full moon of the year! Lanterns rise at the Lantern Gate.',badge:'Moon Watcher',show:'lanterns',time:'night'},
 {id:'elephants',name:'Elephant Walk',icon:'🐘',place:'elephants',says:'The elephants of Bali go for a walk. They would like some help.',badge:'Elephant Friend',show:'elephants',time:'day'},
 {id:'hariraya',name:'Hari Raya Lights',icon:'🌙',place:'library',says:'Little lamps light up the neighbourhood. Everybody is welcome!',badge:'Lamp Lighter',show:'lanterns',time:'night'},
 {id:'pi',name:'Pi Day Party',icon:'🥧',place:'bakery',says:'14 March is 3.14, the day of the circle. There is pie for everybody!',badge:'Pie Expert',show:'kites',time:'day'},
];
export const EXTRA=5,RARE_STARS=3,EVENT_STARS=10;
export interface Special {place:Spot;slot:Slot;rare:{id:string;kind:string;place:string};event:Weekend|null}
const DAY1=dayNumber(FIRST_SATURDAY),weekOf=(n:number)=>Math.floor((n-DAY1)/7);
/** The event of this weekend or the next one, and the ones after it, with the Saturday they start on. */
export function comingUp(day:string,many=4):{event:Weekend;from:string;/** Days until Saturday; zero or less while it is on. */inDays:number}[]{const n=dayNumber(day),since=((n-DAY1)%7+7)%7,start=since<=1?n-since:n+7-since;return Array.from({length:many},(_,i)=>{const d=start+i*7,w=weekOf(d);return {event:WEEKENDS[(w%12+12)%12],from:new Date(d*864e5).toISOString().slice(0,10),inDays:d-n};});}
export function specials(day:string):Special{const n=dayNumber(day),r=rnd(n*7+3),l=spots(),week=new Date(`${day}T00:00:00Z`).getUTCDay(),[id,kind,place]=RARE[n%RARE.length];return {place:l[Math.floor(r()*l.length)],slot:SLOTS[Math.floor(r()*3)],rare:{id,kind,place},event:week===0||week===6?WEEKENDS[(weekOf(n)%12+12)%12]:null};}
/** How often a mission has to have been played so that the next one is of this kind. */
export const goFor=(place:string,slot:Slot,kind:'gates'|'deliver'|'collect'|'chase',from=0)=>{for(let g=from;g<from+4;g++)if(jobKind(place,slot,g)===kind)return g;return from;};
export type {Region};
