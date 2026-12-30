import { clearedThisWeek } from '@/lib/report-store'

export const dynamic = 'force-dynamic'

/** 시작 화면의 "이번 주에 ○대 치웠어요" */
export async function GET() {
  // 여러 사람이 열어도 DB에는 1분에 한 번만 묻는다.
  return Response.json({ count: await clearedThisWeek() }, { headers: { 'Cache-Control': 'public, s-maxage=60' } })
}
