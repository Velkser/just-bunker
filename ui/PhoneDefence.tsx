'use client'

import { useTranslations } from 'next-intl'
import { roomCard, threatCard, traitCard } from '../content/decks.ts'
import type { GameView, PhaseView, View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block } from './Block.tsx'
import { Icon } from './Icon.tsx'
import { isOut } from './phoneKit.ts'
import { useText } from './useText.ts'

/** The finale's work: one threat at a time, and the card you give up for it. */
export function PhoneDefence({ view, game, phase, room }: { view: View; game: GameView; phase: Extract<PhaseView, { kind: 'defence' }>; room: RoomView }) {
  const t = useTranslations('defence')
  const traitName = useTranslations('trait')
  const text = useText()
  const me = game.players.find(player => player.id === view.me)
  const inside = me !== undefined && !isOut(me)
  const mine = game.mine
  const card = (trait: (typeof phase.fits)[number]) => text(traitCard(trait, mine!.character[trait]).text)
  const decided = phase.myOffer !== undefined

  return (
    <div className="grid gap-4">
      {phase.results.length > 0 && (
        <ul className="m-0 grid list-none gap-1 p-0">
          {phase.results.map(result => (
            <li key={result.id} className="flex items-center gap-2 text-[15px]">
              <Icon name={result.covered ? 'check' : 'x'} className={result.covered ? 'shrink-0 text-ok' : 'shrink-0 text-accent'} />
              <span className="flex-1">{text(threatCard(result.id).text).split(':')[0]}</span>
              <span className="mono text-muted">{t('points', { points: result.points, need: result.need })}</span>
            </li>
          ))}
        </ul>
      )}

      <section className="panel grid gap-2 border-accent p-4" aria-live="polite">
        <span className="label text-muted">{t('threatN', { n: phase.results.length + 1 })}</span>
        <h2 className="title m-0 text-[24px]">{text(threatCard(phase.threat).text)}</h2>
        <p className="m-0 font-600">{t('need', { need: phase.need })}</p>
        {phase.need > 2 && <p className="m-0 text-accent">{t('storm')}</p>}
        <p className="m-0 text-[15px] text-muted">
          {phase.room ? `${t('room')} · ${text(roomCard(phase.room).text)}` : t('noRoom')}
        </p>
        {phase.stock > 0 && <p className="m-0 text-[15px] text-muted">{t('stock', { n: phase.stock })}</p>}
      </section>

      {!inside ? (
        <p className="m-0 text-muted">{t('watch')}</p>
      ) : (
        <div className="grid gap-3">
          <p className="m-0 text-[15px]">{phase.fits.length > 0 ? t('pick') : t('none')}</p>
          {phase.fits.map(trait => (
            <Block key={trait} full tone={phase.myOffer === trait ? 'primary' : 'secondary'} aria-pressed={phase.myOffer === trait} disabled={room.busy} className="!h-auto !min-h-14 !py-2" onClick={() => void room.act({ type: 'offer', threat: phase.threat, trait })}>
              <span className="grid text-left">
                <span className="label opacity-80">{traitName(trait)}</span>
                <span className="whitespace-normal text-[16px] leading-[1.25]">{card(trait)}</span>
              </span>
            </Block>
          ))}
          <Block full tone={phase.myOffer === null ? 'primary' : 'ghost'} aria-pressed={phase.myOffer === null} disabled={room.busy} onClick={() => void room.act({ type: 'offer', threat: phase.threat, trait: null })}>
            {t('nothing')}
          </Block>
          <p className="m-0 text-center text-[14px] text-muted" role="status">
            {decided ? (phase.myOffer ? t('given', { card: card(phase.myOffer) }) : t('gaveNothing')) : phase.fits.length > 0 ? t('silent') : ''}
          </p>
        </div>
      )}
    </div>
  )
}
