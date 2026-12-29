'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { SEND_DURATION_MS } from './config'

export type Screen = 'start' | 'report' | 'sending' | 'done' | 'fail'
export type SendResult = 'success' | 'fail'
export type LocationMode = 'found' | 'locating' | 'denied'
export type Count = 'one' | 'few' | 'many'
export type Pin = { x: number; y: number }

export const COUNT_LABELS: Record<Count, string> = {
  one: '1대',
  few: '2~4대',
  many: '5대 이상',
}

const DEFAULT_PIN: Pin = { x: 54, y: 46 }

type AppState = {
  screen: Screen
  goTo: (screen: Screen) => void
  send: () => void
  failCount: number

  photoUrl: string | null
  setPhoto: (file: File | null) => void
  pin: Pin | null
  setPin: (pin: Pin) => void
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
  const [pin, setPin] = useState<Pin | null>(DEFAULT_PIN)
  const [count, setCount] = useState<Count | null>(null)
  const [sendResult, setSendResult] = useState<SendResult>('success')
  const [locationMode, setLocationModeState] = useState<LocationMode>('found')
  const [hasForwardData, setHasForwardData] = useState(true)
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

  const setLocationMode = useCallback((mode: LocationMode) => {
    setLocationModeState(mode)
    setPin(mode === 'found' ? DEFAULT_PIN : null)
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
      count,
      setCount,
      sendResult,
      setSendResult,
      locationMode,
      setLocationMode,
      hasForwardData,
      setHasForwardData,
    }),
    [screen, goTo, send, failCount, photoUrl, setPhoto, pin, count, sendResult, locationMode, setLocationMode, hasForwardData],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider')
  return ctx
}
