'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useEffect } from 'react'
import { goalCard, threatCard } from '../content/decks.ts'
import type { GameView, View } from '../game/viewFor.ts'
import { BUZZ, buzz } from './haptics.ts'
import { Icon } from './Icon.tsx'
import { playerName } from './phoneKit.ts'
import { Stamp } from './Stamp.tsx'
import { useText } from './useText.ts'

/** The finale on a phone: the three threats, your score, the winner, and the story. */
export function PhoneFinale({ view, game }: { view: View; game: GameView }) {
  const t = useTranslations('finalePhone')
  const text = useText()
  const phase = game.phase
  const result = phase.kind === 'finale' || phase.kind === 'over' ? phase.result : null

  useEffect(() => {
    if (!result) return
    const timers = result.threats.map((_, index) => setTimeout(() => buzz(BUZZ.threat), 1200 * (index + 1)))
    return () => timers.forEach(clearTimeout)
  }, [result])

  if (!result) return null
  const mine = result.scores.find(score => score.seat === view.me)
  const mePlayer = game.players.find(player => player.id === view.me)
  const goal = mePlayer?.goal
  const winners = result.winners.map(id => playerName(game, id)).join(', ')
  const iWon = view.me !== null && result.winners.includes(view.me)
  const scored = view.settings.goals

  return (
    <div className="grid gap-5">
      <h2 className="display m-0 text-[40px]">{result.bunkerSurvives ? t('held') : t('fell')}</h2>

      <section aria-labelledby="threats" className="grid gap-2">
        <h3 id="threats" className="label m-0 text-muted">{t('threats')}</h3>
        <ul className="m-0 grid list-none gap-2 p-0">
          {result.threats.map((threat, index) => (
            <li key={threat.id} className="step panel flex items-center gap-3 p-3" style={{ '--i': index } as React.CSSProperties}>
              <span className="sticker round-sticker !size-9 !p-0" data-tone={threat.covered ? 'ok' : 'accent'} role="img" aria-label={threat.covered ? t('covered') : t('uncovered')}>
                <Icon name={threat.covered ? 'check' : 'x'} size={20} />
              </span>
              <span className="text-[16px] leading-[1.3]">{text(threatCard(threat.id).text)}</span>
            </li>
          ))}
        </ul>
      </section>

      {scored && mine && (
        <section className="panel grid gap-1 p-4" aria-label={t('you')}>
          <span className="label text-muted">{t('you')}</span>
          <div className="flex items-baseline justify-between">
            <span className="display text-[40px]">{t('points', { n: mine.total })}</span>
            <span className="text-[15px] font-600">{mine.survivor ? t('survivor') : t('out')}</span>
          </div>
          {goal && (
            <p className="m-0 text-[14px] text-muted">
              {mine.goalMet ? t('goalMet') : t('goalMissed')}: {text(goalCard(goal).text)}
            </p>
          )}
        </section>
      )}

      <section className="panel grid gap-1 bg-accent p-4 text-accent-ink" style={{ background: 'var(--accent)' }}>
        {scored ? (
          <>
            <span className="label">{iWon ? t('youWon') : t('winners', { count: result.winners.length })}</span>
            <span className="display text-[28px]">{winners}</span>
          </>
        ) : (
          <span className="display text-[28px]">{result.bunkerSurvives ? t('allWon', { names: winners }) : t('nobodyWon')}</span>
        )}
      </section>

      <section aria-labelledby="story" className="grid gap-2">
        <h3 id="story" className="label m-0 text-muted">{t('story')}</h3>
        {phase.kind === 'over' && phase.epilogue ? (
          <article className="rounded-[14px] border-2 border-edge bg-surface p-5 font-serif text-[19px] leading-[1.5]">
            <div className="max-w-[36ch] whitespace-pre-line">{phase.epilogue}</div>
          </article>
        ) : phase.kind === 'over' ? (
          <p className="m-0 text-muted">{t('storyOff')}</p>
        ) : view.settings.epilogue ? (
          <p className="m-0 text-muted">{t('storyAsk')}</p>
        ) : (
          <p className="m-0 text-muted">{t('storyOff')}</p>
        )}
      </section>

      {phase.kind === 'over' && (
        <div className="sticky bottom-0 -mx-4 grid grid-cols-2 gap-3 border-t-2 border-edge bg-ground p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <Link href="/" className="btn" data-tone="primary">
            {t('again')}
          </Link>
          <Link href="/" className="btn">
            {t('leave')}
          </Link>
        </div>
      )}
      {scored && mePlayer && result.winners.length === 0 && <Stamp>{t('fell')}</Stamp>}
    </div>
  )
}
