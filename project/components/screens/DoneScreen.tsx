'use client'

import { useEffect, useState } from 'react'
import { FACES } from '@/lib/faces'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { Gilmak } from '../Gilmak'
import { CoolFace } from '../Moped'

export function DoneScreen() {
  const { restart } = useAppState()
  const [cleared, setCleared] = useState(0)

  // 못 불러오면 보여주지 않는다.
  useEffect(() => {
    let stale = false
    fetch('/api/cleared')
      .then((res) => res.json())
      .then(({ count }) => {
        if (!stale && count > 0) setCleared(count)
      })
      .catch(() => {})
    return () => {
      stale = true
    }
  }, [])

  return (
    <div className="sunburst flex flex-1 flex-col items-center overflow-hidden px-4 pt-10 pb-8 short:pt-5 short:pb-5">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 short:gap-3">
        <CoolFace className="w-56 short:w-44" />
        <h1 tabIndex={-1} className="text-center font-display text-[40px] leading-tight text-balance text-ink short:text-4xl">
          위치가 기록됐어요
        </h1>
        {/* 숫자가 늦게 와도 화면이 움직이지 않게 자리를 비워 둔다. */}
        <p className="-mt-3 min-h-7 text-center text-lg font-medium text-ink short:-mt-1">
          {cleared > 0 ? `이번 주에 ${cleared}대 치웠어요` : null}
        </p>
      </div>
      <Gilmak face={FACES.done} line={LINES.done} size="md" className="mt-6" />
      <button
        type="button"
        onClick={restart}
        className="mt-4 min-h-12 rounded-full bg-ink px-7 text-lg font-bold text-paper active:translate-y-0.5"
      >
        처음으로
      </button>
    </div>
  )
}
