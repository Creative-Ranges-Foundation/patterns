import { barTicks, ticksPerQuarter } from './timing.js'
import { chords, harmony, letters, note, parsePitch } from './music.js'
import { guitarShape } from './guitar.js'
import { timedCell } from './rhythm.js'

const ranges = { bass: [28, 67], piano: [21, 108] }
const letterIndex = (pitch) => letters.indexOf(pitch.step) + 7 * pitch.octave
const spell = (letter, midi) => note((letter % 7 + 7) % 7, Math.floor(letter / 7), midi)

export function transposeProgression(document, key) {
  const { exercise } = document
  const tonic = parsePitch(exercise.tonic)
  const target = parsePitch(key + tonic.octave)
  const up = (target.midi - tonic.midi + 12) % 12
  const semitones = up > 6 ? up - 12 : up
  const lettersApart = letterIndex(target) - letterIndex(tonic)
  const steps = lettersApart + 7 * Math.round((semitones * 7 / 12 - lettersApart) / 7)
  const roots = exercise.progression.map(({ root }) => parsePitch(root))
  const low = Math.min(...roots.map(letterIndex)) + steps
  const high = Math.max(...roots.map(letterIndex)) + steps
  const octave = Math.max(Math.ceil(-low / 7), Math.min(0, Math.floor((62 - high) / 7)))
  return { ...document, exercise: {
    ...exercise,
    tonic: target.pitch,
    progression: exercise.progression.map((entry, i) => ({
      ...entry,
      root: spell(letterIndex(roots[i]) + steps + 7 * octave, roots[i].midi + semitones + 12 * octave).pitch,
    })),
  } }
}

function tone(token, root, quality, next) {
  const [, name, marks = ''] = /^(b7|n[-+]|[1-7])([',]+)?$/.exec(token)
  const octave = marks.length * (marks.startsWith(',') ? -1 : 1)
  if (name.startsWith('n')) {
    if (!next) throw new Error('An approach tone requires the next progression entry')
    const sign = name === 'n-' ? -1 : 1
    return { letter: letterIndex(next) + sign + 7 * octave, midi: next.midi + sign + 12 * octave }
  }
  const degree = Number(name.at(-1)) - 1
  const [, intervals, steps = intervals.map((_, i) => i * 2)] = chords[quality]
  const size = { '2': 2, '4': 5, '6': 9, b7: 10 }[name] ?? intervals[steps.indexOf(degree)]
  if (size === undefined) throw new Error('Chord quality has no tone ' + name)
  return { letter: letterIndex(root) + degree + 7 * octave, midi: root.midi + size + 12 * octave }
}

function guitarNotes(step, shape) {
  if (step.strum) return step.strum === 'D' ? shape.strings : shape.strings.slice(-4)
  if (step.bass) return [shape[step.bass === 'root' ? 'bass' : 'alt']]
  const pitches = step.pick.map(({ finger, string }) => {
    const pitch = shape[string] ?? shape.strings.find((n) => n.string === string)
    if (!pitch) throw new Error('Pick uses an unsounded string: ' + string)
    return { ...pitch, finger }
  })
  if (new Set(pitches.map((pitch) => pitch.string)).size !== pitches.length)
    throw new Error('A pick cannot strike the same string twice at once')
  return pitches
}

function checkBar(steps, bar, isGuitar) {
  if (steps.some((step) => !step.rest && Boolean(step.play) === isGuitar))
    throw new Error('Step does not match the instrument')
  if (steps.some((step) => step.tie && (step.strum || step.mute)))
    throw new Error('Strummed attacks cannot be tied')
  const cell = timedCell(steps)
  if (cell.reduce((sum, event) => sum + event.duration, 0) !== bar)
    throw new Error('Every part bar must fill the meter exactly')
  return cell
}

function fitRange(parts, [low, high]) {
  const notes = parts.flatMap((part) => part.events.flatMap((event) => event.pitches))
  if (!notes.length) return
  const minimum = Math.ceil((low - Math.min(...notes.map((pitch) => pitch.midi))) / 12)
  const maximum = Math.floor((high - Math.max(...notes.map((pitch) => pitch.midi))) / 12)
  if (minimum > maximum) throw new RangeError('Progression does not fit the instrument range')
  const shift = Math.max(minimum, Math.min(0, maximum))
  for (const part of parts)
    for (const event of part.events)
      event.pitches = event.pitches.map((p) => spell(p.letter + shift * 7, p.midi + shift * 12))
}

const reverseEnd = type => type === 'start' ? 'stop' : 'start'

export function mirror(event, total, pendulum) {
  return {
    ...event,
    onset: total - event.onset - event.duration,
    ...(event.tie && { tie: event.tie === 'continue' ? 'continue' : reverseEnd(event.tie) }),
    ...(event.tuplet && { tuplet: reverseEnd(event.tuplet) }),
    ...(event.slur && { slur: event.slur === 'stop-start' ? event.slur : reverseEnd(event.slur) }),
    ...(pendulum && event.stroke && { stroke: event.stroke === 'D' ? 'U' : 'D' }),
  }
}

export function mergeParts(parts, groups, total) {
  const events = []
  const onsets = new Map()
  for (const part of parts) {
    for (const event of part.events) {
      if (!onsets.has(event.onset)) onsets.set(event.onset, [])
      if (event.tie !== 'stop' && event.tie !== 'continue' && !event.mute) onsets.get(event.onset).push(...event.pitches)
    }
  }
  const ticks = [...onsets.keys()].sort((a, b) => a - b)
  let group = 0
  for (const [i, onset] of ticks.entries()) {
    if (groups[group + 1]?.onset === onset) group++
    const entry = groups[group]
    const attacks = new Map(onsets.get(onset).map(({ string, fret, finger, ...pitch }) => [pitch.midi, pitch]))
    events.push({
      group: entry.group,
      onset,
      duration: (ticks[i + 1] ?? total) - onset,
      pitches: [...attacks.values()],
      ...(onset === entry.onset && entry.harmony && { harmony: entry.harmony }),
    })
  }
  return events
}

// Take the mode from the chord on the tonic.
function signature(tonic, groups) {
  const home = groups.find(({ harmony }) => harmony.root.name === tonic.name)
  const minor = home?.harmony.kind.startsWith('minor')
  const fifths = [0, 2, 4, -1, 1, 3, 5][letters.indexOf(tonic.step)] + tonic.alter * 7 - (minor ? 3 : 0)
  return Math.abs(fifths) > 7 ? 0 : fifths
}

export function generateParts(pattern, exercise) {
  const bar = barTicks(exercise.meter)
  const { instrument, strokes } = pattern
  const isGuitar = instrument === 'guitar'
  const names = new Set(pattern.parts.map((part) => part.name))
  if (names.size !== pattern.parts.length || (instrument === 'bass' && names.size !== 1) ||
      (instrument === 'piano' && names.size === 2 && !(names.has('left') && names.has('right'))))
    throw new Error('Invalid part names or count for ' + instrument)
  if (strokes && !isGuitar) throw new Error('Strokes require guitar')
  if (pattern.parts.some(({ clef }) => (isGuitar && clef !== 'G') || (instrument === 'bass' && clef !== 'F')))
    throw new Error('Invalid instrument clef')
  const roots = exercise.progression.map(({ root }) => parsePitch(root))
  const groups = exercise.progression.map(({ quality }, i) => ({
    group: i + 1,
    harmony: harmony(roots[i], quality),
    ...(isGuitar && { shape: guitarShape(roots[i], quality) }),
  }))
  const parts = pattern.parts.map(({ name, clef, bars, ending }) => {
    const cells = bars.map((steps) => checkBar(steps, bar, isGuitar))
    const finalCell = ending && checkBar(ending, bar, isGuitar)
    const events = groups.flatMap(({ group, harmony, shape }, i) => {
      const last = i === groups.length - 1 && ending
      const steps = last ? ending : bars[i % bars.length]
      const cell = last ? finalCell : cells[i % bars.length]
      let onset = i * bar
      return cell.map((rhythm, j) => {
        const step = steps[j]
        const pitches = step.rest ? [] : isGuitar
          ? guitarNotes(step, shape)
          : step.play.map((token) => tone(token, harmony.root, harmony.kind, roots[i + 1]))
        if (rhythm.tie === 'stop') {
          const previous = steps[j - 1]
          const attack = isGuitar ? guitarNotes(previous, shape)
            : previous.play.map((token) => tone(token, harmony.root, harmony.kind, roots[i + 1]))
          const keys = (notes) => notes.map((p) => [p.letter ?? p.step, p.midi, p.string].join(':')).sort().join()
          if (keys(pitches) !== keys(attack)) throw new Error('Tied pitches must match')
        }
        const event = { group, onset, ...rhythm, pitches,
          ...(step.strum && { stroke: step.strum }), ...(step.mute && { mute: true }) }
        onset += event.duration
        return event
      })
    })
    return { name, clef, events }
  })
  if (!isGuitar) fitRange(parts, ranges[instrument])
  if (exercise.reverse) {
    groups.reverse()
    for (const part of parts)
      part.events = part.events.reverse().map((event) => mirror(event, groups.length * bar, strokes === 'pendulum'))
  }
  return {
    patternId: pattern.id, exercise: { ...exercise }, ticksPerQuarter: ticksPerQuarter(),
    bar, fifths: signature(parsePitch(exercise.tonic), groups), root: parsePitch(exercise.tonic), instrument, parts,
    events: mergeParts(parts, groups.map((group, i) => ({ ...group, onset: i * bar })), groups.length * bar),
    occurrences: groups.map((entry, i) => ({
      degree: entry.group, chord: entry.harmony.symbol, onset: i * bar, duration: bar,
      ...(entry.shape && { shape: entry.shape }),
    })),
    focusChords: [],
  }
}
