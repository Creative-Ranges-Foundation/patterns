import { parsePitch, transpose } from './music.js'

// Concert-to-written intervals and inclusive written ranges.
export const winds = {
  trumpet: { name: 'Trumpet', interval: [1, 2], range: [54, 79] },
  horn: { name: 'Horn in F', interval: [4, 7], range: [60, 79] },
  trombone: { name: 'Trombone', interval: [0, 0], range: [40, 65], clef: 'F' },
  flute: { name: 'Flute', interval: [0, 0], range: [60, 84] },
  clarinet: { name: 'B-flat clarinet', interval: [1, 2], range: [52, 84] },
  alto: { name: 'Alto saxophone', interval: [5, 9], range: [58, 89] },
}
const partials = { 2: 0, 3: 7, 4: 12, 5: 16, 6: 19, 8: 24 }
const valves = ['0', '2', '1', '1+2', '2+3', '1+3', '1+2+3']

export function brassFingering(instrument, writtenMidi, partial) {
  const open = instrument === 'trumpet' ? 60 : instrument === 'trombone' ? 46 : undefined
  const offset = open + partials[partial] - writtenMidi
  if (!Number.isInteger(offset) || offset < 0 || offset > 6)
    throw new RangeError('Pitch does not fit this brass partial')
  return instrument === 'trumpet' ? valves[offset] : String(offset + 1)
}

export const concertRange = ({ interval, range }) => range.map(pitch => pitch - interval[1])

export function studyVariant(document, choice) {
  const { pattern, exercise } = document
  if (pattern.instrument === 'voice') {
    return choice === 'low' ? { ...document, exercise: { ...exercise,
      tonic: transpose(parsePitch(exercise.tonic), -4, -7).pitch } } : document
  }
  if (!choice || choice === pattern.instrument) return document
  const wind = winds[choice]
  if (!wind) throw new Error('Unknown wind instrument')
  let tonic = exercise.tonic
  if (pattern.id === 'P20-034') {
    const parts = pattern.parts.map(part => ({ ...part, steps: part.steps.map(step =>
      step.tones?.[0] === '#1' ? { ...step, tones: ["1'"] } : step) }))
    return { ...document, pattern: { ...pattern, instrument: choice, parts }, exercise: { ...exercise, tonic: 'E4' } }
  }
  if (choice === 'trombone') tonic = 'Bb2'
  if (choice === 'flute' && parsePitch(tonic).midi < 60) tonic = 'C4'
  return { ...document, exercise: { ...exercise, tonic }, pattern: { ...pattern, instrument: choice,
    parts: pattern.parts.map(part => ({ ...part, clef: wind.clef ?? 'G' })) } }
}

export function reverseStudy(events, original) {
  for (const event of events) delete event.breath
  for (const [i, event] of events.entries()) {
    const source = original.length - i - 1
    const hit = original[source]
    delete event.hairpin
    if (hit.hairpin) event.wedgeEnd = true
    else delete event.wedgeEnd
    if (hit.wedgeEnd) {
      const start = original.slice(0, source).findLast(note => note.hairpin)
      event.hairpin = start.hairpin === 'rise' ? 'fall' : 'rise'
    }
    if (event.glide) delete event.glide
    if (original[source - 1]?.glide) event.glide = true
    if (hit.breath) {
      const preceding = events.slice(0, i).findLast(note => note.pitches.length)
      if (preceding) preceding.breath = true
    }
    if (hit.lyric?.extend === 'start') event.lyric = { extend: 'stop' }
    if (hit.lyric?.extend === 'stop') {
      const anchor = original.slice(0, source).findLast(note => note.lyric?.extend === 'start')
      event.lyric = { ...anchor.lyric }
    }
    if (event.pitches.some(note => note.keyFinger?.includes('–')))
      event.pitches = event.pitches.map(note => ({ ...note, keyFinger: note.keyFinger.split('–').reverse().join('–') }))
  }
}

export const dynamics = { p: 0.09, mp: 0.13, mf: 0.18, f: 0.25 }
