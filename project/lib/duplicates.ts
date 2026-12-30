import type { Count } from './count'

/** 이 거리 안의 제보는 같은 곳으로 본다. (2026-12-30 기획자 확정) */
export const SAME_PLACE_METERS = 10

/** 운영자에게 알린 뒤 이만큼은 같은 곳을 다시 알리지 않는다. 지나도 그대로 있으면 다시 알린다. (2026-12-30 기획자 확정) */
export const REMIND_AFTER_MS = 3 * 60 * 60 * 1000

/** 사진은 저장하지 않는다. at은 그곳을 운영자에게 마지막으로 알린 시간이다. */
export type StoredReport = { id: string; lat: number; lng: number; count: Count; at: number }

/** duplicate만 "이미 제보된 곳이에요"를 보여주고, 나머지는 운영자에게 보낸다. reminder는 시간이 지나도 치워지지 않은 곳이다. */
export type Verdict =
  | { kind: 'new' }
  | { kind: 'increased' | 'reminder' | 'duplicate'; existing: StoredReport }

const COUNT_ORDER: Record<Count, number> = { one: 1, few: 2, many: 3 }

const EARTH_RADIUS_METERS = 6_371_000

type Place = { lat: number; lng: number }

export function distanceMeters(a: Place, b: Place): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** 아직 치우지 않은 제보(open) 가운데 가장 가까운 곳과 비교한다. */
export function judge(report: Place & { count: Count }, open: StoredReport[], now: number): Verdict {
  let existing: StoredReport | null = null
  let nearest = SAME_PLACE_METERS
  for (const item of open) {
    const distance = distanceMeters(report, item)
    if (distance > nearest) continue
    existing = item
    nearest = distance
  }
  if (!existing) return { kind: 'new' }
  if (now - existing.at >= REMIND_AFTER_MS) return { kind: 'reminder', existing }
  return { kind: COUNT_ORDER[report.count] > COUNT_ORDER[existing.count] ? 'increased' : 'duplicate', existing }
}
