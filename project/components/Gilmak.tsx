'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { Face } from '@/lib/faces'
import { Moped } from './Moped'

type GilmakProps = {
  face: Face
  line?: string
  /** stage는 장면(Stage)의 크기에 맞춰 커지고 작아진다. */
  size?: 'sm' | 'md' | 'stage'
  onPress?: () => void
  pressLabel?: string
  className?: string
}

const SIZE = { sm: 'w-24', md: 'w-44 short:w-36', stage: 'gilmak-stage' }

export function Gilmak({ face, line, size = 'md', onPress, pressLabel, className }: GilmakProps) {
  const [presses, setPresses] = useState(0)
  // key가 바뀌면 튀어 오르는 동작이 처음부터 다시 나온다.
  const art = (
    <span
      key={presses}
      aria-hidden="true"
      className={cn('gilmak-art block', size === 'stage' && 'idle', presses > 0 && 'hop')}
    >
      <Moped face={face} className={cn('block h-auto', SIZE[size])} />
    </span>
  )

  return (
    <div className={cn('flex flex-col items-center', className)}>
      {line ? (
        <span
          className={cn('bubble max-w-full text-pretty', size === 'sm' ? 'text-sm' : 'text-base')}
          aria-live={onPress ? 'polite' : undefined}
        >
          {line}
        </span>
      ) : null}
      {onPress ? (
        <button
          type="button"
          onClick={() => {
            setPresses((n) => n + 1)
            onPress()
          }}
          aria-label={pressLabel}
          className="min-h-11 min-w-11 cursor-pointer rounded-3xl"
        >
          {art}
        </button>
      ) : (
        art
      )}
    </div>
  )
}
