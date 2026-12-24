import type {CSSProperties} from 'react';

/**
 * The mosaic: the look of a tiled Singapore playground, and the way progress is shown.
 * One tile stands for one lesson. Finish the lesson and its tile lights up.
 */
const NUMERALS:Record<number,string[]>={
 1:['..##...','.###...','####...','..##...','..##...','..##...','..##...','######.','######.'],
 2:['.#####.','##...##','.....##','....##.','...##..','..##...','.##....','#######','#######'],
 3:['.#####.','##...##','.....##','..####.','..####.','.....##','.....##','##...##','.#####.'],
 4:['....##.','...###.','..####.','.##.##.','##..##.','#######','#######','....##.','....##.'],
 5:['#######','##.....','##.....','######.','.....##','.....##','.....##','##...##','.#####.'],
 6:['..####.','.##....','##.....','######.','##...##','##...##','##...##','##...##','.#####.'],
};
const cells=(rows:string[])=>rows.flatMap((row,y)=>[...row].flatMap((c,x)=>c==='.'?[]:[{x,y,c}]));
/** Slight, fixed variation between tiles, as in hand-laid work. */
const tone=(x:number,y:number)=>(x*7+y*13+x*y*3)%4;

/** A year’s number built from tiles, filled from the bottom up as lessons are finished. */
export function MosaicNumeral({n,done=0,total=0,className=''}:{n:number;done?:number;total?:number;className?:string}){
 const rows=NUMERALS[n]??NUMERALS[1],tiles=cells(rows),order=[...tiles].sort((a,b)=>b.y-a.y||a.x-b.x),lit=total?Math.min(tiles.length,done?Math.max(1,Math.round(tiles.length*done/total)):0):0;
 const on=new Set(order.slice(0,lit));
 return <svg className={`mosaic-numeral ${className}`} viewBox="0 0 70 90" aria-hidden="true" focusable="false">{tiles.map(t=><rect key={`${t.x}-${t.y}`} className={on.has(t)?`lit tone-${tone(t.x,t.y)}`:`tone-${tone(t.x,t.y)}`} x={t.x*10+.6} y={t.y*10+.6} width="8.8" height="8.8" rx="1.6"/>)}</svg>;
}

const DRAGON=[
 '....y...y......',
 '...yy..yy..y...',
 '..cccccccc.yy..',
 '.cccccccccccy..',
 '.cwwcccwwccc...',
 '.cwkcccwkcccy..',
 'cccccccccccccy.',
 'cdccccdccccc...',
 'cccccccccccc..j',
 '.wcwcwcwccc..jj',
 '..cccccccccccj.',
 '..jcbbbbccccc..',
 '..jcbbbbcccc...',
 '..cc....ccc....',
];
const PAINT:Record<string,[string,string]>={c:['var(--dragon)','var(--dragon-deep)'],d:['var(--ink)','var(--ink)'],y:['var(--sun)','#ffa41b'],w:['#fff','#fff'],k:['var(--ink)','var(--ink)'],j:['var(--dragon-crest)','var(--dragon-crest)'],b:['#ffd9a8','#ffcb8a']};
/** The playground dragon, laid in tiles. */
export function MosaicDragon({className='',happy=false}:{className?:string;happy?:boolean}){
 return <svg className={`mosaic-dragon ${happy?'happy':''} ${className}`} viewBox="0 0 150 140" aria-hidden="true" focusable="false">{cells(DRAGON).map(({x,y,c})=><rect key={`${x}-${y}`} x={x*10+.5} y={y*10+.5} width="9" height="9" rx="1.8" fill={PAINT[c][tone(x,y)===1?1:0]} className={c==='k'||c==='w'?'dragon-eye':undefined}/>)}</svg>;
}
export type TileState='new'|'started'|'learned'|'mastered'|'due';
export const TILE_WORDS:Record<TileState,string>={new:'not started',started:'in progress',learned:'finished',mastered:'finished with three stars',due:'ready to look at again'};
/** One tile per lesson. Each is a link, so the strip is also the way in. */
export function LessonTiles({lessons,label}:{lessons:{id:string;title:string;state:TileState}[];label:string}){
 return <ol className="tile-strip" aria-label={label}>{lessons.map((l,i)=><li key={l.id}><a className={`lesson-tile is-${l.state}`} href={`#/teach/${l.id}`} title={l.title} aria-label={`${l.title}, ${TILE_WORDS[l.state]}`} style={{'--i':i} as CSSProperties}>{l.state==='mastered'?'★':l.state==='learned'?'✓':l.state==='due'?'↻':i+1}</a></li>)}</ol>;
}
