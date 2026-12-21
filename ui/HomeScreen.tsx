'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { defaultSettings } from '../game/RoomSettings.ts'
import { Block } from './Block.tsx'
import { Card } from './Card.tsx'
import { CodeField } from './CodeField.tsx'
import { type Theme, themeClass } from '../theme/Theme.ts'
import { LocaleSwitch } from './LocaleSwitch.tsx'
import { ThemeSwitch } from './ThemeSwitch.tsx'
import { Pane } from './Pane.tsx'
import { Onboarding } from './Onboarding.tsx'
import { sampleCard } from './sampleCards.ts'
import { useErrorText } from './useErrorText.ts'

const FAN = ['profession', 'health', 'biology', 'hobby', 'baggage'] as const

/** Open a room, or walk into one by its code. */
export function HomeScreen({ theme }: { theme: Theme }) {
  const t = useTranslations('home')
  const meta = useTranslations('meta')
  const errorText = useErrorText()
  const locale = useLocale()
  const router = useRouter()
  const [code, setCode] = useState('')
  const [created, setCreated] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const howRef = useRef<HTMLDivElement>(null)

  const create = async () => {
    setBusy(true)
    setError(null)
    const response = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ locale }),
    })
    setBusy(false)
    if (!response.ok) return setError('unknown')
    setCreated(((await response.json()) as { code: string }).code)
  }

  const words = meta('title').split(' ')
  const createButton = (
    <Block tone="primary" full disabled={busy} onClick={() => void create()}>
      {busy ? t('creating') : t('create')}
    </Block>
  )

  return (
    <main className={`${themeClass(theme)} min-h-dvh bg-ground text-ink`}>
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-12 px-4 pb-16 pt-4 lg:gap-24">
        <header className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-12 lg:pt-8">
          <div className="grid gap-6 lg:order-1">
            <div className="flex flex-wrap-reverse items-center justify-between gap-x-4 gap-y-3">
              <span className="label text-muted">{t('kicker')}</span>
              <div className="flex gap-2">
                <ThemeSwitch current={theme} />
                <LocaleSwitch />
              </div>
            </div>
            <h1 className="display m-0 text-[40px] lg:text-[clamp(72px,8.4vw,120px)]">
              {words.map(word => (
                <span key={word} className="block">
                  {word}
                </span>
              ))}
            </h1>
            <p className="m-0 max-w-[34ch] text-[17px] lg:text-[20px]">{t('lead')}</p>
            <div className="grid gap-4 lg:max-w-[28rem]">
              {createButton}
              {error && (
                <p role="alert" className="m-0 font-600 text-accent">
                  {errorText(error)}
                </p>
              )}
              <form
                className="grid gap-2"
                onSubmit={event => {
                  event.preventDefault()
                  if (code.length === 4) router.push(`/r/${code}`)
                }}
              >
                <span className="label text-muted">{t('haveCode')}</span>
                <div className="flex items-start gap-3">
                  <CodeField value={code} onChange={setCode} onEnter={() => code.length === 4 && router.push(`/r/${code}`)} />
                  <Block type="submit" disabled={code.length < 4}>
                    {t('join')}
                  </Block>
                </div>
              </form>
            </div>
          </div>

          <div className="relative flex items-center justify-center pb-4 pt-8 [container-type:inline-size] lg:order-2">
            <div className="flex [--fan-w:min(170px,27cqw)]">
              {FAN.map((trait, index) => (
                <div
                  key={trait}
                  className="deal"
                  style={{ '--i': index, marginLeft: index === 0 ? 0 : 'calc(var(--fan-w) * -0.45)', rotate: `${(index - 2) * 6}deg`, translate: `0 ${Math.abs(index - 2) * 6}px` } as React.CSSProperties}
                >
                  <Card {...sampleCard(trait, 2)} size="hand" bare lift width={'var(--fan-w)'} />
                </div>
              ))}
            </div>
            <span className="sticker absolute right-0 top-0 rotate-6 !px-3 !py-3 !text-[14px] lg:!text-[18px]" data-tone="accent">
              {t('burst', { seats: defaultSettings(5).seats })}
            </span>
          </div>
        </header>

        <div ref={howRef}>
          <Onboarding
            onSkip={() => document.getElementById('create-last')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            last={<div id="create-last">{createButton}</div>}
          />
        </div>

        <footer className="text-[14px] text-muted">{t('footer')}</footer>
      </div>

      <Pane open={created !== null} onClose={() => setCreated(null)} title={t('chooserTitle')}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="title m-0 text-[28px]">{t('chooserTitle')}</h2>
          <span className="ticket mono px-3 py-2 text-[28px] tracking-[0.2em]">{created}</span>
        </div>
        <p className="m-0 text-[17px]">{t('chooserLead')}</p>
        <Block tone="primary" full className="!h-auto !flex-col !items-start !py-3" onClick={() => router.push(`/r/${created}/table`)}>
          <span className="text-[22px]">{t('tableOption')}</span>
          <span className="text-[15px] font-400">{t('tableHint')}</span>
        </Block>
        <Block full className="!h-auto !flex-col !items-start !py-3" onClick={() => router.push(`/r/${created}`)}>
          <span className="text-[22px]">{t('phoneOption')}</span>
          <span className="text-[15px] font-400">{t('phoneHint')}</span>
        </Block>
      </Pane>
    </main>
  )
}
