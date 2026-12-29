import { COUNT_LABELS, isCount } from '@/lib/count'
import { sendToOperator } from '@/lib/kakao-message'
import { isKakaoImageUrl, isLatLng } from '@/lib/validate'

export const maxDuration = 20

/** 브라우저가 20초에서 멈추므로 그보다 오래 지난 값은 올 수 없다. */
const MAX_ELAPSED_MS = 20_000

const reply = (status: number) => Response.json({ ok: status === 200 }, { status })

export async function POST(request: Request) {
  // 다른 사이트의 페이지가 방문자 몰래 보내지 못하게 한다. JSON 요청은 브라우저가 먼저 허락을 묻는다.
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415)

  const body = await request.json().catch(() => null)
  const { imageUrl, lat, lng, count, elapsedMs } = body ?? {}
  if (!isKakaoImageUrl(imageUrl) || !isLatLng(lat, lng) || !isCount(count)) return reply(400)
  if (typeof elapsedMs !== 'number' || elapsedMs < 0 || elapsedMs > MAX_ELAPSED_MS) return reply(400)

  try {
    await sendToOperator({ imageUrl, lat, lng, count: COUNT_LABELS[count], at: new Date(Date.now() - elapsedMs) })
    return reply(200)
  } catch (err) {
    // 제보 내용과 연결 정보는 기록하지 않는다.
    console.error('Report was not delivered:', err instanceof Error ? err.message : 'unknown error')
    return reply(502)
  }
}
