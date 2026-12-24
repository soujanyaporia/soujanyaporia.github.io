/**
 * Moving pictures for lessons and films. A picture is a list of shapes on a board 160 wide and 90 high.
 * Shapes that keep their `id` from one picture to the next glide, grow and change colour by themselves;
 * new ones pop in and missing ones fade away. So a film is written as pictures, not as animation.
 */
export type Paint='blue'|'sky'|'teal'|'green'|'lime'|'yellow'|'orange'|'red'|'pink'|'purple'|'brown'|'grey'|'pale'|'white'|'ink'|'none';
interface Base {id:string;x:number;y:number;/** 0 to 1. */o?:number;/** Degrees. */rot?:number;/** Wait this many milliseconds before moving. */d?:number}
export type Shape=Base&(
 /** A block. x and y are its centre. `flat` has no thickness: use it for areas and strips. */
 |{k:'box';w:number;h:number;fill:Paint;r?:number;t?:string;size?:number;ink?:Paint;flat?:boolean;line?:boolean}
 |{k:'dot';r:number;fill:Paint;t?:string;size?:number;ink?:Paint}
 |{k:'text';t:string;size?:number;fill?:Paint;bold?:boolean;at?:'start'|'middle'|'end'}
 /** A line from x,y to x2,y2. */
 |{k:'line';x2:number;y2:number;w?:number;fill?:Paint;arrow?:boolean;dash?:boolean}
 /** A curved hop above (or, with negative `up`, below) from x,y to x2,y2. */
 |{k:'hop';x2:number;y2:number;up:number;fill?:Paint;arrow?:boolean;w?:number}
 /** A slice of a circle, in degrees clockwise from the top. */
 |{k:'pie';r:number;from:number;to:number;fill:Paint}
 /** The mark for an angle: degrees anticlockwise from pointing right. */
 |{k:'arc';r:number;from:number;to:number;fill?:Paint;w?:number}
 /** Any straight-sided shape; points are measured from x,y. */
 |{k:'poly';pts:[number,number][];fill:Paint;line?:boolean}
 |{k:'frac';n:string;b:string;size?:number;fill?:Paint}
 /** A curly bracket from x to x2, under a bar (or over it, with `over`), with words. */
 |{k:'brace';x2:number;t:string;over?:boolean;size?:number;fill?:Paint}
 |{k:'pic';n:Pic;w:number});
export type Pic='apple'|'orange'|'cookie'|'cake'|'pizza'|'ball'|'star'|'flower'|'fish'|'book'|'pencil'|'bus'|'car'|'shirt'|'jar'|'bottle'|'egg'|'bird'|'leaf'|'gift'|'balloon'|'coin'|'bag'|'tree'|'house'|'boy'|'girl'|'sun'|'cup'|'ticket';
export type Picture=Shape[];
/** A film is six to ten scenes. The voice reads `say`; the picture moves to `pic`, then part-way through to `then`. */
export interface Scene {say:string;pic:Picture;then?:Picture;/** Stop and let the child guess. The next scene shows why. */ask?:{options:string[];ok:number;/** What to say about each wrong guess, by its place. */no:Record<number,string>}}
export interface Film {scenes:Scene[]}
