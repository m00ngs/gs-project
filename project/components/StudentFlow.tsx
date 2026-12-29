'use client'

import { useAppState } from '@/lib/app-state'
import { StartScreen } from './screens/StartScreen'
import { ReportScreen } from './screens/ReportScreen'
import { SendingScreen } from './screens/SendingScreen'
import { DoneScreen } from './screens/DoneScreen'
import { FailScreen } from './screens/FailScreen'

export function StudentFlow() {
  const { screen } = useAppState()
  switch (screen) {
    case 'start':
      return <StartScreen />
    case 'report':
      return <ReportScreen />
    case 'sending':
      return <SendingScreen />
    case 'done':
      return <DoneScreen />
    case 'fail':
      return <FailScreen />
  }
}
