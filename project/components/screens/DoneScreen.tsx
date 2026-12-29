'use client'

import { FACES, SHADES } from '@/lib/ascii'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { Gilmak } from '../Gilmak'
import { BigButton } from '../scene'

/** 선글라스 글자(⌐■)는 글꼴에 없어 휴대폰마다 다르게 보인다. 그래서 네 글자 폭의 그림으로 그린다. */
function Sunglasses() {
  return (
    <svg viewBox="0 0 48 20" className="inline-block h-[1em] w-[4ch] align-bottom" fill="currentColor">
      <path d="M2 13V6h10v2.5H4.5V13zM23 8h13v2.5H23z" />
      <path d="M12 5h12v10H12zM35 5h12v10H35z" />
    </svg>
  )
}

export function DoneScreen() {
  const { restart } = useAppState()

  return (
    <div className="sunburst flex flex-1 flex-col items-center px-4 pt-16 pb-8 short:pt-8">
      <div className="flex flex-1 flex-col items-center justify-center gap-8">
        <div aria-hidden="true" className="grid text-[clamp(26px,9vw,36px)] leading-none font-semibold text-ink">
          {SHADES.map((frame, i) => (
            <span key={i} className={`ascii shade shade-${i + 1}`}>
              {frame.map((part, j) => (part === null ? <Sunglasses key={j} /> : part))}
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
