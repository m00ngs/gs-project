'use client'

import { useEffect } from 'react'
import { DeadEnd } from '@/components/DeadEnd'
import { BigButton } from '@/components/scene'
import { FACES } from '@/lib/faces'

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <DeadEnd tone="storm" face={FACES.broken} title="화면을 열지 못했어요">
      <BigButton onClick={() => retry()}>다시 시도</BigButton>
    </DeadEnd>
  )
}
