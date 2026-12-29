import { SHOW_REVIEW_PANEL, SHOW_TESTING_NOTICE } from '@/lib/config'
import { ReviewPanel } from './ReviewPanel'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-ink">
      <main className="relative mx-auto flex min-h-dvh w-full max-w-[480px] lg:max-w-[390px] flex-col overflow-x-clip bg-sidewalk lg:shadow-[0_0_0_3px_var(--road)]">
        {SHOW_TESTING_NOTICE ? (
          <p className="bg-ink px-3 py-1.5 text-center text-sm font-bold text-signal">
            시험 중이에요. 제보가 실제로 보내지지 않아요
          </p>
        ) : null}
        {children}
      </main>
      {SHOW_REVIEW_PANEL ? <ReviewPanel /> : null}
    </div>
  )
}
