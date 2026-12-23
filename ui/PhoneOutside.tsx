'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { OutsideMove } from '../game/GameState.ts'
import type { GameView, View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block } from './Block.tsx'
import { isOut, playerName } from './phoneKit.ts'

/** What the exiled do together while the bunker talks: one move a round, the majority's. */
export function PhoneOutside({ view, game, room }: { view: View; game: GameView; room: RoomView }) {
  const t = useTranslations('outside')
  const [spying, setSpying] = useState(false)
  const outside = game.outside
  if (!outside) return null
  const kind = game.phase.kind
  const open = kind === 'choice' || kind === 'reveal' || kind === 'discuss'
  const mine = view.me ? outside.moves[view.me] : undefined
  const mates = game.players.filter(isOut)
  const targets = game.players.filter(player => !isOut(player) && Object.keys(player.open).length < 6)
  const name = (move: OutsideMove | undefined) => {
    if (!move) return t('undecided')
    return move.do === 'spy' ? `${t('spy')}: ${playerName(game, move.target)}` : t(move.do)
  }

  return (
    <section className="panel grid gap-3 border-accent p-4" aria-labelledby="outside">
      <h2 id="outside" className="title m-0 text-[24px]">
        {t('title')}
      </h2>
      <p className="m-0 font-600">{game.mine?.saboteur ? t('goalSaboteur') : t(`${outside.goal === 'hold' ? 'goalHold' : 'goalFall'}${view.settings.goals ? '' : 'Side'}`)}</p>
      {open ? (
        <>
          <p className="m-0 text-[15px] text-muted">{t('lead')}</p>
          {(['supply', 'storm'] as const).map(move => (
            <div key={move} className="grid gap-1">
              <Block full dense tone={mine?.do === move ? 'primary' : 'secondary'} aria-pressed={mine?.do === move} disabled={room.busy} onClick={() => void room.act({ type: 'outside', move: { do: move } })}>
                {t(move)}
              </Block>
              <span className="text-center text-[14px] text-muted">{t(`${move}Hint`)}</span>
            </div>
          ))}
          {targets.length > 0 && (
            <div className="grid gap-1">
              <Block full dense tone={mine?.do === 'spy' ? 'primary' : 'secondary'} aria-expanded={spying} onClick={() => setSpying(value => !value)}>
                {t('spy')}
              </Block>
              <span className="text-center text-[14px] text-muted">{t('spyHint')}</span>
              {spying && (
                <div className="grid grid-cols-2 gap-2">
                  {targets.map(player => {
                    const chosen = mine?.do === 'spy' && mine.target === player.id
                    return (
                      <Block key={player.id} dense tone={chosen ? 'primary' : 'secondary'} aria-pressed={chosen} disabled={room.busy} onClick={() => void room.act({ type: 'outside', move: { do: 'spy', target: player.id } })}>
                        <span className="truncate">{player.name}</span>
                      </Block>
                    )
                  })}
                </div>
              )}
            </div>
          )}
          {mates.length > 1 && (
            <div className="grid gap-1 border-t-2 border-edge pt-2">
              <span className="label text-muted">{t('mates')}</span>
              {/* With a saboteur about, the server sends the others' moves without names. */}
              {view.settings.saboteur && Object.entries(outside.moves).filter(([id]) => id !== view.me).map(([id, move]) => (
                <p key={id} className="m-0 text-[15px] text-muted">
                  {name(move)}
                </p>
              ))}
              {!view.settings.saboteur && mates.map(player => (
                <p key={player.id} className="m-0 flex justify-between gap-3 text-[15px]">
                  <span className="font-600">{player.name}</span>
                  <span className="text-right text-muted">{name(outside.moves[player.id])}</span>
                </p>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="m-0 text-[15px] text-muted">{t('closed')}</p>
      )}
    </section>
  )
}
