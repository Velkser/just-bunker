import presetModoUi, { modoUiContent } from '@justanarthur/modo-ui/unocss'
import { defineConfig, presetWind4 } from 'unocss'

export default defineConfig({
  presets: [presetWind4(), presetModoUi()],
  content: {
    inline: [modoUiContent],
    filesystem: ['app/**/*.tsx', 'ui/**/*.tsx'],
  },
  theme: {
    colors: {
      ground: 'var(--ground)',
      surface: 'var(--surface)',
      ink: 'var(--ink)',
      muted: 'var(--muted)',
      accent: 'var(--accent)',
      'accent-ink': 'var(--accent-ink)',
      ok: 'var(--ok)',
      edge: 'var(--edge)',
    },
    font: {
      display: 'var(--font-oswald), Impact, sans-serif',
      sans: 'var(--font-onest), system-ui, sans-serif',
      serif: 'var(--font-serif), Georgia, serif',
      mono: 'var(--font-plex), ui-monospace, monospace',
    },
  },
  shortcuts: {
    label: 'font-sans font-800 uppercase tracking-[0.08em] text-[12px] leading-none',
    display: 'font-display font-700 uppercase leading-[0.95] tracking-[0.01em] text-balance',
    title: 'font-display font-600 uppercase leading-[1.05] text-balance',
  },
})
