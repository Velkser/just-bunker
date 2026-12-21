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
      concrete: '#DAD6CC',
      file: '#F3F0E8',
      ink: '#16150F',
      muted: '#5F5B50',
      signal: '#F2B705',
      stamp: '#B3261E',
      lamp: '#2E6B3F',
      night: '#1B1A17',
      nightpanel: '#27251F',
    },
  },
  shortcuts: {
    hazard: 'bg-[repeating-linear-gradient(-45deg,#F2B705_0_14px,#16150F_14px_28px)]',
    stencil: 'uppercase tracking-[0.08em] font-800',
  },
})
