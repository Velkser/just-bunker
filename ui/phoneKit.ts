import type { Trait } from '../content/Card.ts'
import { TRAITS } from '../content/Card.ts'
import type { Deck } from '../content/paper.ts'
import type { GameView, PlayerView, View } from '../game/viewFor.ts'

/** A card the player tapped: what to show in the sheet, and whether it is theirs to play. */
export type Picked = { deck: Deck; id: string; trait?: Trait; readonly?: boolean }

export const playerName = (game: GameView, id: string) => game.players.find(player => player.id === id)?.name ?? '?'

export const isOut = (player: PlayerView) => player.exiledInRound !== null

/** The newest open card of a player: open cards keep the order they were opened in. */
export function newestOpen(player: PlayerView): { trait: Trait; id: string } | null {
  const traits = Object.keys(player.open) as Trait[]
  const trait = traits.at(-1)
  return trait ? { trait, id: player.open[trait]! } : null
}

export type RevealRule = {
  allowed: (trait: Trait) => boolean
  /** Why a card can not be opened now (a key of `sheet`), or null when it can or is already open. */
  reason: (trait: Trait) => 'notYourTurn' | 'alreadyRevealed' | 'professionFirst' | null
  /** The first card the player may open now. */
  first: Trait | null
}

export function revealRule(view: View, game: GameView): RevealRule {
  const mine = game.mine
  const phase = game.phase
  const myTurn = phase.kind === 'reveal' && phase.speaker === view.me
  const mustProfession = game.round === 1 && !mine?.revealed.includes('profession')
  const canReveal = myTurn && !phase.hasRevealed
  const allowed = (trait: Trait) => canReveal && !mine?.revealed.includes(trait) && (!mustProfession || trait === 'profession')
  return {
    allowed,
    reason: trait => {
      if (mine?.revealed.includes(trait) || allowed(trait)) return null
      if (!myTurn) return 'notYourTurn'
      if (phase.hasRevealed) return 'alreadyRevealed'
      return 'professionFirst'
    },
    first: TRAITS.find(allowed) ?? null,
  }
}
