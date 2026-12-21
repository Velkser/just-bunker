/** The rubber stamp on a personal file: ADMITTED or REFUSED. */
export function Stamp({ kind, children }: { kind: 'admit' | 'refuse'; children: string }) {
  const color = kind === 'admit' ? 'text-lamp border-lamp' : 'text-stamp border-stamp'
  return (
    <span className={`stamp-land inline-block rotate-[-6deg] border-3 rounded-md px-2 py-0.5 stencil text-sm ${color}`}>
      {children}
    </span>
  )
}
