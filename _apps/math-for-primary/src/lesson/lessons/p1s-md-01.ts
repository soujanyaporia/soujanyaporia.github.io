import {box,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {zone} from './shared-early';

/** The idea: equal groups have the same number each, so we count one group again and again. What children get wrong: counting the groups as things, or calling unequal groups equal. */
/** Plates with apples: counts for each plate. */
const plates=(n:number[],o:{total?:boolean;name?:Pic}={}):Picture=>{const w=150/n.length,xs=n.map((_,i)=>5+w*(i+.5));let t=0;return n.flatMap((c,i)=>{t+=c;return [box(`p${i}`,xs[i],46,w-4,38,'pale','',{flat:true,r:12}),...Array.from({length:c},(_,k)=>pic(`p${i}d${k}`,o.name??'apple',xs[i]-5.5+(k%2)*11,36+Math.floor(k/2)*12,10)),...(o.total?[text(`t${i}`,xs[i],76,String(t),10,'blue')]:[])];});};
const lesson:FlowLesson={
 can:'tell if groups are equal and count them group by group',
 beats:[
  {k:'slide',say:'Make every plate have 3 apples.',min:1,max:6,start:1,goal:3,pic:v=>plates([3,v,3]),off:v=>`The middle plate has ${v}. We want 3.`,after:'3, 3, 3. Equal groups!',hint:'Same as the others.'},
  {k:'choose',say:'Are these equal groups?',pic:plates([4,4,2]),options:[{t:'No',ok:true},{t:'Yes',why:'Count each plate. One has fewer.'}],then:plates([4,4,4]),after:'Equal means the same number in each.',hint:'Count each plate.'},
  {k:'tap',say:'Tap the picture with equal groups.',pic:[box('a',28,45,44,62,'sky','',{flat:true}),box('b',80,45,44,62,'sky','',{flat:true}),box('c',132,45,44,62,'sky','',{flat:true}),...[[3,1,2],[2,2,2],[4,2,1]].flatMap((g,i)=>g.flatMap((c,j)=>Array.from({length:c},(_,k)=>pic(`d${i}_${j}_${k}`,'apple',28+i*52-13+j*13,22+k*11,9))))],hit:['a','b','c'],ok:['b'],wrong:'Check each pile. Are they the same?',after:'2, 2 and 2 are equal.',hint:'Each pile the same.'},
  {k:'slide',say:'Slide to add plates of 2. Make 10 apples.',min:1,max:6,start:1,goal:5,pic:v=>plates(Array(v).fill(2),{total:true}),off:v=>`That is ${2*v} apples. We want 10.`,after:'2, 4, 6, 8, 10. Count in twos.',hint:'Five plates.'},
  {k:'choose',story:'Mei sees 3 plates with 4 apples each. She says, “3 apples.”',say:'How many apples really?',pic:plates([4,4,4]),options:[{t:'12',ok:true},{t:'3',why:'That counts the plates. Count the apples on them.'},{t:'7',why:'3 + 4 mixes plates and apples.'}],then:plates([4,4,4],{total:true}),after:'4, 8, 12.',hint:'Count 4 for each plate.'},
  {k:'type',say:'5 groups of 2. How many?',pic:plates([2,2,2,2,2]),answer:'10',wrong:{'7':'That is 5 + 2. Each plate has 2.','5':'That is the number of plates.'},then:plates([2,2,2,2,2],{total:true}),after:'2, 4, 6, 8, 10.',hint:'Count in twos.'},
  {k:'drag',say:'Put apples on the plates, 3 each.',pic:[zone('a',44,62,62,42),zone('b',116,62,62,42),...Array.from({length:6},(_,i)=>pic(`e${i}`,'apple',18+i*25,20,13))],move:['e0','e1','e2','e3','e4','e5'],into:{a:3,b:3},wrong:'Each plate needs 3. Share them fairly.',then:plates([3,3]),after:'2 groups of 3 make 6.',hint:'One for this plate, one for that.'},
  {k:'type',story:'4 bags have 5 sweets each.',say:'How many sweets?',pic:[...[0,1,2,3].flatMap(i=>[pic(`g${i}`,'bag',24+i*37,42,30),text(`n${i}`,24+i*37,46,'5',10,'white')])],answer:'20',wrong:{'9':'That is 4 + 5. Each bag has 5.','4':'That is the number of bags.'},then:[...[0,1,2,3].flatMap(i=>[pic(`g${i}`,'bag',24+i*37,42,30),text(`n${i}`,24+i*37,46,'5',10,'white'),text(`t${i}`,24+i*37,76,String((i+1)*5),11,'blue')])],after:'5, 10, 15, 20.',hint:'Count in fives.'},
  {k:'many',say:'Tap every one that makes equal groups of 4.',cards:['4, 4, 4','4, 3, 4','4, 4','2, 4, 2'],ok:[0,2],wrong:{1:'The middle one has only 3.',3:'Not all the same.'},after:'Every group has 4.',hint:'All numbers must be 4.'},
 ],
 film:{scenes:[
  {say:'Grandma has apples for her three cousins. One plate each.',pic:plates([0,0,0])},
  {say:'First try: four, two, three.',pic:plates([0,0,0]),then:plates([4,2,3])},
  {say:'Is everyone happy?',pic:plates([4,2,3]),ask:{options:['No, not equal','Yes'],ok:0,no:{1:'The middle cousin has only two. That is not fair.'}}},
  {say:'Move one apple. Now three, three, three. Equal groups!',pic:plates([4,2,3]),then:plates([3,3,3])},
  {say:'Count one group, then again. Three, six, nine!',pic:plates([3,3,3]),then:plates([3,3,3],{total:true})},
  {say:'A fourth cousin arrives, with her own plate of three.',pic:plates([3,3,3]),then:plates([3,3,3,3])},
  {say:'How many apples now?',pic:plates([3,3,3,3]),ask:{options:['12','10'],ok:0,no:{1:'Keep counting in threes after nine.'}}},
  {say:'Twelve! Same in each group, so we count in jumps.',pic:plates([3,3,3,3]),then:plates([3,3,3,3],{total:true})},
 ]},
};
export default lesson;
