# Explore: the open world (user's brief, 25 Dec 2026)
"GTA-6 style exploration but for math": gigantic map, freely movable car, months to complete, busy daily life, lots of assets, not repeated or boring. NO VIOLENCE: nobody can ever be hit; the car brakes and stops. Learning is the main purpose. One clear goal on screen. Our own designs only (no game, film or car brands).

## What there is
12 regions (Singapore, homes, New York, London, Paris, Dubai, Alps, Dino Island, beach, jungle, farm, harbour), 103 places, 321 missions, about 180 km of streets with names, 444 shops and stalls, 18 hawker centres and markets, 6 tram, 8 bus and 1 train line, 10 monsters, 81 milestones, 3 goals a day.
All the maths here is NEW (`jobs.ts`, `daily.ts`), not taken from the lessons or practice sets (the user asked for that). Stars from lessons still count in the garage.

## Files
- Pure, tested: `plan.ts` map, streets, places, routes. `fill.ts` buildings, plants, paper map. `jobs.ts` maths and missions (easy, medium, hard; one crown mission a region, open after 5 wins there). `daily.ts` shops, hawker centres, bills, petrol, clothes, street names. `lines.ts` transport loops. `goals.ts` milestones and daily goals. `monsters.ts`. `missions.ts` tour and next goal. `save.ts` everything kept; `cars.ts` prices; `characters.ts` who the child can be.
- 3D: `world.ts` engine (chunks load round the car, driving, walking, riding, camera, guide line). `life.ts` traffic, people, animals. `people.ts` real people (poses baked into textures, instanced). `realcar.ts` real cars; `supercars.ts` drawn cars used when the files cannot load. `vehicles.ts` other rides, seats, clothes. `field.ts` gates, numbers, friends, chase, monsters. `builders.ts` one model for each place; `places.ts` shops, plazas, signs; `props.ts`, `faces.ts`.
- Screen: `Explore.tsx`, `useMission.ts` (runs on the game's own clock `g.clock`), `Meeting.tsx`, `MapSheet.tsx`, `Shop.tsx` (garage), `ShopSheet.tsx`, `GoalsSheet.tsx`, `explore.css`.

## Rules
Rewards: missions pay 3 to 15 stars, trying again costs 1 (free when the purse is empty), winning again pays a little. Coins buy food, petrol, clothes and tickets; 1 star swaps for $5. Petrol never slows a mission.
Phones: fewer trees, cars and people; `sharpen()` lowers sharpness, then trees and shadows, only when a device is really slow. Nothing solid melts away any more: the camera comes closer instead (`open` in world.ts); only leaves are see-through (`NEAR`).
Saved on the device; also in the learning passport and Cloud Pass (`mergeWorld`). A signed-in school pupil's world stays on that device only.

## Models by others (credits in public/models/CREDITS.txt and the About page; keep them)
Cars: Khronos Car Concept, CC BY 4.0, `scripts/build-supercar.mjs`. People: Microsoft Rocketbox, MIT, `scripts/build-people.mjs`.

## Checking
`.generated/drive.js` (picture sheets) and `.generated/bot.js` (a robot that plays missions through the real screen; `BLIND=true` runs about 20 times faster) work from the browser console on the dev server and the finished build.
Backup from before: `.recovery/before-explore`.


## Realism round, 25 Dec 2026 (afternoon)

- **Models**: `creatures.ts` (class `Creatures`, reached with `zoo()`) loads real animals, dinosaurs, monsters, rides and street objects from `public/models/creatures`. They are Mint models (mint.gg, CC0), made small by `scripts/build-creatures.mjs <folder with .glb>`: true size, baked walk cycle, wheels, forks and pedals cut out (`HUBS`, `MOVES`), light far version for street objects. Fetched by region when needed; not part of the offline shell.
- **Pelican** (`pelican.ts`): the default character, code only: lofted body, about 2,000 single feathers, bill with pouch, IK legs; standing, walking, sitting, and on bicycle, scooter and motorbike. New children start as the pelican on the free bicycle.
- **Riding poses for people**: `scripts/build-people.mjs` writes `<person>.ride.bin.gz` with hands on the bars and feet on the pedals; `fit` in it is the size of bike for those legs.
- **Physics** (`motion.ts`): lean from speed and bend, squat and dive, steering front wheels, pedalling, one foot down when waiting. `rolled()` caps the turning you see so that spokes never seem to run backwards; `smear()` and `blurred()` draw fast wheels.
- **Self-driving** (`pilot.ts`): keeps left, checks 13 paths about nine times a second, backs out when boxed in, and after 13 s without progress moves to the next free place on the way. Test with `D.trips(P, list, {rocks:46})` in `.generated/drive.js`.
- **Buses** (`bigs.ts`): `ROUTES` holds numbers, places and companies; class `Buses` draws them all. The one the child rides uses a mesh without the see-through effect.
- **Questions** (`papers.ts`): question types of the practice papers that work with words and choices only, mixed about two to one with the ones made in `jobs.ts`. Missions change kind and questions at every try. Any monster can bring any of four puzzles (`whoComes`).
- **Street objects** (`things.ts`): real models drawn together, 46 m full detail, then the light shape.


## Living world round, 25 Dec 2026 (evening)

- **Islands** (`plan.ts`: `ISLES`, `COAST`, `PEAKS`, `overseas`): Countryside, Fire Island, Bali, Nusa Penida, Hawaii south of z = `SEAM`, joined by long bridges. They are made AFTER the old land with their own random numbers, so streets, places, gems and chests of the old land keep their numbers (saves depend on them; `islands.test.ts` pins a hash). `lift()` is the height of a mountain; `peaks.ts` draws lava, smoke and the shapes on the horizon. A chest waits on every top.
- **People** (`life.ts`): never pushed or lifted. They arrive far off or from behind, keep to the pavement, walk round posts and each other, step aside at walking pace. `names.ts` gives a name when the child says hello; `goHome` after they have been helped.
- **Cars**: leave only when nobody sees it; drive round whoever blocks them; stop at `signals.ts` lights; honk (`onBeep`, `noise.beep`).
- **Solid things** (`posts.ts`): trunks, lamps, benches, pillars, stalls as circles. New street objects need an entry in `THICKNESS`.
- **Riders** (`rivals.ts`, `rival.ts`): ten people to race, driven by the same `Pilot`; questions in turbo rings, and the race waits while the child thinks.
- **Stories** (`story.ts`): The Lost Eggs (12), then The Ten Bells (10, on the islands), two chapters a day. **Weekends** (`special.ts`): twelve events from 26 Dec 2026, then round again; badges in Goals.
- **Shops** (`room.ts`): an own scene for each shop inside a building. Stalls and petrol stations serve outside.
- **Rain** (`puddles.ts`), **hats and glasses** (`hats.ts`), **sounds** (`noise.ts`, recordings cut by `scripts/build-sounds.mjs`; only car horns are made in code).
- **Keys**: list in `Explore.tsx` (`KEYS`); K shows them.
- Checks in `.generated/drive.js`: `flicker` (lights up what switches when the camera creeps), `arrive`, and `.generated/play.js` for the finished copy.

## Added 25 December 2026, evening
- **Where things are.** The app opens on the lessons (`#/`); Play (`#/play`) is this map. The map points back with "Next lesson" and in Goals; the end of a lesson points to the map. There is no Lessons/Explore switch any more.
- **Battery** (`src/home/energy.ts`, `Battery.tsx`): 30 minutes of play use it up, 15 minutes of real learning fill it (a lesson left open does not count). A mission, race or card can always be finished first; every morning it is full. Parents change or switch it off on `#/parents`. It is kept on this device only.
- **Light** (`film.ts`): contact shadows, glow, film colours. `world.low` depends on the device, never on the width of the window.
- **Alive** (`alive.ts`, `trees.ts`, `lawn.ts`, `parked.ts`): rooms behind windows, grown trees, grass blades, parked cars in bays.
- **Bikes**: racing bicycle and superbike; the crank is exact, both feet stay on the pedals.
- **Levels and gifts** (`rise.ts`): points from everything, a prize at each level, a daily gift box.
- **River**: a dry strip beside the river used to count as water and stopped people. `islands.test.ts` ("where one can go") guards against it.
- **Car sound** (`noise.ts`, `scripts/build-car-sounds.py`): six loops of one real engine, joined in step with the pistons; two neighbours always play on the same pitch (`FIRE`). Tyres, grip, starter, doors, handbrake. `.generated/carlisten.js` renders a drive without playing it and draws it.
- **Music** (`music.ts`, `MusicSheet.tsx`, `scripts/build-music.py`): five playlists, all CC0, softer during questions and voices.
- **Water** (`water.ts`): long waves move the surface, three layers of ripples cross on it, waves flatten towards land (a map of `shore` is measured a few rows per picture), foam rolls in, the world is mirrored for real at 42% size. Not on slow phones (`low`): no mirror there.
- **The finished car** (`finish.ts`, `carfx.ts`): only `rosso` so far (`FINISHED` in `realcar.ts`). Lamps, grilles, pipes and plate are laid onto the measured body. Paint mirrors the street (one side of a small cube per second picture). Lamps follow braking, reversing, turning and night. Smoke, dust, spray, tyre marks, gear pops, nitro. `.generated/studio.js` takes portraits.
- **Nitro**: button or X; right answers fill the bottle (+40%), slowly by itself.
- **Traffic and monsters** (`life.ts`): a car turns round once if it has room, otherwise it waits in line. The old code turned every car round in every picture and sent them through houses. `.generated/crowd.js` counts cars inside houses. Drivers honk only when blocked for 5 seconds, at most once in about a minute.
- **Next, one kind at a time, at the level of the water**: other cars, buildings, trees, people, streets.
- **People** (`people.ts`, `scripts/build-folk.mjs`): whole bodies bent by their skeletons on the graphics card, with recorded walking, running, standing and sitting. A step is as long as the ground it covers. Clothes take a colour per person.
- **Traffic**: real everyday cars (`REALCARS` in `life.ts`), finished sports cars close by (`fullStreet`), `lights.ts` for all lamps, `cabin.ts` for the glass of buses and vans. Buses are solid; there is no ghost state any more.
- **Night** (`night.ts`): stars, Milky Way, moon. **Marina Bay** (`sands.ts`) is coded from scratch with `mason.ts` and `stuff.ts`; all landmarks shall follow.


## Added 25-26 Dec 2026
- Screen: only the map, the goal card, play time, petrol and the action buttons stay on screen; everything else is in the pause menu (`Menu.tsx`, Esc or P). The world pauses while it is open, and while the map rests.
- Play limits (`src/home/energy.ts`): 30 minutes in one go (refilled by 15 minutes of learning) and at most 60 minutes a day; the Grown-ups page is locked by a PIN.
- Petrol: every own car keeps its own tank (`tanks` in `save.ts`), random 20-95 the first time; a lent car gets a new random level each time.
- Quality (`pace.ts`): nine steps, taken only while pictures stay slow (the machine under pressure), given back when they come quickly again; a page in the background does not count.
- Camera (`orbit.ts`): V views (Behind, Close, High, Street level), J/L swing, right-drag, wheel, two fingers; `world.facing` is where it looks (arrow, sounds, steering by finger).
- The child's ride is at true size (scale 1). Street buildings come from `houses.ts` (`faces.ts` is legacy); street objects from `furniture.ts`.
- Coded landmarks stand on level ground (`level()` in `world.ts`), and are named on the world map with a Landmarks list (`MapSheet.tsx`).
- Sound: `mend` repairs loop seams on load, `ceiling` keeps peaks under -3 dBFS, the world fades 1 s after the game stops calling it; levels checked with `.generated/soundcheck.js`.

## Loading without waiting
- `thrift.ts` must stay the first import of `world.ts`: it lets materials that differ only in numbers share one program. Numbers in a material's `onBeforeCompile` text cost nothing now; a new *kind* of text costs a program (up to a second on a first visit).
- `curtain.ts` shows everything new by a simple stand-in until its true material is ready. Whatever must not be missing in the first picture and is not a standard material gets `userData.must`. Code that reads `mesh.material` of something new may meet the stand-in: the true one is in `mesh.userData.real` until then.
- Every place on the map is coded (`marks/`), with a floor map in `floors.json` that must be made again when its walls change.
