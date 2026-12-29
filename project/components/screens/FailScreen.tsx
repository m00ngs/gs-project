'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FACES } from '@/lib/ascii'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { BackButton } from '../BackButton'
import { Gilmak } from '../Gilmak'
import { BigButton, Curb, Skyline } from '../scene'

export function FailScreen() {
  const { photoUrl, pin, count, failCount, send, goTo } = useAppState()
  const items = [
    { label: '사진', ok: Boolean(photoUrl) },
    { label: '위치', ok: Boolean(pin) },
    { label: '대수', ok: Boolean(count) },
  ]

  return (
    <div className="flex flex-1 flex-col bg-storm">
      <div className="rain flex flex-1 flex-col justify-end">
        <BackButton onClick={() => goTo('report')} className="mt-3 mb-auto ml-3 self-start" />
        <div className="flex justify-center px-4 pb-4">
          <Gilmak face={FACES.fail} line={failCount >= 2 ? undefined : LINES.fail} size="md" tone="light" />
        </div>
        <Skyline tone="rain" className="h-16 short:h-10 tiny:h-6" />
      </div>
      <Curb />

      <div className="wet-road flex flex-col gap-5 px-4 pt-6 pb-8 short:gap-4 short:pt-4 short:pb-5">
        <div className="flex flex-col gap-4 rounded-2xl border-[3px] border-ink bg-paper p-5 short:gap-3 short:p-4">
          <h1 tabIndex={-1} className="font-display text-3xl leading-snug short:text-2xl short:leading-snug text-balance text-ink">
            보내지 못했어요. 다시 보내 주세요
          </h1>
          <div className="flex flex-col gap-3">
            <p className="font-medium text-ink">입력한 내용은 그대로 있어요</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {items.map((item) => (
                <li key={item.label} className="flex items-center gap-2 text-lg font-bold text-ink">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-7 items-center justify-center rounded-md border-[3px] border-ink',
                      item.ok ? 'bg-signal' : 'bg-paper',
                    )}
                  >
                    {item.ok ? <Check className="size-4" strokeWidth={4} /> : null}
                  </span>
                  {item.label}
                  <span className="sr-only">{item.ok ? '있음' : '없음'}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <BigButton onClick={send}>다시 보내기</BigButton>
      </div>
    </div>
  )
}
