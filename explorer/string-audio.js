import { bowed } from '../src/technique.js'

const frequency = midi => 440 * 2 ** ((midi - 69) / 12)

function bendCurve(parameter, bend, when, duration) {
  const cents = bend.semitones * 100
  const start = bend.shape === 'pre-bend' || bend.shape === 'release' ? cents : 0
  parameter.setValueAtTime(start, when)
  if (bend.shape === 'cycle' || bend.shape === 'bend') {
    parameter.linearRampToValueAtTime(cents, when + duration * 0.38)
    parameter.setValueAtTime(cents, when + duration * 0.6)
  }
  if (bend.shape !== 'bend') parameter.linearRampToValueAtTime(0, when + duration * 0.92)
}

function vibratoCurve(parameter, pulses, when, duration) {
  const curve = Float32Array.from({ length: pulses * 16 + 1 }, (_, i) => 22 * Math.sin(i * Math.PI / 8))
  parameter.setValueCurveAtTime(curve, when, duration * 0.96)
}

export function stringPart(ctx, line, instrument, sound, at, seconds) {
  const bowedPart = Object.hasOwn(bowed, instrument)
  for (let i = 0; i < line.length; i++) {
    const event = line[i]
    if (!event.pitches.length) continue
    const when = at(event)
    const short = event.technique === 'pizzicato' || event.technique === 'sautille' ||
      ['staccato', 'spiccato'].includes(event.articulation)
    const arco = bowedPart && event.technique !== 'pizzicato'
    const continuous = event.pitches.length === 1 && !short
    let end = i
    while (continuous && line[end + 1]?.pitches.length === 1 &&
           (line[end + 1].link || line[end + 1].sameBow && !line[end + 1].articulation &&
           line[end + 1].technique !== 'portato')) end++
    for (const [j, pitch] of event.pitches.entries()) {
      const voice = ctx.createOscillator()
      voice.type = arco ? 'triangle' : 'sine'
      voice.frequency.value = frequency(pitch.midi)
      for (let k = i + 1; k <= end; k++) {
        const next = line[k]
        const hz = frequency(next.pitches[0].midi)
        if (next.link === 'slide') {
          voice.frequency.setValueAtTime(frequency(line[k - 1].pitches[0].midi), at(next) - 0.04)
          voice.frequency.linearRampToValueAtTime(hz, at(next) + 0.03)
        } else voice.frequency.setValueAtTime(hz, at(next))
      }
      const spread = event.pick && event.pitches.length > 1 ? 0.006 * j : 0
      const duration = at(line[end]) - when + line[end].duration * seconds - spread
      const pulse = duration * (short ? event.technique === 'pizzicato' ? 0.39 : 0.55 : 1)
      if (!j && event.bend) bendCurve(voice.detune, event.bend, when, pulse)
      if (event.vibrato) vibratoCurve(voice.detune, event.vibrato, when, pulse)
      const attack = arco ? event.articulation === 'strong-accent' ? 0.008 : event.sameBow ? 0.008 : 0.032 : 0.004
      const gain = (event.articulation === 'strong-accent' ? 0.3 : event.sameBow ? 0.15 : 0.2) / Math.sqrt(event.pitches.length)
      sound(voice, gain, when + spread, pulse, Math.min(attack, pulse / 2), undefined, arco || end > i, arco)
    }
    i = end
  }
}
