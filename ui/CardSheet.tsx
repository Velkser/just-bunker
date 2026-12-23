'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { TRAITS, type Trait } from '../content/Card.ts'
import { actionCard } from '../content/decks.ts'
import type { GameView, View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block, HoldBlock } from './Block.tsx'
import { FlipCard } from './Card.tsx'
import { Icon } from './Icon.tsx'
import { Pane } from './Pane.tsx'
import { isOut, type Picked, playerName, type RevealRule } from './phoneKit.ts'

type Props = { picked: Picked | null; onClose: () => void; view: View; game: GameView; room: RoomView; rule: RevealRule }

/** The big card: flip it, and below it the one thing you can do with it. */
export function CardSheet({ picked, onClose, view, game, room, rule }: Props) {
  const t = useTranslations('sheet')
  return (
    <Pane open={picked !== null} onClose={onClose} title={t('title')}>
      {picked && (
        <div className="grid justify-items-center gap-4">
          <FlipCard deck={picked.deck} id={picked.id} open={picked.trait ? game.mine?.revealed.includes(picked.trait) : undefined} />
          <p className="m-0 text-[14px] text-muted">{t('flipHint')}</p>
          <div className="grid w-full max-w-sm gap-3">
            {picked.trait && !picked.readonly && <TraitAction picked={picked} trait={picked.trait} game={game} room={room} rule={rule} onClose={onClose} />}
            {picked.deck === 'action' && !picked.readonly && <ActionUse id={picked.id} view={view} game={game} room={room} onClose={onClose} />}
            {picked.deck === 'goal' && <p className="m-0 text-center text-[14px] text-muted">{t('goalNote')}</p>}
          </div>
        </div>
      )}
    </Pane>
  )
}

function TraitAction({ trait, game, room, rule, onClose }: { picked: Picked; trait: Trait; game: GameView; room: RoomView; rule: RevealRule; onClose: () => void }) {
  const t = useTranslations('sheet')
  if (game.mine?.revealed.includes(trait)) return <p className="m-0 text-center font-600">{t('isOpen')}</p>
  if (rule.allowed(trait)) {
    return (
      <Block
        tone="primary"
        full
        disabled={room.busy}
        onClick={() => {
          void room.act({ type: 'reveal', trait })
          onClose()
        }}
      >
        {t('reveal')}
      </Block>
    )
  }
  const reason = rule.reason(trait)
  return (
    <>
      <p className="m-0 text-center text-muted">{reason ? t(reason) : ''}</p>
      <p className="m-0 text-center text-[14px] text-muted">{t('secretNote')}</p>
    </>
  )
}

/** Play an action card: pick who (and which closed card), then hold to confirm. */
function ActionUse({ id, view, game, room, onClose }: { id: string; view: View; game: GameView; room: RoomView; onClose: () => void }) {
  const t = useTranslations('sheet')
  const traitName = useTranslations('trait')
  const card = actionCard(id)
  const effect = card.effect
  const own = game.mine?.actions.find(action => action.id === id)
  const phase = game.phase
  const me = game.players.find(player => player.id === view.me)
  const [target, setTarget] = useState<string | null>(null)
  const [trait, setTrait] = useState<Trait | null>(null)

  const needsTarget = effect.kind === 'swap' || effect.kind === 'reveal'
  const needsTrait = effect.kind === 'reveal'
  const targets = game.players.filter(player => !isOut(player) && player.id !== view.me)
  const targetPlayer = targets.find(player => player.id === target)
  const closed = TRAITS.filter(candidate => !targetPlayer?.open[candidate])

  if (own?.used) return <p className="m-0 text-center font-600">{t('used')}</p>
  if (me && isOut(me)) return <p className="m-0 text-center text-muted">{t('exiledNoPlay')}</p>
  const votingOnly = effect.kind === 'doubleVote' || effect.kind === 'cancelVote'
  if (votingOnly && phase.kind !== 'vote') return <p className="m-0 text-center text-muted">{t('onlyVoting')}</p>
  const myTurn = phase.kind === 'reveal' && phase.speaker === view.me
  if (!votingOnly && !(myTurn || phase.kind === 'discuss' || phase.kind === 'vote')) return <p className="m-0 text-center text-muted">{t('notNow')}</p>

  const ready = !needsTarget || (target !== null && (!needsTrait || trait !== null))
  const confirm = () => {
    void room.act({ type: 'useAction', card: id, target: needsTarget ? (target ?? undefined) : undefined, trait: needsTrait ? (trait ?? undefined) : undefined })
    onClose()
  }

  return (
    <div className="grid gap-3">
      {needsTarget && (
        <div className="grid gap-2">
          <span className="label text-muted">{t('pickTarget')}</span>
          {targets.map(player => (
            <button
              key={player.id}
              type="button"
              aria-pressed={target === player.id}
              className="btn"
              data-tone={target === player.id ? 'primary' : undefined}
              data-size="dense"
              onClick={() => {
                setTarget(player.id)
                setTrait(null)
              }}
            >
              {target === player.id && <Icon name="check" />}
              {player.name}
            </button>
          ))}
        </div>
      )}
      {needsTrait && target && (
        <div className="grid gap-2">
          <span className="label text-muted">{t('pickTrait', { name: playerName(game, target) })}</span>
          <div className="grid grid-cols-2 gap-2">
            {closed.map(candidate => (
              <button key={candidate} type="button" aria-pressed={trait === candidate} className="btn" data-tone={trait === candidate ? 'primary' : undefined} data-size="dense" onClick={() => setTrait(candidate)}>
                {traitName(candidate)}
              </button>
            ))}
          </div>
        </div>
      )}
      <HoldBlock tone="danger" disabled={!ready || room.busy} onConfirm={confirm}>
        {t('holdToUse')}
      </HoldBlock>
    </div>
  )
}
