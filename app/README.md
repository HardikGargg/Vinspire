# Vinspire — Interactive Learner Prototype

A clickable React prototype of the Vinspire learner journey, built for the 22 August review.
It covers the pre-course and during-course stages from the 07 Aug meeting minutes: batch-code
sign-in, profile build, cohort enrollment, the live session surface, coursework, and the
self-paced library.

Everything runs on mock data. There is no backend, no real Google OAuth, and nothing persists
across a page refresh.

## Running it

Requires Node 18 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Demo codes

Enrollment is self-service but closed, so sign-in needs a batch code. Three resolve:

| Code       | Institution                             | Cohort size |
| ---------- | --------------------------------------- | ----------- |
| `BITS-P26` | BITS Pilani                             | 48          |
| `IMI-D26`  | International Management Institute      | 50          |
| `SRM-C26`  | SRM Institute of Science and Technology | 42          |

The codes are also shown on the sign-in screen, so nobody has to memorise them mid-demo.
"Continue with Google" is a mock and signs you in as a fixed demo learner.

## What to show

1. **Sign in** with a batch code. The code resolves the institution and cohort before you
   authenticate.
2. **Build a profile** in three steps. These answers drive the completion meter later.
3. **Join the cohort.** One course runs per cohort, so this is an accept step rather than a
   catalog.
4. **The dashboard.** Session S06 is always live when you load the page, so the live state and
   the countdown both demo without waiting.
5. **Finish the profile** on the profile page. Filling the bio and link pushes the meter to 100%,
   which ticks the "Complete your profile" prerequisite on the dashboard automatically.
6. **Sign out** from the profile page to reset everything for the next run-through.

## The Pace Line

The band across the top of the dashboard is the one piece of the design worth explaining. It is
the whole course as a single track. Your position is amber, the cohort is ultramarine, and the
rail thickens where the group is bunched up. Those two colours mean the same two things
everywhere in the product: amber is you, ultramarine is everyone else.

Below 900px the line stands up and becomes a vertical list.

## Swapping in real content

All content lives in [`src/data/course.ts`](src/data/course.ts): the cohorts, the fourteen
sessions, their materials and deliverables, the self-paced videos, the cohort activity, and the
valid batch codes. Nothing else needs editing to change what the prototype shows.

Session dates are generated relative to page load, so the demo never goes stale: S01–S05 are
always behind you, S06 is always live, and S07–S14 are always ahead.

## Structure

```
src/
  components/     AppShell, PaceLine, Wordmark, and the ui/ primitives
  data/course.ts  All content
  lib/            Date formatting and the ticking clock
  routes/         One file per screen, each with its own CSS
  state/          Session context, reducer, and the derived course view
  styles/         Design tokens, base styles, shared page furniture
```

Styling is plain CSS with custom properties. Component classes are namespaced with a `vs-`
prefix so rules from different sections cannot cancel each other out.
