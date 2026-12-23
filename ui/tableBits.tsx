'use client'

import { useTranslations } from 'next-intl'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { TRAITS, type Trait } from '../content/Card.ts'
import type { VoteRecord } from '../game/GameState.ts'
import type { GameView, PlayerView } from '../game/viewFor.ts'
import { Card } from './Card.tsx'
import { Icon } from './Icon.tsx'
import { Stamp } from './Stamp.tsx'

export const openTraits = (player: PlayerView) => TRAITS.filter(trait => player.open[trait])
export const isOut = (player: PlayerView) => player.exiledInRound !== null

/** A name tag: seat number in the ledger face, the name, and what has happened to the player. */
export function NameTag({
  player,
  number,
  immune,
  speaking,
  big,
  small,
  stamp,
}: {
  player: PlayerView
  number: number
  immune?: boolean
  speaking?: boolean
  big?: boolean
  small?: boolean
  /** The ОТКАЗАНО stamp on the tag of an exiled player. */
  stamp?: boolean
}) {
  const t = useTranslations()
  const out = isOut(player)
  return (
    <div
      className="tag"
      data-speaking={speaking || undefined}
      data-out={out || undefined}
      data-big={big || undefined}
      style={{ ['--tag-h' as string]: big ? '72px' : small ? '40px' : '56px', fontSize: big ? 40 : small ? 22 : 28, gap: small ? 8 : undefined, padding: small ? '0 10px' : undefined }}
    >
      <span className={`mono opacity-70 ${small ? 'text-[18px]' : 'text-[24px]'}`}>{number}</span>
      <span className="truncate font-800">{player.name}</span>
      {player.marks > 0 && !out && (
        <span className="tsticker" data-tone="accent" title={t('scene.mark')}>
          {player.marks}
        </span>
      )}
      {immune && <Icon name="shield" size={big ? 36 : 28} />}
      {out && (stamp ? <Stamp size={24}>{t('stamp.refused')}</Stamp> : <Icon name="x" size={28} />)}
    </div>
  )
}

/** One player's cards as a row: opened ones face up, closed ones as the backs of their category. */
export function CardRow({
  player,
  w,
  closed = true,
  fresh,
}: {
  player: PlayerView
  w: number
  closed?: boolean
  fresh?: Trait | null
}) {
  return (
    <div className="flex items-end gap-[8px]">
      {TRAITS.map(trait => {
        const id = player.open[trait]
        if (!id && !closed) return null
        const style = { '--w': `${w}px`, '--r': `${Math.round(w / 6)}px` } as CSSProperties
        return (
          <div key={trait} data-row-card={trait} style={{ width: w }}>
            {id ? (
              <Card deck={trait} id={id} size="row" bare={w < 160} fresh={fresh === trait} style={style} />
            ) : (
              <Card deck={trait} size="row" face="back" style={style} />
            )}
          </div>
        )
      })}
    </div>
  )
}

/** Which card was opened last, and by whom: read from the open sets between two views. */
export function useNewlyOpened(game: GameView | null | undefined) {
  const seen = useRef(new Map<string, Trait[]>())
  const [recent, setRecent] = useState<{ seat: string; trait: Trait } | null>(null)
  useEffect(() => {
    if (game === null) {
      // The lobby: a rematch deals new cards to the same people.
      seen.current.clear()
      setRecent(null)
    }
    if (!game) return
    const decided = game.phase.kind === 'finale' || game.phase.kind === 'over'
    if (decided) return
    for (const player of game.players) {
      const now = openTraits(player)
      const before = seen.current.get(player.id)
      const added = before ? now.filter(trait => !before.includes(trait)) : []
      if (added.length) setRecent({ seat: player.id, trait: added[added.length - 1]! })
      seen.current.set(player.id, now)
    }
  }, [game])
  return recent
}

const phaseKey = (game: GameView) => {
  const { phase } = game
  return `${game.round}:${phase.kind}:${'seat' in phase ? phase.seat : 'speaker' in phase ? phase.speaker : ''}`
}

const STEP_MS = 900
const TAIL_MS = 5500

/** The vote that has just been counted, for as long as its reveal runs; a table opened later does not replay old votes. undefined: not loaded yet; null: the lobby. */
export function useVoteReveal(game: GameView | null | undefined) {
  const count = useRef<number | null>(null)
  const started = useRef<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [active, setActive] = useState<VoteRecord | null>(null)
  useEffect(() => {
    if (game === null) {
      count.current = 0
      started.current = null
      setActive(null)
    }
    if (!game) return
    if (count.current === null) {
      count.current = game.votes.length
      return
    }
    if (game.votes.length <= count.current) return
    count.current = game.votes.length
    const record = game.votes.at(-1)!
    const ballots = Object.keys(record.ballots).length
    if (!ballots) return
    started.current = phaseKey(game)
    setActive(record)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setActive(null), ballots * STEP_MS + TAIL_MS)
  }, [game])
  // the game moved on (the next speaker, discussion, another vote): the reveal is over
  useEffect(() => {
    if (game && started.current !== null && phaseKey(game) !== started.current) {
      started.current = null
      setActive(null)
    }
  }, [game])
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), [])
  return active
}

export { STEP_MS }
