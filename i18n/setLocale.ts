'use server'

import { cookies } from 'next/headers'
import { isLocale, LOCALE_COOKIE } from './locales.ts'

const YEAR = 60 * 60 * 24 * 365

export async function setLocale(locale: string) {
  if (!isLocale(locale)) throw new Error(`unknown locale: ${locale}`)
  ;(await cookies()).set(LOCALE_COOKIE, locale, { maxAge: YEAR, sameSite: 'lax', path: '/' })
}
