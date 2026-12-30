import type { Metadata, Viewport } from 'next'
import { Do_Hyeon, IBM_Plex_Sans_KR, Jua } from 'next/font/google'
import { AppShell } from '@/components/AppShell'
import { SiteAnalytics } from '@/components/SiteAnalytics'
import { AppStateProvider } from '@/lib/app-state'
import { SITE_URL } from '@/lib/config'
import './globals.css'

/** 제목과 큰 버튼 */
const doHyeon = Do_Hyeon({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-do-hyeon',
  display: 'swap',
})
const plexKr = IBM_Plex_Sans_KR({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-plex-kr',
  display: 'swap',
})
/** 시작 화면의 앱 이름 */
const logoFont = Jua({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-logo',
  display: 'swap',
})

const title = '아주길막'
const description = '캠퍼스에서 길을 막은 PM을 사진 한 장, 위치, 대수로 제보해요.'

/** 링크 미리보기의 그림은 app/opengraph-image.png, 아이콘은 app/icon.png와 app/apple-icon.png다. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: { title, description, siteName: title, locale: 'ko_KR', type: 'website', url: '/' },
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#0A86DC',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ko"
      className={`bg-ink ${doHyeon.variable} ${plexKr.variable} ${logoFont.variable}`}
    >
      <body className="antialiased">
        <AppStateProvider>
          <AppShell>{children}</AppShell>
        </AppStateProvider>
        {process.env.NODE_ENV === 'production' && <SiteAnalytics />}
      </body>
    </html>
  )
}
