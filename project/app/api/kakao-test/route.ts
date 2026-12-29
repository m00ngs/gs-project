import { createHash, timingSafeEqual } from 'node:crypto'
import { sendToOperator } from '@/lib/kakao-message'
import { isKakaoImageUrl, isLatLng } from '@/lib/validate'

// 스프린트 1의 카카오톡 시험용이다. 스프린트 3(3-7)에서 지운다.

export const maxDuration = 40

const DELAY_MS = 15_000

const sha256 = (value: string) => createHash('sha256').update(value).digest()

export async function POST(request: Request) {
  const expected = process.env.KAKAO_TEST_PASSWORD
  if (!expected) return new Response(null, { status: 404 })

  const body = await request.json().catch(() => null)
  if (typeof body?.password !== 'string' || !timingSafeEqual(sha256(body.password), sha256(expected))) {
    return Response.json({ error: '암호가 달라요' }, { status: 401 })
  }
  if (body.action === 'check') return Response.json({ ok: true })

  if (!isKakaoImageUrl(body.imageUrl) || !isLatLng(body.lat, body.lng)) {
    return Response.json({ error: '사진 주소나 위치가 올바르지 않아요' }, { status: 400 })
  }
  // 휴대폰을 잠글 시간을 준다. 브라우저가 멈춰도 서버가 기다렸다가 보낸다.
  if (body.delay === true) await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
  try {
    await sendToOperator({
      imageUrl: body.imageUrl,
      lat: body.lat,
      lng: body.lng,
      count: '1대',
      title: '길막 제보 (시험)',
      at: new Date(),
    })
    return Response.json({ ok: true })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : '알 수 없는 오류' }, { status: 502 })
  }
}
