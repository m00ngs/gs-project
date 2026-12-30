import { setCleared } from '@/lib/report-store'
import { isClearedCount, isReportId } from '@/lib/validate'

/** 수거 완료와 되돌리기(count: null). 추측할 수 없는 번호를 아는 사람, 곧 운영자 메시지를 받은 사람만 할 수 있다. */
export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return Response.json({ ok: false }, { status: 415 })
  const { id, count } = (await request.json().catch(() => null)) ?? {}
  if (!isReportId(id) || !(count === null || isClearedCount(count))) return Response.json({ ok: false }, { status: 400 })
  const ok = await setCleared(id, count)
  return Response.json({ ok }, { status: ok ? 200 : 502 })
}
