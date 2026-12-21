'use client'

import { useLocale } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { LOCALES } from '../i18n/locales.ts'
import { setLocale } from '../i18n/setLocale.ts'

export function LocaleSwitch() {
  const current = useLocale()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  return (
    <nav className="flex gap-1" aria-label="Language">
      {LOCALES.map(locale => (
        <button
          key={locale}
          type="button"
          disabled={pending}
          aria-pressed={locale === current}
          onClick={() => startTransition(async () => {
            await setLocale(locale)
            router.refresh()
          })}
          className={`stencil text-xs px-2 py-1 rounded ${locale === current ? 'bg-ink text-file' : 'text-muted hover:text-ink'}`}
        >
          {locale}
        </button>
      ))}
    </nav>
  )
}
