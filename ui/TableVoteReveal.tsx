'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import type { VoteRecord } from '../game/GameState.ts'
import type { GameView } from '../game/viewFor.ts'
import { Stamp } from './Stamp.tsx'
import { NameTag, STEP_MS } from './tableBits.tsx'

/** Ballots are laid out one by one: each voter's tag slides under the one they voted for, the numeral snaps up. */
export function VoteRevealScene({ record, game }: { record: VoteRecord; game: GameView }) {
  const t = useTranslations()
  const ballots = Object.entries(record.ballots)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (shown >= ballots.length) return
    const id = setTimeout(() => setShown(count => count + 1), shown === 0 ? 500 : STEP_MS)
    return () => clearTimeout(id)
  }, [shown, ballots.length])

  const done = shown >= ballots.length
  const index = (id: string) => game.players.findIndex(player => player.id === id)
  const targets = game.players.filter(player => ballots.some(([, target]) => target === player.id)).map(player => player.id)
  const weight = (voter: string) => (record.doubled.includes(voter) ? 2 : 1)
  const counted = (target: string) => ballots.slice(0, shown).filter(([, to]) => to === target).reduce((sum, [voter]) => sum + weight(voter), 0)
  const most = Math.max(1, ...Object.values(record.tally))
  const winner = record.exiled ?? record.marked
  const numeral = targets.length > 5 ? 112 : 160

  const headline = !done
    ? t('scene.tally')
    : record.exiled === null && record.marked === null
      ? t('scene.tieTitle')
      : record.byLot
        ? t('scene.byLot', { name: game.players[index(winner!)]?.name ?? '' })
        : record.exiled
          ? t('scene.goesOut', { name: game.players[index(record.exiled)]?.name ?? '' })
          : t('scene.gotMark', { name: game.players[index(record.marked!)]?.name ?? '' })

  return (
    <div className="absolute inset-0 flex flex-col gap-[24px]">
      <h2 className="display text-[96px] leading-[1] min-h-[96px] shrink-0" key={done ? 'done' : 'run'}>
        <span className={done ? 'rise inline-block' : ''}>{headline}</span>
      </h2>
      <div className="flex-1 min-h-0 flex justify-center items-stretch gap-[48px]">
        {targets.map(target => {
          const player = game.players[index(target)]!
          const count = counted(target)
          const leader = done && winner === target
          const voters = ballots.slice(0, shown).filter(([, to]) => to === target)
          return (
            <div key={target} className="flex flex-col items-center gap-[12px] min-h-0" style={{ width: Math.min(300, 1792 / targets.length - 48) }}>
              <div className="flex-1 min-h-[80px] w-full flex items-end border-b-2 border-[var(--edge)]">
                <div
                  className="w-full border-2 border-b-0 border-[var(--edge)]"
                  style={{ height: `${(count / most) * 100}%`, background: leader ? 'var(--accent)' : 'var(--ink)', transition: 'height 500ms ease-out' }}
                />
              </div>
              <p className="display leading-[1]" style={{ fontSize: numeral }}>{count}</p>
              <NameTag player={player} number={index(target) + 1} big={targets.length <= 5} />
              <div className="flex flex-wrap justify-center gap-[8px] w-full min-h-[40px]">
                {voters.map(([voter]) => (
                  <div key={voter} className="step">
                    <NameTag player={game.players[index(voter)]!} number={index(voter) + 1} small />
                  </div>
                ))}
              </div>
              {done && record.marked === target && <span className="tsticker pop" data-tone="accent">{t('scene.mark')}</span>}
              {done && record.exiled === target && <Stamp size={24} land>{t('stamp.refused')}</Stamp>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
