const letters = 'CDEFGAB'
const natural = [0, 2, 4, 5, 7, 9, 11]
const major = natural
const minor = [0, 2, 3, 5, 7, 8, 10]
const scales = {
  major: [major, 0],
  'natural-minor': [minor, -3],
  'harmonic-minor': [[0, 2, 3, 5, 7, 8, 11], -3],
  'melodic-minor': [[0, 2, 3, 5, 7, 9, 11], -3],
  dorian: [[0, 2, 3, 5, 7, 9, 10], -2],
  mixolydian: [[0, 2, 4, 5, 7, 9, 10], -1],
  'major-pentatonic': [[0, 2, 4, 7, 9], 0, [0, 1, 2, 4, 5]],
  'minor-pentatonic': [[0, 3, 5, 7, 10], -3, [0, 2, 3, 4, 6]],
}

// MusicXML kind, symbol suffix and semitone distances in stacked thirds.
const chords = {
  major: ['', [0, 4, 7]],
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

function note(index, octave, midi) {
  const step = letters[index]
  const alter = midi - (12 * (octave + 1) + natural[index])
  if (octave < 0 || octave > 9 || midi < 0 || midi > 127 || Math.abs(alter) > 2)
    throw new RangeError('Pitch outside supported register or spelling')
  const name = step + (alter < 0 ? 'b' : '#').repeat(Math.abs(alter))
  return { step, alter, octave, midi, name, pitch: name + octave }
}

function parsePitch(text) {
  const index = letters.indexOf(text[0])
  const octave = Number(text.at(-1))
  const alter = text.includes('b') ? -1 : text.includes('#') ? 1 : 0
  return note(index, octave, 12 * (octave + 1) + natural[index] + alter)
}

function transpose(root, steps, semitones) {
  const index = letters.indexOf(root.step) + steps
  return note(index % 7, root.octave + Math.floor(index / 7), root.midi + semitones)
}

function harmony(root, kind) {
  return { root, kind, symbol: root.name + chords[kind][0] }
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
    const notes = pattern.steps.map((step) => (step === 'hit' ? root : null))
    return { fifths: 0, groups: Array.from({ length: exercise.cycles }, () => ({ notes })) }
  }
  if (pattern.input === 'chord') {
    const quality =
      pattern.quality === 'any'
        ? Object.keys(chords).find((k) => root.name + chords[k][0] === exercise.chord)
        : pattern.quality
    if (!quality) throw new Error('Chord and root do not agree')
    const intervals = chords[quality][1]
    const chord = harmony(root, quality)
    if (exercise.chord !== chord.symbol) throw new Error('Expected chord ' + chord.symbol)
    if (pattern.positions.length !== pattern.octaveOffsets.length)
      throw new Error('Each position requires an octave offset')
    const notes = pattern.positions.map((position, i) => {
      if (position > intervals.length) throw new Error('Position exceeds chord size')
      const offset = pattern.octaveOffsets[i]
      const tone = transpose(root, (position - 1) * 2, intervals[position - 1])
      return note(letters.indexOf(tone.step), tone.octave + offset, tone.midi + offset * 12)
    })
    return { root, fifths: 0, groups: [{ notes, chord }] }
  }

  const [intervals, shift, spelling] = scales[exercise.scale]
  const fifths = [0, 2, 4, -1, 1, 3, 5][letters.indexOf(root.step)] + root.alter * 7 + shift
  if (Math.abs(fifths) > 7) throw new Error('Key signature requires more than seven accidentals')
  if (pattern.operation === 'stack' && spelling) throw new Error('Stacks require seven scale degrees')
  const starts = pattern.starts === 'tonic-only' ? [0] : intervals
  const groups = starts.map((_, start) => {
    const notes = pattern.offsets.map((offset) => {
      const degree = (start + offset) % intervals.length
      const octave = Math.floor((start + offset) / intervals.length)
      return transpose(
        root,
        (spelling?.[degree] ?? degree) + octave * 7,
        intervals[degree] + octave * 12,
      )
    })
    const chord = pattern.operation === 'stack' ? analyseStack(notes) : undefined
    return { notes, chord }
  })
  return { root, fifths, groups }
}
