import { Navigate, useNavigate } from 'react-router-dom'
import { Wordmark } from '../components/Wordmark'
import { Button } from '../components/ui/Button'
import { Panel } from '../components/ui/Panel'
import { Chip } from '../components/ui/Chip'
import { course, prerequisites, sessions } from '../data/course'
import { formatStamp } from '../lib/time'
import { useSession } from '../state/session'
import './Preview.css'

export function Preview() {
  const { state, cohort, dispatch } = useSession()
  const navigate = useNavigate()

  if (!state.signedIn || !cohort) return <Navigate to="/" replace />

  const first = sessions[0]
  const last = sessions[sessions.length - 1]

  function join() {
    dispatch({ type: 'enroll' })
    navigate('/dashboard')
  }

  return (
    <div>
      <div className="vs-prev__band">
        <div className="vs-width vs-prev__bar">
          <Wordmark />
          <span className="vs-eyebrow vs-eyebrow--on-ink">
            {state.profile.name} · {cohort.code}
          </span>
        </div>

        <header className="vs-width vs-prev__hero vs-rise">
          <span className="vs-eyebrow vs-eyebrow--you">
            One course is running with your cohort
          </span>
          <h1 className="vs-display vs-display--hero vs-prev__title">{course.title}</h1>
          <p className="vs-prev__strap">{course.strapline}</p>

          <dl className="vs-prev__meta">
            <div>
              <dt className="vs-prev__meta-label">Cohort</dt>
              <dd className="vs-prev__meta-value">{cohort.code}</dd>
            </div>
            <div>
              <dt className="vs-prev__meta-label">Runs</dt>
              <dd className="vs-prev__meta-value">
                {formatStamp(first.startsAt)} — {formatStamp(last.startsAt)}
              </dd>
            </div>
            <div>
              <dt className="vs-prev__meta-label">Led by</dt>
              <dd className="vs-prev__meta-value">{cohort.instructor.name}</dd>
            </div>
            <div>
              <dt className="vs-prev__meta-label">Builders alongside you</dt>
              <dd className="vs-prev__meta-value">{cohort.size}</dd>
            </div>
          </dl>
        </header>
      </div>

      <main className="vs-width vs-prev__main">
        <div>
          <section className="vs-prev__section">
            <h2 className="vs-display vs-display--lg vs-prev__section-title">
              What you will be able to do
            </h2>
            <ul className="vs-prev__outcomes">
              {course.objectives.map((objective) => (
                <li className="vs-prev__outcome" key={objective}>
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="vs-prev__section">
            <h2 className="vs-display vs-display--lg vs-prev__section-title">
              Every session, up front
            </h2>
            <ol className="vs-prev__runway">
              {sessions.map((session) => (
                <li className="vs-prev__week" key={session.id}>
                  <span className="vs-prev__week-code">{session.code}</span>
                  <span className="vs-prev__week-title">{session.title}</span>
                  <span className="vs-prev__week-date">{formatStamp(session.startsAt)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="vs-prev__rail">
          <div className="vs-prev__offer">
            <span className="vs-eyebrow">You are cleared for</span>
            <p className="vs-prev__offer-code">{course.code}</p>
            <dl className="vs-prev__offer-list">
              <div className="vs-prev__offer-row">
                <dt>Format</dt>
                <dd>Live cohort, twice a week</dd>
              </div>
              <div className="vs-prev__offer-row">
                <dt>Commitment</dt>
                <dd>~6 hrs / week</dd>
              </div>
              <div className="vs-prev__offer-row">
                <dt>You leave with</dt>
                <dd>A shipped product</dd>
              </div>
              <div className="vs-prev__offer-row">
                <dt>Certificate</dt>
                <dd>Co-branded with {cohort.institution.short}</dd>
              </div>
            </dl>
            <Button tone="primary" size="lg" block onClick={join}>
              Join the cohort
            </Button>
            <p className="vs-prev__note">
              Session {sessions[5].code} is already live. You can catch up on the first five.
            </p>
          </div>

          <Panel eyebrow="Before you start" title="Four things to clear">
            <ul style={{ display: 'grid', gap: 'var(--s-3)' }}>
              {prerequisites.map((item) => (
                <li key={item.id} style={{ display: 'flex', gap: 'var(--s-3)' }}>
                  <Chip tone={item.done ? 'good' : 'neutral'}>{item.done ? 'Done' : 'To do'}</Chip>
                  <span style={{ fontSize: 'var(--t-sm)' }}>{item.title}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel eyebrow="Who you will hear from" title="Course team">
            <div className="vs-prev__people">
              {[cohort.instructor, ...cohort.mentors].map((person) => (
                <div className="vs-prev__person" key={person.name}>
                  <span className="vs-prev__avatar" aria-hidden="true">
                    {person.initials}
                  </span>
                  <span>
                    <span className="vs-prev__person-name">{person.name}</span>
                    <span className="vs-prev__person-role">{person.role}</span>
                  </span>
                </div>
              ))}
            </div>
          </Panel>
        </aside>
      </main>
    </div>
  )
}
