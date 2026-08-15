import { useState } from 'react'
import { Chip } from '../components/ui/Chip'
import { PlayGlyph } from '../components/ui/PlayGlyph'
import { selfPacedVideos } from '../data/course'
import { useSession } from '../state/session'
import './Library.css'

const TRACKS = ['All tracks', ...Array.from(new Set(selfPacedVideos.map((v) => v.track)))]

export function Library() {
  const [track, setTrack] = useState(TRACKS[0])
  const { state, dispatch } = useSession()

  const watched = state.watchedVideoIds
  const shown = track === TRACKS[0] ? selfPacedVideos : selfPacedVideos.filter((v) => v.track === track)
  const minutesLeft = selfPacedVideos
    .filter((v) => !watched.includes(v.id))
    .reduce((sum, v) => sum + v.minutes, 0)

  return (
    <div className="vs-width">
      <header className="vs-page__head">
        <div>
          <span className="vs-eyebrow">Watch any time · no schedule</span>
          <h1 className="vs-display vs-display--xl vs-page__title">The library</h1>
          <p className="vs-page__sub">
            Recorded on their own, not tied to a session. Use them when you hit something you have
            not done before, or ahead of a session you want to get more out of.
          </p>
        </div>

        <dl className="vs-page__counts">
          <div>
            <dd className="vs-page__count-value" style={{ color: 'var(--c-you)' }}>
              {watched.length}
            </dd>
            <dt className="vs-page__count-label">Watched</dt>
          </div>
          <div>
            <dd className="vs-page__count-value">{Math.round(minutesLeft / 60)}h</dd>
            <dt className="vs-page__count-label">Still to watch</dt>
          </div>
        </dl>
      </header>

      <div className="vs-page__filters" role="group" aria-label="Filter by track">
        {TRACKS.map((name) => (
          <button
            key={name}
            type="button"
            className={`vs-filter${track === name ? ' vs-filter--on' : ''}`}
            aria-pressed={track === name}
            onClick={() => setTrack(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <ul className="vs-lib__grid">
        {shown.map((video) => {
          const seen = watched.includes(video.id)
          return (
            <li
              className={`vs-lib__card${seen ? ' vs-lib__card--watched' : ''}`}
              key={video.id}
            >
              <div className="vs-lib__still">
                <span className="vs-lib__track">{video.track}</span>
                <span className="vs-lib__play" aria-hidden="true">
                  <PlayGlyph size={16} />
                </span>
                <span className="vs-lib__runtime">{video.minutes} min</span>
                {seen && <span className="vs-lib__seen">Watched</span>}
              </div>

              <div className="vs-lib__meat">
                <h2 className="vs-lib__title">{video.title}</h2>
                <p className="vs-lib__blurb">{video.blurb}</p>
                <div className="vs-lib__foot">
                  {seen ? <Chip tone="good">Done</Chip> : <Chip>Not started</Chip>}
                  <button
                    type="button"
                    className="vs-lib__toggle"
                    onClick={() => dispatch({ type: 'toggle-video', id: video.id })}
                  >
                    {seen ? 'Mark unwatched' : 'Mark watched'}
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
