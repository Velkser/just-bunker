'use server'

import { cookies } from 'next/headers'
import { isTheme, THEME_COOKIE } from './Theme.ts'

const YEAR = 60 * 60 * 24 * 365

export async function setTheme(theme: string) {
  if (!isTheme(theme)) throw new Error(`unknown theme: ${theme}`)
  ;(await cookies()).set(THEME_COOKIE, theme, { maxAge: YEAR, sameSite: 'lax', path: '/' })
}
