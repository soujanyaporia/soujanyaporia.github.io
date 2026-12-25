/** What each syllabus skill is called for a child: the name of its lesson. Made from the lesson list. */
const ROWS=`
P1.S.WN.01|Count to 100
P1.S.WN.02|Tens and ones
P1.S.WN.03|Numbers in words
P1.S.WN.04|Which number is bigger?
P1.S.WN.05|What comes next?
P1.S.WN.06|First, second, third
P1.S.AS.01|Put groups together
P1.S.AS.02|What was taken away?
P1.S.AS.03|Find the missing part
P1.S.AS.04|What = really means
P1.S.AS.05|Add and take away to 100
P1.S.AS.06|Add three numbers
P1.S.AS.07|Facts to know by heart
P1.S.AS.08|Add and take away in your head
P1.S.MD.01|Equal groups
P1.S.MD.02|Share it fairly
P1.S.MONEY.01|Count your coins
P1.S.MONEY.02|Count your notes
P1.S.LENGTH.01|How long is it?
P1.S.LENGTH.02|Draw a line to measure
P1.S.TIME.01|Tell the time
P1.S.TIME.02|Hours and minutes
P1.S.TIME.03|How long does it take?
P1.S.SHAPE.01|Meet the shapes
P1.S.SHAPE.02|Build with shapes
P1.S.SHAPE.03|Copy a shape on a grid
P1.S.GRAPH.01|Read a picture graph
P2.S.WN.01|Count to 1000
P2.S.WN.02|Hundreds, tens and ones
P2.S.WN.03|Big numbers in words
P2.S.WN.04|Compare numbers to 1000
P2.S.WN.05|Number patterns to 1000
P2.S.WN.06|Odd and even
P2.S.AS.01|Add and take away to 1000
P2.S.AS.02|Quick sums in your head
P2.S.MD.01|From groups to ×
P2.S.MD.02|Two ways to divide
P2.S.MD.03|Meet the ÷ sign
P2.S.MD.04|Fact families
P2.S.FRAC.01|Equal parts of a whole
P2.S.FRAC.02|Read and write fractions
P2.S.FRAC.03|Which slice is bigger?
P2.S.FRAC.04|Same-size slices
P2.S.FRAC.05|Add and take away slices
P2.S.MONEY.01|Write dollars and cents
P2.S.MONEY.02|Which costs more?
P2.S.MONEY.03|Swap dollars and cents
P2.S.MONEY.04|Count dollars and cents
P2.S.MEASURE.01|Measure in metres
P2.S.MEASURE.02|How heavy is it?
P2.S.MEASURE.03|How much water?
P2.S.MEASURE.04|Choose the right unit
P2.S.TIME.01|Time to the minute
P2.S.TIME.02|Change hours to minutes
P2.S.SHAPE.01|Shape patterns
P2.S.SHAPE.02|Solid shapes
P2.S.GRAPH.01|Picture graphs with a key
P3.S.WN.01|Build numbers to 10 000
P3.S.WN.02|Read and write to 10 000
P3.S.WN.03|Compare and continue to 10 000
P3.S.AS.01|Add and subtract to 10 000
P3.S.AS.02|Two-digit sums in your head
P3.S.MD.01|Tables of 6, 7, 8 and 9
P3.S.MD.02|What is left over?
P3.S.MD.03|Multiply big numbers
P3.S.MD.04|Long division, step by step
P3.S.FRAC.01|Same amount, new name
P3.S.FRAC.02|Make a fraction simple
P3.S.FRAC.03|Compare different fractions
P3.S.FRAC.04|Find the missing number
P3.S.FRAC.05|Add fractions that do not match
P3.S.MONEY.01|Add and subtract money
P3.S.MEASURE.01|Kilometres and millilitres
P3.S.MEASURE.02|Two units together
P3.S.MEASURE.03|Change the units
P3.S.TIME.01|Every second counts
P3.S.TIME.02|Start, finish, how long
P3.S.TIME.03|The 24-hour clock
P3.S.AREA.01|Cover it with squares
P3.S.AREA.02|All the way round
P3.S.AREA.03|Area of a rectangle
P3.S.ANGLE.01|Spot a right angle
P3.S.ANGLE.02|Bigger or smaller than square?
P3.S.LINES.01|Parallel and perpendicular
P3.S.LINES.02|Draw parallel and perpendicular lines
P3.S.GRAPH.01|Read a bar graph
P4.S.WN.01|Numbers to 100 000
P4.S.WN.02|Round it
P4.S.WN.03|About how much?
P4.S.WN.04|Read and write to 100 000
P4.S.WN.05|Patterns to 100 000
P4.S.FACT.01|Find the factors
P4.S.FACT.02|Factors they share
P4.S.FACT.03|Multiples they share
P4.S.MD.01|Multiply four digits
P4.S.MD.02|Multiply by two digits
P4.S.MD.03|Divide four digits
P4.S.FRAC.01|More than one whole
P4.S.FRAC.02|Swap mixed and improper
P4.S.FRAC.03|A fraction of a group
P4.S.FRAC.04|Add and subtract fractions
P4.S.DEC.01|Smaller than one
P4.S.DEC.02|Which decimal is bigger?
P4.S.DEC.03|Turn fractions into decimals
P4.S.DEC.04|Round a decimal
P4.S.DEC.05|Add and subtract decimals
P4.S.DEC.06|Multiply and divide decimals
P4.S.DEC.07|Keep on sharing
P4.S.DEC.08|Turn decimals into fractions
P4.S.AREA.01|Find the missing side
P4.S.AREA.02|L-shapes and steps
P4.S.ANGLE.01|Name an angle
P4.S.ANGLE.02|Measure an angle
P4.S.ANGLE.03|Draw an angle
P4.S.SHAPE.01|What makes a square a square?
P4.S.SHAPE.02|Draw rectangles and squares
P4.S.SYM.01|Fold it in half
P4.S.SYM.02|Finish the mirror picture
P4.S.SOLID.01|Solids on paper
P4.S.SOLID.02|Draw a solid
P4.S.SOLID.03|Fold up a net
P4.S.GRAPH.01|Read a table
P4.S.GRAPH.02|Read a line graph
P4.S.GRAPH.03|Read a pie chart
P4.S.GRAPH.04|Fill in a table
P5.S.WN.01|Numbers to 10 million
P5.S.WN.02|Times 10, 100 and 1000
P5.S.WN.03|Which step comes first?
P5.S.FRAC.01|A fraction is a division
P5.S.FRAC.02|Write a division as a fraction
P5.S.FRAC.03|Fractions as decimals
P5.S.FRAC.04|Add and subtract mixed numbers
P5.S.FRAC.05|A fraction, many times
P5.S.FRAC.06|A part of a part
P5.S.FRAC.07|Multiply mixed numbers
P5.S.DEC.01|Slide the digits
P5.S.DEC.02|Measure with decimals
P5.S.PCT.01|What percent means
P5.S.PCT.02|Three names for one amount
P5.S.PCT.03|A percentage of an amount
P5.S.PCT.04|Sales, GST and interest
P5.S.RATE.01|How much for each?
P5.S.RATE.02|Use a rate
P5.S.AREA.01|Base and height
P5.S.AREA.02|Area of a triangle
P5.S.AREA.03|Shapes made of shapes
P5.S.VOL.01|Fill it with cubes
P5.S.VOL.02|Draw cubes in 3D
P5.S.VOL.03|Volume of a cuboid
P5.S.VOL.04|Water in a tank
P5.S.VOL.05|Litres and cubes
P5.S.ANGLE.01|Angles on a line
P5.S.ANGLE.02|Angles round a point
P5.S.ANGLE.03|Opposite angles
P5.S.ANGLE.04|Angle puzzles
P5.S.SHAPE.01|Inside a triangle
P5.S.SHAPE.02|Four-sided families
P5.S.SHAPE.03|Angle detective
P6.S.FRAC.01|Share a fraction
P6.S.FRAC.02|How many fit?
P6.S.PCT.01|Find the whole from a part
P6.S.PCT.02|Up or down by how much?
P6.S.RATIO.01|What a ratio says
P6.S.RATIO.02|Equal ratios
P6.S.RATIO.03|Share in a ratio
P6.S.RATIO.04|Find the missing number
P6.S.RATIO.05|Ratios and fractions
P6.S.ALG.01|Keep it balanced
P6.S.ALG.02|Write it with letters
P6.S.ALG.03|Tidy an expression
P6.S.ALG.04|Put the number in
P6.S.ALG.05|Solve for the letter
P6.S.CIRCLE.01|Round and inside a circle
P6.S.CIRCLE.02|Half and quarter circles
P6.S.CIRCLE.03|Shapes with curves
P6.S.VOL.01|Find the missing edge
P6.S.VOL.02|Volume, base and height
P6.S.VOL.03|Back to the edge
P6.S.SHAPE.01|Angles in joined shapes
P6.S.AVG.01|What average means
P6.S.AVG.02|Work back from the average
P5.F.WN.01|Numbers to 10 million
P5.F.WN.02|Compare and continue to 100 000
P5.F.WN.03|Round it
P5.F.AS.01|Add and subtract to 1000
P5.F.AS.02|Quick sums in your head
P5.F.MD.01|Multiply and divide by one digit
P5.F.MD.02|Times 10, 100 and 1000
P5.F.MD.03|Which step comes first?
P5.F.MD.04|Tables you can trust
P5.F.FACT.01|Find the factors
P5.F.FACT.02|Multiples they share
P5.F.FRAC.01|Parts of a whole or a group
P5.F.FRAC.02|Same amount, new name
P5.F.FRAC.03|Compare fractions
P5.F.FRAC.04|Swap mixed and improper
P5.F.FRAC.05|Add and subtract fractions
P5.F.FRAC.06|Add and subtract mixed numbers
P5.F.FRAC.07|A fraction, many times
P5.F.FRAC.08|A part of a part
P5.F.FRAC.09|Find the missing number
P5.F.DEC.01|Tenths, hundredths, thousandths
P5.F.DEC.02|Which decimal is bigger?
P5.F.DEC.03|Turn fractions into decimals
P5.F.DEC.04|Round a decimal
P5.F.DEC.05|Decimals in columns
P5.F.DEC.06|Slide the digits
P5.F.DEC.07|Measure with decimals
P5.F.DEC.08|Turn decimals into fractions
P5.F.RATE.01|How much for each?
P5.F.RATE.02|Use a rate
P5.F.TIME.01|Hours and minutes
P5.F.TIME.02|Start, finish, how long
P5.F.TIME.03|The 24-hour clock
P5.F.AREA.01|Inside and around
P5.F.AREA.02|Find the missing side
P5.F.AREA.03|L-shapes and steps
P5.F.VOL.01|Fill it with cubes
P5.F.VOL.02|Draw cubes in 3D
P5.F.LINES.01|Parallel and perpendicular
P5.F.ANGLE.01|Measure an angle
P5.F.ANGLE.02|Draw an angle
P5.F.ANGLE.03|Three angle rules
P5.F.ANGLE.04|Angle puzzles
P5.F.SHAPE.01|What makes a square a square?
P5.F.SHAPE.02|Draw rectangles and squares
P5.F.GRAPH.01|Read a table
P5.F.GRAPH.02|Read a bar graph
P5.F.GRAPH.03|Read a line graph
P5.F.GRAPH.04|Fill in a table
P6.F.FRAC.01|A fraction is a division
P6.F.FRAC.02|Write a division as a fraction
P6.F.FRAC.03|Fractions as decimals
P6.F.FRAC.04|Share a fraction
P6.F.FRAC.05|How many fit?
P6.F.DEC.01|Multiply and divide decimals
P6.F.DEC.02|Keep on sharing
P6.F.DEC.03|How exact should it be?
P6.F.PCT.01|What percent means
P6.F.PCT.02|Find a percentage
P6.F.PCT.03|Sales, GST and interest
P6.F.AREA.01|Base and height
P6.F.AREA.02|Area of a triangle
P6.F.AREA.03|Shapes made of shapes
P6.F.VOL.01|Volume of a cuboid
P6.F.VOL.02|Water in a tank
P6.F.VOL.03|Litres and cubes
P6.F.SHAPE.01|Know your shapes
P6.F.SHAPE.02|Inside a triangle
P6.F.SHAPE.03|Angle detective
P6.F.GRAPH.01|Read a pie chart
P6.F.AVG.01|What average means
`;
export const SKILL_NAMES=new Map(ROWS.trim().split('\n').map(r=>r.split('|') as [string,string]));
