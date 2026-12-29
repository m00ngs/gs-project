import type { Metadata, Viewport } from 'next'
import { Black_Han_Sans, IBM_Plex_Mono, IBM_Plex_Sans_KR } from 'next/font/google'
import { AppShell } from '@/components/AppShell'
import { SiteAnalytics } from '@/components/SiteAnalytics'
import { AppStateProvider } from '@/lib/app-state'
import './globals.css'

const blackHan = Black_Han_Sans({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-black-han',
  display: 'swap',
})
const plexKr = IBM_Plex_Sans_KR({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-plex-kr',
  display: 'swap',
})
const plexMono = IBM_Plex_Mono({
  weight: ['400', '600'],
  subsets: ['latin'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: '아주길막',
  description: '캠퍼스에서 길을 막은 PM을 사진 한 장, 위치, 대수로 제보해요.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#8FD6FF',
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
      className={`bg-ink ${blackHan.variable} ${plexKr.variable} ${plexMono.variable}`}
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
