'use client'

import { useState } from 'react'
import { MAX_CLEARED } from '@/lib/validate'
import { CheckMark } from './CheckMark'
import { Notice } from './Notice'
import { BigButton } from './scene'

type ClearReportProps = {
  id: string
  /** 제보된 대수에 맞춰 미리 골라 둔 값 */
  suggested: number
  /** 이미 수거 완료를 눌렀으면 그때의 대수 */
  cleared: number | null
}

const stepButton = 'flex size-12 items-center justify-center text-3xl leading-none font-bold disabled:opacity-30'

/** 운영자가 치운 대수를 적고 그곳의 제보를 끝낸다. */
export function ClearReport({ id, suggested, cleared: initial }: ClearReportProps) {
  const [cleared, setCleared] = useState(initial)
  const [count, setCount] = useState(initial ?? suggested)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  const save = async (next: number | null) => {
    if (saving) return
    setSaving(true)
    setFailed(false)
    const ok = await fetch('/api/report/clear', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, count: next }),
    }).then(
      (res) => res.ok,
      () => false,
    )
    setSaving(false)
    setFailed(!ok)
    if (ok) setCleared(next)
  }

  return (
    <section aria-label="수거 완료" className="flex flex-col gap-3">
      <div role="status">
        {cleared === null ? null : (
          <p className="card flex items-center gap-3 px-5 py-4 text-lg font-bold text-ink">
            <CheckMark ok />
            {cleared > 0 ? `${cleared}대 수거 완료했어요` : '수거할 PM이 없었어요'}
          </p>
        )}
      </div>
      {cleared === null ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-[26px] leading-tight text-ink">몇 대 치웠어요?</h2>
            <div className="card flex items-center">
              <button type="button" aria-label="한 대 줄이기" disabled={count <= 0} onClick={() => setCount(count - 1)} className={stepButton}>
                −
              </button>
              <output className="min-w-11 text-center text-xl font-bold whitespace-nowrap">{count}대</output>
              <button
                type="button"
                aria-label="한 대 늘리기"
                disabled={count >= MAX_CLEARED}
                onClick={() => setCount(count + 1)}
                className={stepButton}
              >
                +
              </button>
            </div>
          </div>
          <BigButton onClick={() => save(count)} disabled={saving} className="disabled:opacity-50">
            수거 완료
          </BigButton>
        </>
      ) : (
        <button
          type="button"
          onClick={() => save(null)}
          disabled={saving}
          className="card min-h-12 px-5 text-lg font-bold text-ink active:translate-y-0.5 disabled:opacity-50"
        >
          되돌리기
        </button>
      )}
      {failed ? <Notice>저장하지 못했어요. 다시 눌러 주세요</Notice> : null}
    </section>
  )
}
