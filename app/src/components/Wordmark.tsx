import './Wordmark.css'

type WordmarkProps = {
  on?: 'ink' | 'paper'
}

export function Wordmark({ on = 'ink' }: WordmarkProps) {
  return (
    <span className={`vs-mark vs-mark--on-${on}`}>
      <span className="vs-mark__glyph" aria-hidden="true" />
      <span className="vs-mark__name">Vinspire</span>
    </span>
  )
}
