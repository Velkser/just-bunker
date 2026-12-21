'use client'

import { useTranslations } from 'next-intl'
import { TRAITS } from '../content/Card.ts'
import { catastropheCard, eventCard, goalCard, roomCard, threatCard, traitCard } from '../content/decks.ts'
import { BUNKER_SEATS, ROUNDS } from '../game/GameState.ts'
import type { GameView, PlayerView } from '../game/viewFor.ts'
import { Stamp } from './Stamp.tsx'
import { Timer } from './Timer.tsx'
import { useText } from './useText.ts'

type Props = {
  game: GameView
  clockOffset: number
  onExpire?: () => void
  /** The shared screen: read from across the room, dark. */
  big?: boolean
}

/** The table everyone sees: the world, the files of every player with their open cards, the current phase. */
export function TableBoard({ game, clockOffset, onExpire, big = false }: Props) {
  const t = useTranslations()
  const text = useText()
  const catastrophe = catastropheCard(game.catastrophe)
  const event = eventCard(game.event)
  const name = (id: string) => game.players.find(player => player.id === id)?.name ?? '?'
  const panel = big ? 'bg-nightpanel' : 'bg-file'
  const phase = game.phase

  return (
    <div className={`grid gap-4 ${big ? 'lg:grid-cols-[1fr_2fr] text-lg' : ''}`}>
      <section className="grid gap-3 content-start">
        <div className={`${panel} rounded-xl p-4`}>
          <p className="stencil text-xs opacity-60">
            {t('table.round', { round: game.round, total: ROUNDS })} · {t('table.seats', { seats: BUNKER_SEATS })}
          </p>
          <h2 className={`${big ? 'text-4xl' : 'text-2xl'} font-800 leading-tight mt-1`}>{text(catastrophe.title)}</h2>
          <p className="mt-2 opacity-80">{text(catastrophe.description)}</p>
        </div>

        <div className={`${panel} rounded-xl p-4 border-l-6 border-signal`}>
          <p className="stencil text-xs opacity-60">{t('table.radio')}</p>
          <p className="font-700 mt-1">{text(event.title)}</p>
          <p className="opacity-80">{text(event.text)}</p>
        </div>

        <div className={`${panel} rounded-xl p-4`}>
          <p className="stencil text-xs opacity-60">{t('table.rooms', { open: game.rooms.length, total: ROUNDS })}</p>
          <ul className="mt-2 grid gap-1">
            {game.rooms.map(id => (
              <li key={id}>{text(roomCard(id).text)}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid gap-3 content-start">
        <PhaseBanner game={game} clockOffset={clockOffset} onExpire={onExpire} big={big} name={name} />
        <div className={`grid gap-3 ${big ? 'md:grid-cols-2 xl:grid-cols-3' : ''}`}>
          {game.players.map(player => (
            <PlayerFile key={player.id} player={player} game={game} big={big} />
          ))}
        </div>
        {(phase.kind === 'finale' || phase.kind === 'over') && (
          <div className={`${panel} rounded-xl p-4 grid gap-3`}>
            <h3 className="text-xl font-800">
              {phase.result.bunkerSurvives ? t('finale.held') : t('finale.fell')}
            </h3>
            <ul className="grid gap-1">
              {phase.result.threats.map(threat => (
                <li key={threat.id} className={threat.covered ? '' : 'text-stamp'}>
                  {threat.covered ? '✓' : '✗'} {text(threatCard(threat.id).text)}
                </li>
              ))}
            </ul>
            <table className="w-full text-left tabular-nums">
              <thead className="stencil text-xs opacity-60">
                <tr>
                  <th className="py-1">{t('finale.player')}</th>
                  <th>{t('finale.base')}</th>
                  <th>{t('finale.goal')}</th>
                  <th>{t('finale.bonus')}</th>
                  <th>{t('finale.total')}</th>
                </tr>
              </thead>
              <tbody>
                {phase.result.scores.map(score => (
                  <tr key={score.seat} className={phase.result.winners.includes(score.seat) ? 'font-800' : ''}>
                    <td className="py-1">
                      {name(score.seat)} {phase.result.winners.includes(score.seat) ? '★' : ''}
                    </td>
                    <td>{score.base}</td>
                    <td>{score.goalPoints}</td>
                    <td>{score.eventBonus}</td>
                    <td>{score.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {phase.kind === 'over' && <p className="whitespace-pre-line leading-relaxed">{phase.epilogue}</p>}
          </div>
        )}
      </section>
    </div>
  )
}

function PhaseBanner({
  game,
  clockOffset,
  onExpire,
  big,
  name,
}: Props & { name: (id: string) => string }) {
  const t = useTranslations()
  const phase = game.phase
  const timer = 'deadline' in phase && (
    <Timer deadline={phase.deadline} clockOffset={clockOffset} onExpire={onExpire} className={big ? 'text-6xl' : 'text-3xl'} />
  )
  const lastVote = game.votes.at(-1)

  const line = (() => {
    switch (phase.kind) {
      case 'reveal':
        return t('phase.reveal', { name: name(phase.speaker) })
      case 'discuss':
        return t('phase.discuss')
      case 'vote':
        return t('phase.vote', { voted: phase.voted.length, total: game.players.length })
      case 'tiebreak':
        return t('phase.tiebreak', { names: phase.candidates.map(name).join(', ') })
      case 'exile':
        return t('phase.exile', { name: name(phase.seat) })
      case 'finale':
        return t('phase.finale')
      case 'over':
        return t('phase.over')
    }
  })()

  return (
    <div className="rounded-xl overflow-hidden">
      <div className="hazard h-2" />
      <div className={`flex items-center justify-between gap-4 p-4 ${big ? 'bg-nightpanel' : 'bg-ink text-file'}`}>
        <p className={`${big ? 'text-3xl' : 'text-lg'} font-800 leading-tight`}>{line}</p>
        {timer}
      </div>
      {lastVote && lastVote.round === game.round && phase.kind !== 'vote' && Object.keys(lastVote.tally).length > 0 && (
        <div className={`p-4 ${big ? 'bg-night' : 'bg-file'} grid gap-1`}>
          <p className="stencil text-xs opacity-60">{t('table.lastVote')}</p>
          {Object.entries(lastVote.tally)
            .sort((a, b) => b[1] - a[1])
            .map(([seat, votes]) => (
              <p key={seat} className="flex justify-between tabular-nums">
                <span>
                  {name(seat)}{' '}
                  <span className="opacity-60 text-sm">
                    ← {Object.entries(lastVote.ballots).filter(([, target]) => target === seat).map(([voter]) => name(voter)).join(', ')}
                  </span>
                </span>
                <span className="font-800">{votes}</span>
              </p>
            ))}
          {lastVote.byLot && <p className="text-stamp font-700">{t('table.byLot')}</p>}
        </div>
      )}
    </div>
  )
}

function PlayerFile({ player, game, big }: { player: PlayerView; game: GameView; big: boolean }) {
  const t = useTranslations()
  const text = useText()
  const out = player.exiledInRound !== null
  const decided = game.phase.kind === 'finale' || game.phase.kind === 'over'
  const speaking = game.phase.kind === 'reveal' && game.phase.speaker === player.id
  return (
    <article
      className={`relative rounded-xl p-4 ${big ? 'bg-nightpanel' : 'bg-file'} ${out ? 'opacity-75' : ''} ${speaking ? 'outline outline-3 outline-signal' : ''}`}
    >
      <header className="flex items-start justify-between gap-2">
        <h3 className={`${big ? 'text-2xl' : 'text-lg'} font-800`}>{player.name}</h3>
        {out && <Stamp kind="refuse">{t('stamp.refused')}</Stamp>}
        {decided && !out && <Stamp kind="admit">{t('stamp.admitted')}</Stamp>}
      </header>
      <dl className={`mt-2 grid gap-1 ${big ? 'text-lg' : 'text-sm'}`}>
        {TRAITS.map(trait => {
          const card = player.open[trait]
          return (
            <div key={trait} className={`grid gap-2 ${big ? 'grid-cols-[9rem_1fr]' : 'grid-cols-[6.5rem_1fr]'}`}>
              <dt className="opacity-60">{t(`trait.${trait}`)}</dt>
              <dd className={card ? '' : 'opacity-40'}>{card ? text(traitCard(trait, card).text) : '— — —'}</dd>
            </div>
          )
        })}
      </dl>
      {player.goal && (
        <p className="mt-2 text-sm">
          <span className="opacity-60">{t('table.goal')}: </span>
          {text(goalCard(player.goal).text)}
        </p>
      )}
      {!decided && (
        <p className="mt-2 text-xs opacity-60">{t('table.actionsLeft', { count: player.actionsLeft })}</p>
      )}
    </article>
  )
}
