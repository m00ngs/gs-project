import 'server-only'
import { neon } from '@neondatabase/serverless'
import type { Count } from './count'
import { type StoredReport, type Verdict, judge } from './duplicates'
import { type ReportState, type ReportStore, createDbStore } from './report-db'
import { weekStart } from './week'

/** DB가 이만큼 답하지 않으면 거르지 않고 보낸다. */
const DB_TIMEOUT_MS = 2_500

let store: ReportStore | null | undefined

/** DATABASE_URL이 없으면 null이다. null이면 겹치는 제보도 모두 보내고, 수거 완료는 보이지 않는다. */
function getReportStore(): ReportStore | null {
  if (store !== undefined) return store
  const url = process.env.DATABASE_URL
  if (!url) return (store = null)
  const sql = neon(url)
  return (store = createDbStore((text, params) =>
    sql.query(text, params, { fetchOptions: { cache: 'no-store', signal: AbortSignal.timeout(DB_TIMEOUT_MS) } }),
  ))
}

type Place = { lat: number; lng: number; count: Count }

// 연결 주소가 오류 문구에 섞일 수 있어 종류만 남긴다.
const logError = (what: string, err: unknown) => console.error(what, err instanceof Error ? err.name : 'unknown error')

/** DB가 안 되면 새 제보로 본다. 제보를 잃는 것보다 두 번 받는 것이 낫다. */
export async function findVerdict(place: Place): Promise<Verdict> {
  try {
    const now = Date.now()
    const open = await getReportStore()?.open(now)
    return open ? judge(place, open, now) : { kind: 'new' }
  } catch (err) {
    logError('Report store could not be read:', err)
    return { kind: 'new' }
  }
}

/** 운영자에게 알릴 제보. 같은 곳이면 번호와 처음 위치를 이어 쓰므로, 어느 메시지에서 수거 완료를 눌러도 한 번만 센다. */
export function toStored(verdict: Verdict, { lat, lng, count }: Place): StoredReport {
  const place = verdict.kind === 'new' ? { id: crypto.randomUUID(), lat, lng } : verdict.existing
  return { id: place.id, lat: place.lat, lng: place.lng, count, at: Date.now() }
}

/** 운영자에게 알린 제보만 기억한다. */
export async function remember(report: StoredReport): Promise<void> {
  try {
    await getReportStore()?.save(report)
  } catch (err) {
    logError('Report was sent but not stored:', err)
  }
}

/** 기록이 없거나 DB를 쓰지 않으면 null, 읽지 못하면 'error'다. */
export async function findReport(id: string): Promise<ReportState | null | 'error'> {
  try {
    return (await getReportStore()?.find(id)) ?? null
  } catch (err) {
    logError('Report could not be read:', err)
    return 'error'
  }
}

export async function setCleared(id: string, clearedCount: number | null): Promise<boolean> {
  try {
    return (await getReportStore()?.setCleared(id, clearedCount, Date.now())) ?? false
  } catch (err) {
    logError('Report could not be cleared:', err)
    return false
  }
}

/** 이번 주(월요일부터)에 치운 대수. 알 수 없으면 0이다. */
export async function clearedThisWeek(): Promise<number> {
  try {
    return (await getReportStore()?.clearedSince(weekStart(Date.now()))) ?? 0
  } catch (err) {
    logError('Weekly count could not be read:', err)
    return 0
  }
}
