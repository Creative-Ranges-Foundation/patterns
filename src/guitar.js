import { chords, letters, note } from './music.js'

// Frets in string order 6–1. Alternate bass may add a string omitted from the strum.
const open = {
  major: {
    C: [[null, 3, 2, 0, 1, 0], 5, [6, 3]],
    D: [[null, null, 0, 2, 3, 2], 4, [5, 0]],
    E: [[0, 2, 2, 1, 0, 0], 6, [5, 2]],
    G: [[3, 2, 0, 0, 0, 3], 6, [4, 0]],
    A: [[null, 0, 2, 2, 2, 0], 5, [6, 0]],
  },
  minor: {
    A: [[null, 0, 2, 2, 1, 0], 5, [6, 0]],
    D: [[null, null, 0, 2, 3, 1], 4, [5, 0]],
    E: [[0, 2, 2, 0, 0, 0], 6, [5, 2]],
  },
  dominant: {
    C: [[null, 3, 2, 3, 1, 0], 5, [6, 3]],
    D: [[null, null, 0, 2, 1, 2], 4, [5, 0]],
    E: [[0, 2, 0, 1, 0, 0], 6, [5, 2]],
    G: [[3, 2, 0, 0, 0, 1], 6, [4, 0]],
    A: [[null, 0, 2, 0, 2, 0], 5, [6, 0]],
  },
  'minor-seventh': {
    A: [[null, 0, 2, 0, 1, 0], 5, [6, 0]],
    D: [[null, null, 0, 2, 1, 1], 4, [5, 0]],
    E: [[0, 2, 0, 0, 0, 0], 6, [5, 2]],
  },
}
const tuning = [null, 64, 59, 55, 50, 45, 40]

export function guitarShape(root, quality) {
  if (!Object.hasOwn(open, quality)) throw new Error('Unsupported guitar chord quality: ' + quality)
  const pitchClass = root.midi % 12
  const e = (pitchClass + 8) % 12
  const a = (pitchClass + 3) % 12
  const eShape = e <= a || pitchClass === 5
  const seventh = chords[quality][1].length === 4
  const minor = quality.startsWith('minor')
  const [frets, bass, alt] = open[quality][root.name] ?? (eShape
    ? [[e, e + 2, seventh ? e : e + 2, minor ? e : e + 1, e, e], 6, [5, e + 2]]
    : [[null, a, a + 2, seventh ? a : a + 2, a + (minor ? 1 : 2), a], 5, [6, a]])
  function at(string, fret) {
    const midi = tuning[string] + fret
    const degree = chords[quality][1].indexOf((midi - pitchClass) % 12) * 2
    const letter = (letters.indexOf(root.step) + degree) % 7
    // Find the scientific octave of the spelled note at the string's absolute pitch.
    const octave = Math.round((midi - [0, 2, 4, 5, 7, 9, 11][letter]) / 12) - 1
    return { ...note(letter, octave, midi), string, fret }
  }
  const strings = frets.flatMap((fret, i) => fret === null ? [] : [at(6 - i, fret)])
  return { strings, bass: strings.find((n) => n.string === bass), alt: at(...alt) }
}
