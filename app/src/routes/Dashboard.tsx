import { Link, useNavigate } from 'react-router-dom'
import { PaceLine } from '../components/PaceLine'
import { Panel } from '../components/ui/Panel'
import { Chip } from '../components/ui/Chip'
import { Meter } from '../components/ui/Meter'
import { LinkButton } from '../components/ui/Button'
import { Tick } from '../components/ui/Tick'
import { cohortActivity, cohortCompletion, course, prerequisites } from '../data/course'
import {
  formatClock,
  formatCountdown,
  formatDistance,
  formatDuration,
  formatStamp,
  relativeTime,
} from '../lib/time'
import { profileBreakdown, useSession } from '../state/session'
import { useCourse } from '../state/useCourse'
import './Dashboard.css'

const DAY = 24 * 60 * 60 * 1000

export function Dashboard() {
  const { state, cohort, completion, dispatch } = useSession()
  const { sessions, live, focus, now, completedCount, position, openDeliverables } = useCourse()
  const navigate = useNavigate()

  const atSamePoint = cohortCompletion[position - 1] ?? 0
  const ahead = sessions.length - position
  const gaps = profileBreakdown(state.profile).filter((f) => !f.filled)
  const due = [...openDeliverables]
    .sort((a, b) => a.deliverable!.dueAt.getTime() - b.deliverable!.dueAt.getTime())
    .slice(0, 3)

  return (
    <>
      <div className="vs-dash__band">
        <div className="vs-width">
          <div className="vs-dash__head">
            <div className="vs-rise">
              <span className="vs-eyebrow vs-eyebrow--on-ink">
                {cohort?.code} · {cohort?.size} builders · {course.code}
              </span>
              <h1 className="vs-display vs-display--xl vs-dash__title">
                You’re on session {position} of {sessions.length}.
              </h1>
              <p className="vs-dash__sub">
                <b>{completedCount} behind you</b>, {ahead} ahead.{' '}
                {atSamePoint > 0 ? (
                  <>
                    <b>{atSamePoint} of your cohort</b> are at exactly the same point.
                  </>
                ) : (
                  <>You are out in front of the cohort.</>
                )}
              </p>
            </div>

            <dl className="vs-dash__tally vs-rise" style={{ animationDelay: '80ms' }}>
              <div>
                <dd className="vs-dash__tally-value vs-dash__tally-value--you">
                  {completedCount}
                </dd>
                <dt className="vs-dash__tally-label">Cleared</dt>
              </div>
              <div>
                <dd className="vs-dash__tally-value vs-dash__tally-value--cohort">
                  {atSamePoint}
                </dd>
                <dt className="vs-dash__tally-label">At your pace</dt>
              </div>
            </dl>
          </div>

          <PaceLine sessions={sessions} focusIndex={position} cohortSize={cohort?.size ?? 0} />
        </div>
      </div>

      <div className="vs-width vs-dash__body">
        <div className="vs-dash__col">
          <section className={`vs-dash__focus${live ? ' vs-dash__focus--live' : ''}`}>
            <div className="vs-dash__focus-top">
              {live ? (
                <Chip tone="live" dot>
                  Live now
                </Chip>
              ) : (
                <Chip tone="you">Up next</Chip>
              )}
              <span className="vs-mono vs-quiet">
                {focus.code} · {focus.format}
              </span>
            </div>

            <h2 className="vs-display vs-display--lg vs-dash__focus-title">{focus.title}</h2>
            <p className="vs-dash__focus-summary">{focus.summary}</p>

            <dl className="vs-dash__focus-meta">
              <div className="vs-dash__focus-item">
                <dt>{live ? 'Started' : 'Starts'}</dt>
                <dd>
                  {formatStamp(focus.startsAt)} · {formatClock(focus.startsAt)}
                </dd>
              </div>
              <div className="vs-dash__focus-item">
                <dt>{live ? 'Time left' : 'Countdown'}</dt>
                <dd className="vs-dash__hot">
                  {live
                    ? formatCountdown(
                        focus.startsAt.getTime() + focus.durationMin * 60000 - now,
                      )
                    : formatCountdown(focus.startsAt.getTime() - now)}
                </dd>
              </div>
              <div className="vs-dash__focus-item">
                <dt>Runs for</dt>
                <dd>{formatDuration(focus.durationMin)}</dd>
              </div>
              <div className="vs-dash__focus-item">
                <dt>In the room</dt>
                <dd>
                  {focus.cohortAttended ?? '—'} of {cohort?.size}
                </dd>
              </div>
            </dl>

            <div className="vs-dash__focus-actions">
              {live ? (
                <LinkButton to={`/course/${focus.id}`} tone="primary" size="lg">
                  Join live session
                </LinkButton>
              ) : (
                <LinkButton to={`/course/${focus.id}`} tone="ink" size="lg">
                  Open the session brief
                </LinkButton>
              )}
              <LinkButton to="/course" tone="outline" size="lg">
                See the full schedule
              </LinkButton>
            </div>
          </section>

          <Panel
            eyebrow="Your open work"
            title="Deliverables with your name on them"
            aside={<Chip tone={due.length ? 'you' : 'good'}>{due.length} open</Chip>}
          >
            <div className="vs-dash__work">
              {due.map((session) => {
                const deliverable = session.deliverable!
                const soon = deliverable.dueAt.getTime() - now < 3 * DAY
                return (
                  <Link
                    className="vs-dash__work-row"
                    to={`/course/${session.id}`}
                    key={deliverable.id}
                  >
                    <span className="vs-dash__work-code">{session.code}</span>
                    <span>
                      <span className="vs-dash__work-title">{deliverable.title}</span>
                      <span className="vs-dash__work-brief">{session.title}</span>
                    </span>
                    <span
                      className={`vs-dash__work-due${soon ? ' vs-dash__work-due--soon' : ''}`}
                    >
                      Due {formatDistance(deliverable.dueAt.getTime() - now)}
                    </span>
                  </Link>
                )
              })}
            </div>
          </Panel>
        </div>

        <aside className="vs-dash__col">
          <Panel
            eyebrow="Pre-course"
            title="Profile"
            aside={
              gaps.length === 0 ? (
                <Chip tone="good">Complete</Chip>
              ) : (
                <Chip tone="you">{gaps.length} left</Chip>
              )
            }
          >
            <Meter
              label="Complete"
              percent={completion}
              note={
                gaps.length === 0
                  ? 'Nothing outstanding. Mentors can match you properly.'
                  : 'Mentor matching uses this. Worth five minutes.'
              }
            />
            {gaps.length > 0 && (
              <>
                <div className="vs-dash__gaps">
                  {gaps.map((gap) => (
                    <Chip key={gap.key as string}>{gap.label}</Chip>
                  ))}
                </div>
                <div style={{ marginTop: 'var(--s-4)' }}>
                  <LinkButton to="/profile" tone="outline" size="sm" block>
                    Finish your profile
                  </LinkButton>
                </div>
              </>
            )}
          </Panel>

          <Panel eyebrow="Before you go further" title="Prerequisites">
            <div className="vs-dash__prereq">
              {prerequisites.map((item) => {
                /* The profile item is not a checkbox you can lie to: it ticks
                   itself once the profile meter reaches 100. */
                const derived = item.id === 'p1'
                const done = derived
                  ? completion === 100
                  : state.prerequisiteDoneIds.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`vs-dash__prereq-item${done ? ' vs-dash__prereq-item--done' : ''}`}
                    aria-pressed={done}
                    onClick={() =>
                      derived
                        ? navigate('/profile')
                        : dispatch({ type: 'toggle-prerequisite', id: item.id })
                    }
                  >
                    <span className={`vs-dash__box${done ? ' vs-dash__box--on' : ''}`}>
                      <Tick />
                    </span>
                    <span>
                      <span className="vs-dash__prereq-title">{item.title}</span>
                      {!done && <span className="vs-dash__prereq-detail">{item.detail}</span>}
                    </span>
                  </button>
                )
              })}
            </div>
          </Panel>

          <Panel eyebrow="Cohort" title="What just happened">
            <div className="vs-dash__feed">
              {cohortActivity.slice(0, 5).map((entry) => (
                <div className="vs-dash__feed-row" key={entry.id}>
                  <span className="vs-dash__feed-avatar" aria-hidden="true">
                    {entry.initials}
                  </span>
                  <span className="vs-dash__feed-text">
                    <b>{entry.who}</b> {entry.action} {entry.target}
                    <span className="vs-dash__feed-when">{relativeTime(entry.at, now)}</span>
                  </span>
                </div>
              ))}
            </div>
          </Panel>
        </aside>
      </div>
    </>
  )
}
