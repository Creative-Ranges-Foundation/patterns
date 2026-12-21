import { generate, musicXML, tiles, UnsupportedTilesError } from '../src/index.js'

import { pilot } from '../catalogue/index.js'
import { staticTilePreview } from '../src/outputs.js'

export const defaults = {
  pattern: 'triads',
  key: 'C',
  scale: 'major',
  chord: 'major',
  rhythm: 'quarter',
  tempo: 80,
  block: false,
  reverse: false,
}
export const entries = Object.fromEntries(pilot.map((row) => [row.slug, row]))
export const patterns = {
  ...Object.fromEntries(pilot.map((row) => [row.slug, row.name])),
  fourths: 'Scale in fourths',
  other: 'Other arpeggios',
}

export function preset(row) {
  const { pattern, exercise } = row.document
  return normalize({
    ...defaults,
    pattern: row.slug,
    key: (exercise.root ?? exercise.tonic ?? exercise.pitch).slice(0, -1),
    scale: exercise.scale,
    chord:
      pattern.quality === 'any'
        ? Object.keys(qualities).find(
            (k) => exercise.chord === exercise.root.slice(0, -1) + qualities[k][1],
          )
        : pattern.quality,
    rhythm: exercise.duration,
    tempo: exercise.bpm,
  })
}
export const scales = {
  major: 'Major',
  'natural-minor': 'Natural minor',
  'harmonic-minor': 'Harmonic minor',
  'melodic-minor': 'Melodic minor',
  dorian: 'Dorian',
  mixolydian: 'Mixolydian',
  'major-pentatonic': 'Major pentatonic',
  'minor-pentatonic': 'Minor pentatonic',
}
export const qualities = {
  major: ['Major', '', 1],
  minor: ['Minor', 'm', 2],
  diminished: ['Diminished', 'dim', 3],
  augmented: ['Augmented', 'aug', 4],
  'major-seventh': ['Major 7', 'maj7', 9],
  dominant: ['Dominant 7', '7', 10],
  'minor-seventh': ['Minor 7', 'm7', 11],
  'half-diminished': ['Half diminished', 'm7b5', 13],
  'diminished-seventh': ['Diminished 7', 'dim7', 14],
}
export const rhythms = {
  half: 'Half notes',
  quarter: 'Quarter notes',
  eighth: 'Eighth notes',
  '16th': 'Sixteenth notes',
  'eighth-triplet': 'Eighth triplets',
  rests: 'Eighths + rests',
}
export const pretty = (name) => name.replace(/([A-G])b/g, '$1♭').replaceAll('#', '♯')
export function choices(s) {
  const rule = entries[s.pattern]?.document.pattern
  const stack = rule?.operation === 'stack'
  const chord = rule?.input === 'chord' || s.pattern === 'other'
  const pulse = rule?.input === 'rhythm'
  const allowedScales = Object.fromEntries(
    Object.entries(scales).filter(([k]) => !stack || !k.endsWith('pentatonic')),
  )
  const quality = Object.fromEntries(
    Object.entries(qualities)
      .filter(([, v]) => s.pattern !== 'alberti' || v[2] < 5)
      .map(([k, v]) => [k, v[0]]),
  )
  const triple = !s.block && rule?.offsets?.length % 3 === 0
  const rhythm = Object.fromEntries(
    Object.entries(rhythms).filter(([k]) =>
      s.pattern === 'triplets'
        ? k === 'eighth-triplet'
        : (triple || k !== 'eighth-triplet') && (!pulse || k !== 'rests'),
    ),
  )
  return { chord, pulse, stack, scale: allowedScales, quality, rhythm }
}

export function normalize(input) {
  const s = { ...defaults }
  for (const [field, opts] of Object.entries({
    pattern: patterns,
    scale: scales,
    chord: qualities,
    rhythm: rhythms,
  })) {
    if (Object.hasOwn(opts, input[field])) s[field] = input[field]
  }
  if (/^[A-G][b#]?$/.test(input.key)) s.key = input.key
  if (Number.isInteger(+input.tempo) && +input.tempo >= 40 && +input.tempo <= 180) s.tempo = +input.tempo
  s.reverse = input.reverse === true || input.reverse === 'true'
  s.block = (input.block === true || input.block === 'true') && choices(s).stack
  if (s.pattern === 'triplets') s.rhythm = 'eighth-triplet'
  if (s.pattern === 'other' && !input.chord) s.chord = 'diminished'
  if (s.pattern === 'minor' || s.pattern === 'dominant') s.chord = s.pattern
  if (s.pattern === 'other' || s.pattern === 'arpeggio') {
    s.pattern = pilot.find((row) => row.document.pattern.quality === s.chord)?.slug ?? 'other'
  }
  const allowed = choices(s)
  if (!allowed.scale[s.scale]) s.scale = 'major'
  if (!allowed.quality[s.chord]) s.chord = 'major'
  if (!allowed.rhythm[s.rhythm]) s.rhythm = 'quarter'
  // Use the common enharmonic spelling that fits the key signature.
  const keys = keysFor(s)
  if (!keys.includes(s.key))
    s.key = keys[Object.keys(enharmonics).find((i) => enharmonics[i].includes(s.key))] ?? 'C'
  return s
}
const enharmonics = [
  ['C', 'B#'],
  ['Db', 'C#'],
  ['D'],
  ['Eb', 'D#'],
  ['E', 'Fb'],
  ['F', 'E#'],
  ['F#', 'Gb'],
  ['G'],
  ['Ab', 'G#'],
  ['A'],
  ['Bb', 'A#'],
  ['B', 'Cb'],
]
export function keysFor(s) {
  const { chord, pulse } = choices(s)
  const minor = chord ? s.chord.includes('minor') : !pulse && s.scale.includes('minor')
  return enharmonics.map((names, i) => names[Number(minor && [1, 8].includes(i))])
}

export function build(s) {
  const { chord, pulse, stack } = choices(s)
  const root = s.key + '4'
  const exercise = {
    id: 'explorer',
    title: patterns[s.pattern] + ' · ' + pretty(s.key),
    bpm: s.tempo,
    meter: [4, 4],
    duration: s.rhythm === 'rests' ? 'eighth' : s.rhythm,
    texture: s.block ? 'block' : 'broken',
  }
  const source = entries[s.pattern]?.document
  let pattern = source?.pattern
  if (pulse) {
    Object.assign(exercise, { pitch: root, cycles: source.exercise.cycles })
  } else if (chord) {
    const [label, suffix, n] = qualities[s.chord]
    Object.assign(exercise, { root, chord: s.key + suffix })
    if (!pattern) {
      pattern = {
        id: 'P01-' + String(n).padStart(3, '0'),
        input: 'chord',
        operation: 'chord-tones',
        quality: s.chord,
        positions: [1, 2, 3, n > 4 ? 4 : 1],
        octaveOffsets: [0, 0, 0, +(n <= 4)],
      }
      exercise.title = label + ' arpeggio · ' + pretty(s.key)
    } else if (pattern.quality === 'any') exercise.title += ' ' + label
  } else {
    pattern ??= {
      id: 'P04-003',
      input: 'scale',
      operation: 'sequence',
      offsets: [0, 3],
      starts: 'each-degree-once',
      overflow: 'continue-up',
    }
    Object.assign(exercise, { tonic: root, scale: s.scale })
    if (s.pattern === 'thirds' && s.scale.endsWith('pentatonic'))
      exercise.title = 'Pentatonic skips · ' + pretty(s.key)
    exercise.title += ' ' + scales[s.scale]
  }
  if (s.rhythm === 'rests')
    exercise.rhythm = { ...entries.pulse.document.pattern, steps: ['hit', 'rest'] }
  const count = s.block ? 1 : pattern.starts === 'tonic-only' ? 3 : (pattern.offsets?.length ?? 4)
  if (s.rhythm === 'eighth-triplet' && !pulse)
    exercise.meter = [pattern.starts === 'tonic-only' ? 3 : s.scale.endsWith('pentatonic') ? 5 : 7, 4]
  else if (!s.block && !pulse)
    exercise.meter = [count, { half: 2, quarter: 4, eighth: 8, '16th': 8, rests: 4 }[s.rhythm]]
  if (source) {
    const ref = source.exercise
    if (
      ['root', 'tonic', 'pitch', 'scale', 'chord', 'bpm', 'duration', 'texture'].every(
        (k) => exercise[k] === ref[k],
      ) &&
      !exercise.rhythm
    ) {
      Object.assign(exercise, ref)
    }
  }
  if (s.reverse) {
    exercise.reverse = true
    exercise.title += ' · Reverse'
  }
  const input = { version: 1, pattern, exercise }
  const score = generate(input)
  const result = { input, score, xml: musicXML(score) }
  try {
    result.sheet = tiles(score)
  } catch (error) {
    if (!(error instanceof UnsupportedTilesError)) throw error
    result.reason = error.message
    if (s.reverse && error.message.includes('register')) {
      try {
        result.preview = staticTilePreview(score)
      } catch (previewError) {
        if (!(previewError instanceof UnsupportedTilesError)) throw previewError
        result.reason = previewError.message
      }
    }
  }
  return result
}
