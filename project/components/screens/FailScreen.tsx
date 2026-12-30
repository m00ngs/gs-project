'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FACES } from '@/lib/faces'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { BackButton } from '../BackButton'
import { Gilmak } from '../Gilmak'
import { BigButton, Stage } from '../scene'

export function FailScreen() {
  const { photoUrl, pin, count, failCount, send, goTo } = useAppState()
  const items = [
    { label: '사진', ok: Boolean(photoUrl) },
    { label: '위치', ok: Boolean(pin) },
    { label: '대수', ok: Boolean(count) },
  ]

  return (
    <div className="flex flex-1 flex-col">
      <Stage tone="storm">
        <BackButton onClick={() => goTo('report')} className="mt-4 ml-4 self-start" />
        <Gilmak
          face={FACES.fail}
          line={failCount >= 2 ? undefined : LINES.fail}
          size="stage"
          className="mt-auto pb-1"
        />
      </Stage>

      <div className="asphalt flex flex-col px-5 pt-5 pb-7 text-paper short:pt-4 short:pb-5">
        <h1 tabIndex={-1} className="font-display text-[30px] leading-tight short:text-[26px] short:leading-tight">
          <span className="inline-block">보내지 못했어요.</span> <span className="inline-block">다시 보내 주세요</span>
        </h1>
        <p className="mt-2 font-medium">입력한 내용은 그대로 있어요</p>
        <ul className="mt-3 mb-5 flex flex-wrap gap-x-5 gap-y-2 short:mb-4">
          {items.map((item) => (
            <li key={item.label} className="flex items-center gap-2 text-lg font-bold">
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-6 items-center justify-center rounded-lg text-ink',
                  item.ok ? 'bg-signal' : 'border-2 border-sidewalk',
                )}
              >
                {item.ok ? <Check className="size-4" strokeWidth={4} /> : null}
              </span>
              {item.label}
              <span className="sr-only">{item.ok ? '있음' : '없음'}</span>
            </li>
          ))}
        </ul>
        <BigButton onClick={send}>다시 보내기</BigButton>
      </div>
    </div>
  )
}
