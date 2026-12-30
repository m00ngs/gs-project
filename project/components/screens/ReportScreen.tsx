'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { Camera } from 'lucide-react'
import { FACES } from '@/lib/faces'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { COUNT_LABELS, type Count } from '@/lib/count'
import { sentRecently } from '@/lib/send-limit'
import { Gilmak } from '../Gilmak'
import { Moped } from '../Moped'
import { BackButton } from '../BackButton'
import { CameraCapture } from '../CameraCapture'
import { CheckMark } from '../CheckMark'
import { CampusMap } from '../CampusMap'
import { Notice } from '../Notice'
import { OpenInBrowser } from '../OpenInBrowser'
import { BigButton } from '../scene'

type Field = 'photo' | 'pin' | 'count'

const COUNTS: Count[] = ['one', 'few', 'many']

function SectionTitle({ id, done, children }: { id: string; done: boolean; children: React.ReactNode }) {
  return (
    <h2 id={id} className="flex items-center gap-2 font-display text-[26px] leading-tight text-ink">
      {children}
      {done ? <CheckMark ok /> : null}
    </h2>
  )
}

export function ReportScreen() {
  const { photoUrl, setPhoto, pin, setPin, locate, count, setCount, locationMode, send, goTo } = useAppState()
  const [error, setError] = useState<Field | null>(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [tooSoon, setTooSoon] = useState(false)
  const [mapFailed, setMapFailed] = useState(false)
  useEffect(() => locate(), [locate])

  const sections = {
    photo: useRef<HTMLElement>(null),
    pin: useRef<HTMLElement>(null),
    count: useRef<HTMLElement>(null),
  }

  const shownError: Field | null =
    error === 'photo' && !photoUrl ? 'photo' : error === 'pin' && !pin ? 'pin' : error === 'count' && !count ? 'count' : null

  const openCamera = () => setCameraOpen(true)

  const handleSubmit = () => {
    const missing: Field | null = !photoUrl ? 'photo' : !pin ? 'pin' : !count ? 'count' : null
    if (!missing) {
      setError(null)
      const blocked = sentRecently()
      setTooSoon(blocked)
      if (!blocked) send()
      return
    }
    setError(missing)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    sections[missing].current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  const photoLine = photoUrl ? LINES.photoTaken : shownError === 'photo' ? LINES.photoMissing : LINES.photoEmpty
  const searching = locationMode !== 'found'

  return (
    <div className="day-page flex flex-1 flex-col">
      <h1 tabIndex={-1} className="sr-only">
        제보하기
      </h1>
      <BackButton onClick={() => goTo('start')} className="mt-4 ml-4 self-start" />

      <div className="flex flex-col gap-7 px-4 pt-5 pb-6">
        <section ref={sections.photo} aria-labelledby="photo-title" className="flex scroll-mt-4 flex-col gap-3">
          <SectionTitle id="photo-title" done={Boolean(photoUrl)}>길막 인증샷</SectionTitle>
          {cameraOpen ? (
            <CameraCapture
              onCapture={(photo) => {
                setPhoto(photo)
                setCameraOpen(false)
              }}
              onClose={() => setCameraOpen(false)}
            />
          ) : null}

          {photoUrl ? (
            <div className="flex flex-col gap-3">
              {/* 잘린 곳에 사람이 있어도 알 수 있도록 보낼 사진 전체를 보여준다. */}
              <div className="card overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img src={photoUrl} alt="찍은 사진 미리보기" className="aspect-[4/3] w-full bg-ink object-contain" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <Gilmak face={FACES.report} line={photoLine} size="sm" />
                <button
                  type="button"
                  onClick={openCamera}
                  className="card min-h-12 shrink-0 px-5 text-lg font-bold active:translate-y-0.5"
                >
                  다시 찍기
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={openCamera}
              aria-label="사진 찍기"
              aria-describedby="photo-hint"
              className={cn(
                'viewfinder card flex flex-col items-center px-4 pt-5 pb-5 active:translate-y-0.5',
                shownError === 'photo' && 'ring-4 ring-deck',
              )}
            >
              <Gilmak face={FACES.report} line={photoLine} size="sm" />
              <span className="mt-1 flex items-center gap-2 text-xl font-bold">
                <Camera aria-hidden="true" className="size-6" strokeWidth={2.5} />
                사진 찍기
              </span>
            </button>
          )}
          <p id="photo-hint" className="leading-relaxed text-ink">
            PM이 보이게, 사람은 나오지 않게 찍어 주세요
          </p>
          {shownError === 'photo' ? <Notice id="photo-error">사진이 한 장 필요해요</Notice> : null}
        </section>

        <section ref={sections.pin} aria-labelledby="map-title" className="flex scroll-mt-4 flex-col gap-3">
          <SectionTitle id="map-title" done={Boolean(pin)}>길막 위치</SectionTitle>
          <CampusMap
            pin={pin}
            onPick={setPin}
            onFailedChange={setMapFailed}
            label={pin ? '지도에서 핀 옮기기' : '지도에서 PM이 있는 곳 고르기'}
          >
            {searching ? (
              <div className="pointer-events-none absolute right-2 bottom-2">
                <Gilmak face={FACES.report} line={pin ? undefined : LINES.locating} size="sm" />
              </div>
            ) : null}
          </CampusMap>
          {shownError === 'pin' ? (
            <Notice id="pin-error">
              {mapFailed ? '지도를 다시 불러온 뒤 위치를 골라 주세요' : '지도에서 PM이 있는 곳을 눌러 주세요'}
            </Notice>
          ) : mapFailed ? (
            // 지도가 없으면 "지도에서 눌러 주세요"를 따를 수 없다. 핀을 이미 찾았으면 그대로 보낼 수 있다고 알린다.
            <p role="status" className="leading-relaxed font-medium text-ink">
              {pin ? '찾은 위치로 보낼 수 있어요' : ''}
            </p>
          ) : (
            <p role="status" className="leading-relaxed font-medium text-ink">
              {pin
                ? '핀이 틀리면 옮겨 주세요'
                : locationMode === 'locating'
                  ? '위치를 찾고 있어요'
                  : '지도에서 PM이 있는 곳을 눌러 주세요'}
            </p>
          )}
          {locationMode === 'manual' && !pin ? <OpenInBrowser /> : null}
        </section>

        <section ref={sections.count} aria-labelledby="count-title" className="flex scroll-mt-4 flex-col gap-3">
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3">
              <SectionTitle id="count-title" done={Boolean(count)}>몇 대 있어요?</SectionTitle>
            </legend>
            <div className="card grid grid-cols-3 overflow-hidden">
              {COUNTS.map((value) => (
                <label
                  key={value}
                  className="flex min-h-13 cursor-pointer items-center justify-center text-lg font-bold whitespace-nowrap has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-[3px] has-focus-visible:-outline-offset-3 has-focus-visible:outline-[#2467d6]"
                >
                  <input
                    type="radio"
                    name="count"
                    value={value}
                    checked={count === value}
                    onChange={() => setCount(value)}
                    className="sr-only"
                  />
                  {COUNT_LABELS[value]}
                </label>
              ))}
            </div>
          </fieldset>
          <div aria-live="polite" className="overflow-x-clip">
            {count ? (
              <div key={count} className="flex items-center justify-end gap-3">
                {LINES.count[count] ? <span className="bubble bubble-side pop-in">{LINES.count[count]}</span> : null}
                <Moped face={FACES.count[count]} className="roll-in w-26" />
              </div>
            ) : null}
          </div>
          {shownError === 'count' ? <Notice id="count-error">몇 대인지 골라 주세요</Notice> : null}
        </section>
      </div>

      <div className="mt-auto flex flex-col gap-4 px-4 pb-8">
        <p className="text-[15px] leading-relaxed text-ink">
          사진은 운영자에게만 보내고, 카카오 서버에 최대 100일 남을 수 있어요
        </p>
        {tooSoon ? <Notice id="too-soon">방금 보냈어요. 잠시 뒤에 다시 보내 주세요</Notice> : null}
        <BigButton onClick={handleSubmit}>보내기</BigButton>
      </div>
    </div>
  )
}
