'use client'

import { Sheet } from '@justanarthur/modo-ui'
import type { ReactNode } from 'react'

/** A bottom sheet from modo-ui with a hidden title, so screen readers name it. */
export function Pane({ open, onClose, title, children, tall = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; tall?: boolean }) {
  return (
    <Sheet open={open} onOpenChange={next => !next && onClose()}>
      <Sheet.Content popupClassName={tall ? 'h-[calc(100dvh-1rem)]' : ''} className="!gap-4 !p-4">
        <Sheet.Title className="sr-only">{title}</Sheet.Title>
        {children}
      </Sheet.Content>
    </Sheet>
  )
}
