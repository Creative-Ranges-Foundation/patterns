export const letters = 'CDEFGAB'
const natural = [0, 2, 4, 5, 7, 9, 11]
const major = natural
const minor = [0, 2, 3, 5, 7, 8, 10]
const scales = {
  'major-blues': [[0, 2, 3, 4, 7, 9], 0, [0, 1, 2, 2, 4, 5]],
  'minor-blues': [[0, 3, 5, 6, 7, 10], -3, [0, 2, 3, 4, 4, 6]],
  major: [major, 0],
  'natural-minor': [minor, -3],
  'harmonic-minor': [[0, 2, 3, 5, 7, 8, 11], -3],
  'melodic-minor': [[0, 2, 3, 5, 7, 9, 11], -3],
  dorian: [[0, 2, 3, 5, 7, 9, 10], -2],
  mixolydian: [[0, 2, 4, 5, 7, 9, 10], -1],
  'major-pentatonic': [[0, 2, 4, 7, 9], 0, [0, 1, 2, 4, 5]],
  'minor-pentatonic': [[0, 3, 5, 7, 10], -3, [0, 2, 3, 4, 6]],
}

// Chord suffix, semitones and optional diatonic steps for non-tertian spellings.
export const chords = {
  major: ['', [0, 4, 7]],
  'suspended-second': ['sus2', [0, 2, 7], [0, 1, 4]],
  'suspended-fourth': ['sus4', [0, 5, 7], [0, 3, 4]],
  'major-flat-five': ['majb5', [0, 4, 6]],
  power: ['5', [0, 7], [0, 4]],
  'dominant-sus4': ['7sus4', [0, 5, 7, 10], [0, 3, 4, 6]],
  'dominant-flat-five': ['7b5', [0, 4, 6, 10]],
  'major-sixth': ['6', [0, 4, 7, 9], [0, 2, 4, 5]],
  'minor-sixth': ['m6', [0, 3, 7, 9], [0, 2, 4, 5]],
  'six-nine': ['6/9', [0, 4, 7, 9, 14], [0, 2, 4, 5, 8]],
  'minor-six-nine': ['m6/9', [0, 3, 7, 9, 14], [0, 2, 4, 5, 8]],
  'add-nine': ['add9', [0, 4, 7, 14], [0, 2, 4, 8]],
  'minor-add-nine': ['madd9', [0, 3, 7, 14], [0, 2, 4, 8]],
  'major-ninth': ['maj9', [0, 4, 7, 11, 14]],
  'dominant-ninth': ['9', [0, 4, 7, 10, 14]],
  'minor-ninth': ['m9', [0, 3, 7, 10, 14]],
  'minor-major-ninth': ['mMaj9', [0, 3, 7, 11, 14]],
  'dominant-11th': ['11', [0, 4, 7, 10, 14, 17]],
  'minor-11th': ['m11', [0, 3, 7, 10, 14, 17]],
  'major-sharp-eleventh': ['maj7#11', [0, 4, 7, 11, 18], [0, 2, 4, 6, 10]],
  'major-13th': ['maj13', [0, 4, 7, 11, 14, 21], [0, 2, 4, 6, 8, 12]],
  'dominant-13th': ['13', [0, 4, 7, 10, 14, 21], [0, 2, 4, 6, 8, 12]],
  'minor-13th': ['m13', [0, 3, 7, 10, 14, 17, 21]],
  'minor-flat-ninth': ['m7b9', [0, 3, 7, 10, 13]],
  'half-diminished-flat-ninth': ['m7b5b9', [0, 3, 6, 10, 13]],
  'altered-dominant': ['7alt', [0, 4, 10, 13, 15, 18, 20], [0, 2, 6, 8, 8, 10, 12]],
  'dominant-sharp-five': ['7#5', [0, 4, 8, 10]],
  'dominant-flat-ninth': ['7b9', [0, 4, 7, 10, 13]],
  'dominant-sharp-ninth': ['7#9', [0, 4, 7, 10, 15]],
  'dominant-flat-thirteenth': ['7b13', [0, 4, 7, 10, 20], [0, 2, 4, 6, 12]],
  'dominant-sharp-eleventh': ['7#11', [0, 4, 7, 10, 18], [0, 2, 4, 6, 10]],
  minor: ['m', [0, 3, 7]],
  diminished: ['dim', [0, 3, 6]],
  augmented: ['aug', [0, 4, 8]],
  'major-seventh': ['maj7', [0, 4, 7, 11]],
  dominant: ['7', [0, 4, 7, 10]],
  'minor-seventh': ['m7', [0, 3, 7, 10]],
  'half-diminished': ['m7b5', [0, 3, 6, 10]],
  'diminished-seventh': ['dim7', [0, 3, 6, 9]],
  'major-minor': ['mMaj7', [0, 3, 7, 11]],
  'augmented-seventh': ['aug7', [0, 4, 8, 10]],
  'augmented-major-seventh': ['augMaj7', [0, 4, 8, 11]],
}

export function note(index, octave, midi) {
  const step = letters[index]
  const alter = midi - (12 * (octave + 1) + natural[index])
  if (octave < 0 || octave > 9 || midi < 0 || midi > 127 || Math.abs(alter) > 2)
    throw new RangeError('Pitch outside supported register or spelling')
  const name = step + (alter < 0 ? 'b' : '#').repeat(Math.abs(alter))
  return { step, alter, octave, midi, name, pitch: name + octave }
}

export function parsePitch(text) {
  const index = letters.indexOf(text[0])
  const octave = Number(text.at(-1))
  const accidental = text.slice(1, -1)
  const alter = accidental.length * (accidental.startsWith('b') ? -1 : 1)
  return note(index, octave, 12 * (octave + 1) + natural[index] + alter)
}

export function transpose(root, steps, semitones) {
  const index = letters.indexOf(root.step) + steps
  return note((index % 7 + 7) % 7, root.octave + Math.floor(index / 7), root.midi + semitones)
}

export function harmony(root, kind, bass) {
  return { root, kind, ...(bass && { bass }), symbol: root.name + chords[kind][0] + (bass ? "/" + bass.name : "") }
}

function analyseStack(notes) {
  const signature = notes.map((n) => n.midi - notes[0].midi).join()
  const kind = Object.keys(chords).find((k) => chords[k][1].join() === signature)
  if (!kind) throw new RangeError('Unsupported stacked chord: ' + signature)
  return harmony(notes[0], kind)
}

export function material(pattern, exercise) {
  const root = parsePitch(exercise.tonic ?? exercise.root ?? exercise.pitch)
  if (pattern.input === 'rhythm') {
    const notes =
      pattern.operation === 'timed'
        ? pattern.steps.filter((step, i) => !step.rest && !pattern.steps[i - 1]?.tie).map(() => root)
        : pattern.steps.map((step) => (step === 'hit' ? root : null))
    return { fifths: 0, groups: Array.from({ length: exercise.cycles }, () => ({ notes })) }
  }
  if (pattern.input === 'tonic') {
    if (pattern.octaveOffsets && pattern.octaveOffsets.length !== pattern.degrees.length)
      throw new Error('Each degree requires an octave offset when offsets are supplied')
    // A degree retains its letter even when a neighbouring pitch is enharmonic.
    const notes = pattern.degrees.map((token, i) => {
      const step = Number(token.replace(/^[b#]/, '')) - 1
      const alteration = token.startsWith('b') ? -1 : token.startsWith('#') ? 1 : 0
      const degree = transpose(root, step, 12 * Math.floor(step / 7) + major[step % 7] + alteration)
      const shift = pattern.octaveOffsets?.[i] ?? 0
      return note(letters.indexOf(degree.step), degree.octave + shift, degree.midi + 12 * shift)
    })
    return { root, fifths: 0, groups: Array.from({ length: exercise.cycles ?? 1 }, () => ({ notes })) }
  }
  if (pattern.input === 'chord') {
    const quality =
      pattern.quality === 'any'
        ? Object.keys(chords).find((k) => root.name + chords[k][0] === exercise.chord)
        : pattern.quality
    if (!quality) throw new Error('Chord and root do not agree')
    const [, intervals, steps] = chords[quality]
    const chord = harmony(root, quality)
    if (exercise.chord !== chord.symbol) throw new Error('Expected chord ' + chord.symbol)
    if (pattern.positions.length !== pattern.octaveOffsets.length)
      throw new Error('Each position requires an octave offset')
    const notes = pattern.positions.map((position, i) => {
      if (position > intervals.length) throw new Error('Position exceeds chord size')
      const offset = pattern.octaveOffsets[i]
      const tone = transpose(root, steps?.[position - 1] ?? (position - 1) * 2, intervals[position - 1])
      return note(letters.indexOf(tone.step), tone.octave + offset, tone.midi + offset * 12)
    })
    return { root, fifths: 0, groups: [{ notes, chord }] }
  }

  if (pattern.allowedScales && !pattern.allowedScales.includes(exercise.scale))
    throw new Error('Scale is incompatible with this sequence')
  const [intervals, shift, spelling] = scales[exercise.scale]
  const fifths = [0, 2, 4, -1, 1, 3, 5][letters.indexOf(root.step)] + root.alter * 7 + shift
  if (Math.abs(fifths) > 7) throw new Error('Key signature requires more than seven accidentals')
  if (pattern.operation === 'stack' && spelling) throw new Error('Stacks require seven scale degrees')
  if (pattern.voicing && pattern.offsets.length !== 3)
    throw new Error('Triad voicing requires three tones')
  if (pattern.alternateOffsets && pattern.alternateOffsets.length !== pattern.offsets.length)
    throw new Error('Alternating cells must have equal length')
  const starts = pattern.starts === 'tonic-only' ? [0] : intervals
  const groups = starts.map((_, start) => {
    const offsets = start % 2 && pattern.alternateOffsets ? pattern.alternateOffsets : pattern.offsets
    const notes = offsets.map((offset) => {
      const degree = (start + offset) % intervals.length
      const octave = Math.floor((start + offset) / intervals.length)
      return transpose(
        root,
        (spelling?.[degree] ?? degree) + octave * 7,
        intervals[degree] + octave * 12,
      )
    })
    const chord = pattern.operation === 'stack' ? analyseStack(notes) : undefined
    // Analyse the root-position tones before changing their register or order.
    if (pattern.voicing) {
      const [r, t, f] = notes
      const up = (n) => transpose(n, 7, 12)
      switch (pattern.voicing) {
        case 'descending':
          return { notes: [f, t, r], chord }
        case 'alternating':
          return { notes: start % 2 ? [f, t, r] : notes, chord }
        case 'first':
          return { notes: [t, f, up(r)], chord }
        case 'second':
          return { notes: [f, up(r), up(t)], chord }
        case 'open':
          return { notes: [r, f, up(t)], chord }
        default:
          return { notes: [...pattern.voicing].map((n) => notes[(Number(n) - 1) / 2]), chord }
      }
    }
    return { notes, chord }
  })
  return { root, fifths, groups }
}

export function degreeOffset(token) {
  const [, accidental, numeral, marks] = /^([b#]*)([0-9]+)([',]*)$/.exec(token)
  const degree = Number(numeral) - 1
  const octaves = Math.floor(degree / 7) + marks.length * (marks.startsWith(',') ? -1 : 1)
  return [degree % 7 + 7 * octaves,
    major[degree % 7] + 12 * octaves + accidental.length * (accidental.startsWith('b') ? -1 : 1)]
}

export const keyFifths = (root, mode) =>
  [0, 2, 4, -1, 1, 3, 5][letters.indexOf(root.step)] + root.alter * 7 - (mode === 'minor' ? 3 : 0)
