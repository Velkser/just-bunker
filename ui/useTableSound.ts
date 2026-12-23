'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { GameView } from '../game/viewFor.ts'

const KEY = 'bunker.sound'

type Synth = {
  /** A tone sliding from one pitch to another. */
  tone: (from: number, to: number, seconds: number, options?: { type?: OscillatorType; at?: number; gain?: number }) => void
  /** Filtered noise: static, a door, a rumble. */
  noise: (frequency: number, seconds: number, options?: { at?: number; gain?: number }) => void
}

function createSynth(context: AudioContext): Synth {
  const envelope = (at: number, seconds: number, gain: number) => {
    const node = context.createGain()
    const start = context.currentTime + at
    node.gain.setValueAtTime(0.0001, start)
    node.gain.exponentialRampToValueAtTime(gain, start + 0.02)
    node.gain.exponentialRampToValueAtTime(0.0001, start + seconds)
    node.connect(context.destination)
    return { node, start }
  }
  return {
    tone: (from, to, seconds, { type = 'triangle', at = 0, gain = 0.2 } = {}) => {
      const { node, start } = envelope(at, seconds, gain)
      const oscillator = context.createOscillator()
      oscillator.type = type
      oscillator.frequency.setValueAtTime(from, start)
      oscillator.frequency.exponentialRampToValueAtTime(to, start + seconds)
      oscillator.connect(node)
      oscillator.start(start)
      oscillator.stop(start + seconds)
    },
    noise: (frequency, seconds, { at = 0, gain = 0.25 } = {}) => {
      const { node, start } = envelope(at, seconds, gain)
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const source = context.createBufferSource()
      source.buffer = buffer
      const filter = context.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = frequency
      source.connect(filter).connect(node)
      source.start(start)
    },
  }
}

const SOUNDS = {
  siren: ({ tone }: Synth) => {
    for (const at of [0, 0.9]) tone(330, 660, 0.9, { type: 'sawtooth', at, gain: 0.06 })
  },
  radio: ({ tone, noise }: Synth) => {
    noise(1800, 0.7, { gain: 0.15 })
    tone(880, 880, 0.12, { at: 0.6, type: 'square', gain: 0.05 })
    tone(1175, 1175, 0.18, { at: 0.75, type: 'square', gain: 0.05 })
  },
  vote: ({ tone }: Synth) => {
    for (const at of [0, 0.22, 0.44]) tone(196, 185, 0.2, { at })
  },
  hatch: ({ tone, noise }: Synth) => {
    tone(120, 38, 0.9, { type: 'sine', gain: 0.5 })
    noise(240, 0.5, { gain: 0.5 })
    noise(3200, 0.12, { at: 0.75, gain: 0.12 })
  },
  threat: ({ tone }: Synth) => tone(98, 73, 1.4, { type: 'sawtooth', gain: 0.1 }),
  held: ({ tone }: Synth) => [262, 330, 392, 523].forEach((pitch, i) => tone(pitch, pitch, 0.5, { at: i * 0.16 })),
  fell: ({ tone, noise }: Synth) => {
    ;[330, 262, 196, 131].forEach((pitch, i) => tone(pitch, pitch * 0.97, 0.6, { at: i * 0.2 }))
    noise(160, 1.4, { at: 0.8, gain: 0.5 })
  },
  tick: ({ tone }: Synth) => tone(1400, 1200, 0.05, { type: 'square', gain: 0.04 }),
}

/** What the table sounds like now: changes of this key are the cues. */
function cueOf(game: GameView): { key: string; sound: keyof typeof SOUNDS } | null {
  const { phase } = game
  switch (phase.kind) {
    case 'choice':
      return { key: `choice:${game.round}`, sound: 'radio' }
    case 'reveal':
      return { key: `round:${game.round}`, sound: game.event ? 'radio' : 'siren' }
    case 'vote':
      return { key: `vote:${game.round}:${phase.attempt}:${game.votes.length}`, sound: 'vote' }
    case 'exile':
      return { key: `exile:${phase.seat}`, sound: 'hatch' }
    case 'defence':
      return { key: `threat:${phase.threat}`, sound: 'threat' }
    case 'finale':
    case 'over':
      return { key: 'verdict', sound: phase.result.bunkerSurvives ? 'held' : 'fell' }
    default:
      return null
  }
}

/** The shared screen's sounds, made on the spot. Off until someone turns them on: a browser only plays after a tap. */
export function useTableSound(game: GameView | null | undefined, clockOffset: number) {
  const synth = useRef<Synth | null>(null)
  const context = useRef<AudioContext | null>(null)
  const [on, setOn] = useState(false)
  const cue = game ? cueOf(game) : null
  const played = useRef<string | null>(null)

  const start = useCallback(() => {
    context.current ??= new AudioContext()
    synth.current ??= createSynth(context.current)
    void context.current.resume()
    setOn(true)
  }, [])

  // Sound was on before a reload: the first tap anywhere brings it back.
  useEffect(() => {
    if (localStorage.getItem(KEY) !== '1') return
    const wake = (event: PointerEvent) => {
      // The sound button turns it on by itself; waking here too would make the same tap turn it off again.
      if (!(event.target instanceof Element && event.target.closest('[data-sound]'))) start()
      removeEventListener('pointerdown', wake)
    }
    addEventListener('pointerdown', wake)
    return () => removeEventListener('pointerdown', wake)
  }, [start])

  useEffect(() => () => void context.current?.close(), [])

  // From the lobby the first cue rings; on a reload mid-game it does not.
  const key = game === null ? 'lobby' : (cue?.key ?? null)
  const sound = cue?.sound ?? null
  useEffect(() => {
    if (key === null || key === played.current) return
    // The questions of a round belong to it: the turns after them do not ring again.
    const again = played.current === key.replace('round:', 'choice:')
    const first = played.current === null
    played.current = key
    if (on && !again && !first && sound !== null && synth.current) SOUNDS[sound](synth.current)
  }, [key, sound, on])

  const deadline = game && 'deadline' in game.phase ? game.phase.deadline : null
  useEffect(() => {
    if (!on || deadline === null) return
    const id = setInterval(() => {
      const left = Math.ceil((deadline - Date.now() - clockOffset) / 1000)
      if (left > 0 && left <= 5 && synth.current) SOUNDS.tick(synth.current)
    }, 1000)
    return () => clearInterval(id)
  }, [on, deadline, clockOffset])

  const toggle = () => {
    localStorage.setItem(KEY, on ? '0' : '1')
    if (!on) start()
    else setOn(false)
  }
  return { on, toggle }
}
