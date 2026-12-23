'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useState } from 'react'
import { MAX_PLAYERS, MIN_PLAYERS, SABOTEUR_MIN_PLAYERS } from '../game/GameState.ts'
import type { View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block } from './Block.tsx'
import { Card } from './Card.tsx'
import { sampleCard } from './sampleCards.ts'
import { BUZZ, buzz } from './haptics.ts'
import { QrJoin } from './QrJoin.tsx'
import { RoomSettingsPanel } from './RoomSettingsPanel.tsx'
import { Input } from '@justanarthur/modo-ui'

/** Name and sit down. */
export function JoinForm({ view, room, code }: { view: View; room: RoomView; code: string }) {
  const t = useTranslations('join')
  const [name, setName] = useState('')
  if (view.game) {
    return (
      <section className="panel mx-auto mt-4 grid max-w-xl gap-3 p-4">
        <p className="m-0">{t('started')}</p>
        <a className="btn" href={`/r/${code}/table`}>
          {t('watch')}
        </a>
      </section>
    )
  }
  return (
    <form
      className="mx-auto grid max-w-xl gap-4 px-4 pt-6"
      onSubmit={event => {
        event.preventDefault()
        void room.join(name)
      }}
    >
      <span className="ticket mono w-fit px-3 py-2 text-[28px] tracking-[0.2em]">{code}</span>
      <h1 className="display m-0 text-[40px]">{t('title')}</h1>
      <p className="m-0 text-muted">{t('lead', { count: view.seats.length })}</p>
      <Input value={name} onValueChange={setName} placeholder={t('name')} aria-label={t('name')} maxLength={24} autoFocus className="!text-[17px]" />
      <Block tone="primary" full type="submit" disabled={room.busy || !name.trim()}>
        {t('submit')}
      </Block>
    </form>
  )
}

/** Before the game: the code, who is here, the host's rules, and the one button that starts it. */
export function Lobby({ view, room, code }: { view: View; room: RoomView; code: string }) {
  const t = useTranslations('lobby')
  const [copied, setCopied] = useState(false)
  const isHost = view.me === view.hostId
  const count = view.seats.length
  const tooFew = count < MIN_PLAYERS
  const tooManySeats = view.settings.seats >= count
  const blocked = tooFew ? t('need', { count: MIN_PLAYERS - count }) : tooManySeats ? t('tooManySeats', { seats: view.settings.seats }) : view.settings.saboteur && count < SABOTEUR_MIN_PLAYERS ? t('saboteurNeeds', { min: SABOTEUR_MIN_PLAYERS }) : null
  const empties = Math.max(0, MIN_PLAYERS - count)

  const copy = async () => {
    buzz(BUZZ.tap)
    await navigator.clipboard?.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="mx-auto grid max-w-xl gap-6 px-4 pb-40 pt-2">
      <section className="flex items-start gap-4" aria-label={t('code')}>
        <button type="button" onClick={() => void copy()} className="ticket min-h-14 shrink-0 whitespace-nowrap px-4 py-3 text-left">
          <span className="grid gap-1">
            <span className="label text-muted">{copied ? t('copied') : t('code')}</span>
            <span className="mono text-[28px] leading-none tracking-[0.2em]">{code}</span>
          </span>
        </button>
        <div className="ticket !rotate-2 p-2">
          <QrJoin code={code} size={96} caption={false} />
        </div>
      </section>
      <a className="btn w-fit" data-size="dense" href={`/r/${code}/table`} target="_blank" rel="noreferrer">
        {t('table')}
      </a>

      <Link className="btn w-fit" data-size="dense" href="/#rules">
        {t('rules')}
      </Link>

      <div className="strip -mx-4" aria-hidden>
        {(['profession', 'health', 'biology', 'hobby', 'baggage'] as const).map((trait, index) => (
          <Card key={trait} {...sampleCard(trait, 3)} size="hand" bare width="170px" className="step" style={{ '--i': index / 3 } as React.CSSProperties} />
        ))}
      </div>

      <section className="grid gap-2" aria-labelledby="players">
        <h2 id="players" className="title m-0 text-[28px]">
          {t('players')}
        </h2>
        <ol className="m-0 grid list-none gap-2 p-0">
          {view.seats.map((seat, index) => (
            <li key={seat.id} className="drop panel flex min-h-14 items-center gap-3 px-3" style={{ '--i': index } as React.CSSProperties}>
              <span className="mono w-6 text-muted">{index + 1}</span>
              <span className="flex-1 truncate font-600">{seat.name}</span>
              {seat.id === view.hostId && <span className="sticker" data-tone="accent">{t('host')}</span>}
              {seat.id === view.me && <span className="sticker">{t('you')}</span>}
              {isHost && seat.id !== view.me && (
                <button type="button" className="min-h-11 px-2 text-[14px] font-600 underline underline-offset-4" aria-label={t('kickLabel', { name: seat.name })} disabled={room.busy} onClick={() => void room.act({ type: 'kick', seat: seat.id })}>
                  {t('kick')}
                </button>
              )}
            </li>
          ))}
          {Array.from({ length: empties }, (_, index) => (
            <li key={`free-${index}`} className="flex min-h-14 items-center gap-3 rounded-[14px] border-2 border-dashed border-edge px-3 text-muted">
              <span className="mono w-6">{count + index + 1}</span>
              <span>{t('free')}</span>
            </li>
          ))}
        </ol>
        {count < MAX_PLAYERS && <p className="m-0 text-[16px] text-muted">{t('invite')}</p>}
      </section>

      <RoomSettingsPanel view={view} room={room} />

      <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-edge bg-ground">
        <div className="safe-bottom mx-auto grid max-w-xl gap-2 px-4 pt-3 pb-3">
          {isHost ? (
            <>
              <Block tone="primary" full disabled={blocked !== null || room.busy} onClick={() => void room.act({ type: 'start' })}>
                {t('start', { count })}
              </Block>
              {blocked && <p className="m-0 text-center text-[16px] text-muted">{blocked}</p>}
            </>
          ) : (
            <p className="m-0 min-h-14 content-center text-center font-600">
              {t('waitHost')} · {t('count', { count })}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
