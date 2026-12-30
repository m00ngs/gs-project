import type { Face } from '@/lib/faces'
import { Gilmak } from './Gilmak'
import { Stage } from './scene'

type DeadEndProps = {
  tone?: 'day' | 'storm'
  face: Face
  line?: string
  title: string
  /** 빠져나가는 버튼 */
  children: React.ReactNode
}

/** 더 갈 곳이 없는 화면. 잘못된 주소와 앱의 오류에 쓴다. */
export function DeadEnd({ tone, face, line, title, children }: DeadEndProps) {
  return (
    <div className="flex flex-1 flex-col">
      <Stage tone={tone}>
        <Gilmak face={face} line={line} size="stage" className="mt-auto pb-1" />
      </Stage>
      <div className="asphalt flex flex-col gap-5 px-6 pt-6 pb-7 text-center text-paper short:pt-4 short:pb-5">
        <h1 tabIndex={-1} className="font-display text-[30px] leading-tight text-balance">
          {title}
        </h1>
        {children}
      </div>
    </div>
  )
}
