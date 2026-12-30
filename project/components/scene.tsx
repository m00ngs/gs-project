import { cn } from '@/lib/utils'

export function BigButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn('toy-button min-h-14 w-full rounded-[18px] px-6 font-display text-[26px] leading-none text-ink', className)}
    />
  )
}

/** 버튼과 같은 모양의 링크 */
export const BIG_LINK =
  'toy-button flex min-h-14 items-center justify-center rounded-[18px] px-5 font-display text-[26px] leading-none text-ink'

type Tone = 'day' | 'night' | 'storm'

/** 길막이가 서 있는 캠퍼스. 남는 높이를 모두 쓰고, 안의 길막이는 이 크기에 맞춰진다. */
export function Stage({ tone = 'day', className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('day-sky relative isolate min-h-[300px] flex-1 overflow-hidden', className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="cloud cloud-1" />
        <div className="cloud cloud-2" />
        <div className="campus absolute inset-0" />
        {tone === 'night' ? <div className="night-sky absolute inset-0" /> : null}
        {tone === 'storm' ? (
          <>
            <div className="storm-sky absolute inset-0" />
            <div className="rain absolute inset-x-0 -inset-y-16" />
          </>
        ) : null}
      </div>
      {/* 크기 기준(cqh)은 높이가 정해진 칸에서만 계산되므로 absolute로 채운 칸을 따로 둔다. */}
      <div className="stage absolute inset-0 flex flex-col">{children}</div>
    </div>
  )
}

/** 내용이 짧은 화면의 아래를 채우는 광장. 하늘은 화면의 바탕을 그대로 쓴다. */
export function Plaza({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate mt-auto flex aspect-[32/25] flex-col items-center justify-end overflow-hidden pt-6 pb-1">
      <div aria-hidden="true" className="campus absolute inset-0 -z-10" />
      {children}
    </div>
  )
}

const TITLE = [...'아주길막']

/** 앱 이름. 글자를 하나씩 기울이므로 화면 낭독기에는 이어진 글자를 따로 준다. */
export function Logo({ className }: { className?: string }) {
  const layer = (kind: string) => (
    <span aria-hidden="true" className={cn('logo-layer', kind)}>
      {TITLE.map((letter) => (
        <span key={letter}>{letter}</span>
      ))}
    </span>
  )
  return (
    <h1 tabIndex={-1} className={cn('logo', className)}>
      <span className="sr-only">아주길막</span>
      {layer('logo-edge')}
      {layer('logo-fill')}
    </h1>
  )
}
