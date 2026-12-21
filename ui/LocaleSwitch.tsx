'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { LOCALES } from '../i18n/locales.ts'
import { setLocale } from '../i18n/setLocale.ts'

/** A small segmented control for the language. */
export function LocaleSwitch() {
  const current = useLocale()
  const t = useTranslations('home')
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  return (
    <div role="radiogroup" aria-label={t('langLabel')} className="flex overflow-hidden rounded-[10px] border-2 border-[var(--btn-edge)]">
      {LOCALES.map(locale => (
        <button
          key={locale}
          type="button"
          role="radio"
          disabled={pending}
          aria-checked={locale === current}
          onClick={() =>
            startTransition(async () => {
              await setLocale(locale)
              router.refresh()
            })
          }
          className={`label min-h-9 min-w-10 px-2 ${locale === current ? 'bg-ink text-ground' : 'bg-surface text-ink'}`}
        >
          {locale}
        </button>
      ))}
    </div>
  )
}
