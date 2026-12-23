'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { GameView, View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block } from './Block.tsx'
import { Card } from './Card.tsx'
import { Icon } from './Icon.tsx'
import { PhoneChoice } from './PhoneChoice.tsx'
import { PhoneDefence } from './PhoneDefence.tsx'
import { PhoneOutside } from './PhoneOutside.tsx'
import { isOut, newestOpen, playerName } from './phoneKit.ts'
import { Stamp } from './Stamp.tsx'

/** The middle of the Dossier tab: what is happening now, by phase. */
export function PhoneScene({ view, game, room }: { view: View; game: GameView; room: RoomView }) {
  const t = useTranslations('phoneScene')
  const now = useTranslations('now')
  const phase = game.phase
  const isHost = view.me === view.hostId
  const [looked, setLooked] = useState<string | null>(null)

  const scene = (() => {
    switch (phase.kind) {
      case 'choice':
        return <PhoneChoice view={view} game={game} phase={phase} room={room} />
      case 'defence':
        return <PhoneDefence view={view} game={game} phase={phase} room={room} />
      case 'reveal': {
        if (phase.speaker === view.me) {
          return (
            <>
              <h2 className="display m-0 text-[40px]">{t('yourTurn')}</h2>
              <p className="m-0 text-[17px]">{phase.hasRevealed ? t('yourTurnSpeak') : t('yourTurnOpen')}</p>
            </>
          )
        }
        const speaker = game.players.find(player => player.id === phase.speaker)
        const fresh = speaker ? newestOpen(speaker) : null
        return (
          <div className="panel grid justify-items-center gap-3 p-4 text-center">
            <h2 className="label m-0 text-muted">{now('turnOf', { name: playerName(game, phase.speaker) })}</h2>
            {fresh ? (
              <div key={`${phase.speaker}-${fresh.id}`} className="rise">
                <Card deck={fresh.trait} id={fresh.id} size="preview" lift fresh open />
              </div>
            ) : (
              <>
                <Card deck="profession" face="back" size="preview" />
                <p className="m-0 text-muted">{t('thinking')}</p>
              </>
            )}
          </div>
        )
      }
      case 'discuss': {
        const others = game.players.filter(player => player.id !== view.me)
        const picked = others.find(player => player.id === looked) ?? others[0]
        return (
          <div className="grid gap-3">
            <h2 className="title m-0 text-[28px]">{t('discuss')}</h2>
            <div className="flex gap-3 overflow-x-auto py-1" role="radiogroup" aria-label={t('whoLook')}>
              {others.map((player, index) => (
                <button key={player.id} type="button" role="radio" aria-checked={picked?.id === player.id} className="grid min-w-14 justify-items-center gap-1" onClick={() => setLooked(player.id)}>
                  <span className={`mono grid size-11 place-items-center rounded-full border-2 border-[var(--btn-edge)] ${picked?.id === player.id ? 'bg-accent text-accent-ink' : 'bg-surface'} ${isOut(player) ? 'opacity-60' : ''}`}>{view.seats.findIndex(seat => seat.id === player.id) + 1 || index + 1}</span>
                  <span className="max-w-16 truncate text-[13px] font-600">{player.name}</span>
                </button>
              ))}
            </div>
            {picked && (
              <section aria-label={t('openOf', { name: picked.name })} className="grid gap-2">
                <p className="m-0 font-600">{t('openOf', { name: picked.name })}</p>
                {Object.keys(picked.open).length === 0 ? (
                  <p className="m-0 text-muted">{t('nothingOpen')}</p>
                ) : (
                  <div className="strip !px-0">
                    {(Object.keys(picked.open) as (keyof typeof picked.open)[]).map(trait => (
                      <Card key={trait} deck={trait} id={picked.open[trait]!} size="preview" open />
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )
      }
      case 'vote':
        return (
          <div className="grid gap-3">
            <h2 className="display m-0 text-[40px]">{t(phase.attempt === 2 ? 'revote' : 'voting')}</h2>
            <p className="mono m-0 text-[28px]">{t('counted', { voted: phase.voted.length, total: game.players.length })}</p>
            <ul className="m-0 grid list-none gap-2 p-0">
              {game.players.map(player => (
                <li key={player.id} className="flex min-h-11 items-center justify-between rounded-[10px] border-2 border-edge px-3">
                  <span className="font-600">{player.name}</span>
                  {phase.voted.includes(player.id) ? <Icon name="check" className="text-ok" /> : <span className="text-[14px] text-muted">{t('waiting')}</span>}
                </li>
              ))}
            </ul>
          </div>
        )
      case 'tiebreak':
        return (
          <div className="grid gap-3">
            <h2 className="display m-0 text-[40px]">{t('tie')}</h2>
            <p className="m-0 text-[17px]">{t('tieLead')}</p>
            <ul className="m-0 grid list-none gap-1 p-0 text-[19px] font-600">
              {phase.candidates.map(id => (
                <li key={id}>{playerName(game, id)}</li>
              ))}
            </ul>
          </div>
        )
      case 'exile':
        return (
          <div className="grid justify-items-start gap-4">
            <Stamp size={64} land>
              {t('refused')}
            </Stamp>
            <h2 className="title m-0 text-[28px]">{t('exiled', { name: playerName(game, phase.seat) })}</h2>
            <p className="m-0 text-muted">{t(view.settings.will ? 'exiledLead' : 'exiledLeadNoWill')}</p>
          </div>
        )
      default:
        return null
    }
  })()

  return (
    <div className="grid gap-4">
      {phase.kind !== 'defence' && phase.kind !== 'exile' && <PhoneOutside view={view} game={game} room={room} />}
      {scene}
      {isHost && 'deadline' in phase && phase.kind !== 'vote' && phase.kind !== 'choice' && phase.kind !== 'defence' && (
        <Block tone="ghost" className="justify-self-start" disabled={room.busy} onClick={() => void room.act({ type: 'skip' })}>
          {t('skip')}
        </Block>
      )}
    </div>
  )
}
