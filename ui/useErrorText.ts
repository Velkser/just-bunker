'use client'

import { useTranslations } from 'next-intl'

/** The API answers with a code; this says it in the player's language. */
export function useErrorText() {
  const t = useTranslations('errors')
  return (code: string) => (t.has(code) ? t(code) : t('unknown'))
}
