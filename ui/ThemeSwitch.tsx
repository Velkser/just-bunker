'use client'

import type { IconName } from '@justanarthur/modo-ui/lib/icon-context'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { type Theme, THEMES } from '../theme/Theme.ts'
import { setTheme } from '../theme/setTheme.ts'
import { Icon } from './Icon.tsx'

const ICONS: Record<Theme, IconName> = { auto: 'monitor', light: 'sun', dark: 'moon' }

/** Light, dark, or whatever the phone uses: a segmented control beside the language. */
export function ThemeSwitch({ current }: { current: Theme }) {
  const t = useTranslations('theme')
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  return (
    <div role="radiogroup" aria-label={t('label')} className="flex overflow-hidden rounded-[10px] border-2 border-[var(--btn-edge)]">
      {THEMES.map(theme => (
        <button
          key={theme}
          type="button"
          role="radio"
          disabled={pending}
          aria-checked={theme === current}
          aria-label={t(theme)}
          title={t(theme)}
          onClick={() =>
            startTransition(async () => {
              await setTheme(theme)
              router.refresh()
            })
          }
          className={`grid min-h-9 min-w-10 place-items-center px-2 ${theme === current ? 'bg-ink text-ground' : 'bg-surface text-ink'}`}
        >
          <Icon name={ICONS[theme]} size={16} />
        </button>
      ))}
    </div>
  )
}
