/** The pressed verdict: Oswald caps at -6deg, a second ink layer off register, it lands with a press. */
export function Stamp({ children, size, land = false }: { children: string; size?: number; land?: boolean }) {
  return (
    <span
      className="stamp"
      data-text={children}
      data-sm={size === undefined || size <= 48 ? 'true' : undefined}
      data-land={land || undefined}
      style={size ? ({ '--stamp-size': `${size}px` } as React.CSSProperties) : undefined}
    >
      {children}
    </span>
  )
}
