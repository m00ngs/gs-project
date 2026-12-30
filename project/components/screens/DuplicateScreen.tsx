'use client'

import { FACES } from '@/lib/faces'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { BackButton } from '../BackButton'
import { Gilmak } from '../Gilmak'
import { BigButton, Stage } from '../scene'

export function DuplicateScreen() {
  const { count, goTo, restart } = useAppState()

  return (
    <div className="flex flex-1 flex-col">
      <Stage>
        <BackButton onClick={() => goTo('report')} className="mt-4 ml-4 self-start" />
        <Gilmak face={FACES.duplicate} line={LINES.duplicate} size="stage" className="mt-auto pb-1" />
      </Stage>

      <section className="asphalt flex flex-col items-center px-6 pt-5 pb-7 text-center short:pt-4 short:pb-5">
        <h1 tabIndex={-1} className="font-display text-4xl leading-tight text-balance text-signal short:text-3xl short:leading-tight">
          이미 제보된 곳이에요
        </h1>
        <p className="mt-2 text-lg font-medium text-paper">같은 곳의 제보가 남아 있어요</p>
        {/* 가장 많은 대수를 골랐으면 더 늘려 보낼 수 없다. */}
        {count === 'many' ? null : (
          <p className="mt-1 text-[15px] text-sidewalk">PM이 더 늘었다면 대수를 바꿔 다시 보내 주세요</p>
        )}
        <BigButton onClick={restart} className="mt-4 short:mt-3">
          처음으로
        </BigButton>
      </section>
    </div>
  )
}
