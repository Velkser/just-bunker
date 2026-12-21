'use client'

import { useLocale } from 'next-intl'
import type { Text } from '../content/Card.ts'
import { DEFAULT_LOCALE, isLocale } from '../i18n/locales.ts'

/** Picks a card text in the page's language. */
export function useText() {
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE
  return (text: Text) => text[locale]
}
