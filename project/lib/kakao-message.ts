import 'server-only'
import { SITE_URL } from './config'

// 운영자의 연결 정보로 "나에게 보내기"를 보낸다. 서버에서만 쓴다.
// 문서: https://developers.kakao.com/docs/latest/ko/kakaotalk-message/rest-api

const TIMEOUT_MS = 8_000

/** id는 "지도 보기"에서 수거 완료를 누를 제보의 번호다. note는 제목 뒤에 붙는다. */
export type Report = { id: string; imageUrl: string; lat: number; lng: number; count: string; at: Date; note?: string }

async function getAccessToken() {
  const { KAKAO_REST_API_KEY, KAKAO_CLIENT_SECRET, KAKAO_REFRESH_TOKEN } = process.env
  if (!KAKAO_REST_API_KEY || !KAKAO_CLIENT_SECRET || !KAKAO_REFRESH_TOKEN) throw new Error('카카오 환경 변수가 빠졌어요')
  const res = await fetch('https://kauth.kakao.com/oauth/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: KAKAO_REST_API_KEY,
      client_secret: KAKAO_CLIENT_SECRET,
      refresh_token: KAKAO_REFRESH_TOKEN,
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`토큰 오류 ${body.error_code ?? res.status}`)
  return body.access_token as string
}

export function mapLink(id: string, lat: number, lng: number) {
  return `${SITE_URL}/map?lat=${lat.toFixed(6)}&lng=${lng.toFixed(6)}&id=${id}`
}

const formatTime = (at: Date) =>
  new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(at)

export async function sendToOperator({ id, imageUrl, lat, lng, count, at, note }: Report) {
  const url = mapLink(id, lat, lng)
  const link = { web_url: url, mobile_web_url: url }
  const template = {
    object_type: 'feed',
    content: {
      title: note ? `교내 PM 제보 (${note})` : '교내 PM 제보',
      // 설명은 두 줄까지만 보인다. 장소는 "지도 보기" 버튼으로 알린다.
      description: `대수: ${count}\n제보 시간: ${formatTime(at)}`,
      image_url: imageUrl,
      link,
    },
    buttons: [{ title: '지도 보기', link }],
  }
  const token = await getAccessToken()
  const res = await fetch('https://kapi.kakao.com/v2/api/talk/memo/default/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: new URLSearchParams({ template_object: JSON.stringify(template) }),
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const body = await res.json().catch(() => null)
  if (!res.ok || body?.result_code !== 0) throw new Error(`메시지 오류 ${body?.code ?? res.status} ${body?.msg ?? ''}`.trim())
}
