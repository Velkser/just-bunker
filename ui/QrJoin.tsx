'use client'

import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useState } from 'react'

/** A QR code for the room's phone page, built from the address the screen was opened at. */
export function QrJoin({ code, size = 180, caption = true }: { code: string; size?: number; caption?: boolean }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => setUrl(`${window.location.origin}/r/${code}`), [code])
  if (!url) return <div style={{ width: size, height: size }} />
  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div className="p-3 rounded-[10px] border-2 border-[var(--edge)]" style={{ background: '#f7f2e6' }}>
        <QRCodeSVG value={url} size={size} bgColor="#f7f2e6" fgColor="#17140e" />
      </div>
      {caption && <span className="text-[14px] text-muted break-all max-w-[22ch] text-center">{url}</span>}
    </div>
  )
}
