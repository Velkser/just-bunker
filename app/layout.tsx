import '@justanarthur/modo-ui/base.css'
import './globals.css'
import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'
import { PAPER } from '../content/paper.ts'
import { fontVariables } from '../ui/fonts.ts'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta')
  return { title: t('title'), description: t('description') }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ECE5D5' },
    { media: '(prefers-color-scheme: dark)', color: '#16130E' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

/** Card stock as CSS variables: the one place the palette is read. */
const stock = Object.fromEntries(Object.entries(PAPER).map(([deck, colour]) => [`--stock-${deck}`, colour]))

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={await getLocale()} className={fontVariables}>
      <body className="min-h-dvh" style={stock}>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  )
}
