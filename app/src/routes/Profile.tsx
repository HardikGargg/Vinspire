import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Chip } from '../components/ui/Chip'
import { Meter } from '../components/ui/Meter'
import { Panel } from '../components/ui/Panel'
import { ambitionOptions, backgroundOptions, course, goalOptions } from '../data/course'
import { profileBreakdown, useSession } from '../state/session'
import { useCourse } from '../state/useCourse'
import './Profile.css'

const BIO_MAX = 180

export function Profile() {
  const { state, cohort, completion, dispatch } = useSession()
  const { sessions, completedCount } = useCourse()
  const navigate = useNavigate()

  const fields = profileBreakdown(state.profile)
  const deliverables = sessions.filter((s) => s.deliverable)
  const submitted = deliverables.filter((s) => s.deliverableSubmitted).length

  const certSteps = [
    { label: 'Profile complete', done: completion === 100 },
    { label: `All ${deliverables.length} deliverables submitted`, done: submitted === deliverables.length },
    { label: 'Demo day attended', done: false },
    { label: `Co-branded certificate from ${cohort?.institution.short}`, done: false },
  ]

  return (
    <div className="vs-width">
      <header className="vs-page__head">
        <div>
          <span className="vs-eyebrow">Your profile</span>
          <div className="vs-prof__id" style={{ marginTop: 'var(--s-3)' }}>
            <span className="vs-prof__avatar" aria-hidden="true">
              {state.profile.initials}
            </span>
            <div>
              <h1 className="vs-display vs-display--lg">{state.profile.name}</h1>
              <p className="vs-mono vs-quiet" style={{ marginTop: 'var(--s-2)' }}>
                {state.profile.email} · {cohort?.code}
              </p>
            </div>
          </div>
        </div>

        <dl className="vs-page__counts">
          <div>
            <dd className="vs-page__count-value" style={{ color: 'var(--c-you)' }}>
              {completion}%
            </dd>
            <dt className="vs-page__count-label">Profile complete</dt>
          </div>
          <div>
            <dd className="vs-page__count-value">{completedCount}</dd>
            <dt className="vs-page__count-label">Sessions cleared</dt>
          </div>
        </dl>
      </header>

      <div className="vs-prof__body">
        <div className="vs-prof__col">
          <Panel
            eyebrow="Progress tracker"
            title="What is still missing"
            aside={
              completion === 100 ? (
                <Chip tone="good">Complete</Chip>
              ) : (
                <Chip tone="you">{fields.filter((f) => !f.filled).length} left</Chip>
              )
            }
          >
            <Meter
              label="Profile complete"
              percent={completion}
              note="Mentors, project teams, and brief selection all read from this."
            />
            <div className="vs-prof__fields">
              {fields.map((field) => (
                <div
                  className={`vs-prof__field${field.filled ? '' : ' vs-prof__field--off'}`}
                  key={field.key as string}
                >
                  <span
                    className={`vs-prof__mark${field.filled ? ' vs-prof__mark--on' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{field.label}</span>
                  <span className="vs-prof__weight">{field.weight}%</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel eyebrow="Editable" title="About you">
            <div className="vs-form">
              <div className="vs-form__group">
                <label className="vs-form__label" htmlFor="goal">
                  What you are aiming at
                </label>
                <select
                  id="goal"
                  className="vs-form__select"
                  value={state.profile.goal ?? ''}
                  onChange={(e) =>
                    dispatch({ type: 'update-profile', patch: { goal: e.target.value } })
                  }
                >
                  <option value="">Not set</option>
                  {goalOptions.map((o) => (
                    <option key={o.id} value={o.label}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="vs-form__group">
                <label className="vs-form__label" htmlFor="background">
                  Where you are starting from
                </label>
                <select
                  id="background"
                  className="vs-form__select"
                  value={state.profile.background ?? ''}
                  onChange={(e) =>
                    dispatch({ type: 'update-profile', patch: { background: e.target.value } })
                  }
                >
                  <option value="">Not set</option>
                  {backgroundOptions.map((o) => (
                    <option key={o.id} value={o.label}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="vs-form__group">
                <label className="vs-form__label" htmlFor="ambition">
                  What you want to build
                </label>
                <select
                  id="ambition"
                  className="vs-form__select"
                  value={state.profile.ambition ?? ''}
                  onChange={(e) =>
                    dispatch({ type: 'update-profile', patch: { ambition: e.target.value } })
                  }
                >
                  <option value="">Not set</option>
                  {ambitionOptions.map((o) => (
                    <option key={o.id} value={o.label}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="vs-form__group">
                <label className="vs-form__label" htmlFor="bio">
                  A line about you
                </label>
                <p className="vs-form__help">
                  Your cohort sees this when looking for collaborators. One sentence is enough.
                </p>
                <textarea
                  id="bio"
                  className="vs-form__area"
                  maxLength={BIO_MAX}
                  value={state.profile.bio ?? ''}
                  placeholder="Third-year, spend too long on interfaces, want to build something my hostel actually uses."
                  onChange={(e) =>
                    dispatch({ type: 'update-profile', patch: { bio: e.target.value } })
                  }
                />
                <span className="vs-form__count">
                  {(state.profile.bio ?? '').length} / {BIO_MAX}
                </span>
              </div>

              <div className="vs-form__group">
                <label className="vs-form__label" htmlFor="links">
                  Portfolio or repo link
                </label>
                <input
                  id="links"
                  className="vs-form__input"
                  value={state.profile.links ?? ''}
                  placeholder="github.com/yourname"
                  onChange={(e) =>
                    dispatch({ type: 'update-profile', patch: { links: e.target.value } })
                  }
                />
              </div>
            </div>
          </Panel>
        </div>

        <aside className="vs-prof__col">
          <Panel eyebrow="Your cohort" title={cohort?.code ?? ''}>
            <dl className="vs-prof__facts">
              <div className="vs-prof__fact">
                <dt>Institution</dt>
                <dd>{cohort?.institution.name}</dd>
              </div>
              <div className="vs-prof__fact">
                <dt>Builders</dt>
                <dd>{cohort?.size}</dd>
              </div>
              <div className="vs-prof__fact">
                <dt>Course</dt>
                <dd>{course.code}</dd>
              </div>
              <div className="vs-prof__fact">
                <dt>Led by</dt>
                <dd>{cohort?.instructor.name}</dd>
              </div>
            </dl>
          </Panel>

          <Panel eyebrow="After the course" title="Your certificate">
            <p className="vs-quiet" style={{ fontSize: 'var(--t-sm)' }}>
              Awarded on demonstrated work, not attendance. Four things stand between you and it.
            </p>
            <div className="vs-prof__cert">
              {certSteps.map((step) => (
                <span
                  className={`vs-prof__cert-step${
                    step.done ? ' vs-prof__cert-step--done' : ' vs-prof__cert-step--off'
                  }`}
                  key={step.label}
                >
                  <span>{step.label}</span>
                </span>
              ))}
            </div>
          </Panel>

          <Panel eyebrow="Session" title="Leave the prototype">
            <p className="vs-quiet" style={{ fontSize: 'var(--t-sm)' }}>
              Signing out resets everything, which is useful for running the demo again.
            </p>
            <div style={{ marginTop: 'var(--s-4)' }}>
              <Button
                tone="outline"
                block
                onClick={() => {
                  dispatch({ type: 'sign-out' })
                  navigate('/')
                }}
              >
                Sign out and reset
              </Button>
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  )
}
