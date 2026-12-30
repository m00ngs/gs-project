const DAY_MS = 24 * 60 * 60 * 1000
/** 한국은 서머타임이 없어 늘 9시간 빠르다. */
const KOREA_OFFSET_MS = 9 * 60 * 60 * 1000

/** 이번 주 월요일 0시(한국 시간) */
export function weekStart(now: number): number {
  const today = Math.floor((now + KOREA_OFFSET_MS) / DAY_MS)
  // 1970-01-01은 목요일이라 3을 더하면 월요일이 0이 된다.
  return (today - ((today + 3) % 7)) * DAY_MS - KOREA_OFFSET_MS
}
