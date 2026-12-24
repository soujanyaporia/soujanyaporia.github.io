# The game: worlds, characters and lessons

The home page is one road through a 3D world. Every lesson of the year is a stop on it, each topic is a land, and the child's vehicle
drives (or flies) from stop to stop. The same lessons sit under every world, so changing world never changes or loses learning.

## Rules that protect learning
1. Progress comes only from lessons. There is no second score, no buying, no luck, no countdown, nothing to lose.
2. Nothing moves or decorates inside a question, a model or a paper.
3. Every stop is open from the start, because a teacher may set any lesson. The next one is lit and has the arrow.
4. One big GO button always does the right next thing.
5. Movement stops when the device or the app asks for less motion. Without 3D the stops show as a plain list.
6. Real places are shown as simple models of real landmarks. Characters are our own: no names, logos or looks from films, games or toys.

## The menu
Play (the road), Practise (Daily six, One skill, Puzzles, Papers), My stars, and Grown-ups (lesson list, syllabus, schools, settings).
Each thing has one home. Tapping a stop opens one card: Start, Watch first, Harder one, Practise more.

## A lesson, as it is played (`learnByDoing` in `src/teach/LessonPlayer.tsx`)
1. Warm up: one question on what is needed first.
2. Find out (`Play.tsx`): three challenges on a model the child moves. The idea is found before it is explained.
3. Predict, then watch: a short picture walkthrough with a voice.
4. Together: the child does the key step; each likely mistake has its own reply.
5. Climb (`Climb.tsx`): two right in a row moves up. Easy, alone, school-paper questions, the hardest. Two misses moves down, with a reminder.
6. Show it: catch somebody's mistake, then a mixed check that gives the stars.

The words and tasks for each lesson are in `src/teach/own/`. How to write one: `.generated/own-lessons/TASK.md`. Check: `node scripts/check-own-lessons.mjs p4a --show`.
The hands-on models are in `src/teach/tools/Hands.tsx`: slide, blocks, sort, order, grid, cut, pay, clock.

## The worlds (`src/game3d/`)
| World | File | Travel by |
|---|---|---|
| Great Cities | `cities.ts` | silver seaplane |
| Turbo Titans | `themes.ts` | a truck that stands up and becomes a robot |
| Dino Island | `themes.ts` | open jeep |
| Hero City | `themes.ts` | Captain Bright, flying |
| Deep Blue, Star Trail | `lands.ts` | submarine, rover |

- `mesh.ts` makes shapes: box, cone, ball, and the smooth ones for living things: blob, tube, drum. A colour ending in `!` gives its own light.
- `cast.ts` has the characters, `lands.ts` the plants, rocks and four-legged animals, `engine.ts` the light, shadows, water, camera and movement.
- A world has 14 lands: name, sky, ground, road, sea, hills, plants, one great landmark, more landmarks, and who lives there. A year with fewer topics uses the first ones and ends at the last.
- Tall things stay off the road with `far(...)`; walking animals use `walks(...)`, flying ones `flies(...)`.
- Look at every land after a change. Drawing only what is near keeps phones smooth; `window.__game.stats` shows the size of a world.

The painted places in `src/journey/` came before this and are now used only on the lesson list for grown-ups.
