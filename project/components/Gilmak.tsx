import { cn } from '@/lib/utils'
import { DECK_LINES, type Face, gilmakArt } from '@/lib/ascii'

type GilmakProps = {
  face: Face
  line?: string
  size?: 'sm' | 'md' | 'lg'
  tone?: 'ink' | 'light'
  onPress?: () => void
  pressLabel?: string
  className?: string
}

const SIZE = {
  sm: 'text-[11px] leading-[1.15]',
  md: 'text-[15px] leading-[1.15]',
  lg: 'text-[21px] leading-[1.12] short:text-[15px] short:leading-[1.15]',
}

const BUBBLE_SIZE = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
}

export function Gilmak({ face, line, size = 'md', tone = 'ink', onPress, pressLabel, className }: GilmakProps) {
  const art = (
    <div
      aria-hidden="true"
      className={cn('ascii font-semibold', SIZE[size], tone === 'light' ? 'text-paper' : 'text-ink')}
    >
      {gilmakArt(face).map((row, i) => (
        <div key={i} className={DECK_LINES.has(i) ? 'text-deck' : undefined}>
          {row}
        </div>
      ))}
    </div>
  )

  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      {line ? (
        <p className={cn('bubble max-w-full text-pretty', BUBBLE_SIZE[size])} aria-live={onPress ? 'polite' : undefined}>
          {line}
        </p>
      ) : null}
      {onPress ? (
        <button
          type="button"
          onClick={onPress}
          aria-label={pressLabel}
          className="min-h-11 min-w-11 cursor-pointer rounded-xl transition-transform active:scale-95"
        >
          {art}
        </button>
      ) : (
        art
      )}
    </div>
  )
}
