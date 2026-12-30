'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import type { Pin } from '@/lib/app-state'
import { CAMPUS_CENTER } from '@/lib/config'
import { type KakaoMap, type KakaoMaps, type KakaoMarker, loadKakaoMaps } from '@/lib/kakao-map'

type CampusMapProps = {
  pin: Pin | null
  onPick?: (pin: Pin) => void
  onFailedChange?: (failed: boolean) => void
  label: string
  className?: string
  children?: React.ReactNode
}

/** 숫자가 작을수록 가깝다. */
const CAMPUS_LEVEL = 4
const PIN_LEVEL = 2
/** 방향키를 한 번 누를 때 핀이 움직이는 거리. 위도 기준 약 5m. */
const KEY_STEP = 0.00005

const PIN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="52" viewBox="0 0 44 52">' +
  '<path d="M22 49C13 38 5 30 5 20a17 17 0 0 1 34 0c0 10-8 18-17 29Z" fill="#ff7a45" stroke="#15171c" stroke-width="3" stroke-linejoin="round"/>' +
  '<circle cx="22" cy="20" r="6" fill="#fff" stroke="#15171c" stroke-width="2"/></svg>'

type View = { maps: KakaoMaps; map: KakaoMap; marker: KakaoMarker }

const zoomButton =
  'card flex size-11 items-center justify-center rounded-xl text-2xl leading-none font-bold text-ink'

export function CampusMap({ pin, onPick, onFailedChange, label, className, children }: CampusMapProps) {
  const container = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<View | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const editable = Boolean(onPick)

  const onPickRef = useRef(onPick)
  /** 지도에서 직접 고른 핀이면 화면을 옮기거나 확대하지 않는다. */
  const pickedHere = useRef<Pin | null>(null)
  useEffect(() => {
    onPickRef.current = onPick
  })

  useEffect(() => onFailedChange?.(failed), [failed, onFailedChange])

  const pick = (next: Pin) => {
    pickedHere.current = next
    onPickRef.current?.(next)
  }
  const pickRef = useRef(pick)

  useEffect(() => {
    let cancelled = false
    const el = container.current
    loadKakaoMaps()
      .then((maps) => {
        if (cancelled || !el) return
        const center = new maps.LatLng(CAMPUS_CENTER.lat, CAMPUS_CENTER.lng)
        const map = new maps.Map(el, { center, level: CAMPUS_LEVEL })
        const image = new maps.MarkerImage(
          `data:image/svg+xml,${encodeURIComponent(PIN_SVG)}`,
          new maps.Size(44, 52),
          { offset: new maps.Point(22, 49), alt: '' },
        )
        const marker = new maps.Marker({ position: center, image, draggable: editable })
        if (editable) {
          maps.event.addListener(map, 'click', (e) => pickRef.current({ lat: e.latLng.getLat(), lng: e.latLng.getLng() }))
          maps.event.addListener(marker, 'dragend', () => {
            const at = marker.getPosition()
            pickRef.current({ lat: at.getLat(), lng: at.getLng() })
          })
        }
        setView({ maps, map, marker })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      el?.replaceChildren()
      setView(null)
    }
  }, [attempt, editable])

  useEffect(() => {
    if (!view) return
    const { maps, map, marker } = view
    if (!pin) {
      marker.setMap(null)
      return
    }
    const at = new maps.LatLng(pin.lat, pin.lng)
    marker.setPosition(at)
    marker.setMap(map)
    if (pickedHere.current !== pin) {
      map.setLevel(PIN_LEVEL)
      map.setCenter(at)
    } else if (!map.getBounds().contain(at)) {
      map.panTo(at)
    }
  }, [view, pin])

  const zoom = (by: number) => view?.map.setLevel(Math.min(14, Math.max(1, view.map.getLevel() + by)))

  const handleKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!view) return
    if (!pin) {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      const center = view.map.getCenter()
      pick({ lat: center.getLat(), lng: center.getLng() })
      return
    }
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [0, -KEY_STEP],
      ArrowRight: [0, KEY_STEP],
      ArrowUp: [KEY_STEP, 0],
      ArrowDown: [-KEY_STEP, 0],
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    pick({ lat: pin.lat + move[0], lng: pin.lng + move[1] })
  }

  const interactive = editable && !failed

  return (
    <div className={cn('card relative aspect-[4/3] w-full overflow-hidden', className)}>
      <div
        ref={container}
        role={interactive ? 'application' : 'img'}
        aria-label={label}
        aria-hidden={failed || undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={interactive ? handleKey : undefined}
        className="kakao-map absolute inset-0 isolate focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-ink"
      />
      {view ? (
        <div className="absolute top-2 left-2 flex flex-col gap-2">
          <button type="button" aria-label="지도 확대" onClick={() => zoom(-1)} className={zoomButton}>
            +
          </button>
          <button type="button" aria-label="지도 축소" onClick={() => zoom(1)} className={zoomButton}>
            −
          </button>
        </div>
      ) : null}
      {!view && !failed ? (
        <p className="absolute inset-x-0 top-0 px-4 pt-5 text-center font-medium text-ink">
          지도를 불러오고 있어요
        </p>
      ) : null}
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <p role="alert" className="text-lg font-bold text-balance text-ink">
            지도를 불러오지 못했어요. 다시 시도해 주세요
          </p>
          <button
            type="button"
            onClick={() => {
              setFailed(false)
              setAttempt((n) => n + 1)
            }}
            className="toy-button min-h-12 rounded-[18px] px-6 font-display text-[22px] leading-none"
          >
            다시 시도
          </button>
        </div>
      ) : (
        children
      )}
    </div>
  )
}
