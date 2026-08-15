export function PlayGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M4 2.5 17 10 4 17.5Z" fill="currentColor" />
    </svg>
  )
}
