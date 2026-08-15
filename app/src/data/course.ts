/**
 * Every piece of content the prototype shows lives here. Swapping in the real
 * pilot syllabus means editing this file and nothing else.
 *
 * Dates are relative to page load so the demo never goes stale: session S06 is
 * always live right now, S01-S05 are behind you, S07-S14 are ahead.
 */

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

const LIVE_INDEX = 6
const SESSION_MINUTES = 90

const now = Date.now()
const HALF_HOUR = 30 * 60 * 1000
/** The live session started on the last half hour, so clock times read cleanly. */
const liveStart = Math.floor(now / HALF_HOUR) * HALF_HOUR

/**
 * Sessions run twice a week on a 3-then-4 day rhythm, so every session lands on
 * one of two weekdays at the same hour. A flat 3.5-day cadence would swing the
 * clock time by twelve hours on alternate sessions.
 */
function dayOffset(index: number): number {
  const k = index - LIVE_INDEX
  if (k >= 0) return Math.floor(k / 2) * 7 + (k % 2) * 3
  const m = -k
  return -(Math.floor(m / 2) * 7 + (m % 2) * 4)
}

const startOf = (index: number) => new Date(liveStart + dayOffset(index) * DAY)

export type Institution = {
  id: string
  name: string
  short: string
  city: string
}

export type MaterialKind = 'deck' | 'reading' | 'template' | 'dataset' | 'recording'

export type Material = {
  id: string
  kind: MaterialKind
  title: string
  meta: string
}

export type Deliverable = {
  id: string
  title: string
  brief: string
  dueAt: Date
  submitted: boolean
  submittedNote?: string
  feedback?: { from: string; note: string }
}

export type SessionFormat = 'Live studio' | 'Workshop' | 'Critique' | 'Guest builder' | 'Demo day'

export type Session = {
  id: string
  code: string
  index: number
  title: string
  summary: string
  startsAt: Date
  durationMin: number
  format: SessionFormat
  materials: Material[]
  deliverable?: Deliverable
  recordingMin?: number
  cohortAttended?: number
}

export type Video = {
  id: string
  code: string
  title: string
  blurb: string
  minutes: number
  track: string
  watched: boolean
}

export type Activity = {
  id: string
  who: string
  initials: string
  action: string
  target: string
  at: Date
}

export type Prerequisite = {
  id: string
  title: string
  detail: string
  done: boolean
}

export type ProfileField = {
  id: string
  label: string
  weight: number
  filled: boolean
  value?: string
}

export const institutions: Institution[] = [
  { id: 'bits', name: 'BITS Pilani', short: 'BITS', city: 'Pilani' },
  { id: 'imi', name: 'International Management Institute', short: 'IMI', city: 'New Delhi' },
  { id: 'srm', name: 'SRM Institute of Science and Technology', short: 'SRM', city: 'Chennai' },
]

/** Enrollment is self-service but closed: only these codes resolve to a cohort. */
export const batchCodes: Record<string, { institutionId: string; cohortId: string }> = {
  'BITS-P26': { institutionId: 'bits', cohortId: 'bits-p26' },
  'IMI-D26': { institutionId: 'imi', cohortId: 'imi-d26' },
  'SRM-C26': { institutionId: 'srm', cohortId: 'srm-c26' },
}

export type Cohort = {
  id: string
  code: string
  institution: Institution
  size: number
  instructor: { name: string; role: string; initials: string }
  mentors: { name: string; role: string; initials: string }[]
}

export const cohorts: Record<string, Cohort> = {
  'bits-p26': {
    id: 'bits-p26',
    code: 'BITS-P26',
    institution: institutions[0],
    size: 48,
    instructor: { name: 'Savitha A', role: 'Course lead', initials: 'SA' },
    mentors: [
      { name: 'Ganesh R', role: 'Engineering mentor', initials: 'GR' },
      { name: 'Paridhi M', role: 'Research mentor', initials: 'PM' },
      { name: 'Hardik S', role: 'Design mentor', initials: 'HS' },
    ],
  },
  'imi-d26': {
    id: 'imi-d26',
    code: 'IMI-D26',
    institution: institutions[1],
    size: 50,
    instructor: { name: 'Savitha A', role: 'Course lead', initials: 'SA' },
    mentors: [
      { name: 'Ganesh R', role: 'Engineering mentor', initials: 'GR' },
      { name: 'Paridhi M', role: 'Research mentor', initials: 'PM' },
    ],
  },
  'srm-c26': {
    id: 'srm-c26',
    code: 'SRM-C26',
    institution: institutions[2],
    size: 42,
    instructor: { name: 'Savitha A', role: 'Course lead', initials: 'SA' },
    mentors: [{ name: 'Hardik S', role: 'Design mentor', initials: 'HS' }],
  },
}

export const course = {
  id: 'pb-101',
  code: 'PB-101',
  title: 'Ship a product in seven weeks',
  strapline:
    'Fourteen sessions from a vague hunch to something real people use. You build the whole way through.',
  objectives: [
    'Scope, design, and ship a working product from idea to launch.',
    'Run user research and turn raw notes into decisions you can defend.',
    'Prioritise under real constraints instead of building everything.',
    'Give and take critique the way a practising team does.',
    'Leave with a portfolio artifact and a cohort that keeps pushing you.',
  ],
  sessionCount: 14,
  weeks: 7,
}

const deck = (id: string, title: string, meta: string): Material => ({
  id,
  kind: 'deck',
  title,
  meta,
})
const reading = (id: string, title: string, meta: string): Material => ({
  id,
  kind: 'reading',
  title,
  meta,
})
const template = (id: string, title: string, meta: string): Material => ({
  id,
  kind: 'template',
  title,
  meta,
})

export const sessions: Session[] = [
  {
    id: 's01',
    code: 'S01',
    index: 1,
    title: 'Orientation: how this cohort works',
    summary:
      'What we expect from you, what you can expect from us, and how the next seven weeks are structured.',
    startsAt: startOf(1),
    durationMin: SESSION_MINUTES,
    format: 'Live studio',
    recordingMin: 84,
    cohortAttended: 46,
    materials: [
      deck('m01a', 'Cohort charter', 'PDF · 12 slides'),
      reading('m01b', 'How mastery-based progression works here', '6 min read'),
    ],
  },
  {
    id: 's02',
    code: 'S02',
    index: 2,
    title: 'Finding a problem worth solving',
    summary:
      'Most products fail because the problem was never real. Pressure-testing your hunch before you spend a week on it.',
    startsAt: startOf(2),
    durationMin: SESSION_MINUTES,
    format: 'Live studio',
    recordingMin: 91,
    cohortAttended: 44,
    materials: [
      deck('m02a', 'Problem framing', 'PDF · 24 slides'),
      template('m02b', 'Problem statement worksheet', 'Doc template'),
    ],
    deliverable: {
      id: 'd02',
      title: 'One-page problem statement',
      brief:
        'Write the problem you intend to solve in a single page: who has it, how you know, and what happens today instead.',
      dueAt: new Date(startOf(2).getTime() + 3 * DAY),
      submitted: true,
      submittedNote: 'Submitted 11 days ago',
      feedback: {
        from: 'Paridhi M',
        note: 'Strong on who, thin on evidence. Bring two real quotes to S03 and this gets sharp.',
      },
    },
  },
  {
    id: 's03',
    code: 'S03',
    index: 3,
    title: 'User research in five days',
    summary: 'Recruiting, scripting, and running interviews that produce something you can act on.',
    startsAt: startOf(3),
    durationMin: SESSION_MINUTES,
    format: 'Workshop',
    recordingMin: 96,
    cohortAttended: 43,
    materials: [
      deck('m03a', 'Interview craft', 'PDF · 31 slides'),
      template('m03b', 'Interview script scaffold', 'Doc template'),
      reading('m03c', 'Questions that bias the answer', '9 min read'),
    ],
  },
  {
    id: 's04',
    code: 'S04',
    index: 4,
    title: 'Synthesis: from notes to insight',
    summary: 'Turning forty pages of transcript into three decisions you can build against.',
    startsAt: startOf(4),
    durationMin: SESSION_MINUTES,
    format: 'Workshop',
    recordingMin: 88,
    cohortAttended: 41,
    materials: [
      deck('m04a', 'Synthesis methods', 'PDF · 19 slides'),
      template('m04b', 'Affinity board starter', 'FigJam template'),
    ],
    deliverable: {
      id: 'd04',
      title: 'Research synthesis board',
      brief:
        'Cluster your interview notes and land on three insights. Each insight needs at least two independent sources.',
      dueAt: new Date(startOf(4).getTime() + 3 * DAY),
      submitted: true,
      submittedNote: 'Submitted 4 days ago',
      feedback: {
        from: 'Ganesh R',
        note: 'Insight two is really a feature request in disguise. Worth another pass before you scope.',
      },
    },
  },
  {
    id: 's05',
    code: 'S05',
    index: 5,
    title: 'Defining the smallest useful thing',
    summary: 'Scoping a first version that is genuinely useful rather than merely small.',
    startsAt: startOf(5),
    durationMin: SESSION_MINUTES,
    format: 'Live studio',
    recordingMin: 79,
    cohortAttended: 40,
    materials: [
      deck('m05a', 'Scoping the first cut', 'PDF · 22 slides'),
      reading('m05b', 'Useful beats small', '7 min read'),
    ],
  },
  {
    id: 's06',
    code: 'S06',
    index: 6,
    title: 'Prioritisation under real constraints',
    summary:
      'You have four weeks and no team. Deciding what to build, what to fake, and what to drop.',
    startsAt: startOf(6),
    durationMin: SESSION_MINUTES,
    format: 'Live studio',
    cohortAttended: 38,
    materials: [
      deck('m06a', 'Constraint-driven prioritisation', 'PDF · 27 slides'),
      template('m06b', 'Build / fake / drop grid', 'Doc template'),
    ],
    deliverable: {
      id: 'd06',
      title: 'Build, fake, or drop grid',
      brief:
        'Sort every feature on your list into build, fake, or drop, and write one line defending each call.',
      dueAt: new Date(now + 2 * DAY + 6 * HOUR),
      submitted: false,
    },
  },
  {
    id: 's07',
    code: 'S07',
    index: 7,
    title: 'Wireframing the core flow',
    summary: 'Low fidelity, high speed. Getting the shape of the thing out of your head.',
    startsAt: startOf(7),
    durationMin: SESSION_MINUTES,
    format: 'Workshop',
    materials: [template('m07a', 'Flow wireframe kit', 'Figma file')],
  },
  {
    id: 's08',
    code: 'S08',
    index: 8,
    title: 'Prototype critique: round one',
    summary: 'Your work on the wall, in front of the cohort. Structured critique, no hedging.',
    startsAt: startOf(8),
    durationMin: SESSION_MINUTES,
    format: 'Critique',
    materials: [reading('m08a', 'How to give critique that lands', '5 min read')],
    deliverable: {
      id: 'd08',
      title: 'Clickable prototype, first pass',
      brief: 'A prototype a stranger can complete the core flow in, without you narrating.',
      dueAt: new Date(startOf(8).getTime() + 2 * DAY),
      submitted: false,
    },
  },
  {
    id: 's09',
    code: 'S09',
    index: 9,
    title: 'Building the landing page',
    summary: 'Saying what your product is in a way that makes someone want it.',
    startsAt: startOf(9),
    durationMin: SESSION_MINUTES,
    format: 'Workshop',
    materials: [],
  },
  {
    id: 's10',
    code: 'S10',
    index: 10,
    title: 'Instrumentation and first metrics',
    summary: 'Deciding what to measure before you ship, so the data means something after.',
    startsAt: startOf(10),
    durationMin: SESSION_MINUTES,
    format: 'Live studio',
    materials: [],
    deliverable: {
      id: 'd10',
      title: 'Measurement plan',
      brief: 'One activation metric, one retention metric, and how each will be captured.',
      dueAt: new Date(startOf(10).getTime() + 3 * DAY),
      submitted: false,
    },
  },
  {
    id: 's11',
    code: 'S11',
    index: 11,
    title: 'Talking to users again',
    summary: 'Putting the prototype in front of the people you built it for.',
    startsAt: startOf(11),
    durationMin: SESSION_MINUTES,
    format: 'Workshop',
    materials: [],
  },
  {
    id: 's12',
    code: 'S12',
    index: 12,
    title: 'Iterating on evidence',
    summary: 'Changing your mind in public, with reasons. The part most people skip.',
    startsAt: startOf(12),
    durationMin: SESSION_MINUTES,
    format: 'Critique',
    materials: [],
    deliverable: {
      id: 'd12',
      title: 'Change log with rationale',
      brief: 'Every change you made after testing, and the evidence that prompted it.',
      dueAt: new Date(startOf(12).getTime() + 3 * DAY),
      submitted: false,
    },
  },
  {
    id: 's13',
    code: 'S13',
    index: 13,
    title: 'The pitch: telling the product story',
    summary: 'Five minutes to make someone care. Built and rehearsed in the room.',
    startsAt: startOf(13),
    durationMin: SESSION_MINUTES,
    format: 'Guest builder',
    materials: [],
  },
  {
    id: 's14',
    code: 'S14',
    index: 14,
    title: 'Demo day and peer review',
    summary: 'You ship, the cohort responds, and the work goes public.',
    startsAt: startOf(14),
    durationMin: 150,
    format: 'Demo day',
    materials: [],
    deliverable: {
      id: 'd14',
      title: 'Shipped product and write-up',
      brief:
        'A live link anyone can use, plus a short write-up of what you built, for whom, and what you learned.',
      dueAt: new Date(startOf(14).getTime() + 1 * DAY),
      submitted: false,
    },
  },
]

/**
 * How many cohort members have completed the work through each session.
 * This is what the density band on the Pace Line renders.
 */
export const cohortCompletion: number[] = [0, 1, 2, 4, 9, 16, 9, 5, 2, 0, 0, 0, 0, 0]

export const selfPacedVideos: Video[] = [
  {
    id: 'v1',
    code: 'V01',
    title: 'What a product builder actually does all day',
    blurb: 'A tour of the job before you commit seven weeks to learning it.',
    minutes: 11,
    track: 'Foundations',
    watched: true,
  },
  {
    id: 'v2',
    code: 'V02',
    title: 'Reading a product teardown',
    blurb: 'How to look at someone else’s product and see the decisions underneath.',
    minutes: 18,
    track: 'Foundations',
    watched: true,
  },
  {
    id: 'v3',
    code: 'V03',
    title: 'Recruiting people to talk to you',
    blurb: 'The unglamorous part of research, solved in an afternoon.',
    minutes: 14,
    track: 'Research',
    watched: true,
  },
  {
    id: 'v4',
    code: 'V04',
    title: 'Running an interview without leading the witness',
    blurb: 'Recorded session with annotations on where the questions go wrong.',
    minutes: 26,
    track: 'Research',
    watched: false,
  },
  {
    id: 'v5',
    code: 'V05',
    title: 'Figma for people who are not designers',
    blurb: 'Enough to build a prototype nobody has to apologise for.',
    minutes: 32,
    track: 'Design',
    watched: false,
  },
  {
    id: 'v6',
    code: 'V06',
    title: 'Layout, hierarchy, and why your screen feels wrong',
    blurb: 'The three fixes that account for most of the gap.',
    minutes: 21,
    track: 'Design',
    watched: false,
  },
  {
    id: 'v7',
    code: 'V07',
    title: 'Shipping something without a backend',
    blurb: 'How far you can get on static hosting and a form.',
    minutes: 19,
    track: 'Build',
    watched: false,
  },
  {
    id: 'v8',
    code: 'V08',
    title: 'Instrumenting a product in one sitting',
    blurb: 'Events, funnels, and the two dashboards worth having.',
    minutes: 24,
    track: 'Build',
    watched: false,
  },
  {
    id: 'v9',
    code: 'V09',
    title: 'The five-minute product pitch',
    blurb: 'Structure, pacing, and the slide everyone gets wrong.',
    minutes: 16,
    track: 'Story',
    watched: false,
  },
]

export const cohortActivity: Activity[] = [
  {
    id: 'a1',
    who: 'Ananya Iyer',
    initials: 'AI',
    action: 'submitted',
    target: 'Build, fake, or drop grid',
    at: new Date(now - 18 * 60 * 1000),
  },
  {
    id: 'a2',
    who: 'Rohit Menon',
    initials: 'RM',
    action: 'joined',
    target: 'S06 Prioritisation under real constraints',
    at: new Date(now - 24 * 60 * 1000),
  },
  {
    id: 'a3',
    who: 'Devika Nair',
    initials: 'DN',
    action: 'shipped',
    target: 'Landing page, first draft',
    at: new Date(now - 3 * HOUR),
  },
  {
    id: 'a4',
    who: 'Karthik Raman',
    initials: 'KR',
    action: 'reviewed',
    target: 'Ananya’s synthesis board',
    at: new Date(now - 7 * HOUR),
  },
  {
    id: 'a5',
    who: 'Meera Joshi',
    initials: 'MJ',
    action: 'completed',
    target: 'S05 Defining the smallest useful thing',
    at: new Date(now - 1 * DAY),
  },
  {
    id: 'a6',
    who: 'Aditya Verma',
    initials: 'AV',
    action: 'submitted',
    target: 'Research synthesis board',
    at: new Date(now - 1 * DAY - 5 * HOUR),
  },
]

export const prerequisites: Prerequisite[] = [
  {
    id: 'p1',
    title: 'Complete your profile',
    detail: 'Your goal and background shape which briefs and mentors you get matched to.',
    done: false,
  },
  {
    id: 'p2',
    title: 'Set up your build toolkit',
    detail: 'A Figma account and a place to push code. Both free.',
    done: true,
  },
  {
    id: 'p3',
    title: 'Read the cohort charter',
    detail: 'What you commit to, and what the cohort commits to you.',
    done: true,
  },
  {
    id: 'p4',
    title: 'Introduce yourself to the cohort',
    detail: 'One paragraph on what you want to build. Peers use this to find collaborators.',
    done: false,
  },
]

export const goalOptions = [
  { id: 'pm', label: 'Product manager', detail: 'Decide what gets built and why' },
  { id: 'designer', label: 'Designer', detail: 'Shape how it looks and behaves' },
  { id: 'engineer', label: 'Engineer', detail: 'Build the thing itself' },
  { id: 'founder', label: 'Founder', detail: 'Do all three until you can hire' },
]

export const backgroundOptions = [
  { id: 'none', label: 'Never shipped anything', detail: 'Starting from zero, which is fine' },
  { id: 'coursework', label: 'Course projects only', detail: 'Built for a grade, not for users' },
  { id: 'side', label: 'A side project or two', detail: 'Something real, with a few users' },
  { id: 'intern', label: 'Worked on a product team', detail: 'Internship or a job' },
]

export const ambitionOptions = [
  { id: 'campus', label: 'Something for my campus', detail: 'A real problem you already see' },
  { id: 'consumer', label: 'A consumer app', detail: 'Broad audience, hard distribution' },
  { id: 'tool', label: 'A tool for builders', detail: 'Narrow audience, sharp problem' },
  { id: 'undecided', label: 'I do not know yet', detail: 'We will help you find one' },
]
