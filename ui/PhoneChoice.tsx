'use client'

import { useTranslations } from 'next-intl'
import { eventCard } from '../content/decks.ts'
import type { GameView, PhaseView, View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block } from './Block.tsx'
import { isOut } from './phoneKit.ts'
import { useOutcomes } from './useOutcomes.ts'
import { useText } from './useText.ts'

/** The radio's question: what each answer costs, and two buttons for those inside. */
export function PhoneChoice({ view, game, phase, room }: { view: View; game: GameView; phase: Extract<PhaseView, { kind: 'choice' }>; room: RoomView }) {
  const t = useTranslations('choice')
  const text = useText()
  const outcomes = useOutcomes()
  const effect = eventCard(phase.event).effect
  if (effect.kind !== 'choice') return null
  const me = game.players.find(player => player.id === view.me)
  const inside = me !== undefined && !isOut(me)
  return (
    <div className="grid gap-3">
      <h2 className="display m-0 text-[32px]">{text(effect.question)}</h2>
      <p className="m-0 text-[15px] text-muted">{inside ? t('rule') : t('inside')}</p>
      <div className="grid gap-3">
        {(['yes', 'no'] as const).map(answer => (
          <div key={answer} className="panel grid gap-2 p-3">
            {inside ? (
              <Block full tone={phase.mine === answer ? 'primary' : 'secondary'} aria-pressed={phase.mine === answer} disabled={room.busy} onClick={() => void room.act({ type: 'answer', answer })}>
                {t(answer)}
              </Block>
            ) : (
              <span className="label text-muted">{t(answer === 'yes' ? 'ifYes' : 'ifNo')}</span>
            )}
            <p className="m-0 text-center text-[16px]">{outcomes(effect[answer])}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
