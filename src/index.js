import Ajv from 'ajv'
import schema from '../pattern.schema.json' with { type: 'json' }
import { material } from './music.js'
export { musicXML, tiles, UnsupportedTilesError } from './outputs.js'

const validate = new Ajv({ strict: true }).compile(schema)
const ticks = { half: 24, quarter: 12, eighth: 6, '16th': 3, 'eighth-triplet': 4 }

// Apply whole cells inside each group so a rest cannot consume the next chord.
function applyRhythm(attacks, rhythm) {
  if (!rhythm) return attacks
  const hits = rhythm.steps.filter((step) => step === 'hit').length
  if (attacks.length % hits) throw new Error('Rhythm hit count must divide each group')
  let index = 0
  const pulses = []
  while (index < attacks.length) {
    for (const step of rhythm.steps) pulses.push(step === 'hit' ? attacks[index++] : [])
  }
  return pulses
}

export function generate(document) {
  if (!validate(document)) {
    const error = validate.errors[0]
    throw new TypeError((error.instancePath || 'document') + ' ' + error.message)
  }
  const { pattern, exercise } = document
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF\p{Cs}]/u.test(exercise.title))
    throw new Error('Invalid XML character in title')
  const { root, fifths, groups } = material(pattern, exercise)
  const duration = ticks[exercise.duration]
  const bar = (exercise.meter[0] * 48) / exercise.meter[1]
  if (bar % duration || (exercise.duration === 'eighth-triplet' && bar % 12))
    throw new Error('Pulse must divide the bar into complete beats')
  const events = []
  const occurrences = []
  const block = exercise.texture === 'block'
  for (const [i, { notes, chord }] of exercise.reverse
    ? Array.from(groups.entries()).reverse()
    : groups.entries()) {
    if (block && new Set(notes.map((n) => n.midi)).size !== notes.length)
      throw new Error('Duplicate pitch in block chord')
    const attacks = applyRhythm(block ? [notes] : notes.map((n) => (n ? [n] : [])), exercise.rhythm)
    if (exercise.reverse) attacks.reverse()
    const onset = events.length * duration
    if (chord)
      occurrences.push({
        degree: i + 1,
        chord: chord.symbol,
        onset,
        duration: attacks.length * duration,
      })
    for (const [j, pitches] of attacks.entries()) {
      events.push({
        group: i + 1,
        onset: events.length * duration,
        duration,
        pitches,
        ...(j === 0 && chord ? { harmony: chord } : {}),
      })
    }
  }
  if (exercise.duration === 'eighth-triplet' && events.length % 3) throw new Error('Incomplete triplet')
  return {
    patternId: pattern.id,
    exercise: { ...exercise },
    ticksPerQuarter: 12,
    bar,
    fifths,
    root,
    events,
    occurrences,
    focusChords: exercise.focusChords ?? (exercise.chord ? [exercise.chord] : []),
  }
}
