/** 한 번 보낸 뒤 이만큼은 다시 보내지 못한다. (R-26) */
export const RESEND_WAIT_MS = 30_000

const KEY = 'ajugilmak:last-sent'

// 저장소를 못 쓰는 브라우저에서는 막지 않는다. 제보를 못 하게 되는 것보다 낫다.
export function markSent() {
  try {
    localStorage.setItem(KEY, String(Date.now()))
  } catch {}
}

export function sentRecently(): boolean {
  try {
    const elapsed = Date.now() - Number(localStorage.getItem(KEY) ?? NaN)
    // 휴대폰 시계를 과거로 돌리면 음수가 된다. 이때는 막지 않는다.
    return elapsed >= 0 && elapsed < RESEND_WAIT_MS
  } catch {
    return false
  }
}
