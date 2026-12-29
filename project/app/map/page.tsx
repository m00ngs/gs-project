import type { Metadata } from 'next'
import { CampusMap } from '@/components/CampusMap'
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

  return (
    <div className="flex flex-1 flex-col gap-6 px-4 pt-8 pb-10">
      <h1 className="font-display text-4xl text-ink">제보 위치</h1>
      {isLatLng(lat, lng) ? (
        <>
          <CampusMap pin={{ lat, lng }} label="제보 위치가 찍힌 지도" />
          <a
            href={`https://map.kakao.com/link/map/${encodeURIComponent('제보 위치')},${lat},${lng}`}
            className="flex min-h-14 items-center justify-center rounded-xl border-[3px] border-ink bg-signal px-5 text-lg font-bold"
          >
            카카오맵에서 열기
          </a>
        </>
      ) : (
        <p role="alert" className="rounded-2xl border-[3px] border-ink bg-paper px-5 py-6 text-lg font-bold text-ink">
          제보 내용을 불러오지 못했어요
        </p>
      )}
    </div>
  )
}
