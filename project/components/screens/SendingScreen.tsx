import { FACES } from '@/lib/faces'
import { LINES } from '@/lib/lines'
import { Gilmak } from '../Gilmak'
import { PaperPlane } from '../Moped'
import { Stage } from '../scene'

export function SendingScreen() {
  return (
    <div className="flex flex-1 flex-col">
      <Stage tone="night">
        <h1 tabIndex={-1} className="mt-12 px-6 text-center font-display text-4xl text-paper short:mt-6">
          보내는 중이에요
        </h1>
        <div aria-hidden="true" className="flight relative min-h-16 flex-1 overflow-hidden">
          <PaperPlane className="plane w-28 short:w-20" />
        </div>
        <Gilmak face={FACES.sending} line={LINES.sending} size="stage" className="pb-1" />
      </Stage>
      <div aria-hidden="true" className="asphalt h-20 short:h-10" />
    </div>
  )
}
