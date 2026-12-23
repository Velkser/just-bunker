import Anthropic from '@anthropic-ai/sdk'
import { getVercelOidcToken } from '@vercel/oidc'
import { TRAITS } from '../content/Card.ts'
import { catastropheCard, roomCard, threatCard, traitCard } from '../content/decks.ts'
import type { FinaleResult, Game } from '../game/GameState.ts'
import type { Locale } from '../i18n/locales.ts'

const LANGUAGE: Record<Locale, string> = { ru: 'Russian', sk: 'Slovak', en: 'English' }

const SYSTEM = `You narrate the ending of a party game about who got the last seats in a bunker.
You receive the facts of one game: the catastrophe, the bunker's rooms, the survivors' cards, the exiled players, and the threats the bunker faced with whether each was covered.
The outcome is already decided: never change who survived, which threats were covered, or whether the bunker held.
Write a short, funny epilogue (150 to 220 words) of what happened in the years inside, built on the concrete cards: professions, health, baggage, facts, hobbies.
Use the players' names. Give the exiled one line each about their fate outside, and use what they did for or against the bunker if the facts name it. If there was a saboteur, unmask them. End with one line on how it all turned out.
Plain prose in short paragraphs, no headings, no lists, no markdown.`

/** Tells the story of a finished game. The engine decided the outcome; the model only narrates it. */
export async function writeEpilogue(locale: Locale, game: Game, result: FinaleResult): Promise<string> {
  const text = (value: Record<Locale, string>) => value[locale]
  const describe = (player: Game['players'][number]) =>
    `${player.name}: ${TRAITS.map(trait => text(traitCard(trait, player.character[trait]).text)).join('; ')}`
  const catastrophe = catastropheCard(game.catastrophe)
  const nameOf = (id: string) => game.players.find(player => player.id === id)!.name
  const did = (kind: 'supply' | 'storm') => game.log.filter(entry => entry.kind === 'outside' && entry.did === kind).length

  const facts = [
    `Catastrophe: ${text(catastrophe.title)}. ${text(catastrophe.description)}`,
    `Rooms: ${game.rooms.map(id => text(roomCard(id).text)).join('; ')}`,
    `Survivors:\n${game.players.filter(player => player.exiledInRound === null).map(describe).join('\n')}`,
    `Exiled:\n${game.players.filter(player => player.exiledInRound !== null).map(describe).join('\n')}`,
    `Threats:\n${result.threats.map(threat => `${text(threatCard(threat.id).text)}: ${threat.covered ? 'covered' : 'NOT covered'}${threat.cards.length ? `, thanks to ${threat.cards.map(card => `${nameOf(card.seat)} (${text(traitCard(card.trait, game.players.find(player => player.id === card.seat)!.character[card.trait]).text)})`).join(' and ')}` : ''}`).join('\n')}`,
    ...(did('supply') || did('storm') ? [`From outside the exiled sent supplies ${did('supply')} times and raised a storm ${did('storm')} times.`] : []),
    ...(result.saboteur ? [`${nameOf(result.saboteur)} was a saboteur who wanted the bunker to fall.`] : []),
    `The bunker ${result.bunkerSurvives ? 'held' : 'fell'}.`,
  ].join('\n\n')

  // Vercel AI Gateway, authorised by the project's OIDC token; the token rotates, so it is read per call.
  const client = new Anthropic({ apiKey: await getVercelOidcToken(), baseURL: 'https://ai-gateway.vercel.sh' })
  const response = await client.messages.create({
    model: 'anthropic/claude-haiku-5.5',
    max_tokens: 16000,
    output_config: { effort: 'low' },
    system: SYSTEM,
    messages: [{ role: 'user', content: `Write the epilogue in ${LANGUAGE[locale]}.\n\n${facts}` }],
  })
  if (response.stop_reason !== 'end_turn') throw new Error(`epilogue stopped: ${response.stop_reason}`)
  const story = response.content.flatMap(block => (block.type === 'text' ? [block.text] : [])).join('\n').trim()
  if (!story) throw new Error('epilogue came back empty')
  return story
}
