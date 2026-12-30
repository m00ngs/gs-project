import type { Metadata } from 'next'
import { CampusMap } from '@/components/CampusMap'
import { Gilmak } from '@/components/Gilmak'
import { Plaza } from '@/components/scene'
import { FACES } from '@/lib/faces'
import { LINES } from '@/lib/lines'
import { isLatLng } from '@/lib/validate'

export const metadata: Metadata = {
  title: '제보 위치 | 아주길막',
  robots: { index: false, follow: false },
}

/** 운영자 메시지의 "지도 보기"가 여는 화면. 위치는 링크 안에만 있고 저장하지 않는다. (R-22) */
export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const query = await searchParams
  const lat = typeof query.lat === 'string' && query.lat ? Number(query.lat) : NaN
  const lng = typeof query.lng === 'string' && query.lng ? Number(query.lng) : NaN

  const ok = isLatLng(lat, lng)

  return (
    <div className="day-page flex flex-1 flex-col">
      <div className="flex flex-col gap-5 px-4 pt-8 pb-6">
        <h1 className="font-display text-4xl text-ink">제보 위치</h1>
        {ok ? (
          <>
            <CampusMap pin={{ lat, lng }} label="제보 위치가 찍힌 지도" />
            <a
              href={`https://map.kakao.com/link/map/${encodeURIComponent('제보 위치')},${lat},${lng}`}
              className="toy-button flex min-h-14 items-center justify-center rounded-[18px] px-5 font-display text-[26px] leading-none"
            >
              카카오맵에서 열기
            </a>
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
