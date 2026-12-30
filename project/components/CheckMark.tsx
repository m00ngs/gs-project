import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

/** 채운 항목의 표시. 뜻은 그림이 아니라 옆의 글자(화면 낭독기용)로도 전한다. */
export function CheckMark({ ok }: { ok: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-lg text-ink',
          ok ? 'bg-signal' : 'border-2 border-sidewalk',
        )}
      >
        {ok ? <Check className="size-4" strokeWidth={4} /> : null}
      </span>
      <span className="sr-only">{ok ? '있음' : '없음'}</span>
    </>
  )
}
