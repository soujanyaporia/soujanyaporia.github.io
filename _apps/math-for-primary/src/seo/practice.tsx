import { Fragment, type ReactNode } from 'react';
import { ACTIVITIES, activitiesFor } from '../primary/catalog';
import { makeQuestion, type Question } from '../primary/generate';
import { generatePracticePaper, practicePaperTopics, type PracticePaper } from '../primary/practicePaper';
import { SHARES, questionCount, schoolFormats, totalMarks } from '../primary/schoolPaper';
import { shownAnswer, showQuestionPicture } from '../primary/answerDisplay';
import { QuestionContext } from '../primary/QuestionContext';
import { PaperMaterials } from '../primary/PaperMaterials';
import { GridDrawing } from '../primary/GridDrawing';
import { GroupingObjects } from '../primary/GroupingBuilder';
import { PrintedStructuredResponse } from '../primary/PracticePapers';
import { Picture } from '../primary/Picture';
import { paperReasoningFamily } from '../primary/paperBlueprints';
import { operationSymbol } from '../primary/answerFormat';
import { CURRICULUM, curriculumPath, type Track } from '../school/curriculum';
import { lessonsFor } from '../teach/catalog';
import { PUBLIC_BASE, gradePath, guidePath, paperMakerPath, papersPath, syllabusPath } from './paths';
import { YEAR_TEXTS, type YearText } from './yearTexts';

/** The reading pages about practice, papers and the syllabus of each year. Every question comes from the app's own question maker. */
export interface Year { level: number; track: Track }
export const YEARS: Year[] = [...[1, 2, 3, 4, 5, 6].map(level => ({ level, track: 'standard' as Track })), { level: 5, track: 'foundation' }, { level: 6, track: 'foundation' }];
export const yearText = (y: Year): YearText => YEAR_TEXTS[`${y.level}${y.track}`];
export const yearName = (y: Year) => `Primary ${y.level}${y.track === 'foundation' ? ' Foundation' : ''}`;
export const shortName = (y: Year) => `P${y.level}${y.track === 'foundation' ? ' Foundation' : ''}`;
const MANY = `${(Math.floor(ACTIVITIES.length / 100) * 100).toLocaleString('en-SG')}`;

/** $12.50, not "12.50 dollars". */
function answerText(q: Question) {
  const shown = shownAnswer(q, q.answer);
  if (q.structuredResponse) return shown;
  if (/^dollars?$/.test(q.unit ?? '') && /^[\d,.]+$/.test(shown)) return `$${/\.\d$/.test(shown) ? `${shown}0` : shown}`;
  if (/^(%|°|degrees)$/.test(q.unit ?? '')) return `${shown}${q.unit === '%' ? '%' : '°'}`;
  if (q.unit === 'h:min') return shown.replace(/^(\d+):0?(\d+)$/, '$1 h $2 min');
  if (shown === '1' && /^(angles|pupils|people|items|marbles|coins|notes|cards|eggs|stickers)$/.test(q.unit ?? '')) return `1 ${q.unit === 'people' ? 'person' : q.unit!.slice(0, -1)}`;
  return `${shown}${q.unit ? ` ${q.unit}` : ''}`;
}
/** The syllabus data keeps this topic without its comma. */
const comma = (topic: string) => topic.replace('Length mass', 'Length, mass');
/** Things that can only be done on a screen, such as dragging or drawing. */
const onScreenOnly = (q: Question) => !!(q.gridDrawing || q.angleConstruction || q.grouping || q.numberSentence || q.fractionBuilder);
function Asked({ q }: { q: Question }) {
  return <>
    {q.gridDrawing ? <GridDrawing spec={q.gridDrawing} value="" onChange={() => {}} print/> : q.grouping ? <GroupingObjects spec={q.grouping}/> : q.picture && showQuestionPicture(q) && <PaperMaterials model={q.picture}/>}
    {q.choices && <ol className="seo-choices">{q.choices.map((c, i) => <li key={i}>{/^dollars?$/.test(q.unit ?? '') && /^[\d,.]+$/.test(c) ? `$${c}` : c}</li>)}</ol>}
    {q.order && <p>{q.order.join('     ')}</p>}
    {q.structuredResponse && <PrintedStructuredResponse spec={q.structuredResponse}/>}
    {q.numberSentence && <p>□ {q.numberSentence.chooseOperation ? '□' : operationSymbol(q.numberSentence.operation)} □ = □</p>}
    {q.fractionBuilder && <Picture model={{ type: 'fraction', parts: q.fractionBuilder, filled: 0 }}/>}
  </>;
}
function Working({ q }: { q: Question }) {
  return <>{q.workedSteps?.length ? <ol className="seo-working">{q.workedSteps.map((s, i) => <li key={i}>{s.text}{s.equation && !s.text.includes(s.equation) && <> <strong>{s.equation}</strong></>}</li>)}</ol> : <p>{q.explanation}</p>}</>;
}

type Grade = 'Easy' | 'Medium' | 'Hard';
interface Sample { topic: string; grade: Grade; question: Question; activity: string }
const words = (q: Question) => [...(q.context ?? []), q.prompt, q.display ?? '', ...(q.choices ?? [])].join(' ');
/** How hard a question is: the steps in its working, and how much there is to read. */
const effort = (q: Question) => (q.workedSteps?.length ?? 1) + words(q).length / 160;
/** Some question types are filed under a topic they only touch. On these pages a question must look like its topic. */
const LOOKS: [topic: RegExp, question: RegExp][] = [
  [/fraction/i, /\d\/\d|fraction|half|quarter/i], [/^Decimals/, /\d\.\d|decimal/], [/Percentage/, /%|percent/i], [/^Ratio/, /ratio|\d ?: ?\d/i], [/^Rate/, /\b(each|every|per|rate)\b/i],
  [/Rectangles and squares/, /rectangle|square (?!counts)/i], [/Area of triangles/, /triangle/i], [/Area and perimeter/, /area|perimeter|distance around/i], [/^Volume/, /volume|cube|tank|cuboid|capacity|water|cm³/i],
  [/^Money/, /\$|¢|cent|coin/i], [/Multiplication/, /×|÷|\b(each|times|equal|equally|groups?|every|share|shared|product|twice|remainder|divide|multiply)\b/i], [/Factors/, /factor|multiple/i], [/^Average/, /average/i], [/^Angles|geometric/, /angle|∠|turn/i],
];
export const looksRight = (topic: string, q: Question) => LOOKS.every(([t, r]) => !t.test(topic) || r.test(words(q)));
/**
 * An easy, a medium and a hard question from every topic. They come from the question types found in school papers,
 * sorted by effort; the basic drills only fill in where a topic has no such types. No two ask for the same thinking.
 */
export function sampleQuestions({ level, track }: Year): Sample[] {
  const all = activitiesFor(level, track), skills = curriculumPath(level, track), found: Sample[] = [];
  for (const topic of new Set(skills.map(s => s.topic))) {
    const ids = new Set(skills.filter(s => s.topic === topic).map(s => s.id)), own = all.filter(a => ids.has(a.skillIds[0]));
    const ranked = (paper: boolean) => own.filter(a => (a.kind === 'paper') === paper).map(a => ({ a, q: makeQuestion(a, 2026, 0) }))
      .filter(({ q }) => !onScreenOnly(q) && !q.order && looksRight(topic, q) && words(q).length < 460)
      .map(x => ({ ...x, family: paperReasoningFamily(x.a, x.q), effort: effort(x.q) })).sort((x, y) => x.effort - y.effort);
    const papers = ranked(true), pool = papers.length ? papers : ranked(false), families = new Set<string>();
    let last = 0;
    for (const [grade, place] of [['Easy', .1], ['Medium', .5], ['Hard', .9]] as [Grade, number][]) {
      const middle = Math.round(place * (pool.length - 1));
      const free = pool.map((x, i) => ({ ...x, far: Math.abs(i - middle) })).filter(x => x.effort > last && !families.has(x.family)).sort((x, y) => x.far - y.far);
      const next = (grade === 'Easy' && free.find(x => words(x.q).length < 200)) || free[0];
      if (!next) continue;
      last = next.effort; families.add(next.family); found.push({ topic, grade, question: next.q, activity: next.a.id });
    }
  }
  return found;
}
export function Samples({ year }: { year: Year }) {
  const samples = sampleQuestions(year);
  return <section className="resource-panel" id="practice-questions"><h2>{samples.length} {shortName(year)} maths practice questions with answers</h2><p>An easy, a medium and a hard question from each topic, of the kinds that come up in school papers. Try each one on paper, then open the answer to see the working. In the app the numbers change every time.</p>
    <ol className="seo-questions">{samples.map(({ topic, grade, question: q, activity }, i) => <Fragment key={activity}>{topic !== samples[i - 1]?.topic && <li className="seo-head"><h3 className="seo-section">{comma(topic)}</h3></li>}<li><p className={`seo-grade is-${grade.toLowerCase()}`}>{grade}</p><QuestionContext question={q}/><p className="seo-prompt">{q.prompt}{q.display && <> <strong>{q.display}</strong></>}</p><Asked q={q}/><details><summary>Answer and working</summary><p><strong>{answerText(q)}</strong></p><Working q={q}/></details><p className="seo-more"><a href={`${PUBLIC_BASE}#/activity/${activity}`}>More questions like this →</a></p></li></Fragment>)}</ol></section>;
}
export function Mistakes({ year }: { year: Year }) {
  return <section className="resource-panel"><h2>Common mistakes in {shortName(year)} maths, and what helps</h2><dl className="seo-mistakes">{yearText(year).mistakes.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl></section>;
}
export function Faq({ items, title }: { items: [string, string][]; title: string }) {
  return <section className="resource-panel"><h2>{title}</h2>{items.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</section>;
}
export const faqSchema = (items: [string, string][]) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) });

/** The same three pages for every year, so that a parent on one year finds the others. */
export function YearTable() {
  return <div className="seo-table"><table><thead><tr><th scope="col">Year</th><th scope="col">Practice and lessons</th><th scope="col">Practice papers</th><th scope="col">Syllabus</th></tr></thead><tbody>{YEARS.map(y => <tr key={`${y.level}${y.track}`}><th scope="row">{yearName(y)}</th><td><a href={gradePath(y.level, y.track)}>{shortName(y)} maths practice</a></td><td><a href={papersPath(y.level, y.track)}>{shortName(y)} maths practice papers</a></td><td><a href={syllabusPath(y.level, y.track)}>{shortName(y)} maths syllabus</a></td></tr>)}</tbody></table></div>;
}

/* ---------- Practice papers ---------- */
/** Chosen by looking: the first papers whose questions can all be done with a pencil. */
const SEEDS: Record<string, number> = {};
const paperCache = new Map<string, PracticePaper>();
function paperFor(y: Year, id: string): PracticePaper {
  const key = `${y.level}${y.track}${id}`, had = paperCache.get(key);
  if (had) return had;
  const make = (seed: number) => generatePracticePaper(id ? { level: y.level, track: y.track, count: 0, topic: id, seed } : { level: y.level, track: y.track, count: 12, topic: 'mixed', seed });
  let best = make(SEEDS[key] ?? 1), left = best.items.filter(i => onScreenOnly(i.question)).length;
  for (let seed = 2; !(key in SEEDS) && left && seed <= 24; seed++) {
    const next = make(seed), n = next.items.filter(i => onScreenOnly(i.question)).length;
    if (n < left) { best = next; left = n; }
  }
  paperCache.set(key, best);
  return best;
}
const topicTitle: Record<string, string> = { AS: 'adding and taking away', WN: 'whole numbers', MD: 'multiplying and dividing', MONEY: 'money', SHAPE: 'shapes', SYM: 'symmetry', SOLID: 'solids', GRAPH: 'graphs and tables', TIME: 'time', LENGTH: 'length', MEASURE: 'measuring', FRAC: 'fractions', AREA: 'area and perimeter', ANGLE: 'angles', LINES: 'parallel and perpendicular lines', FACT: 'factors and multiples', DEC: 'decimals', PCT: 'percentage', VOL: 'volume', RATE: 'rate', CIRCLE: 'circles', RATIO: 'ratio', ALG: 'algebra', AVG: 'average' };
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
function together(codes: string) { const names = codes.split(' ').map(c => topicTitle[c] ?? c.toLowerCase()); return capital(names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]); }
const hours = (m: number) => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;

function PaperOnPage({ paper, title, facts }: { paper: PracticePaper; title: string; facts: string }) {
  return <section className="resource-panel seo-paper"><h2>{title}</h2><p className="seo-facts">{facts}</p><p className="seo-name">Name: ____________________ &nbsp; Date: ______________</p>
    <ol className="seo-questions">{paper.items.map(({ question: q, number, marks }) => { const section = paper.sections?.find(s => s.start === number - 1); return <Fragment key={number}>{section && <li className="seo-head"><h3 className="seo-section">{section.title}<small>{section.note}</small></h3></li>}<li><QuestionContext question={q}/><p className="seo-prompt">{q.prompt}{q.display && <> <strong>{q.display}</strong></>}{marks ? <span className="seo-marks"> [{marks} {marks === 1 ? 'mark' : 'marks'}]</span> : null}</p><Asked q={q}/>{!q.structuredResponse && <p className="seo-blank">Answer: ____________</p>}</li></Fragment>; })}</ol></section>;
}
function PaperAnswers({ paper, title }: { paper: PracticePaper; title: string }) {
  return <section className="resource-panel seo-answers"><h2>{title}</h2><ol className="seo-questions">{paper.items.map(({ question: q, number }) => <li key={number}><p><strong>{answerText(q)}</strong></p><Working q={q}/></li>)}</ol></section>;
}
export function paperPageContent(y: Year) {
  const text = yearText(y), formats = schoolFormats(y.level, y.track), whole = formats.filter(f => !f.id.endsWith('HALF')), short = shortName(y), name = yearName(y);
  const papers = whole.length ? whole.map(f => ({ paper: paperFor(y, f.id), title: whole.length > 1 ? `${short} maths practice paper: ${f.title}` : `${short} maths practice paper`, facts: `${questionCount(f)} questions · ${totalMarks(f)} marks · ${hours(f.minutes)}${f.calculator === undefined ? '' : f.calculator ? ' · calculator allowed' : ' · no calculator'}`, answers: whole.length > 1 ? `Answers and working: ${f.title}` : 'Answers and working' })) : [{ paper: paperFor(y, ''), title: `${short} maths practice paper`, facts: '12 questions · about 30 minutes', answers: 'Answers and working' }];
  const faq: [string, string][] = [
    [`Are the ${short} maths practice papers free?`, 'Yes. You can read, print and make as many as you like. There are no adverts and you do not need an account.'],
    ['Do the papers come with answers?', 'Yes. Every question has its answer and the steps to reach it. In the app, most questions also have a moving picture that shows how it works.'],
    ['Can I print them?', `Yes. Print this page from your browser, or make a new paper in the app and choose Print, with or without the answers.`],
    [`Are these past-year ${y.level === 6 ? 'PSLE or school' : 'school'} papers?`, 'No. The questions are original. The papers follow the usual layout and topics of school papers, but they are not copies of them and are not from MOE or SEAB.'],
  ];
  const shares = y.track === 'standard' ? SHARES[y.level] : undefined;
  const body: ReactNode = <><p className="resource-eyebrow">Singapore · {name} · Free, with answers</p><h1>{short} maths practice papers ({name})</h1>
    <p>Here is a complete {name} maths practice paper to do now or print, with the answers and the working below it. When you want another one, the app makes a new {short} paper with new questions. It is free and needs no sign-in.</p><p>{text.papers}</p>
    <p className="resource-actions"><a className="resource-button" href={paperMakerPath(y.level, y.track)}>Make a new {short} paper →</a><a href={gradePath(y.level, y.track)}>{short} maths practice by topic</a><a href={syllabusPath(y.level, y.track)}>{short} maths syllabus</a></p>
    {formats.length > 0 && <section className="resource-panel"><h2>What is in a {short} maths paper</h2><div className="seo-table"><table><thead><tr><th scope="col">Paper</th><th scope="col">Questions</th><th scope="col">Marks</th><th scope="col">Time</th>{y.level > 4 && <th scope="col">Calculator</th>}</tr></thead><tbody>{formats.map(f => <tr key={f.id}><th scope="row">{whole.length === 1 && f === whole[0] ? 'Full paper' : whole.length === 1 ? 'Half paper' : f.title}</th><td>{questionCount(f)}</td><td>{totalMarks(f)}</td><td>{hours(f.minutes)}</td>{y.level > 4 && <td>{f.calculator ? 'Allowed' : 'No'}</td>}</tr>)}</tbody></table></div>
      {shares && <><h3>How often each topic comes up in our papers</h3><p>We set these shares after counting the topics in recent school papers.</p><ul className="seo-shares">{shares.map(([codes, n]) => <li key={codes}><span>{together(codes)}</span><i aria-hidden="true" style={{ width: `${n * 2.2}%` }}/><b>{n}%</b></li>)}</ul></>}</section>}
    {papers.map(p => <PaperOnPage key={p.title} {...p}/>)}{papers.map(p => <PaperAnswers key={p.title} paper={p.paper} title={p.answers}/>)}
    <section className="resource-panel"><h2>Printable {short} maths worksheets by topic</h2><p>Want a worksheet on one topic instead of a whole paper? Pick a topic, choose 6, 12 or 18 questions and print it, with or without the answers.</p><ul className="resource-topic-links">{practicePaperTopics(y.level, y.track).filter(t => t.id !== 'mixed').map(t => <li key={t.id}><a href={`${paperMakerPath(y.level, y.track)}/${t.id}`}>{short} {t.title.toLowerCase()} worksheet</a></li>)}</ul></section>
    <section className="resource-panel"><h2>How to use a practice paper well</h2><ol><li>Do the paper in one go, at a table, without help. For a first try, leave the clock out.</li><li>Mark it together. Sort the mistakes: a slip, a word that was misread, or an idea that is not clear yet.</li><li>Practise only the unclear ideas for a few days. The <a href={gradePath(y.level, y.track)}>{short} lessons and practice questions</a> are sorted by topic.</li><li>Then make a new paper and see whether the same kind of question works.</li></ol></section>
    <Faq title={`Questions about ${short} maths papers`} items={faq}/>
    <section><h2>Maths practice papers for other years</h2><YearTable/></section></>;
  const total = papers.reduce((n, p) => n + p.paper.items.length, 0);
  return { body, faq, total };
}
export function PapersOverview() {
  return <><p className="resource-eyebrow">Singapore · Primary 1 to 6 · Free, with answers</p><h1>Primary maths practice papers, P1 to P6</h1>
    <p>Free Singapore primary maths practice papers for every year, from Primary 1 to Primary 6, with Standard and Foundation maths. Each page has a paper you can read or print at once, with answers and full working. The app makes new papers from more than {MANY} kinds of question.</p>
    <div className="resource-grid">{YEARS.map(y => { const f = schoolFormats(y.level, y.track).filter(f => !f.id.endsWith('HALF')); return <a className="resource-card" key={`${y.level}${y.track}`} href={papersPath(y.level, y.track)}><strong>{shortName(y)} maths practice papers</strong><span>{f.length ? f.map(f => `${f.id === 'PAPER' ? '' : `${f.title}: `}${questionCount(f)} questions, ${totalMarks(f)} marks, ${hours(f.minutes)}`).join(' · ') : '12 mixed questions, about 30 minutes'}</span></a>; })}</div>
    <section className="resource-panel"><h2>Which paper should my child start with?</h2><ul><li><strong>Primary 1 and 2.</strong> There are no weighted exams. One paper a term shows which ideas are clear and which need more play and practice.</li><li><strong>Primary 3 and 4.</strong> Start with a half paper. Choices, short answers and longer problems train different things, so look at each part on its own.</li><li><strong>Primary 5 and 6.</strong> Alternate Paper 1, without a calculator, and Paper 2, with a calculator. In the PSLE year, one full paper a week is enough when the mistakes are worked through.</li></ul></section>
    <section><h2>All years</h2><YearTable/></section></>;
}

/* ---------- Syllabus ---------- */

export function syllabusPageContent(y: Year) {
  const text = yearText(y), short = shortName(y), name = yearName(y), skills = curriculumPath(y.level, y.track), lessons = lessonsFor(y.level, y.track);
  const strands = [...new Set(skills.map(s => s.strand))], topics = [...new Set(skills.map(s => s.topic))];
  const index = YEARS.findIndex(o => o.level === y.level && o.track === y.track), before = y.track === 'standard' ? YEARS[index - 1] : undefined, after = y.track === 'standard' && y.level < 6 ? YEARS[index + 1] : undefined;
  const faq: [string, string][] = [
    [`What topics are in the ${short} maths syllabus?`, `${name} maths has ${topics.length} topics: ${topics.map(t => comma(t).toLowerCase()).join('; ')}.`],
    [`Is this the current ${short} maths syllabus?`, `This page follows the MOE Primary Mathematics syllabus as updated in ${CURRICULUM.revision}. Schools choose their own order, so your child may meet the topics in a different sequence.`],
  ];
  const body: ReactNode = <><p className="resource-eyebrow">Singapore · {name} · {y.track === 'foundation' ? 'Foundation Mathematics' : 'Standard Mathematics'}</p><h1>{short} maths syllabus: all {name} topics</h1><p>{text.syllabus}</p><p>Below is every topic in {name} maths, what a child should be able to do in it, and a free lesson for it.</p>
    <p className="resource-actions"><a className="resource-button" href={gradePath(y.level, y.track)}>Practise {short} maths →</a><a href={papersPath(y.level, y.track)}>{short} maths practice papers</a></p>
    {strands.map(strand => <section key={strand} className="resource-panel"><h2>{strand}</h2>{topics.filter(t => skills.some(s => s.topic === t && s.strand === strand)).map(topic => { const own = skills.filter(s => s.topic === topic && s.strand === strand), ids = new Set(own.map(s => s.id)), guides = lessons.filter(l => l.skillIds.some(id => ids.has(id))); return <div key={topic}><h3>{comma(topic)}</h3><ul>{own.map(s => <li key={s.id}>{s.title}</li>)}</ul>{guides.length > 0 && <p className="seo-more">Lessons: {guides.map((l, i) => <span key={l.id}>{i > 0 && ', '}<a href={guidePath(l.id)}>{l.title}</a></span>)}</p>}</div>; })}</section>)}
    <section className="resource-panel"><h2>Before and after {name}</h2>{before && <p>{yearText(before).syllabus} <a href={syllabusPath(before.level, before.track)}>{shortName(before)} maths syllabus</a></p>}{after && <p>{yearText(after).syllabus} <a href={syllabusPath(after.level, after.track)}>{shortName(after)} maths syllabus</a></p>}{!before && !after && <p>See also the <a href={syllabusPath(y.level, 'standard')}>P{y.level} Standard maths syllabus</a>.</p>}</section>
    <Faq title={`Questions about the ${short} maths syllabus`} items={faq}/><section><h2>Other years</h2><YearTable/></section></>;
  return { body, faq, topics };
}
