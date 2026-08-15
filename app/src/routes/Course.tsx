import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Chip } from '../components/ui/Chip'
import { course } from '../data/course'
import { formatClock, formatCountdown, formatStamp } from '../lib/time'
import { useCourse, type DecoratedSession } from '../state/useCourse'
import './Course.css'

type Filter = 'all' | 'done' | 'ahead'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All 14' },
  { id: 'done', label: 'Behind you' },
  { id: 'ahead', label: 'Still ahead' },
]

function statusChip(session: DecoratedSession) {
  switch (session.status) {
    case 'live':
      return (
        <Chip tone="live" dot>
          Live now
        </Chip>
      )
    case 'complete':
      return <Chip tone="good">Cleared</Chip>
    case 'missed':
      return <Chip tone="you">Catch up</Chip>
    default:
      return <Chip>Scheduled</Chip>
  }
}

function asideFor(session: DecoratedSession, now: number) {
  switch (session.status) {
    case 'live':
      return {
        note: `Ends in ${formatCountdown(session.startsAt.getTime() + session.durationMin * 60000 - now)}`,
        cta: 'Join live session',
      }
    case 'complete':
      return {
        note: session.recordingMin ? `Recording · ${session.recordingMin} min` : 'Cleared',
        cta: 'Rewatch and revise',
      }
    case 'missed':
      return {
        note: session.recordingMin ? `Recording · ${session.recordingMin} min` : 'Materials posted',
        cta: 'Catch up on your own',
      }
    default:
      return {
        note: `Opens in ${formatCountdown(session.startsAt.getTime() - now)}`,
        cta: 'Read the brief',
      }
  }
}

export function Course() {
  const [filter, setFilter] = useState<Filter>('all')
  const { sessions, now, completedCount } = useCourse()

  const liveCount = sessions.filter((s) => s.status === 'live').length
  const aheadCount = sessions.filter((s) => s.status === 'upcoming').length

  const shown = sessions.filter((s) => {
    if (filter === 'done') return s.status === 'complete' || s.status === 'missed'
    if (filter === 'ahead') return s.status === 'upcoming' || s.status === 'live'
    return true
  })

  return (
    <div className="vs-width">
      <header className="vs-page__head">
        <div>
          <span className="vs-eyebrow">
            {course.code} · {course.weeks} weeks · twice a week
          </span>
          <h1 className="vs-display vs-display--xl vs-page__title">The schedule</h1>
          <p className="vs-page__sub">
            Every session is published up front. Recordings and materials stay open for the whole
            course, so a missed evening is not a missed week.
          </p>
        </div>

        <dl className="vs-page__counts">
          <div>
            <dd className="vs-page__count-value">{completedCount}</dd>
            <dt className="vs-page__count-label">Cleared</dt>
          </div>
          <div>
            <dd className="vs-page__count-value" style={{ color: 'var(--c-you)' }}>
              {liveCount}
            </dd>
            <dt className="vs-page__count-label">Live</dt>
          </div>
          <div>
            <dd className="vs-page__count-value">{aheadCount}</dd>
            <dt className="vs-page__count-label">Ahead</dt>
          </div>
        </dl>
      </header>

      <div className="vs-page__filters" role="group" aria-label="Filter sessions">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`vs-filter${filter === f.id ? ' vs-filter--on' : ''}`}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ol className="vs-sched">
        {shown.map((session) => {
          const aside = asideFor(session, now)
          return (
            <li key={session.id}>
              <Link
                className={`vs-sched__row vs-sched__row--${session.status}`}
                to={`/course/${session.id}`}
              >
                <span className="vs-sched__stamp">
                  <span className="vs-sched__code">{session.code}</span>
                  <span className="vs-sched__date">
                    {formatStamp(session.startsAt)}
                    <br />
                    {formatClock(session.startsAt)}
                  </span>
                </span>

                <span>
                  <span className="vs-sched__title">{session.title}</span>
                  <span className="vs-sched__summary">{session.summary}</span>
                  <span className="vs-sched__tags">
                    {statusChip(session)}
                    <Chip>{session.format}</Chip>
                    {session.materials.length > 0 && (
                      <Chip>
                        {session.materials.length}{' '}
                        {session.materials.length === 1 ? 'material' : 'materials'}
                      </Chip>
                    )}
                    {session.deliverable && (
                      <Chip tone={session.deliverableSubmitted ? 'good' : 'you'}>
                        {session.deliverableSubmitted ? 'Submitted' : 'Deliverable'}
                      </Chip>
                    )}
                  </span>
                </span>

                <span className="vs-sched__aside">
                  <span className="vs-sched__aside-note">{aside.note}</span>
                  <span className="vs-sched__cta">{aside.cta} →</span>
                </span>
              </Link>
            </li>
          )
        })}
        {shown.length === 0 && <li className="vs-empty">Nothing here yet.</li>}
      </ol>
    </div>
  )
}
