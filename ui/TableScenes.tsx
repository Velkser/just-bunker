'use client'

import { useTranslations } from 'next-intl'
import { type CSSProperties, useLayoutEffect, useRef } from 'react'
import { TRAITS, type Trait } from '../content/Card.ts'
import { MIN_PLAYERS } from '../game/GameState.ts'
import type { GameView, PhaseView, PlayerView, View } from '../game/viewFor.ts'
import { Card, cardContent } from './Card.tsx'
import { Icon } from './Icon.tsx'
import { QrJoin } from './QrJoin.tsx'
import { Stamp } from './Stamp.tsx'
import { stageScale } from './TableStage.tsx'
import { CardRow, isOut, NameTag, openTraits } from './tableBits.tsx'
import { clock, useCountdown } from './Timer.tsx'
import { useText } from './useText.ts'

type Clock = { clockOffset: number }

/** Waiting for players: the big QR, the code, who is seated, the rules the host chose. */
export function LobbyScene({ code, view }: { code: string; view: View }) {
  const t = useTranslations()
  const { settings } = view
  const free = Math.max(0, MIN_PLAYERS - view.seats.length)
  const chips = [
    t('scene.seats', { seats: settings.seats }),
    t(settings.exile === 'single' ? 'scene.exileSingle' : 'scene.exileTwo'),
    t('scene.speech', { seconds: settings.speechSeconds }),
    t('scene.discuss', { seconds: settings.discussSeconds }),
    ...(settings.actionCards ? [t('scene.actionsOn')] : []),
    ...(settings.events ? [t('scene.eventsOn')] : []),
    ...(settings.goals ? [t('scene.goalsOn')] : []),
    ...(settings.will ? [t('scene.willOn')] : []),
    ...(settings.outside ? [t('scene.outsideOn')] : []),
    ...(settings.saboteur ? [t('scene.saboteurOn')] : []),
    ...(settings.epilogue ? [t('scene.epilogueOn')] : []),
  ]
  return (
    <div className="absolute inset-0 p-[64px] grid grid-cols-[auto_1fr] gap-[96px] items-center">
      <div className="grid gap-[24px] justify-items-center">
        <QrJoin code={code} size={360} caption={false} />
        <p className="text-[32px] text-center max-w-[420px] leading-[1.3]">{t('scene.scan')}</p>
      </div>
      <div className="grid gap-[32px] content-center min-w-0">
        <p className="display text-[48px] text-muted">{t('meta.title')}</p>
        <p className="mono text-[160px] leading-[1] tracking-[0.12em]">{code}</p>
        <ol className="grid grid-cols-2 gap-[16px]">
          {view.seats.map((seat, index) => (
            <li key={seat.id} className="step" style={{ '--i': index / 3 } as CSSProperties}>
              <div className="tag" style={{ ['--tag-h' as string]: '72px', fontSize: 40, width: '100%' }}>
                <span className="mono text-[24px] opacity-70">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate font-800">{seat.name}</span>
                {seat.id === view.hostId && <span className="tsticker shrink-0">{t('scene.host')}</span>}
              </div>
            </li>
          ))}
          {Array.from({ length: free }, (_, index) => (
            <li key={`free-${index}`}>
              <div className="tag" data-empty style={{ ['--tag-h' as string]: '72px', fontSize: 32, width: '100%' }}>
                <span className="mono text-[24px]">{view.seats.length + index + 1}</span>
                <span className="text-muted">{t('scene.free')}</span>
              </div>
            </li>
          ))}
        </ol>
        <p className="text-[32px] text-muted">{free > 0 ? t('scene.need', { min: MIN_PLAYERS }) : t('lobby.waitHost')}</p>
        <ul className="flex flex-wrap gap-[12px]">
          {chips.map(chip => (
            <li key={chip} className="tsticker">
              {chip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** The speaker: their name, the card just opened flying from their row into the spotlight, the timer. */
export function RevealScene({
  game,
  phase,
  recent,
  clockOffset,
}: Clock & { game: GameView; phase: Extract<PhaseView, { kind: 'reveal' }>; recent: { seat: string; trait: Trait } | null }) {
  const t = useTranslations()
  const text = useText()
  const speaker = game.players.find(player => player.id === phase.speaker)!
  const opened = openTraits(speaker)
  const shown = recent && recent.seat === speaker.id && speaker.open[recent.trait] ? recent.trait : (phase.hasRevealed ? opened.at(-1) : undefined)
  const id = shown ? speaker.open[shown] : undefined
  const closed = TRAITS.filter(trait => !speaker.open[trait])
  const waitingDeck = closed[0] ?? 'fact'
  const { left } = useCountdown(phase.deadline, clockOffset)
  const content = shown && id ? cardContent({ deck: shown, id }) : null

  return (
    <div className="absolute inset-0 flex flex-col gap-[24px]">
      <div className="flex-1 min-h-0 flex gap-[64px] items-start">
        <SpotCard trait={shown} id={id} fallback={waitingDeck} />
        <div className="flex-1 min-w-0 grid gap-[16px] content-start">
          <p className="display text-[72px] leading-[1]">{speaker.name}</p>
          {content ? (
            <>
              <p className="font-serif font-600 text-[36px] leading-[1.2]">{text(content.title)}</p>
              {content.text && <p className="font-serif italic text-[28px] leading-[1.35]">{text(content.text)}</p>}
            </>
          ) : (
            <p className="text-[32px] text-muted">{t('scene.choosing')}</p>
          )}
        </div>
        <div className="shrink-0 grid justify-items-end gap-[8px]">
          <p className="label text-[32px] text-muted">{t(phase.hasRevealed ? 'now.stageSpeak' : 'now.stageChoose')}</p>
          <p className={`mono text-[160px] leading-[1] ${left <= 10 ? 'text-accent' : ''}`} role="timer">
            {clock(left)}
          </p>
        </div>
      </div>
      <CardRow player={speaker} w={168} fresh={shown} />
    </div>
  )
}

/** The spotlight card: when a new card arrives it flies in from the row and turns face up. */
function SpotCard({ trait, id, fallback }: { trait?: Trait; id?: string; fallback: Trait }) {
  const ref = useRef<HTMLDivElement>(null)
  const key = `${trait}-${id}`
  useLayoutEffect(() => {
    const el = ref.current
    const source = trait ? document.querySelector<HTMLElement>(`[data-row-card="${trait}"]`) : null
    if (!el || !source) return
    const k = stageScale(el)
    const from = source.getBoundingClientRect()
    const to = el.getBoundingClientRect()
    el.style.setProperty('--fx', `${(from.left + from.width / 2 - to.left - to.width / 2) / k}px`)
    el.style.setProperty('--fy', `${(from.top + from.height / 2 - to.top - to.height / 2) / k}px`)
    el.style.setProperty('--fs', String(from.width / to.width))
    el.classList.remove('fly')
    void el.offsetWidth
    el.classList.add('fly')
  }, [key, trait])

  const style = { '--w': '360px' } as CSSProperties
  return (
    <div ref={ref} className="spot shrink-0" style={{ width: 360, height: 504 }}>
      {trait && id ? (
        <div key={key} className="spot-3d turn" style={{ width: 360, height: 504 }}>
          <div className="spot-face">
            <Card deck={trait} id={id} size="spot" fresh lift style={style} />
          </div>
          <div className="spot-face back">
            <Card deck={trait} size="spot" face="back" style={style} />
          </div>
        </div>
      ) : (
        <Card deck={fallback} size="spot" face="back" dim style={style} />
      )}
    </div>
  )
}

/** Free talk: every player's open cards at a size that fits the table. */
export function DiscussScene({ game, phase, clockOffset }: Clock & { game: GameView; phase: Extract<PhaseView, { kind: 'discuss' }> }) {
  const t = useTranslations()
  const { left } = useCountdown(phase.deadline, clockOffset)
  const text = useText()
  const n = game.players.length
  // Text first, so every open card reads from across the room at any table size: a small picture, its category, its whole line.
  const cols = n <= 4 ? 2 : n <= 6 ? 3 : 4
  const size = n <= 4 ? 26 : n <= 6 ? 22 : 17
  const big = n <= 6
  return (
    <div className="absolute inset-0 flex flex-col gap-[16px]">
      <div className="flex justify-between items-end">
        <h2 className={`display ${big ? 'text-[96px]' : 'text-[64px]'}`}>{t('scene.discussTitle')}</h2>
        <p className={`mono ${big ? 'text-[96px]' : 'text-[64px]'} leading-[1] ${left <= 10 ? 'text-accent' : ''}`} role="timer">
          {clock(left)}
        </p>
      </div>
      <div className={`grid min-h-0 flex-1 gap-x-[32px] ${big ? 'gap-y-[24px]' : 'gap-y-[12px]'} content-start`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {game.players.map((player, index) => {
          const open = openTraits(player)
          return (
            <section key={player.id} className="grid gap-[10px] min-w-0 content-start" style={{ opacity: isOut(player) ? 0.6 : 1 }}>
              <div className="flex items-center gap-[16px] min-w-0">
                <NameTag player={player} number={index + 1} immune={game.immune.includes(player.id) || game.shielded.includes(player.id)} stamp />
                <span className="text-[22px] text-muted shrink-0">{t('scene.closedCount', { count: 6 - open.length })}</span>
              </div>
              <ul className={`m-0 grid list-none p-0 ${big ? 'gap-[8px]' : 'gap-[4px]'}`}>
                {open.map(trait => {
                  const id = player.open[trait]!
                  return (
                    <li key={trait} className="flex items-start gap-[12px] min-w-0">
                      <Card deck={trait} id={id} size="mini" width={`${Math.round(size * 2.2)}px`} />
                      <div className="min-w-0">
                        <p className="label m-0 text-muted" style={{ fontSize: Math.round(size * 0.6) }}>
                          {t(`deck.${trait}`)}
                        </p>
                        <p className="m-0 font-600" style={{ fontSize: size, lineHeight: 1.2 }}>
                          {text(cardContent({ deck: trait, id }).title)}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

/** A secret vote in progress: a token per player that is stamped when their vote arrives, never for whom. */
export function VoteScene({ game, phase, clockOffset }: Clock & { game: GameView; phase: Extract<PhaseView, { kind: 'vote' }> }) {
  const t = useTranslations()
  const { left } = useCountdown(phase.deadline, clockOffset)
  return (
    <div className="absolute inset-0 flex flex-col justify-between">
      <div className="flex justify-between items-start gap-[32px]">
        <h2 className="display text-[200px] leading-[0.9]">{t('scene.voteTitle')}</h2>
        <p className={`mono text-[64px] ${left <= 10 ? 'text-accent' : ''}`} role="timer">
          {clock(left)}
        </p>
      </div>
      <p className="text-[40px] font-600">
        {phase.attempt === 2 && <span className="text-accent">{t('scene.revote')} </span>}
        {t(phase.stakes === 'exile' ? 'scene.stakesExile' : 'scene.stakesMark')}
      </p>
      <ul className="flex gap-[32px] flex-wrap">
        {game.players.map((player, index) => {
          const voted = phase.voted.includes(player.id)
          return (
            <li key={player.id} className="grid justify-items-center gap-[8px] w-[160px]">
              <span className="relative inline-flex size-[80px] rounded-full border-2 border-[var(--edge)] items-center justify-center mono text-[36px]" style={{ background: 'var(--surface)' }}>
                {index + 1}
                {voted && (
                  <span key="mark" className="pop tsticker absolute -right-[12px] -bottom-[12px] !p-0 size-[44px]" data-tone="ok">
                    <Icon name="check" size={28} strokeWidth={3.5} />
                  </span>
                )}
              </span>
              <span className="text-[24px] truncate max-w-full">{player.name}</span>
            </li>
          )
        })}
      </ul>
      <p className="mono text-[64px] leading-[1]">{t('scene.progress', { voted: phase.voted.length, total: game.players.length })}</p>
    </div>
  )
}

/** A tie goes to speeches in the defence of those tied. */
export function TiebreakScene({ game, phase, clockOffset }: Clock & { game: GameView; phase: Extract<PhaseView, { kind: 'tiebreak' }> }) {
  const t = useTranslations()
  const { left } = useCountdown(phase.deadline, clockOffset)
  return (
    <div className="absolute inset-0 flex flex-col justify-between">
      <h2 className="display text-[240px] leading-[0.9]">{t('scene.tieTitle')}</h2>
      <p className="text-[40px] font-600">{t('scene.tieLead')}</p>
      <div className="flex justify-between items-end gap-[32px]">
        <div className="flex gap-[16px] flex-wrap">
          {phase.candidates.map(id => {
            const index = game.players.findIndex(player => player.id === id)
            return <NameTag key={id} player={game.players[index]!} number={index + 1} big />
          })}
        </div>
        <p className={`mono text-[160px] leading-[1] ${left <= 10 ? 'text-accent' : ''}`} role="timer">
          {clock(left)}
        </p>
      </div>
    </div>
  )
}

/** The verdict: a red ground, the stamp pressed across it, then it dims to the file of the one who is out. */
export function ExileScene({ game, phase, will, clockOffset }: Clock & { game: GameView; will: boolean; phase: Extract<PhaseView, { kind: 'exile' }> }) {
  const t = useTranslations()
  const { left } = useCountdown(phase.deadline, clockOffset)
  const index = game.players.findIndex(player => player.id === phase.seat)
  const target = game.players[index] as PlayerView
  const redInk = { '--accent': '#17140e', '--stamp-ink': '#17140e' } as CSSProperties
  return (
    <>
      <div className="absolute inset-0 grid content-center gap-[32px]">
        <div className="flex items-center gap-[32px]">
          <p className="display text-[96px]">{target.name}</p>
          <Stamp size={48}>{t('stamp.refused')}</Stamp>
        </div>
        <p className="text-[40px] font-600">{t(!will ? 'scene.lastWord' : phase.willDone ? 'scene.willDone' : 'scene.willWriting')}</p>
        <CardRow player={target} w={168} />
        <p className={`mono text-[64px] ${left <= 10 ? 'text-accent' : ''}`} role="timer">
          {clock(left)}
        </p>
      </div>
      <div className="exile-red fixed inset-x-0 -inset-y-[8px] z-50 flex flex-col items-center justify-center gap-[48px] pointer-events-none" style={{ background: '#c8372d', color: '#17140e', ...redInk }}>
        <p className="display text-[96px]">{target.name}</p>
        <Stamp size={280} land>
          {t('stamp.refused')}
        </Stamp>
        <div className="scale-[0.8] origin-top"><CardRow player={target} w={168} /></div>
      </div>
    </>
  )
}
