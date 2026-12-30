import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BackButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'card flex min-h-11 items-center gap-1 rounded-full pr-5 pl-3 font-bold text-ink active:translate-y-0.5',
        className,
      )}
    >
      <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={3} />
      이전
    </button>
  )
}
