const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export type Countdown = { days: number; hours: number; minutes: number; seconds: number }

export function countdownParts(ms: number): Countdown {
  const clamped = Math.max(0, ms)
  return {
    days: Math.floor(clamped / DAY),
    hours: Math.floor((clamped % DAY) / HOUR),
    minutes: Math.floor((clamped % HOUR) / MINUTE),
    seconds: Math.floor((clamped % MINUTE) / 1000),
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Compact instrument-panel countdown, e.g. "2D 04H 11M" or "04H 11M 02S". */
export function formatCountdown(ms: number): string {
  const { days, hours, minutes, seconds } = countdownParts(ms)
  if (days > 0) return `${days}D ${pad(hours)}H ${pad(minutes)}M`
  if (hours > 0) return `${pad(hours)}H ${pad(minutes)}M ${pad(seconds)}S`
  return `${pad(minutes)}M ${pad(seconds)}S`
}

/** Longer, human phrasing for body copy: "in 2 days", "in 4 hours". */
export function formatDistance(ms: number): string {
  const { days, hours, minutes } = countdownParts(Math.abs(ms))
  const unit = days > 0 ? [days, 'day'] : hours > 0 ? [hours, 'hour'] : [Math.max(1, minutes), 'min']
  const [value, name] = unit as [number, string]
  const plural = name === 'min' ? 'min' : value === 1 ? name : `${name}s`
  return ms >= 0 ? `in ${value} ${plural}` : `${value} ${plural} ago`
}

export function relativeTime(date: Date, from: number = Date.now()): string {
  const delta = from - date.getTime()
  if (delta < MINUTE) return 'just now'
  if (delta < HOUR) return `${Math.floor(delta / MINUTE)} min ago`
  if (delta < DAY) return `${Math.floor(delta / HOUR)} h ago`
  const days = Math.floor(delta / DAY)
  if (days === 1) return 'yesterday'
  return `${days} days ago`
}

const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MONTH_NAMES = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
]

/** "TUE 26 AUG" — the mono voice. */
export function formatStamp(date: Date): string {
  return `${DAY_NAMES[date.getDay()]} ${pad(date.getDate())} ${MONTH_NAMES[date.getMonth()]}`
}

/** "18:30" */
export function formatClock(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** "Tuesday 26 August, 18:30" — for body copy. */
export function formatLong(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`
}
