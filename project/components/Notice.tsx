import { cn } from '@/lib/utils'

/** 빠뜨린 것을 알리는 안내. 누르는 것처럼 보이지 않도록 노란색과 그림자를 쓰지 않는다. */
export function Notice({ id, className, children }: { id?: string; className?: string; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className={cn('flex items-start gap-2.5 rounded-xl bg-[#ffe1d4] px-3.5 py-2.5 font-bold text-ink', className)}
    >
      <span
        aria-hidden="true"
        className="mt-px flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#c8420d] text-sm leading-none text-paper"
      >
        !
      </span>
      {children}
    </p>
  )
}
