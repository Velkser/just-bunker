'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { type CSSProperties, useState } from 'react'
import type { Card as CardData, Text, Trait } from '../content/Card.ts'
import { actionCard, catastropheCard, eventCard, goalCard, roomCard, threatCard, traitCard } from '../content/decks.ts'
import { cardImagePath, type Deck, PAPER } from '../content/paper.ts'
import { Icon } from './Icon.tsx'
import { Stamp } from './Stamp.tsx'
import { useText } from './useText.ts'

export type CardSize = 'hand' | 'sheet' | 'preview' | 'mini' | 'spot' | 'row'
export type CardFace = 'front' | 'back' | 'text'

export type CardRef = { deck: Deck; id: string }

type Content = { title: Text; text: Text | null }

/** What a card says: its title, and a longer line when it has one. */
export function cardContent({ deck, id }: CardRef): Content {
  switch (deck) {
    case 'action': {
      const card = actionCard(id)
      return { title: card.title, text: card.text }
    }
    case 'goal':
      return { title: goalCard(id).text, text: null }
    case 'catastrophe': {
      const card = catastropheCard(id)
      return { title: card.title, text: card.description }
    }
    case 'event': {
      const card = eventCard(id)
      return { title: card.title, text: card.text }
    }
    case 'threat':
      return { title: threatCard(id).text, text: null }
    case 'room':
      return { title: roomCard(id).text, text: null }
    default: {
      const card: CardData = traitCard(deck as Trait, id)
      return { title: card.text, text: null }
    }
  }
}

type CardProps = {
  deck: Deck
  /** Absent for a back: a closed card is never named. */
  id?: string
  size?: CardSize
  face?: CardFace
  /** The eye sticker: this card is open to the table. */
  open?: boolean
  /** The card that was just opened: an accent ring. */
  fresh?: boolean
  spent?: boolean
  dim?: boolean
  lift?: boolean
  /** Art only, no caption slab. */
  bare?: boolean
  /** A sticker burst on the corner: "x2", immunity. */
  badge?: string
  /** The player a goal is about: takes the place of {name} in its text. */
  about?: string
  /** Overrides the size's width; everything on the card scales from it. */
  width?: string
  className?: string
  style?: CSSProperties
}

/** The hero component: a 5:7 card, a full-bleed 1:1 linocut on category stock over a caption slab. */
export function Card({ deck, id, size = 'hand', face = 'front', open, fresh, spent, dim, lift, bare, badge, about, width, className = '', style }: CardProps) {
  const t = useTranslations()
  const translate = useText()
  const text = (value: Text) => translate(value).replace('{name}', about ?? '…')
  const [missing, setMissing] = useState(false)
  const label = t.has(`deck.${deck}`) ? t(`deck.${deck}`) : deck
  const paper = { '--paper': PAPER[deck], ...(width && { '--w': width }), ...style } as CSSProperties
  const common = {
    className: `card ${className}`,
    'data-size': size,
    'data-deck': deck,
    'data-lift': lift || undefined,
    'data-ring': fresh || undefined,
    'data-dim': dim || undefined,
    'data-spent': spent || undefined,
    style: paper,
  }

  if (face === 'back' || !id) {
    return (
      <div {...common} data-face="back" role="img" aria-label={label}>
        <span className="card-back-label">{label}</span>
      </div>
    )
  }

  const content = cardContent({ deck, id })
  const showText = size === 'sheet' || size === 'spot' || size === 'preview'
  // A card whose picture has not been drawn yet shows its words instead of an empty field.
  if (face === 'text' || (missing && showText && !bare)) {
    return (
      <div {...common} data-face="text" data-full="true">
        <span className="label">{label}</span>
        <p className="card-title">{text(content.title)}</p>
        {content.text && <p className="card-text">{text(content.text)}</p>}
      </div>
    )
  }

  return (
    <div {...common} data-bare={bare || undefined} data-full={showText || undefined}>
      <div className="card-art">
        {!missing && (
          <Image
            src={cardImagePath(deck, id)}
            alt={text(content.title)}
            width={512}
            height={512}
            sizes="(min-width: 1024px) 420px, 300px"
            unoptimized
            onError={() => setMissing(true)}
          />
        )}
      </div>
      <div className="card-slab">
        <span className="card-tab">{label}</span>
        <p className="card-title" aria-hidden={!missing}>{text(content.title)}</p>
        {showText && content.text && <p className="card-text">{text(content.text)}</p>}
      </div>
      <div className="sticker-slot">
        {open && (
          <span className="sticker round-sticker" role="img" aria-label={t('card.open')}>
            <Icon name="eye" strokeWidth={2.5} />
          </span>
        )}
        {badge && <span className="sticker" data-tone="accent">{badge}</span>}
      </div>
      {spent && (
        <div className="absolute inset-x-0 bottom-[34%] flex justify-center">
          <Stamp>{t('card.spent')}</Stamp>
        </div>
      )}
    </div>
  )
}

/** A card that turns over on a tap: the picture, then its full text on the stock. */
export function FlipCard({ deck, id, open, about }: { deck: Deck; id: string; open?: boolean; about?: string }) {
  const t = useTranslations()
  const [flipped, setFlipped] = useState(false)
  return (
    <button type="button" className="flip" data-flipped={flipped} aria-pressed={flipped} aria-label={t('card.flip')} onClick={() => setFlipped(value => !value)}>
      <span className="flip-inner">
        <span className="flip-face">
          <Card deck={deck} id={id} size="sheet" open={open} about={about} lift />
        </span>
        <span className="flip-face back">
          <Card deck={deck} id={id} size="sheet" face="text" about={about} lift />
        </span>
      </span>
    </button>
  )
}
