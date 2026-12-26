import { percussionVoices } from '../src/voices.js'
import { playSnare, snareBuffer } from './snare.js'

const sounds = {
  // Duration, noise amount, body frequency, base gain.
  clap: [0.065, 1, 0, 0.43],
  pulse: [0.025, 0.15, 970, 0.065],
  right: [0.054, 0.32, 610, 0.27],
  left: [0.059, 0.34, 455, 0.26],
  kick: [0.16, 0.07, 54, 0.5],
  hat: [0.07, 0.84, 3920, 0.20],
  ride: [0.245, 0.45, 2970, 0.22],
  tom1: [0.15, 0.16, 158, 0.36],
  tom2: [0.19, 0.18, 126, 0.37],
  floor: [0.23, 0.20, 90, 0.38],
  hatfoot: [0.044, 0.70, 2890, 0.17],
}

export function percussionBuffer(ctx, voice) {
  const kind = percussionVoices[voice].sound
  if (kind === 'snare') return snareBuffer(ctx)
  const [length, noise, frequency] = sounds[kind]
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let previous = 0
  let phase = 0
  for (let i = 0; i < data.length; i++) {
    const t = i / ctx.sampleRate
    const sample = Math.random() * 2 - 1
    const high = (sample - previous) * 0.5
    phase += 2 * Math.PI * frequency * (1 + 0.6 * Math.exp(-60 * t)) / ctx.sampleRate
    const body = Math.sin(phase) + (kind === 'ride' ? 0.4 * Math.sin(phase * 1.47) : 0)
    const envelope = kind === 'clap' ? 0.6 + 0.4 * Math.cos(2 * Math.PI * 92 * t) : 1
    data[i] = (noise * high * envelope + (1 - noise) * body * 0.73) * Math.exp(-3 * t / length)
    previous = sample
  }
  return buffer
}

export function playPercussion(ctx, buffer, voice, cue, sound) {
  const kind = percussionVoices[voice].sound
  if (kind === 'snare') return playSnare(ctx, buffer, cue, sound)
  const [length, , , gain] = sounds[kind]
  const isGrace = cue.grace !== undefined
  const bounces = cue.buzz ? [1, 0.65, 0.43, 0.25] : [1]
  for (const [i, factor] of bounces.entries()) {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const peak = gain * factor * (isGrace ? 0.32 : cue.accent ? 1.6 : 1)
    const pulse = cue.buzz || isGrace ? Math.min(0.035, length) : length
    sound(source, peak, cue.when + i * 0.019, pulse, 0.002)
  }
}
