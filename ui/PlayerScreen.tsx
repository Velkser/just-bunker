'use client'

import { Button, Input, Tabs } from '@justanarthur/modo-ui'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { TRAITS, type Trait } from '../content/Card.ts'
import { actionCard, goalCard, traitCard } from '../content/decks.ts'
import type { ClientAction } from '../game/Action.ts'
import { MIN_PLAYERS, ROUNDS } from '../game/GameState.ts'
import type { GameView, View } from '../game/viewFor.ts'
import { type RoomView, useRoomView } from '../realtime/useRoomView.ts'
import { LocaleSwitch } from './LocaleSwitch.tsx'
import { QrJoin } from './QrJoin.tsx'
import { TableBoard } from './TableBoard.tsx'
import { Timer } from './Timer.tsx'
import { useText } from './useText.ts'

/** A player's phone: take a seat, wait in the lobby, then play with your own file and the table. */
export function PlayerScreen({ code }: { code: string }) {
  const t = useTranslations()
  const room = useRoomView(code, false)
  const { view } = room

  return (
    <main className="mx-auto max-w-xl p-4 pb-16 grid gap-4">
      <header className="flex items-center justify-between">
        <Link href="/" className="stencil text-sm">
          {t('meta.title')}
        </Link>
        <span className="stencil text-sm tabular-nums">{code}</span>
        <LocaleSwitch />
      </header>
      {room.error && (
        <p role="alert" className="rounded-lg bg-stamp text-file px-3 py-2">
          {t.has(`errors.${room.error}`) ? t(`errors.${room.error}`) : t('errors.unknown')}
        </p>
      )}
      {!view ? (
        <p className="opacity-60">{t('common.loading')}</p>
      ) : !view.me ? (
        <JoinForm view={view} room={room} code={code} />
      ) : !view.game ? (
        <Lobby view={view} room={room} code={code} />
      ) : (
        <InGame view={view} game={view.game} room={room} />
      )}
    </main>
  )
}

function JoinForm({ view, room, code }: { view: View; room: RoomView; code: string }) {
  const t = useTranslations()
  const [name, setName] = useState('')
  if (view.game) {
    return (
      <section className="bg-file rounded-xl p-4 grid gap-3">
        <p>{t('join.started')}</p>
        <a className="underline" href={`/r/${code}/table`}>
          {t('join.watch')}
        </a>
      </section>
    )
  }
  return (
    <form
      className="bg-file rounded-xl p-4 grid gap-3"
      onSubmit={event => {
        event.preventDefault()
        void room.join(name)
      }}
    >
      <h1 className="text-2xl font-800">{t('join.title')}</h1>
      <p className="opacity-80">{t('join.lead', { count: view.seats.length })}</p>
      <Input value={name} onValueChange={setName} placeholder={t('join.name')} maxLength={24} autoFocus />
      <Button type="submit" disabled={room.busy || !name.trim()}>
        {t('join.submit')}
      </Button>
    </form>
  )
}

function Lobby({ view, room, code }: { view: View; room: RoomView; code: string }) {
  const t = useTranslations()
  const isHost = view.me === view.hostId
  const enough = view.seats.length >= MIN_PLAYERS
  return (
    <section className="grid gap-4">
      <div className="bg-file rounded-xl p-4 grid gap-2">
        <h1 className="text-2xl font-800">{t('lobby.title')}</h1>
        <ol className="grid gap-1">
          {view.seats.map((seat, i) => (
            <li key={seat.id} className="flex justify-between">
              <span>
                {i + 1}. {seat.name}
              </span>
              {seat.id === view.hostId && <span className="stencil text-xs opacity-60">{t('lobby.host')}</span>}
            </li>
          ))}
        </ol>
        <p className="text-sm opacity-70">{t('lobby.need', { min: MIN_PLAYERS })}</p>
        {isHost ? (
          <Button disabled={!enough || room.busy} onClick={() => void room.act({ type: 'start' })}>
            {t('lobby.start')}
          </Button>
        ) : (
          <p className="font-700">{t('lobby.waitHost')}</p>
        )}
      </div>
      <div className="bg-file rounded-xl p-4 grid gap-2 justify-items-center text-center">
        <p className="font-700">{t('lobby.invite')}</p>
        <QrJoin code={code} />
        <a className="underline text-sm" href={`/r/${code}/table`} target="_blank" rel="noreferrer">
          {t('lobby.openTable')}
        </a>
      </div>
    </section>
  )
}

function InGame({ view, game, room }: { view: View; game: GameView; room: RoomView }) {
  const t = useTranslations()
  const myTurn = game.phase.kind === 'reveal' && game.phase.speaker === view.me
  useBuzzOn(myTurn)

  return (
    <section className="grid gap-4">
      <ActionBar view={view} game={game} room={room} />
      <Tabs defaultValue="me">
        <Tabs.List>
          <Tabs.Item value="me" label={t('tabs.me')} />
          <Tabs.Item value="table" label={t('tabs.table')} />
        </Tabs.List>
        <Tabs.Panel value="me">
          <MyFile game={game} room={room} myTurn={myTurn} />
        </Tabs.Panel>
        <Tabs.Panel value="table">
          <TableBoard game={game} clockOffset={room.clockOffset} />
        </Tabs.Panel>
      </Tabs>
    </section>
  )
}

/** Vibrates once when it becomes this player's turn. */
function useBuzzOn(active: boolean) {
  const was = useRef(active)
  useEffect(() => {
    if (active && !was.current) navigator.vibrate?.([120, 60, 120])
    was.current = active
  }, [active])
}

/** What this phone can do right now, with the phase timer. */
function ActionBar({ view, game, room }: { view: View; game: GameView; room: RoomView }) {
  const t = useTranslations()
  const phase = game.phase
  const name = (id: string) => game.players.find(player => player.id === id)?.name ?? '?'
  const isHost = view.me === view.hostId
  const me = game.players.find(player => player.id === view.me)
  const act = (action: ClientAction) => void room.act(action)

  const timer = 'deadline' in phase && (
    <Timer deadline={phase.deadline} clockOffset={room.clockOffset} onExpire={room.tick} className="text-3xl" />
  )
  const skip = isHost && 'deadline' in phase && (
    <Button variant="ghost" size="compact" disabled={room.busy} onClick={() => act({ type: 'skip' })}>
      {t('bar.skip')}
    </Button>
  )

  const body = (() => {
    switch (phase.kind) {
      case 'reveal': {
        if (phase.speaker !== view.me) return <p>{t('phase.reveal', { name: name(phase.speaker) })}</p>
        return (
          <div className="grid gap-2">
            <p className="text-xl font-800">{phase.hasRevealed ? t('bar.speak') : t('bar.revealOne')}</p>
            {game.round === 1 && !phase.hasRevealed && <p className="text-sm">{t('bar.professionFirst')}</p>}
            <Button variant="secondary" disabled={room.busy || !phase.hasRevealed} onClick={() => act({ type: 'endTurn' })}>
              {t('bar.endTurn')}
            </Button>
          </div>
        )
      }
      case 'discuss':
        return <p>{t('phase.discuss')}</p>
      case 'tiebreak':
        return <p>{t('phase.tiebreak', { names: phase.candidates.map(name).join(', ') })}</p>
      case 'vote': {
        const options = phase.candidates.filter(id => id !== view.me)
        return (
          <div className="grid gap-2">
            <p className="text-xl font-800">
              {phase.attempt === 2 ? t('bar.revote') : t('bar.vote')}
              {me?.exiledInRound !== null && me ? ` ${t('bar.fromBehindDoor')}` : ''}
            </p>
            <div className="grid gap-2">
              {options.map(id => (
                <Button
                  key={id}
                  variant={phase.myBallot === id ? 'destructive' : 'secondary'}
                  disabled={room.busy}
                  onClick={() => act({ type: 'vote', target: id })}
                >
                  {name(id)}
                </Button>
              ))}
            </div>
            <p className="text-sm opacity-70">{t('phase.vote', { voted: phase.voted.length, total: game.players.length })}</p>
          </div>
        )
      }
      case 'exile':
        if (phase.seat !== view.me) return <p>{t('phase.exile', { name: name(phase.seat) })}</p>
        return <Will game={game} room={room} willDone={phase.willDone} />
      case 'finale':
        return (
          <div className="grid gap-2">
            <p className="text-xl font-800">{phase.result.bunkerSurvives ? t('finale.held') : t('finale.fell')}</p>
            <Button variant="secondary" disabled={room.busy} onClick={() => void room.writeEpilogue()}>
              {room.busy ? t('finale.writing') : t('finale.tell')}
            </Button>
          </div>
        )
      case 'over':
        return <p className="text-xl font-800">{t('phase.over')}</p>
    }
  })()

  return (
    <div className="rounded-xl overflow-hidden">
      <div className="hazard h-2" />
      <div className="bg-ink text-file p-4 grid gap-3">
        <div className="flex items-center justify-between">
          <span className="stencil text-xs opacity-70">{t('table.round', { round: game.round, total: ROUNDS })}</span>
          <div className="flex items-center gap-2">
            {skip}
            {timer}
          </div>
        </div>
        {body}
      </div>
    </div>
  )
}

/** The exiled player's will: hand an unused action card to someone, or knock and open one of their cards. */
function Will({ game, room, willDone }: { game: GameView; room: RoomView; willDone: boolean }) {
  const t = useTranslations()
  const text = useText()
  const alive = game.players.filter(player => player.exiledInRound === null)
  const [picked, setPicked] = useState('')
  const target = alive.some(player => player.id === picked) ? picked : (alive[0]?.id ?? '')
  const cards = game.mine?.actions.filter(action => !action.used) ?? []
  const closed = TRAITS.filter(trait => !alive.find(player => player.id === target)?.open[trait])

  return (
    <div className="grid gap-2">
      <p className="text-xl font-800">{t('will.title')}</p>
      <p className="text-sm">{t('will.lead')}</p>
      {!willDone && (
        <>
          <select className="rounded-md p-2 text-ink" value={target} onChange={event => setPicked(event.target.value)}>
            {alive.map(player => (
              <option key={player.id} value={player.id}>
                {player.name}
              </option>
            ))}
          </select>
          {cards.map(card => (
            <Button
              key={card.id}
              variant="secondary"
              disabled={room.busy}
              onClick={() => void room.act({ type: 'will', will: { kind: 'give', card: card.id, to: target } })}
            >
              {t('will.give', { card: text(actionCard(card.id).title) })}
            </Button>
          ))}
          <div className="flex flex-wrap gap-2">
            {closed.map(trait => (
              <Button
                key={trait}
                variant="secondary"
                size="compact"
                disabled={room.busy}
                onClick={() => void room.act({ type: 'will', will: { kind: 'knock', target, trait } })}
              >
                {t('will.knock', { trait: t(`trait.${trait}`) })}
              </Button>
            ))}
          </div>
        </>
      )}
      <Button variant="secondary" disabled={room.busy} onClick={() => void room.act({ type: 'endTurn' })}>
        {t('will.done')}
      </Button>
    </div>
  )
}

/** The player's own file: every card, open or closed, the action cards and the secret goal. */
function MyFile({ game, room, myTurn }: { game: GameView; room: RoomView; myTurn: boolean }) {
  const t = useTranslations()
  const text = useText()
  const mine = game.mine
  if (!mine) return null
  const phase = game.phase
  const canReveal = myTurn && phase.kind === 'reveal' && !phase.hasRevealed
  const mustProfession = game.round === 1 && !mine.revealed.includes('profession')

  return (
    <div className="grid gap-4 mt-3">
      <div className="bg-file rounded-xl p-4 grid gap-2">
        {TRAITS.map(trait => {
          const open = mine.revealed.includes(trait)
          const allowed = canReveal && !open && (!mustProfession || trait === 'profession')
          return (
            <button
              key={trait}
              type="button"
              disabled={!allowed || room.busy}
              onClick={() => void room.act({ type: 'reveal', trait })}
              className={`text-left rounded-lg p-3 border-2 ${open ? 'border-transparent bg-concrete/40' : 'border-dashed border-muted/50'} ${allowed ? 'border-solid border-signal bg-signal/15' : ''}`}
            >
              <span className="flex justify-between stencil text-xs opacity-70">
                <span>{t(`trait.${trait}`)}</span>
                <span>{open ? t('file.open') : allowed ? t('file.tapToOpen') : t('file.closed')}</span>
              </span>
              <span className="block mt-1 font-600">{text(traitCard(trait, mine.character[trait]).text)}</span>
            </button>
          )
        })}
      </div>

      <div className="bg-file rounded-xl p-4 grid gap-3">
        <p className="stencil text-xs opacity-70">{t('file.actions')}</p>
        {mine.actions.length === 0 && <p className="opacity-60">{t('file.noActions')}</p>}
        {mine.actions.map(action => (
          <ActionCardRow key={action.id} id={action.id} used={action.used} game={game} room={room} />
        ))}
      </div>

      <div className="bg-ink text-file rounded-xl p-4">
        <p className="stencil text-xs opacity-70">{t('file.goal')}</p>
        <p className="mt-1">{text(goalCard(mine.goal).text)}</p>
      </div>
    </div>
  )
}

function ActionCardRow({ id, used, game, room }: { id: string; used: boolean; game: GameView; room: RoomView }) {
  const t = useTranslations()
  const text = useText()
  const card = actionCard(id)
  const effect = card.effect
  const others = game.players.filter(player => player.exiledInRound === null && player.id !== room.view?.me)
  const [picked, setPicked] = useState('')
  // The list changes when someone is exiled: a pick that left it falls back to the first still in it.
  const target = others.some(player => player.id === picked) ? picked : (others[0]?.id ?? '')
  const [trait, setTrait] = useState<Trait>('health')
  const needsTarget = effect.kind === 'swap' || effect.kind === 'reveal'
  const targetPlayer = others.find(player => player.id === target)
  const closed = TRAITS.filter(candidate => !targetPlayer?.open[candidate])

  return (
    <div className={`rounded-lg p-3 border-2 border-ink/15 grid gap-2 ${used ? 'opacity-50' : ''}`}>
      <p className="font-800">{text(card.title)}</p>
      <p className="text-sm">{text(card.text)}</p>
      {!used && (
        <div className="flex flex-wrap gap-2 items-center">
          {needsTarget && (
            <select className="rounded-md p-2 bg-concrete" value={target} onChange={event => setPicked(event.target.value)}>
              {others.map(player => (
                <option key={player.id} value={player.id}>
                  {player.name}
                </option>
              ))}
            </select>
          )}
          {effect.kind === 'reveal' && (
            <select
              className="rounded-md p-2 bg-concrete"
              value={trait}
              onChange={event => setTrait(event.target.value as Trait)}
            >
              {closed.map(candidate => (
                <option key={candidate} value={candidate}>
                  {t(`trait.${candidate}`)}
                </option>
              ))}
            </select>
          )}
          <Button
            size="compact"
            disabled={room.busy}
            onClick={() =>
              void room.act({
                type: 'useAction',
                card: id,
                target: needsTarget ? target : undefined,
                trait: effect.kind === 'reveal' ? (closed.includes(trait) ? trait : closed[0]) : undefined,
              })
            }
          >
            {t('file.use')}
          </Button>
        </div>
      )}
    </div>
  )
}
