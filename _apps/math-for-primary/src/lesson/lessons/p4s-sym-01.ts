import {dot,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {flip,poly,seg,type Pt} from './shared-solids';

/**
 * Fold it in half. The idea: a line of symmetry is a fold where one half lands exactly on the other.
 * What children get wrong: they think any line that cuts a shape into two equal pieces works, such as a rectangle's diagonal.
 */
/** Two wings cut one at a time: the right one comes out a different shape. */
const odd:Picture=[poly('still',[[80,18],[108,8],[132,20],[122,44],[126,68],[104,78],[80,62]].map(([x,y])=>[160-x,y] as Pt),'sky'),poly('half',[[80,18],[100,14],[136,28],[116,42],[134,62],[96,72],[80,62]],'orange')];
/** `still` stays; `half` folds over the line a to b by v degrees. */
const fold=(still:Pt[],half:Pt[],a:Pt,b:Pt,v:number):Picture=>{const e=(k:number):Pt=>[a[0]-(b[0]-a[0])*k,a[1]-(b[1]-a[1])*k],f=(k:number):Pt=>[b[0]+(b[0]-a[0])*k,b[1]+(b[1]-a[1])*k];return [
 poly('ghost',half,'pale'),poly('still',still,'sky'),poly('half',flip(half,a,b,v),'orange',{o:.82}),seg('fold',e(.06),f(.06),'red',1.2,true)];};
/** A butterfly: the right wing, mirrored for the left one. */
const WING:Pt[]=[[80,18],[108,8],[132,20],[122,44],[126,68],[104,78],[80,62]],MIRROR=WING.map(([x,y])=>[160-x,y] as Pt);
const fly=(v:number):Picture=>fold(MIRROR,WING,[80,10],[80,82],v);
const A:Pt=[40,27],B:Pt=[120,27],Cc:Pt=[120,63],D:Pt=[40,63];
const diag=(v:number):Picture=>fold([B,Cc,D],[A,B,D],D,B,v);
const down=(v:number):Picture=>fold([A,[80,27],[80,63],D],[[80,27],B,Cc,[80,63]],[80,23],[80,67],v);
const rect:Picture=[poly('r',[A,B,Cc,D],'sky')];
const lines:Picture=[seg('l1',[80,19],[80,71],'red',1.2,true),seg('l2',[32,45],[128,45],'red',1.2,true),seg('l3',[34,66],[126,24],'grey',1,true),seg('l4',[34,24],[126,66],'grey',1,true)];
/** All four folds look alike, so the colour gives nothing away. */
const tries:Picture=lines.map(l=>({...l,fill:'grey' as const}));
const tags:Picture=[dot('A',80,13,5.4,'white','A'),dot('B',136,45,5.4,'white','B'),dot('C',132,20,5.4,'white','C'),dot('D',132,70,5.4,'white','D')];
const sq:Picture=[poly('s',[[50,15],[110,15],[110,75],[50,75]],'sky')];
const sqLines:Picture=[...sq,seg('a',[80,9],[80,81],'red',1.2,true),seg('b',[44,45],[116,45],'red',1.2,true),seg('c',[45,10],[115,80],'red',1.2,true),seg('d',[115,10],[45,80],'red',1.2,true)];
const tri:Picture=[poly('t',[[80,12],[115,72.6],[45,72.6]],'yellow')];
const triLines:Picture=[...tri,seg('a',[80,7],[80,80],'red',1.2,true),seg('b',[41,75],[101,40],'red',1.2,true),seg('c',[119,75],[59,40],'red',1.2,true)];
const kite:Picture=[poly('k',[[80,8],[108,32],[80,82],[52,32]],'pink')];
const iso:Picture=[poly('i',[[80,9],[104,78],[56,78]],'lime')];

const lesson:FlowLesson={
 can:'find the lines of symmetry of a shape by folding it in your head',
 beats:[
  {k:'slide',say:'Fold the butterfly. Slide until it is closed.',min:0,max:180,step:15,start:0,goal:180,pic:fly,off:()=>'Keep folding until the wing lies flat.',after:'The orange wing lands exactly on the other. The fold is a line of symmetry.',hint:'Slide all the way.'},
  {k:'slide',say:'Now fold this rectangle from corner to corner.',min:0,max:180,step:15,start:0,goal:180,pic:diag,off:()=>'Fold it right over.',after:'Corners stick out! The halves are equal, but they do not match.',hint:'Slide all the way.'},
  {k:'slide',say:'Try folding it down the middle instead.',min:0,max:180,step:15,start:0,goal:180,pic:down,off:()=>'Fold it right over.',after:'An exact fit. The middle line is a line of symmetry.',hint:'Slide all the way.'},
  {k:'tap',say:'Tap every dot on a line of symmetry.',pic:[...rect,...tries,...tags],hit:['A','B','C','D'],ok:['A','B'],wrong:{C:'You folded along that line. Did the corners match?',D:'That is corner to corner again. The corners stick out.'},then:[...rect,...lines.slice(0,2)],after:'A rectangle has 2 lines of symmetry. The diagonals are not.',hint:'Which folds made an exact fit?'},
  {k:'type',say:'How many lines of symmetry does a square have?',pic:sq,answer:'4',wrong:{'2':'A square’s corners match across too. Try folding corner to corner.','8':'A line through two corners counts once, not twice.'},then:sqLines,after:'4: down, across, and two corner to corner.',hint:'Try the diagonals. All sides are equal here.'},
  {k:'choose',story:'Ravi says, “A line that cuts a shape in two equal halves is always symmetry.”',say:'Is Ravi right?',pic:diag(0),options:[{t:'No, they must match when folded',ok:true},{t:'Yes, equal halves are enough',why:'Think of the rectangle’s corner fold. Equal halves, but did they match?'},{t:'Only for rectangles',why:'The rule is the same for every shape: fold and check.'}],then:diag(180),after:'Same size is not enough. They must fit, fold on fold.',hint:'Fold it and look.'},
  {k:'type',say:'This triangle has 3 equal sides. How many lines of symmetry?',pic:tri,answer:'3',wrong:{'1':'Turn the triangle. Each corner can be the top.','6':'Each line goes from one corner to the middle of a side.'},then:triLines,after:'3, one from each corner.',hint:'One line starts at the top. Are there others?'},
  {k:'choose',say:'How many lines of symmetry has this kite?',pic:kite,options:[{t:'1',ok:true},{t:'2',why:'Fold it across. Does the short top land on the long tail?'},{t:'0',why:'Try folding it down the middle.'}],then:[...kite,seg('a',[80,3],[80,87],'red',1.2,true)],after:'Only the fold down the middle works.',hint:'Try down, then across.'},
  {k:'many',say:'Tap every letter with a line of symmetry.',cards:['A','F','H','N','E'],ok:[0,2,4],wrong:{1:'F folded any way leaves a bar sticking out.',3:'N looks balanced, but no fold makes it match.'},after:'A folds down, E folds across, H does both.',hint:'Try folding each down, then across.'},
  {k:'choose',say:'Two sides are equal. Where is the line of symmetry?',pic:iso,options:[{t:'From the top to the middle of the bottom',ok:true},{t:'Across the middle',why:'The pointed top would not cover the wide bottom.'},{t:'There is none',why:'The left and right sides are the same length. Try folding.'}],then:[...iso,seg('a',[80,3],[80,86],'red',1.2,true)],after:'It folds left onto right. 1 line of symmetry.',hint:'Which fold puts side on side?'},
 ],
 film:{scenes:[
  {say:'Aisha wants to cut out a butterfly with two wings exactly alike.',pic:fly(0)},
  {say:'Cutting two wings one by one never quite matches.',pic:fly(0),then:[...odd,text('q',146,18,'?',20,'orange')]},
  {say:'So she folds the paper. Watch one side come over.',pic:fly(0),then:fly(180)},
  {say:'It fits exactly. That fold is called a line of symmetry.',pic:fly(180),then:fly(0)},
  {say:'Now a rectangle. Fold from corner to corner. Will the halves match?',pic:diag(0),ask:{options:['No','Yes'],ok:0,no:{1:'The two pieces are the same size. But look where the corner will go.'}}},
  {say:'They do not. A corner pokes out, so that is no line of symmetry.',pic:diag(0),then:diag(180)},
  {say:'Fold it down the middle instead. Now it fits.',pic:down(0),then:down(180)},
  {say:'A square is special. How many folds fit a square?',pic:sq,ask:{options:['4','2'],ok:0,no:{1:'Do not forget the corner to corner folds. All sides are equal.'}}},
  {say:'Four. Down, across, and both corner to corner.',pic:sq,then:sqLines},
  {say:'Remember: fold it. If both halves match, it is a line of symmetry.',pic:fly(0),then:fly(180)},
 ]},
};
export default lesson;
