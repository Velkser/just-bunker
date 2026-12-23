'use client'

import { Tabs } from '@justanarthur/modo-ui'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { catastropheCard, eventCard, threatCard } from '../content/decks.ts'
import { ROUNDS } from '../game/GameState.ts'
import type { GameView, View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { CardSheet } from './CardSheet.tsx'
import { Coach } from './Coach.tsx'
import { Hand } from './Hand.tsx'
import { BUZZ, buzz } from './haptics.ts'
import { NowBar } from './NowBar.tsx'
import { PhoneFinale } from './PhoneFinale.tsx'
import { PhoneLog } from './PhoneLog.tsx'
import { ThemeSwitch } from './ThemeSwitch.tsx'
import { LocaleSwitch } from './LocaleSwitch.tsx'
import type { Theme } from '../theme/Theme.ts'
import { PhoneScene } from './PhoneScene.tsx'
import { PhoneTable } from './PhoneTable.tsx'
import { type Picked, revealRule } from './phoneKit.ts'
import { useText } from './useText.ts'
import { VoteSheet } from './VoteSheet.tsx'
import { WillFlow } from './WillFlow.tsx'

type Tab = 'dossier' | 'table' | 'log'

/** Haptics for the moments only this phone feels: its turn, a card opened by someone else. */
function usePhoneBuzz(view: View, game: GameView) {
  const turn = game.phase.kind === 'reveal' && game.phase.speaker === view.me
  const wasTurn = useRef(turn)
  const revealed = game.mine?.revealed.length ?? 0
  const wasRevealed = useRef(revealed)
  useEffect(() => {
    if (turn && !wasTurn.current) buzz(BUZZ.turn)
    wasTurn.current = turn
  }, [turn])
  useEffect(() => {
    if (revealed > wasRevealed.current && !turn) buzz(BUZZ.opened)
    wasRevealed.current = revealed
  }, [revealed, turn])
}

/** The phone in a game: round strip, radio, the scene, then the hand and the "now" bar pinned to the bottom. */
export function PhoneGame({ view, game, room, code, theme }: { view: View; game: GameView; room: RoomView; code: string; theme: Theme }) {
  const t = useTranslations('phone')
  const text = useText()
  const [tab, setTab] = useState<Tab>('dossier')
  const [picked, setPicked] = useState<Picked | null>(null)
  const [voting, setVoting] = useState(false)
  const [radioOpen, setRadioOpen] = useState(true)
  usePhoneBuzz(view, game)

  // A ballot left open must not pop up again for the next vote.
  const phaseKind = game.phase.kind
  useEffect(() => {
    if (phaseKind !== 'vote') setVoting(false)
    // These two are answered in the dossier, and only while the clock runs.
    if (phaseKind === 'choice' || phaseKind === 'defence') setTab('dossier')
  }, [phaseKind])

  const phase = game.phase
  const rule = revealRule(view, game)
  const decided = phase.kind === 'finale' || phase.kind === 'over'
  // The round is over by the defence: its news would only push the choice off the screen.
  const event = game.event && !decided && phase.kind !== 'defence' ? eventCard(game.event) : null

  if (phase.kind === 'exile' && phase.seat === view.me) return <WillFlow view={view} game={game} phase={phase} room={room} />

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <header className="flex h-10 items-center justify-between gap-3 px-4 pt-[env(safe-area-inset-top)]">
        <span className="label">{t('round', { round: game.round, total: ROUNDS })}</span>
        <span className="flex gap-1" aria-hidden>
          {Array.from({ length: ROUNDS }, (_, index) => (
            <span
              key={index}
              className="h-3 w-6 rounded-[4px] border-2 border-[var(--card-edge)]"
              style={{ background: index < game.rooms.length ? 'var(--stock-room)' : 'transparent', borderStyle: index < game.rooms.length ? 'solid' : 'dashed' }}
            />
          ))}
        </span>
        <span className="mono text-[13px] text-muted">{code}</span>
      </header>

      {event && (
        <section className="px-4 pb-2" aria-label={t('radio')}>
        <button type="button" aria-expanded={radioOpen} onClick={() => setRadioOpen(open => !open)} className="w-full rounded-[14px] border-2 border-[var(--card-edge)] px-3 py-2 text-left font-serif text-[17px] text-[#17140e]" style={{ background: 'var(--stock-event)' }}>
          <span className="label block opacity-85">{t('radio')}</span>
          <span className={`block font-600 ${radioOpen ? '' : 'truncate'}`}>{text(event.title)}</span>
          {radioOpen && <span className="mt-1 block text-[15px] font-400 italic leading-[1.4]">{text(event.text)}</span>}
        </button>
      </section>
      )}

      <section className="px-4 pb-2" aria-label={t('threats')}>
        <p className="m-0 text-[14px] leading-[1.35]">
          <span className="label mr-2 text-muted">{t('threats')}</span>
          {catastropheCard(game.catastrophe).threats.map((id, index) => (
            <span key={id} className={`sticker mr-1 ${game.threats.includes(id) ? '' : 'opacity-60'}`} data-tone={game.threats.includes(id) ? 'accent' : undefined}>
              {game.threats.includes(id) ? text(threatCard(id).text).split(':')[0] : index + 1 + '?'}
            </span>
          ))}
        </p>
      </section>

      <div className="px-4 pb-3">
        <Tabs value={tab} onValueChange={value => setTab(value as Tab)}>
          <Tabs.List>
            <Tabs.Item value="dossier" label={t('tabs.dossier')} />
            <Tabs.Item value="table" label={t('tabs.table')} />
            <Tabs.Item value="log" label={t('tabs.log')} />
          </Tabs.List>
        </Tabs>
      </div>

      <div className="flex-1 px-4 pb-4">
        {tab === 'dossier' && (
          <div className="grid gap-4">
            {game.mine?.saboteur && !decided && (
              <section className="panel grid gap-1 border-accent p-4">
                <h2 className="title m-0 text-[20px]">{t('saboteurTitle')}</h2>
                <p className="m-0 text-[15px]">{t('saboteurText')}</p>
              </section>
            )}
            {decided ? <PhoneFinale view={view} game={game} room={room} /> : <PhoneScene view={view} game={game} room={room} />}
            {game.round === 1 && !decided && <Coach />}
          </div>
        )}
        {tab === 'table' && <PhoneTable view={view} game={game} onPick={setPicked} />}
        {tab === 'log' && <PhoneLog game={game} />}
        {tab === 'log' && (
          <div className="flex flex-wrap gap-2 px-4 py-4">
            <ThemeSwitch current={theme} />
            <LocaleSwitch />
          </div>
        )}
      </div>

      {!decided && tab === 'dossier' && <Hand game={game} code={code} onPick={setPicked} />}
      <div className="sticky bottom-0 z-20 bg-ground">
        <NowBar view={view} game={game} room={room} rule={rule} onReveal={() => rule.first && setPicked({ deck: rule.first, id: game.mine!.character[rule.first], trait: rule.first })} onVote={() => setVoting(true)} />
      </div>

      <CardSheet picked={picked} onClose={() => setPicked(null)} view={view} game={game} room={room} rule={rule} />
      {phase.kind === 'vote' && <VoteSheet key={`${game.votes.length}:${phase.attempt}`} open={voting} onClose={() => setVoting(false)} view={view} game={game} phase={phase} room={room} />}
    </div>
  )
}
