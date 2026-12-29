import { FACES, PLANE } from '@/lib/ascii'
import { LINES } from '@/lib/lines'
import { Gilmak } from '../Gilmak'
import { Curb, Skyline } from '../scene'

export function SendingScreen() {
  return (
    <div className="stars flex min-h-dvh flex-col">
      <div className="flex flex-1 flex-col justify-center gap-6 pt-10 short:gap-3 short:pt-4">
        <h1 role="status" className="px-6 text-center font-display text-4xl text-paper">
          보내는 중이에요
        </h1>
        <div className="flight relative h-32 overflow-hidden">
          <div aria-hidden="true" className="plane ascii text-lg leading-tight font-semibold text-signal">
            {PLANE.map((row, i) => (
              <div key={i}>{row}</div>
            ))}
          </div>
        </div>
      </div>
      <Skyline tone="night" className="h-24 short:h-16 tiny:h-10" />
      <section className="flex justify-center bg-sidewalk px-4 pt-4 pb-4">
        <Gilmak face={FACES.sending} line={LINES.sending} size="md" />
      </section>
      <Curb />
      <div aria-hidden="true" className="flex h-20 items-center short:h-12 bg-road">
        <div className="lane-dashes h-1.5 w-full" />
      </div>
    </div>
  )
}
