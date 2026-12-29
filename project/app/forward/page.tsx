import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ForwardScreen } from '@/components/screens/ForwardScreen'
import { SHOW_FORWARD_SCREEN } from '@/lib/config'

export const metadata: Metadata = {
  title: '전달할 제보 | 아주길막',
  robots: { index: false, follow: false },
}

export default function ForwardPage() {
  if (!SHOW_FORWARD_SCREEN) notFound()
  return <ForwardScreen />
}
