import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { cohortCompletion } from '../data/course'
import type { DecoratedSession } from '../state/useCourse'
import { formatStamp } from '../lib/time'
import './PaceLine.css'

type Point = { x: number; y: number }

/** Catmull-Rom through the density samples, emitted as cubic beziers. */
function smoothPath(points: Point[]): string {
  if (points.length < 2) return ''
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
  }
  return d
}

const VIEW_W = 1000
const VIEW_H = 100
/** Maximum half-thickness of the cohort ribbon, in viewBox units. */
const SWELL = 46

type PaceLineProps = {
  sessions: DecoratedSession[]
  focusIndex: number
  cohortSize: number
}

export function PaceLine({ sessions, focusIndex, cohortSize }: PaceLineProps) {
  const count = sessions.length
  const xPct = (i: number) => (count === 1 ? 50 : (i / (count - 1)) * 100)

  /* The rail thickens where the cohort is bunched up, so the group reads as
     mass around the line rather than a dip below it. */
  const peak = Math.max(...cohortCompletion, 1)
  const swellAt = (i: number) => ((cohortCompletion[i] ?? 0) / peak) * SWELL
  const centre = VIEW_H / 2

  const upper: Point[] = sessions.map((_, i) => ({
    x: (xPct(i) / 100) * VIEW_W,
    y: centre - swellAt(i),
  }))
  const lower: Point[] = sessions
    .map((_, i) => ({ x: (xPct(i) / 100) * VIEW_W, y: centre + swellAt(i) }))
    .reverse()

  const curve = smoothPath(upper)
  const area = `${curve} ${smoothPath(lower).replace(/^M/, 'L')} Z`

  const focusPos = sessions.findIndex((s) => s.index === focusIndex)
  const donePct = xPct(Math.max(0, focusPos))

  return (
    <div className="vs-pace">
      <div className="vs-pace__plot">
        <svg
          className="vs-pace__density"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id="vs-pace-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2B36D9" stopOpacity="0.35" />
              <stop offset="42%" stopColor="#4B56F0" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#2B36D9" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <path className="vs-pace__density-fill" d={area} />
        </svg>

        <div className="vs-pace__rail" aria-hidden="true" />
        <div
          className="vs-pace__rail-done"
          style={{ width: `${donePct}%` }}
          aria-hidden="true"
        />

        <ol>
          {sessions.map((session, i) => {
            const here = cohortCompletion[i] ?? 0
            const tipEdge = i <= 1 ? ' vs-pace__tip--start' : i >= count - 2 ? ' vs-pace__tip--end' : ''
            return (
              <li key={session.id}>
                <Link
                  className="vs-pace__node"
                  to={`/course/${session.id}`}
                  style={{ left: `${xPct(i)}%`, '--i': i } as CSSProperties}
                >
                  <span className="vs-pace__spacer" aria-hidden="true" />
                  <span
                    className={`vs-pace__dot vs-pace__dot--${session.status}`}
                    aria-hidden="true"
                  />
                  <span className={`vs-pace__code vs-pace__code--${session.status}`}>
                    {session.code}
                  </span>
                  <span className={`vs-pace__tip${tipEdge}`}>
                    <span className="vs-eyebrow vs-eyebrow--on-ink">
                      {session.status === 'live' ? 'Live now' : session.format}
                    </span>
                    <span className="vs-pace__tip-title">{session.title}</span>
                    <span className="vs-pace__tip-meta">
                      {formatStamp(session.startsAt)} · {here} of {cohortSize} through
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>

        <div className="vs-pace__you" style={{ left: `${donePct}%` }} aria-hidden="true">
          <span className="vs-pace__you-label">YOU</span>
          <span className="vs-pace__you-pin" />
        </div>
      </div>

      <ol className="vs-pace__stack">
        {sessions.map((session, i) => (
          <li key={session.id}>
            <Link
              className={`vs-pace__row${session.index === focusIndex ? ' vs-pace__row--you' : ''}`}
              to={`/course/${session.id}`}
            >
              <span className={`vs-pace__dot vs-pace__dot--${session.status}`} aria-hidden="true" />
              <span className="vs-pace__row-code">{session.code}</span>
              <span className="vs-pace__row-title">{session.title}</span>
              {(cohortCompletion[i] ?? 0) > 0 && (
                <span className="vs-pace__row-count">{cohortCompletion[i]}</span>
              )}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
