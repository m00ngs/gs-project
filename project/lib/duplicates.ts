import type { Count } from './count'

/** 이 거리 안의 제보는 같은 곳으로 본다. (2026-12-30 기획자 확정) */
export const SAME_PLACE_METERS = 10

/** 마지막 제보에서 이만큼 지나면 지운다. 평일만 센다. */
export const KEEP_MS = 24 * 60 * 60 * 1000

/** 사진은 저장하지 않는다. at은 그곳의 마지막 제보 시간이다. */
export type StoredReport = { id: string; lat: number; lng: number; count: Count; at: number }

/** new와 increased만 운영자에게 보낸다. duplicate는 "이미 제보된 곳이에요"를 보여준다. */
export type Verdict =
  | { kind: 'new' }
  | { kind: 'increased'; existing: StoredReport }
  | { kind: 'duplicate'; existing: StoredReport }

const COUNT_ORDER: Record<Count, number> = { one: 1, few: 2, many: 3 }

const EARTH_RADIUS_METERS = 6_371_000
const DAY_MS = 24 * 60 * 60 * 1000
/** 한국은 서머타임이 없어 늘 9시간 빠르다. */
const KOREA_OFFSET_MS = 9 * 60 * 60 * 1000

type Place = { lat: number; lng: number }

export function distanceMeters(a: Place, b: Place): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** 토요일과 일요일(한국 시간)을 건너뛰고 KEEP_MS가 지난 때. 공휴일은 평일로 센다. */
export function expiresAt(at: number): number {
  let now = at + KOREA_OFFSET_MS
  let left = KEEP_MS
  while (true) {
    const nextMidnight = (Math.floor(now / DAY_MS) + 1) * DAY_MS
    const day = new Date(now).getUTCDay()
    if (day !== 0 && day !== 6) {
      if (left < nextMidnight - now) return now + left - KOREA_OFFSET_MS
      left -= nextMidnight - now
    }
    now = nextMidnight
  }
}

/** 끝나지 않은 제보 가운데 가장 가까운 곳과 비교한다. */
export function judge(report: Place & { count: Count }, stored: StoredReport[], now: number): Verdict {
  let existing: StoredReport | null = null
  let nearest = SAME_PLACE_METERS
  for (const item of stored) {
    const distance = distanceMeters(report, item)
    if (distance > nearest || expiresAt(item.at) <= now) continue
    existing = item
    nearest = distance
  }
  if (!existing) return { kind: 'new' }
  return { kind: COUNT_ORDER[report.count] > COUNT_ORDER[existing.count] ? 'increased' : 'duplicate', existing }
}
