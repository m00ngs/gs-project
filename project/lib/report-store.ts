import 'server-only'
import { type StoredReport, expiresAt } from './duplicates'

/** DB를 정하면 이 모양에 맞춰 붙인다. */
export type ReportStore = {
  /** 아직 끝나지 않은 제보 */
  list: (now: number) => Promise<StoredReport[]>
  /** 같은 id가 있으면 덮어쓴다. */
  save: (report: StoredReport) => Promise<void>
}

// 개발 서버가 코드를 다시 읽어도 남아 있게 한다. 서버를 끄면 사라진다.
const memory = globalThis as typeof globalThis & { devReports?: Map<string, StoredReport> }

const devStore: ReportStore = {
  async list(now) {
    const reports = (memory.devReports ??= new Map())
    for (const [id, report] of reports) if (expiresAt(report.at) <= now) reports.delete(id)
    return [...reports.values()]
  },
  async save(report) {
    ;(memory.devReports ??= new Map()).set(report.id, report)
  },
}

/** 배포본에는 아직 DB가 없어 null이다. null이면 겹치는 제보도 모두 보낸다. */
export function getReportStore(): ReportStore | null {
  return process.env.NODE_ENV === 'production' ? null : devStore
}
