import type { Count } from './count'
import type { StoredReport } from './duplicates'

/** 이만큼 지난 제보는 지운다. */
export const KEEP_MS = 30 * 24 * 60 * 60 * 1000

/** clearedCount가 null이면 아직 치우지 않은 곳이다. */
export type ReportState = { count: Count; clearedCount: number | null }

export type ReportStore = {
  /** 아직 치우지 않은 제보. 오래된 제보는 이때 지운다. */
  open: (now: number) => Promise<StoredReport[]>
  /** 같은 id가 있으면 대수와 시간을 고친다. */
  save: (report: StoredReport) => Promise<void>
  find: (id: string) => Promise<ReportState | null>
  /** clearedCount가 null이면 수거 완료를 되돌린다. 없는 제보면 false다. */
  setCleared: (id: string, clearedCount: number | null, now: number) => Promise<boolean>
  /** since부터 치운 대수 */
  clearedSince: (since: number) => Promise<number>
}

/** 실제로는 Neon, 시험에서는 PC 안의 DB로 보낸다. */
export type Query = (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>

// 위치, 대수, 시간만 저장한다. 사진과 보낸 사람의 정보는 저장하지 않는다.
const CREATE_TABLE = `create table if not exists reports (
  id uuid primary key,
  lat double precision not null,
  lng double precision not null,
  count text not null,
  at timestamptz not null,
  cleared_at timestamptz,
  cleared_count integer
)`

// 날짜 글자는 읽는 도구마다 다르게 풀 수 있어 1970년부터의 밀리초로 받는다.
const SELECT_OPEN = `select id, lat, lng, count, (extract(epoch from at) * 1000)::float8 as at from reports where cleared_at is null`

const time = (ms: number) => new Date(ms).toISOString()

export function createDbStore(query: Query): ReportStore {
  let ready: Promise<unknown> | null = null
  /** 표는 서버가 처음 쓸 때 만든다. 실패하면 다음에 다시 해 본다. */
  const prepare = () =>
    (ready ??= query(CREATE_TABLE).catch((err) => {
      ready = null
      throw err
    }))
  const run: Query = async (text, params) => {
    await prepare()
    return query(text, params)
  }

  return {
    async open(now) {
      await run('delete from reports where at < $1', [time(now - KEEP_MS)])
      const rows = await run(SELECT_OPEN)
      return rows.map((row) => ({
        id: String(row.id),
        lat: Number(row.lat),
        lng: Number(row.lng),
        count: row.count as Count,
        at: Math.round(Number(row.at)),
      }))
    },
    async save({ id, lat, lng, count, at }) {
      await run(
        `insert into reports (id, lat, lng, count, at) values ($1, $2, $3, $4, $5)
         on conflict (id) do update set count = excluded.count, at = excluded.at`,
        [id, lat, lng, count, time(at)],
      )
    },
    async find(id) {
      const [row] = await run('select count, cleared_count from reports where id = $1', [id])
      if (!row) return null
      return { count: row.count as Count, clearedCount: row.cleared_count === null ? null : Number(row.cleared_count) }
    },
    async setCleared(id, clearedCount, now) {
      const rows = await run('update reports set cleared_at = $2, cleared_count = $3 where id = $1 returning id', [
        id,
        clearedCount === null ? null : time(now),
        clearedCount,
      ])
      return rows.length > 0
    },
    async clearedSince(since) {
      const [row] = await run('select coalesce(sum(cleared_count), 0)::int as total from reports where cleared_at >= $1', [
        time(since),
      ])
      return Number(row.total)
    },
  }
}
