import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { KakaoTest } from '@/components/KakaoTest'

export const metadata: Metadata = {
  title: '카카오톡 시험 | 아주길막',
  robots: { index: false, follow: false },
}

/** 스프린트 1의 카카오톡 시험용이다. 스프린트 3(3-7)에서 지운다. */
export default async function KakaoTestPage() {
  await connection()
  if (!process.env.KAKAO_TEST_PASSWORD) notFound()
  return <KakaoTest />
}
