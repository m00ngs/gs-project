'use client'

import { useEffect, useState } from 'react'
import { FACES } from '@/lib/faces'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { Gilmak } from '../Gilmak'
import { BigButton, Logo, Stage } from '../scene'

export function StartScreen() {
  const { goTo } = useAppState()
  const [lineIndex, setLineIndex] = useState(0)
  const [cleared, setCleared] = useState(0)

  // 못 불러오면 보여주지 않는다. 제보하는 데는 필요 없는 정보다.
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
    <div className="flex flex-1 flex-col">
      <Stage>
        <Logo className="mt-6 text-[clamp(52px,17vw,68px)] short:mt-3 tiny:text-5xl" />
        {cleared > 0 ? (
          <p className="pop-in mx-auto mt-2 rounded-full bg-paper/90 px-4 py-1 text-[15px] font-bold text-ink tiny:mt-0">
            이번 주에 {cleared}대 치웠어요
          </p>
        ) : null}
        <Gilmak
          face={FACES.start[lineIndex]}
          line={LINES.start[lineIndex]}
          size="stage"
          onPress={() => setLineIndex((i) => (i + 1) % LINES.start.length)}
          pressLabel="길막이 누르기"
          className="mt-auto pb-1"
        />
      </Stage>

      <section className="asphalt flex flex-col items-center px-6 pt-4 pb-7 text-center short:pt-3 short:pb-5">
        <p className="font-display text-5xl leading-tight text-signal short:text-4xl short:leading-tight">응 안 돼.</p>
        <p className="mt-1 text-lg font-medium text-paper">교내는 PM 주차 금지예요</p>
        <p className="text-[15px] text-sidewalk">PM은 전동킥보드와 전기자전거예요</p>
        <BigButton onClick={() => goTo('report')} className="mt-4 short:mt-3">
          제보하기
        </BigButton>
      </section>
    </div>
  )
}
