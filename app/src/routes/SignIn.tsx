import { useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wordmark } from '../components/Wordmark'
import { GoogleGlyph } from '../components/GoogleGlyph'
import { batchCodes, course, institutions, sessions } from '../data/course'
import { resolveBatchCode, useSession } from '../state/session'
import './Auth.css'

const DEMO_LEARNER = 'Aarav Sharma'

const EMAIL_DOMAIN: Record<string, string> = {
  bits: 'pilani.bits-pilani.ac.in',
  imi: 'imi.edu',
  srm: 'srmist.edu.in',
}

export function SignIn() {
  const [raw, setRaw] = useState('')
  const [touched, setTouched] = useState(false)
  const { dispatch } = useSession()
  const navigate = useNavigate()

  const resolved = useMemo(() => resolveBatchCode(raw), [raw])
  const hasInput = raw.trim().length > 0
  const invalid = touched && hasInput && !resolved

  function signIn() {
    if (!resolved) {
      setTouched(true)
      return
    }
    const domain = EMAIL_DOMAIN[resolved.cohort.institution.id] ?? 'vinspire.dev'
    dispatch({
      type: 'sign-in',
      batchCode: resolved.code,
      cohortId: resolved.cohort.id,
      name: DEMO_LEARNER,
      email: `${DEMO_LEARNER.toLowerCase().split(' ')[0]}.s@${domain}`,
    })
    navigate('/welcome')
  }

  return (
    <div className="vs-auth">
      <header className="vs-auth__bar">
        <Wordmark />
        <span className="vs-eyebrow vs-eyebrow--on-ink">Cohort access · {course.code}</span>
      </header>

      <main className="vs-auth__body">
        <div className="vs-rise">
          <span className="vs-eyebrow vs-eyebrow--you">Seven weeks · fourteen sessions</span>
          <h1 className="vs-display vs-display--hero vs-auth__hero">
            Learn by <em>building</em>.
          </h1>
          <p className="vs-auth__lede">
            Vinspire runs one course at a time with one cohort at a time. You ship a real product,
            your peers watch you do it, and practitioners tell you where it is weak.
          </p>

          <div className="vs-auth__runway" aria-hidden="true">
            <span className="vs-auth__runway-rail" />
            {sessions.map((session, i) => (
              <span
                className="vs-auth__runway-node"
                key={session.id}
                style={
                  {
                    left: `${(i / (sessions.length - 1)) * 100}%`,
                    '--i': i,
                  } as CSSProperties
                }
              />
            ))}
            <span className="vs-auth__runway-cap vs-auth__runway-cap--start">
              {sessions[0].code}
            </span>
            <span className="vs-auth__runway-cap vs-auth__runway-cap--end">
              {sessions[sessions.length - 1].code}
            </span>
          </div>

          <dl className="vs-auth__stats">
            <div>
              <dt className="vs-auth__stat-label">Sessions</dt>
              <dd className="vs-auth__stat-value">{course.sessionCount}</dd>
            </div>
            <div>
              <dt className="vs-auth__stat-label">Weeks</dt>
              <dd className="vs-auth__stat-value">{course.weeks}</dd>
            </div>
            <div>
              <dt className="vs-auth__stat-label">Built, not watched</dt>
              <dd className="vs-auth__stat-value">1 product</dd>
            </div>
          </dl>
        </div>

        <div className="vs-auth__card vs-rise" style={{ animationDelay: '90ms' }}>
          <span className="vs-eyebrow vs-eyebrow--on-ink">Sign in</span>
          <h2 className="vs-auth__card-title">Your batch code opens one door.</h2>

          <div className="vs-auth__field">
            <label className="vs-auth__label" htmlFor="batch">
              Batch code
            </label>
            <input
              id="batch"
              className={`vs-auth__input${resolved ? ' vs-auth__input--valid' : ''}${
                invalid ? ' vs-auth__input--error' : ''
              }`}
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              onBlur={() => setTouched(true)}
              onKeyDown={(e) => e.key === 'Enter' && signIn()}
              placeholder="XXXX-X00"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="batch-hint"
              aria-invalid={invalid}
            />
            <p
              id="batch-hint"
              className={`vs-auth__hint${resolved ? ' vs-auth__hint--ok' : ''}${
                invalid ? ' vs-auth__hint--error' : ''
              }`}
              role="status"
            >
              {resolved
                ? `${resolved.cohort.institution.name} · ${resolved.cohort.size} builders`
                : invalid
                  ? 'That code is not on the list for this intake.'
                  : 'Enrollment is self-service, but not open to the public.'}
            </p>
          </div>

          <div className="vs-auth__divider">then</div>

          <button
            type="button"
            className="vs-auth__google"
            onClick={signIn}
            disabled={!resolved}
            aria-describedby="batch-hint"
          >
            <GoogleGlyph />
            Continue with Google
          </button>

          <div className="vs-auth__demo">
            <span className="vs-eyebrow vs-eyebrow--on-ink">Prototype · codes that work</span>
            <div className="vs-auth__codes">
              {Object.keys(batchCodes).map((code) => (
                <button
                  key={code}
                  type="button"
                  className="vs-auth__code"
                  onClick={() => {
                    setRaw(code)
                    setTouched(false)
                  }}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="vs-auth__foot">
        <div className="vs-auth__institutions">
          <span className="vs-eyebrow vs-eyebrow--on-ink">Running with</span>
          {institutions.map((inst) => (
            <span key={inst.id} className="vs-eyebrow vs-eyebrow--on-ink">
              {inst.name} · {inst.city}
            </span>
          ))}
        </div>
      </footer>
    </div>
  )
}
