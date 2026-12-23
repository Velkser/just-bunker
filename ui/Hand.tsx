'use client'

import { useTranslations } from 'next-intl'
import { Fragment, useEffect, useState } from 'react'
import { TRAITS } from '../content/Card.ts'
import type { GameView } from '../game/viewFor.ts'
import { Card } from './Card.tsx'
import { type Picked, playerName } from './phoneKit.ts'

/** Shows true only on the first look at this room's cards on this device: they fly in once. */
function useDealtOnce(code: string) {
  const [deal, setDeal] = useState(false)
  useEffect(() => {
    const key = `bunker.dealt.${code}`
    if (localStorage.getItem(key)) return
    localStorage.setItem(key, '1')
    setDeal(true)
  }, [code])
  return deal
}

/** The player's own cards in a scroll-snap strip: traits, then action cards, then the secret goal. */
export function Hand({ game, code, onPick }: { game: GameView; code: string; onPick: (picked: Picked) => void }) {
  const t = useTranslations('phone')
  const deal = useDealtOnce(code)
  const mine = game.mine
  if (!mine) return null

  const items: { key: string; picked: Picked; open?: boolean; spent?: boolean; label: string }[] = [
    ...TRAITS.map(trait => ({ key: trait, picked: { deck: trait, id: mine.character[trait], trait } satisfies Picked, open: mine.revealed.includes(trait), label: t(`trait.${trait}`) })),
    ...mine.actions.map(action => ({ key: action.id, picked: { deck: 'action', id: action.id } satisfies Picked, spent: action.used, label: t('hand.action') })),
    ...(mine.goal ? [{ key: 'goal', picked: { deck: 'goal', id: mine.goal, about: mine.goalTarget ? playerName(game, mine.goalTarget) : undefined } satisfies Picked, label: t('hand.goal') }] : []),
  ]
  const gaps = new Set(['fact', mine.actions.at(-1)?.id])

  return (
    <section className="border-t-2 border-edge pt-2" aria-labelledby="my-hand">
    <h2 id="my-hand" className="label m-0 px-4 text-muted">{t('hand.label')}</h2>
    <div className="strip" data-tall>
      {items.map((item, index) => (
        <Fragment key={item.key}>
          <button
            type="button"
            aria-label={item.open ? `${item.label}, ${t('hand.isOpen')}` : item.label}
            className={`block self-stretch rounded-[14px] ${deal ? 'deal' : ''}`}
            style={{ '--i': index } as React.CSSProperties}
            onClick={() => onPick(item.picked)}
          >
            <Card deck={item.picked.deck} id={item.picked.id} size="hand" width="clamp(136px, 40vw, 168px)" open={item.open} spent={item.spent} about={item.picked.about} />
          </button>
          {gaps.has(item.key) && <span className="gap" aria-hidden />}
        </Fragment>
      ))}
    </div>
    </section>
  )
}
