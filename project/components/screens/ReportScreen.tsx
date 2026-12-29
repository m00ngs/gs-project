'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { FACES } from '@/lib/ascii'
import { LINES } from '@/lib/lines'
import { useAppState } from '@/lib/app-state'
import { COUNT_LABELS, type Count } from '@/lib/count'
import { sentRecently } from '@/lib/send-limit'
import { Gilmak } from '../Gilmak'
import { BackButton } from '../BackButton'
import { CameraCapture } from '../CameraCapture'
import { CampusMap } from '../CampusMap'
import { OpenInBrowser } from '../OpenInBrowser'
import { BigButton, Curb, Skyline } from '../scene'

type Field = 'photo' | 'pin' | 'count'

const COUNT_OPTIONS: { value: Count; line: string }[] = [
  { value: 'one', line: LINES.count.one },
  { value: 'few', line: LINES.count.few },
  { value: 'many', line: LINES.count.many },
]

function Notice({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="rounded-lg border-2 border-ink bg-signal px-3 py-2 font-bold text-ink">
      {children}
    </p>
  )
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-2xl text-ink">
      {children}
    </h2>
  )
}

export function ReportScreen() {
  const { photoUrl, setPhoto, pin, setPin, locate, count, setCount, locationMode, send, goTo } = useAppState()
  const [error, setError] = useState<Field | null>(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [tooSoon, setTooSoon] = useState(false)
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
    <div className="flex flex-1 flex-col">
      <h1 tabIndex={-1} className="sr-only">
        제보하기
      </h1>
      <div className="bg-sky">
        <BackButton onClick={() => goTo('start')} className="mt-3 ml-3" />
        <Skyline className="h-12" />
      </div>
      <Curb />

      <div className="flex flex-col gap-8 px-4 pt-6 pb-8">
        <section ref={sections.photo} aria-labelledby="photo-title" className="flex scroll-mt-4 flex-col gap-3">
          <SectionTitle id="photo-title">길막 인증샷</SectionTitle>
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
              <div className="overflow-hidden rounded-2xl border-[3px] border-ink bg-paper">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img src={photoUrl} alt="찍은 사진 미리보기" className="aspect-[4/3] w-full object-cover" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <Gilmak face={FACES.report} line={photoLine} size="sm" />
                <button
                  type="button"
                  onClick={openCamera}
                  className="min-h-14 shrink-0 rounded-xl border-[3px] border-ink bg-paper px-5 text-lg font-bold"
                >
                  다시 찍기
                </button>
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'flex flex-col items-center gap-4 rounded-2xl border-[3px] border-dashed border-ink bg-paper px-4 pt-5 pb-4',
                shownError === 'photo' && 'border-solid',
              )}
            >
              <Gilmak face={FACES.report} line={photoLine} size="sm" />
              <BigButton onClick={openCamera} aria-describedby="photo-hint" className="min-h-16 text-2xl">
                사진 찍기
              </BigButton>
            </div>
          )}
          <p id="photo-hint" className="leading-relaxed text-ink">
            PM이 보이게, 사람은 나오지 않게 찍어 주세요
          </p>
          {shownError === 'photo' ? <Notice id="photo-error">사진이 한 장 필요해요</Notice> : null}
        </section>

        <section ref={sections.pin} aria-labelledby="map-title" className="flex scroll-mt-4 flex-col gap-3">
          <SectionTitle id="map-title">길막 위치</SectionTitle>
          <CampusMap
            pin={pin}
            onPick={setPin}
            label={pin ? '지도에서 핀 옮기기' : '지도에서 PM이 있는 곳 고르기'}
          >
            {searching ? (
              <div className="pointer-events-none absolute right-2 bottom-2">
                <Gilmak face={FACES.report} line={pin ? undefined : LINES.locating} size="sm" />
              </div>
            ) : null}
          </CampusMap>
          {shownError === 'pin' ? (
            <Notice id="pin-error">지도에서 PM이 있는 곳을 눌러 주세요</Notice>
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
              <SectionTitle id="count-title">몇 대 있어요?</SectionTitle>
            </legend>
            {COUNT_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-2xl border-[3px] border-ink bg-paper px-5 py-3 has-checked:bg-signal has-focus-visible:outline-[3px] has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
              >
                <input
                  type="radio"
                  name="count"
                  value={opt.value}
                  checked={count === opt.value}
                  onChange={() => setCount(opt.value)}
                  className="sr-only"
                />
                <span className="font-display text-2xl">{COUNT_LABELS[opt.value]}</span>
                <span className="text-right font-medium">{opt.line}</span>
              </label>
            ))}
          </fieldset>
          {shownError === 'count' ? <Notice id="count-error">몇 대인지 골라 주세요</Notice> : null}
        </section>
      </div>

      <Curb />
      <div className="mt-auto flex flex-col gap-4 bg-road px-4 pt-5 pb-8">
        <p className="leading-relaxed text-sidewalk">
          사진은 운영자에게만 보내고, 카카오 서버에 최대 100일 남을 수 있어요
        </p>
        {tooSoon ? <Notice id="too-soon">방금 보냈어요. 잠시 뒤에 다시 보내 주세요</Notice> : null}
        <BigButton onClick={handleSubmit}>보내기</BigButton>
      </div>
    </div>
  )
}
