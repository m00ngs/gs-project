'use client'

import { cn } from '@/lib/utils'
import type { Pin } from '@/lib/app-state'

type CampusMapProps = {
  pin: Pin | null
  onPick?: (pin: Pin) => void
  label: string
  className?: string
  children?: React.ReactNode
}

const clamp = (n: number) => Math.min(96, Math.max(4, n))

function MapDrawing() {
  return (
    <div aria-hidden="true" className="absolute inset-0 bg-sidewalk">
      <div className="absolute top-[58%] right-0 left-0 h-[13%] bg-road" />
      <div className="absolute top-0 bottom-0 left-[30%] w-[11%] bg-road" />
      <div className="absolute top-[63%] right-0 left-0 h-[2px] lane-dashes" />
      <div className="windows-grid absolute top-[8%] left-[5%] h-[40%] w-[20%] rounded-md border-[3px] border-ink" />
      <div className="windows-grid absolute top-[8%] left-[47%] h-[22%] w-[46%] rounded-md border-[3px] border-ink" />
      <div className="absolute top-[36%] left-[47%] h-[16%] w-[26%] rounded-full border-[3px] border-ink bg-sky" />
      <div className="windows-grid absolute top-[77%] left-[5%] h-[18%] w-[20%] rounded-md border-[3px] border-ink" />
      <div className="windows-grid absolute top-[77%] left-[47%] h-[18%] w-[30%] rounded-md border-[3px] border-ink" />
    </div>
  )
}

function MapPin({ pin }: { pin: Pin }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: 'translate(-50%, -100%)' }}
    >
      <div className="flex size-9 -rotate-45 items-center justify-center rounded-[50%_50%_50%_0] border-[3px] border-ink bg-deck">
        <div className="size-3 rounded-full border-2 border-ink bg-paper" />
      </div>
    </div>
  )
}

export function CampusMap({ pin, onPick, label, className, children }: CampusMapProps) {
  const base = cn('relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border-[3px] border-ink', className)

  if (!onPick) {
    return (
      <div className={base} role="img" aria-label={label}>
        <MapDrawing />
        {pin ? <MapPin pin={pin} /> : null}
        {children}
      </div>
    )
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) {
      if (!pin) onPick({ x: 50, y: 50 })
      return
    }
    const rect = e.currentTarget.getBoundingClientRect()
    onPick({
      x: clamp(((e.clientX - rect.left) / rect.width) * 100),
      y: clamp(((e.clientY - rect.top) / rect.height) * 100),
    })
  }

  const handleKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = 4
    const from = pin ?? { x: 50, y: 50 }
    const moves: Record<string, Pin> = {
      ArrowLeft: { x: from.x - step, y: from.y },
      ArrowRight: { x: from.x + step, y: from.y },
      ArrowUp: { x: from.x, y: from.y - step },
      ArrowDown: { x: from.x, y: from.y + step },
    }
    const next = moves[e.key]
    if (!next) return
    e.preventDefault()
    onPick({ x: clamp(next.x), y: clamp(next.y) })
  }

  return (
    <div className="relative">
      <button type="button" onClick={handleClick} onKeyDown={handleKey} aria-label={label} className={cn(base, 'cursor-crosshair')}>
        <MapDrawing />
        {pin ? <MapPin pin={pin} /> : null}
      </button>
      {children}
    </div>
  )
}
