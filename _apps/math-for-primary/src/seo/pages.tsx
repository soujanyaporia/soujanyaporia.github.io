import {lessonPractice} from '../teach/lessonPractice';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactNode } from 'react';
import { LESSONS, lessonsFor } from '../teach/catalog';
import { VOICE } from '../teach/voice';
import { TOPIC_NAMES } from '../teach/learningUi';
import { REP_LABEL, type Lesson, type RevealStep, type Tool, type WorldId } from '../teach/model';
import { ToolView } from '../teach/tools/Tools';
import { ACTIVITIES, activitiesFor } from '../primary/catalog';
import { CURRICULUM, CURRICULUM_SKILLS, type Track } from '../school/curriculum';
import { PAPERS_PATH, PUBLIC_BASE, SITE_URL, gradePath, guidePath, paperMakerPath, papersPath, syllabusPath } from './paths';
import { topicPath, topicSlugs } from './topics';
import { Story } from '../home/Story';
import { lessonSearchTopic } from './metadata';
import { Faq, Mistakes, PapersOverview, Samples, YearTable, faqSchema, paperPageContent, shortName, syllabusPageContent, yearText } from './practice';

const NAME = 'Singapore Primary Maths';
const paths: { level: number; track: Track; intro: string }[] = [
  { level: 1, track: 'standard', intro: 'Start with counting to 100, tens and ones, number bonds, addition and subtraction. Use pictures to explore equal groups, money, clocks, shapes and picture graphs.' },
  { level: 2, track: 'standard', intro: 'Build numbers to 1000, connect multiplication with division, and represent fractions as equal parts. Practise money, measurement, clocks and picture graphs with scales.' },
  { level: 3, track: 'standard', intro: 'Work with four-digit numbers, multiplication and division with remainders. Explore equivalent fractions, time and duration, area, perimeter, angles and bar graphs.' },
  { level: 4, track: 'standard', intro: 'Connect factors, multiples, mixed numbers and decimal place value. Explore composite areas, symmetry, angles, solids, nets, tables and graphs.' },
  { level: 5, track: 'standard', intro: 'Learn fraction multiplication, mixed-number calculations, percentages and rate. Connect triangle area, volume and angle properties to pictures and worked examples.' },
  { level: 6, track: 'standard', intro: 'Reason about fraction division, percentages, ratio and algebra. Use visual models to explore circles, volume and averages, then explain each step of your solution.' },
  { level: 5, track: 'foundation', intro: 'Revisit whole numbers, fractions and decimals with smaller steps. Connect rate, money, measurement, angles and graphs to concrete pictures before practising.' },
  { level: 6, track: 'foundation', intro: 'Build on fractions and decimals, then explore percentages, area, volume, angles and averages. Use the models and worked examples to check the meaning of each calculation.' },
];
const topicIntroductions: Record<WorldId, string> = {
  'number-kingdom': 'Use counters and place-value models to connect quantities with written numbers. Start with counting and comparing, then move to rounding, factors, multiples and order of operations.',
  'operation-station': 'Explore what joining, taking away, equal groups and fair sharing mean. Number bonds, arrays and bar models connect these ideas to addition, subtraction, multiplication and division.',
  'fraction-forest': 'Begin with equal parts of one whole. Compare fraction strips, find equivalent fractions, and connect mixed numbers and fraction calculations to pictures rather than memorising rules alone.',
  'decimal-depths': 'Connect tenths, hundredths and thousandths to place value and fractions. Compare and round decimals before using their place values to explain calculations.',
  'measurement-metro': 'Choose a unit before measuring. Explore length, mass, volume, money and time, then connect conversions and calculations to the quantity being measured.',
  'geometry-galaxy': 'Look for shape properties, perpendicular heights and equal angles. Use diagrams to explain area and perimeter, explore symmetry and nets, and connect circles and solids to measurements.',
  'data-city': 'Read the labels and scale before reading a graph. Explore picture graphs, bar graphs, tables and other data displays, then connect averages to equal sharing.',
  'ratio-realm': 'Identify what the quantities compare. Use equal units to reason about ratios, parts out of 100 for percentages, and an amount per unit for rate.',
  'algebra-academy': 'Use a letter to represent an unknown quantity. A balance model shows why both sides of an equation must stay equal while you find the missing value.',
};
const gradeName = (level: number, track = 'standard') => `Primary ${level}${track === 'foundation' ? ' Foundation' : ''}`;
const absolute = (path: string) => `https://soujanyaporia.github.io${path}`;
const list = (values: string[]) => <ul>{values.map((value, i) => <li key={i}>{value}</li>)}</ul>;
const paragraph = (text?: string) => text ? <p>{text}</p> : null;

function GradeLinks() {
  return <div className="resource-grid">{paths.map(p => <a className="resource-card" key={`${p.level}${p.track}`} href={gradePath(p.level, p.track)}><strong>{gradeName(p.level, p.track)} maths</strong><span>{lessonsFor(p.level, p.track).length} lessons · {activitiesFor(p.level, p.track).length} activities</span><span>{p.intro}</span></a>)}</div>;
}
function TopicLinks() {
  return <ul className="resource-topic-links">{(Object.keys(topicSlugs) as WorldId[]).map(world => <li key={world}><a href={topicPath(world)}>{TOPIC_NAMES[world]}</a></li>)}</ul>;
}
function ContentNote() {
  return <aside className="resource-note"><h2>About these lessons</h2><p>Made with the help of AI. Questions, explanations and diagrams can contain mistakes; a qualified teacher has not reviewed every item. Use these resources with a teacher or parent and check anything that looks wrong.</p><p>The app maps selected objectives from the <a href={CURRICULUM.source}>MOE Primary Mathematics syllabus, updated {CURRICULUM.revision}</a>. It is an independent resource, not an official or MOE-endorsed assessment. Automated checks do not establish teaching effectiveness.</p><p>Developed by <a href="https://soujanyaporia.github.io/">Soujanya Poria</a>. <a href={`${PUBLIC_BASE}#/about`}>About, privacy and AI</a>.</p></aside>;
}
/** The same page a new visitor scrolls in the app, readable before any JavaScript runs. */
export function HomeDirectory() {
  return <section className="resource-home" id="public-maths-resources"><Story/></section>;
}
function LessonLinks({ lessons }: { lessons: Lesson[] }) {
  return <ul className="resource-lesson-list">{lessons.map(l => <li key={l.id}><a href={guidePath(l.id)}>{l.title}</a><span>{l.objectives[0]} · About {l.minutes} minutes</span></li>)}</ul>;
}
function Model({ tool }: { tool?: Tool }) {
  return tool ? <div className="resource-model"><ToolView tool={tool} staticView/></div> : null;
}
function Steps({ steps }: { steps: RevealStep[] }) {
  return <ol className="resource-steps">{steps.map((step, i) => <li key={i}>{paragraph(step.caption)}<p>{step.text}</p>{step.math && <p className="resource-equation">{step.math}</p>}{paragraph(step.because)}<Model tool={step.tool}/>{step.ask && <details><summary>{step.ask.prompt}</summary><p>{step.ask.answer}{step.ask.unit ? ` ${step.ask.unit}` : ''}</p></details>}{step.wonder && <details><summary>{step.wonder.question}</summary><p>{step.wonder.answer}</p></details>}</li>)}</ol>;
}
function LessonArticle({ lesson }: { lesson: Lesson }) {
  const worked = lesson.stages.filter(s => s.kind === 'worked');
  const explain = lesson.stages.filter(s => s.kind === 'explain');
  const prerequisites = lesson.prerequisites.map(id => {
    const earlier = LESSONS.find(l => l.id === id) ?? LESSONS.find(l => l.skillIds.includes(id));
    return <li key={id}>{earlier ? <a href={guidePath(earlier.id)}>{earlier.title}</a> : CURRICULUM_SKILLS.find(s => s.id === id)?.title ?? id}</li>;
  });
  const related = LESSONS.filter(l => l.id !== lesson.id && l.level === lesson.level && l.world === lesson.world && (l.track === lesson.track || l.track === 'both' || lesson.track === 'both')).slice(0, 6);
  return <>
    <p className="resource-eyebrow">{gradeName(lesson.level, lesson.track)} maths · {TOPIC_NAMES[lesson.world]} · About {lesson.minutes} minutes</p>
    <h1>{lesson.title}</h1>{paragraph(VOICE.get(lesson.id)?.idea)}<p className="resource-objective">Syllabus objective: {lesson.objectives[0]}</p>
    <p className="resource-actions"><a className="resource-button" href={`${PUBLIC_BASE}#/teach/${lesson.id}`}>Start the interactive lesson →</a><a href={`${PUBLIC_BASE}#/activity/${lesson.activityId}`}>{lessonPractice(lesson)?.label}</a></p>
    <section className="resource-panel"><h2>What you will learn</h2>{list(lesson.objectives)}<p>Models used: {lesson.representations.map(r => REP_LABEL[r]).join(', ')}.</p>{prerequisites.length > 0 && <><h3>Before you start</h3><ul>{prerequisites}</ul></>}</section>
    {explain.map((s, i) => <section className="resource-panel" key={`explain${i}`}><h2>{s.title}</h2>{paragraph(s.example)}{s.frames?.length ? <Steps steps={s.frames}/> : <>{paragraph(s.text)}{s.math && <p className="resource-equation">{s.math}</p>}<Model tool={s.tool}/></>}{s.why && <details><summary>{s.why.question}</summary><p>{s.why.answer}</p><Model tool={s.why.tool}/></details>}</section>)}
    {worked.map((s, i) => <section className="resource-panel" key={`worked${i}`}><h2>Worked example{i ? ` ${i + 1}` : ''}{s.title.toLowerCase() !== 'worked example' ? `: ${s.title}` : ''}</h2><p>{s.problem}</p><Model tool={s.tool}/><Steps steps={s.steps}/></section>)}
    <section className="resource-panel"><h2>Common mistakes to discuss</h2><ul>{lesson.misconceptions.map((m, i) => <li key={i}><strong>{m.name}.</strong> {m.fix}</li>)}</ul><h2>Check your understanding</h2>{list(lesson.canDo)}<p>Explain your reasoning to an adult, then try a fresh question in the interactive lesson. A result from one attempt is not proof of lasting mastery.</p><a className="resource-button" href={`${PUBLIC_BASE}#/teach/${lesson.id}`}>Try this lesson →</a></section>
    {related.length > 0 && <section><h2>Related {gradeName(lesson.level, lesson.track)} lessons</h2><LessonLinks lessons={related}/></section>}
    {(lesson.track === 'both' ? ['standard' as Track] : [lesson.track as Track]).map(track => <p key={track}>More for this year: <a href={gradePath(lesson.level, track)}>P{lesson.level}{track === 'foundation' ? ' Foundation' : ''} maths practice</a>, <a href={papersPath(lesson.level, track)}>P{lesson.level}{track === 'foundation' ? ' Foundation' : ''} maths practice papers</a> and the <a href={syllabusPath(lesson.level, track)}>P{lesson.level}{track === 'foundation' ? ' Foundation' : ''} maths syllabus</a>.</p>)}
    <ContentNote/>
  </>;
}
export interface PublicPage { path: string; title: string; description: string; html: string; schema: Record<string, unknown>[] }
function page(path: string, title: string, description: string, body: ReactNode, crumbs: { name: string; path: string }[], resource?: Lesson, more: Record<string, unknown>[] = []): PublicPage {
  const url = absolute(path);
  const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absolute(c.path) })) };
  const schema: Record<string, unknown>[] = [breadcrumb, {
    '@context': 'https://schema.org', '@type': resource ? 'LearningResource' : 'CollectionPage',
    name: title, description, url, inLanguage: 'en-SG', isAccessibleForFree: true,
    isPartOf: { '@type': 'WebSite', name: NAME, url: SITE_URL },
    ...(resource ? { learningResourceType: 'Lesson', educationalLevel: gradeName(resource.level, resource.track), teaches: resource.objectives, about: TOPIC_NAMES[resource.world] } : {}),
  }, ...more];
  const html = renderToStaticMarkup(<><a className="resource-skip" href="#content">Skip to content</a><header className="resource-header"><a href={PUBLIC_BASE}>{NAME}</a><nav aria-label="Main navigation"><a href={`${PUBLIC_BASE}lessons/`}>Lessons</a><a href={PAPERS_PATH}>Practice papers</a><a href={`${PUBLIC_BASE}#/`}>Start learning →</a></nav></header><main id="content" className="resource-main"><nav aria-label="Breadcrumb"><ol className="resource-breadcrumbs">{crumbs.map((c, i) => <li key={c.path}>{i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <a href={c.path}>{c.name}</a>}</li>)}</ol></nav>{body}</main><footer className="resource-footer"><a href={PUBLIC_BASE}>Singapore Primary Maths</a><a href={`${PUBLIC_BASE}lessons/`}>All lessons</a><a href={PAPERS_PATH}>Maths practice papers</a><a href={`${PUBLIC_BASE}#/about`}>About, privacy &amp; AI</a></footer></>);
  // Pictures that count along in the app are plain pictures on a page that has no script.
  return { path, title, description, html: html.replace(/<button type="button"/g, '<span').replace(/<\/button>/g, '</span>').replace(/ aria-pressed="false"/g, ''), schema };
}
export function publicPages(): PublicPage[] {
  const home = { name: 'Maths home', path: PUBLIC_BASE };
  const directory = { name: 'Lesson guides', path: `${PUBLIC_BASE}lessons/` };
  const pages = [page(directory.path, 'Free Singapore Primary Maths Lessons | P1–P6', `Browse ${LESSONS.length} free Singapore Primary 1–6 maths lessons with visual explanations, worked examples and interactive practice, including Foundation maths.`, <><h1>Singapore primary maths lessons</h1><p>Choose a year or topic, read a worked example and explore the idea through interactive practice. All {LESSONS.length} lesson guides can be read without an account. Guest progress in the app stays on your device.</p><h2>Choose your primary level</h2><GradeLinks/><h2>Choose a maths topic</h2><TopicLinks/><h2>Practice, papers and syllabus for each year</h2><YearTable/><h2>How to use a lesson</h2><ol><li>Read the objective and revisit any earlier ideas linked under “Before you start”.</li><li>Follow the explanation and worked example. Explain what the model represents.</li><li>Open the interactive lesson to move the models, practise, ask for a clue and check your understanding.</li></ol><ContentNote/></>, [home, directory])];
  pages.push(page(PAPERS_PATH, 'Free Primary Maths Practice Papers with Answers | P1–P6 Singapore', 'Free Singapore primary maths practice papers for P1, P2, P3, P4, P5 and P6, with answers and full working. Read or print them, or make a new paper with one tap.', <><PapersOverview/><ContentNote/></>, [home, { name: 'Practice papers', path: PAPERS_PATH }]));
  for (const p of paths) {
    const lessons = lessonsFor(p.level, p.track), name = gradeName(p.level, p.track), path = gradePath(p.level, p.track);
    const worlds = [...new Set(lessons.map(l => l.world))];
    const short = shortName(p), text = yearText(p), kinds = activitiesFor(p.level, p.track).length;
    pages.push(page(path, p.track === 'foundation' ? `${short} Maths Practice (Free) | Primary ${p.level}, Singapore` : `${short} Maths Practice & Lessons, Free | Primary ${p.level} Singapore`, `Free ${short} maths practice with answers for Singapore Primary ${p.level}: ${text.focus}. ${lessons.length} lessons, ${kinds} kinds of question and printable papers.`, <><p className="resource-eyebrow">Singapore · {p.track === 'foundation' ? 'Foundation Mathematics' : 'Standard Mathematics'}</p><h1>{short} maths practice and lessons ({name})</h1>
      <p>Free {name} maths for Singapore children: {lessons.length} lessons with moving pictures, {kinds} kinds of practice question with worked answers, and full practice papers. There are no adverts, and no sign-in is needed.</p>
      <p className="resource-actions"><a className="resource-button" href={`${PUBLIC_BASE}#/teach/${lessons[0].id}`}>Start the first {short} lesson →</a><a href={papersPath(p.level, p.track)}>{short} maths practice papers</a><a href={syllabusPath(p.level, p.track)}>{short} maths syllabus</a></p>
      {text.practice.map(t => <p key={t}>{t}</p>)}
      {p.level >= 5 && <p>Looking for the other path? <a href={gradePath(p.level, p.track === 'standard' ? 'foundation' : 'standard')}>{gradeName(p.level, p.track === 'standard' ? 'foundation' : 'standard')} maths</a>.</p>}
      <Samples year={p}/>
      <h2>All {short} maths topics and lessons</h2><p>{p.intro}</p><nav aria-label="Topics in this year"><ul className="resource-topic-links">{worlds.map(world => <li key={world}><a href={`#${topicSlugs[world]}`}>{TOPIC_NAMES[world]}</a></li>)}</ul></nav>{worlds.map(world => <section key={world} id={topicSlugs[world]} className="resource-panel"><h3>{name} {TOPIC_NAMES[world].toLowerCase()}</h3><LessonLinks lessons={lessons.filter(l => l.world === world)}/><p><a href={topicPath(world)}>{TOPIC_NAMES[world]} in every primary year →</a></p></section>)}
      <Mistakes year={p}/>
      <section className="resource-panel"><h2>A simple week of {short} maths practice</h2><p>{text.week}</p><p>The <a href={`${PUBLIC_BASE}#/daily`}>daily practice</a> in the app picks a short set for you, and <a href={paperMakerPath(p.level, p.track)}>the paper maker</a> prints a new {short} paper whenever you want one.</p></section>
      <section className="resource-panel"><h2>{short} maths practice papers</h2><p>{text.papers}</p><p><a className="resource-button" href={papersPath(p.level, p.track)}>See a {short} paper with answers →</a></p></section>
      <Faq title={`Questions parents ask about ${short} maths`} items={text.faq}/>
      <section><h2>Other years</h2><YearTable/></section><ContentNote/></>, [home, directory, { name: `${name} maths`, path }], undefined, [faqSchema(text.faq)]));
    const paper = paperPageContent(p), papersHome = { name: 'Practice papers', path: PAPERS_PATH };
    pages.push(page(papersPath(p.level, p.track), p.track === 'foundation' ? `${short} Maths Practice Papers with Answers | Free` : `${short} Maths Practice Papers with Answers | Free, Primary ${p.level}`, `Free ${name} maths practice paper to read or print: ${paper.total} questions with answers and full working. Make as many new ${short} maths papers as you like, no sign-up.`, <>{paper.body}<ContentNote/></>, [home, papersHome, { name: `${name} papers`, path: papersPath(p.level, p.track) }], undefined, [faqSchema(paper.faq)]));
    const syllabus = syllabusPageContent(p);
    pages.push(page(syllabusPath(p.level, p.track), `${short} Maths Syllabus: All ${p.track === 'foundation' ? 'Topics' : `Primary ${p.level} Topics`} | Singapore`, `The ${name} maths syllabus in plain words: ${syllabus.topics.slice(0, 5).map(t => t.toLowerCase()).join(', ')} and more. See every ${short} topic, with a free lesson for each.`, <>{syllabus.body}<ContentNote/></>, [home, { name: `${name} maths`, path }, { name: `${short} syllabus`, path: syllabusPath(p.level, p.track) }], undefined, [faqSchema(syllabus.faq)]));
  }
  for (const world of Object.keys(topicSlugs) as WorldId[]) {
    const path = topicPath(world), name = TOPIC_NAMES[world];
    pages.push(page(path, `${name} Lessons for Singapore Primary Maths`, `Free ${name.toLowerCase()} lessons for Singapore primary pupils. Read visual explanations and worked examples, then practise with interactive models.`, <><h1>{name} for Singapore primary maths</h1><p>{topicIntroductions[world]}</p><p>Choose your primary level and path. Each guide links to the interactive lesson and its prerequisite ideas.</p>{paths.map(p => {
      const lessons = lessonsFor(p.level, p.track).filter(l => l.world === world);
      return lessons.length > 0 && <section className="resource-panel" key={`${p.level}${p.track}`}><h2>{gradeName(p.level, p.track)} {name.toLowerCase()}</h2><LessonLinks lessons={lessons}/><a href={gradePath(p.level, p.track)}>{shortName(p)} maths practice and lessons →</a></section>;
    })}<ContentNote/></>, [home, directory, { name, path }]));
  }
  for (const l of LESSONS) {
    const path = guidePath(l.id), name = gradeName(l.level, l.track), topic = lessonSearchTopic(l);
    pages.push(page(path, `${topic} | Singapore ${name} Maths`, `${name} maths (P${l.level}), Singapore: ${topic}. A free lesson with moving pictures, a worked example and practice questions.`, <LessonArticle lesson={l}/>, [home, directory, { name: `${name} maths`, path: gradePath(l.level, l.track) }, { name: l.title, path }], l));
  }
  return pages;
}
export const homeDirectoryHtml = () => renderToStaticMarkup(<HomeDirectory/>);
export const homeSchema = {
  '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, alternateName: ['Singapore Primary Math', 'P1–P6 Maths Practice'],
  url: SITE_URL, inLanguage: 'en-SG', description: `Free Singapore Primary 1–6 maths practice, lessons and practice papers with ${LESSONS.length} visual lessons and ${ACTIVITIES.length} activities.`,
};
