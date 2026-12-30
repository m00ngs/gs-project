'use client'

import { useEffect, useRef } from 'react'
import { useAppState } from '@/lib/app-state'
import { StartScreen } from './screens/StartScreen'
import { ReportScreen } from './screens/ReportScreen'
import { SendingScreen } from './screens/SendingScreen'
import { DoneScreen } from './screens/DoneScreen'
import { DuplicateScreen } from './screens/DuplicateScreen'
import { FailScreen } from './screens/FailScreen'

export function StudentFlow() {
  const { screen } = useAppState()
  const shown = useRef(screen)

  // 화면이 바뀌면 화면 낭독기가 새 제목부터 읽게 한다.
  useEffect(() => {
    if (shown.current === screen) return
    shown.current = screen
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [screen])

  switch (screen) {
    case 'start':
      return <StartScreen />
    case 'report':
      return <ReportScreen />
    case 'sending':
      return <SendingScreen />
    case 'done':
      return <DoneScreen />
    case 'duplicate':
      return <DuplicateScreen />
    case 'fail':
      return <FailScreen />
  }
}
