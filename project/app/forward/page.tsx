import type { Metadata } from 'next'
import { ForwardScreen } from '@/components/screens/ForwardScreen'

export const metadata: Metadata = {
  title: '전달할 제보 | 아주길막',
  robots: { index: false, follow: false },
}

export default function ForwardPage() {
  return <ForwardScreen />
}
