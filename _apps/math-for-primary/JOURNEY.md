# The game, the lessons and the films

## Worlds (`src/game3d`)
Children drive round one of seven worlds; every stop on the road is a lesson and every stop is open. `themes.ts` lists the worlds, `World3D.tsx` is the screen (labels, GO button, menu), `real/world.ts` is the engine (three.js) and `real/lands/<id>.ts` is one place: its ground, water, plants, landmarks, car and animal friends. To add a world: copy a land, add it to `real/index.ts`, `real/places.ts` and `themes.ts`, and take its picture with `scripts/world-photo.sh`.
- **Models:** trees, plants and rocks from Quaternius, sky from Poly Haven, both CC0 (`public/models/CREDITS.txt`). `scripts/prepare-models.mjs` makes them small. Landmarks and characters are our own; characters are sculpted in code (`real/sculpt.ts`, `cast.ts`, `beasts.ts`) and saved ready-made by `scripts/bake-clay.mjs`. Run that after changing a sculpture.
- **Speed:** one world stays alive while a child is in a lesson, so coming back is instant. Far trees are lighter. Phones get fewer plants and simpler water, and slow devices draw fewer pixels. Without 3D, the stops appear as a plain list.
- Older worlds are in `.recovery/set-aside-worlds`.

## Lessons (`src/lesson`)
One file per lesson in `lessons/<id>.ts`: hands-on screens, then the film. **Read `GUIDE.md` before writing one.** `Flow.tsx` plays the screens, then practice climbs from easy to school-paper questions (`Practise.tsx`, fetched in the background because the question library is large). “Look again” starts at the last three screens; “Harder one” starts at the hardest questions.
`src/stage` draws and animates the pictures: shapes with the same id glide from one picture to the next.
`node scripts/check-flow.mjs <id> --draw` checks a lesson and draws every screen in `.generated/flow/<id>.png`. `flow.test.ts` runs the same checks on all of them.

## Films (`src/film`)
“Watch first” plays the lesson’s film and stops for the child’s guess. Voices are recorded on this computer: `node scripts/export-films.mjs`, then `.tools/natural-voice/bin/python scripts/record-films.py`, then `python3 scripts/publish-film-voices.py`. A sentence without a recording plays silently at reading speed.

## Menu
Play, Practise, My stars, Grown-ups. Nothing else.
