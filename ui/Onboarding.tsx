'use client'

import { useTranslations } from 'next-intl'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Card } from './Card.tsx'
import { Icon } from './Icon.tsx'
import { sampleCard } from './sampleCards.ts'

const STEPS = 4

/** Four swipeable steps with real cards: one per screen on a phone, all four across on a desktop. */
export function Onboarding({ onSkip, last }: { onSkip: () => void; last: ReactNode }) {
  const t = useTranslations('home')
  const track = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const element = track.current
    if (!element) return
    const watch = () => setActive(Math.round(element.scrollLeft / Math.max(element.clientWidth, 1)))
    element.addEventListener('scroll', watch, { passive: true })
    return () => element.removeEventListener('scroll', watch)
  }, [])

  const stage = (width: string) => ({ '--cw': width, height: 'calc(var(--cw) * 1.4 + 28px)' }) as React.CSSProperties
  const visuals = [
    <div key="1" className="relative flex items-center justify-center" style={stage('min(140px,42cqw)')}>
      {[-1, 0, 1].map(offset => (
        <Card
          key={offset}
          deck={(['profession', 'health', 'hobby'] as const)[offset + 1]!}
          face="back"
          size="hand"
          width="var(--cw)"
          style={{ position: 'absolute', translate: `calc(var(--cw) * ${offset * 0.45}) 0`, rotate: `${offset * 9}deg` } as React.CSSProperties}
        />
      ))}
    </div>,
    <div key="2" className="flex items-center justify-center gap-3" style={stage('min(150px,40cqw)')}>
      <Card {...sampleCard('profession', 1)} size="preview" bare lift open width="var(--cw)" />
      <span className="sticker min-w-0 flex-1 -rotate-3 !rounded-[16px] !px-3 !py-2 !text-[15px] !normal-case !tracking-normal">{t('s2Bubble')}</span>
    </div>,
    <div key="3" className="flex items-center justify-center gap-2" style={stage('min(120px,31cqw)')}>
      <Card {...sampleCard('baggage', 1)} size="preview" bare width="var(--cw)" />
      <Icon name="arrow-right" size={28} />
      <Card {...sampleCard('fact', 1)} size="preview" bare width="var(--cw)" dim />
    </div>,
    <div key="4" className="flex items-center justify-center gap-4" style={stage('min(150px,42cqw)')}>
      <Card {...sampleCard('health', 1)} size="preview" bare lift width="var(--cw)" />
      <div className="grid gap-3">
        {[0, 1, 2].map(index => (
          <span key={index} className="sticker round-sticker !h-11 !w-11 !p-0" data-tone="ok">
            <Icon name="check" size={22} />
          </span>
        ))}
      </div>
    </div>,
  ]

  return (
    <section aria-labelledby="how" className="grid gap-4">
      <div className="flex items-end justify-between gap-4 px-4 lg:px-0">
        <h2 id="how" className="title text-[28px]">{t('howTitle')}</h2>
        <button type="button" className="min-h-11 px-1 text-[15px] font-600 underline underline-offset-4" onClick={onSkip}>
          {t('skip')}
        </button>
      </div>
      <ol ref={track} className="strip steps !p-0">
        {Array.from({ length: STEPS }, (_, index) => (
          <li key={index} className="panel grid w-[calc(100%-32px)] flex-none content-start gap-3 p-4 [container-type:inline-size] first:ml-4 last:mr-4" aria-label={t('stepOf', { n: index + 1 })}>
            <span className="mono text-[14px] text-muted">{String(index + 1).padStart(2, '0')}</span>
            {visuals[index]}
            <h3 className="title text-[28px]">{t(`s${index + 1}Title`)}</h3>
            <p className="m-0 text-[17px]">{t(`s${index + 1}Body`)}</p>
            {index === STEPS - 1 && last}
          </li>
        ))}
      </ol>
      <div className="flex justify-center gap-2 lg:hidden" aria-hidden>
        {Array.from({ length: STEPS }, (_, index) => (
          <span key={index} className={`h-1 w-8 rounded-full ${index === active ? 'bg-accent' : 'bg-edge'}`} />
        ))}
      </div>
    </section>
  )
}
