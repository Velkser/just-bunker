'use client'

import { useTranslations } from 'next-intl'
import type { GameView, View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block } from './Block.tsx'
import { isOut, playerName, type RevealRule } from './phoneKit.ts'
import { Timer, TimerBar } from './Timer.tsx'

type Action = { label: string; run: () => void; disabled?: boolean }

type Props = { view: View; game: GameView; room: RoomView; rule: RevealRule; onReveal: () => void; onVote: () => void }

/** The pinned bar: what to do now, and the one big button for it. */
export function NowBar({ view, game, room, rule, onReveal, onVote }: Props) {
  const t = useTranslations('now')
  const phase = game.phase
  const me = game.players.find(player => player.id === view.me)
  const behindDoor = me ? isOut(me) : false

  let text = ''
  let action: Action | null = null
  let status: string | null = null

  switch (phase.kind) {
    case 'reveal':
      if (phase.speaker === view.me) {
        if (!phase.hasRevealed) {
          text = t('openCard')
          action = { label: t('openAction'), run: onReveal, disabled: room.busy || !rule.first }
        } else {
          text = t('speak')
          action = { label: t('endTurn'), run: () => void room.act({ type: 'endTurn' }), disabled: room.busy }
        }
      } else {
        text = t('listen', { name: playerName(game, phase.speaker) })
        status = t('turnOf', { name: playerName(game, phase.speaker) })
      }
      break
    case 'choice':
      text = t(phase.mine ? 'choiceDone' : 'choice')
      status = t('choiceStatus', { done: phase.answered.length, total: game.players.filter(player => !isOut(player)).length })
      break
    case 'defence':
      text = t(behindDoor ? 'defenceWatch' : phase.myOffer === undefined ? 'defence' : 'defenceDone')
      status = t('defenceStatus', { n: phase.results.length + 1 })
      break
    case 'discuss':
      text = t('discuss')
      status = t('discussStatus')
      break
    case 'vote': {
      const mine = phase.myBallot
      text = mine ? t('voted') : behindDoor ? t('voteDoor') : t('vote')
      action = { label: mine ? t('voteChange') : t('votePick'), run: onVote }
      break
    }
    case 'tiebreak':
      text = t('tiebreak')
      status = phase.candidates.map(id => playerName(game, id)).join(', ')
      break
    case 'exile':
      text = t('exileOther', { name: playerName(game, phase.seat) })
      status = behindDoor ? t('behindDoor') : null
      break
    case 'finale':
      text = t('finale')
      action = view.settings.epilogue ? { label: room.busy ? t('telling') : t('tellStory'), run: () => void room.writeEpilogue(), disabled: room.busy } : null
      break
    case 'over':
      text = t('over')
      break
  }

  const deadline = 'deadline' in phase ? phase.deadline : null
  const turn = phase.kind === 'reveal' && phase.speaker === view.me
  const warn = turn || phase.kind === 'vote' || phase.kind === 'choice' || phase.kind === 'defence'

  return (
    <div className="safe-bottom border-t-4 bg-surface" style={{ borderTopColor: action ? 'var(--accent)' : 'var(--edge)' }}>
      <div className="mx-auto grid min-h-[88px] max-w-xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
        <div className="grid min-w-0 gap-1">
          <p className="display m-0 text-[22px] leading-[1.1]" aria-live="polite">
            {text}
          </p>
          {deadline !== null && (
            <p className="m-0 flex items-baseline gap-2">
              {phase.kind === 'reveal' && <span className="label text-muted">{t(phase.hasRevealed ? 'stageSpeak' : 'stageChoose')}</span>}
              <Timer deadline={deadline} clockOffset={room.clockOffset} warn={warn} className="text-[20px]" />
            </p>
          )}
        </div>
        {action ? (
          <div className="grid w-[40vw] max-w-[180px] gap-2">
            <Block tone="primary" full className="!h-auto !min-h-12 !py-2 !text-[16px] !leading-[1.1]" disabled={action.disabled} onClick={action.run}>
              {action.label}
            </Block>
            {deadline !== null && <TimerBar deadline={deadline} clockOffset={room.clockOffset} />}
          </div>
        ) : (
          status && <p className="m-0 max-w-[40vw] text-right text-[15px] font-600 text-muted">{status}</p>
        )}
      </div>
    </div>
  )
}
