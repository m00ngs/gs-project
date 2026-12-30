import type { Metadata } from 'next'
import { CampusMap } from '@/components/CampusMap'
import { ClearReport } from '@/components/ClearReport'
import { Gilmak } from '@/components/Gilmak'
import { Notice } from '@/components/Notice'
import { BIG_LINK, Plaza } from '@/components/scene'
import { FACES } from '@/lib/faces'
import { LINES } from '@/lib/lines'
import { findReport } from '@/lib/report-store'
import { isLatLng, isReportId } from '@/lib/validate'

export const metadata: Metadata = {
  title: '제보 위치 | 아주길막',
  robots: { index: false, follow: false },
}

/** 제보된 대수의 가장 작은 값. 운영자가 고쳐서 누른다. */
const SUGGESTED = { one: 1, few: 2, many: 5 }

/** 운영자 메시지의 "지도 보기"가 여는 화면. 지도의 위치는 링크에서 읽어 DB가 안 돼도 나온다. (R-22) */
export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const query = await searchParams
  const lat = typeof query.lat === 'string' && query.lat ? Number(query.lat) : NaN
  const lng = typeof query.lng === 'string' && query.lng ? Number(query.lng) : NaN

  const ok = isLatLng(lat, lng)
  const id = isReportId(query.id) ? query.id : null
  const report = ok && id ? await findReport(id) : null

  return (
    <div className="day-page flex flex-1 flex-col">
      <div className="flex flex-col gap-5 px-4 pt-8 pb-6">
        <h1 className="font-display text-4xl text-ink">제보 위치</h1>
        {ok ? (
          <>
            <CampusMap pin={{ lat, lng }} label="제보 위치가 찍힌 지도" />
            <a
              href={`https://map.kakao.com/link/map/${encodeURIComponent('제보 위치')},${lat},${lng}`}
              className={
                report
                  ? 'card flex min-h-12 items-center justify-center px-5 text-lg font-bold text-ink active:translate-y-0.5'
                  : BIG_LINK
              }
            >
              카카오맵에서 열기
            </a>
            {report === 'error' ? (
              <Notice>지금은 수거 완료를 누를 수 없어요. 잠시 뒤에 다시 열어 주세요</Notice>
            ) : report && id ? (
              <ClearReport id={id} suggested={SUGGESTED[report.count]} cleared={report.clearedCount} />
            ) : null}
          </>
        ) : (
          <div role="alert" className="card px-5 py-5 text-ink">
            <p className="text-lg font-bold">제보 내용을 불러오지 못했어요</p>
            <p className="mt-1">카카오톡 메시지에서 &quot;지도 보기&quot;를 다시 눌러 주세요</p>
          </div>
        )}
      </div>
      <Plaza>
        <Gilmak face={ok ? FACES.map : FACES.mapBad} line={ok ? LINES.map : undefined} size="md" />
      </Plaza>
    </div>
  )
}
