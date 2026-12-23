'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import type { Trait } from '../content/Card.ts'
import type { GameView, PhaseView, PlayerView, View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block, HoldBlock } from './Block.tsx'
import { Card, cardContent } from './Card.tsx'
import { BUZZ, buzz } from './haptics.ts'
import { Icon } from './Icon.tsx'
import { Pane } from './Pane.tsx'
import { isOut, playerName } from './phoneKit.ts'
import { Stamp } from './Stamp.tsx'
import { useText } from './useText.ts'

type Step = 'pick' | 'confirm' | 'done'
type VotePhase = Extract<PhaseView, { kind: 'vote' }>

/** The ballot: pick a player, hold to confirm, change your mind until the vote is resolved. */
export function VoteSheet({ open, onClose, view, game, phase, room }: { open: boolean; onClose: () => void; view: View; game: GameView; phase: VotePhase; room: RoomView }) {
  const t = useTranslations('vote')
  const [step, setStep] = useState<Step>(phase.myBallot ? 'done' : 'pick')
  const [choice, setChoice] = useState<string | null>(phase.myBallot)

  useEffect(() => {
    if (open) {
      setStep(phase.myBallot ? 'done' : 'pick')
      setChoice(phase.myBallot)
    }
  }, [open, phase.myBallot])

  const rows = game.players.filter(player => player.id !== view.me)
  const chosen = choice ? playerName(game, choice) : ''
  const me = game.players.find(player => player.id === view.me)

  return (
    <Pane open={open} onClose={onClose} title={t('title')} tall>
      <header className="grid gap-1">
        <h2 className="title m-0 text-[28px]">{phase.attempt === 2 ? t('revote') : t('title')}</h2>
        <p className="m-0 text-[15px] text-muted">{phase.stakes === 'mark' ? t('stakesMark') : t('stakesExile')}</p>
        {me && isOut(me) && <p className="m-0 text-[15px] font-600">{t('fromDoor')}</p>}
      </header>

      {step === 'pick' && (
        <>
          <ul className="m-0 grid list-none gap-2 p-0">
            {rows.map(player => (
              <CandidateRow
                key={player.id}
                player={player}
                eligible={phase.candidates.includes(player.id)}
                immune={game.immune.includes(player.id) || (game.shielded.includes(player.id) && !phase.candidates.includes(player.id))}
                selected={choice === player.id}
                onSelect={() => {
                  buzz(BUZZ.select)
                  setChoice(player.id)
                }}
              />
            ))}
          </ul>
          <Block tone="primary" full disabled={!choice} onClick={() => setStep('confirm')}>
            {t('select')}
          </Block>
        </>
      )}

      {step === 'confirm' && (
        <div className="grid gap-4">
          <p className="title m-0 text-[28px]">{t('confirmTitle', { name: chosen })}</p>
          <p className="m-0 text-[17px]">{t('confirmLead')}</p>
          <HoldBlock
            disabled={room.busy}
            hint={t('holdHint')}
            onConfirm={async () => {
              if (await room.act({ type: 'vote', target: choice! })) setStep('done')
            }}
          >
            {t('hold')}
          </HoldBlock>
          <Block full tone="ghost" onClick={() => setStep('pick')}>
            {t('back')}
          </Block>
        </div>
      )}

      {step === 'done' && (
        <div className="grid justify-items-start gap-4">
          <span className="flex items-center gap-3 text-ok">
            <Icon name="circle-check" size={40} />
            <span className="title text-[28px]">{t('accepted')}</span>
          </span>
          <p className="m-0 text-[17px]">{t('target', { name: chosen })}</p>
          <p className="mono m-0 text-muted">{t('counted', { voted: phase.voted.length, total: game.players.length })}</p>
          <div className="grid w-full gap-2">
            <Block full onClick={() => setStep('pick')}>
              {t('change')}
            </Block>
            <Block full tone="ghost" onClick={onClose}>
              {t('close')}
            </Block>
          </div>
        </div>
      )}
    </Pane>
  )
}

function CandidateRow({ player, eligible, immune, selected, onSelect }: { player: PlayerView; eligible: boolean; immune: boolean; selected: boolean; onSelect: () => void }) {
  const t = useTranslations('vote')
  const all = useTranslations()
  const text = useText()
  const [expanded, setExpanded] = useState(false)
  const traits = Object.keys(player.open) as Trait[]
  const out = isOut(player)
  const disabled = !eligible
  return (
    <li
      className={`rounded-[10px] border-2 transition-colors duration-[120ms] ${selected ? 'border-[var(--btn-edge)] bg-accent text-accent-ink' : 'border-[var(--edge)] bg-surface text-ink'} ${disabled ? 'opacity-60' : ''}`}
    >
      <div className="flex min-h-[72px] items-stretch">
        <button type="button" disabled={disabled} aria-pressed={selected} onClick={onSelect} className="flex min-w-0 flex-1 items-center gap-3 px-3 text-left">
          <span className="grid min-w-0 flex-1 gap-1">
            <span className="truncate text-[17px] font-800">{player.name}</span>
            <span className="flex flex-wrap gap-1">
              {player.marks > 0 && <span className="sticker" data-tone={selected ? undefined : 'accent'}>{t('marks', { n: player.marks })}</span>}
              {immune && <span className="sticker">{t('immune')}</span>}
              {out && <Stamp>{t('out')}</Stamp>}
            </span>
          </span>
          {selected && <Icon name="check" size={24} />}
        </button>
        {traits.length > 0 && (
          <button type="button" aria-expanded={expanded} aria-label={t('openCards', { count: traits.length })} onClick={() => setExpanded(open => !open)} className="flex min-w-14 items-center gap-1 px-3">
            {traits.slice(-3).map(trait => (
              <Card key={trait} deck={trait} id={player.open[trait]!} size="mini" bare width={'40px'} />
            ))}
            <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={20} />
          </button>
        )}
      </div>
      {expanded && (
        <ul className="m-0 grid list-none gap-2 border-t-2 border-edge p-3 text-ink">
          {traits.map(trait => {
            const content = cardContent({ deck: trait, id: player.open[trait]! })
            return (
              <li key={trait} className="grid gap-0.5 rounded-[8px] bg-ground px-3 py-2">
                <span className="label text-muted">{all(`deck.${trait}`)}</span>
                <span className="font-serif text-[16px] font-600">{text(content.title)}</span>
                {content.text && <span className="font-serif text-[14px] italic">{text(content.text)}</span>}
              </li>
            )
          })}
        </ul>
      )}
    </li>
  )
}
