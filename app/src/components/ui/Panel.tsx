import type { ReactNode } from 'react'
import './Panel.css'

type PanelProps = {
  children: ReactNode
  eyebrow?: string
  title?: ReactNode
  aside?: ReactNode
  tone?: 'default' | 'ink' | 'accent'
  flush?: boolean
  className?: string
  id?: string
}

export function Panel({
  children,
  eyebrow,
  title,
  aside,
  tone = 'default',
  flush,
  className,
  id,
}: PanelProps) {
  const cx = [
    'vs-panel',
    tone !== 'default' && `vs-panel--${tone}`,
    flush && 'vs-panel--flush',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section className={cx} id={id}>
      {(eyebrow || title || aside) && (
        <header className="vs-panel__head">
          <div>
            {eyebrow && (
              <span className={`vs-eyebrow${tone === 'ink' ? ' vs-eyebrow--on-ink' : ''}`}>
                {eyebrow}
              </span>
            )}
            {title && <h2 className="vs-panel__title">{title}</h2>}
          </div>
          {aside && <div className="vs-panel__aside">{aside}</div>}
        </header>
      )}
      {children}
    </section>
  )
}
