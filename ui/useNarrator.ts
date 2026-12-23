'use client'

import { useTranslations } from 'next-intl'
import type { Trait } from '../content/Card.ts'
import { actionCard, catastropheCard, eventCard, roomCard, threatCard } from '../content/decks.ts'
import type { LogEntry, VoteRecord } from '../game/GameState.ts'
import type { GameView, LogEntryView } from '../game/viewFor.ts'
import { playerName } from './phoneKit.ts'
import { useOutcomes } from './useOutcomes.ts'
import { useText } from './useText.ts'

type RevealEntry = Extract<LogEntry, { kind: 'reveal' }>
export type Line = { round: number; line: string }

/** Says what happened, in the page's language: to `me` in the second person, to everyone else (and the table, `me` null) in the third. */
export function useNarrator(game: GameView, me: string | null) {
  const t = useTranslations('announce')
  const traitName = useTranslations('trait')
  const text = useText()
  const outcomes = useOutcomes()
  const threatName = (id: string) => text(threatCard(id).text).split(':')[0]!
  const name = (id: string) => (id === me ? t('youShort') : playerName(game, id))
  const form = (id: string, you: 'youAcc' | 'youDat' | 'youIns') => (id === me ? t(you) : playerName(game, id))

  const opened = (id: string, trait: Trait) => t('opened', { owner: id === me ? t('ownerYou') : t('ownerOther', { name: playerName(game, id) }), trait: traitName(trait) })

  const action = (entry: Extract<LogEntry, { kind: 'action' }>) => {
    const card = actionCard(entry.card)
    const actor = entry.seat === me ? t('youNom') : playerName(game, entry.seat)
    const base = { actor, card: text(card.title) }
    const target = (you: 'youAcc' | 'youIns') => {
      if (!entry.target) throw new Error(`action ${entry.card} logged without a target`)
      return form(entry.target, you)
    }
    switch (card.effect.kind) {
      case 'reveal':
        return t('actReveal', { ...base, target: target('youAcc'), trait: traitName(entry.trait!) })
      case 'swap':
        return t('actSwap', { ...base, target: target('youIns'), trait: traitName(card.effect.trait) })
      case 'shuffle':
        return t('actShuffle', { ...base, trait: traitName(card.effect.trait) })
      case 'doubleVote':
        return t('actDouble', base)
      case 'cancelVote':
        return t('actCancel', base)
      case 'steal':
        return t('actSteal', { ...base, target: playerName(game, entry.target!) })
      case 'immunity':
        return t('actImmunity', base)
      case 'probe':
        return t(entry.answer ? 'actProbeYes' : 'actProbeNo', { ...base, target: playerName(game, entry.target!), threat: threatName(entry.threat!) })
      case 'swapRoom':
        return t('actSwapRoom', { ...base, from: text(roomCard(entry.rooms!.from).text), to: text(roomCard(entry.rooms!.to).text) })
    }
  }

  const will = (entry: Extract<LogEntry, { kind: 'will' }>) => {
    const actor = entry.seat === me ? t('youNom') : playerName(game, entry.seat)
    if (entry.card) return t('willGive', { actor, card: text(actionCard(entry.card).title), to: form(entry.to, 'youDat') })
    return t('willKnock', { actor, opened: opened(entry.to, entry.trait!) })
  }

  const reveal = (group: RevealEntry[]) => {
    const first = group[0]!
    if (first.cause === 'round1') return t('round1', { trait: traitName(first.trait) })
    if (first.cause === 'event') {
      const list = group.map(entry => `${name(entry.seat)} · ${traitName(entry.trait)}`).join(', ')
      return t('event', { title: text(eventCard(first.event!).title), list })
    }
    if (first.cause === 'spy') return first.seat === me ? t('spyMine', { trait: traitName(first.trait) }) : t('spy', { name: playerName(game, first.seat), trait: traitName(first.trait) })
    return first.seat === me ? t('timeoutMine', { trait: traitName(first.trait) }) : t('timeout', { name: playerName(game, first.seat), trait: traitName(first.trait) })
  }

  const round = (entry: Extract<LogEntry, { kind: 'round' }>) => {
    const opened = catastropheCard(game.catastrophe).threats[entry.round - 1]
    const threat = opened ? text(threatCard(opened).text) : null
    if (!entry.event) return threat ? t('roundThreat', { round: entry.round, threat }) : t('round', { round: entry.round })
    const event = eventCard(entry.event)
    const radio = { round: entry.round, title: text(event.title), text: text(event.text) }
    return threat ? t('roundThreatEvent', { ...radio, threat }) : t('roundEvent', radio)
  }

  const choice = (entry: Extract<LogEntry, { kind: 'choice' }>) => {
    const effect = eventCard(entry.event).effect
    if (effect.kind !== 'choice') throw new Error(`event ${entry.event} asks nothing`)
    return t(entry.answer === 'yes' ? 'choiceYes' : 'choiceNo', { question: text(effect.question), what: outcomes(effect[entry.answer], entry.gamble) })
  }

  /** null when another line already says it: a spy shows up as the card it opened. */
  const say = (entry: Exclude<LogEntryView, { kind: 'reveal' }>): string | null => {
    switch (entry.kind) {
      case 'action':
        return action(entry)
      case 'will':
        return will(entry)
      case 'round':
        return round(entry)
      case 'choice':
        return choice(entry)
      case 'outside':
        return entry.did === 'spy' ? null : t(entry.did === 'secret' ? 'outsideSecret' : entry.did === 'supply' ? 'outsideSupply' : 'outsideStorm')
    }
  }

  /** One line per entry, except that the cards a single event or round opened for everyone read as one. */
  const entries = (list: LogEntryView[]): Line[] => {
    const lines: Line[] = []
    for (let i = 0; i < list.length; i++) {
      const entry = list[i]!
      if (entry.kind === 'reveal') {
        const group = [entry]
        while (entry.cause === 'round1' || entry.cause === 'event') {
          const following = list[i + 1]
          if (following?.kind !== 'reveal' || following.cause !== entry.cause || following.event !== entry.event || following.round !== entry.round) break
          group.push(following)
          i++
        }
        lines.push({ round: entry.round, line: reveal(group) })
      } else {
        const line = say(entry)
        if (line) lines.push({ round: entry.round, line })
      }
    }
    return lines
  }

  const vote = (record: VoteRecord): Line => {
    const votes = (id: string) => record.tally[id] ?? 0
    const lot = record.byLot ? ` ${t('byLot')}` : ''
    const nobody = record.byLot && Object.keys(record.ballots).length === 0 ? `${t('voteNobody')} ` : ''
    const out = (line: string) => ({ round: record.round, line: `${nobody}${line}${lot}` })
    if (record.exiled) return out(record.exiled === me ? t('voteExileMe', { votes: votes(record.exiled) }) : t('voteExile', { name: playerName(game, record.exiled), votes: votes(record.exiled) }))
    if (record.marked) return out(record.marked === me ? t('voteMarkMe', { votes: votes(record.marked) }) : t('voteMark', { name: playerName(game, record.marked), votes: votes(record.marked) }))
    const top = Math.max(...Object.values(record.tally))
    const leaders = Object.keys(record.tally).filter(id => record.tally[id] === top)
    if (leaders.length === 0) return out(t('voteCancelled'))
    return out(t('voteTie', { names: leaders.map(name).join(', ') }))
  }

  return { entries, vote }
}
