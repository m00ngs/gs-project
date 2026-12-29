import type { Count } from './count'
import { uploadPhoto } from './kakao-share'

/** 사진 올리기부터 이만큼 지나면 실패로 본다. (R-16) */
export const SEND_TIMEOUT_MS = 20_000

/** 다시 보낼 때 이미 올라간 사진을 또 올리지 않는다. */
let uploaded: { photo: File; url: string } | null = null

async function run(photo: File, details: { lat: number; lng: number; count: Count }, signal: AbortSignal) {
  const startedAt = performance.now()
  if (uploaded?.photo !== photo) uploaded = { photo, url: await uploadPhoto(photo) }
  // 사진이 시간 초과 뒤에 올라갔다면 메시지를 보내지 않는다.
  signal.throwIfAborted()
  const res = await fetch('/api/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...details,
      imageUrl: uploaded.url,
      // 휴대폰 시계가 틀려도 되도록, 보내기를 누른 뒤 지난 시간만 알린다.
      elapsedMs: Math.round(performance.now() - startedAt),
    }),
    signal,
  })
  if (!res.ok) throw new Error(`Report failed with ${res.status}`)
}

/** 카카오가 성공으로 답했을 때만 끝난다. 실패하거나 시간이 지나면 예외를 던진다. */
export function sendReport(photo: File, details: { lat: number; lng: number; count: Count }): Promise<void> {
  const controller = new AbortController()
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      controller.abort()
      reject(new Error('Report timed out'))
    }, SEND_TIMEOUT_MS)
    run(photo, details, controller.signal)
      .then(resolve, reject)
      .finally(() => clearTimeout(timer))
  })
}
