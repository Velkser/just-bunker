'use client'

import { useTranslations } from 'next-intl'
import type { CSSProperties } from 'react'
import { eventCard, threatCard, traitCard } from '../content/decks.ts'
import type { ThreatOutcome } from '../game/GameState.ts'
import type { GameView, PhaseView } from '../game/viewFor.ts'
import { Card } from './Card.tsx'
import { Icon } from './Icon.tsx'
import { isOut, NameTag } from './tableBits.tsx'
import { clock, useCountdown } from './Timer.tsx'
import { useOutcomes } from './useOutcomes.ts'
import { useText } from './useText.ts'

type Props<K extends PhaseView['kind']> = { game: GameView; phase: Extract<PhaseView, { kind: K }>; clockOffset: number }

/** Who has answered, never what: a tag per player inside, ticked when their choice arrives. */
function Answered({ game, done }: { game: GameView; done: string[] }) {
  return (
    <ul className="flex flex-wrap gap-[16px]">
      {game.players.map((player, index) =>
        isOut(player) ? null : (
          <li key={player.id} className="flex items-center gap-[8px]">
            <NameTag player={player} number={index + 1} />
            {done.includes(player.id) && <Icon name="check" size={36} strokeWidth={3.5} className="text-ok" />}
          </li>
        ),
      )}
    </ul>
  )
}

/** The radio asks the table a question; both prices are on the screen. */
export function ChoiceScene({ game, phase, clockOffset }: Props<'choice'>) {
  const t = useTranslations()
  const text = useText()
  const outcomes = useOutcomes()
  const { left } = useCountdown(phase.deadline, clockOffset)
  const event = eventCard(phase.event)
  if (event.effect.kind !== 'choice') return null
  return (
    <div className="absolute inset-0 flex flex-col justify-between gap-[24px]">
      <div className="flex items-start gap-[48px]">
        <Card deck="event" id={event.id} size="spot" bare className="shrink-0" style={{ '--w': '300px' } as CSSProperties} />
        <div className="grid flex-1 min-w-0 content-start gap-[16px]">
          <p className="font-serif italic text-[32px] leading-[1.35]">{text(event.text)}</p>
          <h2 className="display text-[88px] leading-[1]">{text(event.effect.question)}</h2>
        </div>
        <p className={`mono text-[96px] leading-[1] ${left <= 10 ? 'text-accent' : ''}`} role="timer">
          {clock(left)}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-[32px]">
        {(['yes', 'no'] as const).map(answer => (
          <div key={answer} className="panel grid gap-[8px] p-[24px]">
            <p className="display text-[56px] leading-[1]">{t(`choice.${answer}`)}</p>
            <p className="text-[32px] leading-[1.25]">{event.effect.kind === 'choice' && outcomes(event.effect[answer])}</p>
          </div>
        ))}
      </div>
      <Answered game={game} done={phase.answered} />
    </div>
  )
}

/** One settled threat: what it took and who paid. */
export function ThreatRow({ result, game, big }: { result: ThreatOutcome; game: GameView; big?: boolean }) {
  const t = useTranslations()
  const text = useText()
  return (
    <div className="rise flex items-center gap-[24px]">
      <span className={`tsticker !p-0 shrink-0 ${big ? 'size-[96px]' : 'size-[56px]'}`} data-tone={result.covered ? 'ok' : 'accent'} role="img" aria-label={t(result.covered ? 'scene.covered' : 'scene.uncovered')}>
        <Icon name={result.covered ? 'check' : 'x'} size={big ? 64 : 36} strokeWidth={3.5} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`font-sans font-800 leading-[1.1] ${big ? 'text-[44px]' : 'text-[28px] truncate'}`}>{text(threatCard(result.id).text)}</p>
        {big && result.cards.length > 0 && (
          <p className="text-[24px] text-muted leading-[1.3]">
            {result.cards.map(card => text(traitCard(card.trait, game.players.find(player => player.id === card.seat)!.open[card.trait]!).text)).join(' · ')}
          </p>
        )}
      </div>
      <div className="flex shrink-0 max-w-[620px] flex-wrap items-center justify-end gap-[12px]">
        {result.cards.map(card => {
          const index = game.players.findIndex(player => player.id === card.seat)
          return <NameTag key={card.seat} player={game.players[index]!} number={index + 1} small={!big} />
        })}
        {result.stock > 0 && <span className="tsticker">{t('defence.fromStock', { n: result.stock })}</span>}
        {result.room && <Card deck="room" id={result.room} size="row" bare style={{ '--w': big ? '120px' : '64px', '--r': '12px' } as CSSProperties} />}
      </div>
      <p className={`mono shrink-0 text-right ${big ? 'text-[48px] w-[170px]' : 'text-[28px] w-[120px]'}`}>{t('defence.points', { points: result.points, need: result.need })}</p>
    </div>
  )
}

/** The defence: threats already settled on top, the one on the table below. */
export function DefenceScene({ game, phase, clockOffset }: Props<'defence'>) {
  const t = useTranslations()
  const text = useText()
  const { left } = useCountdown(phase.deadline, clockOffset)
  return (
    <div className="absolute inset-0 flex flex-col justify-between gap-[24px]">
      <div className="grid gap-[12px]">
        {phase.results.map(result => (
          <ThreatRow key={result.id} result={result} game={game} />
        ))}
      </div>
      <div key={phase.threat} className="rise flex items-center gap-[48px]">
        <Card deck="threat" id={phase.threat} size="spot" bare className="shrink-0" style={{ '--w': '300px' } as CSSProperties} />
        <div className="grid min-w-0 flex-1 gap-[16px]">
          <p className="label text-[28px] text-muted">{t('defence.threatN', { n: phase.results.length + 1 })}</p>
          <h2 className="display text-[64px] leading-[1.05]">{text(threatCard(phase.threat).text)}</h2>
          <p className="text-[36px] font-600">{t('defence.need', { need: phase.need })}</p>
          {phase.need > 2 && <p className="text-[32px] text-accent">{t('defence.storm')}</p>}
          <p className="text-[28px] text-muted">
            {t(phase.room ? 'defence.room' : 'defence.noRoom')}
            {phase.stock > 0 && ` · ${t('defence.stock', { n: phase.stock })}`}
          </p>
        </div>
        <p className={`mono shrink-0 text-[120px] leading-[1] ${left <= 10 ? 'text-accent' : ''}`} role="timer">
          {clock(left)}
        </p>
      </div>
      <div className="grid gap-[12px]">
        <p className="text-[28px] text-muted">{t('scene.offering')}</p>
        <Answered game={game} done={phase.offered} />
      </div>
    </div>
  )
}
