import { NavLink, Navigate, Outlet, Link } from 'react-router-dom'
import { Wordmark } from './Wordmark'
import { useSession } from '../state/session'
import { useCourse } from '../state/useCourse'
import { formatCountdown } from '../lib/time'
import './AppShell.css'

const NAV = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/course', label: 'Course' },
  { to: '/library', label: 'Library' },
  { to: '/coursework', label: 'Coursework' },
  { to: '/profile', label: 'Profile' },
]

export function AppShell() {
  const { state, cohort } = useSession()
  const { live, next, now } = useCourse()

  if (!state.signedIn) return <Navigate to="/" replace />
  if (!state.enrolled) return <Navigate to="/preview" replace />

  return (
    <div className="vs-shell">
      <header className="vs-shell__bar">
        <div className="vs-width vs-shell__row">
          <Link to="/dashboard" aria-label="Vinspire home">
            <Wordmark />
          </Link>

          <nav className="vs-shell__nav" aria-label="Main">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `vs-shell__link${isActive ? ' vs-shell__link--on' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <span className="vs-shell__spacer" />

          {live ? (
            <Link to={`/course/${live.id}`} className="vs-shell__status vs-shell__status--live">
              <span className="vs-shell__pulse" aria-hidden="true" />
              {live.code} live now
            </Link>
          ) : next ? (
            <Link to={`/course/${next.id}`} className="vs-shell__status">
              Next {formatCountdown(next.startsAt.getTime() - now)}
            </Link>
          ) : null}

          <Link to="/profile" className="vs-shell__me">
            <span className="vs-shell__me-name">{cohort?.code}</span>
            <span className="vs-shell__avatar" aria-hidden="true">
              {state.profile.initials}
            </span>
            <span className="vs-visually-hidden">Your profile</span>
          </Link>
        </div>
      </header>

      <main className="vs-shell__main">
        <Outlet />
      </main>

      <footer className="vs-shell__foot">
        <div className="vs-width vs-shell__foot-row">
          <span className="vs-eyebrow">
            Vinspire prototype · {cohort?.institution.name} · {cohort?.code}
          </span>
          <span className="vs-eyebrow">Learn by building. Grow with a community.</span>
        </div>
      </footer>
    </div>
  )
}
