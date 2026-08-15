import { Link, Navigate, useParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Chip } from '../components/ui/Chip'
import { Panel } from '../components/ui/Panel'
import { PlayGlyph } from '../components/ui/PlayGlyph'
import { cohortCompletion, type Material } from '../data/course'
import {
  formatClock,
  formatCountdown,
  formatDistance,
  formatDuration,
  formatStamp,
} from '../lib/time'
import { useSession } from '../state/session'
import { useCourse } from '../state/useCourse'
import './Session.css'

const KIND_LABEL: Record<Material['kind'], string> = {
  deck: 'PDF',
  reading: 'READ',
  template: 'TPL',
  dataset: 'CSV',
  recording: 'REC',
}

export function SessionDetail() {
  const { sessionId } = useParams()
  const { sessions, now } = useCourse()
  const { state, cohort, dispatch } = useSession()

  const index = sessions.findIndex((s) => s.id === sessionId)
  if (index === -1) return <Navigate to="/course" replace />

  const session = sessions[index]
  const previous = sessions[index - 1]
  const upcoming = sessions[index + 1]
  const endsAt = session.startsAt.getTime() + session.durationMin * 60000
  const isLive = session.status === 'live'
  const hasHappened = session.status === 'complete' || session.status === 'missed'
  const throughHere = cohortCompletion[index] ?? 0
  const deliverable = session.deliverable
  const submitted = deliverable ? state.submittedDeliverableIds.includes(deliverable.id) : false

  return (
    <>
      <div className="vs-ses__band">
        <div className="vs-width">
          <Link className="vs-ses__crumb" to="/course">
            ← The schedule
          </Link>

          <div className="vs-ses__tags">
            <span className="vs-eyebrow vs-eyebrow--you">{session.code}</span>
            {isLive ? (
              <Chip tone="live" dot>
                Live now
              </Chip>
            ) : session.status === 'complete' ? (
              <Chip tone="good">Cleared</Chip>
            ) : session.status === 'missed' ? (
              <Chip tone="you">Catch up</Chip>
            ) : (
              <Chip tone="on-ink">Scheduled</Chip>
            )}
            <Chip tone="on-ink">{session.format}</Chip>
          </div>

          <h1 className="vs-display vs-display--xl vs-ses__title">{session.title}</h1>
          <p className="vs-ses__summary">{session.summary}</p>

          <dl className="vs-ses__facts">
            <div className="vs-ses__fact">
              <dt>{hasHappened ? 'Ran on' : isLive ? 'Started' : 'Starts'}</dt>
              <dd>
                {formatStamp(session.startsAt)} · {formatClock(session.startsAt)}
              </dd>
            </div>
            <div className="vs-ses__fact">
              <dt>{isLive ? 'Time left' : hasHappened ? 'Length' : 'Countdown'}</dt>
              <dd className={isLive ? 'vs-ses__hot' : undefined}>
                {isLive
                  ? formatCountdown(endsAt - now)
                  : hasHappened
                    ? formatDuration(session.recordingMin ?? session.durationMin)
                    : formatCountdown(session.startsAt.getTime() - now)}
              </dd>
            </div>
            <div className="vs-ses__fact">
              <dt>Cohort through here</dt>
              <dd>
                {throughHere} of {cohort?.size}
              </dd>
            </div>
            <div className="vs-ses__fact">
              <dt>Materials</dt>
              <dd>{session.materials.length || '—'}</dd>
            </div>
          </dl>

          <div className="vs-ses__actions">
            {isLive ? (
              <Button tone="primary" size="lg">
                Join live session
              </Button>
            ) : hasHappened ? (
              <Button tone="primary" size="lg">
                Watch the recording
              </Button>
            ) : (
              <Button tone="primary" size="lg">
                Add to calendar
              </Button>
            )}
            {session.status === 'complete' ? (
              <Button tone="outline-on-ink" size="lg" disabled>
                Cleared
              </Button>
            ) : (
              <Button
                tone="outline-on-ink"
                size="lg"
                onClick={() => dispatch({ type: 'complete-session', id: session.id })}
                disabled={session.status === 'upcoming'}
              >
                Mark as cleared
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="vs-width vs-ses__body">
        <div className="vs-ses__col">
          <div className="vs-ses__screen">
            <div className="vs-ses__screen-inner">
              <span className="vs-ses__play" aria-hidden="true">
                <PlayGlyph />
              </span>
              <span className="vs-ses__screen-note">
                {isLive
                  ? 'Live stream'
                  : hasHappened
                    ? `Recording · ${formatDuration(session.recordingMin ?? session.durationMin)}`
                    : `Opens ${formatDistance(session.startsAt.getTime() - now)}`}
              </span>
              <p className="vs-ses__screen-title">
                {session.code} · {session.title}
              </p>
            </div>
          </div>

          {deliverable && (
            <Panel
              eyebrow="What you build after this session"
              title={deliverable.title}
              aside={
                submitted ? <Chip tone="good">Submitted</Chip> : <Chip tone="you">Open</Chip>
              }
            >
              <p className="vs-ses__brief">{deliverable.brief}</p>

              <dl className="vs-ses__due">
                <div>
                  <dt>Due</dt>
                  <dd>
                    {formatStamp(deliverable.dueAt)} · {formatClock(deliverable.dueAt)}
                  </dd>
                </div>
                <div>
                  <dt>That is</dt>
                  <dd>{formatDistance(deliverable.dueAt.getTime() - now)}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{submitted ? (deliverable.submittedNote ?? 'Submitted') : 'Not started'}</dd>
                </div>
              </dl>

              {deliverable.feedback && submitted && (
                <div className="vs-ses__feedback">
                  <span className="vs-ses__feedback-from">
                    Feedback from {deliverable.feedback.from}
                  </span>
                  <p className="vs-ses__feedback-note">{deliverable.feedback.note}</p>
                </div>
              )}

              <div style={{ marginTop: 'var(--s-5)' }}>
                <Button
                  tone={submitted ? 'outline' : 'primary'}
                  onClick={() => dispatch({ type: 'submit-deliverable', id: deliverable.id })}
                  disabled={submitted}
                >
                  {submitted ? 'Submitted' : 'Submit your work'}
                </Button>
              </div>
            </Panel>
          )}
        </div>

        <aside className="vs-ses__col">
          <Panel
            eyebrow="Course material"
            title="Everything for this session"
            aside={<Chip>{session.materials.length}</Chip>}
          >
            {session.materials.length > 0 ? (
              <div className="vs-mat">
                {session.materials.map((material) => (
                  <button className="vs-mat__row" type="button" key={material.id}>
                    <span className="vs-mat__kind" aria-hidden="true">
                      {KIND_LABEL[material.kind]}
                    </span>
                    <span>
                      <span className="vs-mat__title">{material.title}</span>
                      <span className="vs-mat__meta">{material.meta}</span>
                    </span>
                    <span className="vs-mat__get">Open</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="vs-quiet" style={{ fontSize: 'var(--t-sm)' }}>
                Material for this session is released the morning it runs.
              </p>
            )}
          </Panel>

          <Panel eyebrow="Move through the course" title="Next and previous">
            <div className="vs-ses__jump">
              {previous && (
                <Link className="vs-ses__jump-link" to={`/course/${previous.id}`}>
                  <span className="vs-ses__jump-dir">← {previous.code}</span>
                  <span className="vs-ses__jump-title">{previous.title}</span>
                </Link>
              )}
              {upcoming && (
                <Link className="vs-ses__jump-link" to={`/course/${upcoming.id}`}>
                  <span className="vs-ses__jump-dir">{upcoming.code} →</span>
                  <span className="vs-ses__jump-title">{upcoming.title}</span>
                </Link>
              )}
            </div>
          </Panel>
        </aside>
      </div>
    </>
  )
}
