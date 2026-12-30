import { isCount } from '@/lib/count'
import { findVerdict } from '@/lib/report-store'
import { isLatLng } from '@/lib/validate'

/** 사진을 카카오에 올리기 전에 이미 제보된 곳인지 묻는다. */
export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return Response.json({ ok: false }, { status: 415 })
  const { lat, lng, count } = (await request.json().catch(() => null)) ?? {}
  if (!isLatLng(lat, lng) || !isCount(count)) return Response.json({ ok: false }, { status: 400 })
  const verdict = await findVerdict({ lat, lng, count })
  return Response.json({ ok: true, duplicate: verdict.kind === 'duplicate' })
}
