import Link from 'next/link'
import { DeadEnd } from '@/components/DeadEnd'
import { BIG_LINK } from '@/components/scene'
import { FACES } from '@/lib/faces'
import { LINES } from '@/lib/lines'

export default function NotFound() {
  return (
    <DeadEnd face={FACES.lost} line={LINES.lost} title="페이지를 찾을 수 없어요">
      <Link href="/" className={BIG_LINK}>
        처음으로
      </Link>
    </DeadEnd>
  )
}
