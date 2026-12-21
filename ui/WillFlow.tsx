'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { TRAITS, type Trait } from '../content/Card.ts'
import type { GameView, PhaseView, View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block, HoldBlock } from './Block.tsx'
import { Card } from './Card.tsx'
import { BUZZ, buzz } from './haptics.ts'
import { isOut } from './phoneKit.ts'
import { Stamp } from './Stamp.tsx'
import { Timer } from './Timer.tsx'

type Step = 'words' | 'kind' | 'card' | 'heir' | 'knockWho' | 'knockWhich' | 'done'
type Kind = 'give' | 'knock'

/** The exiled player's last minute, as steps on a dark screen: last words, then what to leave, to whom, which. */
export function WillFlow({ view, game, phase, room }: { view: View; game: GameView; phase: Extract<PhaseView, { kind: 'exile' }>; room: RoomView }) {
  const t = useTranslations('will')
  const traitName = useTranslations('trait')
  const [step, setStep] = useState<Step>(phase.willDone ? 'done' : 'words')
  const [kind, setKind] = useState<Kind | null>(null)
  const [card, setCard] = useState<string | null>(null)
  const [person, setPerson] = useState<string | null>(null)
  const [trait, setTrait] = useState<Trait | null>(null)

  useEffect(() => buzz(BUZZ.exiled), [])
  useEffect(() => {
    if (phase.willDone) setStep('done')
  }, [phase.willDone])

  const alive = game.players.filter(player => !isOut(player) && player.id !== view.me)
  const cards = game.mine?.actions.filter(action => !action.used) ?? []
  const target = alive.find(player => player.id === person)
  const closed = TRAITS.filter(candidate => !target?.open[candidate])
  const withWill = view.settings.will
  const total = withWill ? 3 : 1

  const back: Partial<Record<Step, Step>> = { kind: 'words', card: 'kind', heir: 'card', knockWho: 'kind', knockWhich: 'knockWho' }
  const stepNumber = { words: 1, kind: 2, card: 3, heir: 3, knockWho: 3, knockWhich: 3, done: 3 }[step]

  const rows = (pick: (id: string) => void, selected: string | null) => (
    <ul className="m-0 grid list-none gap-2 p-0">
      {alive.map(player => (
        <li key={player.id}>
          <button type="button" aria-pressed={selected === player.id} className="btn" data-block="true" data-tone={selected === player.id ? 'primary' : undefined} onClick={() => pick(player.id)}>
            {player.name}
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="theme-dark dark fixed inset-0 z-40 overflow-y-auto bg-ground text-ink">
      <div className="mx-auto grid min-h-dvh max-w-xl content-start gap-6 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-between">
          <Stamp size={30} land>
            {t('stamp')}
          </Stamp>
          <span className="flex items-center gap-3">
            <span className="label text-muted">{t('step', { n: stepNumber, total })}</span>
            <Timer deadline={phase.deadline} clockOffset={room.clockOffset} className="text-[20px]" />
          </span>
        </header>
        <h1 className="display m-0 text-[40px]">{t('title')}</h1>

        {step === 'words' && (
          <>
            <p className="m-0 text-[19px]">{withWill ? t('lead') : t('leadNoWill')}</p>
            {withWill ? (
              <Block tone="primary" full onClick={() => setStep('kind')}>
                {t('next')}
              </Block>
            ) : (
              <>
                <p className="m-0 text-muted">{t('behindDoor')}</p>
                <Block tone="primary" full disabled={room.busy} onClick={() => void room.act({ type: 'endTurn' })}>
                  {t('done')}
                </Block>
              </>
            )}
          </>
        )}

        {step === 'kind' && (
          <div className="grid gap-3">
            <h2 className="title m-0 text-[28px]">{t('chooseTitle')}</h2>
            <Block
              full
              className="!h-auto !flex-col !items-start !py-3"
              disabled={cards.length === 0}
              onClick={() => {
                setKind('give')
                setStep('card')
              }}
            >
              <span>{t('give')}</span>
              <span className="text-[14px] font-400">{cards.length === 0 ? t('noActions') : t('giveHint')}</span>
            </Block>
            <Block
              full
              className="!h-auto !flex-col !items-start !py-3"
              disabled={alive.length === 0}
              onClick={() => {
                setKind('knock')
                setStep('knockWho')
              }}
            >
              <span>{t('knock')}</span>
              <span className="text-[14px] font-400">{t('knockHint')}</span>
            </Block>
            <Block full tone="ghost" disabled={room.busy} onClick={() => void room.act({ type: 'endTurn' })}>
              {t('none')}
            </Block>
          </div>
        )}

        {step === 'card' && (
          <div className="grid gap-3">
            <h2 className="title m-0 text-[28px]">{t('whichCard')}</h2>
            <div className="strip !px-0">
              {cards.map(action => (
                <button key={action.id} type="button" aria-pressed={card === action.id} className="rounded-[14px] outline-offset-4" style={card === action.id ? { outline: '3px solid var(--accent)' } : undefined} onClick={() => setCard(action.id)}>
                  <Card deck="action" id={action.id} size="hand" />
                </button>
              ))}
            </div>
            <Block tone="primary" full disabled={!card} onClick={() => setStep('heir')}>
              {t('next')}
            </Block>
          </div>
        )}

        {step === 'heir' && (
          <div className="grid gap-3">
            <h2 className="title m-0 text-[28px]">{t('toWhom')}</h2>
            {rows(setPerson, person)}
            <HoldBlock
              disabled={!person || room.busy}
              onConfirm={async () => {
                if (await room.act({ type: 'will', will: { kind: 'give', card: card!, to: person! } })) setStep('done')
              }}
            >
              {t('confirmGive')}
            </HoldBlock>
          </div>
        )}

        {step === 'knockWho' && (
          <div className="grid gap-3">
            <h2 className="title m-0 text-[28px]">{t('whose')}</h2>
            {rows(id => {
              setPerson(id)
              setTrait(null)
            }, person)}
            <Block tone="primary" full disabled={!person} onClick={() => setStep('knockWhich')}>
              {t('next')}
            </Block>
          </div>
        )}

        {step === 'knockWhich' && (
          <div className="grid gap-3">
            <h2 className="title m-0 text-[28px]">{t('whichTrait', { name: target?.name ?? '' })}</h2>
            <div className="strip !px-0">
              {closed.map(candidate => (
                <button key={candidate} type="button" aria-pressed={trait === candidate} aria-label={traitName(candidate)} className="rounded-[14px]" style={trait === candidate ? { outline: '3px solid var(--accent)', outlineOffset: 3 } : undefined} onClick={() => setTrait(candidate)}>
                  <Card deck={candidate} face="back" size="hand" />
                </button>
              ))}
            </div>
            <HoldBlock
              disabled={!trait || room.busy}
              onConfirm={async () => {
                if (await room.act({ type: 'will', will: { kind: 'knock', target: person!, trait: trait! } })) setStep('done')
              }}
            >
              {t('confirmKnock')}
            </HoldBlock>
          </div>
        )}

        {step === 'done' && (
          <div className="grid gap-4">
            <p className="m-0 text-[19px]">{kind || phase.willDone ? t('written') : t('lead')}</p>
            <p className="m-0 text-muted">{t('behindDoor')}</p>
            <Block tone="primary" full disabled={room.busy} onClick={() => void room.act({ type: 'endTurn' })}>
              {t('closeDoor')}
            </Block>
          </div>
        )}

        {back[step] && step !== 'done' && (
          <Block tone="ghost" onClick={() => setStep(back[step]!)}>
            {t('back')}
          </Block>
        )}
      </div>
    </div>
  )
}
