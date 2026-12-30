'use client'

import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { type LocationMode, type Screen, type SendResult, useAppState } from '@/lib/app-state'

const SCREENS: { id: Screen | 'forward'; label: string }[] = [
  { id: 'start', label: '1 시작' },
  { id: 'report', label: '2 제보' },
  { id: 'sending', label: '3 보내는 중' },
  { id: 'done', label: '4 완료' },
  { id: 'fail', label: '5 전송 실패' },
  { id: 'forward', label: '6 전달' },
  { id: 'duplicate', label: '7 이미 제보된 곳' },
]

function Segmented<T extends string | boolean>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-bold">{legend}</legend>
      <div className="flex gap-1 rounded-lg bg-sidewalk p-1">
        {options.map((opt) => (
          <button
            key={String(opt.value)}
            type="button"
            aria-pressed={value === opt.value}
            onClick={() => onChange(opt.value)}
            className={cn(
              'min-h-11 flex-1 rounded-md px-2 text-sm font-medium',
              value === opt.value ? 'bg-ink text-paper' : 'text-ink hover:bg-paper',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function ReviewPanel() {
  const router = useRouter()
  const pathname = usePathname()
  const state = useAppState()
  const onForward = pathname === '/forward'
  const current = onForward ? 'forward' : state.screen

  const jump = (id: Screen | 'forward') => {
    if (id === 'forward') {
      router.push('/forward')
      return
    }
    state.goTo(id)
    if (onForward) router.push('/')
  }

  return (
    <aside
      aria-label="검토용 패널"
      className="mx-auto flex w-full max-w-[480px] lg:max-w-[390px] flex-col gap-5 bg-paper p-5 text-ink lg:fixed lg:top-6 lg:left-6 lg:max-h-[calc(100dvh-3rem)] lg:w-72 lg:overflow-y-auto lg:rounded-2xl"
    >
      <div className="flex flex-col gap-1">
        <p className="font-display text-xl">검토용 패널</p>
        <p className="text-sm leading-relaxed text-road">실제 화면에는 보이지 않아요.</p>
      </div>

      <nav aria-label="화면 바로 가기" className="flex flex-col gap-2">
        <p className="text-sm font-bold">화면 바로 가기</p>
        <div className="grid grid-cols-2 gap-2">
          {SCREENS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-current={current === s.id ? 'page' : undefined}
              onClick={() => jump(s.id)}
              className={cn(
                'min-h-11 rounded-lg border-2 border-ink px-2 text-left text-sm font-medium',
                current === s.id ? 'bg-signal' : 'bg-paper hover:bg-sidewalk',
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </nav>

      <Segmented<SendResult>
        legend="전송 결과"
        value={state.sendResult}
        onChange={state.setSendResult}
        options={[
          { value: 'success', label: '성공 흉내' },
          { value: 'fail', label: '실패 흉내' },
          { value: 'duplicate', label: '겹침 흉내' },
          { value: 'real', label: '진짜 전송' },
        ]}
      />
      <Segmented<LocationMode>
        legend="위치 상태"
        value={state.locationMode}
        onChange={state.setLocationMode}
        options={[
          { value: 'found', label: '찾음' },
          { value: 'locating', label: '찾는 중' },
          { value: 'manual', label: '직접 찍기' },
        ]}
      />
      <Segmented<boolean>
        legend="전달 데이터"
        value={state.hasForwardData}
        onChange={state.setHasForwardData}
        options={[
          { value: true, label: '있음' },
          { value: false, label: '없음' },
        ]}
      />
    </aside>
  )
}
