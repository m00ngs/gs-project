'use client'

import { FACES } from '@/lib/ascii'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { CampusMap } from '../CampusMap'
import { BigButton } from '../scene'

const SAMPLE = {
  pin: { lat: 37.282913, lng: 127.04607 },
  count: '2~4대',
  time: '12월 28일 12:10',
}

export function ForwardScreen() {
  const { hasForwardData } = useAppState()

  return (
    <div className="flex flex-1 flex-col gap-6 bg-sidewalk px-4 pt-8 pb-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-4xl text-ink">전달할 제보</h1>
        <p className="flex items-center gap-2 text-ink">
          <span aria-hidden="true" className="ascii font-semibold">
            {FACES.report}
          </span>
          <span className="font-medium">{LINES.forward}</span>
        </p>
      </header>

      {hasForwardData ? (
        <>
          <div id="report-map" className="scroll-mt-4">
            <CampusMap pin={SAMPLE.pin} label="제보 위치가 찍힌 지도" />
          </div>
          <dl className="flex flex-col divide-y-2 divide-sidewalk rounded-2xl border-[3px] border-ink bg-paper">
            <div className="flex min-h-14 items-center justify-between gap-4 px-5">
              <dt className="font-medium">장소</dt>
              <dd>
                <a href="#report-map" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
                  지도에서 보기
                </a>
              </dd>
            </div>
            <div className="flex min-h-14 items-center justify-between gap-4 px-5">
              <dt className="font-medium">대수</dt>
              <dd className="font-bold">{SAMPLE.count}</dd>
            </div>
            <div className="flex min-h-14 items-center justify-between gap-4 px-5">
              <dt className="font-medium">제보 시간</dt>
              <dd className="font-bold">{SAMPLE.time}</dd>
            </div>
          </dl>
          <div className="flex flex-col gap-3">
            <BigButton className="text-2xl">카카오톡으로 보내기</BigButton>
            <p className="text-center leading-relaxed text-ink">사진은 총무팀에 보내지 않아요</p>
          </div>
        </>
      ) : (
        <p role="alert" className="rounded-2xl border-[3px] border-ink bg-paper px-5 py-6 text-lg font-bold text-ink">
          제보 내용을 불러오지 못했어요
        </p>
      )}
    </div>
  )
}
