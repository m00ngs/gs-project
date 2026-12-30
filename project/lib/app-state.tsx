'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CAMPUS_CENTER, FAKE_SEND_MS, LOCATE_TIMEOUT_MS, SHOW_REVIEW_PANEL } from './config'
import type { Count } from './count'
import { markSent } from './send-limit'
import { sendReport } from './send-report'

export type Screen = 'start' | 'report' | 'sending' | 'done' | 'duplicate' | 'fail'
/** real만 카카오로 보낸다. 나머지는 개발 서버의 검토용 패널에서 화면만 볼 때 쓴다. */
export type SendResult = 'real' | 'success' | 'duplicate' | 'fail'
/** manual은 권한 거부, 시간 초과처럼 지도를 눌러 직접 찍어야 하는 상태다. */
export type LocationMode = 'found' | 'locating' | 'manual'
export type Pin = { lat: number; lng: number }

type AppState = {
  screen: Screen
  goTo: (screen: Screen) => void
  /** 입력을 모두 비우고 처음 화면으로 간다. */
  restart: () => void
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
  const [photo, setPhotoFile] = useState<File | null>(null)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [pin, setPin] = useState<Pin | null>(null)
  const [count, setCount] = useState<Count | null>(null)
  const [sendResult, setSendResult] = useState<SendResult>(SHOW_REVIEW_PANEL ? 'success' : 'real')
  const [locationMode, setLocationModeState] = useState<LocationMode>('locating')
  const [hasForwardData, setHasForwardData] = useState(true)
  /** 위치는 제보 한 건에 한 번만 찾는다. */
  const locateStarted = useRef(false)
  /** 번호가 바뀌면 진행 중인 위치 찾기의 결과를 버린다. */
  const locateRun = useRef(0)
  /** 보내는 동안의 번호. 0이면 보내는 중이 아니다. 화면을 옮기면 진행 중인 결과를 버린다. */
  const sendRun = useRef(0)
  const sendCount = useRef(0)

  const goTo = useCallback((next: Screen) => {
    sendRun.current = 0
    setScreen(next)
    window.scrollTo({ top: 0 })
  }, [])

  const send = useCallback(async () => {
    // 연달아 눌러도 한 번만 보낸다. (R-12)
    if (sendRun.current) return
    const run = ++sendCount.current
    sendRun.current = run
    setScreen('sending')
    window.scrollTo({ top: 0 })

    let next: Screen = sendResult === 'success' ? 'done' : sendResult === 'duplicate' ? 'duplicate' : 'fail'
    if (sendResult !== 'real') {
      await new Promise((resolve) => setTimeout(resolve, FAKE_SEND_MS))
    } else if (photo && pin && count) {
      next = await sendReport(photo, { ...pin, count }).then(
        (result): Screen => (result === 'sent' ? 'done' : 'duplicate'),
        (): Screen => 'fail',
      )
      // 겹쳐서 보내지 않은 제보는 대수를 고쳐 바로 다시 보낼 수 있게 한다.
      if (next === 'done') markSent()
    }

    if (sendRun.current !== run) return
    sendRun.current = 0
    if (next === 'fail') setFailCount((n) => n + 1)
    setScreen(next)
  }, [sendResult, photo, pin, count])

  const setPhoto = useCallback((file: File | null) => {
    setPhotoFile(file)
    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return file ? URL.createObjectURL(file) : null
    })
  }, [])

  const locate = useCallback(() => {
    if (locateStarted.current) return
    locateStarted.current = true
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

  const restart = useCallback(() => {
    setPhoto(null)
    setCount(null)
    setPin(null)
    setFailCount(0)
    // 다음 제보는 다른 곳일 수 있으므로 위치를 새로 찾는다.
    locateRun.current++
    locateStarted.current = false
    setLocationModeState('locating')
    goTo('start')
  }, [goTo, setPhoto])

  const setLocationMode = useCallback((mode: LocationMode) => {
    locateRun.current++
    locateStarted.current = true
    setLocationModeState(mode)
    setPin(mode === 'found' ? { ...CAMPUS_CENTER } : null)
  }, [])

  const value = useMemo<AppState>(
    () => ({
      screen,
      goTo,
      restart,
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
    [screen, goTo, restart, send, failCount, photoUrl, setPhoto, pin, locate, count, sendResult, locationMode, setLocationMode, hasForwardData],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider')
  return ctx
}
