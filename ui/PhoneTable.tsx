'use client'

import { useTranslations } from 'next-intl'
import { TRAITS } from '../content/Card.ts'
import { catastropheCard, roomCard, threatCard } from '../content/decks.ts'
import type { GameView, View } from '../game/viewFor.ts'
import { Card } from './Card.tsx'
import { isOut, type Picked } from './phoneKit.ts'
import { Stamp } from './Stamp.tsx'
import { useText } from './useText.ts'

/** The Table tab: the world outside, the opened rooms, and every player's open cards. */
export function PhoneTable({ view, game, onPick }: { view: View; game: GameView; onPick: (picked: Picked) => void }) {
  const t = useTranslations('phone')
  const text = useText()
  const catastrophe = catastropheCard(game.catastrophe)
  return (
    <div className="grid gap-4">
      <section className="panel grid gap-2 p-4">
        <span className="label text-muted">{t('outside')}</span>
        <h2 className="title m-0 text-[28px]">{text(catastrophe.title)}</h2>
        <p className="m-0 text-[15px]">{text(catastrophe.description)}</p>
        <ul className="m-0 mt-1 grid list-none gap-1 p-0 text-[15px]">
          {game.rooms.map(id => (
            <li key={id} className="flex gap-2">
              <span className="mt-[7px] size-2 flex-none rounded-full border border-[var(--card-edge)]" style={{ background: 'var(--stock-room)' }} aria-hidden />
              {text(roomCard(id).text)}
            </li>
          ))}
        </ul>
        <span className="label mt-2 text-muted">{t('threats')}</span>
        <ul className="m-0 grid list-none gap-1 p-0 text-[15px]">
          {catastrophe.threats.map((id, index) => (
            <li key={id} className={`flex gap-2 ${game.threats.includes(id) ? '' : 'text-muted'}`}>
              <span className="mt-[7px] size-2 flex-none rounded-full border border-[var(--card-edge)]" style={{ background: game.threats.includes(id) ? 'var(--accent)' : 'transparent' }} aria-hidden />
              {game.threats.includes(id) ? text(threatCard(id).text) : t('threatClosed', { n: index + 1 })}
            </li>
          ))}
        </ul>
      </section>
      <ul className="m-0 grid list-none gap-3 p-0">
        {game.players.map(player => {
          const seat = view.seats.findIndex(item => item.id === player.id) + 1
          const open = TRAITS.filter(trait => player.open[trait])
          return (
            <li key={player.id} className={`panel grid gap-2 p-3 ${isOut(player) ? 'opacity-80' : ''}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="mono text-muted">{seat}</span>
                <span className="flex-1 text-[17px] font-800">{player.name}</span>
                {player.marks > 0 && <span className="sticker" data-tone="accent">{t('marks', { n: player.marks })}</span>}
                {(game.immune.includes(player.id) || game.shielded.includes(player.id)) && <span className="sticker">{t('immune')}</span>}
                {isOut(player) && <Stamp>{t('out')}</Stamp>}
              </div>
              <div className="strip !px-0 !py-1">
                {open.map(trait => (
                  <button key={trait} type="button" aria-label={t(`trait.${trait}`)} onClick={() => onPick({ deck: trait, id: player.open[trait]!, readonly: true })}>
                    <Card deck={trait} id={player.open[trait]!} size="mini" bare open width={'56px'} />
                  </button>
                ))}
                {TRAITS.filter(trait => !player.open[trait]).map(trait => (
                  <Card key={trait} deck={trait} face="back" size="mini" width={'56px'} />
                ))}
              </div>
              {!isOut(player) && player.actionsLeft > 0 && <p className="m-0 text-[13px] text-muted">{t('actionsLeft', { count: player.actionsLeft })}</p>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
