'use client'

import { type IconName, useIcon } from '@justanarthur/modo-ui/lib/icon-context'

/** An icon from the set modo-ui already uses. */
export function Icon({ name, size = 18, strokeWidth = 2.5, className }: { name: IconName; size?: number; strokeWidth?: number; className?: string }) {
  const Glyph = useIcon(name)
  return <Glyph size={size} strokeWidth={strokeWidth} className={className} />
}
