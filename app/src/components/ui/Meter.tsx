import './Meter.css'

type MeterProps = {
  label: string
  percent: number
  note?: string
  tone?: 'you' | 'cohort'
}

export function Meter({ label, percent, note, tone = 'you' }: MeterProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <div className={`vs-meter${tone === 'cohort' ? ' vs-meter--cohort' : ''}`}>
      <div className="vs-meter__row">
        <span className="vs-eyebrow">{label}</span>
        <span className="vs-meter__value">{clamped}%</span>
      </div>
      <div
        className="vs-meter__track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="vs-meter__fill" style={{ width: `${clamped}%` }} />
      </div>
      {note && (
        <p className="vs-mono vs-quiet" style={{ marginTop: 'var(--s-2)' }}>
          {note}
        </p>
      )}
    </div>
  )
}
