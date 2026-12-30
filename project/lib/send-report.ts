import type { Count } from './count'
import { uploadPhoto } from './kakao-share'

/** 사진 올리기부터 이만큼 지나면 실패로 본다. (R-16) */
export const SEND_TIMEOUT_MS = 20_000

/** 다시 보낼 때 이미 올라간 사진을 또 올리지 않는다. */
let uploaded: { photo: File; url: string } | null = null

/** duplicate는 이미 제보된 곳이라 운영자에게 보내지 않았다는 뜻이다. */
export type SentResult = 'sent' | 'duplicate'
type Details = { lat: number; lng: number; count: Count }

const post = (url: string, body: object, signal: AbortSignal) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })

/** 거를 제보의 사진은 카카오에 올리지 않는다. 답을 못 받으면 그대로 보낸다. */
async function alreadyReported(details: Details, signal: AbortSignal): Promise<boolean> {
  try {
    const res = await post('/api/report/check', details, signal)
    return res.ok && (await res.json()).duplicate === true
  } catch {
    signal.throwIfAborted()
    return false
  }
}

async function run(photo: File, details: Details, signal: AbortSignal): Promise<SentResult> {
  const startedAt = performance.now()
  if (await alreadyReported(details, signal)) return 'duplicate'
  if (uploaded?.photo !== photo) uploaded = { photo, url: await uploadPhoto(photo) }
  // 사진이 시간 초과 뒤에 올라갔다면 메시지를 보내지 않는다.
  signal.throwIfAborted()
  // 휴대폰 시계가 틀려도 되도록, 보내기를 누른 뒤 지난 시간만 알린다.
  const elapsedMs = Math.round(performance.now() - startedAt)
  const res = await post('/api/report', { ...details, imageUrl: uploaded.url, elapsedMs }, signal)
  if (!res.ok) throw new Error(`Report failed with ${res.status}`)
  // 사진을 올리는 사이에 다른 사람이 먼저 보냈을 수 있다.
  return (await res.json()).duplicate === true ? 'duplicate' : 'sent'
}

/** 카카오가 성공으로 답했거나 이미 제보된 곳일 때만 끝난다. 실패하거나 시간이 지나면 예외를 던진다. */
export function sendReport(photo: File, details: Details): Promise<SentResult> {
  const controller = new AbortController()
  return new Promise<SentResult>((resolve, reject) => {
    const timer = setTimeout(() => {
      controller.abort()
      reject(new Error('Report timed out'))
    }, SEND_TIMEOUT_MS)
    run(photo, details, controller.signal)
      .then(resolve, reject)
      .finally(() => clearTimeout(timer))
  })
}
