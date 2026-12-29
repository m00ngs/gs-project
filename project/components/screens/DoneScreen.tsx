'use client'

import { FACES, SHADES } from '@/lib/ascii'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { Gilmak } from '../Gilmak'
import { BigButton } from '../scene'

export function DoneScreen() {
  const { restart } = useAppState()

  return (
    <div className="sunburst flex flex-1 flex-col items-center px-4 pt-16 pb-8 short:pt-8">
      <div className="flex flex-1 flex-col items-center justify-center gap-8">
        <div aria-hidden="true" className="grid text-[clamp(26px,9vw,36px)] leading-none font-semibold text-ink">
          {SHADES.map((frame, i) => (
            <span key={frame} className={`ascii shade shade-${i + 1}`}>
              {frame}
            </span>
          ))}
        </div>
        <h1
          tabIndex={-1}
          className="rounded-2xl border-[3px] border-ink bg-paper px-5 py-3 text-center font-display text-4xl text-balance text-ink"
        >
          위치가 기록됐어요
        </h1>
      </div>
      <Gilmak face={FACES.done} line={LINES.done} size="sm" />
      <BigButton onClick={restart} className="mt-6 bg-paper short:min-h-16 short:text-2xl">
        처음으로
      </BigButton>
    </div>
  )
}
