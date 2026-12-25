import type {PaperPattern} from './paperCatalog';
import type {Strand} from '../school/curriculum';

/** Question types written for Foundation: id | skills | name. The questions themselves are in ./library/foundation.ts, which is only loaded when a child answers. */
const P6=`
share-pizzas|FRAC.01|Share the pizzas
division-match|FRAC.01|Match the division
division-as-fraction|FRAC.02|Write a division as a fraction
ribbon-mixed|FRAC.02|Cut it into equal pieces
fraction-to-decimal|FRAC.03|Fraction to decimal
mixed-to-decimal|FRAC.03|Measure with a decimal
fraction-or-decimal|FRAC.03|Fraction or decimal: which is greater?
share-a-fraction|FRAC.04|Share what is left
fraction-divided-by-whole|FRAC.04|Divide a fraction
juice-into-glasses|FRAC.04|Pour it equally
cut-unit-pieces|FRAC.05|How many small pieces?
cups-of-flour|FRAC.05|How many can be made?
fraction-divided-by-fraction|FRAC.05|Divide by a fraction
buy-several|DEC.01|Buy several
share-the-bill|DEC.01|Share the bill
packets-mass|DEC.01|Mass of the packets
divide-to-decimal|DEC.02|Keep dividing
equal-bags|DEC.02|Fill equal bags
divide-and-round|DEC.03|Divide, then round
nearest-cent|DEC.03|To the nearest cent
round-a-product|DEC.03|Multiply, then round
out-of-a-hundred|PCT.01|Out of a hundred
part-to-percent|PCT.01|Part to percentage
the-other-percent|PCT.01|The other part
three-parts|PCT.01|Three parts make 100%
percent-of-people|PCT.02|Percentage of a group
percent-the-rest|PCT.02|How many are left?
test-score|PCT.02|Marks from a percentage
discount-amount|PCT.03|How much is taken off?
sale-price|PCT.03|The sale price
gst-amount|PCT.03|Find the GST
price-with-gst|PCT.03|Price with GST
interest-one-year|PCT.03|Interest for a year
money-after-interest|PCT.03|Savings after a year
which-height|AREA.01|Find the height
triangle-sail|AREA.02|Area of a triangle
house-shape|AREA.03|The house shape
triangle-cut-out|AREA.03,AREA.02|Half of the rectangle
water-in-tank|VOL.02|Water in the tank
fill-the-tank|VOL.02|Fill the tank
half-full-tank|VOL.02|Half full, quarter full
litres-to-cubes|VOL.03|Litres to cubic centimetres
cubes-to-litres|VOL.03|Cubic centimetres to litres
litres-and-ml|VOL.03|Litres and millilitres
cups-from-jug|VOL.03|Cups from a jug
angle-outside-triangle|SHAPE.03,SHAPE.02|The angle outside
corner-and-triangle|SHAPE.03,SHAPE.01|A line across a rectangle
pie-half-quarter|GRAPH.01|Half and quarter of a pie chart
pie-percent|GRAPH.01,PCT.02|Percentages in a pie chart
pie-missing-percent|GRAPH.01,PCT.01|The missing slice
pie-compare|GRAPH.01,PCT.02|Compare two slices
find-average|AVG.01|Find the average
total-from-average|AVG.01|Total from the average
how-many-from-average|AVG.01|How many days?
missing-from-average|AVG.01|The missing number
`,P5=`
add-mixed|FRAC.06|Add mixed numbers
subtract-mixed|FRAC.06|What is left?
fraction-times-whole|FRAC.07|Several lots of a fraction
part-of-a-group|FRAC.07,FRAC.01|Part of a group
improper-times-whole|FRAC.07|Multiply the top
fraction-of-fraction|FRAC.08|A fraction times a fraction
part-of-what-is-left|FRAC.08|Part of what is left
proper-times-improper|FRAC.08|Multiply the tops and bottoms
missing-top|FRAC.09|The missing top number
missing-bottom|FRAC.09|The missing bottom number
decimal-to-fraction|DEC.08|Decimal to fraction
decimal-to-mixed|DEC.08|Decimal to mixed number
hundredths-from-fraction|DEC.03|Fraction to decimal
price-of-one|RATE.01|The price of one
how-many-each-minute|RATE.01|How many each minute?
rate-total|RATE.02|So many per hour
to-24-hour|TIME.03|Write it in 24-hour time
from-24-hour|TIME.03|Read a 24-hour clock
hours-and-minutes|TIME.01|Hours and minutes
mental-add|AS.02|Add in your head
mental-subtract|AS.02|Take away in your head
table-fact|MD.04|Times table facts
count-cubes|VOL.01|Count the cubes
layers-of-cubes|VOL.01|Layers of cubes
cubes-to-add|VOL.01|How many more cubes?
iso-edges|VOL.02|How tall is the cuboid?
iso-cube|VOL.02|Take cubes away
straight-line-three|ANGLE.03|Three angles on a line
round-a-point|ANGLE.03|Angles round a point
crossing-lines|ANGLE.03|When lines cross
split-right-angle|ANGLE.04|Split a right angle
equal-angles-on-line|ANGLE.04,ANGLE.03|Two equal angles
table-gap|GRAPH.04,GRAPH.01|The gap in the table
table-from-facts|GRAPH.04|Fill in the table
`;
export interface FoundationRow {id:string;level:number;title:string;objective:string;skillIds:string[]}
const read=(level:number,text:string):FoundationRow[]=>text.trim().split('\n').map(line=>{const [name,skills,title]=line.split('|');return {id:`f${level}-${name}`,level,title,objective:title,skillIds:skills.split(',').map(s=>`P${level}.F.${s}`)};});
export const FOUNDATION_ROWS=[...read(5,P5),...read(6,P6)];
const strand=(skill:string):Strand=>/\.(AREA|VOL|ANGLE|SHAPE|LINES|TIME)\./.test(skill)?'Measurement & Geometry':/\.(GRAPH|AVG)\./.test(skill)?'Statistics':'Number & Algebra';
/** The catalogue name of each type starts with `own-`. */
export const ownPatterns=(level:number):PaperPattern[]=>FOUNDATION_ROWS.filter(r=>r.level===level).map(r=>({parameter:`own-${r.id}`,level,title:r.title,objective:r.objective,strand:strand(r.skillIds[0]),skillIds:r.skillIds,icon:'✦',canonicalPatternId:r.id}));
