import { tunings } from './fretted.js'
import { degreeOffset, letters, parsePitch } from './music.js'

// High numbered string first. Ukulele uses re-entrant high G.
const frets = {
  guitar: { C: [null, 3, 2, 0, 1, 0], F: [null, null, 3, 2, 1, 1], G: [3, 2, 0, 0, 0, 3], Am: [null, 0, 2, 2, 1, 0] },
  ukulele: { C: [0, 0, 0, 3], F: [2, 0, 1, 0], G: [0, 2, 3, 2], Am: [2, 0, 0, 0] },
}
const diatonic = ['C', null, 'D', null, 'E', 'F', null, 'G', null, 'A', null, 'B']
const tonic = parsePitch('C4')

export function strumShape(instrument, symbol) {
  return frets[instrument]?.[symbol]?.flatMap((fret, i, shape) => {
    if (fret === null) return []
    const string = shape.length - i
    const midi = tunings[instrument][string - 1] + fret
    const octave = Math.floor(midi / 12) - 1
    const name = diatonic[midi % 12]
    const degree = letters.indexOf(name) + 1
    const tone = octave < 4 ? degree + ','.repeat(4 - octave) : String(degree + (octave - 4) * 7)
    return [{ string, fret, name, tone }]
  })
}

export function strumVariant(document, instrument) {
  if (document.pattern.instrument === instrument) return document
  const { pattern } = document
  const shapes = pattern.groups.map(({ chord }) => {
    const [, semitones] = degreeOffset(chord.root)
    const symbol = diatonic[(tonic.midi + semitones) % 12] + (chord.quality === 'minor' ? 'm' : '')
    const shape = strumShape(instrument, symbol)
    if (!shape) throw new Error('No strum shape for ' + symbol)
    return shape
  })
  return { ...document, pattern: { ...pattern, instrument, parts: pattern.parts.map(part => ({
    ...part,
    steps: part.steps.map(step => {
      if (!step.tones) return step
      const shape = shapes[step.group - 1]
      return { ...step, tones: shape.map(note => note.tone),
        string: shape.map(note => note.string), fret: shape.map(note => note.fret) }
    }),
  })) } }
}
