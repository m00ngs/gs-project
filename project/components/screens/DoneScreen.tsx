import { FACES, SHADES } from '@/lib/ascii'
import { LINES } from '@/lib/lines'
import { Gilmak } from '../Gilmak'

export function DoneScreen() {
  return (
    <div className="sunburst flex min-h-dvh flex-col items-center px-4 pt-16 pb-10">
      <div className="flex flex-1 flex-col items-center justify-center gap-8">
        <div aria-hidden="true" className="grid text-[clamp(26px,9vw,36px)] leading-none font-semibold text-ink">
          {SHADES.map((frame, i) => (
            <span key={frame} className={`ascii shade shade-${i + 1}`}>
              {frame}
            </span>
          ))}
        </div>
        <h1
          role="status"
          className="rounded-2xl border-[3px] border-ink bg-paper px-5 py-3 text-center font-display text-4xl text-balance text-ink"
        >
          위치가 기록됐어요
        </h1>
      </div>
      <Gilmak face={FACES.done} line={LINES.done} size="sm" />
    </div>
  )
}
