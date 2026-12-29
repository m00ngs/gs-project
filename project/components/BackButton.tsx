import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BackButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex min-h-11 items-center gap-1 rounded-xl border-[3px] border-ink bg-paper pr-4 pl-2 font-bold text-ink',
        className,
      )}
    >
      <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={3} />
      이전
    </button>
  )
}
