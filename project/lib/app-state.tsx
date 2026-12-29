'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CAMPUS_CENTER, LOCATE_TIMEOUT_MS, SEND_DURATION_MS } from './config'

export type Screen = 'start' | 'report' | 'sending' | 'done' | 'fail'
export type SendResult = 'success' | 'fail'
/** manual은 권한 거부, 시간 초과처럼 지도를 눌러 직접 찍어야 하는 상태다. */
export type LocationMode = 'found' | 'locating' | 'manual'
export type Count = 'one' | 'few' | 'many'
export type Pin = { lat: number; lng: number }

export const COUNT_LABELS: Record<Count, string> = {
  one: '1대',
  few: '2~4대',
  many: '5대 이상',
}

type AppState = {
  screen: Screen
  goTo: (screen: Screen) => void
  send: () => void
  failCount: number

  photoUrl: string | null
  setPhoto: (file: File | null) => void
  pin: Pin | null
  setPin: (pin: Pin) => void
  locate: () => void
  count: Count | null
  setCount: (count: Count) => void

  sendResult: SendResult
  setSendResult: (result: SendResult) => void
  locationMode: LocationMode
  setLocationMode: (mode: LocationMode) => void
  hasForwardData: boolean
  setHasForwardData: (value: boolean) => void
}

const AppStateContext = createContext<AppState | null>(null)

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<Screen>('start')
  const [failCount, setFailCount] = useState(0)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [pin, setPin] = useState<Pin | null>(null)
  const [count, setCount] = useState<Count | null>(null)
  const [sendResult, setSendResult] = useState<SendResult>('success')
  const [locationMode, setLocationModeState] = useState<LocationMode>('locating')
  const [hasForwardData, setHasForwardData] = useState(true)
  /** 위치 찾기는 한 번만 한다. 검토용 패널로 상태를 바꾸면 진행 중인 결과를 버린다. */
  const locateRun = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }

  const goTo = useCallback((next: Screen) => {
    clearTimer()
    setScreen(next)
    window.scrollTo({ top: 0 })
  }, [])

  const send = useCallback(() => {
    clearTimer()
    setScreen('sending')
    window.scrollTo({ top: 0 })
    const result = sendResult
    timer.current = setTimeout(() => {
      timer.current = null
      if (result === 'success') {
        setScreen('done')
      } else {
        setFailCount((n) => n + 1)
        setScreen('fail')
      }
    }, SEND_DURATION_MS)
  }, [sendResult])

  const setPhoto = useCallback((file: File | null) => {
    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return file ? URL.createObjectURL(file) : null
    })
  }, [])

  const locate = useCallback(() => {
    if (locateRun.current > 0) return
    const run = ++locateRun.current
    const isCurrent = () => locateRun.current === run

    if (!navigator.geolocation) {
      setLocationModeState('manual')
      return
    }
    // 브라우저의 timeout은 권한을 묻는 동안 세지 않으므로 따로 잰다.
    const limit = setTimeout(() => {
      if (isCurrent()) setLocationModeState('manual')
    }, LOCATE_TIMEOUT_MS)

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        clearTimeout(limit)
        if (!isCurrent()) return
        setLocationModeState('found')
        // 그사이 직접 찍은 핀은 덮어쓰지 않는다.
        setPin((prev) => prev ?? { lat: coords.latitude, lng: coords.longitude })
      },
      () => {
        clearTimeout(limit)
        if (isCurrent()) setLocationModeState('manual')
      },
      { enableHighAccuracy: true, timeout: LOCATE_TIMEOUT_MS },
    )
  }, [])

  const setLocationMode = useCallback((mode: LocationMode) => {
    locateRun.current++
    setLocationModeState(mode)
    setPin(mode === 'found' ? { ...CAMPUS_CENTER } : null)
  }, [])

  const value = useMemo<AppState>(
    () => ({
      screen,
      goTo,
      send,
      failCount,
      photoUrl,
      setPhoto,
      pin,
      setPin,
      locate,
      count,
      setCount,
      sendResult,
      setSendResult,
      locationMode,
      setLocationMode,
      hasForwardData,
      setHasForwardData,
    }),
    [screen, goTo, send, failCount, photoUrl, setPhoto, pin, locate, count, sendResult, locationMode, setLocationMode, hasForwardData],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider')
  return ctx
}
