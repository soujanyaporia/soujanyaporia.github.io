# How to write a lesson and its film

One file per lesson: `src/lesson/lessons/<id>.ts`, `export default` a `FlowLesson`. It holds the hands-on **screens** (`beats`) and the short **film** behind “Watch first”.
Read these first, they are the standard: `lessons/p2s-frac-03.ts` (best example), `lessons/p1s-wn-02.ts`, `lessons/p4s-wn-02.ts`, then `types.ts`, `../stage/types.ts`, `../stage/kit.ts`.

## What makes it excellent
1. **One idea.** Before writing, finish this in one line and put it in the comment at the top: *the idea is …; what children get wrong is …*. Every screen serves that line. Find a picture that makes the idea obvious without words (a hill for rounding, a cake shared by more and more friends for unit fractions). The same picture runs through the whole lesson and film.
2. **The child finds it, we name it.** Screens 1 and 2 are hands-on (`slide` is best: the picture follows the finger). The child sees the pattern before any rule or new word appears. Never open with a definition.
3. **Then meet the trap.** Go straight at the slip most children make: a character says the wrong thing, or a tempting option is there. The reply shows *why* with the picture.
4. **Then use it**, numbers changing, picture fading, ending in one short real situation (Singapore: hawker stalls, MRT, void decks, East Coast Park, $).
5. Every wrong option or likely wrong answer gets **its own reply that makes the child think again**. Never “Wrong”, never the answer itself.
6. `then` is the reward: after a right answer the picture **changes to show why** (slice laid on slice, bars lined up, blocks swapped). Use it on most screens.

## Words
Say it like a kind, clever older cousin. Short everyday words, one sentence. `say` ≤ 14 words, `after` ≤ 20, a `story` ≤ 30. British/Singapore spelling. No dashes (—), no exclamation storms, no “Let’s learn about”, no “Great job”. P1 and P2: even shorter, words a six-year-old can read. `can` finishes “Now you can …”.
In films the voice reads `say` (≤ 22 words): write signs as words (“three quarters”, “times”, “equals”, “per cent”).

## The film (6 to 11 scenes, about one minute)
A story, not a slide show: a small puzzle or surprise → the picture shows the idea → **stop and let the child guess** (`ask`, 1 to 3 times, never first or last) → the next scene shows why → a second case or the trap → one line to remember. Something must move in most scenes (`then`). Keep the same ids for the same things, so they glide and grow: a bar that splits, dots that march into rows, a digit that slides. Use different numbers from the screens, so the lesson still has something to find out.

## Pictures
The board is 160 × 90. Fill it and centre it (`centre(...)` helps). Big shapes, few words, words at size 7 or more (8 to 12 is better). Same thing, same colour, all lesson long. Nothing may overlap or leave the board. Drawn sizes must be **true**: a part that is 3 out of 8 is drawn as 3 out of 8. No answer may be visible in a picture before the child has given it.
`kit.ts` has: text, box, dot, pic(s), line, frac, brace, dots, blocks, bar (bar model), strip, pie, grid, numberLine + axis, hop, clock, money, places, cuboid, angle, chart, table, scale + pan, change, centre. Plain shapes (`poly`, `arc`, …) make anything else. Put helpers used by one lesson at the top of its file. A helper several of your lessons need can go in `src/lesson/lessons/shared-<your group>.ts` (never start its name with “p”).

## Screens (`k`)
`slide` drag a number, `pic(v)` redraws (needs `goal`, `off(v)` reply) · `tap` parts of a picture · `drag` pieces into boxes (pieces must start outside the boxes; a box must be big enough) · `watch` (at most 3) · `choose` 2 to 4 options · `type` a number (`answer` must be a plain number or fraction like 3/4; reply to 2 to 4 likely slips) · `many` tap every card that fits · `make` any older hands-on tool from `src/teach/model.ts` (written columns, protractor and so on) when it teaches better.
Nobody is ever stuck: after 2 wrong tries or 20 seconds on a screen, a quiet “Show me” puts the answer in place and offers Next (drag pieces are moved into their boxes; `flow.test.ts` checks every drag screen). Moved pieces are drawn on top of the boxes, and the whole picture holds the finger on iPad.
9 to 14 screens, at least 3 hands-on (aim for 5), no two of the same kind more than twice in a row. All maths must be right: work out every number yourself, twice.

## Twins
Foundation lessons (`p5f-`, `p6f-`) often repeat an earlier one with the same title. Import that lesson and keep its film, but give it **its own screens** with its year’s numbers and situations (older children: no babyish stories): `export default {...base, can:'…', beats:[…]}`. Pick a different film only if the earlier one is wrong for the age.

## Check
`node scripts/check-flow.mjs <id> [more ids] --draw` (a few seconds). Fix everything it reports. Then **open `.generated/flow/<id>.png` and look**: would a tired child understand each picture without the words? Is it beautiful? Fix and draw again. Look at every lesson at least once.
