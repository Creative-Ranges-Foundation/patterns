import { studyVariant, winds } from '../src/study.js'
import { generate, generateTask, musicXML, tiles, UnsupportedTilesError } from '../src/index.js'

import { catalogue, catalogueAliases, wave6 } from '../catalogue/index.js'
import { bowed, bowedVariant } from '../src/technique.js'
import { strumVariant } from '../src/strum-shapes.js'
import { transposeProgression } from '../src/parts.js'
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
export const entries = Object.fromEntries(catalogue.map((row) => [row.slug, row]))
export const patterns = Object.fromEntries(catalogue.map((row) => [row.slug, row.name]))
const patternLinks = new Map([
  ...catalogue.map(row => [row.id.toLowerCase(), row]),
  ...catalogueAliases.map(({ id, target }) => [id.toLowerCase(), entries[target.toLowerCase()] ??
    catalogue.find(row => row.id === target)]),
  ...wave6.flatMap(row => row.aliases.filter(alias => /^[a-z0-9-]+$/.test(alias)).map(alias => [alias, row])),
])

export function linkedSettings(input) {
  const { pattern } = input
  const row = pattern && (Object.hasOwn(entries, pattern) ? entries[pattern] : patternLinks.get(pattern.toLowerCase()))
  return {
    settings: normalize(row ? { ...preset(row), ...input, pattern: row.slug } : input),
    unknown: Boolean(pattern && !row && pattern !== 'other'),
  }
}

const arpeggios = catalogue.filter(row => row.id.startsWith('P01-') && row.document.pattern.input === 'chord')
export function preset(row) {
  const { pattern, exercise } = row.document
  return normalize({
    ...defaults,
    pattern: row.slug,
    key: (exercise.root ?? exercise.tonic ?? exercise.pitch)?.slice(0, -1),
    scale: exercise.scale,
    chord:
      pattern.quality === 'any'
        ? Object.keys(qualities).find(
            (k) => exercise.chord === exercise.root.slice(0, -1) + qualities[k][1],
          )
        : pattern.quality,
    rhythm: exercise.duration,
    tempo: exercise.bpm,
    block: exercise.texture === 'block',
  })
}
export const scales = {
  major: 'Major',
  'major-blues': 'Major blues',
  'minor-blues': 'Minor blues',
  'natural-minor': 'Natural minor',
  'harmonic-minor': 'Harmonic minor',
  'melodic-minor': 'Melodic minor',
  dorian: 'Dorian',
  mixolydian: 'Mixolydian',
  'major-pentatonic': 'Major pentatonic',
  'minor-pentatonic': 'Minor pentatonic',
}
export const qualities = Object.fromEntries(
  arpeggios.map(({ document: { pattern, exercise }, name }) => [
    pattern.quality,
    [name.replace(/ arpeggio$/, ''), exercise.chord.slice(exercise.root.length - 1)],
  ]),
)
const overlays = Object.fromEntries(
  ['014', '018', '019', '020', '021', '022', '025', '029', '030', '040'].map((id) => {
    const row = entries['p22-' + id]
    const { steps } = row.document.pattern
    const hits = steps.filter((step, i) => !step.rest && !steps[i - 1]?.tie).length
    return [row.slug, { row, hits }]
  }),
)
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
  if (entries[s.pattern]?.document.exercise.task) return { task: true,
    reverseReason: entries[s.pattern].document.exercise.task.reverseReason, stack: false, scale: {}, quality: {}, rhythm: {} }
  const rule = entries[s.pattern]?.document.pattern
  if (rule?.operation === 'rudiment' || rule?.operation === 'voices')
    return { sticking: true, percussion: rule.operation === 'voices', stack: false, scale: {}, quality: {}, rhythm: {} }
  if (rule?.operation === 'score') {
    const row = entries[s.pattern]
    const isBowed = Object.hasOwn(bowed, rule.instrument)
    const voice = rule.instrument === 'voice'
    const instruments = voice ? { high: 'High', low: 'Low' } : winds[rule.instrument]
      ? Object.fromEntries(row.instruments.map(id => [id, winds[id].name])) : isBowed ? { violin: 'Violin', viola: 'Viola', cello: 'Cello' } : rule.id.startsWith('P16-') && row.instruments.includes('ukulele')
      ? { guitar: 'Guitar', ukulele: 'Ukulele' } : null
    const fixedKey = isBowed || /^P(?:19|20)-/.test(rule.id) || row.example.startsWith('wave10/') || row.example.startsWith('wave9/') && Boolean(rule.fretTonic || instruments)
    return { pitchedScore: true, instruments, voice, fixedKey, reverseReason: rule.reverseReason, stack: false, scale: {}, quality: {}, rhythm: {} }
  }
  if (rule?.operation === 'parts')
    return { progression: true, stack: false, scale: {}, quality: {}, rhythm: {} }
  const stack = rule?.operation === 'stack'
  const chord = rule?.input === 'chord'
  const pulse = rule?.input === 'rhythm'
  const allowedScales = Object.fromEntries(
    Object.entries(scales).filter(([k]) =>
      rule?.allowedScales
        ? rule.allowedScales.includes(k)
        : !k.endsWith('blues') && (!(stack || rule?.id.startsWith('P04-')) || !k.endsWith('pentatonic')),
    ),
  )
  const quality = Object.fromEntries(
    Object.entries(qualities)
      .filter(
        ([key]) =>
          rule?.quality !== 'any' || ['major', 'minor', 'diminished', 'augmented'].includes(key),
      )
      .map(([k, v]) => [k, v[0]]),
  )
  const attacks = rule?.offsets?.length ?? rule?.positions?.length ?? rule?.degrees?.length
  const triple = !s.block && (rule?.offsets?.length ?? rule?.degrees?.length) % 3 === 0
  const rhythm = Object.fromEntries(
    Object.entries(rhythms).filter(([k]) =>
      s.pattern === 'triplets'
        ? k === 'eighth-triplet'
        : (triple || k !== 'eighth-triplet') && (!pulse || k !== 'rests'),
    ),
  )
  if (!pulse && !s.block)
    for (const [key, { row, hits }] of Object.entries(overlays)) {
      if (attacks % hits === 0) rhythm[key] = row.name
    }
  if (rule?.operation === 'timed')
    return {
      pulse: true,
      stack: false,
      scale: allowedScales,
      quality,
      rhythm: { quarter: 'Written rhythm' },
    }
  return { tonic: rule?.input === 'tonic', chord, pulse, stack, scale: allowedScales, quality, rhythm }
}

export function normalize(input) {
  const s = { ...defaults }
  for (const [field, opts] of Object.entries({
    pattern: patterns,
    scale: scales,
    chord: qualities,
    rhythm: { ...rhythms, ...overlays },
  })) {
    if (Object.hasOwn(opts, input[field])) s[field] = input[field]
  }
  if (/^[A-G][b#]?$/.test(input.key)) s.key = input.key
  if (choices(s).sticking || choices(s).pitchedScore || choices(s).task)
    s.tempo = entries[s.pattern].document.exercise.bpm
  if (Number.isInteger(+input.tempo) && +input.tempo >= 40 && +input.tempo <= 180) s.tempo = +input.tempo
  s.reverse = input.reverse === true || input.reverse === 'true'
  s.block = (input.block === true || input.block === 'true') && choices(s).stack
  if (s.pattern === 'triplets') s.rhythm = 'eighth-triplet'
  if (input.pattern === 'other' || s.pattern === 'arpeggio') {
    s.pattern = arpeggios.find((row) => row.document.pattern.quality === s.chord).slug
  }
  const quality = entries[s.pattern].document.pattern.quality
  if (quality && quality !== 'any') s.chord = quality
  const allowed = choices(s)
  if (allowed.reverseReason) s.reverse = false
  if (allowed.instruments)
    s.instrument = Object.hasOwn(allowed.instruments, input.instrument) ? input.instrument
      : allowed.voice ? 'high' : entries[s.pattern].document.pattern.instrument
  if (allowed.tonic) s.scale = defaults.scale
  else if (!allowed.scale[s.scale]) s.scale = entries[s.pattern].document.exercise.scale ?? 'major'
  if (!allowed.quality[s.chord]) s.chord = 'major'
  if (!allowed.rhythm[s.rhythm]) s.rhythm = 'quarter'
  // Use the common enharmonic spelling that fits the key signature.
  const keys = keysFor(s)
  if (allowed.fixedKey) s.key = keys[0]
  else if (!keys.includes(s.key))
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
export function isMinor(s) {
  const { chord, pulse, progression, pitchedScore } = choices(s)
  const home = progression && entries[s.pattern].document.exercise
  return pitchedScore ? entries[s.pattern].document.pattern.mode === 'minor' : home
    ? home.tonic[0] === home.progression[0].root[0] && home.progression[0].quality.startsWith('minor')
    : chord ? s.chord.includes('minor') : !pulse && s.scale.includes('minor')
}
export function keysFor(s) {
  if (choices(s).fixedKey) return [entries[s.pattern].document.exercise.tonic.slice(0, -1)]
  const minor = isMinor(s)
  return enharmonics.map((names, i) => names[Number(minor && [1, 8].includes(i))])
}
// The five black keys have two everyday names. Fb, E# and B# are spellings, not names a learner needs.
export const otherName = key =>
  enharmonics.find(names => names.includes(key) && names.every(name => name.length === 2))?.find(name => name !== key)

export function build(s, variant = 0) {
  const { chord, pulse, progression, sticking, pitchedScore } = choices(s)
  const document = entries[s.pattern].document
  if (document.exercise.task) {
    const input = { ...document, exercise: { ...document.exercise, bpm: s.tempo,
      ...(s.reverse && { reverse: true }) } }
    const task = generateTask(input, variant)
    return { input, task, score: task.learner, xml: musicXML(task.learner),
      reason: 'Use the learner and answer sheets for this task' }
  }
  const source = !s.instrument ? document : Object.hasOwn(bowed, s.instrument)
    ? bowedVariant(document, s.instrument)
    : document.pattern.instrument === 'voice' || winds[document.pattern.instrument]
      ? studyVariant(document, s.instrument) : strumVariant(document, s.instrument)
  if (pitchedScore) {
    const tonic = Object.hasOwn(bowed, source.pattern.instrument) || source.pattern.instrument === 'voice' || winds[source.pattern.instrument] ? source.exercise.tonic
      : s.key + source.exercise.tonic.at(-1)
    const title = source.exercise.title + (tonic === source.exercise.tonic ? '' : ' · ' + pretty(s.key)) +
      (s.reverse ? ' · Reverse' : '')
    return prepare({ ...source, exercise: { ...source.exercise, tonic, title, bpm: s.tempo,
      ...(s.reverse && { reverse: true }) } })
  }
  if (progression || sticking) {
    const input = sticking
      ? { ...source, exercise: { ...source.exercise } }
      : transposeProgression(source, s.key)
    input.exercise.bpm = s.tempo
    if (progression && source.exercise.tonic !== input.exercise.tonic)
      input.exercise.title += ' · ' + pretty(s.key)
    if (s.reverse) {
      input.exercise.reverse = true
      input.exercise.title += ' · Reverse'
    }
    return prepare(input)
  }
  const root = s.key + '4'
  const exercise = {
    id: 'explorer',
    title: patterns[s.pattern] + ' · ' + pretty(s.key),
    bpm: s.tempo,
    meter: [4, 4],
    duration: s.rhythm === 'rests' ? 'eighth' : s.rhythm,
    texture: s.block ? 'block' : 'broken',
  }
  const pattern = source.pattern
  if (pulse) {
    Object.assign(exercise, {
      pitch: root,
      cycles: source.exercise.cycles,
      meter: source.exercise.meter,
    })
  } else if (pattern.input === 'tonic') {
    exercise.tonic = root
    if (source.exercise.cycles) exercise.cycles = source.exercise.cycles
  } else if (chord) {
    const [label, suffix] = qualities[s.chord]
    Object.assign(exercise, { root, chord: s.key + suffix })
    if (pattern.quality === 'any') exercise.title += ' ' + label
  } else {
    Object.assign(exercise, { tonic: root, scale: s.scale })
    exercise.title += ' ' + scales[s.scale]
  }
  if (s.rhythm === 'rests')
    exercise.rhythm = { ...entries.pulse.document.pattern, steps: ['hit', 'rest'] }
  const count =
    pattern.starts === 'tonic-only'
      ? source.exercise.meter[0]
      : (pattern.offsets?.length ?? pattern.positions?.length ?? pattern.degrees?.length ?? 4)
  if (Object.hasOwn(overlays, s.rhythm)) {
    const overlay = overlays[s.rhythm].row.document
    exercise.duration = 'quarter'
    exercise.rhythm = overlay.pattern
    exercise.meter = overlay.exercise.meter
    exercise.title += ' · ' + overlays[s.rhythm].row.name
  } else if (s.rhythm === 'eighth-triplet' && !pulse)
    exercise.meter = [
      pattern.degrees
        ? (count * (exercise.cycles ?? 1)) / 3
        : pattern.starts === 'tonic-only'
          ? 3
          : s.scale.endsWith('pentatonic')
            ? 5
            : s.scale.endsWith('blues')
              ? 6
              : 7,
      4,
    ]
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
  return prepare({ version: 1, pattern, exercise })
}

function prepare(input) {
  const { pattern, exercise } = input
  const score = generate(input)
  const result = { input, score, xml: musicXML(score) }
  try {
    result.sheet = tiles(score)
  } catch (error) {
    if (!(error instanceof UnsupportedTilesError)) throw error
    result.reason = error.message
    if (
      score.parts ? score.instrument === 'bass' || (score.measures && score.instrument !== 'guitar')
        : /register|leap/.test(error.message) || pattern.operation === 'timed' ||
          exercise.rhythm?.operation === 'timed'
    ) {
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
