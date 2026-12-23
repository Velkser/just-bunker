import { IBM_Plex_Mono, Onest, Oswald, Source_Serif_4 } from 'next/font/google'

const oswald = Oswald({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: ['600', '700'], variable: '--font-oswald', display: 'swap' })
const onest = Onest({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: ['400', '600', '800'], variable: '--font-onest', display: 'swap' })
const serif = Source_Serif_4({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['600'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
})
const mono = IBM_Plex_Mono({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: ['500'], variable: '--font-plex', display: 'swap' })

/** The four families as CSS variables, put on `<html>`. */
export const fontVariables = [oswald, onest, serif, mono].map(font => font.variable).join(' ')
