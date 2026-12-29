import { cn } from '@/lib/utils'

export function BigButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'flex min-h-[72px] w-full items-center justify-center rounded-2xl border-[3px] border-ink bg-signal px-6 font-display text-3xl text-ink shadow-[0_6px_0_var(--ink)] transition-[transform,box-shadow] active:translate-y-1.5 active:shadow-[0_0_0_var(--ink)]',
        className,
      )}
    />
  )
}

export function Clouds() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute top-[18%] left-[-6%] h-9 w-32 rounded-full bg-paper" />
      <div className="absolute top-[12%] left-[8%] h-12 w-16 rounded-full bg-paper" />
      <div className="absolute top-[34%] right-[-4%] h-8 w-28 rounded-full bg-paper" />
      <div className="absolute top-[28%] right-[6%] h-11 w-14 rounded-full bg-paper" />
    </div>
  )
}

export function Skyline({ tone = 'day', className }: { tone?: 'day' | 'night' | 'rain'; className?: string }) {
  const block =
    tone === 'day'
      ? 'windows-grid border-ink'
      : tone === 'night'
        ? 'border-ink bg-road'
        : 'border-ink bg-sidewalk'
  return (
    <div aria-hidden="true" className={cn('pointer-events-none flex h-28 items-end gap-2 px-3', className)}>
      <div className={cn('h-[70%] flex-[3] rounded-t-md border-[3px] border-b-0', block)} />
      <div className={cn('h-full flex-[2] rounded-t-md border-[3px] border-b-0', block)} />
      <div className={cn('h-[48%] flex-[4] rounded-t-md border-[3px] border-b-0', block)} />
      <div className={cn('h-[84%] flex-[2] rounded-t-md border-[3px] border-b-0', block)} />
    </div>
  )
}

export function Curb() {
  return <div aria-hidden="true" className="h-2 bg-ink" />
}
