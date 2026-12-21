import { mkdir } from 'node:fs/promises'
import { getVercelOidcToken } from '@vercel/oidc'
import sharp from 'sharp'
import { artCards, cardImagePath, PAPER, type ArtCard, type Deck } from '../content/paper.ts'

const STYLE =
  'Linocut screen-print illustration for a party game card: bold black ink shapes with rough carved edges and ink texture, off-white highlights, flat background of a single paper colour with subtle grain, no text, no letters, one centered subject with generous margin, comedic and friendly, simple readable shapes, gender-neutral figures.'
const ENDPOINT = 'https://ai-gateway.vercel.sh/v1/images/generations'
const CONCURRENCY = 4
const RETRIES = 2

const args = process.argv.slice(2)
const flag = (name: string) => args[args.indexOf(name) + 1]
const only = args.includes('--only') ? (flag('--only') as Deck) : null
const limit = args.includes('--limit') ? Number(flag('--limit')) : Infinity

const outFile = (card: ArtCard) => `public${cardImagePath(card.deck, card.id)}`
const prompt = (card: ArtCard) => `${STYLE} Paper colour: ${PAPER[card.deck]}. Subject: ${card.art}`

type GatewayImage = { data: { b64_json: string }[]; providerMetadata?: { gateway?: { cost?: string | number } } }

async function generate(card: ArtCard): Promise<number> {
  const token = await getVercelOidcToken()
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'recraft/recraft-v4.1-flash-v2', prompt: prompt(card), n: 1, size: '1024x1024' }),
  })
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`)
  const body = (await response.json()) as GatewayImage
  const png = Buffer.from(body.data[0]!.b64_json, 'base64')
  await mkdir(`public/cards/${card.deck}`, { recursive: true })
  await sharp(png).resize(512, 512).webp({ quality: 82 }).toFile(outFile(card))
  return Number(body.providerMetadata?.gateway?.cost ?? 0)
}

const todo: ArtCard[] = []
for (const card of artCards) {
  if (only && card.deck !== only) continue
  if (await Bun.file(outFile(card)).exists()) continue
  todo.push(card)
}
const queue = todo.slice(0, limit)
console.log(`${queue.length} to draw (${todo.length} missing)`)

let total = 0
const failed: string[] = []
async function worker() {
  for (let card = queue.shift(); card; card = queue.shift()) {
    for (let attempt = 0; ; attempt++) {
      try {
        const cost = await generate(card)
        total += cost
        console.log(`${card.deck}/${card.id} $${cost}`)
        break
      } catch (error) {
        if (attempt === RETRIES) {
          failed.push(`${card.deck}/${card.id}: ${error}`)
          break
        }
      }
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker))
console.log(`total $${total.toFixed(3)}`)
if (failed.length) throw new Error(`missing:\n${failed.join('\n')}`)
