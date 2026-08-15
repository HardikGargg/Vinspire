import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, LinkButton } from '../components/ui/Button'
import { Chip } from '../components/ui/Chip'
import type { Material } from '../data/course'
import { formatDistance, formatStamp } from '../lib/time'
import { useSession } from '../state/session'
import { useCourse } from '../state/useCourse'
import './Coursework.css'

const DAY = 24 * 60 * 60 * 1000

const KIND_LABEL: Record<Material['kind'], string> = {
  deck: 'Slides',
  reading: 'Reading',
  template: 'Template',
  dataset: 'Dataset',
  recording: 'Recording',
}

type WorkFilter = 'all' | 'open' | 'done'

const FILTERS: { id: WorkFilter; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'open', label: 'Still open' },
  { id: 'done', label: 'Submitted' },
]

export function Coursework() {
  const [filter, setFilter] = useState<WorkFilter>('all')
  const { sessions, now } = useCourse()
  const { state, dispatch } = useSession()

  const withWork = sessions.filter((s) => s.deliverable)
  const submittedCount = withWork.filter((s) => s.deliverableSubmitted).length
  const shown = withWork.filter((s) => {
    if (filter === 'open') return !s.deliverableSubmitted
    if (filter === 'done') return s.deliverableSubmitted
    return true
  })

  const released = sessions.filter((s) => s.materials.length > 0 && s.status !== 'upcoming')
  const materialCount = released.reduce((sum, s) => sum + s.materials.length, 0)

  return (
    <div className="vs-width">
      <header className="vs-page__head">
        <div>
          <span className="vs-eyebrow">What you owe and what you have been given</span>
          <h1 className="vs-display vs-display--xl vs-page__title">Coursework</h1>
          <p className="vs-page__sub">
            You advance on demonstrated work, not attendance. Every deliverable here is a real
            artifact you keep.
          </p>
        </div>

        <dl className="vs-page__counts">
          <div>
            <dd className="vs-page__count-value">
              {submittedCount}/{withWork.length}
            </dd>
            <dt className="vs-page__count-label">Submitted</dt>
          </div>
          <div>
            <dd className="vs-page__count-value">{materialCount}</dd>
            <dt className="vs-page__count-label">Files shared</dt>
          </div>
        </dl>
      </header>

      <div className="vs-page__filters" role="group" aria-label="Filter deliverables">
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

      <ol className="vs-page__section">
        {shown.map((session) => {
          const deliverable = session.deliverable!
          const done = session.deliverableSubmitted
          const overdue = !done && deliverable.dueAt.getTime() < now
          const soon = !done && !overdue && deliverable.dueAt.getTime() - now < 3 * DAY
          return (
            <li
              className={`vs-work__row vs-work__row--${done ? 'done' : 'open'}`}
              key={deliverable.id}
            >
              <span className="vs-work__code">{session.code}</span>

              <span>
                <Link className="vs-work__title" to={`/course/${session.id}`}>
                  {deliverable.title}
                </Link>
                <span className="vs-work__brief">{deliverable.brief}</span>
                {done && deliverable.feedback && (
                  <span className="vs-work__note">
                    <b>{deliverable.feedback.from}</b> {deliverable.feedback.note}
                  </span>
                )}
              </span>

              <span className={`vs-work__due${soon ? ' vs-work__due--soon' : ''}`}>
                {done ? (
                  <>
                    <Chip tone="good">Submitted</Chip>
                    <br />
                    {deliverable.submittedNote}
                  </>
                ) : (
                  <>
                    {overdue ? <Chip tone="you">Overdue</Chip> : <Chip>Open</Chip>}
                    <br />
                    Due {formatStamp(deliverable.dueAt)}
                    <br />
                    {formatDistance(deliverable.dueAt.getTime() - now)}
                  </>
                )}
              </span>

              <span className="vs-work__act">
                {done ? (
                  <LinkButton to={`/course/${session.id}`} tone="outline" size="sm">
                    View submission
                  </LinkButton>
                ) : (
                  <Button
                    tone="primary"
                    size="sm"
                    onClick={() => dispatch({ type: 'submit-deliverable', id: deliverable.id })}
                  >
                    Submit work
                  </Button>
                )}
              </span>
            </li>
          )
        })}
        {shown.length === 0 && <li className="vs-empty">Nothing in this view.</li>}
      </ol>

      <div className="vs-page__section-head">
        <h2 className="vs-display vs-display--lg">Material released so far</h2>
        <span className="vs-eyebrow">
          {materialCount} files · {state.profile.name}
        </span>
      </div>

      <div className="vs-shelf">
        {released.map((session) => (
          <section className="vs-shelf__group" key={session.id}>
            <div className="vs-shelf__label">
              <span className="vs-shelf__label-code">{session.code}</span>
              <Link className="vs-shelf__label-title" to={`/course/${session.id}`}>
                {session.title}
              </Link>
              <span className="vs-shelf__label-date">{formatStamp(session.startsAt)}</span>
            </div>

            <div className="vs-shelf__items">
              {session.materials.map((material) => (
                <button className="vs-shelf__item" type="button" key={material.id}>
                  <span className="vs-shelf__item-kind">{KIND_LABEL[material.kind]}</span>
                  <span className="vs-shelf__item-title">{material.title}</span>
                  <span className="vs-shelf__item-meta">{material.meta}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
