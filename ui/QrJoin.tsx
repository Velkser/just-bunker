'use client'

import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useState } from 'react'

/** A QR code for the room's phone page, built from the address the screen was opened at. */
export function QrJoin({ code, size = 180 }: { code: string; size?: number }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => setUrl(`${window.location.origin}/r/${code}`), [code])
  if (!url) return <div style={{ width: size, height: size }} />
  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div className="bg-file p-3 rounded-lg">
        <QRCodeSVG value={url} size={size} bgColor="#F3F0E8" fgColor="#16150F" />
      </div>
      <span className="text-xs opacity-70 break-all">{url}</span>
    </div>
  )
}
