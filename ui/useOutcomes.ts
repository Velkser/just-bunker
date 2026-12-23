'use client'

import { useTranslations } from 'next-intl'
import type { Outcome } from '../content/Card.ts'

/** Says what a radio vote's answer brings. A gamble already rolled reads as what it came to. */
export function useOutcomes() {
  const t = useTranslations('outcome')
  const one = (outcome: Outcome, gamble?: 1 | -1) => {
    switch (outcome.kind) {
      case 'stock':
        return t(outcome.by > 0 ? 'stockUp' : 'stockDown')
      case 'gamble':
        return gamble ? t(gamble > 0 ? 'stockUp' : 'stockDown') : t('gamble')
      case 'discussSeconds':
        return t('discussSeconds', { seconds: outcome.seconds })
      default:
        return t(outcome.kind)
    }
  }
  /** The same outcome twice (two cards opened) is said once with its count. */
  return (outcomes: Outcome[], gamble?: 1 | -1) => {
    const lines = outcomes.map(outcome => one(outcome, gamble))
    return [...new Set(lines)].map(line => (lines.filter(other => other === line).length > 1 ? `${line} ×${lines.filter(other => other === line).length}` : line)).join(', ')
  }
}
