'use client'

import { useState } from 'react'
import { FACES } from '@/lib/ascii'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { Gilmak } from '../Gilmak'
import { BigButton, Clouds, Curb, Skyline } from '../scene'

export function StartScreen() {
  const { goTo } = useAppState()
  const [lineIndex, setLineIndex] = useState(0)

  return (
    <div className="flex flex-1 flex-col">
      <section className="relative flex flex-1 flex-col justify-between bg-sky pt-6 short:pt-4">
        <Clouds />
        <h1 tabIndex={-1} className="relative px-6 text-center font-display text-5xl text-ink short:text-4xl">아주길막</h1>
        <Skyline className="relative mt-4 h-20 short:mt-2 short:h-12 tiny:h-8" />
      </section>

      <section className="flex justify-center bg-sidewalk px-4 pt-4 pb-3 short:pt-3 short:pb-2">
        <Gilmak
          face={FACES.start}
          line={LINES.start[lineIndex]}
          size="lg"
          onPress={() => setLineIndex((i) => (i + 1) % LINES.start.length)}
          pressLabel="길막이 누르기"
        />
      </section>
      <Curb />

      <section className="flex flex-col gap-4 bg-road px-5 pt-5 pb-6 short:gap-3 short:pt-4 short:pb-4">
        <div aria-hidden="true" className="lane-dashes h-1.5 w-full" />
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="font-display text-5xl text-signal short:text-4xl">응 안 돼.</p>
          <p className="text-lg font-medium text-sidewalk">교내는 PM 주차 금지예요</p>
        </div>
        <BigButton onClick={() => goTo('report')} className="min-h-20 text-4xl short:min-h-16 short:text-3xl">
          제보하기
        </BigButton>
        <p className="text-center text-sm whitespace-pre text-sidewalk">{'설치 X  로그인 X  사진 1장 O'}</p>
      </section>
    </div>
  )
}
