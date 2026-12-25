# Current checkpoint — paper variety across P1–P6, 5 November 2026

## 25 December 2026: Google search and old addresses

**Found:** Google had indexed 6 pages on the whole domain. Two were old addresses (`/math-for-primary/`, `/math-for-primary/lessons/`), and the new `/singapore-primary-maths/lessons/` and year pages were "unknown to Google". On its 22 December crawl Google read the old lessons page and its canonical link, yet chose the old address. Its renderer had run the redirect script, which fired every time, and filed the new page's content under the old address. Every submitted sitemap showed "Couldn't fetch" with no "Last read", the root ones since 29 October, although they return 200 `application/xml` and parse. Reports online describe the same on other `*.github.io` sites, with no confirmed cause.

**Changed (live in `d9804b0`, GitHub build, tests and deploy succeeded):** `scripts/build-redirects.mjs` now writes an instant meta refresh to the full new address first, then the canonical link. The script that keeps a saved `#/` route or search runs only when the address has one. `scripts/check-redirects.mjs` fails the build if an unconditional script redirect returns. Checked in the browser on the live site: `/math-for-primary/#/teach/p1s-wn-01` opens `/singapore-primary-maths/#/teach/p1s-wn-01`, and `/math-for-primary/lessons/` opens the new lessons page.

**Search Console:** the maths sitemap was submitted, the root sitemaps were resubmitted, and the dead `/math-for-primary/sitemap.xml` entry was removed. Analytics property "sporia.info - GA4" is linked to the Search Console property. Indexing was requested for the new lessons index, P1 to P6, and the old lessons page. The old home page, both Foundation year pages and the new home page are still to request (daily limit reached). Indexing outcomes are not yet known.

## 24 December 2026: paper library, school papers and lesson review

- 443 new question types (P1 13, P2 24, P3 30, P4 91, P5 39, P6 246). By the 60-paper sample, types that cover 91% of questions now have a generator, up from 75% (P6: 46% to 86%). This counts a type as covered when it has a generator; a rare variant inside it may still be missing.
- About 443,000 generated questions compared with an independent solution: no disagreement on answers. The deep run found one question with two possible answers and one with a negative salary; both are fixed. One question of every type was also read by hand.
- Every one of the lessons for P1 to P6 Standard was read in a teaching review: 240 findings, about 200 changed. The Foundation lessons share most templates but were not reviewed separately.
- Not checked: Safari and Firefox, real phones, printing a whole school paper, and a review by a teacher or with children.

## 24 December 2026: rebuild

Checked locally. Not deployed. No teacher or child has reviewed it.

- **Automated tests:** the app suite, the 690 imported paper-pattern files (2,151 tests) and the school API suite (9 tests).
- **Generated questions:** 96,000 core questions checked for accepted answers, proofs, a single correct choice, mistakes that are really mistakes, and clues that do not reveal the answer. A smaller version runs in `src/primary/core/core.test.ts`.
- **Lessons:** clues that gave the answer fell from 280 (in 55 lessons) to 0, and questions with a repeated clue from 216 to 0, over one sampled attempt per lesson. `src/teach/clues.test.ts` checks two more seeds.
- **Narration:** 272 of 272 walkthroughs have a matching recording. Two were missing before and were recorded locally with the approved voice.
- **In the browser:** one full lesson and one full practice set played to the finish screen; 41 routes swept at 375 px for sideways overflow; the main screens looked at in 1280, 1024 and 375 px.
- **Not checked:** Safari, Firefox, real phones and tablets, screen readers, printing a paper, and school sign-in against the live service.
- **Fixed on the way:** fraction pieces had no visible dividers, typing examples could match the answer, and "rounded to 0 decimal places".


This supersedes older checkpoints. The latest user correction is global: papers must contain different reasoning types, not many numeric variants of the same template. The user has explicitly deferred exhaustive source verification in favour of implementation. Preserve short, complete wording, necessary mathematical figures, touch controls, one final check action, and Voice A.

Implemented: structure-first paper scheduling across all P1–P6 Standard and P5–P6 Foundation paths, numerical/answer-control aliases collapsed, topic balancing before strand balancing, honest short-topic repetition notices and size caps, deterministic version9 codes/resume. No repeated reasoning family is selected while an unused suitable family remains. Topic caps are soft; P1 can need four whole-number items to retain18 distinct families. Source-style composition uses twelve inventoried local paper references; it is not inferred from all2,406 papers.

Content: 613 activities, 407 paper configurations, 270 guided lessons. This update adds36 contextual/structured configurations across P1–P6,53 arithmetic configurations built from165 OCR leads (89 number-domain variants), and7 angle configurations from visually inspected source pages. These counts are not globally unique patterns. Source associations in the new batch remain unaudited; no new whole-paper coverage is granted. Existing worked steps, figures, answer controls, and school-session flows are used. Angle construction now draws an actual ray from pointer input, preserves it in drafts/review, and shows the completed labelled figure in solutions.

Validation:960/960 app tests; frontend build and289 SEO/redirect checks;9/9 school API tests. Representative seed37 papers at6/12/18 questions across P1–P6 had distinct inferred family keys for every slot and no future-grade skill tags. This is a bounded composition check, not a corpus-wide uniqueness or MOE-coverage result. Phone-width browser test drew115° directly, graded it correctly, then completed a six-type mixed P4 paper with one Check my answers action, resulting in6/6. The50,000-sample bank audit and code-bound source ledger were deliberately not refreshed for this release.

API version13 is deployed: source307dfe47fd2373b8c65c3e56d83fc2ddf2fa2b80, deployment appgdep_6aebd17352e08191836653eb20ca8009. Frontend release status is in .generated/release-status.json. Release checkout: /Users/poriasoujanya/Documents/GitHub/singapore-primary-maths-release; only the43 owned paper/content files plus their generated API shared copies were copied. The main source workspace has concurrent E2EE sync/offline work from another chat; that work was preserved and excluded from this paper-variety release. Build and test the release checkout for publication, avoiding concurrent dist writes in the source workspace.

Coverage remains incomplete: all2,406 PDFs are local/searchable; last full source snapshot at87cf0ef recorded12 complete inventories,10 strictly fully covered papers, and2,394 paper sets awaiting full conversion. Do not treat newly generated families, OCR extraction or references as fully reviewed/implemented papers. Global pattern uniqueness and complete MOE coverage are unknown. Continue adapting missing source patterns, with answers/steps and only essential figures, without claiming the entire corpus is done.

---

# Batch6 complete-paper and structured-answer release — 5 November 2026

925 app tests in 87 files passed, including six review regressions retaining every fraction/name option in repair, activity and marked-paper review. Production build and289SEO/redirect checks passed. The 311-configuration bank audit independently checked50,000 samples (29,334 distinct visible questions,20,666 repeats), zero failures. Integration checked31,100 canonical readiness/answer cases,1,600daily plans/9,600questions,288complete draft and marked-paper save/restores; zero failures. Nine API tests passed; Sites version11 is deployed with paper/session version8 shared code.

Browser verification on the built app: alternate valid factor-pair triples accepted; all six fraction-pair questions solved; the review keeps all four original fraction options. A reviewer found those options missing in completed views before this release; the fix now covers all three review states. Six-point line graphs were checked at360px. P1 singular wording corrected. API health returned contract 3 successfully. The follow-up fixes an older loss of multiple-choice alternatives in review; the active questions and grading were unaffected.

Source ledger:12complete inventories,10strictly covered papers,294verified source responses,3preserved ambiguities,232current implementation receipts,zero stale hashes/integrity issues. 2,394paper sets still await full conversion. These are finite programmatic and agent checks, not a claim of full corpus, MOE or classroom sign-off. Actual frontend deployment IDs are recorded separately in `.generated/release-status.json`.

The read-only arithmetic lead extractor passes nine fixtures. A full 116,085-region scan preserves exact parents and subpart spans in all 165 proposed slices; source coverage remains unchanged. The 11-response reuse queue from four papers is only a next-review queue.

---

# Current checkpoint — three more complete paper adaptations, 5 November 2026

This section supersedes older counts. Batch4 is live at `2f71d38da426f7894dd4310d338501620fef4d66` (GitHub run `41869065544`, build/deploy success). Live browser accepted the new whole/half-symbol pictograph answer. The exam-style paper completed 6/6 with one Check my answers click. The batch5 release is LIVE at `c163b658dcb26f7fc71527533d565cafd484b3e6` (run `41871463692`, build/deploy succeeded). `.generated/release-status.json` records actual production status.

**Current source:** 466 activities, 270 guided lessons, 260 paper task configurations. Batch5 adds complete original adaptations of Henry Park P1 Quiz1 (22 response units, 16 numbered questions, 35 physical answer/selection slots), Tao Nan P3 WA1 (15 units), and Rulang P5 WA3 (12 units, 9 numbered questions across two sections). These 49 configurations reuse the existing controls/figures and are not 49 unique mathematical structures. `batch5Catalog.ts` routes b5e/b5m/b5u. Paper/daily/paper-session versions are **7**; API shared code is synced. Source Q15 in Tao Nan asks for the older age: correct 30, key incorrectly24. Rulang's pail-key intermediate3.15 should read3.5; final0.7 is correct. The full source manifests retain both defects. Pail-bottle worked steps show the exact remainder; fractional tank scenarios include decimal volumes and preserve the shared dimensions across related parts. P3 reused-question explanations are rebuilt from their final worked steps.

**Verification:** 893 app tests in82files; build and289SEO/redirect checks passed. Independent bank:50,000 samples,26,549 distinct visible identities,23,451 repeated draws,zero failures across260 configurations. `node scripts/audit-paper-integration.mjs` additionally checked26,000 canonical response/readiness cases,1,600 daily plans/9,600questions, and288 complete draft+marked paper save/restores,zero failures. API9tests passed; its5session tests were rerun with new P1 equation/P3duration/P5fractional-tank IDs. Sites API **version10** is live, source `c256f4c55f5090c3f7db6ca6fd6835d7007cf4a0`, deployment `appgdep_6aeb61daaa04819197b03ed320d5baf1`. Health contract3 is separate. Built-app browser accepted1:40 for11:10–12:50.

**Source accounting:** all2,406papers/57,336pages remain local, searchable and losslessly staged. **Nine complete inventories; seven strictly fully covered papers;35 other partially reviewed papers;248 reviewed source response units,245 complete and independently verified,3 prior source ambiguities. 2,397paper sets await full conversion;2,399are not strictly fully covered.** Batch5 adds47net source units because P1Q11 andP3Q15 were already credited partial units. The whole-paper importer now reuses exact existing paper/question/page identity;4new fixtures verify reuse, new-unit creation, and rejection of ambiguous/page-mismatched identities. Earlier6batch4Upper receipts were refreshed after the practicePaper version dependency changed. Current ledger integrity issues:0. Full-corpus/global pattern uniqueness and complete MOE coverage remain unknown/unconfirmed.

**Active batch6:** agents own new `batch6Early*` (P2 Maha Bodhi Topical Review2, paper1ecd894b28a9aa05), `batch6Middle*` (P4 Tao Nan WA1), and `batch6Upper*` (P6 Raffles Girls WA1, paperd07175bcd190d819). These are not integrated/deployed/credited yet. Root has generalized existing bars/line renderer to fit six points, preserve four-point coordinates and cycle colours;10focused Picture tests pass. P4 will require a structured-answer control for fraction pairs, factor-pair triples and graph intervals. Do not publish unfinished batch6 files.

**Pending source inventories:** Tao Nan P2 Term1Revision includes six oral responses without spoken prompts in the PDF; do not invent or credit them. Tao Nan P4WA1 has a full19response inventory but14implementation gaps; do not count it as a converted paper. Their local manifests identify source evidence and gaps for subsequent work. Completed batch5 originals are in the usual app system, not public PDF downloads. Preserve the concise exam-paper layout, necessary figures, single finish/check action and approved VoiceA audio.

---

# Current checkpoint — faster reusable paper patterns, 5 November 2026

This section supersedes older counts. The exam-style UI release is live at `79f66175ae7285384f2759098ef8e6cb2ce42108` (GitHub run `41864270206` succeeded; live browser confirms the new setup). The next batch below is validated locally and being published. Consult `.generated/release-status.json` for the actual deployed commit.

Current source: **417 activities, 270 guided lessons, 211 rich-paper task configurations**. Batch4 adds 19 configurations across P1–P6: Early 6, Middle 7, Upper 6. These are configurations, not globally unique mathematical patterns. Paper, daily and paper-session generator versions are **6**. New figures are limited to necessary whole/half-symbol pictographs; the existing bar renderer has larger, spaced axis labels. Story givens remain visible context in activities, papers, print, narration and session identity. The six dollar MCQs now use canonical two-decimal answer strings matching their choice labels and preserve selected choices through actual generated-paper draft save/restore.

Validation: **879 tests in 79 files**, frontend build and all 289 SEO/redirect checks passed. Separate bank audit: **50,000 samples, 25,801 distinct visible identities, 24,199 repeat draws, zero failures** across 211 configurations. Integration: 21,100 generated response checks, 1,600 daily plans/9,600 questions, 288 complete paper save/resume checks, 206 grouping print/feedback checks, zero failures. All 9 API tests pass; Sites API **version 9** deployed successfully, source `f73d8d2a8b4d631f09fe4cdae6739d3a46047b24`, deployment `appgdep_6aeb5eb8ae248191917b0c954e2bf3c7`. Health contract version 3 is separate from deployment version 9. Two stale duplicate-question tests were corrected to include visible story context, matching runtime identity; no runtime grading change was needed. A separate agent reproduced this and found no further blocker in its bounded review.

Coverage is still incomplete: **all 2,406 papers are local/searchable/staged; six complete paper inventories and 37 additional partly reviewed papers; 201 manually reviewed source units, 198 complete and independently verified, 3 source ambiguities. Four papers are strictly fully covered; 2,402 are not. 2,400 paper sets still await full conversion.** Batch4 credits 39 source units (19 new configurations and 20 verified matches to existing templates). Partial receipts never claim full-paper coverage. Global unique-pattern count is unknown. Accounting: `.generated/reuse-release-accounting.json`; external append-only `coverage/ledger.sqlite`. Do not equate OCR extraction with implemented questions.

Next parallel work closes complete short papers using existing templates and small configurations. Agents own **batch5Early*** (Tao Nan P2 revision/Henry Park P1 Quiz1), **batch5Middle*** (Tao Nan P3/P4 WA1), and **batch5Upper*** (short upper-primary paper). These files remain excluded from this batch4 release until integrated and independently verified. Tao Nan P2 oral Q1–Q6 lack spoken prompts in the PDF and must remain explicit source gaps, not invented reconstructions. Henry Park P1 Quiz1 Q12 has only a numerical answer, no equation field; the corrected complete inventory will supersede the uncredited OCR proposal.

Preserve exam-style papers with concise text and only necessary figures, the single Check my answers flow, Voice A/af_heart, approved guided lesson recordings, and original questions with new numbers. Source PDFs/OCR must stay outside public assets. Do not claim complete MOE coverage.

---

# Exam-style reuse release — 5 November 2026

862 tests in76files passed; frontend build and289SEO/redirect checks passed. The former test requiring every question to have an illustration was replaced with a complete-visible-givens requirement, reflecting the user's explicit preference. PaperMaterials regression checks preserve every card label/value while omitting decorative SVGs; counting pictures, clocks and timeline givens remain. Bank audit:50,000 samples across192 configurations,24,724 distinct visible identities,zero failures. Integration audit:19,200 generated responses,1,600 daily plans,288 complete paper save/resumes,206 grouping print/feedback checks,zero failures. API shared code synced;9tests passed; Sites version8 deployed.

Browser: P5 rate paper `SGM5-P5S-6-RATE-J-Z2SGBJ` shows plain facts without decorative pictures. P2 b3e-three-card-subtraction displays all3 cards;873−761=112 accepted as alternate correct response. Final live proof/release status is in `.generated/release-status.json`; source-only tests are not deployment proof. Source ledger remains159 complete verified units plus3 ambiguities;4strictly covered papers, not complete corpus or MOE coverage.

---

# Six-paper response integration — 4 November 2026

833 frontend tests in 70 files passed; production build and 289 SEO/redirect checks passed. All 9 API tests passed after syncing shared catalogue and answer contracts. The six imported paper modules independently solved 52,400 finite variants; separate 50,000-sample bank audit had zero failures (172 configurations, 22,439 distinct visible identities). Integration audit passed 17,200 generated responses, 1,600 daily plans, 288 complete save/resumes, 206 grouping print/feedback checks. Source coverage is 127 complete units and three explicitly uncredited source ambiguities across six inventories; only four papers strictly complete. This is not complete MOE coverage or classroom validation.

Live finish-button hotfix: `1b4bd2f`, GitHub run `41858541812` succeeded. On a six-question P6 paper, the final screen showed one Check my answers control; clicking it produced 6/6 correct and worked solutions. Proof `.generated/live-paper-check-fixed-2026-11-04.png`. Earlier local browser tests covered incomplete confirmation/Keep working, alternate equations, typed number names, touch grouping save/reload and mobile P3/P4 pictures.

---

# Final content and usability expansion — 4 November 2026

The integrated source has 270 lessons, 248 activities and 42 original illustrated paper families (seven per Standard level). Curriculum rows now explicitly distinguish “Lesson available” from an extra “Practice activity”; these labels are not completion or full-MOE-coverage marks. Related lesson-to-practice links are labelled honestly, and new lesson answers are recorded separately from activity drills while preserving history, rewards and completion. Historical mixed aggregates are retained because bounded history cannot reconstruct them safely.

Seven audited generator/explanation defects were corrected: number-name ranges and typed writing, brackets, improper-fraction products, four-digit division bounds, division-fact selection, percentage equalities and rounded averages. Four new written-column lessons cover P1/P2 addition/subtraction with exchanges across zero. Checkpoints retain earlier digits while hiding the active answer. The approved Voice A library covers all 270 walkthroughs: 674 clips, 76.5MiB.

Final frontend verification: **706 tests in 61 files passed**, typecheck/production build passed, and 289 public-page/legacy-redirect checks passed. School API: 9 tests passed. Narration: 270-walkthrough asset check and 4 adapter tests passed. The 42-family audit checked 50,000 generated samples (17,581 distinct visible identities; 32,419 repeats; zero failures). Independent column tests checked 18,302 systematic/sample calculations. A separate scope-labelled audit independently solved 6,918 sampled lesson/activity items and checked 44,255 numeric worked equalities; unsupported content remains explicit in its report.

Phone-browser checks at 375 CSS pixels confirmed number-name lesson availability, correct carried units, borrowing through zero, warm-up answer checking, rejection of an unfinished column model and successful progression after completing the exchange. Earlier paper-flow checks remain valid. Browser verification is representative, not exhaustive across all items/devices. Final release IDs and deployment outcomes are recorded in CLAUDE-HANDOFF.md and the local release-status checkpoint.

The audit indexes 288 official numbered subpoints but does not claim full syllabus sign-off. All 2,406 papers/57,336 pages are searchable; OCR is a reference archive, not a fully reviewed/imported public question bank. See [the detailed audit](audits/content-syllabus-audit-2026-11-04.md).

---

# Usability repair and four-number addition — 4 November 2026

The screenshot of the P3 badge-transfer question identified a missing comparison target and an essential giving action hidden in a small caption. The question now names both children and presents the givens above a before/give/after model. Essential facts in other rich questions are also explicit. Fraction grids now completely partition their whole; subtraction pictures mark removed objects; angle diagrams label their actual givens; square pyramids include all four base vertices. The meaningful bundle-purchase range avoids trivial one-muffin cases.

Home and mobile navigation expose Daily practice, Create a paper and Learn. Paper entry opens setup with a separate Continue action; its full question picker is collapsed, and Previous/Next/Finish appear before the optional working pad. Question help can reveal a worked answer immediately. Lesson progression returns to earlier unanswered questions and keeps navigation ahead of the drawing pad. P1/P2 warm-ups use short child-readable instructions.

The student session cache callbacks no longer change on every answer, breaking a repeated pull/save effect loop. In-memory work survives unavailable storage. Resumed fraction/order drafts discard unreachable selections; zero-shaded answers are checkable; Next cannot advance twice from a stale question. Changed question semantics and papers have explicit version boundaries.

The new optional P1 four-number lesson follows p1s-as-06. It retains the same coloured counters while joining the first pair, third group and fourth group, with subtotal checks and original practice/challenges. There are 266 guided lessons; all 266 walkthroughs match approved Voice A narration, with 650 clips (73.5 MiB). Source-pattern provenance is internal and does not claim the source paper taught four-addend addition.

Browser checks at 375 CSS pixels verified the visible paper entry, no home overflow, P3 givens, answer persistence through Previous/Next, partial-paper confirmation, marking and worked solutions. The full frontend suite passed 658 tests in 53 files; the subsequent storage-fallback refinement passed eight focused flow tests. The API passed nine tests. Typecheck/build and 285-page SEO/redirect checks passed. The 50,000-sample paper audit passed with 16,537 distinct visible identities and 33,463 repeat draws. Production-browser verification confirmed the new Voice A narration reached picture four, a three-group attempt was rejected, and joining the fourth group unlocked the next step. Corpus extraction has finished for all 2,406 files and 57,336 pages; these remain unreviewed search drafts, not a fully imported question bank.

---

# Daily practice, fresh papers and continuation checks — 4 November 2026

The main frontend default suite passes **631 tests in 48 files**; the subsequent touch-counting fix passes **66 focused checks**, with full CI rerun on publication; the school API passes **9 tests**. The exhaustive 265-lesson recovery audit has a 30-second timeout because it repeatedly exceeded five seconds under CPU load; its samples and assertions are unchanged. Typecheck and the production build pass. SEO and legacy-path audits verify 284 canonical/redirect pages. All 265 continuous Voice A walkthroughs and 645 reviewed audio assets still pass the narration audit; the four narration adapter tests pass. Generated solutions without recordings use captions and step animation, never a device-voice fallback.

New content is 36 original illustrated families, six per Standard level, with 3–4 authored worked steps. Independent solvers checked 9,000 samples from 30 families and 2,880 P3 samples; a separate 50,000-sample run across all 36 families reported no failures and 16,609 distinct prompt/diagram identities. Repeated draws are counted separately. `PRACTICE-DESIGN.md` records source comparisons and limits. Automated agreement does not establish teacher review or exhaustive syllabus coverage.

Daily-plan checks cover all 1,600 addresses, topic introduction order, all baseline activities and 36 paper families, six-question resume, source-specific mistake repair and separate day completion. Fresh-paper tests cover all eight paths, supported topic/size combinations, deterministic codes, no repeats, answer/proof consistency and changed-generator rejection. Saved-attempt tests cover blank and partial responses, read-only marking, shared-device isolation, failed storage and cleanup.

Browser checks: Daily Practice at desktop and 320 CSS pixels, term/topic/day navigation through day 200, and six-question launch; paper generation, correct and incorrect marking, blank-question confirmation, reload retaining answer/position, P1 keypad, worked steps, and no horizontal overflow at 375 pixels. A complete production-build daily set recorded all six answers, exposed answer/step review, marked day 1 complete and recommended day 2. The simplified counting Watch screen fits at 375 pixels; continuous narration advanced from the first to the fifth picture and exposed its final discovery question. The underlying voice remains the approved Voice A. A development-only stale React context after hot updates was cleared by a full reload; the production build is separately checked.

Early-primary model changes reduced worked-example tables from 21 to 6 at seed 217, excluding challenge stages; question tables fell from 320/1,024 to 95/1,024. Remaining money/time tables are documented, not described as eliminated. Child-facing focus prompts cover all 57 P1/P2 objectives. Review/challenge distinct-question selection now runs on the actual chosen stage sequence. Challenge completion reports independent/supported/shown evidence separately from initial learning-check stars.

The live account service is Sites version 4, source `6880262d016fa6a603d6731d619d96cee684ef7f`, deployed successfully with the daily/paper catalogue. Frontend commit `990dbb72fe09e41a115da02009310e40965fa25c` passed GitHub Actions run `41819944126` and deployed successfully. Reference PDFs and OCR remain outside the deployed site; bulk OCR is a search aid with explicit unreviewed/answer-unverified flags. A final touch-counting pass adds native object buttons with order badges, reset and keyboard controls; mobile browser checks verified 45 × 54 px targets at 375 px, no horizontal overflow, reset and clean state on the next question. Crossed-out objects are not countable, and printed diagrams omit interactive markers. Missing-bag solutions show apples rather than multiple bags. No physical tablet, classroom or million-user load test has been performed.

---

# Calmer screens, a real challenge tier and no repeated questions — 4 November 2026

The user found lessons and most screens too chaotic to follow (for example, P1 ordinal numbers). Each release had added a helpful layer and none had taken one away, so a single warm-up question carried 21 controls, 163 words and a page twice the screen height. This release reorganises the lesson around one rule: **one screen, one job.**

**Lesson screens.** A slim top bar holds close, the lesson title over one continuous progress line, and sound; the "STEP 1 / 13" counter, the segmented track and the eyebrow are gone. The sidebar (mascot, phase list, "Today's idea", reassurance note) and the "how this step connects" paragraph above every card are removed; a small phase tag (Warm up, Understand, Try it, Check & remember) replaces them. Next is always in the same place, in a single bottom bar that stays on one row on phones. The picture walkthrough and the worked example used to show two forward buttons at once ("Next picture" inside the card and the lesson's Next below); the lesson's Next now appears only after the last picture or step. On the question card, the facet label ("Calculate directly"), generic captions, the picture key, the clue link and the separate help link fold into **one "Need help?" button**, which opens clues, worked steps, a smaller question, the earlier example and the picture key. The drawing pad appears only on question screens from P3, and the narration row shows only Play and Replay. On the P1 ordinal warm-up this took the screen from 163 words to 68, and from ten controls besides the number pad to six.

**Pictures young children can read.** Generated P1 and P2 warm-ups no longer open with a data table ("Equal changes · Position · Value"); they keep the picture-based opener. The ordinal lesson's worked example and questions use the same queue of children as its introduction instead of a ten-row table. Worked examples no longer repeat a step word for word, which affected every generated lesson. Number lines offer jumps of ten only when the line is long enough for them to be a real choice, so a 0–10 line shows just ±1; the movement model the tests search matches the buttons exactly.

**Home and practice.** The home page showed all 22 activities in a grid that filled 62% of the page; it now shows six with a "Show all" button, taking the page from 4,556 to 2,484 pixels and 87 to 56 controls. The practice game's header drops its long label and the "discovery trail / 0 of 8 explored" line, which repeated the counter and progress bar.

**Challenge problems.** Challenge mode used to replay the learning check. Every lesson now ends with three multi-step problems built on the strategies Singapore pupils are taught: units and parts, before and after, working backwards, keeping one quantity constant, remainder of a remainder, totals rather than averages, combining rates. 77 problem kinds, scaled by year (Foundation draws one year down): 11 kinds reach P1, 22 P2, 31 P3 and P4, 50 P5 and 36 P6. Each names its strategy, gives staged clues and a worked solution, and answers the classic trap with a reason ("That is how much Priya had after the gift. The question asks for the amount at first."). Challenge mode is the learning check followed by these problems; learning mode leaves them out, and the completion screen invites a pupil with two or more stars to take them.

**No question twice in an attempt.** Small parameter spaces meant that in 49.6% of lesson attempts a pupil met the identical question twice, across 221 lessons. A pass now builds each attempt's questions in order and redraws repeats; a question is the same when its text, picture and answer match. Repeats fell to 9.8% of attempts, in 32 lessons whose generators genuinely have only a few questions (naming shapes, comparing an angle with a right angle, ordinal positions).

Verification: 548 tests in 39 files pass, typecheck and the production build pass, and the SEO and redirect audits verify 284 pages. A new suite generates 265 lessons × 24 seeds × 3 challenge problems and checks every one is answerable, has a strategy, clues and steps, and never accepts a trap answer; it also re-solves 24 problem kinds independently from the problem's own wording and finds agreement. It caught three generator defects that are now fixed: a trap equal in value to the answer (2/4 against 1/2), two traps of equal value that could not be told apart, and a litres answer with three decimal places. In the browser, a P6 ratio challenge was completed with trap answers, a clue and the step-by-step help, and the P1 ordinal lesson was followed from warm-up to practice at 1024 and 375 pixels without horizontal overflow.

Limits: no teacher has reviewed the challenge problems. Data tables remain in 22 P1–P2 worked examples and about 28% of their questions; each needs a picture designed for its question type. The "What should we look for?" questions are still worded for adults in places ("Before naming a position, what must we agree on?"). Missions, the Learn index and the school pages have not yet had the same declutter.

---

# Child-focused walkthrough repair — 4 November 2026

The user identified confusing explanations as the main problem. P1 counting now keeps all 32 counters on screen, gathers ten at a time, and includes an optional count-along from one to ten. Three-number addition joins 2 and 3 before adding 4; an optional make-ten example comes afterwards. The new joining model keeps waiting groups visible and retains counter identities through the movement. Mobile overflow and a CSS override that prevented counter movement were found and repaired in browser checks.

The P1 three-addend worked example pauses for 1 + 4 = 5, then 5 + 3 = 8. Browser checks entered 8 too early and 5 at the final question, confirmed distinct corrective feedback, then completed each answer. The hands-on stage rejected stopping after two groups and accepted all three. The new practice activity was solved through its three group buttons; its solution used the actual question values (5 + 5 + 4). All 199 activities now recommend teaching for an exact skill match, including the 35 previously missing direct links. All 265 lessons have picture explanations, coached worked examples and guided question stages.

Voice A remains selected. The two rewritten lesson walkthroughs and their coached steps were regenerated. The manifest audit covers all 265 walkthroughs and 645 approved MP3 assets (73.0 MiB); every header was decoded with libsndfile and duration matched within 0.2 seconds. Arbitrary generated practice solutions remain caption-only unless a recording exists.

Current browser verification: the complete five-picture counting narration, count-along completion, three-addend prediction and corrections, guided picture steps, interactive joining and worked-question pauses; 320- and 356-CSS-pixel phone widths and 1280-pixel desktop width without horizontal overflow on the revised walkthrough. Motion-enabled counter transitions and keyboard-accessible buttons were checked. No physical tablet or classroom test was performed. Earlier four-picture/counting-column screenshots below describe the superseded version.

The official October 2025 MOE content tables were compared with the map. This established the specific P1 requirement and inventory, not full subpoint-level validation. `SYLLABUS-AUDIT.md` records remaining checks. Coverage indicators now inspect actual lesson components and explicitly distinguish inventory from verified syllabus coverage.

# Adventure redesign and balanced expansion — 4 November 2026

New work adds 48 four-round missions (six per Standard level and six in each P5/P6 Foundation path), a 23-tool lab, unified progress, finger/pen/mouse scratchpads, counted-firefly marking, sound effects and reduced-motion controls. Mission tools validate editable fields against regenerated givens. Duplicate learning events are ignored; the school API batches event lookups rather than issuing one query per event. Passports include mission working, and school sign-out clears local mission/lesson drafts.

The shared explanation builder had copied an explanation of 47 into a picture showing 32. It now derives fallback reasoning from the actual picture; a regression check covers the mismatch. Existing curriculum content and deterministic question generators remain in place.

Browser checks covered a complete eight-question counting activity (including a wrong answer), a four-round mission with hint/reload/resume, mission progress, a P6 algebra balance solved using equal operations, lesson warm-up feedback, and all 23 Math Lab screens at 320 px without horizontal overflow. A pointer-drawn scratchpad stroke enabled undo. Home, lesson and walkthrough layouts were checked at phone and desktop sizes. These are representative journeys; automated generator/model checks cover the full catalog. No physical iPad test, qualified teacher review or million-user load test has been performed.

**Validation:** all 541 frontend tests in 38 files pass, plus four premium-narration adapter tests and eight school API tests. Typecheck and production build pass; the SEO audit verifies 284 pages and the URL audit verifies 284 legacy redirects. The latest dependency audit reports no known vulnerabilities. The final full run used one worker and a 30-second default test timeout. The exhaustive generated-question and 10,000-plus-model rendering checks allow 90 seconds because earlier runs exceeded 30 seconds under host load; their samples and assertions are unchanged. The lesson catalogue remains a lazy-loaded 654 kB / 204 kB gzip chunk, above Vite’s advisory threshold.

**Voice status:** the user subsequently selected Voice A (`af_heart`). All 265 lesson walkthroughs have approved continuous Voice A recordings with timed picture cues. The library contains 645 MP3s (73.0 MiB), fetched only on play. Every file's MP3 header and encoded duration was verified; the asset audit validates all manifest paths, durations, increasing cues and full walkthrough coverage. The app has no device-speech or downloadable speech-model fallback. Dynamic questions without recordings retain captions. The optional ElevenLabs adapter remains mock-tested only.

**Second experience pass:** the Watch player now uses a focused picture-first layout, compact playback, chapter navigation, touchable place columns, an expandable transcript and model-derived discovery questions across all six levels. The guided player reuses the scene and puts playback below the picture. Phone headers and journey navigation are compact; repeated introductory text is omitted. Home links See it / Build it / Try it to the same lesson and practice activity. A further P1 prediction mismatch (question about 47 over the picture of 32) now derives its quantities from the pictured model, with a regression check.

Browser-observed in this pass: Voice A played the P1 four-picture walkthrough from start to finish; tapping the tens column displayed 3 × 10 = 30; a wrong discovery choice allowed retry and the correct 32 choice showed the matching explanation. The linked guided lesson retained its saved warm-up, presented the corrected prediction and reached the new picture-first explanation. Narrow-panel screenshots and DOM overflow checks were used; viewport tests do not establish physical touchscreen-device compatibility.

**URL:** `/singapore-primary-maths/` is the new local and build base. All 284 previous public paths receive redirect pages that preserve hash routes and query strings. Public titles, metadata and branding use Singapore. Existing storage and API identifiers are intentionally retained. Hosting migration is prepared in the isolated `singapore-primary-maths-redesign` worktree and is not deployed.

## SEO verification — 4 November 2026

A live HTTP audit checked all 284 maths sitemap URLs: every page returned 200
without a redirect, had a matching canonical URL, a unique title and description,
one H1, readable HTML and no indexing block. Two nonexistent paths returned 404.
Shortened lengthy search titles and descriptions while retaining the complete
curriculum titles and lesson content. The production audit additionally verifies
mobile viewport metadata, page language, structured-data fields, sitemap parity,
local assets/links and reachability of every public guide from the homepage.

Google's live inspection successfully fetched the sitemap, but its Sitemaps
report still said “Couldn't fetch” on 4 November. That report and indexing/ranking
remain unconfirmed; passing these checks does not establish Google acceptance.

# Search visibility — 4 November 2026

The build now renders the existing teaching catalogue as 265 public lesson guides, eight year/track pages, nine topic directories and one lesson index. The homepage has a readable public directory. All 284 canonical maths URLs enter the XML sitemap; root robots.txt advertises it, and the host's existing public-page sitemap includes the same pages. Each reading page has its own title, description, canonical URL, Open Graph metadata, LearningResource/CollectionPage data and breadcrumbs. Lesson explanations and diagrams come from the same source as the interactive app; no accounts or pupil data are rendered.

Validation: 443 existing tests in 28 files pass; typecheck and production build pass. The build audit verifies every local link and asset, metadata, JSON-LD parsing, one H1, unique titles, canonical URLs, sitemap coverage and reachability from the homepage. The existing host sitemap generator accepts all 284 maths URLs. Browser checks covered the equivalent-fractions reading page and its diagrams at a narrow viewport, the link into the working interactive lesson, and hiding the public directory during a lesson. Search indexing and ranking remain external outcomes, not established by these checks. The existing large Learn bundle warning remains; static reading pages do not load the app JavaScript.

SEO publication uses a separate checkout at `/Users/poriasoujanya/Documents/GitHub/soujanya-math-seo` to preserve concurrent interface work. The authoritative working folder retains the same SEO additions.

---

# Less repetition, more objective-specific teaching — 4 November 2026

A duplication and consistency audit of all 265 lessons, and the repairs it prompted. Counts below come from the same measurement script run before and after the work.

**Warm-ups now test the lesson's own prerequisite.** Every lesson opened with one of ten fixed questions: 262 warm-ups drew on 30 distinct prompts (88.5% repeated), and "A full ten frame holds one ten" opened 49 lessons. Worse, the question rarely matched the grade: the P6 circle lesson began with "How many little squares cover this rectangle?" and the P3 durations lesson with "Eight counters are here. Three are crossed out." The syllabus map already records each objective's prerequisite, so `build/warmUp.ts` now generates the warm-up from that earlier objective's own topic, picking the lightest of six candidates so the warm-up stays gentler than the lesson. The P6 circle lesson now opens with a P5 composite-area question, and the P3 durations lesson with "Convert 1 min 11 s to seconds". Repetition fell to 18.9%, and every one of the 265 answers verifies. Syllabus order is not difficulty order, though: within a year a mental-method objective follows the written method it simplifies, so the P3 two-digit mental lesson was briefly opening with 613 − 21. A guard now keeps the general starting point whenever a same-topic arithmetic warm-up would be more than twice the size of the lesson's own numbers. Of the 252 generated lessons, 227 open with a warm-up built from their prerequisite; 15 have no mapped prerequisite (the first objective of a topic) and 10 are held back by the guard, and those 25 keep the general starting point. The 13 hand-written lessons and the 10 reference lessons keep their own authored warm-ups.

**Each objective has its own expected misconception.** 284 misconceptions drew on 48 distinct texts (83.1% repeated), and they were attached by topic rather than objective, so a fraction-addition warning appeared on 37 lessons including ones not about adding fractions. All of them were labelled "A tempting shortcut". `depth/catalogue/pitfalls.ts` now names and corrects the error each objective actually provokes, with a worked instance: "Writing a time past sixty — Count on to the next hour, then add what is left. 9:45 plus 30 minutes is 10:15, never 9:75." Distinct texts rose from 48 to 162, repetition fell to 43.0%, and no lesson still shows the generic label. The residue is mostly legitimate: the same objective recurs across grades and across the Standard and Foundation tracks.

**Sharper "What should we look for?" questions.** The notice question fell through to a topic-wide default for many lessons, so 14 multiplication and division lessons all asked "What makes multiplication and division a useful pair?", from P1 equal groups to P4 long division. 22 objective-specific questions were added across multiplication and division, volume, whole numbers, addition and subtraction, graphs, fractions and percentage, covering 69 lessons. Distinct questions rose from 87 to 107.

**Consistency repairs.**
- 27 objective titles were missing the commas in their lists, and they appear as lesson titles throughout the app: "Use hundreds tens and ones" is now "Use hundreds, tens and ones", and "Recall the 6 7 8 and 9 multiplication tables" now reads "Recall the 6, 7, 8 and 9 multiplication tables". Five builder rules matched the old comma-free wording, so they were widened; a before-and-after snapshot of all 265 lessons confirmed no teaching content changed branch.
- Mixed-number questions gave improper-fraction answers: "Calculate 2 1/2 + 2 5/6" expected 16/3, against an objective called "Add and subtract mixed numbers". These now answer 5 1/3, and the improper form is still marked correct. 10 questions were affected; "Write 1 1/2 as an improper fraction" correctly still expects 3/2.
- Four-digit numbers appeared both as "6,908" and as "8084" in the same grade. A single rule in `gen.ts` now writes four digits plain and uses commas from five, matching the dominant usage and MOE practice.
- 13 visible strings used straight apostrophes where the app otherwise uses typographic ones (1157 of them), including "Let's practise" and "We aren't adding". One test asserted the old spelling and was updated.

Verification: 443 tests in 28 files pass, typecheck and production build succeed. A check confirms no arithmetic warm-up is now heavier than the lesson it opens. In the browser at phone width with no console errors and no horizontal overflow, the P6 circle and P3 durations lessons were opened and their new warm-ups answered and marked, and the new misconception was read in the adult guide.

Limits: this is a repetition and consistency pass, not new teaching material, and no qualified teacher has reviewed the new text. A generated warm-up tests the mapped prerequisite, which is occasionally a multi-step problem rather than a quick recall; the mapped objective, not a teacher, chose it. Explanation picture frames (53.1% repeated) and lesson hooks (47.2%) were measured but not addressed, and 55 notice questions are still shared by more than one objective. The Learn bundle is now 772 kB (238 kB gzip), still above the build's 500 kB warning.

---

# Independent-learning support and app review — 19 September 2026

This release publishes the independent-learning work that was on disk but not yet documented, together with a review of the latest app against the five-area rubric.

**What the release adds.** Every question now has a “Help me with this” menu with up to three routes: *Show me how to start* (one step at a time), *Try a smaller question* (a building block, then back), and *Revisit the worked example* (a clearly labelled replay of the earlier solution, one step at a time). The question and the pupil's answer so far stay visible, and “Back to my question” returns focus to the answer box. After two wrong tries, a short “Let’s make this smaller” suggestion offers the next useful step. Every model has a “Read this picture” key explaining its words and symbols (for example, that 2x means two equal bags, not 2 + x), with read-aloud. In “Teach it back”, a pupil who needs more practice can walk through the same picture again. The ten reference lessons gain a “Choose a first step, then try it” bridge: a reasoning choice, then the same idea in a changed situation (a bus instead of counters, a circle instead of a strip, notebooks and delivery instead of bags), with a note on what the picture's objects stand for. Those ten lessons move to revision `…-v6`, so their unfinished drafts restart once.

**Verification.** Typecheck and production build passed. All 443 tests in 28 files passed in a full run with one worker, including 10 new independent-learning checks. In the browser, at 390 CSS pixels with no horizontal overflow: the P6 algebra reference lesson was followed from warm-up through prediction, the balance activity (a one-sided change is rejected with a specific message), the four-picture explanation, “Teach it back” and the new bridge. A wrong bridge answer got targeted feedback, the worked-example replay returned to the question with the earlier answer still in the box, and a correct answer after help showed “You got there”, not “Right first time”. A generated P3 lesson on start and finish times was followed from warm-up to guided practice. The home page, the Learn catalogue (search, topic filters, previews) and the lesson layout at 1280 pixels were also checked.

## Rating against the rubric

| Area | Previous | Now | Main evidence |
|---|---:|---:|---|
| UI and mobile usability | 8/10 | 8.5/10 | No horizontal overflow at 390 px on the pages checked; four clear lesson phases; help keeps the question in view and returns focus; desktop journey sidebar; catalogue search and filters. Held back by long phone pages when help, picture key and solution are all open, and a 736 kB (225 kB gzip) Learn bundle for first loads on slow phones. |
| Strongest teaching lessons | 8/10 | 9/10 | The P6 algebra reference lesson links a matched warm-up, a prediction with reasons, a balance where a one-sided change fails, the same example explained in four pictures, “Teach it back” with a model explanation only after an attempt, and a bridge to a changed context. Not yet trialled with pupils or reviewed by a teacher. |
| Teaching quality across the whole catalogue | 7/10 | 7.5/10 | All 265 lessons now have a hands-on activity and “Teach it back”, and every question has picture keys and the new help. But 186 of 204 P3–P6 lessons open with one of ten generic P1-style warm-ups (the P3 durations lesson starts with “8 counters, 3 crossed out”), and 128 of 265 worked examples show only a table rather than the lesson's picture model. |
| Exercises and feedback | 8/10 | 8/10 | Clear help routes, saved work, honest scoring and targeted feedback in the reference lessons (“Twelve belongs to both bags together…”). In the generated time lesson, all four classic errors tried got generic feedback: 13:95 and 15:45 for 14:50 − 55 min, and 14:155 and 15:35 for 14:35 + 120 min. |
| Learning unfamiliar topics independently | 6.5/10 | 7/10 | Picture keys, read-aloud, a smaller question, a worked-example replay without losing your place, and next-day reviews make self-study more realistic. The first-step-then-transfer bridge is in only 10 of 265 lessons, and the warm-ups do not diagnose missing prerequisites or send a pupil to an earlier lesson. |

Average: 8.0/10, up from 7.5.

**What would raise each score next.** (1) Replace the generic warm-ups in the 186 upper-primary lessons with one grade-appropriate prerequisite question each, and link a missed warm-up to the earlier lesson that teaches it. (2) Give the 128 table-only worked examples the lesson's own picture (timeline, bar model, place-value chart). (3) Add the time errors above, and measure feedback coverage by plausible wrong answers rather than by question. (4) Extend the first-step bridge beyond the ten reference lessons. (5) Split the Learn bundle by grade. (6) Have a qualified teacher review a sample, and run a small pupil trial before claiming learning gains.

Limits: this is one reviewer's structured judgement from representative browser journeys and catalogue counts, not an exhaustive device test or classroom evidence.

---

# Connected teaching, explanation and reliable learning evidence — 19 September 2026

This release preserves the 265-lesson catalogue and strengthens ten reference lessons across P1–P6. Seven receive coherent prediction–model–explanation–worked–variation sequences; the previous three depth lessons gain targeted explanation and transfer prompts. Every lesson now has a “Teach it back” pause tied to its actual worked question, before the learning check. Spoken/drawn/optional written explanations are compared with an example and are explicitly unmarked. See TEACHING-QUALITY.md for the reference list, design basis and human validation still needed.

Question work now persists synchronously: typed answers, wrong tries, clues, teaching steps, alternate methods and recovery use survive question navigation and reloads. Three stars require all check answers correct on the first try without optional help; two require at least 60% correct. Weak checks/reviews are due again the next day. Completion distinguishes independent answers from corrected/assisted answers and shows a path back to the lesson after a weak challenge. Historical rewards are preserved. Removed two exploration/prediction XP messages that did not correspond to recorded XP.

New mobile fixes: bond pictures visually mark the part taken away; large buttons move counters; balance pans grow with their counters instead of overlapping earlier content; ratio bars fit a phone while using the same unit width in every row; changing questions scrolls an off-screen prompt into view. Adult guides are available to guests, use readable model names, describe the actual facets in the lesson, and offer an observation rubric.

Validation: all 431 tests in 27 files pass in a full run with one worker and unchanged test timeouts. Nine new checks cover catalogue-wide reflection placement, ten reference sequences across six grades, reachable actions, deliberate variations, fraction/decimal relationships, saved unfinished evidence, stricter scoring, next-day weak reviews and relevant upper-primary prerequisites. The final prerequisite refinement passed 34 focused checks in four files, including all lesson generation and coherence checks. Earlier parallel execution exposed two outdated content assertions (corrected to respect the new authored sequences) plus host-load timeouts; the complete serial run passes. Production build/typecheck pass. The Learn bundle remains large (approximately 710 kB, 218 kB gzip); this pass does not solve that download-size limitation.

Observed browser QA, using local guest progress:
- P1 number bonds: readiness → hook → prediction → hands-on → all explanation frames → worked turns → all three guided questions → explanation/comparison/self-reflection. Numbers and part colours remain linked. The taken-away part is visibly annotated.
- Entered an incorrect answer, opened a clue, switched away/back, then reloaded. The answer and clue remained. Correcting it displayed “You got there,” not “Right first time.”
- The explanation model answer stays hidden until the pupil reports an explanation attempt. Both self-reflection choices enable continuation without awarding a mark. Optional typed explanation stays on that screen only.
- Final readiness check: P6 now opens with two equal bags sharing twelve, rather than counting two plus three. The P2–P5 reference lessons likewise check relevant earlier skills: equal groups, fraction notation, tenth/hundredth exchanges and equal sharing.
- P6 algebra: completed all five challenge facets, deliberately corrected one wrong answer after navigating away/back. Completion showed 4/5 first-try without help, two stars, a next-day review and a working “Learn this idea step by step” destination.
- At 320 CSS pixels, the algebra guide initially revealed overlapping counters. After the fix, measured pan bounds lie inside the scene and the screenshot shows clear separation from the previous model.
- Raised a ratio bar to 9 units against 2. At 320 pixels every unit measured the same width (25.55 px), with no page overflow. Checked the desktop layout at 1280 pixels too.
- Reflection checked at 320 and 390 pixels; completion at 390. No horizontal document overflow in those inspected states. These are representative browser journeys, not an exhaustive device or classroom evaluation.

Publication of the main pass: `a0f14dd`, GitHub Actions run `35421934021`, successful build and deployment. The prerequisite refinement follows this commit.

Revisions now end in `2026-09-19-v5`. Incompatible unfinished sequences start at the new first step with an explanatory message. Previous completed checks and earned rewards remain.

---

# Lesson browsing, worked feedback and fraction arrangements — 19 September 2026

This pass preserves the expanded 265-lesson catalogue and its hands-on activities.

- Learn now has grade-scoped search, topic filters with counts, concrete example previews, an empty-search recovery, and a continue card for a compatible saved attempt. Reviews follow the selected grade/path. Rewards are available in a collapsed section so lessons are easier to reach.
- Lesson orientation uses four short phase labels. Goals and previous-example recaps can be opened when needed; duplicate introductory text is suppressed. Question navigation has numbered, wrapping touch targets. Reduced-motion preferences are respected.
- Worked examples retain wrong answers and explain relevant mistakes. Generated examples reuse their existing misconception bank when the pause asks the same question. Intermediate/custom pauses can supply their own hints and mistakes. The pupil can request a clue or reveal an answer; revealing is not praised as solving. Read-aloud excludes an unrevealed equation, and equivalent numerical answers are acknowledged explicitly. Fraction/time/text answer fields use appropriate keyboards and format guidance.
- Single-strip fraction investigations (up to 12 parts) and the P2 fraction exemplar let pupils toggle individual pieces, including separated pieces. Transfer questions vary the arrangement in strips and circles. Comparison/equivalence walls retain contiguous shading because they compare lengths. Completed explorations no longer show a stale success message beside a reset or altered model.

Validation: production build and typecheck passed. The full 423-test run (26 files) had 419 passes and four timeouts while the host load average was 56.67; no assertion failed. All four timed-out checks then passed with unchanged time limits, in isolated runs: catalogue safeguards (9 tests) and lesson generation, activity generation and model rendering (14 tests). Thus all 423 checks passed across these runs. Seven new checks cover search, hidden-answer speech, worked misconceptions, answer formats, reversible individual selections, varied fraction arrangements and accessible/read-only model rendering.

Browser QA: P2 search; empty-search reset; P5 Foundation and P6 Standard filtering; compatible lesson continuation; P2 fraction notation from warm-up through explanation and exploration into a worked example. Two separated pieces failed the target, three succeeded, and keyboard selection worked. In the worked example, `2/10` remained visible with a denominator-specific explanation; equivalent `1/6` was accepted for `2/12`. P6 algebra feedback correctly explained that `45` in `5x + 6 = 51` is the value of `5x`, requiring division by 5. Layouts inspected at 320, 390 and 1280 CSS pixels. These are representative browser journeys, not an end-to-end classroom audit of all lessons.

Limits: content still needs qualified-teacher review. Existing fraction walls still shade contiguous lengths; only individual-piece investigations offer free arrangements. The Learn bundle remains above the build's 500 kB warning threshold (about 665 kB, 204 kB gzip).

---

# A hands-on activity in every lesson — 19 September 2026

All 265 lessons now include a hands-on activity (122 before). The 139 new activities are in `src/teach/depth/catalogue/activities.ts`. Each one practises its own lesson's objective with fixed, friendly numbers, and is used only where the picture sequence and the topic's own model did not already provide an activity.

- **Whole numbers**: number names, comparing and patterns on number lines (reach “seven hundred and thirty-one” from 700; continue 3410, 3420, 3430 with two +10 jumps). Odd and even: share 13 between 2 friends and see the one left over.
- **Addition and subtraction**: take 4 of 12 away, split 8 into 5 and 3 on a number bond, make 10 ≠ 8 equal on a balance, and mental jumps including compensation (2436 + 27 as +30 − 3; 83 − 29 as −30 + 1).
- **Multiplication, factors and multiples**: 6 rows of 10 for 60 ÷ 10, 8 × 6 before the addition in 5 + 8 × 6, a 12 by 12 area model for two-digit multiplication, and groups of 6 until the total is also a multiple of 8.
- **Fractions**: equivalent strips (1/3 = 2/6, 1/2 = □/8, 2/3 = □/12), a fraction of a set by sharing, 3 × 2/5 and 2 × 1 3/4 on strips, and 2/3 of 3/4.
- **Decimals**: comparing and rounding on the hundred grid (0.47 and 0.5; 0.36 to one place; 2 ÷ 3 to two places), exchanges on the place-value chart (0.38 + 0.05; 0.52 − 0.07), digit shifts (4.2 ÷ 100) and conversions (3 m 45 cm; 1 kg 250 g).
- **Measurement and time**: comparing lengths, masses and volumes; 350 ml on a litre grid; compound units on number lines; one hour and half an hour later; 90 and 75 minutes; finish times across the hour; 24-hour times through am and pm.
- **Geometry**: angle facts on the protractor (straight line, around a point, vertically opposite, triangle sum, isosceles, parallelogram and trapezium), squares, joined rectangles, matching triangles for base, height and area, cuboids for volume, tank water, missing heights and cube roots, and radius and diameter.
- **Data, percentage, rate and algebra**: picture-graph and bar-graph scales, table differences and missing values, line-graph changes, pie-chart shares, 25% blocks that rebuild a whole, a 25% discount, sharing a total to find a rate, groups for a total cost, and balances for x + 3 = 8, 3x + 2 = 14, 2x + 3x = 15 and x = 4 in 2x + 1.

Also fixed: the ten-frame warm-up said “One full row is a ten” beside a picture whose note says each row holds five; it now says a full ten frame holds one ten. The odd-and-even lesson now warms up with pairs (two equal rows) rather than place-value tens.

Verification: a new test requires an activity in each of the 265 lessons and checks that every written activity appears in its lesson rather than being replaced by another. The existing lesson tests prove that each goal starts unmet, uses valid model states and can be reached with the on-screen controls. Before the final two text edits, 416 tests in 25 files passed and the production build succeeded. After those edits the tests were re-run while the machine was overloaded (load average 20 to 108): every failure was a timeout with no failing assertion, and the slowest test passed on its own in under 10 seconds. The user asked for the release to be pushed without waiting for another run. Commit `a7017d4` was then pushed to `master` without force, and GitHub Actions run `35407593625` ran the full suite on the final code: 416 tests in 25 files passed, the build succeeded and the site deployed. The live `screens` chunk contains the new activities and revision, and no longer contains the old ten-frame wording. In the browser, nine activity types were completed end to end at step 5 of 12 with no console errors: sharing 13 between 2, 2436 + 27 on the line, 2:30 am to 14:30, 5x = 15 on the balance, 2 × 1 3/4 on strips, 0.38 + 0.05 with an exchange, a bar with a scale of 5, a cuboid's missing height, and taking 4 from 12.

Limits: the activities are fixed examples rather than generated per attempt, and no teacher has reviewed them. Some models are stand-ins: a strip for a pie chart, ratio blocks (labelled “units”) for a bar graph, and counters for differences. The triangle model is drawn at a fixed size, not to scale. The lesson revision is now `catalogue-depth-2026-09-19-v3`, so unfinished drafts restart once. The on-demand `screens` chunk is now 656 kB (201 kB gzip). The whole-catalogue tests in `support.test.ts` now allow 30 seconds, like the other whole-catalogue tests.

---

# Grade-by-grade content pass — 18 September 2026 (round two)

A per-grade audit of the generated lessons found four weaknesses shared by every year, and one generator bug. All are addressed here.

- **“Read a picture or model” questions now need the picture.** For about 45 question types the prompt had stated every number, so the picture was optional (91% of these questions in P6 Standard, 20–49% elsewhere). The numbers now live in the model and the prompt does not repeat them: “Round the middle number to the nearest thousand” beside 16000 | 16813 | 17000, a clock face for 24-hour time, fraction strips for equivalent fractions, a hundred grid with its sum hidden, a level balance for x, ratio bars for shares, tables for conversions, factors and prices. Models never print the answer.
- **Word problems are situations.** Templates such as “A science notebook records this measurement. Calculate 56 ÷ 4, rounded …” became juice shared among jugs, a stopwatch and scoreboard, pizza slices in simplest form, two children colouring equal strips, a baker's slices as a mixed number, a fish tank in cubic centimetres, a cycling path or a bag of rice to convert, and a survey with one missing count.
- **More misconceptions for the weakest question types**: the 100-minute hour on clocks (10:55 + 20 minutes written as 10:75; 12:05 − 65 minutes as 11:40), am kept past noon, 24-hour writing (forgetting to add 12, adding 12 to a morning hour, one-digit hours), pie slices (reading everyone else, assuming equal slices), fractions (dropping the denominator, subtracting the smaller numerator instead of exchanging a whole, multiplying only the whole number of a mixed number), decimals with equal decimal places (dropped exchange, smaller digit from larger), money with notes and coins, and ratio, volume and root errors.
- **Fraction generator bug fixed.** Addition and subtraction always used numerator 1, so P2 “add and subtract like fractions” only asked 1/d + 1/d or 1/d − 1/d = 0, and P3–P5 only added unit fractions. Numerators now vary (5/12 + 7/12, 11/12 − 8/12), sums stay within one whole where the syllabus says so, differences are never zero, and P2 prompts keep their like denominators.
- **Hands-on activities matched to objectives**: 122 of 265 lessons (82 before). The clock, ruler, rectangle builder, cube solid, protractor, line tool, array, balance, place-value chart and counters are used only where they practise the objective's own relationship, and a ratio-bar activity was added for P6 ratio. Every goal is proved reachable with the controls on screen.
- **Foundation scaffolding.** P5 and P6 Foundation guided practice now starts with a smaller-number version of each question, keeping an even easier one for “I still don't get it”; independent practice returns to full size.

| Path | Activities | Targeted feedback | Easier retry of the same kind | Visual that needs no picture | Bare-calculation word problems |
| --- | ---: | ---: | ---: | ---: | ---: |
| P1 | 4 → 15 | 88% → 90% | 74% | 20% → 9% | 4% → 0% |
| P2 | 10 → 11 | 88% → 92% | 79% | 26% → 12% | 22% → 3% |
| P3 | 6 → 13 | 88% → 91% | 73% | 46% → 6% | 25% → 3% |
| P4 | 14 → 20 | 87% → 91% | 74% | 37% → 3% | 26% → 0% |
| P5 Standard | 9 → 11 | 88% → 91% | 81% | 46% → 6% | 6% → 3% |
| P5 Foundation | 11 → 17 | 84% → 88% | 75% | 46% → 3% | 22% → 2% |
| P6 Standard | 4 → 10 | 82% → 83% | 69% | 91% → 5% | 22% → 4% |
| P6 Foundation | 11 → 12 | 83% → 83% | 68% | 49% → 5% | 14% → 0% |

Activity counts are for the 252 syllabus lessons; the 13 broader lessons already had activities. CATALOGUE-COVERAGE.md is regenerated from the catalogue.

Verification: 415 tests in 25 files pass and the production build succeeds. New checks require picture-dependent prompts for the listed question types, reject the old bare-calculation story templates, require at least six lessons with activities in every year, and pin the new misconceptions by value (01:41 for 1:41 pm, 10:75, 11:40, 2 2/4 for 3 1/4 − 1 3/4, 2.32 for 2.18 + 0.24, 94 for $4 and 90 cents). In the browser, the P4 rounding check answered question 1 and showed the picture-only question 2 described above.

Limits: the lesson revision remains `catalogue-depth-2026-09-18-v2` (first published with this release), so unfinished drafts from the previous release restart once. The on-demand `screens` chunk is now 607 kB (186 kB gzip). Every earlier limit still applies: no teacher review, no classroom evidence, and misconceptions drawn from general knowledge rather than Singapore classroom data.

---

# Question support rebuilt around real misconceptions — 18 September 2026

The generated lessons' help content was rebuilt. Previously one function attached the same kind of help to every question: wrong answers came from four arithmetic rules (so “50% of 120” listed 120.5), “I still don't get it” asked a definition question, “Show me another way” was the same generic method on 1,616 of 1,780 occasions, and reasoning items were two-option questions with fixed stems.

New modules in `src/teach/depth/catalogue/`:

- `facts.ts` recognises what each generated question asks (about ninety question types, from place value and rounding to percentage change, ratio shares, durations, triangle area and graph reading) by matching the families' sentence templates.
- `mistakes.ts` computes the wrong answers children actually give for that situation, each with a specific explanation: 52 − 27 = 35 (smaller digit from larger), 47 + 38 = 75 (dropped exchange), 5.4 + 3.47 = 8.51 (tenths read as hundredths), 570 × 3 = 1570 (only the 500 multiplied), 9:45 to 10:15 = 70 minutes (hour treated as 100 minutes), 21 in 1 : 2 : 4 shared as 7 (equal shares instead of units), a ruler read from 1, the other protractor scale. A plausibility filter rejects answers no child would give (non-integers from whole-number questions, negatives, absurd magnitudes).
- `strategies.ts` supplies genuinely different methods worked with the question's own numbers (count up for subtraction, round and adjust, 10% blocks or a fraction for percentages, the percentage you pay for discounts, a common denominator or decimals for fractions, unit value or a fraction of the total for ratio).
- `assess.ts` builds every generated question. “I still don't get it” is now the same question with no number larger and a smaller total, found by searching the same generator. Reasoning items are error analysis (“Ravi works out 499 × 9 and gets 3699. What went wrong?”) whose options are the diagnoses of different mistakes. Work-backwards and missing-number questions (□ + 2.55 = 12.41) appear where the mathematics supports them, and bar-model questions with a hidden unknown provide the unfamiliar representation, so mastery covers up to seven facets.

Other content fixes: multiplication and division steps split by place value without empty parts (570 × 3 was “570 + 0”); P1–P2 questions read “What is 5 + 4?” rather than “Calculate”; ordinal multiples read “2nd”, “3rd”; “in simplest form” is now enforced for percentage and decimal conversions; the P1 “Count and represent numbers to 100” focus now matches its tens-and-ones questions; the notice options are no longer always in the same order; and the recovery panel says “an easier one like it” when that is what it shows. The lesson revision is now `catalogue-depth-2026-09-18-v2`, so unfinished drafts of changed lessons restart cleanly while recorded achievements are kept.

Measured on the same 4,519-item audit used for the previous review:

| | Before | After |
| --- | ---: | ---: |
| Items with targeted wrong-answer feedback | 63% | 83.4% |
| Generic “Start from what the picture means” methods | 1,616 | 0 |
| Distinct alternative methods | 21 | 188 |
| Recovery questions that are an easier question of the same kind | ≈0% | 73% |
| Two-option choice items | 996 | 222 |
| Reasoning items with three or more options | 0% | 84% |
| Fixed stems (“A learner is solving this…”) | 984 | 0 |
| Lessons assessing six or seven facets | 16 | 55 |

Automated verification: 411 tests in 25 files pass, and the production build succeeds. The new `support.test.ts` pins specific misconceptions by value, rejects implausible distractors, checks that every generated question offers distinct non-generic methods, that recovery questions keep the same facet and differ from the original, that at least 80% of reasoning items offer three or more options, that every missing-number answer satisfies its equation, and that no worked step splits a number into an empty part.

Browser observation (local, guest): the P3 multiplication challenge showed “Question 1 of 7”. Typing 2513 for 513 × 5 gave “Only the 500 was multiplied. Every part of 513 — 500 and 10 and 3 — is multiplied by 5.” Typing 518 gave “That adds. 513 × 5 means 5 groups of 513…”. “Show me another way” split 513 into 500 + 10 + 3 with the partial products, and “I still don't get it” offered 315 × 3 with the message “Let's try an easier one like it first.” At 375 CSS pixels the page did not overflow.

Limits. The misconception library is written from general knowledge of common errors; it has not been checked against Singapore classroom data or reviewed by a teacher. “Easier” is a numerical rule (no larger number, smaller total), not a model of cognitive difficulty. 210 lessons still assess five facets, because work-backwards and bar-model questions are offered only where the question type supports them; 16% of reasoning items and 27% of recovery questions still fall back to two options or the idea check. The on-demand `screens` chunk is 590 kB (181 kB gzip) and triggers Vite's chunk-size warning; splitting the catalogue by year would remove it. This change has not been published.

---

# Catalogue teaching expansion — 12 September 2026

Expanded flow and question support to all 265 lessons (252 syllabus lessons plus 13 broader lessons), covering P1–P6 and both Foundation paths. The three previous reference sequences remain intact. The generated sequences now begin with an earlier building block, ask what to attend to in the example, preserve a complete first explanation, announce a new worked example, and provide a conceptual support question with a return to the original item. Existing broad lessons keep their authored activities and gain explicit transitions and recovery. See CATALOGUE-COVERAGE.md for every lesson.

Content repairs include matching rates, money, percentages, fractions and decimals to their actual question values; suppressing calculated totals/equalities on assessment models; retaining required diagrams without recording them as extra help; actual fraction-product overlaps and mixed-number strips; labelled triangle/cuboid dimensions; unsorted ordering inputs; a dedicated fraction-simplification explanation through 4/8, 2/4 and 1/2; and P4 decimal-operation checks that assess sums, missing addends and change. Rate and decimal stories/explanations now identify concrete quantities and their relationships. Interactions are included in 82 lessons where the picture model supports a related task; this is not a claim of 265 bespoke investigations.

Automated verification: **402 tests across 24 files pass**, plus the production build. The new render check covers every lesson demonstration and sampled question/support models (over 10,000 renders), rejects non-finite/undefined geometry, and complements independent arithmetic/model checks. All lesson revisions, mastery support branches and exploration reachability are checked. Specific regressions cover unknown original percentages, price/quantity relationships, both money comparison amounts, fraction overlaps, simplification preserving value, hidden computed summaries and the P4 decimal-operation facets.

Browser observations: opened all 265 catalogue routes through grade/course catalogue links at 390 CSS pixels; all loaded with a lesson title and no observed document overflow. Completed the P5 rate lesson through all 11 stages and five check questions, including an incorrect answer, exclusive supporting-question recovery, return to unchanged values, worked-answer gating, required-model first-try scoring, reasoning, recap and completion. Walked the P3 simplifying-fractions explanation and keyboard-operated activity into the new worked example. Walked P6 original-percentage readiness, attention prompt, full explanation and worked question, verifying that the question model shows the known share and amount without printing the unknown whole. Answered the broader P4 decimal challenge’s visual sum (6.31 + 1.64), missing addend (2.21 + □ = 4.94), and change ($10 − $7.15) questions; required models earned unassisted credit, and the bars fit at 320 CSS pixels. Inspected relevant layouts at 320/390 CSS pixels. Earlier complete reference-lesson checks remain documented below.

These observations are opening checks for the full catalogue and deeper checks for named paths, not full manual walkthroughs of every generated question. They do not constitute physical iPhone Safari testing, qualified-teacher review or classroom evidence of learning. Remaining depth work is explicit in TEACHING-QUALITY.md.

---

# Teaching depth reference lessons — 12 September 2026

Re-authored P1 `p1s-as-07`, P2 `p2s-frac-01` and P5 `p5s-area-02` as twelve connected stages: prerequisite, anchor question, prediction, purposeful interaction, explanation, worked example with a pupil contribution, guided and independent practice, story, reasoning, mixed check and recap. Other lessons keep their existing content. See `TEACHING-QUALITY.md` for the review standard and remaining work.

Shared fixes: required question pictures do not count as extra help; smaller-question recovery replaces the original answer form until return and keeps the helped flag; fraction inputs support a slash on the P1/P2 keypad; question navigation has accessible names. New counter states preserve object positions; fraction reading pictures omit printed answers and match the blue named in the text. Garden diagrams and explanations use metres consistently.

Automated verification: 389 tests across 21 files and the production build pass. New checks independently recompute generated answers, validate interaction reachability and counter conservation, check distinct visual tasks, reject invalid distractors, and verify bounded smaller-question recovery data. A passing generated-content check is not a teaching-quality judgement.

Browser-observed locally: completed all twelve stages and all five mixed-check questions in each of the three lessons. P1 checked a wrong prerequisite, arbitrary counter selection, undo, keyboard selection, incomplete target feedback, a wrong subtraction answer, exclusive smaller-question recovery and return, inverse-reasoning feedback, and completion. P2 checked keyboard shading, fraction entry with the slash keypad, swapped-number feedback, denominator and unfamiliar-circle questions, unequal-half feedback, and completion. P5 checked joining/removing/rejoining via keyboard and pointer, both worked-example answers, missing-halving feedback, required diagram questions, garden units, reverse reasoning, and completion.

Inspected desktop (1280) and phone (390 and 320 CSS pixels) layouts across the new models and relevant lesson screens; observed no document overflow in the measured views. These are browser viewport checks, not physical iPhone Safari testing, exhaustive device coverage, classroom evaluation or teacher endorsement.

---

# Counter clarity and phone layouts — 12 September 2026

Fixed the screenshot-reported counter overlap at its source: the activity picture and Foundations counter renderer shared a global `.counter-group` selector. Their layouts now have separate names. Teaching tools also have separate selectors for ten frames, bars, number lines, arrays and plates so navigation between modules cannot mix those styles.

The P1 number-bond introduction now keeps one example throughout: five blue counters and three orange counters make eight; taking the blue part away leaves three. Pictures label the parts, explain crosses, connect to a labelled number bond, and require an answer before continuing the worked example. Practice varies which quantity is missing. The learning goal is concise and collapsible, empty captions are omitted, and a changed picture is brought back into view when a phone has scrolled below it. Other counter-based teaching figures explain removed counters, equal groups and unknown parts without revealing ghost quantities.

Phone fixes also cover wrapping counter groups, narrow number-bond parts, ten-column arrays, place-value controls and percentage bars. Percentage sections share one readable key instead of repeated cramped labels.

Verification: 377 tests in 19 files passed; production compilation passed. New checks verify quantity/colour conservation across the number-bond story, hidden-quantity answers across 240 generated practice cases, and captions for subtraction, repeated groups and unknown parts. Browser checks at 320, 390, 430, 768 and 1280 CSS pixels found no document overflow in the revised number-bond lesson. At 320 pixels, inspected addition, subtraction, multiplication (including plates and array), the complete Math Lab and original Foundations addition. Exercised number-bond answer 3, the picture-step scroll behaviour, a 3-by-10 array and its rotation, and a +10 number-line jump. This is browser viewport testing, not a physical iPhone Safari test or a claim that every lesson has received a teaching-quality review.

---

# Guest setup and connected teaching — 12 September 2026

This follow-up adds a menu entry at `#/guest`: an optional nickname, P1–P6 selection, and Standard/Foundation for P5/P6. It uses the existing single browser guest record, preserves learning history, requires no email/password, and explains the local-only limit. School accounts remain separate. Nicknames are removed from exported passports by the existing anonymisation. The form checks whether its saved preferences can be read back and reports temporary storage when they cannot.

Expanded lessons now carry a visible learning goal and one anchor question through the opening, worked example and final takeaway. Topic-wide manipulative tasks that did not match the particular objective were replaced by a reasoning activity tied to the worked example. The earlier authored lessons retain their interactive models. Visual steps have readable captions; teacher notes explain model meaning, and focused fraction, triangle, clock, measurement, decimal-rounding and picture-graph introductions include prediction prompts with explanations. Learners must answer or reveal the worked question before continuing. This is an instructional improvement, not evidence of teacher-reviewed mastery of every objective.

Math Lab navigation uses separate category panels and individual links, fixing concatenated labels such as “netNumbers”.

Verification: 374 tests across 19 files passed, including preserved guest records, grade/course validation, route handling, question-to-takeaway consistency and the distinction between triangle height and area. Production compilation passed. Browser checks exercised guest creation, P5 Foundation lesson selection, the triangle picture sequence, prediction reveal, worked-answer gate and linked reasoning activity. Existing rewards remained after guest setup. Local and public visual checks are recorded in the task conversation.

The previous release evidence follows; its earlier exploration/sequence description is superseded where described above.

---

# Visual teaching and syllabus expansion — 12 September 2026

This release replaces dense conceptual paragraphs with picture sequences modelled on the existing Foundations lessons. The reusable presentation shows one illustrated step, one short explanation, read-aloud and previous/next controls. Alternative methods from the original explanation engine remain available for early arithmetic. Worked examples show the current step instead of accumulating text. Assisted exploration now displays the actual target model when the pupil asks “Show me how”; a final worked question must be answered or explicitly revealed before the stage completes.

The site name is a dedicated masthead, with navigation in a separate row. Existing activity IDs, course selection, school-account interfaces and the public URL are preserved. Updated lessons restart an incompatible unfinished local draft while retaining recorded achievements.

## Coverage

| Course | Mapped objectives with dedicated lessons |
|---|---:|
| P1 | 27 |
| P2 | 30 |
| P3 | 29 |
| P4 | 39 |
| P5 Standard | 33 |
| P6 Standard | 23 |
| P5 Foundation | 49 |
| P6 Foundation | 22 |
| Total | 252 |

There are also 13 broader exemplar units, giving 265 lessons. This counts app-mapped objectives, not independent teacher certification of full syllabus coverage. The source is the MOE Primary Mathematics syllabus updated October 2025. Nine previously omitted map entries were added without renumbering existing IDs; incorrect page references in P4 solids and Foundation topics were corrected. Construction tasks include pencil-and-paper instructions; the app does not claim to grade physical drawings.

## Verification

- Final local release check: all 369 tests in 18 files passed, and the TypeScript/Vite production build passed. Tests cover every lesson’s metadata, valid answer formats, deterministic question generation, choices, stage structure, visible explanation models and reachable exploration goals.
- The new content audit samples 120 seeds per applicable objective and independently recomputes numeric operations from their operands. P1 number limits and 12-hour time contexts have explicit checks. All six P1 shape variants are reachable across seeds.
- Browser reference inspected: Foundations → Adding within 5 → introduction cards → worked example → Show me how. The reference uses changing counters, short narration and alternative methods.
- Browser inspection: triangle area progresses from one triangle to two matching triangles filling a rectangle, with readable labels and changing narration. The P1 introduction renders the original counter models. Masthead, menu and grade selection checked at 1440 × 1000 and 390 × 844; triangle presentation also checked at the normal narrow viewport.
- Automated checks establish mathematical and structural consistency for sampled cases. They do not establish that a child understands the explanations; no classroom trial or qualified-teacher review has been conducted.
- Production payload: entry 329 kB (102 kB gzip); teaching screens 356 kB (107 kB gzip), loaded on demand. Shared Foundations visuals and styles are reused.
- A final grade review removed a fraction-strip prerequisite from P1 money, corrected the P1 picture-graph introduction to one object per symbol, and kept protractors out of the P3 right-angle introduction. Regression tests guard these boundaries. Clock exploration uses hour/minute and am/pm controls.
- Existing API v3 remains a separate pending deployment; this frontend release does not imply it has been deployed. Current production draft fallback remains in place.

## Earlier release evidence (historical)

# Continuation and verification — 12 September 2026

## Teaching release, AI statement and guest passport — 12 September 2026

**What is new.** Learn (`#/teach`): 13 micro-lessons, 169 stages, about 150 minutes, across the six exemplar topics, built as lesson *data* rendered by one generic player, with 13 interactive manipulatives that are also open for free exploration in the Math Lab (`#/lab`). Per-lesson teacher guides (`#/guide/<lesson>`) and a curriculum coverage map (`#/coverage`). Mastery spans seven facets, reviews fall due after 1, 4, 10 and 30 days, and XP, Gems, level and streak are derived from recorded learning rather than stored separately. The About page (`#/about`) carries the AI-generated-content statement and a PDPA-oriented privacy statement, and hosts the guest learning passport.

**Automated.** `npm test`: 362 tests in 17 files pass (previously 351 in 14). New suites:

- `src/teach/lessons.test.ts`: for every lesson, objectives resolve to real curriculum skills, prerequisites resolve, the linked practice activity exists, the required stage sequence is present, the mastery check spans at least five distinct facets, and the lightweight lesson index matches the full catalog. For generated items: deterministic across six seeds, an independently checked and solvable answer, unique choices and valid answer formats. For manipulatives: tool states are arithmetically consistent, explore goals start unmet, and each “what do you notice?” has exactly one correct option. Lesson prose is rejected if it teaches a keyword rule.
- `src/primary/passport.test.ts`: a passport round trip restores progress, unfinished sessions and lesson attempts; tampered, truncated and foreign-format codes are refused; invalid sessions inside an otherwise valid code are dropped.

`npm run build` passes TypeScript and Vite. The main script is 327 kB (101 kB gzip). Lesson content and manipulatives ship in the on-demand `screens` chunk (185 kB, 50 kB gzip — confirmed by locating lesson text inside `dist/assets/screens-*.js`), the About page with the passport is its own 14 kB (5 kB gzip) chunk, the activity player 32 kB, school pages 31 kB, and the original lessons 155 kB plus the 85 kB shared engine.

Backend (`school-api`): `node sync-shared.mjs`, `npm run build` and the 7 integration tests pass, including the second-device draft restore, session privacy per pupil/school/role, and the same answer and completion from two devices counting once. The resynchronised shared sources are committed as `8e0bc3e`; the worker is unchanged from `6333b79` and API v3 remains undeployed.

**Browser-observed** (local Vite app, guest, Chromium):

- P6 “Letters and balanced equations” resumed at step 3 of 13 (“Welcome back… Keep it balanced”). Pressing “Take 1 off both sides” three times moved the equation `x + 3 = 8` → `x + 2 = 7` → `x = 5`, with the beam level at every step; Check then answered “The box balances 5 weights, so x = 5. Doing the same to both sides kept the scales level all the way,” and unlocked Next. Taking a weight from one side only tips the beam and reports “not balanced any more”, which is exactly what the following stage asks pupils to explain.
- Found and fixed during these checks: a pupil who used “Take 1 off the left only” could not restore the balance with the remaining controls, so the explore stage now offers “Start again”. Verified: it restores the opening state and clears the message, and does not re-lock a goal that was already met.
- About page: the AI statement (“built with the help of AI tools”, “it can sound confident when it is wrong”, “under the guidance of a teacher, parent or another adult”, “not an official MOE resource”) and all ten privacy headings render.
- Guest passport, exercised in the browser rather than only in tests: “Create my passport” produced a 2,883-character `MFP1-` code, and checking that code back reported “2 activities explored · 0 lessons finished · 12 answers · 2 stars · 2 unfinished · saved 12 Sept 2026”, with the replace-progress warning shown before anything is applied.
- P3 “Equivalent fractions” renders at 390×844 with no horizontal overflow; the Math Lab lists all 13 manipulatives; a lesson guide renders its five sections; the coverage map reports, for P1, 3 of 27 objectives with a Learn lesson, 19 of 27 with practice activities and 8 mapped only.

**Not verified.** No child has used these lessons, and no qualified teacher has reviewed the content: the automated tests check mathematics and structure, not whether a nine-year-old understands the wording. Signed-in pupil flows were not exercised in a browser (no accounts were created and no passwords typed on the live service); authenticated behaviour rests on the API integration tests and the v2 compatibility check. Physical iPad/Safari, screen readers and 200% zoom were not tested. P5 and P6 Foundation have no lessons yet. API v3 is still not deployed, so unfinished working does not yet move between devices in production.

## Release 1 — returning feels purposeful (evening, 11 September 2026)

This section supersedes the statements below that in-flight activity resume is not implemented.

**Automated.** `npm test`: 351 tests in 14 files pass (previously 330 in 10). New tests:

- `src/primary/session.test.ts`: stable UUID-shaped event IDs; question keys within the API's 200-character limit that rebuild the identical question for all 198 activities; exact regeneration of saved sessions and refusal of a changed generator, fingerprint or activity; strict session validation; near-transfer repair for every activity (never the identical question; the same strategy in more than 95% of 792 samples); the targeted-note rules.
- `src/primary/resume.test.ts`: a reload restores the exact question and working without scoring the working; answers, completion and stars are counted once across repeated events, full replays and a repeat with a different ID; a second device rebuilds the session from saved answer history alone; guest and account session stores never share data; incomplete history is not trusted; an older generator is reported.
- `src/state/__tests__/cloudSync.test.ts`: an event is queued once; a permanently rejected event is set aside without blocking later events; a 409 caused by another device is replayed; work and the cached snapshot survive an outage and a reload; an expired sign-in keeps work pending.
- `src/engine/__tests__/stats.test.ts`: the progress reducer's level bound equals `clampLevel` for every skill.

`npm run build` passes (TypeScript and Vite). The main script is 318 kB (98 kB gzip), down from one 606 kB bundle. The activity player (67 kB), school pages (31 kB) and original lessons (155 kB, plus an 85 kB shared engine chunk and their own CSS) load on demand, and Vite's chunk-size warning no longer appears.

Backend (`school-api` commit `6333b79`): `node sync-shared.mjs`, build and 7 integration tests pass. New checks: the health capability; a draft restored on a second device without changing progress; a stale revision refused with the stored copy returned; malformed sessions rejected; sessions private to each pupil, school and role; deactivated (401) and must-change (403) accounts refused; the same answer and completion from two devices counted once; a repeat with a different event ID recognised from saved history; a malformed `sessionId` rejected.

**Compatibility with the deployed API.** A scripted check ran the new client code (event IDs, question keys, history-based resume) against the saved build of the deployed v2 worker (`1e92699`) on an in-memory database. All new events were accepted; repeats from a second login were not recounted; the second login rebuilt the session at question 4 of 8; completion and stars were counted once; `/api/sessions` returned 404, which the app treats as “v2: keep working on this device”.

**Browser-observed** (local Vite app, guest, Chromium viewport emulation):

- 1280×900, P3 Equivalent-fraction bridge: after one answer and typed working, reload showed “Welcome back. You are on question 2 of 8, with your working restored.” A wrong check (`5`), the opened clue and a changed, unchecked answer (`4`) were restored exactly after a second reload, and progress still counted one answer. The correct answer was then recorded as not first time (1 clue, 2 tries, evidence `5`), with the explanation kept on screen and focus on Next.
- Keyboard: the answer box is focused from P3 and a real Enter key press checks the answer. The browser tool's synthetic Enter (a keydown without a keypress) does not submit forms; a typed newline does.
- Two tabs: the second tab opened the same session at the next unanswered question. After answering it there, the first tab showed that question as already recorded (input disabled). Totals stayed at 3 answers with 3 recorded event IDs.
- Completion: 8 answers, 5 first time, 2 stars and 1 completed session; reloading the completion screen added nothing.
- Repair: 3 tricky questions (clue used, wrong answer, steps shown). Each showed the original question, the evidence and the worked steps; the wrong answer 21 for 20 received “one away”; each follow-up was a different question with the same strategy; repair added 3 attempts and no stars or completions.
- Phone 390×844 (touch emulation): a P1 keypad answer, question track, coach panel and the leave dialog (focus on “Keep playing”); the home Continue card with “Also unfinished”, P5 Standard/Foundation path cards and the next objective; no horizontal overflow. Tablet 768×1024 (home, and a resumed activity with the Welcome back banner) and 1024×768 (home): no horizontal overflow.
- A fresh tab loaded curriculum, school setup, sign in, register, sample dashboard, original lessons home, lesson `add-10`, Learn, My progress, a P6 Foundation activity and an unknown activity (friendly fallback) from their on-demand chunks with no console errors.
- Found and fixed during these checks: after an answer was recorded, the history-rebuilt copy of the session moved the player past the explanation; the player now keeps its own question and only takes in answers recorded elsewhere. An activity that was opened but not touched no longer appears under Continue.

**Publication.** Commit `3b99751` was pushed to `master` without force. GitHub Actions run `34608855399` succeeded: Jekyll build, style/content/layout audits, school API tests, app tests and build, Pages upload and deploy. The public page served `index-BeoJTN20.js` and `index-MYsrsWVi.css`, identical to the local build, and the personal site footer still links the app. On the public site (guest, fresh tab), question 1 was recorded; an unchecked `7` on question 2 was restored after a reload with “Welcome back… with your working restored”; the activity player loaded as its own chunk; the home led with “Continue where you left off · P3 · Equivalent-fraction bridge · Question 2 of 8”; the 21 P1 cards showed topic illustrations; there were no console errors. This check found that outline-only shapes in six illustration families (fraction bars, fraction addition, fraction area, tenths strip, area grid, hundred grid) were filled black, hiding the drawing. They now have no fill; the fix was republished in the follow-up commit (see `git log`).

**Not verified.** Signed-in pupil flows in a browser: no accounts were created and no passwords were typed on the live service in this session. Authenticated behaviour is covered by the API integration tests, the v2 compatibility check and the upload-queue and merge tests. Physical iPad/Safari, screen readers and 200% zoom were not tested; reduced motion was checked by reviewing the CSS (the new animations and transitions are disabled under `prefers-reduced-motion`). API v3 is not deployed, so unfinished working does not yet move between devices in production.

The handoff mixed working lesson screens with incompatible newer routing,
progress, question-player, and completion APIs. `npm run build` initially failed.
The engine's existing 313 tests passed before the repairs.

## Delivered behavior

- Home, Learn, Practice, Mixed Practice, Word Problems, and Progress are connected.
- All 16 original addition/subtraction lessons use five worked examples and five
  guided questions, with up to two extra questions after mistakes.
- Question players support numbers, missing numbers, bonds, comparisons,
  true/false, equation choices, and constructing/solving story equations.
- Local progress records accuracy, tries, hints, skill levels, lesson completion,
  stars, streaks, and badges. Existing V1 progress migrates into the current store.
- Active topics, mixed practice, story actions, equation tiles, number-bond games,
  and additive feedback stay within addition and subtraction.
- Existing expansion source is preserved for future use, but multiplication,
  division, and the unfinished game navigation are not exposed in the V1 app.
- Session generation retries constrained assignments instead of silently repeating
  a question. Requests with insufficient unique questions fail explicitly.
- Story transitions ignore repeated submissions while advancing. Dialogs trap
  keyboard focus, support Escape, and prevent background question shortcuts.

## Automated verification

`npm run build`: TypeScript and production build pass.

`npm test`: 321 tests across seven files pass. These include the original
mathematical invariants, story grammar/metadata, explanations, seeded generation,
and adaptation tests, plus:

- every visible route and malformed URL handling;
- every original lesson across 50 seeds: 8,000 generated questions;
- every active skill across all five requested levels;
- ten-question sessions for every active topic and level across ten seeds;
- additive-only story tiles/actions and mistake feedback;
- answer totals, revealed-answer accounting, badges, reload, and V1 migration.

## Observed browser checks

Using the actual local Vite app:

- Completed Addition within 10: intro, all five worked examples, five guided
  questions plus one adaptive question, completion, stars, and badges.
- Submitted an incorrect answer; observed a hint and correction without a reveal.
- Reloaded Progress: six answers, 83% first-try accuracy, three stars, and one
  completed lesson persisted.
- Built `1 + 4 = ?` from story tiles, then solved it with keyboard input.
- Inspected all four hints for `8 − ? = 3`, including crossed-out counters,
  then opened the worked solution. Verified Tab focus wrap and Escape dismissal.
- Inspected layouts at 1440×900, 1024×768, 768×1024, and 390×844.
  Fixed narrow story-details columns, an overlapping mobile control panel, and
  equation slots wrapping across two rows.

These are browser viewport checks, not a physical iPad/Safari test. Speech and
sound depend on the device's browser and installed voices; audio quality has
not been assessed. Test progress remains on the preview's localhost:5174 origin.

## Local preview and recovery

Run `npm run dev` and use the Local URL printed by Vite. The tested app uses
http://localhost:5174/ because port 5173 belongs to Claude's separate scratch copy.
The existing scratch server was left alone.

The original workspace handoff is preserved in `.recovery/claude-handoff.tar.gz`.

## P1–P6 and school release — 11 September 2026

This section supersedes the V1-only scope above. The current app is named
**Maths for SG Primary Schools** and has 198 playable activities: P1 21, P2 23,
P3 24, P4 27, P5 Standard 24, P6 Standard 24, P5 Foundation 33 and P6 Foundation 22.
The original guided lessons remain available.

Automated: `npm test` passes 330 tests in 10 files. Primary generation checks
200 seeds per activity (39,600 primary questions), independent evaluation of
numerical answer proofs, deterministic generation, unique choices, valid answer
formats, curriculum references, grade/track boundaries and separated progress.
`npm run build` passes TypeScript and production bundling. The approximately
606 kB JavaScript bundle triggers a size warning; route splitting is roadmap work.

Backend build and 3 integration tests pass, with assertions for tenant/class
isolation, mandatory password change, resets/session revocation, deactivation,
atomic roster import, replay/idempotence/concurrency, primary activity events,
Foundation boundaries, login throttling and isolated self-service registration.
Backend v2 was deployed successfully and its public health endpoint is available.

Browser-observed: the actual local app loads different year catalogs and separate
P6 Foundation activities; P2 fraction shading accepts the intended selection;
P6 fraction division accepts `10/9` for `5/9 ÷ 3/6` and explains the reciprocal
calculation. New mobile registration and gameplay screens were inspected at
390×844. A synthetic school was created through the actual registration UI
against the live API: school code, current academic year, empty real dashboard
and next setup instructions appeared immediately without manual approval.
Earlier live pupil sign-in required a password change; an original arithmetic
answer saved and was retrieved through a separate authenticated session.

These checks do not establish exhaustive pedagogical coverage, a physical
Safari/iPad test, full accessibility compliance or school-scale load capacity.
See NEXT-PHASE-PLAN.md for remaining work and acceptance criteria. In-flight
activity resume is explicitly not yet implemented.

Final live verification: GitHub Actions run `34585224897` succeeded for commit
`b46ff95190c00667a1b9bbb21ded973a905b2f88`, including personal-site audits,
backend tests, app tests/build and Pages deployment. Public HTML references the
renamed app and current asset hashes; the personal site's live footer contains
the side-project link. A pupil completed all four Shape safari questions in the
browser; a separate authenticated API login retrieved the four answer records,
one completed primary session and three stars (progress version 6). The synthetic
pupil was signed out and deactivated after testing.

## Connected lesson flow — 12 September 2026

The shared Learn player now names each stage's purpose and next action. Generated
lessons introduce the actual picture example first, retain that question during
its explanation, and announce the separate worked example before changing values.
The first method is taught in order; alternative methods are optional after it,
explain their purpose, and retain their individual step positions. Intermediate
arithmetic equations and inverse-check pictures remain attached to their steps.
Readiness clues use their own question's values. Picture-reading questions show
the required picture without treating it as extra help. Recaps annotate their
check pictures. Older unfinished drafts restart under the new lesson revision;
earned progress is retained.

Reviewed the objective-to-demonstration mapping for the 252 syllabus entries.
Added focused explanations where the inherited primer taught a different topic:
seconds, clock notation, table reading, factors/multiples, decimal place value and
conversions, like-fraction arithmetic, sharing as a fraction, money, measurement
units, shape construction, angle notation, ratios, and rectilinear perimeter.
Time-question reasoning and given-information pictures now use the actual unit.
This is a mapping review, not a claim that every lesson received a full teaching
quality review or a complete browser walkthrough.

Automated: 383 tests in 20 files pass; TypeScript and the production build pass.
Tests check stage purposes across the entire Learn catalog, picture/worked-example
connections, all model arithmetic, generated question validity, intermediate and
inverse equations, readiness clue alignment, and topic-specific regressions.
Decimal bar totals use a small numerical tolerance for floating-point arithmetic.

Browser-observed locally: completed all 11 stages of p1s-as-07, including worked
answers, explanation choices, practice, story problems, inverse checks, mastery
and the completion screen. Checked optional method switching/resume and the
explicit 13 − 5 to 17 − 3 transition. Sampled P2 fractions, P3 time, P4 decimals,
P5 triangle area and P6 ratio sequences. Rechecked the corrected P3 seconds
sequence through its new worked example, including its units and reasoning.
Inspected mobile layouts at 390 px and 320 px, including a complete grid-copy
picture sequence. These are browser viewport checks, not a physical iPhone test.
