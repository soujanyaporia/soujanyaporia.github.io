# The game, the lessons and the films

## Arriving (`src/home`)
Someone new meets `Arrival.tsx`: the animals stop the car and ask for a year, then a world, and drive off (`World.park`, `World.leave`). Below it is `Story.tsx`, one full-screen photo per world with the animals speaking in a bubble. The same page is written into the HTML by `scripts/build-seo.mjs`, for search engines and for the moment before the app starts. Someone known goes straight to the road. `#/welcome` always shows the arrival. Photos are in `public/worlds/big`; take them from the hello view (`-tall` for phones).
Practise and My stars show the child's world on top (`Band`, `sheet.css`). A lesson ends on `Win.tsx`: stars, what the child can do now, and the next lesson that is not done yet.

## Rewards and parents (`src/home`)
Stars win drivers and paint (`garage.ts`; never spent, only reached), chosen in “My car” (`World.dress`, `wear` in `cast.ts`). `Passport.tsx` gives a stamp for each finished topic. `Parents.tsx` (`#/parents`) sums up the week. For P1 and P2 the lesson names and “Now you can…” are recorded; run the three voice scripts after changing them.

## Worlds (`src/game3d`)
No writing on the road: small labels in the distance were hard to read. One large card shows one lesson. Pulling the road with a finger drives the car and changes the card (`World.pull`); the arrows go one lesson at a time; “All lessons” is a plain large list.


Children drive round one of seven worlds; every stop on the road is a lesson and every stop is open. `themes.ts` lists the worlds, `World3D.tsx` is the screen (lesson card, list, menu), `real/world.ts` is the engine (three.js) and `real/lands/<id>.ts` is one place: its ground, water, plants, landmarks, car and animal friends. To add a world: copy a land, add it to `real/index.ts`, `real/places.ts` and `themes.ts`, and take its picture with `scripts/world-photo.sh`.
- **Models:** trees, plants and rocks from Quaternius, sky from Poly Haven, both CC0 (`public/models/CREDITS.txt`). `scripts/prepare-models.mjs` makes them small. Landmarks and characters are our own; characters are sculpted in code (`real/sculpt.ts`, `cast.ts`, `beasts.ts`) and saved ready-made by `scripts/bake-clay.mjs`. Run that after changing a sculpture.
- **Speed:** one world stays alive while a child is in a lesson, so coming back is instant. Far trees are lighter. Phones get fewer plants and simpler water, and slow devices draw fewer pixels. Without 3D, the stops appear as a plain list.
- Older worlds are in `.recovery/set-aside-worlds`.

## Lessons (`src/lesson`)
One file per lesson in `lessons/<id>.ts`: hands-on screens, then the film. **Read `GUIDE.md` before writing one.** `Flow.tsx` plays the screens, then practice climbs from easy to school-paper questions (`Practise.tsx`, fetched in the background because the question library is large). “Look again” starts at the last three screens; “Harder one” starts at the hardest questions.
`src/stage` draws and animates the pictures: shapes with the same id glide from one picture to the next.
`node scripts/check-flow.mjs <id> --draw` checks a lesson and draws every screen in `.generated/flow/<id>.png`. `flow.test.ts` runs the same checks on all of them.

## Films (`src/film`)
“Watch first” plays the lesson’s film and stops for the child’s guess. Voices are recorded on this computer: `node scripts/export-films.mjs`, then `.tools/natural-voice/bin/python scripts/record-films.py`, then `python3 scripts/publish-film-voices.py`. A sentence without a recording plays silently at reading speed. `scripts/play-films.js` plays films to their last screen in the dev preview: `(await import('/singapore-primary-maths/scripts/play-films.js')).play(ids)`. Run it after changing the player.

## Menu
Play, Practise, My stars, Grown-ups. Nothing else.

## Practice for every skill (`src/primary`)
`foundationPapers.ts` shares Standard question types with P5 and P6 Foundation, only when every skill has a Foundation partner and the question is short (`foundationDirect.ts`). Questions written for Foundation are in `foundationOwn.ts` (names and skills) and `library/foundation.ts` (the questions); `library/foundation.test.ts` works out every answer a second way. `catalog.ts` adds a set for each skill that has no game of its own. After adding question types run `node scripts/build-paper-topics.mjs`; a test fails if you forget.
