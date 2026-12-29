'use client'

import { Analytics } from '@vercel/analytics/next'

/** 지도 링크에 든 제보 위치가 방문 통계에 남지 않게 주소의 ? 뒤를 지운다. */
export function SiteAnalytics() {
  return <Analytics beforeSend={(event) => ({ ...event, url: event.url.split(/[?#]/)[0] })} />
}
