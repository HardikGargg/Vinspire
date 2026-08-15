import type { ReactNode } from 'react'
import './Chip.css'

type ChipProps = {
  children: ReactNode
  tone?: 'neutral' | 'you' | 'cohort' | 'good' | 'on-ink' | 'live'
  dot?: boolean
  className?: string
}

export function Chip({ children, tone = 'neutral', dot, className }: ChipProps) {
  const cx = ['vs-chip', `vs-chip--${tone}`, className].filter(Boolean).join(' ')
  return (
    <span className={cx}>
      {dot && <span className="vs-chip__dot" aria-hidden="true" />}
      {children}
    </span>
  )
}
