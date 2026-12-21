'use client'

import { Button, Input } from '@justanarthur/modo-ui'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { BUNKER_SEATS } from '../game/GameState.ts'
import { LocaleSwitch } from './LocaleSwitch.tsx'

/** Open a room, or walk into one by its code. */
export function HomeScreen() {
  const t = useTranslations()
  const locale = useLocale()
  const router = useRouter()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  const create = async () => {
    setBusy(true)
    setError(false)
    const response = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ locale }),
    })
    if (!response.ok) {
      setBusy(false)
      setError(true)
      return
    }
    const { code: created } = (await response.json()) as { code: string }
    router.push(`/r/${created}`)
  }

  return (
    <main className="min-h-dvh grid grid-rows-[auto_1fr_auto]">
      <div className="hazard h-3" />
      <section className="mx-auto w-full max-w-5xl px-5 py-10 grid gap-10 lg:grid-cols-[1.3fr_1fr] items-center">
        <div className="grid gap-5">
          <div className="flex items-center justify-between">
            <p className="stencil text-sm">{t('home.plate', { seats: BUNKER_SEATS })}</p>
            <LocaleSwitch />
          </div>
          <h1 className="text-[clamp(3rem,9vw,6.5rem)] font-900 leading-[0.9]">{t('meta.title')}</h1>
          <p className="text-xl max-w-[34ch]">{t('home.lead')}</p>
          <ul className="grid gap-1 text-muted">
            <li>{t('home.fact1')}</li>
            <li>{t('home.fact2')}</li>
            <li>{t('home.fact3')}</li>
          </ul>
        </div>

        <div className="bg-file rounded-2xl p-5 grid gap-5">
          <div className="grid gap-2">
            <Button disabled={busy} onClick={() => void create()}>
              {t('home.create')}
            </Button>
            <p className="text-sm text-muted">{t('home.createHint')}</p>
            {error && <p role="alert" className="text-stamp">{t('errors.unknown')}</p>}
          </div>
          <form
            className="grid gap-2"
            onSubmit={event => {
              event.preventDefault()
              if (code.trim()) router.push(`/r/${code.trim().toUpperCase()}`)
            }}
          >
            <label className="stencil text-xs text-muted" htmlFor="room-code">
              {t('home.haveCode')}
            </label>
            <div className="flex gap-2">
              <Input
                id="room-code"
                value={code}
                onValueChange={value => setCode(value.toUpperCase())}
                placeholder="ABCD"
                maxLength={4}
                autoCapitalize="characters"
              />
              <Button type="submit" variant="outline" disabled={code.trim().length < 4}>
                {t('home.join')}
              </Button>
            </div>
          </form>
        </div>
      </section>
      <footer className="mx-auto w-full max-w-5xl px-5 pb-6 text-sm text-muted">{t('home.footer')}</footer>
    </main>
  )
}
