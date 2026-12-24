/**
 * What each lesson is called, and the one idea it leaves behind, in words a child would use.
 * The syllabus wording stays in `objectives` for teachers, the coverage map and search pages.
 * One line per lesson: id | title | big idea.
 */
const LINES=`
p1-missing-parts|Find the missing part|Two parts make a whole. If you know the whole and one part, you can find the other.
p1-missing-take-away|What was taken away?|What is left and what was taken away make the number you started with.
p1s-wn-01|Count to 100|Ten ones make one ten. Counting in tens is quicker than counting one by one.
p1s-wn-02|Tens and ones|In 47, the 4 means 4 tens and the 7 means 7 ones.
p1s-wn-03|Numbers in words|Every number to 100 can be written in digits or in words.
p1s-wn-04|Which number is bigger?|Look at the tens first. If they match, look at the ones.
p1s-wn-05|What comes next?|A number pattern changes by the same amount each time.
p1s-wn-06|First, second, third|A position tells you where something is, counting from one end.
p1s-as-01|Put groups together|Adding joins groups. Start with the bigger group and count on.
p1s-as-02|Take some away|Taking away leaves a part of what you started with.
p1s-as-03|Number bonds|One number bond gives you two adding facts and two taking-away facts.
p1s-as-04|What = really means|The equals sign means both sides are worth the same.
p1s-as-05|Add and take away to 100|Work with tens and ones. Ten ones can become one ten.
p1-written-addition|Add in columns|Add the ones first. Ten ones move over as one ten.
p1-written-subtraction|Take away in columns|If there are not enough ones, open one ten to get ten more ones.
p1s-as-06|Add three numbers|Add two of them first. Then add the last one.
p1-add-four-small-numbers|Add four small numbers|Join the numbers a pair at a time. Pairs that make ten are handy.
p1s-as-07|Facts to know by heart|Know one fact, and you know its whole family.
p1s-as-08|Add and take away in your head|Adding tens changes the tens. Adding ones changes the ones.
p1s-md-01|Equal groups|Equal groups have the same number in each. Count one group, again and again.
p1s-md-02|Share it fairly|Fair sharing gives everyone the same amount.
p1s-money-01|Count your coins|Count what each coin is worth, not how many coins there are.
p1s-money-02|Count your notes|Start with the biggest note and count on.
p1s-length-01|How long is it?|Start at 0 on the ruler. Read the number at the other end.
p1s-length-02|Draw a line to measure|Start your line at 0 and stop at the length you want.
p1s-time-01|Tell the time|The short hand shows the hour. The long hand shows the minutes, in fives.
p1s-time-02|Hours and minutes|One full turn of the long hand is 60 minutes, which is 1 hour.
p1s-time-03|How long does it take?|Move the clock from the start to the end to see how long it takes.
p1s-shape-01|Meet the shapes|Look at the sides and corners. They tell you the shape’s name.
p1s-shape-02|Build with shapes|Small shapes can join to make a bigger one.
p1s-shape-03|Copy a shape on a grid|Count the squares between corners to copy a shape exactly.
p1s-graph-01|Read a picture graph|One picture stands for one thing. Count the pictures in a row.
p2-equal-groups|From groups to ×|4 groups of 3 can be written as 4 × 3.
p2-sharing-and-grouping|Two ways to divide|You can divide to find how many in each group, or how many groups.
p2s-wn-01|Count to 1000|Ten tens make one hundred. Ten hundreds make one thousand.
p2s-wn-02|Hundreds, tens and ones|A digit’s place tells you how much it is worth.
p2s-wn-03|Big numbers in words|Say the hundreds first, then the tens and ones.
p2s-wn-04|Compare numbers to 1000|Compare hundreds first, then tens, then ones.
p2s-wn-05|Number patterns to 1000|Find the change between neighbours. Use it again.
p2s-wn-06|Odd and even|Even numbers make pairs with none left over. Only the ones digit matters.
p2s-as-01|Add and take away to 1000|Line up the places. Regroup when a place has ten or more.
p2-written-addition|Add three-digit numbers|Work from the ones. Ten of one place make one of the next.
p2-written-subtraction|Take away across a zero|If the tens are 0, open a hundred first. Then open a ten.
p2s-as-02|Quick sums in your head|Change only the place you are adding to or taking from.
p2s-md-01|Tables of 2, 3, 4, 5 and 10|Use a fact you know to work out one you do not.
p2s-md-02|× and ÷ belong together|Dividing undoes multiplying.
p2s-md-03|Meet the ÷ sign|12 ÷ 3 asks how 12 splits into equal groups.
p2s-md-04|Fact families|3, 4 and 12 make four facts: two with × and two with ÷.
p2s-frac-01|Equal parts of a whole|A fraction only makes sense when the parts are equal.
p2s-frac-02|Read and write fractions|The bottom number counts all the parts. The top number counts the ones you want.
p2s-frac-03|Which slice is bigger?|More slices means smaller slices, so 1/8 is smaller than 1/4.
p2s-frac-04|Same-size slices|When the slices match, more slices means a bigger fraction.
p2s-frac-05|Add and take away slices|Count the slices. The size of a slice does not change.
p2s-money-01|Write dollars and cents|Dollars go before the point. Cents take two places after it.
p2s-money-02|Which costs more?|Compare the dollars first, then the cents.
p2s-money-03|Swap dollars and cents|1 dollar is the same as 100 cents.
p2s-money-04|Count dollars and cents|Count the notes first, then the coins. 100 cents make a new dollar.
p2s-measure-01|Measure in metres|Use metres for long things, such as a room.
p2s-measure-02|How heavy is it?|1 kilogram is 1000 grams. Use grams for light things.
p2s-measure-03|How much water?|Litres tell you how much liquid there is, whatever the shape of the container.
p2s-measure-04|Choose the right unit|Pick a unit that fits the size of what you measure.
p2s-time-01|Time to the minute|Each small mark on the clock is 1 minute.
p2s-time-02|Change hours to minutes|Each hour is 60 minutes, not 100.
p2s-shape-01|Shape patterns|Find the part that repeats. Then keep it going.
p2s-shape-02|Solid shapes|Look for flat faces, curved surfaces, edges and corners.
p2s-graph-01|Picture graphs with a key|Check the key. One picture can stand for more than one thing.
p3-equivalent-fractions|Same amount, new name|Cut every part the same way, and the fraction has a new name but the same size.
p3-simplest-form|Make a fraction simple|Divide the top and bottom by the same number until you cannot any more.
p3s-wn-01|Build numbers to 10 000|Ten hundreds make one thousand. Each place is ten times the one beside it.
p3s-wn-02|Read and write to 10 000|A place with nothing in it needs a 0.
p3s-wn-03|Compare and continue to 10 000|Start with the thousands. Move right only when digits match.
p3s-as-01|Add and subtract to 10 000|Work one place at a time and regroup when you need to.
p3s-as-02|Two-digit sums in your head|Go to a friendly number first. Then fix the difference.
p3s-md-01|Tables of 6, 7, 8 and 9|Build hard facts from easy ones, such as 5 × 7 and 1 × 7 more.
p3s-md-02|What is left over?|The remainder is always smaller than the group size.
p3s-md-03|Multiply big numbers|Split the number by place. Multiply each part. Add.
p3s-md-04|Long division, step by step|Share the biggest place first. Carry on with what is left.
p3s-frac-01|Find equal fractions|Multiply the top and bottom by the same number.
p3s-frac-02|Simplify fractions|Fewer, larger parts can show the same amount.
p3s-frac-03|Compare different fractions|Give both the same bottom number. Then compare the tops.
p3s-frac-04|Find the missing number|Whatever happens to the bottom must happen to the top.
p3s-frac-05|Add fractions that do not match|Make the parts the same size before you add or take away.
p3s-money-01|Add and subtract money|Line up the points, so dollars meet dollars and cents meet cents.
p3s-measure-01|Kilometres and millilitres|Use kilometres for long trips and millilitres for small drinks.
p3s-measure-02|Two units together|1 m 35 cm uses two units to give one length.
p3s-measure-03|Change the units|Smaller units need a bigger number to say the same thing.
p3s-time-01|Every second counts|60 seconds make 1 minute.
p3s-time-02|Start, finish, how long|Jump to the next whole hour first. Then count on.
p3s-time-03|The 24-hour clock|After midday, add 12 to the hour.
p3s-area-01|Cover it with squares|Area is how many equal squares cover a shape.
p3s-area-02|All the way round|Perimeter is the distance round the edge.
p3s-area-03|Area of a rectangle|Count one row. Multiply by the number of rows.
p3s-angle-01|Spot a right angle|A right angle is a square corner.
p3s-angle-02|Bigger or smaller than square?|Look at how wide the angle opens, not how long its lines are.
p3s-lines-01|Parallel and perpendicular|Parallel lines never meet. Perpendicular lines meet at a square corner.
p3s-lines-02|Draw parallel and perpendicular lines|Use a set square to keep the corner square or the gap equal.
p3s-graph-01|Read a bar graph|Check what each step is worth. Then read the top of the bar.
p4-decimal-place-value|Smaller than one|Cut 1 into ten parts and you get tenths. Cut again and you get hundredths.
p4-decimal-add-subtract|Add and subtract decimals|Line up the points so the places match.
p4s-wn-01|Numbers to 100 000|Ten 1000s make one 10 000.
p4s-wn-02|Round it|Find the two nearest round numbers. Choose the closer one.
p4s-wn-03|About how much?|A quick estimate tells you if your answer makes sense.
p4s-wn-04|Read and write to 100 000|Read the thousands as a group. Then read the rest.
p4s-wn-05|Patterns to 100 000|Work out which place changes, and by how much.
p4s-fact-01|Find the factors|Factors come in pairs that multiply to make the number.
p4s-fact-02|Factors they share|A common factor divides both numbers exactly.
p4s-fact-03|Multiples they share|A common multiple is in both times tables.
p4s-md-01|Multiply four digits|Multiply each place and add what you carry.
p4s-md-02|Multiply by two digits|Multiply by the ones, then the tens. Add the two rows.
p4s-md-03|Divide four digits|Share the thousands first. Write 0 when a place gets none.
p4s-frac-01|More than one whole|7/4 and 1 3/4 are two names for the same amount.
p4s-frac-02|Swap mixed and improper|Count how many parts are in the wholes. Then add the extra parts.
p4s-frac-03|A fraction of a group|Split the group into equal parts. Take the parts you need.
p4s-frac-04|Add and subtract fractions|Match the bottom numbers first. Then work with the tops.
p4s-dec-01|Tenths, hundredths, thousandths|Each place to the right is ten times smaller.
p4s-dec-02|Which decimal is bigger?|Compare from the left. A longer decimal is not always bigger.
p4s-dec-03|Turn fractions into decimals|Make the bottom number 10 or 100. Then write it as a decimal.
p4s-dec-04|Round a decimal|Look at the next digit. 5 or more rounds up.
p4s-dec-05|Decimals in columns|Fill empty places with 0 and line up the points.
p4s-dec-06|Multiply and divide decimals|Work in hundredths, then turn the answer back into a decimal.
p4s-dec-07|Keep on sharing|If ones are left over, change them into tenths and keep sharing.
p4s-dec-08|Turn decimals into fractions|The last place tells you the bottom number.
p4s-area-01|Find the missing side|Undo the area or the perimeter to get back to a side.
p4s-area-02|L-shapes and steps|Cut the shape into rectangles. Or fill it in and take the extra away.
p4s-angle-01|Name an angle|The middle letter is the corner of the angle.
p4s-angle-02|Measure an angle|Put the centre on the corner. Start from 0 on one line.
p4s-angle-03|Draw an angle|Draw one line, mark the size, then join it up.
p4s-shape-01|What makes a square a square?|A square has all the rules of a rectangle, and equal sides too.
p4s-shape-02|Draw rectangles and squares|Keep every corner square and opposite sides equal.
p4s-sym-01|Fold it in half|A line of symmetry folds a shape onto itself exactly.
p4s-sym-02|Finish the mirror picture|Each point has a partner the same distance from the mirror line.
p4s-solid-01|Solids on paper|A drawing shows some faces. Others are hidden behind.
p4s-solid-02|Draw a solid|Draw the front, then parallel lines going back.
p4s-solid-03|Fold up a net|A net folds so that no two faces overlap.
p4s-graph-01|Read a table|Follow the row across and the column down to where they meet.
p4s-graph-02|Read a line graph|The points show amounts. The line shows how they change.
p4s-graph-03|Read a pie chart|The whole circle is everyone. Each slice is a fraction.
p4s-graph-04|Fill in a table|Use the total to find what is missing.
p4-three-groups-extra-parts|Put the extra to one side|Take the extra away. Then the groups are equal and easy to share.
p4-transfer-changing-difference|Give one, change two|When you give 1 away, the gap changes by 2.
p5-percent-meaning|What percent means|Percent means out of 100.
p5-percent-of-quantity|A percentage of an amount|Find 10% or 1%. Then build up to what you need.
p5s-wn-01|Numbers to 10 million|Read big numbers in groups of three digits.
p5s-wn-02|Times 10, 100 and 1000|Each × 10 moves every digit one place to the left.
p5s-wn-03|Which step comes first?|Brackets first. Then × and ÷. Then + and −.
p5s-frac-01|A fraction is a division|3/4 is what each person gets when 4 people share 3.
p5s-frac-02|Write a division as a fraction|The amount goes on top. The number of shares goes below.
p5s-frac-03|Fractions as decimals|Divide the top by the bottom, or rename it in hundredths.
p5s-frac-04|Add and subtract mixed numbers|Work with wholes and parts. Swap a whole for parts when you need to.
p5s-frac-05|A fraction, many times|3 lots of 2/5 is 6 fifths. The size of the parts stays the same.
p5s-frac-06|A part of a part|Half of a third is a smaller part: one sixth.
p5s-frac-07|Multiply mixed numbers|Multiply the wholes and the parts, then join them.
p5s-dec-01|Slide the digits|× 10 slides digits left. ÷ 10 slides them right. The point stays put.
p5s-dec-02|Measure with decimals|1.5 km is 1500 m. Multiply or divide by 10, 100 or 1000.
p5s-pct-01|Percent on a grid|One square out of 100 is 1%.
p5s-pct-02|Three names for one amount|25%, 1/4 and 0.25 are all the same amount.
p5s-pct-03|Find a percentage|Find 1% or 10% first. Then multiply.
p5s-pct-04|Sales, GST and interest|Work out the percentage of the price. Then add it on or take it off.
p5s-rate-01|How much for each?|A rate tells you the amount for one.
p5s-rate-02|Use a rate|Find the amount for one. Then find any amount.
p5s-area-01|Base and height|The height meets the base at a right angle. It is not the slanted side.
p5s-area-02|Area of a triangle|A triangle is half of the rectangle around it.
p5s-area-03|Shapes made of shapes|Split it into parts you know. Add or take away.
p5s-vol-01|Fill it with cubes|Volume is how many unit cubes fill a solid.
p5s-vol-02|Draw cubes in 3D|On dotted paper, equal edges stay equal in every direction.
p5s-vol-03|Volume of a cuboid|Count one layer. Multiply by the number of layers.
p5s-vol-04|Water in a tank|Use the height of the water, not the height of the tank.
p5s-vol-05|Litres and cubes|1 litre fills exactly 1000 cubes of 1 cm³.
p5s-angle-01|Angles on a line|Angles on a straight line make 180°.
p5s-angle-02|Angles round a point|A full turn is 360°.
p5s-angle-03|Opposite angles|When two lines cross, opposite angles are equal.
p5s-angle-04|Angle puzzles|Find the rule that joins the angles. Then use it.
p5s-shape-01|Inside a triangle|The three angles of any triangle make 180°.
p5s-shape-02|Four-sided families|Parallel sides tell you which angles are equal and which make 180°.
p5s-shape-03|Angle detective|Use one fact to find an angle. It unlocks the next.
p5f-wn-01|Numbers to 10 million|Read big numbers in groups of three digits.
p5f-wn-02|Compare and continue to 100 000|Compare from the greatest place.
p5f-wn-03|Round it|Find the two nearest round numbers. Choose the closer one.
p5f-as-01|Add and subtract to 1000|Line up the places. Regroup when you need to.
p5f-as-02|Quick sums in your head|Change only the place you are adding to or taking from.
p5f-md-01|Multiply and divide by one digit|Split the number into tens and ones.
p5f-md-02|Times 10, 100 and 1000|Each × 10 moves every digit one place to the left.
p5f-md-03|Which step comes first?|Brackets first. Then × and ÷. Then + and −.
p5f-md-04|Tables you can trust|Use a fact you know to find the next one.
p5f-fact-01|Find the factors|Factors come in pairs that multiply to make the number.
p5f-fact-02|Multiples they share|A common multiple is in both times tables.
p5f-frac-01|Parts of a whole or a group|The whole can be one thing or many things. Its parts must be equal.
p5f-frac-02|Same amount, new name|Multiply or divide the top and bottom by the same number.
p5f-frac-03|Compare fractions|Match the bottom numbers. Then compare the tops.
p5f-frac-04|Swap mixed and improper|Count how many parts are in the wholes. Then add the extra parts.
p5f-frac-05|Add and subtract fractions|Make the parts the same size first.
p5f-frac-06|Add and subtract mixed numbers|Work with the wholes and the parts, then join them.
p5f-frac-07|A fraction, many times|3 lots of 2/5 is 6 fifths.
p5f-frac-08|A part of a part|Multiply the tops. Multiply the bottoms.
p5f-frac-09|Find the missing number|Whatever happens to the bottom must happen to the top.
p5f-dec-01|Tenths, hundredths, thousandths|Each place to the right is ten times smaller.
p5f-dec-02|Which decimal is bigger?|Compare from the left, one place at a time.
p5f-dec-03|Turn fractions into decimals|Make the bottom number 10 or 100.
p5f-dec-04|Round a decimal|Look at the next digit. 5 or more rounds up.
p5f-dec-05|Decimals in columns|Line up the points. Fill empty places with 0.
p5f-dec-06|Slide the digits|× 10 slides digits left. ÷ 10 slides them right.
p5f-dec-07|Measure with decimals|Multiply to go to a smaller unit. Divide to go to a larger one.
p5f-dec-08|Turn decimals into fractions|The last place tells you the bottom number.
p5f-rate-01|How much for each?|A rate tells you the amount for one.
p5f-rate-02|Use a rate|Find the amount for one. Then find any amount.
p5f-time-01|Hours and minutes|60 minutes make 1 hour.
p5f-time-02|Start, finish, how long|Jump to the next whole hour first. Then count on.
p5f-time-03|The 24-hour clock|After midday, add 12 to the hour.
p5f-area-01|Inside and around|Area covers the inside. Perimeter goes round the edge.
p5f-area-02|Find the missing side|Undo the area or the perimeter to get back to a side.
p5f-area-03|L-shapes and steps|Cut the shape into rectangles. Then add.
p5f-vol-01|Fill it with cubes|Volume is how many unit cubes fill a solid.
p5f-vol-02|Draw cubes in 3D|On dotted paper, equal edges stay equal in every direction.
p5f-lines-01|Parallel and perpendicular|Parallel lines never meet. Perpendicular lines meet at a square corner.
p5f-angle-01|Measure an angle|Put the centre on the corner. Start from 0 on one line.
p5f-angle-02|Draw an angle|Draw one line, mark the size, then join it up.
p5f-angle-03|Three angle rules|A line is 180°. A full turn is 360°. Opposite angles are equal.
p5f-angle-04|Angle puzzles|Choose the rule that joins the angles.
p5f-shape-01|What makes a square a square?|A square has all the rules of a rectangle, and equal sides too.
p5f-shape-02|Draw rectangles and squares|Keep every corner square and opposite sides equal.
p5f-graph-01|Read a table|Follow the row across and the column down to where they meet.
p5f-graph-02|Read a bar graph|Check what each step is worth. Then read the top of the bar.
p5f-graph-03|Read a line graph|The points show amounts. The line shows how they change.
p5f-graph-04|Fill in a table|Use the total to find what is missing.
p6-ratio-meaning|What a ratio says|A ratio compares amounts in equal parts.
p6-ratio-share|Share in a ratio|Find what one part is worth. Then multiply.
p6-algebra-equations|Keep it balanced|Do the same to both sides, and the equation stays true.
p6s-frac-01|Share a fraction|Sharing 1/2 between 3 gives each person 1/6.
p6s-frac-02|How many fit?|Dividing by a fraction asks how many of it fit.
p6s-pct-01|Find the whole from a part|Find 1% first. Then 100% is the whole.
p6s-pct-02|Up or down by how much?|Compare the change with the amount you started from.
p6s-ratio-01|Read a ratio|The order of the numbers matches the order of the words.
p6s-ratio-02|Equal ratios|Multiply or divide every number in the ratio by the same amount.
p6s-ratio-03|Share in a ratio|Count all the parts. Find one part. Then multiply.
p6s-ratio-04|Find the missing number|Find what one number was multiplied by. Use it for the other.
p6s-ratio-05|Ratios and fractions|In 2 : 3, the first amount is 2/5 of the total.
p6s-alg-01|A letter for a number|A letter can stand for a number we do not know yet.
p6s-alg-02|Write it with letters|Say what happens to the number. Then write it with signs.
p6s-alg-03|Tidy an expression|Only terms with the same letter can be joined.
p6s-alg-04|Put the number in|Swap the letter for its number. Remember that 3n means 3 × n.
p6s-alg-05|Solve for the letter|Undo each step until the letter is on its own.
p6s-circle-01|Round and inside a circle|π × diameter goes round it. π × radius × radius fills it.
p6s-circle-02|Half and quarter circles|Take part of the circle. For the perimeter, add the straight sides too.
p6s-circle-03|Shapes with curves|Split the shape into parts you know.
p6s-vol-01|Find the missing edge|Divide the volume by the area of the face you know.
p6s-vol-02|Volume, base and height|Volume is base area × height. Know any two and you can find the third.
p6s-vol-03|Back to the edge|A square root undoes a square. A cube root undoes a cube.
p6s-shape-01|Angles in joined shapes|Find the shape you know best and start there.
p6s-avg-01|What average means|The average is what each would get if you shared equally.
p6s-avg-02|Work back from the average|Average × how many gives the total.
p6f-frac-01|A fraction is a division|3/4 is what each person gets when 4 people share 3.
p6f-frac-02|Write a division as a fraction|The amount goes on top. The number of shares goes below.
p6f-frac-03|Fractions as decimals|Divide the top by the bottom, or rename it in hundredths.
p6f-frac-04|Share a fraction|Cut each part into smaller equal parts.
p6f-frac-05|How many fit?|Dividing by a fraction asks how many of it fit.
p6f-dec-01|Multiply and divide decimals|Work as whole numbers. Use an estimate to place the point.
p6f-dec-02|Keep on sharing|Change leftover ones into tenths and keep sharing.
p6f-dec-03|How exact should it be?|Work out one more place than you need. Then round once.
p6f-pct-01|What percent means|Percent means out of 100.
p6f-pct-02|Find a percentage|Find 1% or 10% first. Then multiply.
p6f-pct-03|Sales, GST and interest|Work out the percentage of the price. Then add it on or take it off.
p6f-area-01|Base and height|The height meets the base at a right angle. It is not the slanted side.
p6f-area-02|Area of a triangle|A triangle is half of the rectangle around it.
p6f-area-03|Shapes made of shapes|Split it into parts you know. Add or take away.
p6f-vol-01|Volume of a cuboid|Count one layer. Multiply by the number of layers.
p6f-vol-02|Water in a tank|Use the height of the water, not the height of the tank.
p6f-vol-03|Litres and cubes|1 litre fills exactly 1000 cubes of 1 cm³.
p6f-shape-01|Know your shapes|Equal sides and right angles tell you what else must be true.
p6f-shape-02|Inside a triangle|The three angles of any triangle make 180°.
p6f-shape-03|Angle detective|Use one fact to find an angle. It unlocks the next.
p6f-graph-01|Read a pie chart|The whole circle is everyone. Each slice is a fraction.
p6f-avg-01|What average means|The average is what each would get if you shared equally.
`.trim().split('\n').map(line=>line.split('|'));
export interface LessonVoice {title:string;idea:string}
export const VOICE:ReadonlyMap<string,LessonVoice>=new Map(LINES.map(([id,title,idea])=>[id,{title,idea}]));
export const voiced=<T extends {id:string;title:string}>(lesson:T):T=>({...lesson,title:VOICE.get(lesson.id)?.title??lesson.title});
