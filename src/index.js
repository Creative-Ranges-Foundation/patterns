import { taskAttempt } from './task.js'
import { timedCell, timedEvents } from './rhythm.js'
import Ajv from 'ajv'
import schema from '../pattern.schema.json' with { type: 'json' }
import { material } from './music.js'
import { generateScore } from './score.js'
import { generateParts } from './parts.js'
import { generatePercussion } from './voices.js'
import { generateRudiment } from './rudiments.js'
import { barTicks, noteTicks, ticksPerQuarter } from './timing.js'
export { musicXML, tiles, UnsupportedTilesError } from './outputs.js'

const validate = new Ajv({ strict: true }).compile(schema)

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

function validateDocument(document) {
  if (!validate(document)) {
    const error = validate.errors[0]
    throw new TypeError((error.instancePath || 'document') + ' ' + error.message)
  }
}

export function generateTask(document, index = 0) {
  validateDocument(document)
  return taskAttempt(document, index, generate)
}

export function generate(document) {
  if (document?.exercise?.task) return generateTask(document).learner
  validateDocument(document)
  const { pattern, exercise } = document
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF\p{Cs}]/u.test(exercise.title))
    throw new Error('Invalid XML character in title')
  if (pattern.operation === 'voices') return generatePercussion(pattern, exercise)
  if (pattern.operation === 'rudiment') return generateRudiment(pattern, exercise)
  if (pattern.operation === 'parts') return generateParts(pattern, exercise)
  if (pattern.operation === 'score') return generateScore(pattern, exercise)
  const { root, fifths, groups } = material(pattern, exercise)
  const rhythm = pattern.input === 'rhythm' ? pattern : exercise.rhythm
  const cell = rhythm?.operation === 'timed' ? timedCell(rhythm.steps, exercise.reverse) : null
  if (cell && exercise.duration !== 'quarter') throw new Error('Timed rhythms use a quarter-note unit')
  let cursor = 0
  const duration = noteTicks(exercise.duration)
  const bar = barTicks(exercise.meter)
  if ((!cell && bar % duration) || (exercise.duration === 'eighth-triplet' && bar % ticksPerQuarter()))
    throw new Error('Pulse must divide the bar into complete beats')
  const events = []
  const occurrences = []
  const block = exercise.texture === 'block'
  for (const [i, { notes, chord }] of exercise.reverse
    ? Array.from(groups.entries()).reverse()
    : groups.entries()) {
    if (block && new Set(notes.map((n) => n.midi)).size !== notes.length)
      throw new Error('Duplicate pitch in block chord')
    const source = block ? [notes] : notes.map((n) => (n ? [n] : []))
    const attacks = cell ? source : applyRhythm(source, exercise.rhythm)
    if (exercise.reverse) attacks.reverse()
    const pulses = cell ? timedEvents(cell, attacks) : attacks.map((pitches) => ({ duration, pitches }))
    const onset = cursor
    if (chord)
      occurrences.push({
        degree: i + 1,
        chord: chord.symbol,
        onset,
        duration: pulses.reduce((n, e) => n + e.duration, 0),
      })
    for (const [j, pulse] of pulses.entries()) {
      if (
        (cursor % bar) + pulse.duration > bar ||
        (pulse.tuplet === 'start' &&
          (cursor % bar) + (pulse.value.startsWith('swing') ? ticksPerQuarter() : pulse.duration * 3) > bar)
      )
        throw new Error('Rhythm crosses a barline')
      events.push({
        group: i + 1,
        onset: cursor,
        ...pulse,
        ...(j === 0 && chord ? { harmony: chord } : {}),
      })
      cursor += pulse.duration
    }
  }
  if (exercise.duration === 'eighth-triplet' && events.length % 3) throw new Error('Incomplete triplet')
  return {
    patternId: pattern.id,
    exercise: { ...exercise },
    ticksPerQuarter: ticksPerQuarter(),
    bar,
    fifths,
    root,
    events,
    occurrences,
    focusChords: exercise.focusChords ?? (exercise.chord ? [exercise.chord] : []),
  }
}
