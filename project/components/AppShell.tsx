import { SHOW_REVIEW_PANEL } from '@/lib/config'
import { ArtDefs } from './Moped'
import { ReviewPanel } from './ReviewPanel'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-ink">
      <main className="relative mx-auto flex min-h-dvh w-full max-w-[480px] lg:max-w-[390px] flex-col overflow-x-clip bg-sidewalk lg:shadow-[0_0_0_3px_var(--road)]">
        <ArtDefs />
        {children}
      </main>
      {SHOW_REVIEW_PANEL ? <ReviewPanel /> : null}
    </div>
  )
}
