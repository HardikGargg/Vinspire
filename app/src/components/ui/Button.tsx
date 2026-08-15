import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import './Button.css'

type Tone = 'primary' | 'ink' | 'outline' | 'outline-on-ink' | 'quiet'
type Size = 'sm' | 'md' | 'lg'

type Shared = {
  tone?: Tone
  size?: Size
  block?: boolean
  children: ReactNode
  className?: string
}

function classes({ tone = 'primary', size = 'md', block, className }: Shared) {
  return [
    'vs-btn',
    `vs-btn--${tone}`,
    size !== 'md' && `vs-btn--${size}`,
    block && 'vs-btn--block',
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

type ButtonProps = Shared & ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ tone, size, block, className, children, ...rest }: ButtonProps) {
  return (
    <button className={classes({ tone, size, block, className, children })} {...rest}>
      {children}
    </button>
  )
}

type LinkButtonProps = Shared & {
  to: string
  state?: unknown
}

export function LinkButton({ tone, size, block, className, children, to, state }: LinkButtonProps) {
  return (
    <Link className={classes({ tone, size, block, className, children })} to={to} state={state}>
      {children}
    </Link>
  )
}
